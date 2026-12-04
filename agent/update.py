"""Updates from GitHub Releases: a newer version, this OS's installer for it, checked against the release's SHA256SUMS.

Managed Linux bundles use a stable current symlink. Windows and macOS installers carry their own Python.
"""
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request
from contextlib import contextmanager
from pathlib import Path

import desktop
import i18n

REPO = "vornashev/figcraft-review"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the app: agent/, sidecar/, skills/, plugin/
# Python resolves the script directory on sys.path. Keep the stable path used to launch a managed Linux server or tray.
if sys.platform == "linux":
    entry_root = Path(os.path.abspath(sys.argv[0])).parent.parent
    if entry_root.name == "current" and entry_root.resolve() == Path(ROOT).resolve():
        ROOT = str(entry_root)
RUNTIME = os.path.join(os.path.dirname(ROOT), "python")  # the installed app's own Python, beside ROOT
CACHE = os.path.join(desktop.state_dir(), "update.json")
DAY = 24 * 3600
SEMVER = re.compile(r"^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.]+))?$")


def current():
    """This copy's version, from the plugin's manifest."""
    for path in (os.path.join(ROOT, "plugin", "figcraft-plugin.json"), os.path.join(ROOT, "figcraft-plugin.json")):
        try:
            with open(path, encoding="utf-8") as f:
                return json.load(f)["version"]
        except (OSError, ValueError, KeyError):
            continue
    return "0.0.0"


def key(version):
    """A sort key: SemVer order, a prerelease below its release (0.5.0-rc.2 < 0.5.0-rc.10 < 0.5.0); None if not SemVer."""
    m = SEMVER.match(version or "")
    if not m:
        return None
    pre = m[4]
    tail = (1,) if pre is None else (0, *((0, int(p), "") if p.isdigit() else (1, 0, p) for p in pre.split(".")))
    return (int(m[1]), int(m[2]), int(m[3]), tail)


def linux_install():
    """Only the stable bundle path created by install.sh may switch releases."""
    root = Path(ROOT)
    return (sys.platform == "linux" and root.name == "current" and root.parent.name == "figcraft-review"
            and root.is_symlink() and (root / "plugin/figcraft-plugin.json").is_file()
            and not (root / ".git").exists() and os.access(root.parent, os.W_OK | os.X_OK))


def installed():
    """Whether this is the installed app, which can replace itself."""
    if sys.platform == "linux":
        return linux_install()
    return os.path.realpath(sys.executable).startswith(os.path.realpath(RUNTIME) + os.sep)


def asset_name(version):
    """This OS's installer in a release, or None for an unsupported platform."""
    if desktop.WINDOWS:
        return f"FigCraftReview-Setup-v{version}.exe"
    if desktop.MAC:
        return f"FigCraftReview-v{version}-macos-{'arm64' if platform.machine() == 'arm64' else 'x64'}.dmg"
    if sys.platform == "linux" and platform.machine().lower() in ("x86_64", "amd64"):
        return f"figcraft-review-v{version}-linux.tar.gz"
    return None


def newest(releases, have):
    """The newest release above `have`, as {version, url, notes, assets}; prereleases only while `have` is one."""
    mine, best = key(have), None
    for r in releases:
        k = key(r.get("tag_name"))
        if r.get("draft") or k is None or k <= mine or (r.get("prerelease") and "-" not in have):
            continue
        if best is None or k > best[0]:
            best = (k, r)
    if not best:
        return None
    r = best[1]
    return {"version": r["tag_name"].lstrip("v"), "url": r.get("html_url"), "notes": (r.get("body") or "")[:2000],
            "assets": {a["name"]: a["browser_download_url"] for a in r.get("assets", [])}}


