"""python3 -m unittest sidecar/test_launch.py — when the launcher restarts a chat server older than its code."""

import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import launch  # noqa: E402


class WindowsWindow(unittest.TestCase):
    def setUp(self):
        self.enterContext(mock.patch.object(launch, "WINDOWS", True))
        self.enterContext(mock.patch.object(launch, "launcher_lock"))
        self.enterContext(mock.patch.object(launch, "build_page"))
        self.enterContext(mock.patch.object(launch, "server_state", return_value={}))
        self.enterContext(mock.patch.object(launch, "restart_if_stale", return_value={}))
        self.enterContext(mock.patch.object(launch, "MAC", False))
        root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.edge = root / "Microsoft/Edge/Application/msedge.exe"
        self.edge.parent.mkdir(parents=True)
        self.edge.touch()
        self.enterContext(mock.patch.dict(os.environ, {"PATH": str(root), "ProgramFiles(x86)": str(root),
                                                       "ProgramFiles": str(root), "LOCALAPPDATA": str(root)}))
        self.detach = self.enterContext(mock.patch.object(launch.desktop, "detach"))
        self.tab = self.enterContext(mock.patch.object(launch.webbrowser, "open"))

    def test_tray_opens_project_picker_in_an_app_window(self):
        import app
        app.App().start()
        self.detach.assert_called_once_with([str(self.edge), f"--app=http://127.0.0.1:{launch.PORT}/projects"])
        self.tab.assert_not_called()

    def test_direct_file_keeps_its_route_in_the_window_and_browser_fallback(self):
        route = "/p/1234567890abcdef/"
        with mock.patch.object(launch, "project_url", return_value=route):
            launch.main(["Design.figcraft"])
            self.edge.unlink()
            launch.main(["Design.figcraft"])
        url = f"http://127.0.0.1:{launch.PORT}{route}"
        self.detach.assert_called_once_with([str(self.edge), "--app=" + url])
        self.tab.assert_called_once_with(url)


class OrcaCli(unittest.TestCase):
    def test_linux_plugin_worker_uses_the_appimages_cli_wrapper(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            wrapper = root / "resources/bin/orca-ide"
            wrapper.parent.mkdir(parents=True)
            for path in (root / "orca-ide", wrapper):
                path.touch(mode=0o755)
            with mock.patch.dict(os.environ, {"PATH": folder, "ORCA_CLI_COMMAND": ""}), mock.patch.object(sys, "platform", "linux"):
                self.assertTrue(wrapper.samefile(launch.orca_cli()))
                os.environ["ORCA_CLI_COMMAND"] = "/session/orca"
                self.assertEqual(launch.orca_cli(), "/session/orca")


class Restart(unittest.TestCase):
    """restart_if_stale: the server answering on the port, judged by its own word (/api/server) or by the pidfile."""

    CODE = 1000.0  # the code's newest mtime; the pidfile's is a little older: a server started before this change

    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.dir, True)
        self.touch("code.py", self.CODE)
        self.pidfile = self.touch("server.pid", self.CODE - 10)
        self.killed = []

    def touch(self, name, mtime):
        path = os.path.join(self.dir, name)
        with open(path, "w", encoding="utf-8"):
            pass
        os.utime(path, (mtime, mtime))
        return path

    def alive(self, pid):
        return pid not in self.killed

    def decide(self, info=None, pidfile=None, running=()):
        """None: the server was stopped and a new one starts; else the state it gave, untouched."""
        with (
            mock.patch.object(launch, "HERE", self.dir),
            mock.patch.object(launch, "PIDFILE", self.pidfile),
            mock.patch.object(launch, "server_info", lambda: info),
            mock.patch.object(launch, "server_pid", lambda: pidfile),
            mock.patch.object(launch, "alive", self.alive),
            mock.patch.object(launch, "kill", self.killed.append),
            mock.patch.object(launch, "log", lambda line: None),
        ):
            return launch.restart_if_stale({"running": list(running)})

    def info(self, started):
        return {"pid": 42, "started": started, "here": self.dir}

    def test_a_server_started_without_the_launcher_is_restarted_when_the_code_changed(self):
        # it answers for this copy (/api/server) and is older than its own files: the model lists it cached are old
        self.assertIsNone(self.decide(self.info(self.CODE - 10)))
        self.assertEqual(self.killed, [42])

    def test_a_server_younger_than_its_code_stays(self):
        self.assertIsNotNone(self.decide(self.info(self.CODE + 10)))
        self.assertEqual(self.killed, [])

    def test_an_agent_at_work_keeps_the_server(self):
        self.assertIsNotNone(self.decide(self.info(self.CODE - 10), running=[{"chat": "c1"}]))
        self.assertEqual(self.killed, [])

    def test_another_copys_server_is_not_killed(self):
        info = {**self.info(self.CODE - 10), "here": "/elsewhere/sidecar"}
        self.assertIsNotNone(self.decide(info), "and no pidfile to know it by: nothing to stop")
        self.assertEqual(self.killed, [])

    def test_a_server_from_before_it_said_who_it_is_is_the_pidfiles(self):
        self.assertIsNone(self.decide(None, pidfile=77))
        self.assertEqual(self.killed, [77])
