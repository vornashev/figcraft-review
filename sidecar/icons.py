"""Compact Lucide icon catalog (24x24 SVG paths) for build's {type: "icon"} nodes.

Rebuild sidecar/lucide_icons.json.gz from sidecar/web/node_modules/lucide with:
    python3 sidecar/icons.py --build
"""
import difflib
import gzip
import json
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE / "lucide_icons.json.gz"
_ICONS = None

_CMD_RE = re.compile(r"[MmZzLlHhVvCcSsQqTtAa]")
_NUM_RE = re.compile(r"[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?")
_ARC_FLAG_RE = re.compile(r"[01]")
_ARITY = {
    "M": 2, "m": 2, "L": 2, "l": 2, "T": 2, "t": 2,
    "H": 1, "h": 1, "V": 1, "v": 1,
    "C": 6, "c": 6, "S": 4, "s": 4, "Q": 4, "q": 4,
    "A": 7, "a": 7, "Z": 0, "z": 0,
}


def _fmt(n):
    s = f"{float(n):.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("", "-0") else s


def _skip_sep(s, i):
    n = len(s)
    while i < n and s[i] in " \t\r\n,":
        i += 1
    return i


def _parse_path(d):
    """Tokenize an SVG path string into [(cmd, [args...]), ...], expanding repeated commands and compact arc flags."""
    out = []
    i, n = 0, len(d)
    cmd = None
    while True:
        i = _skip_sep(d, i)
        if i >= n:
            break
        if _CMD_RE.match(d[i]):
            cmd = d[i]
            i += 1
            if cmd in ("Z", "z"):
                out.append((cmd, []))
                continue
        elif cmd is None:
            break
        elif cmd == "M":
            cmd = "L"
        elif cmd == "m":
            cmd = "l"
        arity = _ARITY[cmd]
        args = []
        if cmd in ("A", "a"):
            for k in range(7):
                i = _skip_sep(d, i)
                m = (_ARC_FLAG_RE if k in (3, 4) else _NUM_RE).match(d, i)
                if not m:
                    break
                args.append(float(m.group(0)))
                i = m.end()
        else:
            for _ in range(arity):
                i = _skip_sep(d, i)
                m = _NUM_RE.match(d, i)
                if not m:
                    break
                args.append(float(m.group(0)))
                i = m.end()
        if len(args) != arity:
            break
        out.append((cmd, args))
    return out


def _normalize_leading_move(d):
    """Ensure a standalone SVG subpath starts with absolute M so concatenating multiple shapes stays exact."""
    cmds = _parse_path(d)
    if not cmds:
        return ""
    out = []
    for idx, (cmd, args) in enumerate(cmds):
        if idx == 0 and cmd == "m":
            cmd = "M"
        if not args:
            out.append(cmd)
        elif cmd in ("A", "a"):
            vals = [_fmt(args[0]), _fmt(args[1]), _fmt(args[2]), str(int(args[3])), str(int(args[4])), _fmt(args[5]), _fmt(args[6])]
            out.append(cmd + " ".join(vals))
        else:
            out.append(cmd + " ".join(_fmt(v) for v in args))
    return " ".join(out)


def scale_path(d, size, viewbox=24.0):
    """Scale an SVG path from viewbox (default 24) to target size, preserving arc rotation and flags."""
    k = float(size) / float(viewbox)
    if abs(k - 1.0) < 1e-6:
        return d
    out = []
    for cmd, args in _parse_path(d):
        if not args:
            out.append(cmd)
        elif cmd in ("A", "a"):
            vals = [
                _fmt(args[0] * k), _fmt(args[1] * k), _fmt(args[2]),
                str(int(args[3])), str(int(args[4])),
                _fmt(args[5] * k), _fmt(args[6] * k),
            ]
            out.append(cmd + " ".join(vals))
        else:
            out.append(cmd + " ".join(_fmt(v * k) for v in args))
    return " ".join(out)


def normalize_name(name):
    """Accept kebab-case, snake_case or PascalCase/camelCase Lucide icon names."""
    s = str(name or "").strip()
    if s.lower().startswith("lucide:"):
        s = s.split(":", 1)[1].strip()
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1-\2", s)
    s = re.sub(r"([a-zA-Z])([0-9])", r"\1-\2", s)
    s = re.sub(r"[_\s]+", "-", s).lower().strip("-")
    return s


def catalog():
    global _ICONS
    if _ICONS is None:
        if DATA.is_file():
            with gzip.open(DATA, "rt", encoding="utf-8") as f:
                _ICONS = json.load(f)
        else:
            _ICONS = {}
    return _ICONS


def lookup(name):
    """Return (canonical_name, path_24) for a Lucide icon, or raise ValueError with close matches."""
    cat = catalog()
    raw = str(name or "").strip()
    if raw in cat:
        return raw, cat[raw]
    norm = normalize_name(raw)
    if norm in cat:
        return norm, cat[norm]
    compact = norm.replace("-", "")
    for k, v in cat.items():
        if k.replace("-", "") == compact:
            return k, v
    hints = difflib.get_close_matches(norm, cat.keys(), n=5, cutoff=0.55)
    hint = f" (did you mean: {', '.join(hints)})" if hints else ""
    raise ValueError(f"unknown lucide icon '{raw}'{hint}")


