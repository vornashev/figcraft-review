"""The few desktop calls the CLI and the chat make, on Linux, macOS and Windows.

Each one is best effort: a missing tool (no notification daemon, no zenity) is skipped, not an error.
"""
import base64
import glob
import os
import plistlib
import re
import signal
import shutil
import subprocess
import sys
import socket
import tempfile
import threading
import time

MAC, WINDOWS = sys.platform == "darwin", sys.platform == "win32"
# Popen flags for a console program run from a windowless app (pythonw): no console window pops up on Windows
NO_WINDOW = {"creationflags": subprocess.CREATE_NO_WINDOW} if WINDOWS else {}
FIGCRAFT_BUNDLE = "ai.storyteller.figcraft"  # FigCraft's macOS bundle id (its window class elsewhere)


def _run(cmd, **kw):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **NO_WINDOW, **kw)
    except OSError:
        return None


def _quote(s):
    """An AppleScript string literal."""
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def _ps(s):
    """A PowerShell single-quoted string literal."""
    return "'" + s.replace("'", "''") + "'"


def runtime_dir():
    """Where scratch files (screenshots for the agent) go."""
    return os.environ.get("XDG_RUNTIME_DIR") or tempfile.gettempdir()


def state_dir(app="figcraft-agent"):
    """Where an app keeps chats and logs: $XDG_STATE_HOME (Linux), ~/Library/Application Support, %LOCALAPPDATA%."""
    if WINDOWS:
        base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    elif MAC:
        base = os.path.expanduser("~/Library/Application Support")
    else:
        base = os.environ.get("XDG_STATE_HOME") or os.path.expanduser("~/.local/state")
    return os.path.join(base, app)


def _b64(text):
    return base64.b64encode(text.encode("utf-8")).decode()


def copy(text):
    """Put text on the clipboard; False when no clipboard tool was found."""
    if MAC:
        cmd = ["pbcopy"]
    elif WINDOWS:  # the text goes as base64: pipes to PowerShell use the console's code page, not UTF-8
        cmd = ["powershell", "-NoProfile", "-Command",
               "Set-Clipboard ([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::In.ReadToEnd())))"]
        text = _b64(text)
    elif os.environ.get("WAYLAND_DISPLAY") and shutil.which("wl-copy"):
        cmd = ["wl-copy"]
    elif shutil.which("xclip"):
        cmd = ["xclip", "-selection", "clipboard"]
    elif shutil.which("xsel"):
        cmd = ["xsel", "--clipboard", "--input"]
    else:
        return False
    done = _run(cmd, input=text)
    return bool(done) and done.returncode == 0


def notify(app, title, body=""):
    if MAC:
        _run(["osascript", "-e", f"display notification {_quote(body)} with title {_quote(title)} subtitle {_quote(app)}"])
    elif WINDOWS:  # a balloon tip: the one toast PowerShell can show without extra modules
        _run(["powershell", "-NoProfile", "-Command",
              "Add-Type -AssemblyName System.Windows.Forms; $n = New-Object System.Windows.Forms.NotifyIcon; "
              "$n.Icon = [System.Drawing.SystemIcons]::Information; $n.Visible = $true; "
              f"$n.ShowBalloonTip(5000, {_ps(title)}, {_ps(body or app)}, 'None'); Start-Sleep 5; $n.Dispose()"])
    elif shutil.which("notify-send"):
        icon = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sidecar", "icon.png")
        cmd = ["notify-send", "-a", app, "-t", "5000"]
        if os.path.isfile(icon):
            cmd += ["-i", icon]
        cmd += [title, body]
        _run(cmd)


def notify_later(app, title, body=""):
    """notify() without waiting for it (the chat's server calls it from a request)."""
    threading.Thread(target=notify, args=(app, title, body), daemon=True).start()


def prompt(title, text):
    """Ask for one line of text in a dialog; None when cancelled or no dialog tool was found."""
    if MAC:
        done = _run(["osascript", "-e", f"text returned of (display dialog {_quote(text)} default answer \"\" "
                                        f"with title {_quote(title)})"])
    elif WINDOWS:
        done = _run(["powershell", "-NoProfile", "-Command", "Add-Type -AssemblyName Microsoft.VisualBasic; "
                     f"$r = [Microsoft.VisualBasic.Interaction]::InputBox({_ps(text)}, {_ps(title)}); "
                     "[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($r))"])
        if done and not done.returncode:
            done.stdout = base64.b64decode(done.stdout.strip()).decode("utf-8")
    elif shutil.which("zenity"):
        done = _run(["zenity", "--entry", "--title", title, "--text", text, "--width", "480"])
    elif shutil.which("kdialog"):
        done = _run(["kdialog", "--title", title, "--inputbox", text])
    else:
        return None
    if not done or done.returncode:
        return None
    return done.stdout.strip() or None


