"""python3 -m unittest sidecar/test_texts.py — every tr("…") of the sidecar has its English, with the same placeholders."""
import ast
import os
import string
import sys
import unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import server  # noqa: E402,F401  (registers its prompts)
import texts  # noqa: E402
from prompts_en import PROMPTS  # noqa: E402

MODULES = ("server.py", "app.py", "skills.py", "agents.py", "guests.py", "bridge.py")


def fields(text):
    return sorted({f for _, f, _, _ in string.Formatter().parse(text) if f is not None})


def ids(path):
    """The literal first arguments of tr(…) calls (both branches of `a if c else b`)."""
    with open(path, encoding="utf-8") as f:
        tree = ast.parse(f.read())
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "tr" and n.args:
            a = n.args[0]
            for v in (a.body, a.orelse) if isinstance(a, ast.IfExp) else (a,):
                if isinstance(v, ast.Constant) and isinstance(v.value, str):
                    yield v.value


class Texts(unittest.TestCase):
    def setUp(self):
        patch = mock.patch.dict(os.environ, {"FIGCRAFT_REVIEW_LANG": "en"})
        patch.start()
        self.addCleanup(patch.stop)

    def test_every_text_has_english(self):
        for m in MODULES:
            for text in ids(os.path.join(HERE, m)):
                with self.subTest(module=m, text=text[:60]):
                    self.assertIn(text, texts.EN)
                    self.assertEqual(fields(texts.EN[text]), fields(text), "the same placeholders")

    def test_prompts(self):
        self.assertEqual(len([v for v in texts.EN.values() if v in PROMPTS.values()]), len(PROMPTS), "every prompt registered")
        for ru, en in texts.EN.items():
            self.assertEqual(fields(en), fields(ru), en[:60])

    def test_tr(self):
        self.assertEqual(texts.tr("нет варианта {n}", n=3), "no variant 3")
        with mock.patch.dict(os.environ, {"FIGCRAFT_REVIEW_LANG": "ru"}):
            self.assertEqual(texts.tr("нет варианта {n}", n=3), "нет варианта 3")


if __name__ == "__main__":
    unittest.main()
