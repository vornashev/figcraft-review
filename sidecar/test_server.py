"""python3 -m unittest sidecar/test_server.py — chats, prompts and turn bookkeeping without FigCraft or an agent."""

import atexit
import base64
import gzip
import json
import os
import queue
import shutil
import sys
import tempfile
import threading
import time
import unittest
import zipfile
from pathlib import Path
from unittest import mock

os.environ["XDG_STATE_HOME"] = tempfile.mkdtemp(prefix="figcraft-agent-test-")
atexit.register(shutil.rmtree, os.environ["XDG_STATE_HOME"], True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402
from server import App, new_steps, prompt_text, title_of  # noqa: E402

os.environ.setdefault("FIGCRAFT_REVIEW_LANG", "ru")  # the texts below are the Russian ones


def setUpModule():
    # Other suites can import server before this module selects its temporary XDG folder.
    root = unittest.enterModuleContext(tempfile.TemporaryDirectory())
    paths = {"CHATS_DIR": "chats", "OLD_CHATS": "chats.json", "SETTINGS": "settings.json",
             "IMAGES": "images", "SHOTS": "shots", "RECENTS": "projects.json"}
    unittest.enterModuleContext(mock.patch.multiple(server, STATE=root, **{k: os.path.join(root, v) for k, v in paths.items()}))


class Page(unittest.TestCase):
    def test_the_built_chat_or_how_to_build_it(self):
        with tempfile.TemporaryDirectory() as d:
            built = os.path.join(d, "index.html")
            self.assertEqual(server.page(built)[0], 503)
            self.assertIn(b"run build", server.page(built)[1])
            with open(built, "w", encoding="utf-8") as f:
                f.write("<div id=root>")
            self.assertEqual(server.page(built), (200, b"<div id=root>"))
            with open(built, "w", encoding="utf-8") as f:
                f.write('<html lang="ru"><div id=root>')
            with mock.patch.dict(os.environ, {"FIGCRAFT_REVIEW_LANG": "en"}):
                self.assertEqual(
                    server.page(built), (200, b'<html lang="en"><div id=root>'), "its texts follow <html lang>"
                )
                code, raw, gz, etag = server.page_cached(built)
                self.assertEqual((code, raw, gz), (200, b'<html lang="en"><div id=root>', None))
                self.assertTrue(etag and etag.startswith('"'))
                big = '<html lang="ru">' + ("<div>figcraft</div>" * 100)
                with open(built, "w", encoding="utf-8") as f:
                    f.write(big)
                code, raw, gz, etag2 = server.page_cached(built)
                self.assertEqual((code, gzip.decompress(gz)), (200, raw))
                self.assertNotEqual(etag, etag2)
        self.assertTrue(server.PAGE.endswith(os.path.join("web", "dist", "index.html")))


class LiveCanvas(unittest.TestCase):
    def test_wasm_gzip_reuses_release_data_and_decodes_to_identical_bytes(self):
        canvas = server.live_canvas
        payload = bytes(range(256)) * 100
        with tempfile.TemporaryDirectory() as folder:
            bundle = Path(folder, "web.zip")
            with zipfile.ZipFile(bundle, "w", zipfile.ZIP_DEFLATED) as archive:
                archive.writestr(f"{canvas.BUNDLE}/runtime.wasm", payload)
            with mock.patch.object(canvas, "bundle_path", return_value=bundle):
                raw, mime, encoding = canvas.asset(folder, "runtime.wasm")
                self.assertEqual((raw, mime, encoding), (payload, "application/wasm", None))
                wire, mime, encoding = canvas.asset(folder, "runtime.wasm", True)
                self.assertEqual((gzip.decompress(wire), mime, encoding), (payload, "application/wasm", "gzip"))
                self.assertLess(len(wire), len(raw))
                self.assertEqual(canvas.prefetch_urls(folder), ["/figcraft-web/runtime.wasm"])
                tag = canvas.etag(folder, "runtime.wasm")
                self.assertTrue(tag and tag.startswith('"') and tag.endswith('"'))
            with mock.patch.object(canvas, "bundle_path", return_value=Path(folder, "missing.zip")):
                self.assertEqual(canvas.prefetch_urls(folder), [])
        self.assertTrue(canvas.accepts_gzip("br, gzip"))
        self.assertFalse(canvas.accepts_gzip("gzip;q=0, *;q=1"))
        self.assertFalse(canvas.accepts_gzip(""))

    def test_reuses_host_and_pins_commands_to_the_requested_file(self):
        app = mock.Mock(doc={"path": "/my.figcraft"})
        fc = mock.Mock()
        app.call.side_effect = lambda fn, path: fn(fc)
        shared = {"status": "live", "role": "host", "url": "ws://127.0.0.1/session"}
        fc.cmd.side_effect = [{"status": "off"}, shared, shared, {"status": "connecting"}]
        with mock.patch.object(server.live_canvas, "ensure_bundle"):
            for _ in range(2):
                self.assertEqual(App.open_canvas(app, {"path": "/my.figcraft"}), {"url": shared["url"]})
            with self.assertRaises(ValueError):
                App.open_canvas(app, {"path": "/my.figcraft"})
            with self.assertRaises(ValueError):
                App.open_canvas(app, {"path": "/other.figcraft"})
        self.assertEqual([call.args[1] for call in app.call.call_args_list], ["/my.figcraft"] * 3)
        self.assertEqual(fc.cmd.call_args_list, [
            mock.call("collab.peers"), mock.call("collab.host", bind="local", port=0),
            mock.call("collab.peers"), mock.call("collab.peers"),
        ])


class Prompt(unittest.TestCase):
    def test_segments(self):
        segs = [
            {"kind": "text", "text": "Сделай "},
            {"kind": "layer", "id": 12, "label": "Title"},
            {"kind": "text", "text": " крупнее, как "},
            {"kind": "image", "path": "/x.png", "label": "Картинка 1"},
            {"kind": "text", "text": " и по "},
            {"kind": "remark", "num": 7, "label": "#7 Кнопка"},
        ]
        self.assertEqual(prompt_text(segs), "Сделай «Title» (#12) крупнее, как [картинка 1] и по [замечание #7]")
        self.assertEqual(title_of(segs), "Сделай Title крупнее, как Картинка 1 и по #7 Кнопка")

    def test_files_of_any_type_and_size(self):
        self.assertEqual(
            prompt_text(
                [{"kind": "text", "text": "Сверь с "}, {"kind": "file", "path": "/s/t.json", "label": "tokens.json"}]
            ),
            "Сверь с [файл tokens.json]",
        )
        with tempfile.TemporaryDirectory() as d, mock.patch("server.IMAGES", d):
            big = b"x" * (9 << 20)  # over the old 8 MB cap
            up = App.upload(
                None, {"data": "data:application/zip;base64," + base64.b64encode(big).decode(), "name": "../log.zip"}
            )
            self.assertEqual(
                (os.path.dirname(up["path"]), up["path"].endswith("-log.zip"), up["size"]), (d, True, len(big))
            )

    def test_new_steps(self):
        self.assertEqual(new_steps(["b", "a"], ["d", "c", "b", "a"]), 2)
        self.assertEqual(new_steps(["b", "a"], ["b", "a"]), 0)
        self.assertEqual(new_steps([], ["x"]), 1)
        self.assertEqual(new_steps(["b", "a"], ["a"]), 0)  # undone below the old top: claim nothing
        same = ["Set properties"] * 3
        self.assertEqual(new_steps(same, ["Set properties"] * 5), 2)


class Follow(unittest.TestCase):
    VIEW = {"vw": 1200, "vh": 800, "zoom": 1, "cx": 600, "cy": 400}

    def test_a_new_screen_comes_into_view(self):
        self.assertIsNone(server.fit([{"x": 100, "y": 100, "width": 400, "height": 300}], self.VIEW), "in view already")
        self.assertEqual(
            server.fit([{"x": 5000, "y": 0, "width": 400, "height": 300}], self.VIEW),
            {"zoom": 1.0, "cx": 5200, "cy": 150},
            "never past 100%",
        )
        wide = server.fit([{"x": 0, "y": 0, "width": 1440, "height": 900}], {**self.VIEW, "cx": 9000})
        self.assertEqual(wide["cx"], 720)
        self.assertLess(wide["zoom"] * 1440, 1200)
        tall = server.fit([{"x": 0, "y": 0, "width": 1440, "height": 9000}], {**self.VIEW, "cx": 9000})
        self.assertAlmostEqual(tall["zoom"], 0.88 * 1200 / 1440, 3)
        self.assertLess(tall["cy"] - 400 / tall["zoom"], 0, "a long page shows from its top")
        tiny = {**self.VIEW, "zoom": 0.04, "cx": 3000, "cy": 3000}
        self.assertIsNotNone(
            server.fit([{"x": 2900, "y": 2900, "width": 400, "height": 300}], tiny), "a speck isn't in view"
        )
        self.assertIsNone(server.fit([], self.VIEW))
        self.assertIsNone(server.fit([{"x": 0}], {}))


class Marks(unittest.TestCase):
    def test_lines(self):
        text = "Поправил.\n✓ #3 Заголовок 28 px из стиля Heading\n? #4 — Какой отступ? | 16 | 24\nне #5 ✓\n✓#6: готово"
        self.assertEqual(
            server.marks(text),
            [
                (3, "done", "Заголовок 28 px из стиля Heading", []),
                (4, "ask", "Какой отступ?", ["16", "24"]),
                (6, "done", "готово", []),
            ],
        )

    def test_prompt(self):
        s = server.SYSTEM.format(name="x", path="/d/x.figcraft")
        self.assertIn("✓ #N", s)
        self.assertNotIn("doc.list", s)  # the agent's FigCraft holds only its file
        self.assertIn("Скиллы по дизайну", s)


class AgentEnv(unittest.TestCase):
    def test_each_login_gets_its_config_folder(self):
        from agents import ClaudeAccount

        os.environ["CLAUDE_CONFIG_DIR"] = "/x/.claude-second"
        try:
            self.assertNotIn("CLAUDE_CONFIG_DIR", server.agent_env(server.AGENTS["claude"]))
            self.assertEqual(server.agent_env(ClaudeAccount("c2", "/y"))["CLAUDE_CONFIG_DIR"], "/y")
        finally:
            del os.environ["CLAUDE_CONFIG_DIR"]

    def test_review_py_acts_on_the_chats_file_as_the_agent(self):
        env = server.agent_env(server.AGENTS["claude"], "/d/x.figcraft")
        self.assertEqual(
            (env["FIGCRAFT_DOCUMENT"], env["FIGCRAFT_AGENT"]), ("/d/x.figcraft", server.AGENTS["claude"].name)
        )
        self.assertNotIn("FIGCRAFT_DOCUMENT", server.agent_env(server.AGENTS["claude"]))

    def test_parent_antigravity_vars_are_stripped(self):
        os.environ["ANTIGRAVITY_CONVERSATION_ID"] = "parent-conv"
        os.environ["ANTIGRAVITY_LS_ADDRESS"] = "localhost:12345"
        try:
            env = server.agent_env(server.AGENTS["antigravity"])
            self.assertNotIn("ANTIGRAVITY_CONVERSATION_ID", env)
            self.assertNotIn("ANTIGRAVITY_LS_ADDRESS", env)
            self.assertEqual(env["FIGCRAFT_AGENT"], "Antigravity")
        finally:
            os.environ.pop("ANTIGRAVITY_CONVERSATION_ID", None)
            os.environ.pop("ANTIGRAVITY_LS_ADDRESS", None)


class Comments(unittest.TestCase):
    """FigCraft's comment threads beside the remarks: who each waits for, and what the agent is told."""

    THREADS = [
        {
            "id": 1,
            "text": "@Claude кнопка мелкая",
            "author": "Тёма",
            "pageName": "Главная",
            "frameName": "Шапка",
            "mentions": [{"name": "Claude"}],
            "replies": [],
        },
        {
            "id": 2,
            "text": "Заголовок жирнее",
            "author": "Тёма",
            "pageName": "Главная",
            "replies": [
                {"author": "Тёма", "text": "@Codex глянь", "mentions": [{"name": "Codex"}]},
                {"author": "Claude (agent)", "agent": True, "text": "Сделал Bold"},
            ],
        },
    ]

    def setUp(self):
        self.app = App()
        self.app.push = lambda e: None
        self.calls = []

        class Fc:
            def cmd(_, command, **params):
                self.calls.append((command, params))
                if command == "comment.list":
                    return {"comments": self.THREADS}
                if command == "comment.prompt":
                    return {
                        "text": "# FigCraft feedback\n\nFix these comments… resolve…\n\n## Comment 1 — Page\n\n> @Claude кнопка мелкая\n"
                    }

        self.fc = Fc()
        self.app.on_doc = lambda fn: fn(self.fc)

    def test_the_list_says_who_each_thread_waits_for(self):
        first, second = self.app.comment_list()
        self.assertEqual(
            (first["answered"], first["last"], first["mentions"], first["frame"]), (False, None, ["Claude"], "Шапка")
        )
        self.assertEqual(
            (second["answered"], second["last"], second["replies"]), (True, ["Claude (agent)", "Сделал Bold"], 2)
        )
        self.assertEqual(second["mentions"], ["Codex"], "mentions in replies count too")
        self.assertEqual(self.calls[0], ("comment.list", {"filter": "open"}))

    def test_an_app_without_comments_gives_none(self):
        def broken(fn):
            raise RuntimeError("unknown command")

        self.app.on_doc = broken
        self.assertEqual(self.app.comment_list(), [])

    def test_the_agent_gets_the_threads_without_figcrafts_resolve_instructions(self):
        ctx, _ = self.app.context([{"kind": "comment", "id": 1}], lambda fn: fn(self.fc))
        self.assertIn("## Comment 1", ctx)
        self.assertNotIn("resolve", ctx)
        self.assertEqual(prompt_text([{"kind": "comment", "id": 1, "label": "x"}]), "[комментарий 1]")
        self.assertIn("comment.reply", server.SYSTEM.format(name="x", path="/x"))

    def test_open_remarks_bring_the_unanswered_threads(self):
        self.app.remark_context = lambda run, nums: "Открытых замечаний нет."
        ctx, _ = self.app.context([{"kind": "remarks"}], lambda fn: fn(self.fc))
        self.assertIn("Открытые комментарии FigCraft", ctx)
        self.assertEqual(
            [p for c, p in self.calls if c == "comment.prompt"],
            [{"ids": [1], "filter": "all"}],
            "thread 2 waits for the designer: the agent answered it",
        )

    def test_the_designers_acts_go_through_the_control_channel(self):
        sent = []
        self.app.as_designer = lambda command, **params: sent.append((command, params))
        for act in ("go", "resolve"):
            self.app.comment_act({"id": 2, "action": act})
        self.app.comment_act({"id": 2, "action": "reply", "text": " ок "})
        self.assertEqual(
            sent,
            [("comment.open", {"id": 2}), ("comment.resolve", {"id": 2}), ("comment.reply", {"id": 2, "text": "ок"})],
        )
        with self.assertRaises(ValueError):
            self.app.comment_act({"id": "2", "action": "go"})


class DesignMd(unittest.TestCase):
    def test_found_up_to_the_project_root_and_saved_from_an_answer(self):
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(os.path.join(d, "repo", ".git"))
            os.makedirs(os.path.join(d, "repo", "design"))
            f = os.path.join(d, "repo", "design", "x.figcraft")
            self.assertEqual(server.design_md(f), (None, os.path.join(d, "repo", "DESIGN.md")))
            reply = {
                "parts": [
                    {"kind": "text", "text": "Вот:\n```design-md\n# X — design context\nTODO: уточнить\n```\nГотово."}
                ]
            }
            App.save_design_md({"file": f}, reply)
            self.assertEqual(reply["saved"], os.path.join(d, "repo", "DESIGN.md"))
            self.assertEqual(open(reply["saved"], encoding="utf-8").read(), "# X — design context\nTODO: уточнить\n")
            self.assertEqual(server.design_md(f)[0], reply["saved"])
            App.save_design_md({"file": f}, {"parts": [{"kind": "text", "text": "```design-md\n# v2\n```"}]})
            self.assertEqual(
                open(reply["saved"] + ".bak", encoding="utf-8").read(),
                "# X — design context\nTODO: уточнить\n",
                "the old one is kept",
            )
            nothing = {"parts": [{"kind": "text", "text": "без блока"}]}
            App.save_design_md({"file": f}, nothing)
            self.assertNotIn("saved", nothing)
            loose = os.path.join(d, "loose", "y.figcraft")
            os.makedirs(os.path.dirname(loose))
            self.assertEqual(
                server.design_md(loose)[1], os.path.join(d, "loose", "DESIGN.md"), "no project: next to the file"
            )


class FakeGuest:
    """A guest whose FigCraft is a list of undo labels (newest first)."""

    def __init__(self, undo):
        self.undo, self.path = undo, "/tmp/a.figcraft"

    def run(self, fn):
        return fn(self)

    def doc(self, depth=0):
        return {"history": {"undo": list(self.undo)}}

    def cmd(self, command, **params):
        if command == "edit.undo":
            self.undo.pop(0)
        return {}


class ChatStream(unittest.TestCase):
    def test_parallel_replies_coalesce_separately_and_do_not_retransmit_history(self):
        app = App()
        replies = [{"role": "assistant", "parts": []} for _ in range(2)]
        chat = {"id": "test-stream", "messages": [{"role": "user", "text": "x" * 1024} for _ in range(298)] + replies}
        app.chats[chat["id"]] = chat
        events = queue.Queue()
        app.listeners.append(events)
        with mock.patch.object(threading, "Timer") as timer:
            for reply in replies:
                for token in ("a", "b"):
                    app.apply(chat, reply, {"kind": "delta", "text": token})
            timer.assert_called_once()
            app.flush_messages()
        for index in (298, 299):
            data = events.get_nowait()
            event = json.loads(data)
            self.assertEqual((event["type"], event["rows"][0][0], event["length"]), ("chat-patch", index, 300))
            self.assertEqual(event["rows"][0][1]["parts"][0]["text"], "ab")
            self.assertLess(len(data.encode()), len(json.dumps(chat).encode()) // 100)
        self.assertTrue(events.empty())
        chat["messages"] = chat["messages"][1:] + [{"role": "user", "text": "next"}]
        app.push_chat(chat, appended=1)
        event = json.loads(events.get_nowait())
        self.assertEqual((event["seq"], event["length"], event["appended"]), (3, 300, 1))
        self.assertEqual(event["rows"], [[299, chat["messages"][-1]]])


class Turn(unittest.TestCase):
    def setUp(self):
        self.app = App()
        self.app.push = lambda e: None
        self.chat = {
            "id": "c1",
            "file": "/tmp/a.figcraft",
            "fileName": "a",
            "title": "t",
            "messages": [],
            "session": None,
        }
        self.reply = {"role": "assistant", "parts": [], "running": True}
        self.chat["messages"].append(self.reply)

    def feed(self, *events):
        return [self.app.apply(self.chat, self.reply, e) for e in events]

    def test_a_skill_the_agent_opens_itself(self):
        self.app.took_skill = lambda chat, reply, name: reply.setdefault("skills", []).append(
            {"name": name, "level": "auto"}
        )
        self.feed({"kind": "step", "id": "r", "label": "Read · SKILL.md", "status": "run", "skill": "better-ui"})
        self.assertEqual(self.reply["skills"], [{"name": "better-ui", "level": "auto"}])

    def test_streaming_then_final_text(self):
        self.feed({"kind": "session", "id": "s1"}, {"kind": "delta", "text": "Смот"}, {"kind": "delta", "text": "рю"})
        self.assertEqual(self.reply["parts"], [{"kind": "text", "text": "Смотрю", "streaming": True}])
        self.feed(
            {"kind": "text", "text": "Смотрю."},
            {"kind": "step", "id": "t", "label": "set_properties", "status": "run", "mut": True, "ids": [3]},
            {"kind": "step", "id": "t", "status": "ok", "ids": [4]},
            {"kind": "delta", "text": "Го"},
        )
        p = self.reply["parts"]
        self.assertEqual(p[0], {"kind": "text", "text": "Смотрю.", "streaming": False})
        self.assertEqual((p[1]["status"], p[1]["ids"]), ("ok", [3, 4]))
        self.assertEqual(p[2]["text"], "Го")
        self.assertEqual(self.chat["session"], "s1")

    def test_a_screenshot_is_kept_for_the_chat(self):
        for started in (True, False):
            with self.subTest(started=started):
                self.reply["parts"] = []
                if started:
                    self.feed({"kind": "step", "id": "s", "label": "screenshot", "status": "run"})
                self.feed(
                    {
                        "kind": "step",
                        "id": "s",
                        "label": "screenshot",
                        "status": "ok",
                        "images": [{"type": "image/png", "data": "iVBORw0KGgo="}],
                    }
                )
                shots = self.reply["parts"][0]["shots"]
                self.assertEqual(len(shots), 1)
                self.assertTrue(shots[0].startswith(server.SHOTS) and shots[0].endswith(".png"))
                with open(shots[0], "rb") as f:
                    self.assertEqual(f.read(), b"\x89PNG\r\n\x1a\n")

    def test_old_screenshots_go(self):
        self.app.settings["shotDays"] = 7
        old, new = self.app.keep_images([{"type": "image/png", "data": "iVBORw0KGgo="}] * 2)
        os.utime(old, (time.time() - 8 * 86400,) * 2)
        info = self.app.agent_shots()
        self.assertEqual(self.app.agent_shots(7, remove=True)["count"], info["count"] - 1)
        self.assertFalse(os.path.exists(old))
        self.assertTrue(os.path.exists(new))
        self.assertEqual(self.app.agent_shots(remove=True)["count"], 0)
        self.assertFalse(os.path.exists(new))

    def test_catalog_values(self):
        names = {"VariableID:2": "color/bg"}
        self.assertEqual(
            server.value_of({"type": "color", "value": {"r": 1, "g": 0, "b": 0.5, "a": 1}}, names), "#FF0080"
        )
        self.assertEqual(
            server.value_of({"type": "color", "value": {"r": 0, "g": 0, "b": 0, "a": 0.5}}, names), "#00000080"
        )
        self.assertEqual(server.value_of({"type": "alias", "value": "VariableID:2"}, names), "→ color/bg")
        self.assertEqual(server.value_of({"type": "float", "value": 16.0}, names), "16")
        self.assertEqual(server.value_of({"type": "string", "value": "Inter"}, names), "«Inter»")
        # colours calculated from others (FigCraft 0.13)
        self.assertEqual(
            server.value_of({"type": "colorAlpha", "value": {"variable": "VariableID:2", "opacity": 0.4}}, names),
            "= color/bg × 40%",
        )
        self.assertEqual(
            server.value_of(
                {
                    "type": "colorMix",
                    "value": {
                        "from": {"variable": "VariableID:2"},
                        "t": 0.30000001,
                        "to": {"literal": {"r": 1, "g": 0, "b": 0, "a": 1}},
                    },
                },
                names,
            ),
            "= mix(color/bg, #FF0000, 0.3)",
        )
        self.assertEqual(
            server.type_of(
                {
                    "font_family": "Inter",
                    "font_style": "SemiBold",
                    "font_size": 80.0,
                    "line_height": {"unit": "percent", "value": 104.0},
                    "letter_spacing": {"unit": "percent", "value": -3.0},
                }
            ),
            "Inter SemiBold 80/104% -3%",
        )
        self.assertEqual(
            server.type_of(
                {
                    "font_family": "Inter",
                    "font_style": "Regular",
                    "font_size": 13.0,
                    "line_height": {"unit": "auto"},
                    "letter_spacing": {"unit": "percent", "value": 0.0},
                }
            ),
            "Inter Regular 13/auto",
        )

    def test_a_resumed_sessions_turn_costs_what_it_adds(self):
        # Claude reports the whole session's cost; a new session (another agent) starts from zero
        self.feed({"kind": "session", "id": "s1"}, {"kind": "done", "cost": 11.18})
        self.assertEqual(self.reply["cost"], 11.18)
        self.feed({"kind": "done", "cost": 12.04})
        self.assertAlmostEqual(self.reply["cost"], 0.86)
        self.feed({"kind": "session", "id": "s2"}, {"kind": "done", "cost": 0.5})
        self.assertEqual(self.reply["cost"], 0.5)

    def test_request_costs_add_up_and_survive_done(self):
        self.feed(
            {"kind": "usage", "input": 87127, "output": 32231, "cacheRead": 1609315, "cost": 0.12},
            {"kind": "usage", "cost": 0.373121625},
            {"kind": "done"},
        )
        self.assertAlmostEqual(self.reply["cost"], 0.493121625)
        # A resumed pi turn starts its own sum, rather than subtracting the previous turn's cost.
        self.reply = {"role": "assistant", "parts": [], "running": True}
        self.feed({"kind": "usage", "cost": 0.1}, {"kind": "done"})
        self.assertEqual(self.reply["cost"], 0.1)

    def test_free_and_unknown_request_cost(self):
        self.feed({"kind": "usage", "input": 10}, {"kind": "done"})
        self.assertIsNone(self.reply.get("cost"))
        self.feed({"kind": "usage", "cost": 0}, {"kind": "done"})
        self.assertEqual(self.reply["cost"], 0)

    def test_usage_adds_up(self):
        self.feed(
            {"kind": "usage", "input": 10, "output": 5, "cacheRead": 90, "turns": 1, "context": 100},
            {"kind": "usage", "input": 2, "output": 7, "cacheRead": 100, "turns": 1, "context": 109, "window": 200000},
        )
        self.assertEqual(
            self.reply["usage"],
            {
                "input": 12,
                "output": 12,
                "cacheRead": 190,
                "cacheWrite": 0,
                "turns": 2,
                "context": 109,
                "window": 200000,
                "requests": [
                    {"input": 10, "output": 5, "cacheRead": 90, "cacheWrite": 0, "context": 100},
                    {"input": 2, "output": 7, "cacheRead": 100, "cacheWrite": 0, "context": 109},
                ],
            },
        )

    def test_usage_window_falls_back_to_model(self):
        self.app.agents = [{"id": "pi", "models": [{"id": "google/gemini-2.5-flash", "window": 1000000}]}]
        self.reply = {"role": "assistant", "agent": "pi", "model": "google/gemini-2.5-flash", "parts": [], "running": True}
        self.feed({"kind": "usage", "input": 10, "output": 5, "cacheRead": 90, "turns": 1, "context": 100})
        self.assertEqual(self.reply["usage"]["window"], 1000000)

    def test_steps_time_themselves(self):
        with mock.patch("server.time.time", side_effect=[100.0, 100.4]):
            self.feed(
                {"kind": "step", "id": "s", "label": "component.create · Button", "status": "run"},
                {"kind": "step", "id": "s", "status": "ok"},
            )
        self.assertEqual((self.reply["parts"][0]["t0"], self.reply["parts"][0]["took"]), (100.0, 0.4))

    def test_reads_collect_no_ids(self):
        self.feed(
            {"kind": "step", "id": "r", "label": "get_node", "status": "run", "mut": False, "ids": []},
            {"kind": "step", "id": "r", "status": "ok", "ids": [9, 10]},
        )
        self.assertEqual(self.reply["parts"][0]["ids"], [])

    def test_done_and_finish(self):
        err = self.feed({"kind": "done", "cost": 0.02, "denied": [{"tool": "Bash", "label": "Bash · ls"}]})[0]
        self.assertIsNone(err)
        self.assertEqual(self.reply["denied"][0]["tool"], "Bash")
        self.feed({"kind": "step", "id": "s", "label": "x", "status": "run", "mut": True, "ids": [5]})
        self.app.procs["c1"] = (None, self.chat["file"], 0)
        self.app.chats["c1"] = self.chat
        self.app.finish(
            self.chat, self.reply, None, ["old"], FakeGuest(["mine 2", "mine 1", "old"]), server.time.time()
        )
        self.assertFalse(self.reply["running"])
        self.assertEqual(self.reply["parts"][0]["status"], "stopped")
        self.assertEqual(self.reply["changes"], {"steps": 2, "top": ["mine 2", "mine 1"], "ids": [5], "layers": []})
        self.assertNotIn("c1", self.app.procs)
        saved = server.load(server.chat_file(self.chat["file"]), {})
        self.assertIn("c1", saved["chats"])

    def test_undo_only_on_top(self):
        self.reply["changes"] = {"steps": 1, "top": ["agent"], "ids": [5]}
        self.reply["running"] = False
        self.app.chats["c1"] = self.chat
        with self.assertRaises(ValueError):  # no guest: its history is gone
            self.app.undo_changes({"chat": "c1", "index": 0})
        g = FakeGuest(["later", "agent"])
        self.app.guests.known = lambda path, slot=0: g
        with self.assertRaises(ValueError):
            self.app.undo_changes({"chat": "c1", "index": 0})
        g.undo = ["agent", "older"]
        self.app.procs["c2"] = (None, self.chat["file"], 0)
        with self.assertRaises(ValueError):  # an agent is working in the file
            self.app.undo_changes({"chat": "c1", "index": 0})
        del self.app.procs["c2"]
        self.app.undo_changes({"chat": "c1", "index": 0})
        self.assertEqual(g.undo, ["older"])
        self.assertTrue(self.reply["changes"]["undone"])

    def test_one_turn_per_file(self):
        self.app.doc = {"path": self.chat["file"], "name": "a"}
        self.app.chats["c1"] = self.chat
        self.app.procs["c1"] = (None, self.chat["file"], 0)
        before = set(self.app.chats)
        with self.assertRaises(ValueError) as e:
            self.app.send({"segments": [{"kind": "text", "text": "ещё"}]})
        self.assertIn("уже работает агент", str(e.exception))
        self.assertEqual(set(self.app.chats), before)  # no empty chat left behind


class CanvasGuest(FakeGuest):
    """A guest with top-level frames, whose batch makes new ones (or copies, renamed by the node.set after them),
    and the file's collections and styles."""

    def __init__(self):
        super().__init__([])
        self.frames, self.next = [{"id": 5, "name": "01 Главная", "x": 0, "y": 100, "width": 1440, "height": 900}], 10
        self.collections, self.styles, self.steps = [], [], []

    def tops(self):
        return self.frames

    def node(self, id, depth=1):
        f = next((f for f in self.frames if f.get("id") == id), None)
        if f is None:
            raise RuntimeError(f"no such layer {id}")
        return f

    def cmd(self, command, **params):
        if command == "variable.list":
            return {"collections": self.collections, "variables": []}
        if command == "style.list":
            return self.styles
        return super().cmd(command, **params)

    def batch(self, steps, label="Batch"):
        self.label, out = label, []
        self.steps.append(steps)
        self.undo.insert(0, label)
        for st in steps:
            c, prm = st["command"], st["params"]
            self.next += 1
            if c == "node.create":
                self.frames.append({**prm, "id": self.next})
                out.append({"id": self.next})
            elif c == "edit.duplicate":
                src = self.node(prm["ids"][0])
                self.frames.append(
                    {**src, "id": self.next, "x": src["x"] + prm["dx"], "y": src["y"] + prm["dy"], "copy": src["id"]}
                )
                out.append({"ids": [self.next]})
            elif c == "node.set" and "ids" not in prm:  # the selection: the copy just made
                self.frames[-1].update(prm)
                out.append({"ok": True})
            else:
                out.append({"ok": True})
        return out


STYLE = {
    "name": "almanac",
    "title": "Almanac",
    "group": "style",
    "mode": "manual",
    "source": "builtin",
    "summary": "журнал",
    "description": "",
    "dir": "/nonexistent",
    "path": "/nonexistent/SKILL.md",
    "origin": "hallmark",
}
STYLES = [
    STYLE,
    {**STYLE, "name": "graphite", "title": "Graphite", "origin": "tweakcn"},
    {**STYLE, "name": "swiss", "title": "Swiss", "origin": "uipro"},
    {**STYLE, "name": "dusk", "title": "Dusk"},
    {**STYLE, "name": "bloom", "title": "Bloom"},
]


class Variants(unittest.TestCase):
    def setUp(self):
        self.app = App()
        self.app.push = lambda e: None
        self.app.save = lambda path: None
        self.app.skill_catalog = lambda file=None: STYLES
        self.app.agent_list = lambda: [{"id": "codex", "models": [{"id": "gpt-6.1-sol"}]}]
        self.app.lane_turn = lambda chat, reply, segs=None: self.lanes.append(reply)
        self.lanes, self.guest = [], CanvasGuest()
        self.app.guests.get = lambda path, slot=0, name="": self.guest
        self.reply = {"role": "assistant", "agent": "claude", "model": "claude-opus-5-5", "parts": [], "running": True}
        self.chat = {
            "id": "c1",
            "file": "/tmp/a.figcraft",
            "fileName": "a",
            "title": "t",
            "skills": [],
            "session": "s",
            "messages": [
                {"role": "user", "text": "главная", "segments": [{"kind": "text", "text": "главная"}]},
                self.reply,
            ],
        }
        self.app.chats["c1"] = self.chat
        self.app.procs["c1"] = (None, self.chat["file"], 0)
        self.app.settings["variants"] = server.variant_settings(
            {"count": 3, "lanes": [{"agent": "codex", "model": "", "style": "graphite"}, {"agent": "nope"}]}
        )

    def call(self, name, args, turn="c1", slot="0"):
        q = {"doc": [server.key_of(self.chat["file"])], "slot": [slot], "turn": [turn]}
        return self.app.mcp(
            q, {"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": name, "arguments": args}}
        )

    def start(self, n=3, **more):
        return self.call(
            "variants",
            {
                "frame": {"width": 1440, "height": 1024},
                "directions": [
                    {"title": t, "idea": "i", "style": st}
                    for t, st in zip(("Журнал", "Инструмент", "Сетка"), ("graphite", "almanac", "swiss"))
                ][:n],
                **more,
            },
        )

    def finish_all(self):
        for k in [k for k in self.app.procs]:
            self.app.procs.pop(k)
        for m in self.chat["messages"]:
            m["running"] = False

    def test_frames_lanes_and_who_draws_each(self):
        out = self.start()
        self.assertEqual(out["id"], 7)
        self.assertNotIn("isError", out["result"])
        made = self.guest.frames[1:]
        self.assertEqual(
            [(f["name"], f["x"], f["y"]) for f in made],
            [("1. Журнал", 1840, 100), ("2. Инструмент", 3480, 100), ("3. Сетка", 5120, 100)],
            "a row right of the page's content, one undo step",
        )
        self.assertEqual(self.guest.label, "Варианты ×3: рамки")
        lanes = [m for m in self.chat["messages"] if m.get("lane")]
        self.assertEqual(lanes, self.lanes)
        self.assertEqual(
            [(m["agent"], m["model"], m["lane"]["style"], m["lane"]["frame"]) for m in lanes],
            [
                ("codex", "gpt-6.1-sol", "graphite", 11),
                ("claude", "claude-opus-5-5", "almanac", 12),
                ("claude", "claude-opus-5-5", "swiss", 13),
            ],
            "the designer's lane and style win; an unknown agent falls back to the orchestrator",
        )
        self.assertEqual(self.reply["variants"]["frames"], [11, 12, 13])
        self.assertEqual(sorted(k for k in self.app.procs if ":" in k), ["c1:1", "c1:2", "c1:3"])
        self.assertIn({"chat": "c1", "file": "/tmp/a.figcraft", "lane": 2}, self.app.running())
        again = self.start()
        self.assertTrue(again["result"]["isError"], "one run per turn")

    def test_bad_calls_say_why(self):
        bad = self.call(
            "variants",
            {
                "frame": {"width": 1440, "height": 900},
                "directions": [{"title": "A", "style": "zzz"}, {"title": "B", "style": "zzz"}],
            },
        )
        self.assertIn("нет стиля «zzz»", bad["result"]["content"][0]["text"])
        lane = self.call("variants", {"frame": {"width": 1, "height": 1}, "directions": [{"title": "A"}]}, turn="c1:2")
        self.assertIn("не у дорожки", lane["result"]["content"][0]["text"])
        self.assertEqual(self.guest.frames[1:], [])

    def test_the_orchestrator_compares_once_all_are_done(self):
        self.start()
        asked = []
        self.app.start_turn = lambda chat, agent, model, segs, variants=1, auto=False, extra=None: asked.append(
            (agent.id, model, auto, segs, extra)
        )
        run = self.reply["variants"]["run"]
        for k in ("c1:1", "c1:2", "c1"):
            self.app.procs.pop(k)
            self.app.compare_when_done(run)
        self.assertEqual(asked, [], "lane 3 still works")
        self.app.procs.pop("c1:3")
        self.app.compare_when_done(run)
        self.app.compare_when_done(run)
        self.assertEqual(len(asked), 1)
        self.assertEqual(asked[0][:3], ("claude", "claude-opus-5-5", True))
        self.assertIn("1. Журнал (#11, Codex)", asked[0][3][0]["text"])
        self.assertEqual(asked[0][4], {"compare": run})
        self.app.procs["c1"] = (None, self.chat["file"], 0)
        with self.assertRaises(ValueError):  # the designer's «Сравнить снова» waits for the file
            self.app.compare_again({"chat": "c1", "run": run})
        self.app.procs.pop("c1")
        self.app.compare_again({"chat": "c1", "run": run})
        self.assertEqual(len(asked), 2)

    def test_a_stopped_run_is_not_compared(self):
        self.start()
        asked = []
        self.app.start_turn = lambda *a, **k: asked.append(a)
        self.app.stop("c1")
        for k in [k for k in self.app.procs]:
            self.app.procs.pop(k)
        self.app.compare_when_done(self.reply["variants"]["run"])
        self.assertEqual(asked, [])

    def test_a_lane_undoes_in_its_own_history(self):
        self.start()
        lane = next(m for m in self.chat["messages"] if (m.get("lane") or {}).get("n") == 2)
        lane.update(running=False, changes={"steps": 1, "top": ["Build"], "ids": [12]})
        mine, other = FakeGuest(["Build"]), FakeGuest(["Build"])
        self.app.guests.known = lambda path, slot=0: {2: mine, 1: other}.get(slot)
        with self.assertRaises(ValueError):  # lane 2 still runs in that slot
            self.app.undo_changes({"chat": "c1", "index": self.chat["messages"].index(lane)})
        self.app.procs.pop("c1:2")
        self.app.undo_changes({"chat": "c1", "index": self.chat["messages"].index(lane)})
        self.assertEqual((mine.undo, other.undo), ([], ["Build"]), "lanes 1 and 3 keep working, their steps stay")

    def test_styles_tool(self):
        listed = self.call("styles", {"query": "журнал"})["result"]["content"][0]["text"]
        self.assertIn("- almanac — Almanac · стиль · hallmark · журнал", listed)
        self.assertTrue(self.call("styles", {"name": "zzz"})["result"]["isError"])

    def test_apply_tokens_tool_and_enriched_catalog(self):
        self.app.guests.by_path[(self.chat["file"], 0)] = self.guest
        self.guest.doc = lambda depth=0: {
            "currentPage": 1,
            "pages": [
                {"id": 1, "name": "Главная", "children": self.guest.frames},
                {"id": 2, "name": "Компоненты", "children": []},
            ],
            "history": {"undo": list(self.guest.undo)},
        }
        orig_cmd = self.guest.cmd
        def fake_cmd(command, **params):
            if command == "text.fonts":
                return {"fonts": [{"family": "Inter"}, {"family": "JetBrains Mono"}]}
            if command == "component.list":
                return []
            return orig_cmd(command, **params)
        self.guest.cmd = fake_cmd

        out = self.call("apply_tokens", {
            "collection": "Theme",
            "modes": ["Light", "Dark"],
            "colors": {"bg": {"Light": "#ffffff", "Dark": "#17181B"}, "accent": "#8E95FF"},
            "numbers": {"radius/md": "8px"},
            "textStyles": {"H1": ["MissingFont", "Bold", 28, 1.2, -2], "Code": ["MissingMono", "Regular", 12]},
        })
        self.assertNotIn("isError", out["result"])
        res = json.loads(out["result"]["content"][0]["text"])
        self.assertEqual(res["collection"], "Theme")
        self.assertEqual(res["created"], 5)
        self.assertEqual(res["fontSubs"], {"MissingFont": "Inter", "MissingMono": "JetBrains Mono"})
        cmds = [s["command"] for s in self.guest.steps[-1]]
        self.assertEqual(cmds, ["variable.createCollection", "variable.create", "variable.create", "variable.create", "style.create", "style.create"])

        # Catalog now includes page map, top-level frames and free spot coordinates
        cat_text = self.app.catalog(self.guest.run)
        self.assertIn("Страница: «Главная» #1", cat_text)
        self.assertIn("Компоненты", cat_text)
        self.assertIn("свободно справа x=1840, y=100", cat_text)
        self.assertIn("#5 «01 Главная»", cat_text)

    def test_draft_mode_marks_messages_and_injects_prompt(self):
        self.app.doc = {"path": self.chat["file"], "name": "a"}
        self.app.procs.clear()
        self.chat["messages"].clear()
        self.chat.update(agent="claude", session=None, sessions={})
        seen_turn, got_turn = [], threading.Event()
        orig_turn = self.app.turn

        def fake_turn(*a, **k):
            seen_turn.append((a, k))
            got_turn.set()

        self.app.turn = fake_turn
        chat = self.app.send({"chat": "c1", "segments": [{"kind": "text", "text": "Главный экран"}], "draft": True})
        self.assertTrue(got_turn.wait(2))
        self.assertTrue(chat["messages"][-2].get("draft"))
        self.assertTrue(chat["messages"][-1].get("draft"))
        self.app.turn = orig_turn
        seen_exec = []
        self.app.execute = lambda *a, **k: seen_exec.append(a)
        self.app.turn(chat, chat["messages"][-1], server.AGENTS["claude"], "claude-opus-5-5", "Главный экран", [], 1, True)
        self.assertEqual(len(seen_exec), 1)
        prompt = seen_exec[0][4]
        self.assertIn("Режим «Быстрый набросок»", prompt)

    def test_create_project_defaults_to_full_mode_and_honors_draft_flag(self):
        sent = []

        class StubProjectApp:
            def send(self, body, *, creation_id=None):
                sent.append((body, creation_id))
                return {"id": f"c-{len(sent)}"}

        with tempfile.TemporaryDirectory() as tmp:
            project_file = os.path.join(tmp, "deck.figcraft")
            open(project_file, "wb").close()
            key = server.key_of(project_file)
            stub = StubProjectApp()
            with (
                mock.patch.object(server, "STATE", tmp),
                mock.patch.object(server.APP, "chats", {}),
                mock.patch.object(
                    server.APP,
                    "agent_list",
                    return_value=[{"id": "codex", "ok": True, "models": [{"id": "gpt-6.2-sol"}]}],
                ),
                mock.patch.object(server, "project_folder", return_value=tmp),
                mock.patch.object(server.projects, "create_blank", return_value=project_file),
                mock.patch.object(server, "open_project", return_value={"path": project_file, "url": f"/p/{key}/"}),
                mock.patch.dict(server.PROJECTS, {key: stub}, clear=False),
            ):
                base = {"brief": "Презентация по Excalidraw", "agent": "codex", "model": "gpt-6.2-sol"}
                server.create_project({**base, "requestId": "a" * 32, "format": "Презентация"})
                server.create_project({**base, "requestId": "b" * 32, "draft": True})
                server.create_project({**base, "requestId": "c" * 32, "effort": "medium", "format": "Лендинг", "style": "design-shadcn-ui"})
                server.create_project({**base, "requestId": "d" * 32, "format": "Мобильное приложение"})
                server.create_project({**base, "requestId": "e" * 32, "format": "Веб-приложение"})
                server.create_project({**base, "requestId": "f" * 32, "format": "Дашборд"})

        self.assertEqual([body["draft"] for body, _ in sent], [False, True, False, False, False, False])
        self.assertEqual([body["effort"] for body, _ in sent], ["high", None, "medium", "high", "high", "high"])
        self.assertEqual(sent[0][0].get("skills"), ["figcraft-slides"])
        self.assertIn("Гайд создания — Презентация", sent[0][0]["segments"][1]["text"])
        self.assertNotIn("skills", sent[1][0])
        self.assertEqual(sent[2][0].get("skills"), ["figcraft-landing", "design-shadcn-ui"])
        self.assertIn("Гайд создания — Лендинг", sent[2][0]["segments"][1]["text"])
        self.assertEqual(sent[3][0].get("skills"), ["figcraft-mobile"])
        self.assertEqual(sent[4][0].get("skills"), ["figcraft-webapp"])
        self.assertEqual(sent[5][0].get("skills"), ["figcraft-dashboard"])

    def test_letter_spacing_measure_and_system_fonts_line(self):
        self.assertEqual(server.App._letter_spacing(1), {"unit": "pixels", "value": 1.0})
        self.assertEqual(server.App._letter_spacing(-2), {"unit": "pixels", "value": -2.0})
        self.assertEqual(server.App._letter_spacing("5%"), {"unit": "percent", "value": 5.0})
        self.assertEqual(server.App._letter_spacing("-1.5px"), {"unit": "pixels", "value": -1.5})
        self.assertIsNone(server.App._letter_spacing("auto"))
        self.assertEqual(server.App._measure(1.4), {"unit": "percent", "value": 140.0})
        self.assertEqual(server.App._measure(24), {"unit": "pixels", "value": 24.0})

        class FakeFontsFC:
            def cmd(self, name, **kw):
                assert name == "text.fonts"
                return [{"family": "Inter"}, {"family": "Golos Text"}, {"family": "Playfair Display"}, {"family": "IBM Plex Mono"}, {"family": "Caveat"}]

        line = self.app._system_fonts_line(FakeFontsFC())
        self.assertIn("Golos Text, Inter", line)
        self.assertIn("Playfair Display", line)
        self.assertIn("IBM Plex Mono", line)
        self.assertIn("Caveat", line)

    def test_parallel_screens_duplicates_frames_and_runs_lanes(self):
        self.guest.frames.append({"id": 6, "name": "02 Детали", "x": 1600, "y": 100, "width": 1440, "height": 900})
        self.app.doc = {"path": self.chat["file"], "name": "a"}
        self.app.procs.clear()
        self.chat["messages"].clear()
        self.lanes.clear()
        segs = [
            {"kind": "text", "text": "Обнови стиль "},
            {"kind": "layer", "id": 5, "label": "01 Главная"},
            {"kind": "layer", "id": 6, "label": "02 Детали"},
        ]
        chat = self.app.send({"chat": "c1", "segments": segs, "parallel": True, "draft": True})
        user_msg, head = chat["messages"][0], chat["messages"][1]
        self.assertEqual(user_msg.get("parallel"), 2)
        self.assertTrue(user_msg.get("draft"))
        self.assertEqual(head["variants"]["axis"], "screens")
        self.assertEqual(head["variants"]["count"], 2)
        self.assertEqual(len(head["variants"]["frames"]), 2)
        self.assertEqual(len(self.guest.steps), 1, "all frames duplicated in a single undo batch")
        copies = self.guest.frames[2:]
        self.assertEqual([(f["copy"], f["y"]) for f in copies], [(5, 1240), (6, 1240)])
        self.assertEqual(len(self.lanes), 2)
        self.assertEqual([m["lane"]["axis"] for m in self.lanes], ["screens", "screens"])
        self.assertEqual([m["lane"]["base"] for m in self.lanes], ["5", "6"])
        self.assertTrue(all(m.get("draft") for m in self.lanes))
        run_id = head["variants"]["run"]
        self.assertTrue(self.app.runs[run_id]["compared"], "parallel screen runs do not auto-compare unrequested")
        brief = self.app.lane_brief(chat, self.lanes[0]["lane"], "Обнови стиль")
        self.assertIn(f"#{copies[0]['id']}", brief)
        self.assertIn("в параллельной работе над экранами", brief)

    def test_progress_events_and_finish_cleanup(self):
        self.app.apply(self.chat, self.reply, {"kind": "progress", "context": 65000, "output": 410})
        self.assertEqual((self.reply["liveContext"], self.reply["liveOutput"], self.reply["liveTurns"]), (65000, 410, 1))
        self.app.apply(self.chat, self.reply, {"kind": "progress", "context": 92000, "output": 590})
        self.assertEqual((self.reply["liveContext"], self.reply["liveOutput"], self.reply["liveTurns"]), (92000, 1000, 2))
        self.app.finish(self.chat, self.reply, None, None, None, time.time())
        for key in ("liveContext", "liveOutput", "liveTurns"):
            self.assertNotIn(key, self.reply)

    def test_execute_cleans_up_temp_files_on_command_error(self):
        cleaned = []

        class BoomAgent:
            id, name = "antigravity", "Antigravity"

            def command(self, *a, **k):
                os.makedirs(a[2] + ".d", exist_ok=True)
                raise OSError("boom")

            def stdin(self):
                return True

            def cleanup(self, mcp_file):
                cleaned.append(mcp_file)
                shutil.rmtree(mcp_file + ".d", ignore_errors=True)

        self.app.execute(
            self.chat, self.reply, BoomAgent(), "gemini-4-neon-high", "hi", [], self.guest, time.time(), {}, "c1", 0, None
        )
        self.assertEqual(len(cleaned), 1)
        self.assertFalse(os.path.exists(cleaned[0]))
        self.assertFalse(os.path.exists(cleaned[0] + ".d"))
        self.assertEqual(self.reply.get("error"), "boom")

    def test_orchestrator_prompt_names_the_lanes_and_pinned_styles(self):
        text = self.app.orchestrate_text(self.chat, 3, server.AGENTS["claude"], "claude-opus-5-5")
        self.assertIn("Варианты ×3", text)
        self.assertIn("1 — Codex · gpt-6.1-sol, 2 — Claude Code · claude-opus-5-5", text)
        self.assertIn("1 — Graphite (graphite)", text)

    def test_settings_are_cleaned(self):
        v = server.variant_settings(
            {
                "count": 99,
                "orchestrator": {"agent": "claude", "model": "m"},
                "lanes": [{"agent": "codex", "model": "x", "style": "s"}, "junk"] * 5,
            }
        )
        self.assertEqual((v["count"], v["orchestrator"], len(v["lanes"])), (6, {"agent": "claude", "model": "m"}, 6))
        self.assertEqual(v["lanes"][:2], [{"agent": "codex", "model": "x", "style": "s"}, None])
        self.assertEqual((v["axis"], v["limit"]), ("style", 0))
        v = server.variant_settings(
            {
                "axis": "adaptive",
                "limit": "20",
                "presets": [
                    {"name": "  Claude +  Codex ", "count": 2, "lanes": [{"agent": "codex"}], "limit": 5},
                    {"name": ""},
                    "x",
                ],
            }
        )
        self.assertEqual((v["axis"], v["limit"]), ("adaptive", 20))
        self.assertEqual(
            v["presets"],
            [
                {
                    "name": "Claude + Codex",
                    "count": 2,
                    "orchestrator": None,
                    "lanes": [{"agent": "codex", "model": ""}],
                    "axis": "style",
                }
            ],
        )

    def test_directions_must_differ(self):
        same = self.call(
            "variants",
            {
                "frame": {"width": 900, "height": 900},
                "directions": [
                    {"title": "A", "style": "graphite"},
                    {"title": "B", "style": "dusk"},
                    {"title": "C", "style": "dusk"},
                ],
            },
        )
        self.assertIn("стили повторяются", same["result"]["content"][0]["text"])
        one = self.call(
            "variants",
            {
                "frame": {"width": 900, "height": 900},
                "directions": [
                    {"title": "A"},
                    {"title": "B", "style": "dusk"},
                    {"title": "C", "style": "bloom"},
                    {"title": "D", "style": "almanac"},
                ],
            },
        )
        self.assertIn("из одного источника (hallmark)", one["result"]["content"][0]["text"])
        twice = self.call(
            "variants", {"frame": {"width": 900, "height": 900}, "directions": [{"title": "A"}, {"title": "a"}]}
        )
        self.assertIn("названия направлений повторяются", twice["result"]["content"][0]["text"])
        ok = self.call(
            "variants",
            {
                "axis": "structure",
                "frame": {"width": 900, "height": 900},
                "directions": [{"title": "A"}, {"title": "B", "style": "dusk"}, {"title": "C", "style": "dusk"}],
            },
        )
        self.assertNotIn("isError", ok["result"], "one style for all is the point of «structure»")
        self.assertEqual([m["lane"]["axis"] for m in self.lanes], ["structure"] * 3)

    def test_variants_of_a_frame_are_its_copies(self):
        bad = self.call("variants", {"base": "99", "directions": [{"title": "A"}]})
        self.assertIn("не рамка верхнего уровня", bad["result"]["content"][0]["text"])
        out = self.call(
            "variants",
            {
                "base": "5",
                "axis": "adaptive",
                "directions": [{"title": "Телефон", "frame": {"width": 390, "height": 844}}, {"title": "Десктоп"}],
            },
        )
        self.assertNotIn("isError", out["result"])
        made = self.guest.frames[1:]
        self.assertEqual(
            [(f["name"], f["copy"], f["x"], f["width"], f["height"]) for f in made],
            [("1. Телефон", 5, 1840, 390, 844), ("2. Десктоп", 5, 2430, 1440, 900)],
            "copies of #5 in a row, each its direction's size, the base's by default",
        )
        self.assertEqual(len(self.guest.steps), 1, "one undo step")
        self.assertEqual(self.lanes[0]["lane"]["base"], "5")

    def test_lane_numbers_go_on_across_runs(self):
        self.start(2)
        self.finish_all()
        self.reply2 = {"role": "assistant", "agent": "claude", "model": "m", "parts": [], "running": True}
        self.chat["messages"] += [{"role": "user", "text": "смешай"}, self.reply2]
        self.app.procs["c1"] = (None, self.chat["file"], 0)
        self.call("variants", {"frame": {"width": 900, "height": 900}, "directions": [{"title": "Микс 1+2"}]})
        self.assertEqual(self.lanes[-1]["lane"]["n"], 3, "«V3 ·» can't clash with the first run's «V1 ·»")
        self.assertEqual(self.guest.frames[-1]["name"], "3. Микс 1+2")

    def test_a_lane_goes_on(self):
        self.start()
        run = self.reply["variants"]["run"]
        with self.assertRaises(ValueError):
            self.app.lane_act({"chat": "c1", "n": 2, "text": "плотнее"})  # still drawing
        self.finish_all()
        first = self.lanes[1]
        first["lane"]["session"] = "sess-2"
        self.app.procs["c9"] = (None, self.chat["file"], 0)
        with self.assertRaises(ValueError):  # another chat's turn in the file
            self.app.lane_act({"chat": "c1", "n": 2, "text": "плотнее"})
        del self.app.procs["c9"]
        self.app.procs["c1"] = (None, self.chat["file"], 0)  # the orchestrator's own turn is fine
        self.app.lane_act({"chat": "c1", "n": 2, "segments": [{"kind": "text", "text": "плотнее"}]})
        user, more = self.chat["messages"][-2:]
        self.assertEqual(user["toLane"], {"run": run, "n": 2, "title": "Инструмент"})
        self.assertEqual(
            (more["agent"], more["lane"]["kind"], more["lane"]["resume"], more["lane"]["note"], more["lane"]["frame"]),
            ("claude", "more", "sess-2", "плотнее", 12),
        )
        self.assertIn("c1:2", self.app.procs)
        self.assertEqual(self.app.lanes_of(self.chat, run)[2], more, "the latest attempt stands for the lane")

    def test_a_failed_lane_runs_again_by_another_agent(self):
        self.start()
        self.finish_all()
        old = self.lanes[0]
        old.update(error="лимит", lane={**old["lane"], "session": "x"})
        self.app.lane_act({"chat": "c1", "n": 1, "kind": "retry", "agent": "claude", "model": "claude-sonnet-5-5"})
        new = self.chat["messages"][-1]
        self.assertTrue(old["retried"])
        self.assertEqual(
            (new["agent"], new["model"], new["lane"]["kind"], new["lane"]["resume"]),
            ("claude", "claude-sonnet-5-5", "retry", None),
        )
        self.assertFalse(
            any(m.get("toLane") for m in self.chat["messages"]), "no message from the designer: just again"
        )

    def test_the_orchestrator_sends_work_into_a_lane(self):
        self.start()
        self.finish_all()
        self.app.procs["c1"] = (None, self.chat["file"], 0)
        out = self.call("lane", {"n": 3, "brief": "кейсы крупнее"})
        self.assertNotIn("isError", out["result"])
        user = self.chat["messages"][-2]
        self.assertEqual((user["auto"], user["toLane"]["n"], user["text"]), (True, 3, "кейсы крупнее"))
        self.assertTrue(self.call("lane", {"n": 3, "brief": "x"}, turn="c1:3", slot="3")["result"]["isError"])

    def test_pick_keeps_one_variant_and_its_tokens(self):
        self.start()
        self.finish_all()
        run = self.reply["variants"]["run"]
        self.guest.collections = [
            {"id": "C1", "name": "V1 · Журнал"},
            {"id": "C2", "name": "V2 · Инструмент"},
            {"id": "C0", "name": "Tokens"},
        ]
        self.guest.styles = [
            {"id": "S1", "name": "V1/Body"},
            {"id": "S2", "name": "V2/Body"},
            {"id": "S3", "name": "V3/H1"},
        ]
        self.app.guests.known = lambda path, slot=0: self.guest
        self.app.pick_variant({"chat": "c1", "run": run, "n": 1})
        steps = [(s["command"], s["params"]) for s in self.guest.steps[-1]]
        self.assertEqual(
            steps,
            [
                ("edit.delete", {"ids": [12, 13]}),
                ("variable.deleteCollection", {"collection": "C2"}),
                ("style.delete", {"style": "S2"}),
                ("style.delete", {"style": "S3"}),
                ("variable.renameCollection", {"collection": "C1", "name": "Журнал"}),
                ("style.move", {"styles": ["S1"], "folder": ""}),
                ("node.set", {"ids": [11], "name": "Журнал"}),
            ],
        )
        picked = self.reply["variants"]["picked"]
        self.assertEqual(
            (picked["n"], picked["collection"], picked["frames"], picked["top"]),
            (1, "Журнал", [12, 13], ["Варианты: беру 1"]),
        )
        with self.assertRaises(ValueError):
            self.app.pick_variant({"chat": "c1", "run": run, "n": 2})
        self.app.pick_variant({"chat": "c1", "run": run, "undo": True})
        self.assertTrue(picked["undone"])
        self.assertNotIn("Варианты: беру 1", self.guest.undo)
        self.app.lane_act({"chat": "c1", "run": run, "n": 1, "kind": "spread"})
        self.assertEqual(self.chat["messages"][-1]["lane"]["kind"], "spread")

    def test_what_a_lane_is_told(self):
        self.start()
        self.finish_all()
        ran = []
        app = self.app
        app.execute = lambda chat, reply, agent, model, prompt, images, guest, started, marks, tid, slot, session: (
            ran.append((prompt, tid, slot, session))
        )
        app.catalog = lambda run: "КАТАЛОГ"
        del app.lane_turn  # the real one
        app.lane_turn(self.chat, self.lanes[1])
        prompt, tid, slot, session = ran[-1]
        self.assertEqual((tid, slot, session), ("c1:2", 2, None))
        for part in (
            "КАТАЛОГ",
            "Ты дорожка 2",
            "рамки #12 «2. Инструмент»\n(1440×1024)",
            "коллекции «V2 · Инструмент»",
            "Стиль: Almanac",
            "Задача дизайнера:\nглавная",
        ):
            self.assertIn(part, prompt)
        self.lanes[1]["lane"]["session"] = "s2"
        app.lane_act({"chat": "c1", "n": 2, "text": "плотнее"})
        import time as t

        for _ in range(50):
            if len(ran) > 1:
                break
            t.sleep(0.01)
        prompt, tid, slot, session = ran[-1]
        self.assertEqual(session, "s2", "its own session goes on")
        self.assertTrue(prompt.startswith("Дизайнер о твоём варианте 2 «Инструмент» (рамка #12): плотнее"), prompt)

    def test_orchestrator_prompt_follows_the_axis_and_the_frame_pointed_at(self):
        self.app.settings["variants"]["axis"] = "structure"
        text = self.app.orchestrate_text(
            self.chat, 2, server.AGENTS["claude"], "m", [{"kind": "layer", "id": "5", "label": "01"}]
        )
        self.assertIn("разных структур в одной системе", text)
        self.assertIn("axis «structure», base «5»", text)


class AgentModels(unittest.TestCase):
    """The agents' model lists, read again when a CLI or its config changed under the app."""

    class Fake:
        id = "fake"

        def __init__(self):
            self.models = ["m1"]

        def info(self):
            return {
                "id": self.id,
                "name": "Fake",
                "ok": True,
                "path": "/bin/fake",
                "version": "1.0",
                "models": [{"id": m, "name": m} for m in self.models],
                "allows": False,
                "account": None,
            }

    def test_model_visibility_survives_restart_and_is_scoped_to_an_agent(self):
        with tempfile.TemporaryDirectory() as root, mock.patch.object(server, "SETTINGS", os.path.join(root, "settings.json")):
            app = App()
            with mock.patch.object(app, "push") as push:
                app.set_model_visibility({"agent": "claude", "key": "model", "visible": False})
                app.set_model_visibility({"agent": "pi", "key": "model", "visible": False})
                app.set_model_visibility({"agent": "pi", "key": "another", "visible": False})
                push.assert_called_with({"type": "model-visibility", "hiddenModels": {"claude": ["model"], "pi": ["another", "model"]}})
            restarted = App()
            self.assertEqual(
                restarted.set_model_visibility({"agent": "claude", "key": "model", "visible": True}),
                {"hiddenModels": {"pi": ["another", "model"]}},
            )
            self.assertEqual(App().settings["hiddenModels"], {"pi": ["another", "model"]})

    def test_a_model_added_to_the_cli_comes_into_the_chat(self):
        agent, stamp, pushes = self.Fake(), [("cfg", 1, 1)], []
        with (
            mock.patch.object(server, "AGENTS", {"fake": agent}),
            mock.patch("server.agents_stamp", lambda: list(stamp)),
        ):
            app = App()
            app.push = pushes.append
            self.assertEqual([m["id"] for m in app.agent_list()[0]["models"]], ["m1"])
            self.assertFalse(app.models_may_have_changed(), "just read")
            agent.models, stamp[:] = ["m1", "m2"], [("cfg", 2, 1)]  # pi's models.json gained one
            self.assertTrue(app.models_may_have_changed())
            out = app.refresh_agents(wait=True)
            self.assertTrue(out["changed"])
            self.assertEqual([m["id"] for m in app.state()["agents"][0]["models"]], ["m1", "m2"])
            self.assertEqual([e["type"] for e in pushes], ["state"], "the windows hear about it")
            self.assertFalse(app.models_may_have_changed())
            self.assertFalse(app.refresh_agents(wait=True)["changed"])
            self.assertEqual(len(pushes), 1, "nothing new: no event")

    def test_agent_list_disk_cache_and_owner_sharing(self):
        with tempfile.TemporaryDirectory() as root:
            agent = self.Fake()
            stamp = [("cfg", 10, 20)]
            calls = []

            def fake_detect(agent_map):
                calls.append(list(agent_map))
                return [a.info() for a in agent_map.values()]

            with (
                mock.patch.object(server, "STATE", root),
                mock.patch.object(server, "AGENTS", {"fake": agent}),
                mock.patch("server.agents_stamp", lambda: list(stamp)),
                mock.patch("server.detect_agents", side_effect=fake_detect),
            ):
                app1 = App()
                self.assertEqual(app1.agent_list()[0]["models"][0]["id"], "m1")
                self.assertEqual(len(calls), 1)
                # Child ProjectApp-like owner delegation never re-probes CLIs.
                child = App(owner=app1)
                self.assertEqual(child.agent_list()[0]["models"][0]["id"], "m1")
                self.assertEqual(len(calls), 1)
                # A freshly started server with the same CLI/config stamp hits agents_cache.json.
                app2 = App()
                self.assertEqual(app2.agent_list()[0]["models"][0]["id"], "m1")
                self.assertEqual(len(calls), 1, "unchanged stamp should reuse persisted agents_cache.json")
                # Stamp change triggers a fresh parallel probe and refreshes disk cache.
                agent.models, stamp[:] = ["m1", "m2"], [("cfg", 11, 20)]
                app3 = App()
                self.assertEqual([m["id"] for m in app3.agent_list()[0]["models"]], ["m1", "m2"])
                self.assertEqual(len(calls), 2)

    def test_snapshot_and_catalog_batch_figcraft_rpcs(self):
        class BatchFC:
            supports_read_batch = True

            def __init__(self):
                self.batches = []
                self.cmds = []

            def doc(self, depth=0):
                return {"path": "/a.figcraft", "name": "a", "id": 1, "currentPage": 1, "selection": [10, 11],
                        "pages": [{"id": 1, "name": "P1", "children": []}]}

            def batch(self, commands, label="Batch"):
                self.batches.append((label, [c["command"] for c in commands]))
                if label == "Selection":
                    return [
                        {"id": 10, "name": "Card", "type": "FRAME", "width": 120, "height": 80},
                        {"id": 11, "name": "Title", "type": "TEXT", "width": 60, "height": 20},
                    ]
                if label == "Catalog":
                    return [
                        {"collections": [], "variables": []},
                        [],
                        [{"id": 101, "name": "Button"}, {"id": 102, "name": "Input"}],
                        [{"family": "Golos Text"}, {"family": "IBM Plex Mono"}],
                    ]
                if label == "Component properties":
                    return [
                        {"properties": [{"name": "Label", "type": "text", "default": "OK"}]},
                        {"properties": [{"name": "Placeholder", "type": "text", "default": ""}]},
                    ]
                raise AssertionError(f"unexpected batch {label}")

            def cmd(self, command, **params):
                self.cmds.append(command)
                raise AssertionError(f"should have been batched: {command}")

        fc = BatchFC()
        _, _, sel = App.snapshot(fc)
        self.assertEqual([s["name"] for s in sel], ["Card", "Title"])
        text = App().catalog(lambda fn: fn(fc))
        self.assertIn("Button #101 (Label: text «OK»)", text)
        self.assertIn("Input #102 (Placeholder: text)", text)
        self.assertEqual(fc.cmds, [], "read calls should be batched instead of sent one by one")
        self.assertEqual([b[0] for b in fc.batches], ["Selection", "Catalog", "Component properties"])

    def test_project_thumbnail_lru_etag_and_default_folder_cache(self):
        import urllib.error
        import urllib.request
        from http.server import ThreadingHTTPServer

        with tempfile.TemporaryDirectory() as root:
            fig = os.path.join(root, "demo.figcraft")
            png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
            with zipfile.ZipFile(fig, "w") as zf:
                zf.writestr("thumbnail.png", png)
            server.projects._THUMB_CACHE.clear()
            data1, tag1 = server.projects.thumbnail_info(fig)
            self.assertEqual(data1, png)
            self.assertTrue(tag1 and tag1.startswith('"'))
            # Second call serves from LRU cache without reopening the ZIP.
            with mock.patch.object(server.projects.zipfile, "ZipFile", side_effect=AssertionError("should hit LRU")):
                data2, tag2 = server.projects.thumbnail_info(fig)
            self.assertEqual((data2, tag2), (png, tag1))

            # HTTP endpoint returns ETag, max-age=86400 for versioned URL, and 304 on If-None-Match.
            key = server.key_of(fig)
            with mock.patch.object(server, "known_project_path", return_value=fig):
                class ThumbHandler(server.Handler):
                    def log_message(self, *args):
                        pass

                ThumbHandler.app = App()
                httpd = ThreadingHTTPServer(("127.0.0.1", 0), ThumbHandler)
                threading.Thread(target=httpd.serve_forever, daemon=True).start()
                self.addCleanup(httpd.server_close)
                self.addCleanup(httpd.shutdown)
                url = f"http://127.0.0.1:{httpd.server_address[1]}/api/projects/thumbnail/{key}?v=1"
                with urllib.request.urlopen(url) as resp:
                    self.assertEqual(resp.status, 200)
                    self.assertEqual(resp.read(), png)
                    self.assertEqual(resp.headers.get("ETag"), tag1)
                    self.assertEqual(resp.headers.get("Cache-Control"), "private, max-age=86400")
                with self.assertRaises(urllib.error.HTTPError) as ctx:
                    urllib.request.urlopen(urllib.request.Request(url, headers={"If-None-Match": tag1}))
                self.assertEqual(ctx.exception.code, 304)
                ctx.exception.close()

            # default_folder() caches the xdg-user-dir lookup.
            server.projects._DEFAULT_FOLDER_CACHE.clear()
            with mock.patch.object(server.projects.desktop, "_run", return_value=mock.Mock(returncode=0, stdout=root)) as run_cmd:
                with mock.patch.object(server.projects.shutil, "which", return_value="/usr/bin/xdg-user-dir"):
                    with mock.patch.object(server.projects.desktop, "MAC", False), mock.patch.object(server.projects.desktop, "WINDOWS", False):
                        p1 = server.projects.default_folder()
                        p2 = server.projects.default_folder()
            self.assertEqual(p1, p2)
            self.assertEqual(run_cmd.call_count, 1, "default_folder should not spawn xdg-user-dir repeatedly")

    def test_build_index_batches_top_frames_and_remarks_returns_etag_304(self):
        import urllib.error
        import urllib.request
        from http.server import ThreadingHTTPServer

        class BatchIndexFC:
            supports_read_batch = True

            def __init__(self):
                self.batches = []

            def tops(self, page=None):
                return [{"id": 1, "name": "Screen A", "type": "FRAME"}, {"id": 2, "name": "Screen B", "type": "FRAME"}]

            def batch(self, commands, label="Batch"):
                self.batches.append((label, len(commands)))
                return [
                    {"id": 1, "name": "Screen A", "type": "FRAME", "children": [{"id": 11, "name": "CTA", "type": "FRAME"}]},
                    {"id": 2, "name": "Screen B", "type": "FRAME", "children": [{"id": 22, "name": "Nav", "type": "FRAME"}]},
                ]

            def node(self, *args, **kwargs):
                raise AssertionError("build_index should batch top-level node.get calls")

        app = App()
        fc = BatchIndexFC()
        app.call = lambda fn, doc=None: fn(fc)
        app.build_index(("/a.figcraft", 1))
        self.assertEqual(fc.batches, [("Layer index", 2)])
        self.assertEqual([l["name"] for l in app.index["layers"]], ["Screen A", "CTA", "Screen B", "Nav"])

        # GET /api/remarks emits ETag and answers 304 Not Modified on unchanged polls.
        app.remark_list = lambda shots=True: [{"num": 1, "text": "Fix", "status": "open"}]
        app.comment_list = lambda: []

        class RemarksHandler(server.Handler):
            def log_message(self, *args):
                pass

        with mock.patch.object(server, "APP", app):
            httpd = ThreadingHTTPServer(("127.0.0.1", 0), RemarksHandler)
            threading.Thread(target=httpd.serve_forever, daemon=True).start()
            self.addCleanup(httpd.server_close)
            self.addCleanup(httpd.shutdown)
            url = f"http://127.0.0.1:{httpd.server_address[1]}/api/remarks"
            with urllib.request.urlopen(url) as resp:
                self.assertEqual(resp.status, 200)
                tag = resp.headers.get("ETag")
                self.assertTrue(tag and tag.startswith('"'))
                self.assertEqual(json.loads(resp.read())["remarks"][0]["num"], 1)
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(urllib.request.Request(url, headers={"If-None-Match": tag}))
            self.assertEqual(ctx.exception.code, 304)
            ctx.exception.close()

    def test_bulk_visibility_updates_an_entire_catalog_with_one_write(self):
        with tempfile.TemporaryDirectory() as root, mock.patch.object(server, "SETTINGS", os.path.join(root, "settings.json")):
            app = App()
            app.set_model_visibility({"agent": "claude", "key": "model", "visible": False})
            keys = [f"model-{i:03d}" for i in range(419)]
            with mock.patch.object(server, "store", wraps=server.store) as store:
                app.set_model_visibility({"agent": "pi", "keys": keys, "visible": False})
                store.assert_called_once()
            restarted = App()
            self.assertEqual(restarted.settings["hiddenModels"], {"claude": ["model"], "pi": keys})
            self.assertEqual(
                restarted.set_model_visibility({"agent": "pi", "keys": keys, "visible": True}),
                {"hiddenModels": {"claude": ["model"]}},
            )


class Annotations:
    """A file's annotations on one page, as FigCraft keeps them: layer, label, category."""

    def __init__(self):
        self.cats, self.notes, self.threads = [], [], []

    def run(self, fn):
        return fn(self)

    def node(self, id, depth=1, fields=None):
        return {"id": id, "absoluteBounds": {"x": 100, "y": 50, "width": 200, "height": 40}}

    def doc(self, depth=0):
        return {"pages": [{"id": 1, "name": "Главная"}], "selection": []}

    def cmd(self, command, **p):
        if command == "annotation.categories":
            return {"categories": [{"name": c} for c in self.cats]}
        if command == "annotation.addCategory":
            self.cats.append(p["name"])
        elif command == "annotation.add":
            self.notes.append({"id": p["id"], "label": p["label"], "category": p["category"]})
        elif command == "annotation.list":
            return {
                "annotations": [
                    {
                        "id": n["id"],
                        "index": 0,
                        "name": f"L{n['id']}",
                        "label": n["label"],
                        "category": {"name": n["category"]},
                    }
                    for n in self.notes
                ]
            }
        elif command == "annotation.edit":
            n = next(
                n for n in self.notes if n["id"] == p["id"] and n["label"].split(" ")[0] == p["label"].split(" ")[0]
            )
            n.update(label=p["label"], category=p["category"])
        elif command == "widget.list":
            return {"widgets": []}
        elif command == "comment.add":  # over MCP: an agent's
            self.threads.append(
                {
                    "id": len(self.threads) + 1,
                    "agent": True,
                    "text": p["text"],
                    "anchor": p["anchor"],
                    "x": p["x"],
                    "y": p["y"],
                    "replies": [],
                    "reactions": [],
                    "resolved": False,
                }
            )
            return {"id": len(self.threads)}
        elif command == "comment.list":
            return {"comments": [t for t in self.threads if p.get("filter") != "open" or not t["resolved"]]}
        elif command == "comment.resolve":
            next(t for t in self.threads if t["id"] == p["id"])["resolved"] = True
        return {}


class DesignReview(unittest.TestCase):
    """The agent's suggestions (propose), the designer's yes / no / answer, and «Продолжить» with the approved ones."""

    def setUp(self):
        self.app = App()
        self.app.push = lambda e: None
        self.app.save = lambda path: None
        self.file = Annotations()
        self.reply = {"role": "assistant", "agent": "claude", "parts": [], "running": True}
        self.chat = {"id": "c1", "file": "/tmp/r.figcraft", "fileName": "r", "title": "t", "messages": [self.reply]}
        self.app.chats["c1"] = self.chat
        self.app.guests.by_path[(self.chat["file"], 0)] = self.file
        self.app.on_doc = lambda fn: fn(self.file)

    def propose(self, args, slot="0"):
        q = {"doc": [server.key_of(self.chat["file"])], "slot": [slot], "turn": ["c1"]}
        return self.app.mcp(
            q, {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "propose", "arguments": args}}
        )["result"]

    def status(self, num):
        return next(r["status"] for r in self.app.remark_list(shots=False) if r["num"] == num)

    def test_suggestions_answers_and_continue(self):
        self.assertIn(
            "#1",
            self.propose({"layer": 10, "text": "Заголовок в text/h2", "why": "теряется иерархия"})["content"][0][
                "text"
            ],
        )
        self.propose({"layer": "#11", "text": "Убрать тень", "why": "шумно"})
        self.propose({"layer": 12, "text": "Пустое состояние", "why": "нет"})
        self.assertEqual(self.reply["proposed"], [1, 2, 3])
        first = self.app.remark_list(shots=False)[0]
        self.assertEqual(
            (first["status"], first["replies"]), ("proposal", [(server.AGENTS["claude"].name, "теряется иерархия")])
        )
        self.app.remark_act({"num": 1, "action": "approve"})
        self.app.remark_act({"num": 2, "action": "decline"})
        self.app.remark_act({"num": 3, "action": "approve", "text": "да, но только иконка"})
        self.assertEqual([self.status(n) for n in (1, 2, 3)], ["open", "rejected", "open"])
        facts = {
            "type": "TEXT",
            "name": "L",
            "path": "Главная",
            "mains": [],
            "text": None,
            "size": "10×10",
            "chain": [],
        }
        self.file.tops = lambda doc, page: []
        with mock.patch.object(server.review, "facts", lambda fc, layer, tops: facts):
            ctx, _ = self.app.context([{"kind": "remarks", "nums": [1, 3]}], self.file.run)
        self.assertIn("Согласованные предложения ревью", ctx)
        self.assertIn("## 1. Заголовок в text/h2", ctx)
        self.assertIn("да, но только иконка", ctx)
        self.assertNotIn("Убрать тень", ctx)
        self.assertEqual(prompt_text([{"kind": "remarks", "nums": [1, 3]}]), "[согласованное: #1, #3]")

    def test_each_suggestion_is_a_pin_on_its_layer_answered_on_the_canvas(self):
        for layer in (10, 11, 12, 13):
            self.propose({"layer": layer, "text": f"Правка {layer}", "why": "потому что"})
        one = self.file.threads[0]
        self.assertTrue(one["text"].startswith("#1 · Правка 10\n\nпотому что\n\n👍"), one["text"])
        self.assertEqual((one["anchor"], one["x"], one["y"]), (10, 288, 62), "near the layer's top right corner")
        self.file.threads[0]["reactions"] = [{"emoji": "👍"}]
        self.file.threads[1]["reactions"] = [{"emoji": "👎"}]
        self.file.threads[2]["replies"] = [{"author": "Тёма", "agent": False, "text": "да, но синим"}]
        self.assertEqual([self.status(n) for n in (1, 2, 3, 4)], ["open", "rejected", "open", "proposal"])
        third = next(r for r in self.app.remark_list(shots=False) if r["num"] == 3)
        self.assertEqual(third["replies"][-1], ("Тёма", "да, но синим"))
        self.assertEqual([t["resolved"] for t in self.file.threads], [True, True, True, False], "decided pins close")
        self.app.remark_act({"num": 4, "action": "decline"})
        self.assertTrue(self.file.threads[3]["resolved"], "decided in the panel: the pin closes too")
        self.assertEqual(self.app.comment_list(), [], "pins aren't FigCraft comments for the agent to fix")
        self.file.cmd("annotation.add", id=20, label="#5 · Без пина", category="Предложение")
        self.app.remark_list(shots=False)
        self.assertTrue(
            self.file.threads[-1]["text"].startswith("#5 · Без пина"), "a suggestion from before pins gets one"
        )
        n = len(self.file.threads)
        self.app.remark_list(shots=False)
        self.assertEqual(len(self.file.threads), n, "once")

    def test_only_the_chats_agent_during_its_turn(self):
        self.assertTrue(self.propose({"layer": 10, "text": "x", "why": "y"}, slot="2")["isError"], "a variants lane")
        self.assertTrue(self.propose({"text": "x"})["isError"], "no layer")
        self.reply["running"] = False
        self.assertTrue(self.propose({"layer": 10, "text": "x", "why": "y"})["isError"], "after the turn")
        self.assertEqual(self.file.notes, [])