def open_path(path):
    """Show a folder or file in the system's file manager or default app."""
    if WINDOWS:
        os.startfile(path)
        return
    try:
        subprocess.Popen(["open" if MAC else "xdg-open", path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **NO_WINDOW)
    except OSError:
        pass


def reveal_path(path):
    """Reveal a file in the system's file manager (falling back to opening its containing folder)."""
    target = os.path.abspath(path)
    if MAC:
        cmd = ["open", "-R", target] if os.path.exists(target) else ["open", os.path.dirname(target)]
    elif WINDOWS:
        cmd = ["explorer", f"/select,{target}"] if os.path.exists(target) else ["explorer", os.path.dirname(target)]
    else:
        folder = os.path.dirname(target) if not os.path.isdir(target) else target
        cmd = ["xdg-open", folder]
    try:
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **NO_WINDOW)
    except OSError:
        pass


def trash_path(path):
    """Move a file to the OS Trash / Recycle Bin when a platform tool is available; False if unavailable."""
    target = os.path.abspath(path)
    if not os.path.exists(target):
        return False
    if MAC:
        done = _run(["osascript", "-e", f'tell application "Finder" to delete POSIX file {_quote(target)}'])
    elif WINDOWS:
        done = _run([
            "powershell", "-NoProfile", "-Command",
            "Add-Type -AssemblyName Microsoft.VisualBasic; "
            f"[Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile({_ps(target)}, 'OnlyErrorDialogs', 'SendToRecycleBin')",
        ])
    elif shutil.which("gio"):
        done = _run(["gio", "trash", target])
    elif shutil.which("kioclient"):
        done = _run(["kioclient", "move", target, "trash:/"])
    elif shutil.which("trash-put"):
        done = _run(["trash-put", target])
    else:
        return False
    return bool(done) and done.returncode == 0 and not os.path.exists(target)


def terminate(p):
    """Stop a child process. On Windows the whole tree: agent CLIs from npm run behind a .cmd shim."""
    p.stopped = True
    if WINDOWS:
        _run(["taskkill", "/T", "/F", "/PID", str(p.pid)])
    else:
        p.terminate()


def windowless_python():
    """This Python, as pythonw on Windows: for programs others start (the MCP bridge), so no console window opens."""
    windowless = os.path.join(os.path.dirname(sys.executable), "pythonw.exe")
    return windowless if WINDOWS and os.path.isfile(windowless) else sys.executable


def detach(cmd, **kw):
    """Start a program that outlives this one, without a console window."""
    flags = {"creationflags": subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP} if WINDOWS \
        else {"start_new_session": True}
    kw.setdefault("stdout", subprocess.DEVNULL)
    kw.setdefault("stderr", subprocess.DEVNULL)
    return subprocess.Popen(cmd, stdin=subprocess.DEVNULL, **flags, **kw)


def figcraft_app():
    """The installed FigCraft app: (the command that starts it, followed by its arguments; its version or None),
    or None when it isn't installed. On macOS the command is `open`, which passes the arguments on to a new instance."""
    if MAC:
        found = _run(["mdfind", f"kMDItemCFBundleIdentifier == '{FIGCRAFT_BUNDLE}'"])
        apps = [a for a in (found.stdout.splitlines() if found else []) if a.endswith(".app")]
        apps += [a for d in ("/Applications", os.path.expanduser("~/Applications")) for a in sorted(glob.glob(d + "/FigCraft*.app"))]
        for app in apps:
            try:
                with open(os.path.join(app, "Contents", "Info.plist"), "rb") as f:
                    info = plistlib.load(f)
            except OSError:
                continue
            return ["open", "-a", app, "--args"], info.get("CFBundleShortVersionString")
        return None
    if WINDOWS:  # the MSI puts figcraft.exe in ArtCraft\FigCraft; FIGCRAFT_CLI may point beside a portable copy
        dirs = [os.path.join(os.environ.get(v, ""), "ArtCraft", "FigCraft") for v in ("ProgramW6432", "ProgramFiles", "ProgramFiles(x86)")]
        dirs += [os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "FigCraft")]
        if os.environ.get("FIGCRAFT_CLI"):
            dirs.insert(0, os.path.dirname(os.environ["FIGCRAFT_CLI"]))
        exe = next((os.path.join(d, "figcraft.exe") for d in dirs if os.path.isfile(os.path.join(d, "figcraft.exe"))), None)
        return ([exe], None) if exe else None
    images = sorted(glob.glob(os.path.expanduser("~/Applications/figcraft-*.AppImage")), key=_version_key)
    if images:
        return [images[-1]], None
    return ([shutil.which("figcraft")], None) if shutil.which("figcraft") else None


