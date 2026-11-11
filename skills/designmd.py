#!/usr/bin/env python3
"""Import the brand design specs of UX-UI Agent Skills (github.com/plugin87/ux-ui-agent-skills, MIT) as FigCraft
style skills: each design-systems/library/<slug>/DESIGN.md becomes ~/.config/figcraft-agent/skills/uxui-<slug>.

    python3 skills/designmd.py [--all] [--cache DIR] [--out DIR]

The library is ~27 MB, so the repository carries only this importer. The revision is pinned and every file is
checked against the sha256 in the upstream library.json. Without --all the Thai brands (a quarter of the library)
are left out. Specs without a token header (the generic themes TypeUI already ships) are skipped. The DESIGN.md is
kept unmodified in references/; SKILL.md is a short FigCraft adapter with the palette and face as the preview.
Run it again to refresh: the uxui-* folders it wrote are replaced, the rest of --out is left alone.
"""
import argparse
import concurrent.futures
import hashlib
import json
import re
import shutil
import time
import urllib.request
from pathlib import Path

REPO = "plugin87/ux-ui-agent-skills"
REF = "def84a70fadc3490d80901295a4f1951fdb2cc69"  # v3.0.0+3
RAW = f"https://raw.githubusercontent.com/{REPO}/{REF}/"
PREFIX = "uxui-"
SKIP = {"Thai Brands"}
PREVIEW_KEYS = ("canvas", "background", "surface", "surface-card", "ink", "text", "primary", "accent", "secondary")

ADAPT = """\
# {name} — a brand spec from UX-UI Agent Skills

The designer chose this brand's look for the chat. [DESIGN.md](references/DESIGN.md) is its spec, measured from the
shipped site: a token header (colours, type roles, radii, spacing, components) and notes on components, do's and
don'ts, responsive behaviour and voice. Read it before designing. It was written for the web in CSS; in FigCraft:

- **Tokens become the file's variables.** Look at the file's variables first (`variable.export`). With no colour
  collection for this brand, make one named «{name}»: the `colors` keys as colour variables (`canvas`, `ink`,
  `primary`…), `rounded` and `spacing` as numbers; bind fills, strokes, radii and gaps to them (`variable.bind`),
  never paste hex. A file that already has its own colour system keeps it: restyle it onto this one only when asked.
- **Type roles become text styles** (display, heading, body, button…) with their size, weight, line height and
  letter spacing. Brand faces are often proprietary: check each family with `text.fonts {{family}}`; a missing one,
  say so in one line and take the first installed family of its CSS stack or the nearest of the same class. Never
  swap silently.
- **CSS in FigCraft terms.** box-shadow → drop or inner shadow effects; border → an inside stroke; border-radius →
  cornerRadius; padding and gap → auto layout; `{{colors.x}}` references → the variable. Hover, pressed, focus and
  disabled are component variants, not transitions.
- **Gaps stay gaps.** Where the spec says a value or a mobile form was not measured, decide it from the rest of the
  system and say so; don't present a guess as the brand's.
- **The look, not the brand.** Never draw the brand's logo, wordmark or mascot, and keep its signature colour where
  the spec reserves it. Unless the designer works on this brand itself, the content and name are the designer's.

Source: https://github.com/{repo}/blob/{ref}/design-systems/library/{slug}/DESIGN.md
"""


def download(url):
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "FigCraft-designmd-import"})
            with urllib.request.urlopen(req, timeout=45) as response:
                return response.read()
        except OSError:
            if attempt == 2:
                raise
            time.sleep(attempt + 1)


def entries(index, everything=False):
    """[(slug, entry)] of library.json to import, by slug."""
    systems = index.get("systems") if isinstance(index, dict) else None
    if not isinstance(systems, dict) or not systems:
        raise ValueError("Empty library.json")
    out = []
    for slug, e in sorted(systems.items()):
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            raise ValueError(f"Invalid system name: {slug}")
        if not isinstance(e, dict) or not re.fullmatch(r"[0-9a-f]{64}", str(e.get("sha256"))):
            raise ValueError(f"Incomplete entry: {slug}")
        if len(PREFIX + slug) <= 64 and (everything or e.get("category") not in SKIP):  # a skill name is 64 at most
            out.append((slug, e))
    return out


def tokens(text):
    """(colours {key: hex}, first font family) of a DESIGN.md token header, or None without one."""
    if not text.startswith("---"):
        return None
    end = text.find("\n---", 3)
    head = text[3:end] if end > 0 else ""
    block = re.search(r"^colors:[ \t]*\n((?:[ \t]+.*\n?)+)", head, re.M)
    if not block:
        return None
    colours = {}
    for key, value in re.findall(r"^[ \t]+([\w.-]+):\s*[\"']?(#[0-9A-Fa-f]{6}(?:[0-9A-Fa-f]{2})?)\b", block.group(1), re.M):
        colours.setdefault(key, value.upper())
    if not colours:
        return None
    face = re.search(r"^[ \t]+fontFamily:\s*(.+)$", head, re.M)
    family = ""
    if face:
        first = re.split(r",", face.group(1).strip().strip("'\""))[0]
        family = first.replace('\\"', "").strip(" \"'")
    return colours, family