class SkillLibrary(unittest.TestCase):
    def setUp(self):
        from unittest.mock import patch

        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = self.tmp.name
        self.folder = os.path.join(self.root, "graphite")
        os.makedirs(self.folder)
        with open(os.path.join(self.folder, "SKILL.md"), "w", encoding="utf-8") as f:
            f.write("---\nname: graphite\nmetadata:\n  group: style\n  mode: manual\n---\n\nGraphite body")
        with open(os.path.join(self.folder, "tokens.md"), "w", encoding="utf-8") as f:
            f.write("Tokens")
        self.skill = server.skills.read_skill(self.folder, "builtin")
        self.cat = patch.object(server.skills, "catalog", return_value=[self.skill])
        self.cat.start()
        self.addCleanup(self.cat.stop)
        settings = patch.object(server, "SETTINGS", os.path.join(self.root, "settings.json"))
        settings.start()
        self.addCleanup(settings.stop)
        self.app = App()
        self.app.state = lambda: {}

    def test_the_chats_reference_mode_reaches_the_prompt(self):
        self.skill.update(group="task", mode="always")
        from unittest.mock import patch

        refs = patch.object(server.skills, "references", return_value={"images": [{"file": "ref.png"}], "links": []})
        refs.start()
        self.addCleanup(refs.stop)
        chat = {"id": "c1", "file": "/x.figcraft", "skills": [], "messages": []}
        self.app.chats["c1"] = chat
        self.app.save = lambda file: None
        self.app.push_chat = lambda chat: None
        self.assertIn("— чек-лист", self.app.skills_part(chat, {}, server.AGENTS["claude"], []), "checklist by default")
        self.app.set_skills({"chat": "c1", "reference": "inspire"})
        self.app.set_skills({"chat": "c1", "reference": "bad"})
        self.assertEqual(chat["reference"], "inspire", "an unknown mode is ignored")
        self.assertIn("— вдохновение", self.app.skills_part(chat, {}, server.AGENTS["claude"], []))

    def test_details_and_modes_change_the_actual_prompt_and_survive_restart(self):
        details = server.skills.details(self.app.find_skill("graphite"))
        self.assertEqual([f["name"] for f in details["files"]], ["SKILL.md", "tokens.md"])
        self.assertEqual(details["body"], "Graphite body")
        for mode, expected in [("always", ["always"]), ("manual", []), ("auto", [])]:
            self.app.set_skill_mode({"name": "graphite", "mode": mode})
            self.assertEqual(App().skill_list()[0]["mode"], mode)
            reply = {}
            chat = {"id": "prompt-test", "file": "/x.figcraft", "messages": [reply]}
            prompt = self.app.skills_part(chat, reply, server.AGENTS["claude"], [])
            self.assertEqual([s["level"] for s in reply["skills"]], expected)
            self.assertEqual("Graphite body" in prompt, mode == "always")
            self.assertEqual("- graphite" in prompt, mode == "auto")
        self.assertEqual(self.skill["mode"], "manual", "catalog metadata stays unchanged")
        with self.assertRaises(ValueError):
            self.app.set_skill_mode({"name": "graphite", "mode": "bad"})
        with self.assertRaises(ValueError):
            self.app.find_skill("../../elsewhere")
        self.skill["source"] = "pen.dev"
        with self.assertRaises(ValueError):
            self.app.set_skill_mode({"name": "graphite", "mode": "auto"})

    def test_import_preserves_files_rejects_duplicates_and_links(self):
        from unittest.mock import patch

        home = os.path.join(self.root, "home")
        with patch.object(server.skills, "personal_dir", return_value=home):
            imported = server.skills.import_folder(self.folder)
            self.assertEqual(imported["source"], "mine")
            self.assertTrue(os.path.isfile(os.path.join(imported["dir"], "tokens.md")))
            with self.assertRaises(ValueError):
                server.skills.import_folder(self.folder)
            with open(os.path.join(imported["dir"], "tokens.md"), encoding="utf-8") as f:
                self.assertEqual(f.read(), "Tokens")
            os.symlink("tokens.md", os.path.join(self.folder, "link"))
            with self.assertRaises(ValueError):
                server.skills.import_folder(self.folder)

    def test_references_serve_only_listed_images_inside_the_skill(self):
        image = os.path.join(self.folder, "preview.webp")
        with open(image, "wb") as f:
            f.write(b"webp preview")
        outside = os.path.join(self.root, "outside.png")
        with open(outside, "wb") as f:
            f.write(b"private")
        os.symlink(outside, os.path.join(self.folder, "linked.png"))
        manifest = {
            "images": [
                {"file": "preview.webp", "label": "Десктоп"},
                {"file": "../outside.png"},
                {"file": "linked.png"},
                {"file": "SKILL.md"},
                {"file": "missing.png"},
            ],
            "links": [
                {"label": "Пример", "url": "https://example.org/theme/"},
                {"url": "javascript:alert(1)"},
                {"url": "file:///etc/passwd"},
            ],
        }
        with open(os.path.join(self.folder, "references.json"), "w", encoding="utf-8") as f:
            json.dump(manifest, f)
        refs = server.skills.details(self.skill)["references"]
        self.assertEqual([i["file"] for i in refs["images"]], ["preview.webp"])
        self.assertEqual(refs["images"][0]["url"], "/api/skill-image?name=graphite&file=preview.webp")
        self.assertEqual(refs["links"], [{"label": "Пример", "url": "https://example.org/theme/"}])
        self.assertEqual(server.skills.reference_image(self.skill, "preview.webp"), (b"webp preview", "image/webp"))
        for file in ("../outside.png", "linked.png", "SKILL.md", "tokens.md"):
            with self.assertRaises(ValueError):
                server.skills.reference_image(self.skill, file)

    def test_references_are_optional_and_malformed_manifests_are_ignored(self):
        self.assertEqual(server.skills.references(self.skill), {"images": [], "links": []})
        for content in ("{bad json", "[]", '{"images": 3, "links": "wrong"}'):
            with open(os.path.join(self.folder, "references.json"), "w", encoding="utf-8") as f:
                f.write(content)
            self.assertEqual(server.skills.references(self.skill), {"images": [], "links": []})

    def test_collection_metadata_is_independent_of_the_installation_source(self):
        with open(os.path.join(self.folder, "SKILL.md"), "w", encoding="utf-8") as f:
            f.write(
                "---\nname: graphite\nmetadata:\n  group: task\n  origin: opendesign\n  category: apps\n  style: Soft\n---\nTask body"
            )
        with open(os.path.join(self.folder, "reference.webp"), "wb") as f:
            f.write(b"image")
        with open(os.path.join(self.folder, "references.json"), "w", encoding="utf-8") as f:
            json.dump({"images": [{"file": "reference.webp"}]}, f)
        skill = server.skills.read_skill(self.folder, "builtin")
        self.assertEqual(
            (skill["origin"], skill["category"], skill["source"], skill["style"]),
            ("opendesign", "apps", "builtin", "Soft"),
        )
        self.assertIn("skill-image?name=graphite", skill["thumbnail"])
        with mock.patch.object(server.skills, "catalog", return_value=[skill]):
            entry = self.app.skill_list()[0]
        self.assertEqual(
            (entry["origin"], entry["category"], entry["thumbnail"]), ("opendesign", "apps", skill["thumbnail"])
        )
        self.assertNotIn("dir", entry)

    def test_design_resource_metadata_reaches_the_catalog_and_card(self):
        meta = {
            "category": "design-systems",
            "resource_kind": "components",
            "formats": "figma code",
            "resource_source": "mixed",
            "access": "mixed",
        }
        with open(os.path.join(self.folder, "SKILL.md"), "w", encoding="utf-8") as f:
            f.write(
                "---\nname: graphite\nmetadata:\n  group: library\n"
                + "".join(f"  {k}: {v}\n" for k, v in meta.items())
                + "---\nComponent guidance"
            )
        skill = server.skills.read_skill(self.folder, "builtin")
        with mock.patch.object(server.skills, "catalog", return_value=[skill]):
            entry = self.app.skill_list()[0]
        detail = server.skills.details(skill)
        for key, value in meta.items():
            self.assertEqual(entry[key], value)
            self.assertEqual(detail[key], value)
        self.assertEqual(entry["group"], "library")
        self.assertNotIn("dir", entry)

    def test_an_update_goes_to_the_tray_app_or_opens_its_release(self):
        from unittest.mock import patch

        with self.assertRaises(ValueError):
            self.app.install_update({})
        self.app.update = {"version": "9.0.0", "url": "https://example/v9", "auto": False}
        with patch.object(server.desktop, "open_path") as opened:
            self.assertEqual(self.app.install_update({})["opened"], "https://example/v9")
        opened.assert_called_once_with("https://example/v9")
        self.app.update["auto"] = True
        with patch.object(server, "APP_PORT", 1), patch.object(server.desktop, "open_path") as opened:
            self.app.install_update({})  # no tray app: the release page instead
        opened.assert_called_once()

    def test_linux_update_rechecks_all_projects_before_switching_releases(self):
        from contextlib import contextmanager

        project = mock.Mock(procs={})
        project.call.return_value = ({"peers": []}, [{"dirty": False}])
        activate = mock.Mock()

        @contextmanager
        def while_downloading(found):
            project.procs["new turn"] = object()
            yield activate

        with mock.patch.dict(server.PROJECTS, {"other": project}, clear=True), \
                mock.patch.object(server.update, "check", return_value={"version": "1.1.0"}), \
                mock.patch.object(server.update, "summary", return_value={"auto": True}), \
                mock.patch.object(server.update, "linux_release", while_downloading):
            with self.assertRaises(ValueError):
                server.Handler.install_linux_update(mock.Mock())
            activate.assert_not_called()
            project.procs.clear()
            for state in (({"peers": []}, [{"dirty": True}]), ({"peers": ["canvas"]}, [{"dirty": False}])):
                project.call.return_value = state
                with self.assertRaises(ValueError):
                    server.require_idle_for_update()

    def test_skill_import_reports_progress_and_the_reason_it_failed(self):
        from unittest.mock import patch

        events = []
        self.app.push = events.append
        for code, expected in [
            ("print('0/3'); print('3/3 · last')", None),
            ("print('0/3'); raise SystemExit('нет сети')", "нет сети"),
        ]:
            script = os.path.join(self.root, "designmd.py")
            with open(script, "w", encoding="utf-8") as f:
                f.write(code)
            with patch.dict(server.IMPORTERS, {"uxui": script}):
                self.app.import_skills({"source": "uxui"})
                self.assertEqual(
                    self.app.import_skills({"source": "uxui"})["download"]["running"],
                    True,
                    "a second click doesn't start another",
                )
                for _ in range(200):
                    if not self.app.downloads["uxui"]["running"]:
                        break
                    time.sleep(0.02)
            self.assertEqual(
                self.app.downloads["uxui"],
                {"running": False, "done": 3 if expected is None else 0, "total": 3, "error": expected},
            )
            self.assertEqual(self.app.downloads["opendesign"]["running"], False, "each source has its own progress")
            self.assertEqual(events[-2]["type"], "skills", "the new skills reach the windows right away")
        with self.assertRaises(ValueError):
            self.app.import_skills({"source": "../elsewhere"})

    def test_skills_decoupled_from_state_and_served_with_etag_and_gzip(self):
        import urllib.error
        import urllib.request
        from http.server import ThreadingHTTPServer

        # Use enough skills (> 1 KB JSON) so pre-compressed gzip bytes are produced and exercised end-to-end.
        self.app.agent_list = lambda: []
        big_catalog = [
            {**self.skill, "name": f"graphite-{i:02d}", "title": f"Graphite {i}", "summary": "design system " * 4}
            for i in range(15)
        ]
        big_catalog[0] = self.skill
        with mock.patch.object(server.skills, "catalog", return_value=big_catalog):
            state = App.state(self.app)
            self.assertNotIn("skills", state, "skills catalog must not bloat every SSE state frame")
            self.assertTrue(state.get("skillsVersion"), "state carries a skillsVersion tag for caching")
            raw, gz, etag = self.app.skills_payload()
            self.assertEqual(etag, state["skillsVersion"])
            self.assertIsNotNone(gz)
            self.assertEqual(gzip.decompress(gz), raw)
            self.assertEqual(json.loads(raw), self.app.skill_list())

            # Create a real preview image for ETag/304 verification on /api/skill-image.
            preview = os.path.join(self.skill["dir"], "preview.webp")
            with open(preview, "wb") as f:
                f.write(b"RIFF\x00\x00\x00\x00WEBPVP8 ")
            with open(os.path.join(self.skill["dir"], "references.json"), "w", encoding="utf-8") as f:
                json.dump({"images": [{"file": "preview.webp", "label": "Light"}]}, f)

            app = self.app

            class TestHandler(server.Handler):
                def log_message(self, *args):
                    pass

            TestHandler.app = app
            httpd = ThreadingHTTPServer(("127.0.0.1", 0), TestHandler)
            thread = threading.Thread(target=httpd.serve_forever, daemon=True)
            thread.start()
            self.addCleanup(httpd.server_close)
            self.addCleanup(httpd.shutdown)
            base = f"http://127.0.0.1:{httpd.server_address[1]}"

            req = urllib.request.Request(f"{base}/api/skills", headers={"Accept-Encoding": "gzip"})
            with urllib.request.urlopen(req) as resp:
                self.assertEqual(resp.status, 200)
                self.assertEqual(resp.headers.get("Content-Encoding"), "gzip")
                self.assertEqual(resp.headers.get("ETag"), etag)
                body = json.loads(gzip.decompress(resp.read()))
                self.assertEqual(len(body), len(self.app.skill_list()))

            req304 = urllib.request.Request(f"{base}/api/skills", headers={"If-None-Match": etag})
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(req304)
            self.assertEqual(ctx.exception.code, 304)
            ctx.exception.close()

            img_url = f"{base}/api/skill-image?name={self.skill['name']}&file=preview.webp"
            with urllib.request.urlopen(img_url) as resp:
                self.assertEqual(resp.status, 200)
                self.assertEqual(resp.headers.get("Cache-Control"), "private, max-age=3600")
                img_etag = resp.headers.get("ETag")
                self.assertTrue(img_etag)
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(urllib.request.Request(img_url, headers={"If-None-Match": img_etag}))
            self.assertEqual(ctx.exception.code, 304)
            ctx.exception.close()