def _get(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": "figcraft-review", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def check(force=False):
    """The available update or None; asks GitHub at most once a day unless forced. Network errors give None."""
    try:
        with open(CACHE, encoding="utf-8") as f:
            cached = json.load(f)
    except (OSError, ValueError):
        cached = {}
    have = current()
    if not force and cached.get("have") == have and time.time() - cached.get("at", 0) < DAY:
        return cached.get("update")
    try:
        found = newest(json.loads(_get(f"https://api.github.com/repos/{REPO}/releases?per_page=30")), have)
    except (OSError, ValueError):
        return cached.get("update") if cached.get("have") == have else None
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    with open(CACHE, "w", encoding="utf-8") as f:
        json.dump({"at": time.time(), "have": have, "update": found}, f)
    return found


def summary(found):
    """What the chat and the tray show: {version, url, auto} (auto: one click installs it)."""
    if not found:
        return None
    assets = found["assets"]
    auto = installed() and "SHA256SUMS" in assets and asset_name(found["version"]) in assets
    return {"version": found["version"], "url": found["url"], "auto": auto}


def download(found, into=None):
    """This OS's installer from the release, checked against its SHA256SUMS; the file's path. ValueError if it can't."""
    name = asset_name(found["version"])
    if not name or name not in found["assets"] or "SHA256SUMS" not in found["assets"]:
        raise ValueError(i18n.t("update.no_installer"))
    sums = dict(reversed(line.split(None, 1)) for line in _get(found["assets"]["SHA256SUMS"]).decode().splitlines() if line.strip())
    expected = sums.get(name) or sums.get("*" + name)
    if not expected:
        raise ValueError(i18n.t("update.no_sum", name=name))
    data = _get(found["assets"][name], timeout=600)
    if hashlib.sha256(data).hexdigest() != expected.strip():
        raise ValueError(i18n.t("update.bad_sum", name=name))
    path = os.path.join(into or tempfile.mkdtemp(prefix="figcraft-review-update-"), name)
    with open(path, "wb") as f:
        f.write(data)
    return path


def unpack_linux(installer, stage):
    """Extract only the regular files and directories produced by the Linux packager."""
    with tarfile.open(installer, "r:gz") as archive:
        for member in archive:
            rel = Path(member.name)
            if (rel.parts[:1] != ("figcraft-review",) or ".." in rel.parts
                    or not (member.isdir() or member.isfile())):
                raise ValueError(i18n.t("update.invalid_bundle"))
            dest = stage / rel
            if member.isdir():
                dest.mkdir(parents=True, exist_ok=True)
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                with archive.extractfile(member) as src, dest.open("xb") as out:
                    shutil.copyfileobj(src, out)
                dest.chmod(0o755 if member.mode & 0o111 else 0o644)


@contextmanager
def linux_release(found):
    """Prepare a verified bundle alongside current. Discard it unless the caller commits the switch."""
    import fcntl

    current_link = Path(ROOT)
    version = found["version"]
    if not linux_install() or not key(version):
        raise ValueError(i18n.t("update.no_installer"))
    manager = current_link.parent
    with (manager / "update.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError(i18n.t("update.busy")) from None
        original = current_link.resolve()
        have = key(current())
        if have is None or key(version) <= have:
            raise ValueError(i18n.t("update.no_installer"))
        stage = Path(tempfile.mkdtemp(prefix=f"v{version}-", dir=manager))
        bundle = stage / "figcraft-review"
        committed = False
        try:
            installer = Path(download(found, stage))
            unpack_linux(installer, stage)
            installer.unlink()
            manifest = json.loads((bundle / "plugin/figcraft-plugin.json").read_text(encoding="utf-8"))
            required = ("sidecar/server.py", "sidecar/launch.py", "sidecar/web/dist/index.html", "plugin/figcraft_review.wasm")
            executables = ("agent/review.py", "sidecar/figcraft-agent", "engine/figcraft-cli")
            if (not isinstance(manifest, dict) or manifest.get("version") != version
                    or manifest.get("id") != "vornashev.figcraft-review"
                    or not all((bundle / name).is_file() for name in (*required, *executables))
                    or not all(os.access(bundle / name, os.X_OK) for name in executables)):
                raise ValueError(i18n.t("update.invalid_bundle"))

            # Load the new server and its dependencies before committing to this Python and bundle.
            probe = subprocess.run([sys.executable, "-c", "import server, launch"], cwd=bundle / "sidecar",
                                   capture_output=True)
            if probe.returncode:
                raise ValueError(i18n.t("update.invalid_bundle"))

            def activate():
                nonlocal committed
                if current_link.resolve() != original:
                    raise ValueError(i18n.t("update.busy"))
                link = stage / "current"
                link.symlink_to(bundle)
                os.replace(link, current_link)
                committed = True

            try:
                yield activate
            except BaseException:
                # A failed exec leaves the old server alive. Point its launchers back at that release.
                if committed and current_link.resolve() == bundle:
                    link = stage / "current"
                    link.symlink_to(original)
                    os.replace(link, current_link)
                    committed = False
                raise
        except (tarfile.TarError, EOFError) as e:
            raise ValueError(i18n.t("update.invalid_bundle")) from e
        finally:
            if not committed:
                shutil.rmtree(stage)


MAC_SWAP = r"""dmg="$1"; bundle="$2"; shift 2
for pid in "$@"; do while kill -0 "$pid" 2>/dev/null; do sleep 0.3; done; done
mnt=$(mktemp -d) && hdiutil attach -nobrowse -readonly -mountpoint "$mnt" "$dmg" >/dev/null || exit 1
new=$(ls -d "$mnt"/*.app | head -n 1)
rm -rf "$bundle.new" && ditto "$new" "$bundle.new" && rm -rf "$bundle.old" && mv "$bundle" "$bundle.old" \
  && mv "$bundle.new" "$bundle" && rm -rf "$bundle.old"
hdiutil detach "$mnt" >/dev/null
rm -f "$dmg"
open "$bundle"
"""


def apply(installer, pids):
    """Install once `pids` (this app and its server) have exited, then start the app again."""
    pids = [str(p) for p in pids]
    if desktop.WINDOWS:  # Inno Setup: /SILENT shows only its progress
        wait = "; ".join(f"Wait-Process -Id {p} -ErrorAction SilentlyContinue" for p in pids)
        app = os.path.join(ROOT, "sidecar", "app.py")
        desktop.detach(["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command",
                        f"{wait}; Start-Process -Wait -FilePath {desktop._ps(installer)} -ArgumentList '/SILENT','/SUPPRESSMSGBOXES','/NORESTART'; "
                        f"Start-Process -FilePath {desktop._ps(desktop.windowless_python())} -ArgumentList {desktop._ps(chr(34) + app + chr(34))}"])
    elif desktop.MAC:
        bundle = os.path.dirname(os.path.dirname(os.path.dirname(ROOT)))  # X.app/Contents/Resources/app
        desktop.detach(["/bin/sh", "-c", MAC_SWAP, "update", installer, bundle, *pids])
    else:
        raise ValueError(i18n.t("update.linux"))
