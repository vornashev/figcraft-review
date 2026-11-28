"""Build the Review canvas from pinned FigCraft sources, keeping the release shell and notices."""
import base64
import hashlib
import os
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

from build_figcraft_cli import ENGINE_REV, FONTS_REV, ROOT, checkout

PATCH = ROOT / "packaging" / "figcraft-canvas-motion.patch"
BINDGEN = "0.2.129"
TARGET = "wasm32-unknown-unknown"


def package_web(upstream, generated, output):
    """Give the generated module and every import immutable, content-addressed URLs."""
    files = sorted(path for path in generated.rglob("*") if path.is_file())
    digest = hashlib.sha256()
    for path in files:
        digest.update(path.relative_to(generated).as_posix().encode() + b"\0")
        with path.open("rb") as contents:
            digest.update(hashlib.file_digest(contents, "sha256").digest())
    directory = "review-" + digest.hexdigest()[:16]
    with zipfile.ZipFile(upstream) as src, zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as dst:
        index, = (i for i in src.namelist() if i.endswith("/index.html"))
        prefix = index.removesuffix("index.html")
        html = src.read(index).decode()
        stem, = re.findall(r"from './(figcraft-web-[a-z0-9]+)\.js'", html)
        for member in src.infolist():
            if member.filename == index or member.filename.endswith((".js", ".wasm")):
                continue
            dst.writestr(member, src.read(member))
        html = re.sub(r'<link rel="(?:modulepreload|preload)"[^>]*>', "", html)
        html = html.replace("./" + stem, "./" + directory + "/figcraft-web")
        preloads = []
        for path in files:
            href = "./" + directory + "/" + path.relative_to(generated).as_posix()
            with path.open("rb") as contents:
                integrity = base64.b64encode(hashlib.file_digest(contents, "sha384").digest()).decode()
            rel = 'rel="modulepreload"' if path.suffix == ".js" else 'rel="preload" as="fetch" type="application/wasm"'
            preloads.append(f'<link {rel} href="{href}" crossorigin="anonymous" integrity="sha384-{integrity}">')
        dst.writestr(index, html.replace("</head>", "\n".join(preloads) + "</head>"))
        for path in files:
            dst.write(path, prefix + directory + "/" + path.relative_to(generated).as_posix())


def web_bundle(upstream):
    patch = PATCH.read_bytes().replace(b"\r\n", b"\n")
    recipe = Path(__file__).read_bytes().replace(b"\r\n", b"\n")
    key = hashlib.sha256(ENGINE_REV.encode() + FONTS_REV.encode() + patch + recipe).hexdigest()[:16]
    output = ROOT / "dist" / "web-engine" / key / upstream.name
    if output.is_file():
        return output
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        work = Path(folder)
        source = checkout(work, "figcraft", ENGINE_REV)
        fonts = checkout(work, "craft-fonts", FONTS_REV)
        subprocess.run(["git", "apply", "-"], cwd=source, input=patch, check=True)
        target = Path(os.environ.get("CARGO_TARGET_DIR", work / "target")).resolve()
        env = dict(os.environ, CARGO_TARGET_DIR=str(target), CRAFT_FONTS_DIR=str(fonts), CRAFT_FONTS_REQUIRED="1")
        subprocess.run(["rustup", "target", "add", TARGET], check=True)
        subprocess.run(["cargo", "build", "--locked", "--profile", "web-release", "--target", TARGET, "-p", "figcraft-web"],
                       cwd=source / "apps/figcraft-web", env=env, check=True)
        tool = shutil.which("wasm-bindgen")
        if not tool or subprocess.check_output([tool, "--version"], text=True).strip() != "wasm-bindgen " + BINDGEN:
            tools = work / "tools"
            subprocess.run(["cargo", "install", "--locked", "--root", tools, "--version", BINDGEN, "wasm-bindgen-cli"], check=True)
            tool = tools / "bin" / ("wasm-bindgen.exe" if os.name == "nt" else "wasm-bindgen")
        generated = work / "bindings"
        subprocess.run([tool, "--target", "web", "--remove-name-section", "--no-typescript", "--out-dir", generated,
                        target / TARGET / "web-release/figcraft-web.wasm"], check=True)
        package_web(upstream, generated, work / "built.zip")
        os.replace(work / "built.zip", output)
    return output