class Storage(unittest.TestCase):
    def test_migrate_and_cap(self):
        root = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(mock.patch.multiple(server, CHATS_DIR=os.path.join(root, "chats"), OLD_CHATS=os.path.join(root, "old.json")))
        old = {
            f"c{i}": {
                "id": f"c{i}",
                "file": f"/f{i % 2}.figcraft",
                "messages": [{"role": "user", "text": str(k)} for k in range(400)],
            }
            for i in range(3)
        }
        server.store(server.OLD_CHATS, old)
        app = App()
        self.assertEqual(set(app.chats), {"c0", "c1", "c2"})
        self.assertFalse(os.path.exists(server.OLD_CHATS))
        app.save("/f0.figcraft")
        saved = server.load(server.chat_file("/f0.figcraft"), {})["chats"]
        self.assertEqual(set(saved), {"c0", "c2"})
        self.assertEqual(len(saved["c0"]["messages"]), server.KEEP_MESSAGES)
        self.assertEqual(set(App().chats), {"c0", "c1", "c2"})


class DashboardActivity(unittest.TestCase):
    def test_dashboard_reports_live_agent_activity_unsaved_and_broadcasts_notifications(self):
        import queue
        import urllib.request
        from http.server import ThreadingHTTPServer

        root = self.enterContext(tempfile.TemporaryDirectory())
        p1 = os.path.join(root, "alpha.figcraft")
        p2 = os.path.join(root, "beta.figcraft")
        for p in (p1, p2):
            with open(p, "wb") as f:
                f.write(b"PK")
        recents = os.path.join(root, "projects.json")
        server.store(recents, [{"path": p1, "opened": 100.0}, {"path": p2, "opened": 90.0}])
        k1, k2 = server.key_of(server.project_path(p1)), server.key_of(server.project_path(p2))

        chat1 = {
            "id": "c-alpha",
            "file": p1,
            "fileName": "alpha.figcraft",
            "title": "Планировка квартир",
            "agent": "pi",
            "model": "amazon/ergo-1.0",
            "updated": 101.0,
            "messages": [
                {"role": "user", "text": "Построй план"},
                {
                    "role": "assistant",
                    "agent": "pi",
                    "model": "amazon/ergo-1.0",
                    "running": True,
                    "started": 95.0,
                    "parts": [
                        {"kind": "step", "id": "s1", "label": "apply_tokens · Текстовые стили", "status": "ok"},
                        {"kind": "step", "id": "s2", "label": "build · пишу · слоёв: 0", "status": "run"},
                    ],
                },
            ],
        }

        class FakeProject(server.ProjectApp):
            def __init__(self, path, dirty=False):
                self.owner = server.APP
                self.lock = server.APP.lock
                self.path = path
                self.doc = {"path": path, "name": os.path.basename(path)}
                self.dirty = dirty
                self.procs = {}
                self.listeners = []

            def push(self, event):
                for q in list(self.listeners):
                    q.put(json.dumps(event, ensure_ascii=False))

        proj1 = FakeProject(p1, dirty=True)
        proj1.procs["c-alpha"] = (None, p1, 0)
        proj2 = FakeProject(p2, dirty=True)

        self.enterContext(mock.patch.object(server, "RECENTS", recents))
        self.enterContext(mock.patch.dict(server.PROJECTS, {k1: proj1, k2: proj2}, clear=True))
        self.enterContext(mock.patch.object(server.APP, "chats", {"c-alpha": chat1}))
        self.enterContext(mock.patch.object(server.APP, "procs", {}))

        dash = server.dashboard()
        by_key = {c["key"]: c for c in dash["projects"]}
        self.assertIn("active", by_key[k1])
        self.assertEqual(by_key[k1]["active"]["chat"], "c-alpha")
        self.assertEqual(by_key[k1]["active"]["step"], "build · пишу · слоёв: 0")
        self.assertEqual(by_key[k1]["active"]["steps"], 2)
        self.assertEqual(by_key[k1]["active"]["agent"], "pi")
        self.assertTrue(by_key[k1]["unsaved"])
        self.assertNotIn("active", by_key[k2])
        self.assertTrue(by_key[k2]["unsaved"])
        self.assertTrue(dash["chats"][0]["running"])

        others_for_p2 = server.other_running_for(p2)
        self.assertEqual([o["key"] for o in others_for_p2], [k1])
        self.assertEqual(others_for_p2[0]["name"], "alpha")
        self.assertEqual(server.other_running_for(p1), [])

        dash_q = queue.Queue()
        p2_q = queue.Queue()
        proj2.listeners.append(p2_q)
        with server.DASHBOARD_LOCK:
            server.DASHBOARD_LISTENERS.append(dash_q)
        try:
            server.broadcast_notification(chat1, {"agent": "pi", "changes": {"steps": 5}}, proj1)
            d_ev = json.loads(dash_q.get(timeout=2))
            p_ev = json.loads(p2_q.get(timeout=2))
            self.assertEqual(d_ev["type"], "notify")
            self.assertEqual(d_ev["notification"]["title"], "alpha")
            self.assertEqual(d_ev["notification"]["url"], f"/p/{k1}/?chat=c-alpha")
            self.assertEqual(d_ev["notification"]["tone"], "ok")
            self.assertEqual(p_ev, d_ev)
        finally:
            with server.DASHBOARD_LOCK:
                if dash_q in server.DASHBOARD_LISTENERS:
                    server.DASHBOARD_LISTENERS.remove(dash_q)

        # /api/dashboard/events immediately streams current activity over SSE.
        httpd = self.enterContext(ThreadingHTTPServer(("127.0.0.1", 0), server.Handler))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.shutdown)
        with urllib.request.urlopen(f"http://127.0.0.1:{httpd.server_port}/api/dashboard/events", timeout=5) as resp:
            self.assertEqual(resp.headers.get("Content-Type"), "text/event-stream")
            line = resp.readline().decode("utf-8").strip()
            self.assertTrue(line.startswith("data: "))
            payload = json.loads(line[6:])
            self.assertEqual(payload["type"], "activity")
            self.assertIn(k1, payload["active"])
            self.assertEqual(payload["runningChats"], ["c-alpha"])


