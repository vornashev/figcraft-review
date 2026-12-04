"""Headless review fixture shared by the CLI and plugin integration tests."""
import os
import shutil
from pathlib import Path

from fc import FC


def open_review_copy(folder, test):
    path = Path(folder) / "copy.figcraft"
    shutil.copyfile(os.environ["FIGCRAFT_TEST_FILE"], path)
    fc = FC(file=path)
    test.addCleanup(fc.close)
    # Each test creates its own numbered remarks. Preserve the source project's layers.
    annotations = fc.cmd("annotation.list", page="all")["annotations"]
    for a in sorted(annotations, key=lambda a: (a["id"], a["index"]), reverse=True):
        fc.cmd("annotation.remove", id=a["id"], index=a["index"])
    return fc
