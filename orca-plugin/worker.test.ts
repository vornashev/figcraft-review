import {assert, test} from "orca/testing";
import {createHash} from "node:crypto";
import {mkdtemp, mkdir, writeFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {matches} from "./worker.mjs";

test("matches nested files and offers both paths when identical copies exist", async () => {
  const root = await mkdtemp(join(tmpdir(), "figcraft-workspace-"));
  try {
    await mkdir(join(root, "design"));
    await writeFile(join(root, "one.figcraft"), "test");
    await writeFile(join(root, "design", "two.FigCraft"), "test");
    await writeFile(join(root, "other.figcraft"), "else");
    const hash = createHash("sha256").update("test").digest("hex");
    assert.deepEqual(await matches(root, 4, hash), [join("design", "two.FigCraft"), "one.figcraft"]);
  } finally { await rm(root, {recursive: true, force: true}); }
});