def _version_key(path):
    """figcraft-0.16.0-….AppImage sorts after figcraft-0.9.0-…: by the numbers in the name, not its letters."""
    return [int(n) if n.isdigit() else n for n in re.split(r"(\d+)", os.path.basename(path))]


def process_running(name):
    """Whether a process with this executable name runs (best effort: False when it can't tell)."""
    if WINDOWS:
        done = _run(["tasklist", "/FI", f"IMAGENAME eq {name}.exe", "/NH"])
        return bool(done) and f"{name}.exe".lower() in done.stdout.lower()
    done = _run(["pgrep", "-if", f"{name}[^/]*\\.app/Contents/MacOS/"] if MAC else ["pgrep", "-x", name])
    return bool(done) and not done.returncode


# ---- FigCraft with its control port ----

def port_open(port):
    try:
        socket.create_connection(("127.0.0.1", port), timeout=1).close()
        return True
    except OSError:
        return False


def figcraft_without_control():
    """Pids of FigCraft windows started without --control: agents can't reach them, and while one runs a new
    start only brings its window up. Copies with a control port (test instances on other ports) are left out."""
    if WINDOWS:
        done = _run(["powershell", "-NoProfile", "-Command",
                     "Get-CimInstance Win32_Process -Filter \"Name='figcraft.exe'\" | ForEach-Object { \"$($_.ProcessId) $($_.CommandLine)\" }"])
    else:
        done = _run(["ps", "-axo", "pid=,args="])
    out = []
    for line in (done.stdout.splitlines() if done and not done.returncode else []):
        pid, _, args = line.strip().partition(" ")
        exe = args.split(" --", 1)[0]  # Windows lists only figcraft.exe already
        if pid.isdigit() and "--control" not in args and (WINDOWS or exe == "figcraft" or exe.endswith("/figcraft")
                                                          or re.search(r"(?i)figcraft[^/]*\.app/Contents/MacOS/", exe)):
            out.append(int(pid))
    return out


def figcraft_state(port):
    """"up" (the port answers), "nocontrol" (FigCraft runs without it), "closed" or "missing" (not installed)."""
    if port_open(port):
        return "up"
    if figcraft_without_control():
        return "nocontrol"
    return "closed" if figcraft_app() else "missing"


def start_figcraft(port, wait=30):
    """Start FigCraft with its control port; True once the port answers."""
    if port_open(port):
        return True
    app = figcraft_app()
    if not app:
        return False
    env = os.environ | {"FIGCRAFT_NO_DESKTOP_INTEGRATION": "1"}  # an AppImage would rewrite the menu entry to itself
    detach(app[0] + ["--control", str(port)], env=env)
    end = time.time() + wait
    while time.time() < end:
        if port_open(port):
            return True
        time.sleep(0.5)
    return False


def figcraft_close_asks():
    """Whether quit_figcraft() closes FigCraft as its close button does, so FigCraft asks about unsaved changes. On a
    Linux desktop other than Hyprland it can only send SIGTERM, which drops them."""
    return MAC or WINDOWS or bool(os.environ.get("HYPRLAND_INSTANCE_SIGNATURE") and shutil.which("hyprctl"))


def _hypr_close(pid):
    """Close a window on Hyprland as its close button would: the Lua dispatcher (Hyprland with a Lua config), else
    the classic one."""
    done = _run(["hyprctl", "dispatch", f'hl.dsp.window.close({{ window = "pid:{pid}" }})'])
    if not (done and done.stdout.strip() == "ok"):
        _run(["hyprctl", "dispatch", "closewindow", f"pid:{pid}"])


def quit_figcraft(wait=None):
    """Close the FigCraft windows started without a control port; True once they're gone. Where it can, as the close
    button would: FigCraft asks about unsaved changes, so it waits two minutes for an answer."""
    pids, asks = figcraft_without_control(), figcraft_close_asks()
    if MAC:
        _run(["osascript", "-e", f'tell application id {_quote(FIGCRAFT_BUNDLE)} to quit'])
    for pid in pids:
        if WINDOWS:
            _run(["taskkill", "/PID", str(pid)])  # without /F: a close message, not a kill
        elif MAC:
            pass
        elif asks:
            _hypr_close(pid)
        else:
            try:
                os.kill(pid, signal.SIGTERM)
            except OSError:
                pass
    end = time.time() + (wait if wait is not None else 120 if asks else 20)
    while time.time() < end:
        if not figcraft_without_control():
            return True
        time.sleep(0.5)
    return False
