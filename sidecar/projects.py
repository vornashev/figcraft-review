"""Local project picker and the document comparison used before saving a live session."""
import base64
from collections import OrderedDict
import io
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

import desktop
from fc import _cli
from texts import tr

_DEFAULT_FOLDER_CACHE = {}  # (HOME, XDG_CONFIG_HOME, XDG_DOCUMENTS_DIR) -> path
_THUMB_CACHE = OrderedDict()  # (path, mtime_ns, size) -> bytes | None
_THUMB_MAX = 32


def pick_file():
    if desktop.MAC:
        cmd = ["osascript", "-e", 'POSIX path of (choose file with prompt "Open FigCraft project")']
    elif desktop.WINDOWS:
        cmd = ["powershell", "-NoProfile", "-STA", "-Command", "Add-Type -AssemblyName System.Windows.Forms;"
               "$f=New-Object Windows.Forms.OpenFileDialog;$f.Filter='FigCraft|*.figcraft';"
               "if ($f.ShowDialog() -eq 'OK') { [Console]::OutputEncoding=[Text.Encoding]::UTF8; $f.FileName }"]
    elif shutil.which("zenity"):
        cmd = ["zenity", "--file-selection", "--file-filter=FigCraft | *.figcraft"]
    elif shutil.which("kdialog"):
        cmd = ["kdialog", "--getopenfilename", ".", "*.figcraft"]
    else:
        raise ValueError("Enter the path to your .figcraft file")
    result = desktop._run(cmd)
    return result.stdout.strip() if result and result.returncode == 0 else ""


def content(data):
    """Compare design data across peers. The allocator and current page belong to the peer."""
    payload = base64.b64decode(data, validate=True) if isinstance(data, str) else data
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        doc = json.loads(archive.read("document.json"))
        assets = {item.filename: (item.file_size, item.CRC) for item in archive.infolist()
                  if item.filename not in ("document.json", "thumbnail.png") and not item.is_dir()}
    for key in ("current_page", "next_id"):
        doc.pop(key, None)
    return doc, assets


def default_folder():
    key = (os.environ.get("HOME"), os.environ.get("XDG_CONFIG_HOME"), os.environ.get("XDG_DOCUMENTS_DIR"))
    cached = _DEFAULT_FOLDER_CACHE.get(key)
    if cached is not None:
        return cached
    documents = Path.home() / "Documents"
    if not desktop.MAC and not desktop.WINDOWS and shutil.which("xdg-user-dir"):
        result = desktop._run(["xdg-user-dir", "DOCUMENTS"])
        if result and not result.returncode and os.path.isabs(result.stdout.strip()):
            documents = Path(result.stdout.strip())
    out = str(documents / "FigCraft Review")
    _DEFAULT_FOLDER_CACHE[key] = out
    return out


def create_blank(folder, brief):
    """Let FigCraft serialize a new document. Only publish it under an unused filename."""
    title = re.sub(r'[^\w -]+', " ", brief, flags=re.UNICODE)
    title = " ".join(title.split())[:64].rstrip() or "FigCraft"
    if title.upper() in {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(10)), *(f"LPT{i}" for i in range(10))}:
        title = "_" + title
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        script = Path(temp) / "blank.json"
        blank = Path(temp) / "blank.figcraft"
        script.write_text("[]", encoding="utf-8")
        try:
            result = subprocess.run([*_cli(), "run", str(script), "--out", str(blank)],
                                    capture_output=True, timeout=30, **desktop.NO_WINDOW)
        except (SystemExit, subprocess.TimeoutExpired) as error:
            raise ValueError(str(error)) from error
        if result.returncode:
            raise ValueError(result.stderr.decode(errors="replace")[-300:])
        data = blank.read_bytes()
        number = 1
        while True:
            name = title if number == 1 else f"{title} ({number})"
            path = folder / (name + ".figcraft")
            try:
                stream = path.open("xb")
            except FileExistsError:
                number += 1
                continue
            try:
                with stream:
                    stream.write(data)
            except OSError:
                path.unlink(missing_ok=True)
                raise
            return str(path.resolve())


def recent_entries(raw):
    """Upgrade the original list of paths on the next open, keeping its order."""
    return [{"path": item, "opened": None} if isinstance(item, str) else item for item in raw]


def card(entry, key):
    path = entry["path"]
    version = None
    try:
        stat = os.stat(path)
        if os.path.isfile(path):
            version = f"{stat.st_mtime_ns}-{stat.st_size}"
    except OSError:
        pass
    return {**entry, "key": key, "name": os.path.basename(path), "available": version is not None,
            "preview": f"/api/projects/thumbnail/{key}?v={version}" if version else None}


def thumbnail_etag(path):
    """Cheap ETag from the .figcraft file's mtime+size so 304 skips opening the ZIP."""
    try:
        st = os.stat(path)
    except OSError:
        return None
    return f'"{st.st_mtime_ns:x}-{st.st_size:x}"'


def thumbnail_info(path):
    """(png_bytes | None, etag | None) with a small in-memory LRU keyed by (path, mtime_ns, size)."""
    try:
        st = os.stat(path)
    except OSError:
        return None, None
    key = (path, st.st_mtime_ns, st.st_size)
    etag = f'"{st.st_mtime_ns:x}-{st.st_size:x}"'
    if key in _THUMB_CACHE:
        _THUMB_CACHE.move_to_end(key)
        return _THUMB_CACHE[key], etag
    data = None
    try:
        with zipfile.ZipFile(path) as archive:
            info = archive.getinfo("thumbnail.png")
            if info.file_size <= 16 * 1024 * 1024:
                data = archive.read(info)
    except (KeyError, OSError, RuntimeError, zipfile.BadZipFile):
        data = None
    _THUMB_CACHE[key] = data
    if len(_THUMB_CACHE) > _THUMB_MAX:
        _THUMB_CACHE.popitem(last=False)
    return data, etag


def thumbnail(path):
    return thumbnail_info(path)[0]


def folder_path(value):
    path = os.path.expanduser((value or "").strip())
    if not os.path.isabs(path) or (os.path.exists(path) and not os.path.isdir(path)):
        raise ValueError(tr("Укажите полный путь к папке проектов"))
    return os.path.realpath(path)


_RESERVED = {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(10)), *(f"LPT{i}" for i in range(10))}


def safe_filename(name):
    """Validate and normalize a project rename into a clean `<stem>.figcraft` filename."""
    raw = str(name or "").strip()
    if raw.lower().endswith(".figcraft"):
        raw = raw[:-9].strip()
    if not raw or "/" in raw or "\\" in raw or raw in (".", "..") or any(ord(c) < 32 for c in raw):
        raise ValueError(tr("Укажите корректное имя проекта"))
    stem = re.sub(r'[<>:"|?*]+', " ", raw)
    stem = " ".join(stem.split())[:120].rstrip(". ")
    if not stem or stem.upper() in _RESERVED:
        raise ValueError(tr("Укажите корректное имя проекта"))
    return stem + ".figcraft"


def duplicate_file(src_path, data=None):
    """Create a unique sibling copy `<stem> (копия).figcraft` next to `src_path`."""
    src = Path(src_path)
    stem = src.stem
    payload = data if data is not None else src.read_bytes()
    number = 1
    while True:
        suffix = tr("копия") if number == 1 else f"{tr('копия')} {number}"
        dest = src.parent / f"{stem} ({suffix}).figcraft"
        try:
            stream = dest.open("xb")
        except FileExistsError:
            number += 1
            continue
        try:
            with stream:
                stream.write(payload)
        except OSError:
            dest.unlink(missing_ok=True)
            raise
        return str(dest.resolve())
