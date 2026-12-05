"""Save barriers, project isolation and the agent's MCP path to an autonomous document."""
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))


@unittest.skipUnless(os.environ.get("FIGCRAFT_TEST_FILE"), "set FIGCRAFT_TEST_FILE to run the live integration")
class LiveProject(unittest.TestCase):
    def setUp(self):
        import server
        self.server = server
        folder = Path(os.path.normcase(os.path.realpath(self.enterContext(tempfile.TemporaryDirectory()))))
        self.first, self.second = (str(folder / filename) for filename in ("first.figcraft", "second.figcraft"))
        for path in (self.first, self.second):
            shutil.copyfile(os.environ["FIGCRAFT_TEST_FILE"], path)
        self.enterContext(mock.patch.object(server, "RECENTS", str(folder / "recent.json")))
        self.hosts = self.enterContext(mock.patch.dict(server.PROJECTS, clear=True))
        self.addCleanup(self.close_hosts)

    def close_hosts(self):
        for app in self.hosts.values():
            for guest in app.guests.by_path.values():
                guest.close()
            with app.fc_lock:
                app.fc.close()

    def test_guest_edits_save_and_reopen_in_the_right_file(self):
        from fc import FC
        server = self.server
        first = server.open_project(self.first)
        second = server.open_project(self.second)
        self.assertNotEqual(first["url"], second["url"])
        with tempfile.TemporaryDirectory(dir=os.path.dirname(self.first)) as sub:
            alias = os.path.join(sub, "..", "first.figcraft")
            self.assertEqual(first, server.open_project(alias))
        self.assertEqual(len(self.hosts), 2)
        key = server.key_of(self.first)
        app = self.hosts[key]
        guest = app.guests.get(self.first, name="Review test")
        reply = app.mcp({"doc": [key]}, {"id": 5, "method": "tools/call", "params": {"name": "create_node",
                        "arguments": {"type": "RECTANGLE", "name": "Independent Review test", "width": 70, "height": 55}}})
        self.assertFalse(reply["result"].get("isError"))
        snapshot = guest.run(lambda fc: fc.cmd("file.saveAs", data=True))["data"]
        self.assertTrue(app.save_project({"snapshot": snapshot})["saved"])
        reopened = FC(file=self.first)
        self.addCleanup(reopened.close)
        self.assertIn("Independent Review test", [node["name"] for node in reopened.tops()])
        other = self.hosts[server.key_of(self.second)]
        self.assertNotIn("Independent Review test", other.call(lambda fc: [n["name"] for n in fc.tops()]))
        # A second writer's change on disk must survive a retry by the still-open host.
        external = reopened.tool("create_node", {"type": "RECTANGLE", "name": "External"})
        reopened.cmd("file.save")
        with self.assertRaisesRegex(RuntimeError, "changed on disk"):
            app.save_project({"snapshot": snapshot})
        self.assertEqual(reopened.node(external["id"])["name"], "External")

    def test_review_host_is_local_and_keeps_mcp_file_and_network_limits(self):
        from fc import FC, _cli, _mcp_help
        from guests import invite_server

        if "--review-host-file" not in _mcp_help(tuple(_cli())):
            self.skipTest("requires the Review CLI for FigCraft 0.19")
        fc = FC(file=self.first, host=True)
        self.addCleanup(fc.close)
        self.assertRegex(invite_server(fc.local_session["link"]), r"^ws://127\.0\.0\.1:\d+/?$")
        with tempfile.TemporaryDirectory() as outside:
            other = shutil.copyfile(self.first, os.path.join(outside, "other.figcraft"))
            with self.assertRaisesRegex(RuntimeError, "outside"):
                fc.cmd("file.open", path=other)
        with self.assertRaises(RuntimeError):
            fc.cmd("collab.host", bind="lan")

    def test_prepared_save_commits_exact_bytes_and_refuses_a_changed_revision(self):
        from fc import FC
        fc = FC(file=self.first)
        self.addCleanup(fc.close)
        path = Path(self.first)
        original = path.read_bytes()
        fc.cmd("node.create", type="rectangle", name="First edit")
        try:
            snapshot = fc.cmd("file.saveAs", data=True, prepare=True)
        except RuntimeError as error:
            if "unknown parameter `prepare`" in str(error):
                self.skipTest("stock CLI without the Review extension")
            raise
        fc.cmd("node.create", type="rectangle", name="Concurrent edit")
        self.assertFalse(fc.cmd("file.save", preparedRevision=snapshot["revision"])["saved"])
        self.assertEqual(path.read_bytes(), original)
        snapshot = fc.cmd("file.saveAs", data=True, prepare=True)
        self.assertTrue(fc.cmd("file.save", preparedRevision=snapshot["revision"])["saved"])
        self.assertEqual(path.read_bytes(), base64.b64decode(snapshot["data"]))
        self.assertFalse(fc.cmd("file.save", preparedRevision=snapshot["revision"])["saved"])

    def test_matching_guest_save_refuses_a_stale_design(self):
        from fc import FC
        from projects import create_blank
        path = Path(create_blank(Path(self.first).parent, "Save comparison"))
        fc = FC(file=str(path))
        self.addCleanup(fc.close)
        original = path.read_bytes()
        stale = fc.cmd("file.saveAs", data=True)["data"]
        fc.cmd("node.create", type="rectangle", name="Current edit")
        try:
            result = fc.cmd("file.save", matchingSnapshot=stale)
        except RuntimeError as error:
            if "unknown parameter `matchingSnapshot`" in str(error):
                self.skipTest("stock CLI without the Review extension")
            raise
        self.assertFalse(result["saved"])
        self.assertEqual(path.read_bytes(), original)
        current = fc.cmd("file.saveAs", data=True)["data"]
        self.assertTrue(fc.cmd("file.save", matchingSnapshot=current)["saved"])
        reopened = FC(file=str(path))
        self.addCleanup(reopened.close)
        self.assertIn("Current edit", [node["name"] for node in reopened.tops()])

    def test_concurrent_opens_share_one_live_host(self):
        threads = [threading.Thread(target=self.server.open_project, args=(self.first,)) for _ in range(3)]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join(10)
            self.assertFalse(thread.is_alive())
        self.assertEqual(len(self.hosts), 1)

    def test_idle_host_waits_for_requests_agents_peers_and_unsaved_edits(self):
        server = self.server
        with mock.patch.object(server.ProjectApp, "watch"):
            opened = server.open_project(self.first)
        key = server.key_of(self.first)
        app = self.hosts[key]
        with mock.patch.object(server, "PROJECT_IDLE_SECONDS", 0):
            idle = {"peers": []}
            app.requests = 2
            self.assertFalse(app.retire_if_idle(idle))
            app.requests = 1
            self.assertFalse(app.retire_if_idle(idle))
            app.requests = 0
            app.procs["turn"] = (None, self.first, 0)
            self.assertFalse(app.retire_if_idle(idle))
            app.procs.clear()
            self.assertFalse(app.retire_if_idle({"peers": [{"id": 7}]}))
            app.fc.cmd("node.create", type="rectangle", name="Retained edit")
            self.assertFalse(app.retire_if_idle(idle))
            app.fc.cmd("file.save")
            self.assertTrue(app.retire_if_idle(idle))
            self.assertNotIn(key, self.hosts)
            self.assertIsNotNone(app.fc.p.poll())
        with mock.patch.object(server.ProjectApp, "watch"):
            self.assertEqual(server.open_project(self.first), opened)
        self.assertIn("Retained edit", [n["name"] for n in self.hosts[key].fc.tops()])

    def test_dashboard_request_is_idempotent_and_first_result_autosaves(self):
        import time
        server = self.server
        self.enterContext(mock.patch.dict(os.environ, {"FIGCRAFT_REVIEW_LANG": "en"}))
        folder = Path(self.first).parent
        self.enterContext(mock.patch.multiple(server, STATE=str(folder), CHATS_DIR=str(folder / "chats"),
                                             SETTINGS=str(folder / "settings.json"), IMAGES=str(folder / "images")))
        self.enterContext(mock.patch.object(server.APP, "chats", {}))
        self.enterContext(mock.patch.object(server.APP, "settings", {"projectsFolder": str(folder / "output")}))
        self.enterContext(mock.patch.object(server.APP, "agent_list", return_value=[
            {"id": "codex", "ok": True, "models": [{"id": "test"}]}]))
        ref = server.APP.upload({"name": "reference.png", "data": "aW1hZ2U="})
        body = {"requestId": "1234" * 8, "brief": "Кофейня", "format": "Дашборд",
                "reference": {"path": ref["path"], "title": "reference.png"}, "agent": "codex", "model": "test", "effort": "high"}
        seen_draft = []
        def draw(app, chat, reply, agent, model, text, chips, variants, draft):
            seen_draft.append(draft)
            guest = app.guests.get(chat["file"], 0, agent.name)
            guest.run(lambda fc: fc.tool("create_node", {"type": "FRAME", "name": "Кофейня", "width": 320, "height": 200}))
            app.finish(chat, reply, None, None, guest, time.time())

        with mock.patch.object(server.ProjectApp, "turn", draw):
            first = server.create_project(body)
            self.assertEqual(first, server.create_project(body))
            chat = next(iter(server.APP.chats.values()))
            deadline = time.monotonic() + 15
            while chat["messages"][-1]["running"] and time.monotonic() < deadline:
                time.sleep(0.05)
            draft_body = {**body, "requestId": "5678" * 8, "brief": "Презентация", "draft": True}
            draft_created = server.create_project(draft_body)
            draft_chat = next(c for c in server.APP.chats.values() if c.get("creationId") == draft_body["requestId"])
            deadline = time.monotonic() + 15
            while draft_chat["messages"][-1]["running"] and time.monotonic() < deadline:
                time.sleep(0.05)
        reply = chat["messages"][-1]
        self.assertTrue(reply.get("projectSaved"), reply)
        self.assertNotIn("saveFirstDesign", chat)
        self.assertEqual(len(chat["messages"]), 2)
        self.assertEqual(reply["effort"], "high")
        self.assertFalse(chat["messages"][0].get("draft"))
        self.assertFalse(reply.get("draft"))
        self.assertTrue(draft_chat["messages"][0].get("draft"))
        self.assertTrue(draft_chat["messages"][-1].get("draft"))
        self.assertEqual(seen_draft, [False, True])
        self.assertTrue(draft_created["url"].endswith("?chat=" + draft_chat["id"]))
        self.assertIn("Creation guide — Dashboard", chat["messages"][0]["text"])
        self.assertTrue(os.path.samefile(chat["messages"][0]["segments"][-1]["path"], ref["path"]))
        self.assertTrue(first["url"].endswith("?chat=" + chat["id"]))
        self.assertEqual(len(list((folder / "output").glob("*.figcraft"))), 2)
        self.assertTrue(server.projects.thumbnail(first["path"]).startswith(b"\x89PNG"))
        self.assertIn(chat["id"], [item["id"] for item in server.dashboard()["chats"]])
        from fc import FC
        reopened = FC(file=first["path"])
        self.addCleanup(reopened.close)
        self.assertIn("Кофейня", [node["name"] for node in reopened.tops()])
        duplicate = server.projects.create_blank(folder / "output", "Кофейня")
        self.assertEqual(Path(duplicate).name, "Кофейня (2).figcraft")

    def test_dashboard_legacy_history_and_relocate(self):
        server = self.server
        folder = Path(self.first).parent
        missing = str(folder / "moved.figcraft")
        server.store(server.RECENTS, [missing, self.first])
        self.enterContext(mock.patch.object(server.APP, "chats", {
            "old": {"id": "old", "file": missing, "title": "Earlier", "agent": "codex", "model": "test", "updated": 1, "messages": []}}))
        self.enterContext(mock.patch.object(server, "CHATS_DIR", str(folder / "chats")))
        cards = server.dashboard()["projects"]
        self.assertEqual([(r["available"], r["opened"]) for r in cards], [(False, None), (True, None)])
        self.assertFalse(self.hosts)
        old_chat = self.server.APP.chats["old"]
        old_chat["file"] = self.second
        imported = server.dashboard()["projects"][-1]
        self.assertTrue(imported["fromHistory"])
        self.assertIsNone(imported["opened"])
        self.assertEqual(server.known_project_path(imported["key"]), self.second)
        old_chat["file"] = missing
        moved = server.reopen_project(self.second, missing)
        self.assertEqual(server.APP.chats["old"]["file"], moved["path"])
        self.assertEqual(server.dashboard()["chats"][0]["id"], "old")
        after = server.dashboard()["projects"]
        self.assertEqual([r["path"] for r in after], [self.second, self.first])
        self.assertIsInstance(after[0]["opened"], float)
        self.assertEqual(server.dashboard()["projects"], after)

    def test_history_card_and_legacy_link_reopen_the_same_project(self):
        from bridge import INIT_INSTRUCTIONS

        server = self.server
        alias = os.path.join(os.path.dirname(self.first), ".", os.path.basename(self.first))
        if os.name == "nt":
            alias = alias.upper()
        history = {"id": "past", "file": alias, "title": "Earlier", "agent": "codex",
                   "model": "test", "updated": 1, "messages": []}
        self.enterContext(mock.patch.object(server.APP, "chats", {"past": history, "other": {
            **history, "id": "other", "file": self.second}}))
        self.enterContext(mock.patch.object(server.APP, "settings", server.APP.settings.copy()))
        self.enterContext(mock.patch.object(server.ProjectApp, "watch"))
        page = b"<html>Review</html>"
        self.enterContext(mock.patch.object(server, "page_cached", return_value=(200, page, None, None)))
        httpd = self.enterContext(ThreadingHTTPServer(("127.0.0.1", 0), server.Handler))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.shutdown)
        base = f"http://127.0.0.1:{httpd.server_port}"
        with urllib.request.urlopen(base + "/api/dashboard") as response:
            card, = (p for p in json.load(response)["projects"] if p["path"] == alias)
        canonical = server.key_of(self.first)
        self.assertEqual(card["key"], canonical)
        for key in (card["key"], server.key_of(alias)):
            prefix = f"{base}/p/{key}/"
            with urllib.request.urlopen(prefix + "?chat=past") as response:
                self.assertEqual(response.read(), page)
            with urllib.request.urlopen(prefix + "api/chat?id=past") as response:
                chat = json.load(response)
                self.assertEqual((chat["id"], chat["file"]), ("past", self.first))
            with self.assertRaises(urllib.error.HTTPError) as missing:
                urllib.request.urlopen(prefix + "api/chat?id=other")
            self.assertEqual(missing.exception.code, 404)
            missing.exception.close()
        self.assertEqual(list(self.hosts), [canonical])
        self.assertEqual(len(server.dashboard()["projects"]), 2)

        app = self.hosts[canonical]
        guest = app.guests.get(alias)
        with mock.patch.object(app, "start_turn") as start, mock.patch.object(server, "store"):
            app.send({"chat": "past", "text": "Continue"})
        self.assertIs(start.call_args.args[0], history)
        bridge = subprocess.run([sys.executable, server.BRIDGE, "--project", canonical, "--doc", server.key_of(alias),
                                 "--port", str(httpd.server_port), "--token", app.token],
                                input='{"id":1,"method":"initialize"}\n', capture_output=True, text=True,
                                encoding="utf-8", timeout=15, check=True)
        expected = {**guest.init, "instructions": INIT_INSTRUCTIONS} if guest.init.get("instructions") else guest.init
        self.assertEqual(json.loads(bridge.stdout)["result"], expected)
