"""Stage the native Review CLI and the Review build of the FigCraft 0.18.1 browser engine for offline use."""
import hashlib
import os
import platform
import shutil
import sys
import tarfile
import tempfile
import urllib.request
import zipfile
from pathlib import Path

import build_figcraft_web
from build_figcraft_cli import PATCH, native_cli

ROOT = Path(__file__).resolve().parents[1]
VERSION = "0.18.1"
WEB = f"figcraft-web-{VERSION}.zip"
ASSETS = {
    "web": (737531590, WEB, "2fbeb93f5022b0a7cc9d8528f1ed7e2b54c94d213ef79e65128aa898c399f02b"),
    "linux": (737531213, f"figcraft-{VERSION}-linux-x86_64.tar.gz", "8276d2ac55c6f77f7af3a411a9b00415d3feb0b59607a54523311340e653fc19"),
    "windows": (737531372, f"figcraft-{VERSION}-windows-x64-portable.zip", "158563f240eea42b939c328569dcf0d1b55545d89cbf035bfd5d354f351b0762"),
    "macos": (737531520, f"figcraft-cli-{VERSION}-macos-universal.zip", "87efbca334e0925fce328ede159faef2df781b2a167d573888044127bfd4b0de"),
}


def archive(target):
    asset, name, digest = ASSETS[target]
    cache = ROOT / "dist" / "cache"
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / name
    if path.exists():
        with path.open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() == digest:
                return path
    url = f"https://api.github.com/repos/storytold/figcraft/releases/assets/{asset}?download=1"
    request = urllib.request.Request(url, headers={"Accept": "application/octet-stream"})
    with tempfile.NamedTemporaryFile(dir=cache, delete=False) as tmp:
        partial = Path(tmp.name)
    try:
        with partial.open("wb") as out, urllib.request.urlopen(request, timeout=120) as source:
            shutil.copyfileobj(source, out)
        with partial.open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != digest:
                raise ValueError(f"Unexpected checksum for {name}")
        os.replace(partial, path)
    finally:
        partial.unlink(missing_ok=True)
    return path


def stage(system, into):
    into.mkdir(exist_ok=True, parents=True)
    cli = native_cli(system)
    web = build_figcraft_web.web_bundle(archive("web"))
    exe = cli.name

    def install(name, source, mode=0o644):
        with tempfile.NamedTemporaryFile(dir=into, delete=False) as tmp:
            staged = Path(tmp.name)
        try:
            with source() as src, staged.open("wb") as dst:
                shutil.copyfileobj(src, dst)
            staged.chmod(mode)
            os.replace(staged, into / name)
        finally:
            staged.unlink(missing_ok=True)

    if not (into / WEB).is_file() or not (into / WEB).samefile(web):
        install(WEB, lambda: web.open("rb"))
    install(exe, lambda: cli.open("rb"), 0o755)
    install(PATCH.name, lambda: PATCH.open("rb"))

    def copy_license(name, source):
        name = Path(name).name
        if name.startswith(("LICENSE", "OFL", "NOTICE", "ATTRIBUTION", "COPYING", "copyright")):
            install(name, source)

    install(build_figcraft_web.PATCH.name, lambda: build_figcraft_web.PATCH.open("rb"))

    package = archive(system)
    if tarfile.is_tarfile(package):
        with tarfile.open(package) as tar:
            for member in tar:
                if member.isfile():
                    copy_license(member.name, lambda: tar.extractfile(member))
    else:
        with zipfile.ZipFile(package) as z:
            for member in z.infolist():
                if not member.is_dir():
                    copy_license(member.filename, lambda: z.open(member))


if __name__ == "__main__":
    target = {"darwin": "macos", "win32": "windows", "linux": "linux"}[sys.platform]
    if target == "linux" and platform.machine() not in ("x86_64", "AMD64"):
        sys.exit("The bundled Linux CLI is x86_64. Set FIGCRAFT_CLI to a compatible FigCraft 0.18.1 CLI.")
    stage(target, ROOT / "engine")
