import {createHash} from "node:crypto";
import {createReadStream, existsSync} from "node:fs";
import {opendir, realpath, stat} from "node:fs/promises";
import {execFile} from "node:child_process";
import {dirname, join, relative} from "node:path";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";

const exec = promisify(execFile);
const skip = new Set([".git", "node_modules", ".venv", "target", ".orca"]);
async function digest(path) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}

// The editor receives bytes. Bind those bytes to a regular file in its local workspace.
export async function matches(root, size, hash, signal) {
  const pending = [root], found = [];
  while (pending.length) {
    signal?.throwIfAborted();
    const folder = pending.pop();
    let dir;
    try { dir = await opendir(folder); }
    catch (err) { if (["ENOENT", "EACCES", "EPERM"].includes(err.code)) continue; throw err; }
    for await (const item of dir) {
      const path = join(folder, item.name);
      if (item.isDirectory() && !skip.has(item.name)) pending.push(path);
      if (!item.isFile() || !item.name.toLowerCase().endsWith(".figcraft")) continue;
      try {
        if ((await stat(path)).size === size && await digest(path) === hash) found.push(relative(root, path));
      } catch (err) { if (!["ENOENT", "EACCES", "EPERM"].includes(err.code)) throw err; }
    }
  }
  return found.sort();
}

function launcher() {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const script = join(root, "sidecar", "launch.py");
  if (existsSync(script)) {
    const python = process.platform === "win32" ? join(root, "..", "python", "python.exe") : join(root, "..", "python", "bin", "python3");
    return existsSync(python) ? [python, script] : [process.platform === "win32" ? "python" : "python3", script];
  }
  if (process.env.FIGCRAFT_REVIEW_LAUNCHER) return [process.env.FIGCRAFT_REVIEW_LAUNCHER];
  if (process.platform === "win32") {
    const app = join(process.env.LOCALAPPDATA, "Programs", "FigCraft Review");
    return [join(app, "python", "python.exe"), join(app, "app", "sidecar", "launch.py")];
  }
  if (process.platform === "darwin") {
    const app = "/Applications/FigCraft Review.app/Contents/Resources";
    if (existsSync(join(app, "app", "sidecar", "launch.py"))) return [join(app, "python", "bin", "python3"), join(app, "app", "sidecar", "launch.py")];
  }
  return ["figcraft-agent"];
}

export default function activate(orca) {
  orca.panels.handle("review.open", async (input, ctx) => {
    if (!input || !Number.isSafeInteger(input.size) || input.size < 1 || !/^[a-f0-9]{64}$/.test(input.hash)) throw Error("Invalid document");
    const current = await orca.host.call("workspace.readContext");
    const {workspaces} = await orca.host.call("workspace.list");
    const ws = workspaces.find(w => w.id === current?.workspaceId);
    if (!ws || (ws.hostId && ws.hostId !== "local")) throw Error("Open this file in a local Orca workspace.");
    const root = await realpath(ws.path);
    const files = await matches(root, input.size, input.hash, ctx.signal);
    if (!files.length) throw Error("No matching .figcraft file in the current workspace. Reopen the file or use the Review project picker.");
    if (!input.choice && files.length > 1) return {files};
    const chosen = input.choice || files[0];
    if (!files.includes(chosen)) throw Error("The file changed. Reopen it in the file tree.");
    const [exe, ...args] = launcher();
    await exec(exe, [...args, "--orca", "--worktree", "path:" + root, "--", join(root, chosen)], {windowsHide: true, signal: ctx.signal});
    return {opened: chosen};
  });
}