def preview(colours, family):
    """Up to five colours, background and ink first, then the accents; and the face: the chat's swatch."""
    picked = [colours[k] for k in PREVIEW_KEYS if k in colours]
    picked += [v for v in colours.values() if v not in picked]
    swatch = " ".join(dict.fromkeys(c[:7] for c in picked))
    swatch = " ".join(swatch.split()[:5])
    return f"{swatch} · {family}" if family else swatch


def write_skill(slug, entry, data, output):
    found = tokens(data.decode("utf-8"))
    folder = output / (PREFIX + slug)
    if folder.exists():
        shutil.rmtree(folder)
    if not found:
        return None
    (folder / "references").mkdir(parents=True)
    (folder / "references/DESIGN.md").write_bytes(data)
    name = " ".join(str(entry.get("name") or slug).split())
    desc = " ".join(str(entry.get("description") or "").split())
    category = " ".join(str(entry.get("category") or "").split())
    # The chat gets every skill's summary with each state: short, the whole description lives in DESIGN.md
    summary = desc if len(desc) <= 140 else desc[:140].rsplit(" ", 1)[0].rstrip(",;:") + "…"
    header = "\n".join(["---", f"name: {PREFIX}{slug}",
        "description: " + json.dumps(f"{name}: the brand's look ({category}), measured from its site.", ensure_ascii=False),
        "metadata:", "  group: style", "  origin: uxui", "  category: brands", "  mode: manual",
        "  title: " + json.dumps(name, ensure_ascii=False), "  style: " + json.dumps(category, ensure_ascii=False),
        "  summary: " + json.dumps(summary, ensure_ascii=False), "  preview: " + json.dumps(preview(*found), ensure_ascii=False),
        "---", ""])
    (folder / "SKILL.md").write_text(header + ADAPT.format(name=name, repo=REPO, ref=REF, slug=slug), encoding="utf-8")
    refs = {"images": [], "links": [{"label": "DESIGN.md", "url": f"https://github.com/{REPO}/blob/{REF}/design-systems/library/{slug}/DESIGN.md"}]}
    (folder / "references.json").write_text(json.dumps(refs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (folder / "ATTRIBUTION.md").write_text(f"""# {PREFIX}{slug}

- Source: https://github.com/{REPO}/blob/{REF}/design-systems/library/{slug}/DESIGN.md
- SHA-256: {entry['sha256']}
- Changes: DESIGN.md unmodified in references/; FigCraft adapter and library metadata added.
- License: MIT, see LICENSE. Brand names, logos and typefaces belong to their owners.
""", encoding="utf-8")
    return folder


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--all", action="store_true", help="include the Thai brands")
    parser.add_argument("--out", type=Path, default=Path("~/.config/figcraft-agent/skills").expanduser())
    parser.add_argument("--cache", type=Path, default=Path("~/.cache/figcraft-agent/designmd").expanduser(),
                        help="download folder, reused on retry")
    parser.add_argument("--workers", type=int, default=8)
    args = parser.parse_args()
    cache = args.cache / REF[:12]
    cache.mkdir(parents=True, exist_ok=True)
    rows = entries(json.loads(download(RAW + "design-systems/library.json")), args.all)
    licence = download(RAW + "LICENSE")
    print(f"0/{len(rows)}", flush=True)

    def fetch(row):
        slug, entry = row
        cached = cache / (slug + ".md")
        data = cached.read_bytes() if cached.exists() else download(f"{RAW}design-systems/library/{slug}/DESIGN.md")
        if hashlib.sha256(data).hexdigest() != entry["sha256"]:
            raise ValueError(f"Checksum mismatch: {slug}")
        cached.write_bytes(data)
        return slug, entry, data

    args.out.mkdir(parents=True, exist_ok=True)
    wanted = {PREFIX + slug for slug, _ in rows}
    for old in args.out.glob(PREFIX + "*"):  # no longer imported (a narrower run, or gone upstream)
        if old.name not in wanted and (old / "ATTRIBUTION.md").exists() and REPO in (old / "ATTRIBUTION.md").read_text(encoding="utf-8"):
            shutil.rmtree(old)
    written = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, min(16, args.workers))) as pool:
        for n, (slug, entry, data) in enumerate(pool.map(fetch, rows), 1):
            folder = write_skill(slug, entry, data, args.out)
            if folder:
                (folder / "LICENSE").write_bytes(licence)
                written += 1
            if n % 20 == 0 or n == len(rows):  # the chat's download button reads these
                print(f"{n}/{len(rows)} · {slug}", flush=True)
    print(f"{written} brand specs in {args.out}", flush=True)


if __name__ == "__main__":
    main()
