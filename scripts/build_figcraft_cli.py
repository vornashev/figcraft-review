"""Build Review's native FigCraft CLI from the same source and fonts as the pinned release."""
import hashlib
import os
import platform
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PATCH = ROOT / "packaging" / "figcraft-prepared-save.patch"
ENGINE_REV = "929ccc1e7596bedc6f93b7b1496ec045648ecfc7"
FONTS_REV = "37827adc41fd165f9a9234ac40f94dbad353aa69"


def native_platform():
    return {"darwin": "macos", "win32": "windows", "linux": "linux"}[sys.platform]


def checkout(work, repo, revision):
    source = work / repo
    subprocess.run(["git", "init", "-q", str(source)], check=True)
    subprocess.run(["git", "fetch", "-q", "--depth", "1", f"https://github.com/storytold/{repo}.git", revision],
                   cwd=source, check=True)
    subprocess.run(["git", "checkout", "-q", "--detach", revision], cwd=source, check=True)
    return source


def native_cli(system):
    patch = PATCH.read_bytes().replace(b"\r\n", b"\n")
    key = hashlib.sha256(ENGINE_REV.encode() + FONTS_REV.encode() + patch).hexdigest()[:16]
    exe = "figcraft-cli.exe" if system == "windows" else "figcraft-cli"
    output = ROOT / "dist" / "native" / system / key / exe
    if output.is_file():
        return output
    if system != native_platform():
        raise SystemExit(f"Build the native CLI on {system} with scripts/build_figcraft_cli.py and copy {output.relative_to(ROOT)} here.")
    if system != "macos" and platform.machine().lower() not in ("x86_64", "amd64"):
        raise SystemExit(f"The {system} bundle requires an x86_64 native CLI.")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        work = Path(folder)
        source = checkout(work, "figcraft", ENGINE_REV)
        fonts = checkout(work, "craft-fonts", FONTS_REV)
        patch_file = work / PATCH.name
        patch_file.write_bytes(patch)
        subprocess.run(["git", "apply", str(patch_file)], cwd=source, check=True)
        target = Path(os.environ.get("CARGO_TARGET_DIR", work / "target")).resolve()
        env = dict(os.environ, CRAFT_FONTS_DIR=str(fonts), CRAFT_FONTS_REQUIRED="1",
                   CARGO_TARGET_DIR=str(target), CARGO_PROFILE_RELEASE_STRIP="symbols")
        cmd = ["cargo", "build", "--locked", "--release", "-p", "figcraft-cli"]
        if system == "macos":
            arches = ["aarch64-apple-darwin", "x86_64-apple-darwin"]
            subprocess.run(["rustup", "target", "add", *arches], cwd=source, check=True)
            for arch in arches:
                subprocess.run([*cmd, "--target", arch], cwd=source, env=env, check=True)
            binary = work / exe
            subprocess.run(["lipo", "-create", *(target / arch / "release" / exe for arch in arches),
                            "-output", binary], check=True)
        else:
            subprocess.run(cmd, cwd=source, env=env, check=True)
            binary = target / "release" / exe
        with tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as tmp:
            staged = Path(tmp.name)
        try:
            shutil.copyfile(binary, staged)
            staged.chmod(0o755)
            os.replace(staged, output)
        finally:
            staged.unlink(missing_ok=True)
    return output


if __name__ == "__main__":
    print(native_cli(native_platform()))
