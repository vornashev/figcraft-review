"""python3 -m unittest agent/test_i18n.py — picking the language and the texts in it."""
import json
import os
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import i18n  # noqa: E402


class Language(unittest.TestCase):
    def test_pick(self):
        self.assertEqual([i18n.pick(x) for x in ("ru-RU", "ru_RU.UTF-8", "RU", "en-US", "de", "", None)],
                         ["ru", "ru", "ru", "en", "en", "en", "en"])

    @unittest.skipIf(i18n.desktop.WINDOWS or i18n.desktop.MAC, "the locale variables are Linux's source")
    def test_system(self):
        with mock.patch.dict(os.environ, {"LANGUAGE": "", "LC_ALL": "", "LC_MESSAGES": "", "LANG": "ru_RU.UTF-8"}):
            self.assertEqual(i18n.system_language(), "ru")
        with mock.patch.dict(os.environ, {"LANGUAGE": "de:ru", "LANG": "ru_RU.UTF-8"}):
            self.assertEqual(i18n.system_language(), "en", "the first preferred language decides")
        with mock.patch.dict(os.environ, {"LANGUAGE": "", "LC_ALL": "C", "LC_MESSAGES": "", "LANG": ""}):
            self.assertEqual(i18n.system_language(), "en")

    def test_setting_overrides_system(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "settings.json")
            with mock.patch.object(i18n, "SETTINGS", path), mock.patch.dict(os.environ, {"FIGCRAFT_REVIEW_LANG": ""}), \
                    mock.patch.object(i18n, "system_language", return_value="ru"):
                self.assertEqual(i18n.lang(), "ru", "no settings: the system's")
                for value, want in (("en", "en"), ("system", "ru"), ("xx", "ru")):
                    with open(path, "w") as f:
                        json.dump({"language": value}, f)
                    os.utime(path, (1, len(value) + 1))  # a new mtime each time: the reading is cached by it
                    self.assertEqual(i18n.lang(), want, value)


class Texts(unittest.TestCase):
    def test_plural(self):
        self.assertEqual([i18n.plural(n, "remark", "ru") for n in (1, 3, 5, 11, 21)],
                         ["1 замечание", "3 замечания", "5 замечаний", "11 замечаний", "21 замечание"])
        self.assertEqual([i18n.plural(n, "remark", "en") for n in (0, 1, 2, 21)], ["0 remarks", "1 remark", "2 remarks", "21 remarks"])

    def test_catalogs_match(self):
        self.assertEqual(set(i18n.CATALOG["ru"]), set(i18n.CATALOG["en"]))
        for key, forms in i18n.PLURALS.items():
            self.assertEqual((len(forms["ru"]), len(forms["en"])), (3, 2), key)

    def test_statuses_in_both(self):
        for key, names in i18n.STATUS_NAMES.items():
            self.assertEqual({i18n.BY_NAME[n] for n in names.values()}, {key})
        self.assertEqual(i18n.split_options("Q · options: 1) A"), ("Q", "1) A"))
        self.assertEqual(i18n.split_options("Q · варианты: 1) A"), ("Q", "1) A"))


if __name__ == "__main__":
    unittest.main()
