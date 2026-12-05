"""Stage the native Review CLI and the Review build of the FigCraft 0.19.0 browser engine for offline use."""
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
VERSION = "0.19.0"
WEB = f"figcraft-web-{VERSION}.zip"
ASSETS = {
    "web": (810975475, WEB, "db0ac66af79f44a65d6f797d9687b82f0318f1d8d0e82f0ed6902d4874658302"),
    "linux": (810974991, f"figcraft-{VERSION}-linux-x86_64.tar.gz", "fd640e7b3af81a5a8661c808f353ce4f0902d2e05af111f61af9e8d603433b60"),
    "windows": (810975234, f"figcraft-{VERSION}-windows-x64-portable.zip", "d7139c1cd72fc07aa48e703a0916ed89ec6df1a276e15ea034fcb45372e32e6c"),
    "macos": (810975390, f"figcraft-cli-{VERSION}-macos-universal.zip", "435a282994cbcdb35d6dfbf9d52e303fce7b3ab47ed21b8759723704d1a546e7"),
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
        sys.exit("The bundled Linux CLI is x86_64. Set FIGCRAFT_CLI to a compatible FigCraft 0.19.0 CLI.")
    stage(target, ROOT / "engine")