class ProjectManagement(unittest.TestCase):
    def test_safe_filename_and_duplicate(self):
        import projects

        self.assertEqual(projects.safe_filename("My App.figcraft"), "My App.figcraft")
        self.assertEqual(projects.safe_filename("  Лендинг 2  "), "Лендинг 2.figcraft")
        self.assertEqual(projects.safe_filename("a:b"), "a b.figcraft")
        for bad in ("", "   ", ".", "..", "a/b", "a\\b", "con", ":::"):
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError):
                    projects.safe_filename(bad)

        root = self.enterContext(tempfile.TemporaryDirectory())
        src = os.path.join(root, "alpha.figcraft")
        with open(src, "wb") as f:
            f.write(b"PK-test-bytes")
        copy1 = projects.duplicate_file(src)
        self.assertEqual(os.path.basename(copy1), "alpha (копия).figcraft")
        with open(copy1, "rb") as f:
            self.assertEqual(f.read(), b"PK-test-bytes")
        copy2 = projects.duplicate_file(src)
        self.assertEqual(os.path.basename(copy2), "alpha (копия 2).figcraft")

    def test_manage_project_actions_and_http_endpoint(self):
        import urllib.request
        from http.server import ThreadingHTTPServer

        root = self.enterContext(tempfile.TemporaryDirectory())
        chats_dir = os.path.join(root, "chats")
        recents = os.path.join(root, "projects.json")
        p1 = os.path.join(root, "alpha.figcraft")
        with open(p1, "wb") as f:
            f.write(b"PK-alpha")
        server.store(recents, [{"path": p1, "opened": 100.0}])

        chat = {
            "id": "c-m1",
            "file": p1,
            "fileName": "alpha.figcraft",
            "title": "Главный экран",
            "updated": 105.0,
            "messages": [{"role": "user", "text": "привет"}],
        }

        self.enterContext(mock.patch.object(server, "RECENTS", recents))
        self.enterContext(mock.patch.object(server, "CHATS_DIR", chats_dir))
        self.enterContext(mock.patch.dict(server.PROJECTS, {}, clear=True))
        self.enterContext(mock.patch.object(server.APP, "chats", {"c-m1": chat}))
        self.enterContext(mock.patch.object(server.APP, "procs", {}))
        server.APP.save(p1)

        # Archive & unarchive
        res = server.manage_project({"action": "archive", "path": p1, "archived": True})
        self.assertTrue(res["archived"])
        dash = server.dashboard()
        self.assertTrue(dash["projects"][0]["archived"])
        server.manage_project({"action": "archive", "path": p1, "archived": False})
        self.assertFalse(server.dashboard()["projects"][0].get("archived"))

        # Duplicate
        dup = server.manage_project({"action": "duplicate", "path": p1})
        self.assertEqual(dup["name"], "alpha (копия).figcraft")
        self.assertTrue(os.path.isfile(dup["path"]))
        self.assertEqual(len(server.dashboard()["projects"]), 2)

        # Rename migrates file, recents, and chat history
        old_chat_file = server.chat_file(p1)
        self.assertTrue(os.path.isfile(old_chat_file))
        ren = server.manage_project({"action": "rename", "path": p1, "name": "renamed-app"})
        p1_new = ren["path"]
        self.assertEqual(ren["name"], "renamed-app.figcraft")
        self.assertFalse(os.path.exists(p1))
        self.assertTrue(os.path.isfile(p1_new))
        self.assertEqual(chat["file"], p1_new)
        self.assertEqual(chat["fileName"], "renamed-app.figcraft")
        self.assertTrue(os.path.isfile(server.chat_file(p1_new)))

        # Running agent blocks rename and delete
        server.APP.procs["c-m1"] = (None, p1_new, 0)
        try:
            with self.assertRaises(ValueError):
                server.manage_project({"action": "rename", "path": p1_new, "name": "blocked"})
            with self.assertRaises(ValueError):
                server.manage_project({"action": "delete", "path": p1_new})
        finally:
            server.APP.procs.pop("c-m1", None)

        # Forget hides project without resurrecting it from chat history; record_open unhides it.
        server.manage_project({"action": "forget", "path": p1_new})
        paths_after_forget = [c["path"] for c in server.dashboard()["projects"]]
        self.assertNotIn(p1_new, paths_after_forget)
        server.record_open(p1_new)
        paths_after_reopen = [c["path"] for c in server.dashboard()["projects"]]
        self.assertIn(p1_new, paths_after_reopen)

        # Reveal delegates to desktop.reveal_path
        with mock.patch.object(server.desktop, "reveal_path", return_value=True) as reveal:
            self.assertEqual(server.manage_project({"action": "reveal", "path": p1_new}), {"ok": True})
            reveal.assert_called_once_with(p1_new)

        # Delete uses OS trash first via HTTP endpoint
        def fake_trash(path):
            self.assertTrue(os.path.samefile(path, dup["path"]))
            os.remove(path)
            return True

        httpd = self.enterContext(ThreadingHTTPServer(("127.0.0.1", 0), server.Handler))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        self.addCleanup(httpd.shutdown)
        with mock.patch.object(server.desktop, "trash_path", side_effect=fake_trash) as trash:
            req = urllib.request.Request(
                f"http://127.0.0.1:{httpd.server_port}/api/projects/manage",
                data=json.dumps({"action": "delete", "path": dup["path"]}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=5) as resp:
                deleted = json.loads(resp.read().decode("utf-8"))
            self.assertTrue(deleted["trashed"])
            trash.assert_called_once()
            self.assertFalse(os.path.exists(dup["path"]))
            self.assertNotIn(dup["path"], [c["path"] for c in server.dashboard()["projects"]])


if __name__ == "__main__":
    unittest.main()
