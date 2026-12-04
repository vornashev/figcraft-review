"""desktop.py picks the right tool per platform: the calls are mocked, so every branch runs on any OS."""
import base64
import os
import subprocess
import sys
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ["FIGCRAFT_REVIEW_LANG"] = "ru"  # the texts below are the Russian ones
import desktop  # noqa: E402


def done(out="", code=0):
    return subprocess.CompletedProcess([], code, out, "")


class Desktop(unittest.TestCase):
    def on(self, system, tools=(), env=None):
        """Pretend to be on system ('mac', 'windows' or 'linux') with these tools on PATH."""
        for p in (mock.patch.object(desktop, "MAC", system == "mac"), mock.patch.object(desktop, "WINDOWS", system == "windows"),
                  mock.patch.object(desktop.shutil, "which", lambda t: t in tools and "/usr/bin/" + t),
                  mock.patch.dict(os.environ, env or {}, clear=False)):
            p.start()
            self.addCleanup(p.stop)
        run = mock.patch.object(desktop.subprocess, "run", return_value=done("Кнопка мелкая\n")).start()
        self.addCleanup(mock.patch.stopall)
        return run

    def test_copy_per_platform(self):
        for system, tools, env, cmd in [("mac", (), {}, "pbcopy"), ("windows", (), {}, "powershell"),
                                        ("linux", ("wl-copy", "xclip"), {"WAYLAND_DISPLAY": "wayland-1"}, "wl-copy"),
                                        ("linux", ("xclip",), {"WAYLAND_DISPLAY": ""}, "xclip")]:
            with self.subTest(system=system, cmd=cmd):
                run = self.on(system, tools, env)
                self.assertTrue(desktop.copy("# FigCraft — 2 замечания"))
                self.assertEqual(run.call_args.args[0][0], cmd)
                sent = run.call_args.kwargs["input"]
                if system == "windows":  # base64, past PowerShell's code page
                    sent = base64.b64decode(sent).decode("utf-8")
                self.assertEqual(sent, "# FigCraft — 2 замечания")
                mock.patch.stopall()

    def test_copy_without_a_tool(self):
        run = self.on("linux", (), {"WAYLAND_DISPLAY": ""})
        self.assertFalse(desktop.copy("x"))
        run.assert_not_called()

    def test_prompt(self):
        for system, tools, cmd in [("mac", (), "osascript"), ("windows", (), "powershell"), ("linux", ("zenity",), "zenity"),
                                   ("linux", ("kdialog",), "kdialog")]:
            with self.subTest(cmd=cmd):
                run = self.on(system, tools)
                if system == "windows":
                    run.return_value = done(base64.b64encode("Кнопка мелкая".encode()).decode() + "\r\n")
                self.assertEqual(desktop.prompt("Замечание #3", "К «Title»"), "Кнопка мелкая")
                self.assertEqual(run.call_args.args[0][0], cmd)
                mock.patch.stopall()

    def test_prompt_cancelled_or_missing(self):
        run = self.on("linux", ("zenity",))
        run.return_value = done("", 1)
        self.assertIsNone(desktop.prompt("t", "x"))
        mock.patch.stopall()
        self.on("linux", ())
        self.assertIsNone(desktop.prompt("t", "x"))

    def test_quoting(self):
        self.assertEqual(desktop._quote('say "hi" \\ bye'), '"say \\"hi\\" \\\\ bye"')
        self.assertEqual(desktop._ps("it's"), "'it''s'")

    def test_terminate_marks_the_process(self):
        p = mock.Mock(pid=42)
        run = self.on("windows")
        desktop.terminate(p)
        self.assertTrue(p.stopped)
        self.assertEqual(run.call_args.args[0], ["taskkill", "/T", "/F", "/PID", "42"])
        mock.patch.stopall()
        self.on("linux")
        desktop.terminate(p)
        p.terminate.assert_called_once()


