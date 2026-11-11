"""UX-UI Agent Skills importer checks without contacting GitHub."""
import hashlib
import importlib.util
import tempfile
import unittest
from pathlib import Path

import skills

spec = importlib.util.spec_from_file_location("designmd_import", Path(__file__).resolve().parent.parent / "skills/designmd.py")
dm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dm)

SPEC = """---
version: alpha
name: Acme
colors:
  canvas: "#ffffff"
  ink: "#222222"
  primary: "#ff385c"
  border-on-media: "#ffffff80"
typography:
  display:
    fontFamily: "\\"Acme Sans VF\\", Circular, sans-serif"
    fontSize: 20px
---

# Acme
"""


def entry(text, **extra):
    return {"name": "Acme", "category": "Tech & AI", "description": "Acme's site: white canvas, one red action.",
            "sha256": hashlib.sha256(text.encode()).hexdigest(), **extra}


class Importer(unittest.TestCase):
    def test_entries_leave_out_thai_brands_and_overlong_names_and_reject_unsafe_slugs(self):
        sha = "0" * 64
        index = {"systems": {"acme": {"category": "Tech & AI", "sha256": sha}, "siam": {"category": "Thai Brands", "sha256": sha},
                             "x" * 70: {"category": "Tech & AI", "sha256": sha}}}
        self.assertEqual([s for s, _ in dm.entries(index)], ["acme"])
        self.assertEqual([s for s, _ in dm.entries(index, everything=True)], ["acme", "siam"])
        for bad in ({"systems": {"../out": {"sha256": sha}}}, {"systems": {"acme": {"sha256": "nope"}}}, {"systems": {}}):
            with self.assertRaises(ValueError):
                dm.entries(bad)

    def test_tokens_give_the_preview_and_a_spec_without_them_is_skipped(self):
        colours, family = dm.tokens(SPEC)
        self.assertEqual((colours["primary"], family), ("#FF385C", "Acme Sans VF"))
        self.assertEqual(dm.preview(colours, family), "#FFFFFF #222222 #FF385C · Acme Sans VF")
        self.assertIsNone(dm.tokens("# Design System Inspired by Bold\n\n- **Primary:** `#FF5701`\n"))

    def test_skill_keeps_the_spec_and_reads_as_a_brand_style(self):
        with tempfile.TemporaryDirectory() as root:
            folder = dm.write_skill("acme", entry(SPEC), SPEC.encode(), Path(root))
            self.assertEqual((folder / "references/DESIGN.md").read_text(encoding="utf-8"), SPEC)
            s = skills.read_skill(str(folder), "mine")
            self.assertEqual((s["name"], s["group"], s["mode"], s["origin"], s["category"], s["style"]),
                             ("uxui-acme", "style", "manual", "uxui", "brands", "Tech & AI"))
            self.assertEqual(s["preview"], {"colors": ["#FFFFFF", "#222222", "#FF385C"], "font": "Acme Sans VF"})
            self.assertIn("references/DESIGN.md", skills.body(s))
            self.assertIn(dm.REF, (folder / "ATTRIBUTION.md").read_text(encoding="utf-8"))
            # a newer revision without tokens takes its old folder away
            self.assertIsNone(dm.write_skill("acme", entry("# Acme"), b"# Acme", Path(root)))
            self.assertFalse(folder.exists())


if __name__ == "__main__":
    unittest.main()
