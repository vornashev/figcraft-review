#!/usr/bin/env python3
"""Opens the FigCraft Agent chat beside FigCraft; starts its server when it isn't running.

    launch.py [--server]     --server: only make sure the server runs

The chat page is rebuilt from web/src when a source is newer than the build (and npm is there). A server older than
its code is restarted unless an agent is at work in it. The chat opens as a Chromium-family app window (Chromium,
Chrome, Edge, Brave), else in the default browser; on Hyprland it goes to FigCraft's workspace, since FigCraft 0.11
answers only while its window is visible.
"""

import argparse
import glob
import json
import os
import shutil
import signal
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from contextlib import contextmanager
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "agent"))
import desktop  # noqa: E402

WEB = os.path.join(HERE, "web")
PORT = int(os.environ.get("FIGCRAFT_AGENT_PORT", "7980"))
HOST = "figcraft-agent.localhost"  # Chromium resolves *.localhost itself; the window is named after the host
CLASS = f"chrome-{HOST}__-Default"  # Chromium names --app windows after the host; --class is ignored on Wayland
MAC, WINDOWS = desktop.MAC, desktop.WINDOWS


STATE = desktop.state_dir()
os.makedirs(STATE, exist_ok=True)
LOG = os.path.join(STATE, "server.log")
PIDFILE = os.path.join(STATE, "server.pid")


def log(line):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(f"{datetime.now():%F %T} figcraft-agent: {line}\n")


def newest(*roots, pattern="*"):
    """The latest mtime of the files under roots matching pattern, 0 when none."""
    times = [
        os.path.getmtime(f)
        for r in roots
        for f in glob.glob(os.path.join(r, "**", pattern), recursive=True)
        if os.path.isfile(f)
    ]
    return max(times, default=0)


def build_page():
    page = os.path.join(WEB, "dist", "index.html")
    built = os.path.getmtime(page) if os.path.exists(page) else 0
    files = [os.path.join(WEB, f) for f in ("index.html", "package.json")]
    sources = max([newest(os.path.join(WEB, "src"))] + [os.path.getmtime(f) for f in files if os.path.exists(f)])
    if built and built >= sources:
        return
    npm = shutil.which("npm")
    if not npm:
        if not built:
            print("figcraft-agent: the chat page isn't built and npm isn't installed", file=sys.stderr)
        return
    with open(LOG, "a", encoding="utf-8") as out:
        if not os.path.isdir(os.path.join(WEB, "node_modules")):
            subprocess.run([npm, "--prefix", WEB, "ci"], stdout=out, stderr=out)
        if subprocess.run([npm, "--prefix", WEB, "run", "build"], stdout=out, stderr=out).returncode:
            print(f"figcraft-agent: the chat page didn't build, see {LOG}", file=sys.stderr)


def server_state():
    info = server_info()
    if info is not None and "running" in info:
        return info
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/api/state", timeout=2) as r:
            return json.load(r)
    except (OSError, ValueError):
        return None


def server_info():
    """The answering server: its pid, when it started and which copy of the code it runs (None for one too old)."""
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/api/server", timeout=2) as r:
            return json.load(r)
    except (OSError, ValueError):
        return None