def _shape_to_d(tag, attrs):
    if tag == "path":
        return _normalize_leading_move(attrs.get("d", ""))
    if tag == "line":
        return f"M{_fmt(attrs['x1'])} {_fmt(attrs['y1'])}L{_fmt(attrs['x2'])} {_fmt(attrs['y2'])}"
    if tag in ("polyline", "polygon"):
        pts = _NUM_RE.findall(attrs.get("points", ""))
        if len(pts) < 4:
            return ""
        segs = [f"M{_fmt(pts[0])} {_fmt(pts[1])}"] + [
            f"L{_fmt(pts[i])} {_fmt(pts[i + 1])}" for i in range(2, len(pts) - 1, 2)
        ]
        if tag == "polygon":
            segs.append("Z")
        return " ".join(segs)
    if tag == "circle":
        cx, cy, r = float(attrs["cx"]), float(attrs["cy"]), float(attrs["r"])
        return f"M{_fmt(cx - r)} {_fmt(cy)}a{_fmt(r)} {_fmt(r)} 0 1 0 {_fmt(2 * r)} 0a{_fmt(r)} {_fmt(r)} 0 1 0 {_fmt(-2 * r)} 0Z"
    if tag == "ellipse":
        cx, cy, rx, ry = float(attrs["cx"]), float(attrs["cy"]), float(attrs["rx"]), float(attrs["ry"])
        return f"M{_fmt(cx - rx)} {_fmt(cy)}a{_fmt(rx)} {_fmt(ry)} 0 1 0 {_fmt(2 * rx)} 0a{_fmt(rx)} {_fmt(ry)} 0 1 0 {_fmt(-2 * rx)} 0Z"
    if tag == "rect":
        x, y = float(attrs.get("x", 0)), float(attrs.get("y", 0))
        w, h = float(attrs["width"]), float(attrs["height"])
        rx = float(attrs.get("rx", attrs.get("ry", 0)) or 0)
        ry = float(attrs.get("ry", rx) or 0)
        rx, ry = min(rx, w / 2), min(ry, h / 2)
        if rx <= 0 or ry <= 0:
            return f"M{_fmt(x)} {_fmt(y)}h{_fmt(w)}v{_fmt(h)}h{_fmt(-w)}Z"
        return (
            f"M{_fmt(x + rx)} {_fmt(y)}h{_fmt(w - 2 * rx)}a{_fmt(rx)} {_fmt(ry)} 0 0 1 {_fmt(rx)} {_fmt(ry)}"
            f"v{_fmt(h - 2 * ry)}a{_fmt(rx)} {_fmt(ry)} 0 0 1 {_fmt(-rx)} {_fmt(ry)}"
            f"h{_fmt(-(w - 2 * rx))}a{_fmt(rx)} {_fmt(ry)} 0 0 1 {_fmt(-rx)} {_fmt(-ry)}"
            f"v{_fmt(-(h - 2 * ry))}a{_fmt(rx)} {_fmt(ry)} 0 0 1 {_fmt(rx)} {_fmt(-ry)}Z"
        )
    raise ValueError(f"unsupported Lucide SVG tag: {tag}")


def build_catalog(icons_dir=None, dest=DATA):
    src_dir = Path(icons_dir) if icons_dir else HERE / "web" / "node_modules" / "lucide" / "dist" / "esm" / "icons"
    out = {}
    for f in sorted(src_dir.glob("*.mjs")):
        src = f.read_text(encoding="utf-8")
        m = re.search(r"const\s+\w+\s*=\s*(\[[\s\S]*?\]);", src)
        if not m:
            continue
        js_arr = re.sub(r"(\b\w+)\s*:", r'"\1":', m.group(1))
        items = json.loads(js_arr)
        ds = [_shape_to_d(tag, attrs) for tag, attrs in items]
        combined = " ".join(d for d in ds if d)
        if combined:
            out[f.stem] = combined
    # Lucide keeps renamed icons as named exports pointing at their new modules.
    exports = (src_dir.parent / "iconsAndAliases.mjs").read_text(encoding="utf-8")
    for names, target in re.findall(r"export \{ ([^}]+) \} from '\./icons/([^']+)\.mjs';", exports):
        for alias in re.findall(r"default as (\w+)", names):
            out.setdefault(normalize_name(alias), out[target])
    raw = json.dumps(out, separators=(",", ":")).encode("utf-8")
    Path(dest).write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    return len(out), os.path.getsize(dest)


if __name__ == "__main__":
    if "--build" in sys.argv:
        count, nbytes = build_catalog()
        print(f"Built {DATA.name}: {count} Lucide icons ({nbytes:,} bytes gzipped)")