class Figcraft(unittest.TestCase):
    PS = ("  101 /tmp/.mount_figcraX/usr/bin/figcraft\n  102 /tmp/.mount_figcraX/usr/bin/figcraft --control 7979\n"
          "  103 /tmp/.mount_figcraX/usr/bin/figcraft-cli mcp --attach 7979\n  104 /Applications/FigCraft.app/Contents/MacOS/figcraft /d/x.figcraft\n"
          "  105 vim figcraft\n")

    def test_only_windows_without_the_control_port_are_found(self):
        with mock.patch.object(desktop, "WINDOWS", False), mock.patch.object(desktop, "_run", return_value=done(self.PS)):
            self.assertEqual(desktop.figcraft_without_control(), [101, 104])

    def test_state(self):
        with mock.patch.object(desktop, "port_open", return_value=True):
            self.assertEqual(desktop.figcraft_state(7979), "up")
        with mock.patch.object(desktop, "port_open", return_value=False), mock.patch.object(desktop, "figcraft_without_control", return_value=[1]):
            self.assertEqual(desktop.figcraft_state(7979), "nocontrol")
        with mock.patch.object(desktop, "port_open", return_value=False), mock.patch.object(desktop, "figcraft_without_control", return_value=[]):
            with mock.patch.object(desktop, "figcraft_app", return_value=(["figcraft"], None)):
                self.assertEqual(desktop.figcraft_state(7979), "closed")
            with mock.patch.object(desktop, "figcraft_app", return_value=None):
                self.assertEqual(desktop.figcraft_state(7979), "missing")

    def test_start_passes_the_port_and_waits_for_it(self):
        opened = iter([False, False, True])
        with mock.patch.object(desktop, "port_open", lambda port: next(opened)), mock.patch.object(desktop, "detach") as detach, \
                mock.patch.object(desktop, "figcraft_app", return_value=(["/a/figcraft.AppImage"], None)), mock.patch.object(desktop.time, "sleep"):
            self.assertTrue(desktop.start_figcraft(7979))
        self.assertEqual(detach.call_args[0][0], ["/a/figcraft.AppImage", "--control", "7979"])
        self.assertEqual(detach.call_args[1]["env"]["FIGCRAFT_NO_DESKTOP_INTEGRATION"], "1")

    def test_quit_on_hyprland_closes_the_window_and_waits_for_the_answer(self):
        left = iter([[7], [7], []])
        with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", False), \
                mock.patch.dict(os.environ, {"HYPRLAND_INSTANCE_SIGNATURE": "x"}), mock.patch.object(desktop.shutil, "which", return_value="/usr/bin/hyprctl"), \
                mock.patch.object(desktop, "figcraft_without_control", lambda: next(left)), mock.patch.object(desktop.time, "sleep"), \
                mock.patch.object(desktop, "_run", return_value=done("ok\n")) as run, mock.patch.object(desktop.os, "kill") as kill:
            self.assertTrue(desktop.quit_figcraft())
        self.assertIn('pid:7', run.call_args_list[0][0][0][2])
        kill.assert_not_called()

    def test_quit_elsewhere_on_linux_sends_sigterm(self):
        left = iter([[7], []])
        with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", False), \
                mock.patch.dict(os.environ, {"HYPRLAND_INSTANCE_SIGNATURE": ""}), \
                mock.patch.object(desktop, "figcraft_without_control", lambda: next(left)), mock.patch.object(desktop.time, "sleep"), \
                mock.patch.object(desktop.os, "kill") as kill:
            self.assertFalse(desktop.figcraft_close_asks())
            self.assertTrue(desktop.quit_figcraft())
        kill.assert_called_once_with(7, desktop.signal.SIGTERM)

    def test_the_newest_appimage_by_version(self):
        images = ["/h/Applications/figcraft-0.9.0-linux-x86_64.AppImage", "/h/Applications/figcraft-0.16.0-linux-x86_64.AppImage"]
        with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", False), \
                mock.patch.object(desktop.glob, "glob", return_value=images):
            self.assertEqual(desktop.figcraft_app(), ([images[1]], None))


class ProjectFileOps(unittest.TestCase):
    def test_reveal_path_per_platform(self):
        import tempfile

        with tempfile.TemporaryDirectory() as root:
            demo = os.path.join(root, "demo.figcraft")
            with open(demo, "wb") as f:
                f.write(b"x")
            with mock.patch.object(desktop, "MAC", True), mock.patch.object(desktop, "WINDOWS", False), \
                    mock.patch.object(desktop.subprocess, "Popen") as popen:
                desktop.reveal_path(demo)
                self.assertEqual(popen.call_args[0][0], ["open", "-R", demo])
            with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", True), \
                    mock.patch.object(desktop.subprocess, "Popen") as popen:
                desktop.reveal_path(demo)
                self.assertEqual(popen.call_args[0][0], ["explorer", f"/select,{demo}"])
            with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", False), \
                    mock.patch.object(desktop.subprocess, "Popen") as popen:
                desktop.reveal_path(demo)
                self.assertEqual(popen.call_args[0][0], ["xdg-open", root])

    def test_trash_path_per_platform(self):
        import tempfile

        with tempfile.TemporaryDirectory() as root:
            f1 = os.path.join(root, "a.figcraft")
            with open(f1, "wb") as f:
                f.write(b"x")

            def remove_on_run(cmd):
                os.remove(f1)
                return done("", 0)

            with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", False), \
                    mock.patch.object(desktop.shutil, "which", lambda t: "/usr/bin/gio" if t == "gio" else None), \
                    mock.patch.object(desktop, "_run", side_effect=remove_on_run) as run:
                self.assertTrue(desktop.trash_path(f1))
                self.assertEqual(run.call_args[0][0], ["gio", "trash", f1])

            with open(f1, "wb") as f:
                f.write(b"x")
            with mock.patch.object(desktop, "MAC", True), mock.patch.object(desktop, "WINDOWS", False), \
                    mock.patch.object(desktop, "_run", side_effect=remove_on_run) as run:
                self.assertTrue(desktop.trash_path(f1))
                self.assertEqual(run.call_args[0][0][0], "osascript")

            with open(f1, "wb") as f:
                f.write(b"x")
            with mock.patch.object(desktop, "MAC", False), mock.patch.object(desktop, "WINDOWS", False), \
                    mock.patch.object(desktop.shutil, "which", lambda t: None):
                self.assertFalse(desktop.trash_path(f1))


if __name__ == "__main__":
    unittest.main()