@contextmanager
def launcher_lock(name):
    """Serialize launch decisions across file-tree opens and desktop shortcuts."""
    with open(os.path.join(STATE, name + ".lock"), "a+b") as handle:
        if WINDOWS:
            import msvcrt
            if not handle.tell():
                handle.write(b"0")
                handle.flush()
            handle.seek(0)
            msvcrt.locking(handle.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(handle.fileno(), fcntl.LOCK_EX)
        yield


def kill(pid):
    if WINDOWS:
        subprocess.run(["taskkill", "/T", "/F", "/PID", str(pid)], capture_output=True)
    else:
        try:
            os.kill(pid, signal.SIGTERM)
        except OSError:
            pass


def alive(pid):
    if WINDOWS:
        out = subprocess.run(
            ["tasklist", "/FI", f"PID eq {pid}", "/NH"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        ).stdout
        return str(pid) in out
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def restart_if_stale(state):
    """Stop the answering server when this copy's code changed since it started — the launcher's own (the pidfile
    knows it) or one started without it, as from a terminal — and not while an agent is at work in it."""
    info = server_info() or {}
    pid = info.get("pid") if info.get("here") and os.path.realpath(info["here"]) == os.path.realpath(HERE) else None
    if isinstance(pid, int) and alive(pid):
        started = info.get("started") or 0
    else:  # not this code's, or a server from before it said: the launcher's own, by its pidfile
        pid = server_pid()
        try:
            started = os.path.getmtime(PIDFILE)
        except OSError:
            started = 0
    code = max(
        os.path.getmtime(f)
        for d in (HERE, os.path.join(HERE, "..", "agent"))
        for f in glob.glob(os.path.join(d, "*.py"))
        if not os.path.basename(f).startswith("test_")
    )
    if not pid or code <= started:
        return state
    if info.get("projects"):
        return state  # A tab can reload into its live host, including unsaved edits.
    if state.get("running"):
        print(
            "figcraft-agent: the server's code changed, but an agent is working: it restarts next time", file=sys.stderr
        )
        return state
    kill(pid)
    for _ in range(30):
        if not alive(pid):
            break
        time.sleep(0.1)
    log("restarted the server, its code changed")
    return None


def start_server():
    flags = (
        {"creationflags": subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP}
        if WINDOWS
        else {"start_new_session": True}
    )
    with open(LOG, "a", encoding="utf-8") as out:
        p = subprocess.Popen(
            [sys.executable, os.path.join(HERE, "server.py"), "--port", str(PORT)],
            stdin=subprocess.DEVNULL,
            stdout=out,
            stderr=out,
            **flags,
        )
    with open(PIDFILE, "w", encoding="utf-8") as f:
        f.write(str(p.pid))
    for _ in range(50):
        if server_state() is not None:
            return
        time.sleep(0.1)


def server_pid():
    """The pid of the server this launcher started, while it runs."""
    try:
        with open(PIDFILE, encoding="utf-8") as f:
            pid = int(f.read())
    except (OSError, ValueError):
        return None
    return pid if alive(pid) else None


def stop_server():
    pid = server_pid()
    if pid:
        kill(pid)


def browser():
    """A Chromium-family browser that can open an --app window, or None."""
    names = ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "brave-browser", "microsoft-edge"]
    found = [shutil.which(n) for n in names]
    if MAC:
        found += [
            f"/Applications/{app}.app/Contents/MacOS/{app}"
            for app in ("Google Chrome", "Chromium", "Brave Browser", "Microsoft Edge")
        ]
    if WINDOWS:
        roots = [os.environ.get(v, "") for v in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA")]
        found += [
            os.path.join(r, *rel)
            for r in roots
            for rel in (
                ("Google", "Chrome", "Application", "chrome.exe"),
                ("Microsoft", "Edge", "Application", "msedge.exe"),
                ("BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
            )
        ]
    return next((b for b in found if b and os.path.isfile(b)), None)


def hypr_window(cls, field):
    """A field of the first Hyprland window of a class ("workspace.name"), or None."""
    out = subprocess.run(["hyprctl", "clients", "-j"], capture_output=True, text=True, encoding="utf-8").stdout
    for c in json.loads(out or "[]"):
        if c.get("class") == cls:
            for key in field.split("."):
                c = c.get(key) if isinstance(c, dict) else None
            return c
    return None


def open_window(route):
    exe = browser()
    url = f"http://127.0.0.1:{PORT}{route}"
    if not exe:
        webbrowser.open(url)
        return
    # Keep projects on their existing browser origin. The desktop chat has its own window class on Hyprland.
    app = [exe, "--app=" + (f"http://{HOST}:{PORT}/" if route == "/" else url)]
    if WINDOWS or not shutil.which("hyprctl"):
        desktop.detach(app)
        return
    win = hypr_window(CLASS, "address")
    if not win:
        desktop.detach(app)
        for _ in range(80):
            win = hypr_window(CLASS, "address")
            if win:
                break
            time.sleep(0.1)
        else:
            return
    subprocess.run(["hyprctl", "dispatch", f'hl.dsp.focus({{ window = "address:{win}" }})'], capture_output=True)
    ws = hypr_window("ai.storyteller.figcraft", "workspace.name")
    if ws and hypr_window(CLASS, "workspace.name") != ws:
        subprocess.run(
            ["hyprctl", "dispatch", f'hl.dsp.window.move({{ workspace = "name:{ws}" }})'], capture_output=True
        )


def project_url(path):
    body = json.dumps({"path": os.path.abspath(os.path.expanduser(path))}).encode()
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/api/projects/open", data=body,
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as response:
            return json.load(response)["url"]
    except urllib.error.HTTPError as e:
        raise SystemExit(json.load(e).get("error") or str(e)) from e


def orca_cli():
    if cli := os.environ.get("ORCA_CLI_COMMAND"):
        return cli
    if not sys.platform.startswith("linux"):
        return shutil.which("orca")
    cli = shutil.which("orca-ide")
    if cli:
        # The AppImage puts the Electron binary on the worker's PATH. Its CLI wrapper
        # knows the Node entry point and lives inside the same installation.
        app_dir = os.path.dirname(os.path.realpath(cli))
        wrapper = os.path.join(app_dir, "resources", "bin", "orca-ide")
        if os.path.isfile(wrapper) and os.access(wrapper, os.X_OK):
            return wrapper
    return cli


def open_orca(url, worktree=None):
    cli = orca_cli()
    if not cli:
        raise SystemExit("Orca CLI is required for --orca")
    scope = ["--worktree", worktree or "active"]
    result = subprocess.check_output([cli, "tab", "list", *scope, "--json"], encoding="utf-8")
    existing = next((tab for tab in json.loads(result)["result"]["tabs"] if tab["url"] == url), None)
    action = ["switch", "--page", existing["browserPageId"]] if existing else ["create", "--url", url]
    subprocess.run([cli, "tab", *action, *scope, "--focus"], check=True)


def main(args):
    parser = argparse.ArgumentParser(description="Open a local FigCraft Review project")
    parser.add_argument("file", nargs="?")
    parser.add_argument("--server", action="store_true")
    parser.add_argument("--orca", action="store_true")
    parser.add_argument("--worktree")
    parser.add_argument("--chat", action="store_true", help="Attach to desktop FigCraft")
    options = parser.parse_args(args)
    build_page()
    with launcher_lock("launch"):
        state = server_state()
        if state is not None:
            state = restart_if_stale(state)
        if state is None:
            start_server()
    if options.server:
        return
    if options.chat and not options.orca:
        return open_window("/")
    route = project_url(options.file) if options.file else "/" if options.chat else "/projects"
    url = f"http://127.0.0.1:{PORT}" + route
    if options.orca:
        with launcher_lock("orca-tabs"):
            open_orca(url, options.worktree)
    elif WINDOWS:
        open_window(route)
    else:
        webbrowser.open(url)


if __name__ == "__main__":
    main(sys.argv[1:])
