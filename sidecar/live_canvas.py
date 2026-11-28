"""The released FigCraft web editor, fetched once when a designer opens the canvas."""
import hashlib
import os
import struct
import tempfile
import threading
import urllib.request
import zipfile
import zlib
from pathlib import Path

VERSION = "0.18.1"
BUNDLE = f"figcraft-web-{VERSION}"
DIGEST = "2fbeb93f5022b0a7cc9d8528f1ed7e2b54c94d213ef79e65128aa898c399f02b"
ASSET = "https://api.github.com/repos/storytold/figcraft/releases/assets/737531590?download=1"
_lock = threading.Lock()
_index_cache = {}  # str(path) -> ((mtime_ns, size), {rel_name: (compress_type, data_offset, compress_size, file_size, crc)})
_MIME = {".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm"}


def bundle_path(state):
    shipped = Path(__file__).resolve().parents[1] / "engine" / (BUNDLE + ".zip")
    return shipped if shipped.is_file() else Path(state, BUNDLE + ".zip")


def ensure_bundle(state):
    path = bundle_path(state)
    with _lock:
        if path.is_file():
            return
        path.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(ASSET, headers={"Accept": "application/octet-stream"})
        with urllib.request.urlopen(request, timeout=120) as response:
            data = response.read(32 * 1024 * 1024)
        if hashlib.sha256(data).hexdigest() != DIGEST:
            raise ValueError("FigCraft Web download failed its SHA-256 check")
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
            tmp.write(data)
        try:
            os.replace(tmp.name, path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)


def accepts_gzip(header):
    qualities = {}
    for entry in header.lower().split(","):
        name, _, parameter = entry.strip().partition(";")
        try:
            qualities[name] = float(parameter.strip().removeprefix("q=")) if parameter else 1
        except ValueError:
            qualities[name] = 0
    return qualities.get("gzip", qualities.get("*", 0)) > 0


def _bundle_index(path):
    """Cache ZIP member offsets for the web bundle so each request avoids parsing the central directory."""
    st = path.stat()
    stamp = (st.st_mtime_ns, st.st_size)
    key = str(path)
    hit = _index_cache.get(key)
    if hit and hit[0] == stamp:
        return hit[1]
    prefix = f"{BUNDLE}/"
    members = {}
    with path.open("rb") as source, zipfile.ZipFile(source) as archive:
        for info in archive.infolist():
            if info.is_dir() or not info.filename.startswith(prefix):
                continue
            rel = info.filename[len(prefix):]
            if Path(rel).suffix not in _MIME:
                continue
            source.seek(info.header_offset + 26)
            name_len, extra_len = struct.unpack("<HH", source.read(4))
            data_offset = info.header_offset + 30 + name_len + extra_len
            members[rel] = (info.compress_type, data_offset, info.compress_size, info.file_size, info.CRC)
    _index_cache[key] = (stamp, members)
    return members


def prefetch_urls(state):
    """Immutable JS/WASM URLs to prefetch while the designer is on the /projects dashboard."""
    path = bundle_path(state)
    if not path.is_file():
        return []
    try:
        members = _bundle_index(path)
    except (OSError, zipfile.BadZipFile):
        return []
    return [f"/figcraft-web/{name}" for name in sorted(members) if name.endswith((".js", ".wasm"))]


def etag(state, name):
    """Weak-free strong ETag from the ZIP member's CRC and uncompressed length."""
    name = name or "index.html"
    if Path(name).suffix not in _MIME:
        return None
    try:
        entry = _bundle_index(bundle_path(state)).get(name)
    except (OSError, zipfile.BadZipFile):
        return None
    if not entry:
        return None
    _, _, _, file_size, crc = entry
    return f'"{crc:08x}-{file_size:x}"'


def asset(state, name, allow_gzip=False):
    name = name or "index.html"
    mime = _MIME.get(Path(name).suffix)
    if not mime:
        raise FileNotFoundError(name)
    path = bundle_path(state)
    entry = _bundle_index(path).get(name)
    if not entry:
        raise FileNotFoundError(name)
    compress_type, data_offset, compress_size, file_size, crc = entry
    with path.open("rb") as source:
        source.seek(data_offset)
        raw = source.read(compress_size)
    if compress_type == zipfile.ZIP_DEFLATED:
        if allow_gzip:
            # ZIP and gzip carry identical raw DEFLATE streams. Reuse the release's
            # compressed member, with a gzip header and its existing CRC/length.
            header = bytes.fromhex("1f8b08000000000000ff")
            trailer = struct.pack("<II", crc, file_size & 0xffffffff)
            return header + raw + trailer, mime, "gzip"
        return zlib.decompress(raw, -zlib.MAX_WBITS), mime, None
    return raw, mime, None
