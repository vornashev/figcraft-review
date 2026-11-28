"""Coding agents behind the chat: find their CLI, list models, start one turn and read its events.

Every agent turns its own JSON lines into the same events:
  {"kind": "session", "id"}                         the agent's session, to resume the chat later
  {"kind": "delta", "text"}                         the answer as it is typed
  {"kind": "text", "text"}                          a finished piece of the answer (replaces the deltas)
  {"kind": "step", "id", "label", "status", "mut", "ids", "images"?}   a tool call: "run", then "ok" or "error";
                                                    Claude's start as the agent begins writing the call, and its
                                                    label tells how far the writing got (build's layers, batch's commands);
                                                    mut: it changes the design, ids: layers it names,
                                                    images: pictures it returned ({"type", "data"} in base64)
  {"kind": "usage", "input"?, "output"?, "cacheRead"?, "cacheWrite"?, "turns"?, "context"?, "window"?, "cost"?}
                                                    tokens: the chat adds up the counts; context (what the last
                                                    request held) and window (its limit) are the latest;
                                                    cost, when supplied, is this request's USD cost
  {"kind": "done", "error"?, "cost"?, "denied"?}    the turn is over; denied: tools it wasn't allowed
"""

import base64
import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "agent"))
import skills  # noqa: E402
from desktop import NO_WINDOW  # noqa: E402
from texts import tr  # noqa: E402

EFFORTS = ("low", "medium", "high", "xhigh", "max")  # how hard the agent thinks; none: the CLI's default
MODES = ("figcraft", "terminal", "full")  # only FigCraft (+ reading files) | the agent's own settings, as in a terminal
# | never asks: any command, any file, the network

# FigCraft tools and commands that only read; everything else of FigCraft's counts as a change.
READ_TOOLS = {
    "inspect_document",
    "get_node",
    "get_nodes",
    "lint_frame",
    "styles",
    "screenshot",
    "list_commands",
    "inspect_ui",
    "export",
    "open_file",
    "save_file",
    "select",
    "pointer",
    "key",
}
READ_COMMANDS = (
    "list",
    "get",
    "inspect",
    "help",
    "view.",
    "select.",
    "ui.",
    "page.list",
    "page.select",
    "doc.list",
    "version.list",
    "annotation.list",
    "annotation.categories",
    "comment.list",
    "style.list",
    "variable.list",
    "component.list",
    "plugin.ui",
    "widget.list",
    "selection.colors",
    "file.save",
)


def short(s, n=70):
    s = " ".join(str(s or "").split())
    return s if len(s) <= n else s[: n - 1] + "…"


def unwrap(name, args):
    """(tool, args) with pi's/Antigravity's MCP proxies and the server prefixes taken off."""
    args = args if isinstance(args, dict) else {}
    if name in ("mcp", "mcp__figcraft") and args.get("tool"):
        name, args = str(args["tool"]), args.get("args") if isinstance(args.get("args"), dict) else {}
    elif name == "call_mcp_tool" and args.get("ToolName"):
        srv = str(args.get("ServerName") or "")
        raw_args = args.get("Arguments")
        if isinstance(raw_args, str) and raw_args[:1] == "{":
            try:
                raw_args = json.loads(raw_args)
            except ValueError:
                raw_args = {}
        tool = str(args["ToolName"])
        name = f"mcp_{srv}_{tool}" if srv == "figcraft" else (f"{srv}:{tool}" if srv else tool)
        args = raw_args if isinstance(raw_args, dict) else {}
    return (
        str(name)
        .removeprefix("mcp__figcraft__")
        .removeprefix("mcp_figcraft_")
        .removeprefix("figcraft_")
        .removeprefix("figcraft."),
        args,
    )


def figcraft_tool(raw, args=None):
    if raw == "call_mcp_tool":
        return isinstance(args, dict) and str(args.get("ServerName") or "") == "figcraft"
    return str(raw).startswith(("mcp__figcraft", "mcp_figcraft_", "figcraft")) or raw == "mcp"


def tool_label(name, args):
    """A tool call as a step line: «batch · Review UX», «Bash · ls design», «Read · lib.py»."""
    name, args = unwrap(name, args)
    for key in (
        "label",
        "command",
        "CommandLine",
        "description",
        "filter",
        "file_path",
        "path",
        "Path",
        "AbsolutePath",
        "TargetFile",
        "DirectoryPath",
        "pattern",
        "Pattern",
        "query",
        "Query",
        "Url",
        "id",
    ):
        v = args.get(key)
        if v not in (None, "", []):
            if key in ("file_path", "path", "Path", "AbsolutePath", "TargetFile", "DirectoryPath"):
                v = os.path.basename(str(v))
            if name in ("run_command", "Bash", "bash", "shell") and key in ("command", "CommandLine"):
                v = str(v).removeprefix("/usr/bin/bash -lc ").strip("'\"")
            return f"{name} · {short(v, 60)}"
    return name


def changes_design(raw, args):
    """Whether a FigCraft tool call edits the document."""
    if not figcraft_tool(raw, args):
        return False
    name, args = unwrap(raw, args)
    if name == "run_command":
        return not str(args.get("command", "")).startswith(READ_COMMANDS)
    if name == "batch":
        return any(
            not str(c.get("command", "")).startswith(READ_COMMANDS)
            for c in args.get("commands") or []
            if isinstance(c, dict)
        )
    if "." in name:  # pi calls commands as tools of their own
        return not name.startswith(READ_COMMANDS)
    return name not in READ_TOOLS


def layer_ids(obj, out=None, depth=0):
    """Layer ids named in a tool's arguments or result (keys id, ids, parent; JSON inside strings too)."""
    out = set() if out is None else out
    if depth > 12 or len(out) > 200:
        return out
    if isinstance(obj, str) and obj[:1] in "{[":
        try:
            return layer_ids(json.loads(obj), out, depth + 1)
        except ValueError:
            return out
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in ("id", "parent") and isinstance(v, int) and not isinstance(v, bool):
                out.add(v)
            elif k == "ids" and isinstance(v, list):
                out.update(i for i in v if isinstance(i, int) and not isinstance(i, bool))
            else:
                layer_ids(v, out, depth + 1)
    elif isinstance(obj, list):
        for v in obj:
            layer_ids(v, out, depth + 1)
    return out


def result_images(obj, out=None, depth=0):
    """Pictures in a tool's result, as {"type", "data"}: MCP's {type: image, data, mimeType} and Claude's
    {type: image, source: {media_type, data}}."""
    out = [] if out is None else out
    if depth > 6 or len(out) >= 8:
        return out
    if isinstance(obj, dict):
        src = obj.get("source") if isinstance(obj.get("source"), dict) else obj
        if obj.get("type") == "image" and isinstance(src.get("data"), str):
            out.append({"type": src.get("media_type") or src.get("mimeType") or "image/png", "data": src["data"]})
        else:
            for v in obj.values():
                result_images(v, out, depth + 1)
    elif isinstance(obj, list):
        for v in obj:
            result_images(v, out, depth + 1)
    return out


def step_end(id_, error, result):
    step = {"kind": "step", "id": id_, "status": "error" if error else "ok", "ids": sorted(layer_ids(result))}
    images = result_images(result)
    if images:
        step["images"] = images
    return step


NAME = re.compile(r'"name"\s*:\s*"((?:[^"\\]|\\.)*)"')
WRITING_EVERY = 0.3  # seconds between two progress labels of a call being written


def writing(raw, buf):
    """The step label of a tool call while the agent writes it: build's layers so far and the last of their names,
    batch's commands. None for the other tools: their label waits for the call."""
    name, _ = unwrap(raw, {})
    if name == "build":
        tree = buf[buf.find('"tree"') :] if '"tree"' in buf else buf
        n = tree.count("{") - len(re.findall(r'"properties"\s*:\s*\{', tree)) - len(re.findall(r'"\$step"', tree))
        names = [short(x, 24) for x in NAME.findall(tree)][-2:]
        return " · ".join([name, tr("пишу"), *([" › ".join(names)] if names else []), tr("слоёв: {n}", n=max(n, 0))])
    if name == "batch":
        return f"{name} · {tr('пишу')} · " + tr("команд: {n}", n=len(re.findall(r'"command"\s*:', buf)))
    if name == "apply_tokens":
        return f"{name} · {tr('пишу')}"
    return None


def _stream_delta(call, chunk):
    """Append partial tool-call JSON to `call` and emit an updated progress step if the throttle passed."""
    call["buf"] += chunk or ""
    now = time.monotonic()
    if now - call["at"] < WRITING_EVERY:
        return []
    label = writing(call["name"], call["buf"])
    if not label or label == call["label"]:
        return []
    call.update(label=label, at=now)
    return [{"kind": "step", "id": call["id"], "label": label, "status": "run", "mut": False, "ids": []}]


def claude_stream(ev, live):
    """Claude's stream as the agent writes: a tool call shows as a step when it begins, and its label follows the
    writing. `live` keeps the calls being written (by the content block's index) for one process."""
    t = ev.get("type")
    if t == "content_block_start":
        block = ev.get("content_block") or {}
        if block.get("type") != "tool_use" or not block.get("id"):
            return []
        live[ev.get("index")] = {"id": block["id"], "name": block.get("name"), "buf": "", "label": None, "at": 0.0}
        return [
            {
                "kind": "step",
                "id": block["id"],
                "label": unwrap(block.get("name"), {})[0],
                "status": "run",
                "mut": False,
                "ids": [],
            }
        ]
    call = live.get(ev.get("index"))
    if call is None:
        return []
    if t == "content_block_stop":
        live.pop(ev.get("index"), None)
        return []
    d = ev.get("delta") or {}
    if t != "content_block_delta" or d.get("type") != "input_json_delta":
        return []
    return _stream_delta(call, d.get("partial_json"))


def pi_stream(a, live):
    """pi's message_update stream for tool calls (toolcall_start / toolcall_delta / toolcall_end)."""
    t = a.get("type")
    idx = a.get("contentIndex")
    if t == "toolcall_start":
        tid, name = a.get("id"), a.get("toolName")
        if not tid or not name:
            return []
        live[idx] = {"id": tid, "name": name, "buf": "", "label": None, "at": 0.0}
        return [{"kind": "step", "id": tid, "label": unwrap(name, {})[0], "status": "run", "mut": False, "ids": []}]
    call = live.get(idx)
    if call is None:
        return []
    if t == "toolcall_end":
        live.pop(idx, None)
        return []
    if t == "toolcall_delta":
        return _stream_delta(call, a.get("delta"))
    return []


def step_start(id_, raw, args):
    mut = changes_design(raw, args)
    step = {
        "kind": "step",
        "id": id_,
        "label": tool_label(raw, args),
        "status": "run",
        "mut": mut,
        "ids": sorted(layer_ids(unwrap(raw, args)[1])) if mut else [],
    }
    skill = skills.named(raw, args)
    if skill:
        step["skill"] = skill  # it opens a design skill: the answer names it as taken by the agent itself
    return step


def claude_usage(e):
    """A Claude result's tokens: the turn's totals, the context of its last request, the model's window."""
    u = e.get("usage") or {}
    last = (u.get("iterations") or [u])[-1]
    out = {
        "kind": "usage",
        "input": u.get("input_tokens", 0),
        "output": u.get("output_tokens", 0),
        "cacheRead": u.get("cache_read_input_tokens", 0),
        "cacheWrite": u.get("cache_creation_input_tokens", 0),
        "turns": e.get("num_turns") or len(u.get("iterations") or []),
        "context": sum(
            last.get(k, 0) for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens")
        ),
    }
    windows = [m.get("contextWindow") for m in (e.get("modelUsage") or {}).values() if m.get("contextWindow")]
    if windows:
        out["window"] = max(windows)
    reqs = [
        {
            "input": it.get("input_tokens", 0),
            "output": it.get("output_tokens", 0),
            "cacheRead": it.get("cache_read_input_tokens", 0),
            "cacheWrite": it.get("cache_creation_input_tokens", 0),
            "context": sum(
                it.get(k, 0) for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens")
            ),
        }
        for it in (u.get("iterations") or [])
    ]
    if reqs:
        out["requests"] = reqs
    return out


class Agent:
    id = name = binary = ""

    def path(self):
        return shutil.which(self.binary)

    def env(self):
        """Variables this agent's process gets on top of the server's (None: remove it)."""
        return {}

    def version(self):
        try:
            out = subprocess.run(
                [self.path(), "--version"],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=10,
                **NO_WINDOW,
            ).stdout
            return out.strip().splitlines()[0] if out.strip() else ""
        except (OSError, subprocess.SubprocessError, TypeError):
            return ""

    def info(self):
        p = self.path()
        return {
            "id": self.id,
            "name": self.name,
            "path": p,
            "ok": bool(p),
            "version": self.version() if p else "",
            "models": self.models() if p else [],
            "allows": self.allows(),
            "account": self.account(),
        }

    def account(self):
        """The account's config folder, for an agent that is a second login of another."""
        return None

    def models(self):
        return []

    def config_files(self):
        """The files a CLI's model list comes from (an endpoint or a model added to them means other models)."""
        return ()

    def allows(self):
        """Whether a chat can grant this agent the tools it was refused."""
        return False

    def stdin(self):
        """Whether the prompt goes to stdin (else it is the last argument)."""
        return True

    def stdin_payload(self, prompt):
        """Text written to stdin when `stdin()` is True."""
        return prompt

    def cleanup(self, mcp_file):
        """Remove any per-turn files this agent created beside `mcp_file`."""

    def system_in_prompt(self):
        """Whether the system text goes at the top of the first prompt (no flag for it)."""
        return False


class Claude(Agent):
    id, name, binary = "claude", "Claude Code", "claude"
    MODELS = [
        ("claude-fable-5-1", "Fable 5.1"),
        ("claude-opus-5-5", "Opus 5.5"),
        ("claude-sonnet-5-5", "Sonnet 5.5"),
        ("claude-haiku-5-5", "Haiku 5.5"),
    ]

    def models(self):
        return [{"id": i, "name": n} for i, n in self.MODELS]

    def allows(self):
        return True

    def env(self):
        return {"CLAUDE_CONFIG_DIR": None}  # the default login, even when the server was started from another one

    def command(self, model, session, mcp_file, system, mode, allow=(), images=(), effort=None):
        cmd = [
            self.path(),
            "-p",
            "--output-format",
            "stream-json",
            "--verbose",
            "--include-partial-messages",
            "--model",
            model,
            "--mcp-config",
            mcp_file,
            "--strict-mcp-config",
            "--append-system-prompt",
            system,
        ]
        tools = (["mcp__figcraft", "Read", "Glob", "Grep"] if mode == "figcraft" else []) + list(allow)
        if mode == "figcraft":  # ask-mode in -p denies whatever isn't allowed, and says so in the result
            # only the tools it may use or be granted (Bash, Edit, Write: refused, they offer «Разрешить») are defined,
            # no Agent, ScheduleWakeup… nor ToolSearch, so figcraft's aren't deferred, and no listing of the login's
            # own skills: ~6k tokens less on every request
            builtin = {"Bash", "Edit", "Write"} | {t.split("(")[0] for t in tools if not t.startswith("mcp__")}
            cmd += ["--permission-mode", "default", "--disable-slash-commands", "--tools", *sorted(builtin)]
        elif mode == "full":
            # full access without ToolSearch deferral or the login's unrelated slash skills (~6-12k tokens saved/req)
            cmd += [
                "--dangerously-skip-permissions",
                "--disable-slash-commands",
                "--tools",
                "Bash",
                "Edit",
                "Glob",
                "Grep",
                "Read",
                "WebFetch",
                "WebSearch",
                "Write",
            ]
        if tools:
            cmd += ["--allowedTools", *tools]
        if effort in EFFORTS and not (model and model.lower().endswith(f"-{effort}")):
            cmd += ["--effort", effort]
        if session:
            cmd += ["--resume", session]
        return cmd

    def parse(self, e, live=None):
        t = e.get("type")
        if t == "system" and e.get("subtype") == "init":
            return [{"kind": "session", "id": e.get("session_id")}]
        if t == "stream_event":
            ev = e.get("event") or {}
            d = ev.get("delta") or {}
            if ev.get("type") == "content_block_delta" and d.get("type") == "text_delta" and d.get("text"):
                return [{"kind": "delta", "text": d["text"]}]
            if live is not None and not e.get("parent_tool_use_id"):
                return claude_stream(ev, live)
            return []
        if t == "assistant":
            out = []
            msg = e.get("message") or {}
            if live is not None and isinstance(msg.get("usage"), dict):
                mu = msg["usage"]
                ctx = sum(mu.get(k, 0) for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
                if ctx:
                    out.append({"kind": "progress", "context": ctx, "output": mu.get("output_tokens", 0)})
            for c in msg.get("content") or []:
                if c.get("type") == "text" and c.get("text", "").strip():
                    out.append({"kind": "text", "text": c["text"]})
                elif c.get("type") == "tool_use":
                    out.append(step_start(c.get("id"), c.get("name"), c.get("input")))
            return out
        if t == "user":
            content = (e.get("message") or {}).get("content")
            if not isinstance(content, list):
                return []
            return [
                step_end(c.get("tool_use_id"), c.get("is_error"), c.get("content"))
                for c in content
                if isinstance(c, dict) and c.get("type") == "tool_result"
            ]
        if t == "result":
            done = {"kind": "done", "cost": e.get("total_cost_usd")}
            if e.get("is_error"):
                done["error"] = short(e.get("result") or e.get("subtype") or tr("ошибка"), 300)
            denied = [
                {"tool": d.get("tool_name"), "label": tool_label(d.get("tool_name"), d.get("tool_input"))}
                for d in e.get("permission_denials") or []
                if isinstance(d, dict) and d.get("tool_name")
            ]
            if denied:
                done["denied"] = denied
            return [{"kind": "session", "id": e.get("session_id")}, claude_usage(e), done]
        return []


def parse_context_window(val):
    """Parse a context window size like 200000, '65.5K', '1.0M', '128K' into an integer token count."""
    if isinstance(val, (int, float)) and not isinstance(val, bool) and val > 0:
        return int(val)
    if not isinstance(val, str):
        return None
    s = val.strip().upper()
    mult = 1_000_000 if s.endswith("M") else 1_000 if s.endswith("K") else 1
    if mult > 1:
        s = s[:-1]
    try:
        n = float(s)
    except ValueError:
        return None
    return int(round(n * mult)) if n > 0 else None


class Codex(Agent):
    id, name, binary = "codex", "Codex", "codex"
    CACHE = os.path.expanduser("~/.codex/models_cache.json")

    def config_files(self):
        return [self.CACHE, os.path.join(os.path.dirname(self.CACHE), "auth.json")]  # a login makes models available

    def models(self):
        try:
            with open(self.CACHE, encoding="utf-8") as f:
                d = json.load(f)
            ms = d.get("models", d) if isinstance(d, dict) else d
            raw = [m for m in ms if isinstance(m, dict)]
        except (OSError, ValueError):
            raw = []
        items = []
        for m in raw:
            slug = m.get("slug") or m.get("id")
            if not slug or "review" in slug or "reserve" in slug:
                continue
            w = parse_context_window(m.get("context_window"))
            items.append({"id": slug, "name": self.title(slug), **({"window": w} if w else {})})
        return items or [{"id": "gpt-6.1-sol", "name": self.title("gpt-6.1-sol")}]

    @staticmethod
    def title(slug):
        """gpt-6.1-sol → GPT-6.1 Sol."""
        p = slug.split("-")
        return f"GPT-{p[1]} " + " ".join(w.title() for w in p[2:]) if p[0] == "gpt" and len(p) > 1 else slug

    def system_in_prompt(self):
        return True

    def command(self, model, session, mcp_file, system, mode, allow=(), images=(), effort=None):
        with open(mcp_file, encoding="utf-8") as f:  # Codex takes MCP servers as config overrides, not a file
            srv = json.load(f)["mcpServers"]["figcraft"]
        conf = [
            "-c",
            f"mcp_servers.figcraft.command={json.dumps(srv['command'])}",
            "-c",
            f"mcp_servers.figcraft.args={json.dumps(srv['args'])}",
            # with approval_policy never, a tool Codex would ask about (any that writes) is refused instead
            "-c",
            'mcp_servers.figcraft.default_tools_approval_mode="approve"',
            "-c",
            'approval_policy="never"',
            # a config override, not -s: `exec resume` has no -s
            "-c",
            f'sandbox_mode="{CODEX_SANDBOX.get(mode, "workspace-write")}"',
        ]
        if effort in EFFORTS:  # Codex's top level is xhigh
            conf += ["-c", f'model_reasoning_effort="{"xhigh" if effort == "max" else effort}"']
        head = [self.path(), "exec"] + (["resume", session] if session else [])
        pics = [x for p in images for x in ("-i", p)]
        return head + ["--json", "--skip-git-repo-check", "-m", model] + conf + pics + ["-"]

    def parse(self, e, live=None):
        t = e.get("type")
        if t == "thread.started":
            return [{"kind": "session", "id": e.get("thread_id")}]
        if t in ("item.started", "item.completed"):
            it = e.get("item") or {}
            kind = it.get("type")
            if kind == "agent_message":
                return (
                    [{"kind": "text", "text": it.get("text", "")}] if t == "item.completed" and it.get("text") else []
                )
            if kind == "reasoning":
                if live is None:
                    return []
                txt = (it.get("text") or "").strip().splitlines()[0].strip("*_ #`") if it.get("text") else ""
                if not txt and t != "item.started":
                    return []
                lbl = f"{tr('думаю')} · {short(txt, 60)}" if txt else tr("думаю")
                return [{"kind": "step", "id": it.get("id") or "reasoning", "label": lbl,
                         "status": "run" if t == "item.started" else "ok", "mut": False, "ids": []}]
            if kind is None:
                return []
            if kind == "mcp_tool_call":
                raw, args = "mcp__figcraft__" + str(it.get("tool")), it.get("arguments")
            elif kind == "command_execution":
                raw, args = "shell", {"command": it.get("command")}
            elif kind == "file_change":
                raw, args = (
                    tr("файлы"),
                    {"description": ", ".join(os.path.basename(c.get("path", "")) for c in it.get("changes") or [])},
                )
            elif kind == "web_search":
                raw, args = tr("поиск"), {"query": it.get("query")}
            else:
                raw, args = kind, {}
            step = step_start(it.get("id"), raw, args)
            if t == "item.started":
                return [step]
            bad = it.get("status") == "failed" or (it.get("exit_code") not in (None, 0)) or it.get("error")
            step["status"] = "error" if bad else "ok"
            if step["mut"]:
                step["ids"] = sorted(set(step["ids"]) | layer_ids(it.get("result")))
            images = result_images(it.get("result"))
            if images:
                step["images"] = images
            return [step]
        if t == "turn.completed":
            u = e.get("usage") or {}  # its input counts the cached part too
            cached = u.get("cached_input_tokens", 0)
            return [
                {
                    "kind": "usage",
                    "input": u.get("input_tokens", 0) - cached,
                    "output": u.get("output_tokens", 0),
                    "cacheRead": cached,
                    "cacheWrite": u.get("cache_write_input_tokens", 0),
                },
                {"kind": "done"},
            ]
        if t in ("turn.failed", "error"):
            err = e.get("error") or e.get("message") or tr("ошибка")
            return [{"kind": "done", "error": short(err.get("message") if isinstance(err, dict) else err, 300)}]
        return []


CODEX_SANDBOX = {"figcraft": "read-only", "full": "danger-full-access"}


class Pi(Agent):
    id, name, binary = "pi", "pi", "pi"

    def config_files(self):
        folder = os.environ.get("PI_CODING_AGENT_DIR") or os.path.join(os.path.expanduser("~"), ".pi", "agent")
        return [os.path.join(folder, f) for f in ("models.json", "models-store.json", "auth.json")]

    def models(self):
        try:
            out = subprocess.run(
                [self.path(), "--list-models"],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=20,
                **NO_WINDOW,
            ).stdout
        except (OSError, subprocess.SubprocessError):
            return []
        rows = [line.split() for line in out.splitlines()[1:] if line.strip()]
        items = []
        for r in rows:
            if len(r) < 2:
                continue
            w = parse_context_window(r[2]) if len(r) >= 3 else None
            items.append({"id": f"{r[0]}/{r[1]}", "name": f"{r[1]} · {r[0]}", **({"window": w} if w else {})})
        return items

    def stdin(self):
        return False

    def command(self, model, session, mcp_file, system, mode, allow=(), images=(), effort=None):
        # FigCraft's tools as pi tools of their own (figcraft_<tool>, each with its schema): through the `mcp__figcraft`
        # proxy ({tool, args}) weaker models send `args` as a string and the call is refused
        with open(mcp_file, encoding="utf-8") as f:
            conf = json.load(f)
        conf["mcpServers"]["figcraft"]["directTools"] = True
        with open(mcp_file, "w", encoding="utf-8") as f:
            json.dump(conf, f)
        cmd = [
            self.path(),
            "-p",
            "--mode",
            "json",
            "--model",
            model,
            "--mcp-config",
            mcp_file,
            "--append-system-prompt",
            system,
            "--exclude-tools",
            "mcp__figcraft",
        ]
        if mode == "figcraft":
            cmd += ["--tools", "read,grep,find,ls,mcp,figcraft_*"]
        if effort in EFFORTS:
            cmd += ["--thinking", effort]
        if session:
            cmd += ["--session", session]
        return cmd

    def parse(self, e, live=None):
        t = e.get("type")
        if t == "session":
            return [{"kind": "session", "id": e.get("id")}]
        if t == "message_update":
            a = e.get("assistantMessageEvent") or {}
            if a.get("type") == "text_delta" and a.get("delta"):
                return [{"kind": "delta", "text": a["delta"]}]
            if live is not None:
                return pi_stream(a, live)
            return []
        if t == "message_end" and (e.get("message") or {}).get("role") == "assistant":
            m = e["message"]
            u = m.get("usage") or {}
            got = {k: u.get(k, 0) for k in ("input", "output", "cacheRead", "cacheWrite")}
            # the provider failed the turn (stopReason "error"): pi ends it with a plain agent_end, so say why here
            failed = (
                [{"kind": "done", "error": short(m.get("errorMessage") or tr("ошибка"), 300)}]
                if m.get("stopReason") == "error"
                else []
            )
            return (
                [
                    {"kind": "text", "text": c["text"]}
                    for c in m.get("content") or []
                    if isinstance(c, dict) and c.get("type") == "text" and c.get("text", "").strip()
                ]
                + (
                    [
                        {
                            "kind": "usage",
                            **got,
                            "turns": 1,
                            "context": got["input"] + got["cacheRead"] + got["cacheWrite"],
                            **({"cost": u["cost"]["total"]} if (u.get("cost") or {}).get("total") is not None else {}),
                        }
                    ]
                    if u
                    else []
                )
                + failed
            )
        if t == "tool_execution_start":
            return [step_start(e.get("toolCallId"), e.get("toolName"), e.get("args"))]
        if t == "tool_execution_end":
            return [step_end(e.get("toolCallId"), e.get("isError"), (e.get("result") or {}).get("content"))]
        if t == "agent_end":
            return [{"kind": "done"}]
        if t == "error":
            return [{"kind": "done", "error": short(e.get("message") or e.get("error"), 300)}]
        return []


class ClaudeAccount(Claude):
    """Another Claude Code login: the same CLI with its own CLAUDE_CONFIG_DIR (`alias claude-2='CLAUDE_CONFIG_DIR=… claude'`)."""

    def __init__(self, alias, folder):
        self.id, self.name, self.folder = f"claude:{alias}", f"Claude Code · {alias}", folder

    def env(self):
        return {"CLAUDE_CONFIG_DIR": self.folder}

    def account(self):
        return self.folder


RC_FILES = ("~/.bashrc", "~/.bash_aliases", "~/.zshrc", "~/.profile", "~/.config/fish/config.fish")
ALIAS = re.compile(
    r"""^\s*alias\s+([\w.-]+)\s*=?\s*(['"])\s*(?:env\s+)?CLAUDE_CONFIG_DIR=(["']?)(\S+?)\3\s+claude\b[^'"]*\2""", re.M
)


def claude_accounts(rc_files=RC_FILES, home=None):
    """Claude Code logins besides ~/.claude: the shell aliases that set CLAUDE_CONFIG_DIR, then the ~/.claude-*
    folders with a login that no alias names (named after the folder)."""
    home = home or os.path.expanduser("~")
    found = {}
    for rc in rc_files:
        try:
            with open(home + rc[1:] if rc.startswith("~") else rc, encoding="utf-8", errors="replace") as f:
                text = f.read()
        except OSError:
            continue
        for m in ALIAS.finditer(text):
            d = m.group(4).replace("${HOME}", home).replace("$HOME", home)
            d = os.path.normpath(home + d[1:] if d.startswith("~") else d)
            if m.group(1) != "claude" and d != os.path.join(home, ".claude") and d not in found.values():
                found[m.group(1)] = d
    for name in sorted(os.listdir(home)) if os.path.isdir(home) else []:
        d = os.path.join(home, name)
        if (
            name.startswith(".claude-")
            and d not in found.values()
            and os.path.isdir(d)
            and any(os.path.isfile(os.path.join(d, f)) for f in (".credentials.json", ".claude.json"))
        ):
            found.setdefault(name[1:], d)
    return [ClaudeAccount(a, d) for a, d in found.items()]


_AGY_MEDIA = re.compile(r"\[Resource offloaded to (file://[^\]]+)\]")
_AGY_MIME = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
}
_AGY_ACTIONS = ("command", "write_file", "read_file", "read_url", "execute_url", "mcp", "unsandboxed")
_AGY_TOOL_MAP = {
    "Bash": "command",
    "Edit": "write_file",
    "Write": "write_file",
    "Read": "read_file",
    "WebFetch": "read_url",
    "WebSearch": "read_url",
}


def _agy_allow_rules(allow):
    """Turn chat-level allowed tool names into Antigravity `action(target)` rules and the set of granted actions."""
    rules, granted = [], set()
    for raw in allow or ():
        s = str(raw or "").strip()
        if not s:
            continue
        base = s.split("(", 1)[0].strip()
        if "(" in s and s.endswith(")") and base in _AGY_ACTIONS:
            rules.append(s)
            if s == f"{base}(*)":
                granted.add(base)
        elif base in _AGY_ACTIONS:
            rules.append(f"{base}(*)")
            granted.add(base)
        elif base in _AGY_TOOL_MAP:
            act = _AGY_TOOL_MAP[base]
            rules.append(f"{act}(*)")
            granted.add(act)
    return list(dict.fromkeys(rules)), granted


def _agy_layer_ids(output):
    """Layer ids in an Antigravity tool's output (which prefixes `Created At:` / `Completed At:` timestamps)."""
    if not isinstance(output, str):
        return layer_ids(output)
    lines = [
        line
        for line in output.splitlines()
        if not line.startswith(("Created At:", "Completed At:")) and not _AGY_MEDIA.fullmatch(line.strip())
    ]
    body = "\n".join(lines).strip()
    if body[:1] in "{[":
        try:
            return layer_ids(json.loads(body))
        except ValueError:
            pass
    out = set()
    for line in lines:
        s = line.strip()
        if s[:1] in "{[":
            layer_ids(s, out)
    return out


def _agy_output_images(output):
    """Images from an Antigravity tool's output: inline base64 or offloaded `[Resource offloaded to file://…]`."""
    out = result_images(output)
    if not isinstance(output, str):
        return out
    for uri in _AGY_MEDIA.findall(output):
        if len(out) >= 8:
            break
        path = urllib.request.url2pathname(urllib.parse.urlparse(uri).path)
        mime = _AGY_MIME.get(os.path.splitext(path)[1].lower())
        if not mime or not os.path.isfile(path):
            continue
        try:
            if os.path.getsize(path) > 20 * 1024 * 1024:
                continue
            with open(path, "rb") as f:
                data = base64.b64encode(f.read()).decode("ascii")
        except OSError:
            continue
        out.append({"type": mime, "data": data})
    return out


def _agy_model_window(slug):
    """Known context window sizes for Antigravity CLI models (`agy models` doesn't report them)."""
    s = slug.lower()
    if s.startswith("gemini-"):
        return 1_000_000
    if s.startswith("gpt-oss-120b"):
        return 128_000
    if s.startswith(("claude-opus-5", "claude-sonnet-5", "claude-fable-5")):
        return 1_000_000
    if s.startswith("claude-"):
        return 200_000
    return None


class Antigravity(Agent):
    id, name, binary = "antigravity", "Antigravity", "agy"
    SETTINGS = os.path.expanduser("~/.gemini/antigravity-cli/settings.json")
    EAGER_TOOLS = (
        "build",
        "apply_tokens",
        "get_nodes",
        "lint_frame",
        "styles",
        "variants",
        "lane",
        "propose",
        "inspect_document",
        "get_node",
        "set_properties",
        "run_command",
        "batch",
        "screenshot",
        "list_commands",
        "export",
        "select",
        "undo",
    )

    def config_files(self):
        return [self.SETTINGS]

    def allows(self):
        return True

    def system_in_prompt(self):
        return True

    def stdin_payload(self, prompt):
        return json.dumps({"event": "user", "message": {"content": prompt}}, ensure_ascii=False) + "\n"

    def cleanup(self, mcp_file):
        shutil.rmtree(mcp_file + ".d", ignore_errors=True)

    def models(self):
        try:
            out = subprocess.run(
                [self.path(), "models"],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=20,
                **NO_WINDOW,
            ).stdout
        except (OSError, subprocess.SubprocessError):
            return []
        items = []
        for line in out.splitlines():
            line = line.strip()
            if not line:
                continue
            if "\t" in line:
                slug, _, title = line.partition("\t")
            else:
                parts = re.split(r"\s{2,}", line, maxsplit=1)
                slug, title = parts[0], parts[1] if len(parts) > 1 else ""
            slug, title = slug.strip(), title.strip()
            if not slug or " " in slug:
                continue
            w = _agy_model_window(slug)
            items.append({"id": slug, "name": title or slug, **({"window": w} if w else {})})
        return items

    def _user_permissions(self):
        try:
            with open(self.SETTINGS, encoding="utf-8") as f:
                data = json.load(f)
            perms = data.get("permissions")
            return dict(perms) if isinstance(perms, dict) else {}
        except (OSError, ValueError):
            return {}

    def command(self, model, session, mcp_file, system, mode, allow=(), images=(), effort=None):
        with open(mcp_file, encoding="utf-8") as f:
            srv = json.load(f)["mcpServers"]["figcraft"]
        cfg_dir = mcp_file + ".d"
        agents_dir = os.path.join(cfg_dir, ".agents")
        os.makedirs(agents_dir, exist_ok=True)
        with open(os.path.join(agents_dir, "mcp_config.json"), "w", encoding="utf-8") as f:
            json.dump(
                {
                    "mcpServers": {
                        "figcraft": {
                            "command": srv["command"],
                            "args": srv["args"],
                            "timeoutSeconds": 600,
                            "tools": {t: {"eager": True} for t in self.EAGER_TOOLS},
                        }
                    }
                },
                f,
            )
        allow_rules, granted = _agy_allow_rules(allow)
        if mode == "figcraft":
            settings = {
                "agentMode": "",
                "toolPermission": "request-review",
                "artifactReviewPolicy": "always-proceed",
                "allowNonWorkspaceAccess": True,
                "permissions": {
                    "allow": sorted({"mcp(figcraft/*)", "read_file(*)", *allow_rules}),
                    "ask": [
                        f"{a}(*)"
                        for a in ("command", "write_file", "read_url", "execute_url")
                        if a not in granted
                    ],
                },
            }
        elif mode == "full":
            settings = {
                "artifactReviewPolicy": "always-proceed",
                "allowNonWorkspaceAccess": True,
            }
        else:
            user_perms = self._user_permissions()
            merged_allow = list(dict.fromkeys([*(user_perms.get("allow") or []), "mcp(figcraft/*)", *allow_rules]))
            perms = {**user_perms, "allow": merged_allow}
            if "ask" in user_perms and granted:
                perms["ask"] = [r for r in user_perms["ask"] if str(r).split("(", 1)[0] not in granted]
            settings = {
                "artifactReviewPolicy": "always-proceed",
                "allowNonWorkspaceAccess": True,
                "permissions": perms,
            }
        settings_file = os.path.join(cfg_dir, "settings.json")
        with open(settings_file, "w", encoding="utf-8") as f:
            json.dump(settings, f)
        cmd = [
            self.path(),
            "--input-format",
            "stream-json",
            "--output-format",
            "stream-json",
            "--add-dir",
            cfg_dir,
            "--settings",
            settings_file,
        ]
        if model:
            cmd += ["--model", model]
        if effort in EFFORTS and not (model and model.lower().endswith(f"-{effort}")):
            cmd += ["--effort", effort]
        if mode in ("figcraft", "full"):
            cmd.append("--disable-slash-commands")
        if mode == "full":
            cmd.append("--dangerously-skip-permissions")
        if session:
            cmd += ["--conversation", session]
        return cmd

    def parse(self, e, live=None):
        ev = e.get("event")
        if ev == "init":
            cid = e.get("conversation_id")
            return [{"kind": "session", "id": cid}] if cid else []
        if ev == "step_update":
            su = e.get("step_update") or {}
            st, state, idx = su.get("step_type"), su.get("state"), su.get("step_index")
            if st == "agent_response":
                out = []
                delta = su.get("text_delta") or ""
                key = ("agy_text", idx)
                if state == "ACTIVE":
                    if delta:
                        if live is not None:
                            live[key] = live.get(key, "") + delta
                        out.append({"kind": "delta", "text": delta})
                elif state == "DONE":
                    full = (live.pop(key, "") if live is not None else "") + delta
                    if full.strip():
                        if live is not None:
                            live["_said"] = True
                        out.append({"kind": "text", "text": full})
                    u = su.get("usage")
                    if isinstance(u, dict) and any(
                        u.get(k) for k in ("input_tokens", "output_tokens", "cache_read_tokens", "cache_write_tokens")
                    ):
                        inp = u.get("input_tokens", 0)
                        cached = u.get("cache_read_tokens", 0)
                        cw = u.get("cache_write_tokens", 0)
                        if live is not None:
                            live["_usage"] = True
                        out.append(
                            {
                                "kind": "usage",
                                "input": inp,
                                "output": u.get("output_tokens", 0),
                                "cacheRead": cached,
                                "cacheWrite": cw,
                                "turns": 1,
                                "context": inp + cached + cw,
                            }
                        )
                return out
            if st == "tool":
                ti = su.get("tool_info") or {}
                raw = su.get("tool_name") or ti.get("name")
                if not raw:
                    return []
                args = ti.get("parameters") if isinstance(ti.get("parameters"), dict) else {}
                sid = f"s{idx}" if idx is not None else str(raw)
                step = step_start(sid, raw, args)
                if state == "ACTIVE":
                    return [step]
                if state in ("DONE", "ERROR", "CANCELED"):
                    bad = state != "DONE" or bool(ti.get("error"))
                    step["status"] = "error" if bad else "ok"
                    output = ti.get("output")
                    if not bad and output is None and live is not None:
                        live.setdefault("_empty_tools", []).append(sid)
                    if step["mut"]:
                        step["ids"] = sorted(set(step["ids"]) | _agy_layer_ids(output))
                    images = _agy_output_images(output)
                    if images:
                        step["images"] = images
                    return [step]
            return []
        if ev == "result":
            r = e.get("result") or {}
            out = []
            cid = r.get("conversation_id")
            if cid:
                out.append({"kind": "session", "id": cid})
            resp = r.get("response") or ""
            if isinstance(resp, str) and resp.strip() and not (live and live.get("_said")):
                out.append({"kind": "text", "text": resp})
            u = r.get("usage")
            if (
                isinstance(u, dict)
                and not (live and live.get("_usage"))
                and r.get("num_turns", 1) <= 1
                and any(u.get(k) for k in ("input_tokens", "output_tokens", "cache_read_tokens", "cache_write_tokens"))
            ):
                inp = u.get("input_tokens", 0)
                cached = u.get("cache_read_tokens", 0)
                cw = u.get("cache_write_tokens", 0)
                out.append(
                    {
                        "kind": "usage",
                        "input": inp,
                        "output": u.get("output_tokens", 0),
                        "cacheRead": cached,
                        "cacheWrite": cw,
                        "turns": r.get("num_turns") or 1,
                        "context": inp + cached + cw,
                    }
                )
            done = {"kind": "done"}
            status = r.get("status")
            if r.get("error") or (status and status != "SUCCESS"):
                done["error"] = short(r.get("error") or status or tr("ошибка"), 300)
            denied = [
                {"tool": d["action"], "label": d.get("display_name") or d["action"]}
                for d in r.get("denied_actions") or []
                if isinstance(d, dict) and d.get("action")
            ]
            if denied:
                if live is not None:
                    for sid in live.pop("_empty_tools", ()):
                        out.append({"kind": "step", "id": sid, "status": "error", "ids": []})
                done["denied"] = denied
            out.append(done)
            return out
        return []


AGENTS = {a.id: a for a in (Claude(), *claude_accounts(), Codex(), Antigravity(), Pi())}


def detect_all(agent_map=None):
    """Probe every agent's CLI version and model list in parallel, deduplicating version checks by binary path."""
    items = list((AGENTS if agent_map is None else agent_map).values())
    if not items:
        return []
    if len(items) == 1 and not (isinstance(items[0], Agent) and type(items[0]).info is Agent.info):
        return [items[0].info()]
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(8, max(2, len(items) * 2))) as pool:
        ver_futures = {}
        tasks = []
        for a in items:
            if isinstance(a, Agent) and type(a).info is Agent.info:
                p = a.path()
                if p:
                    if p not in ver_futures:
                        ver_futures[p] = pool.submit(a.version)
                    tasks.append(("agent", a, p, ver_futures[p], pool.submit(a.models)))
                else:
                    tasks.append(("missing", a, None, None, None))
            else:
                tasks.append(("custom", a, None, pool.submit(a.info), None))
        out = []
        for kind, a, p, f_ver, f_models in tasks:
            if kind == "custom":
                out.append(f_ver.result())
            elif kind == "missing":
                out.append({
                    "id": a.id,
                    "name": a.name,
                    "path": None,
                    "ok": False,
                    "version": "",
                    "models": [],
                    "allows": a.allows(),
                    "account": a.account(),
                })
            else:
                out.append({
                    "id": a.id,
                    "name": a.name,
                    "path": p,
                    "ok": True,
                    "version": f_ver.result(),
                    "models": f_models.result(),
                    "allows": a.allows(),
                    "account": a.account(),
                })
        return out


def stamp():
    """What the model lists come from — each CLI and its config, as path, modification time and size. The same
    stamp, the same lists: a CLI updated or a model added to a config changes it."""
    out = []
    for a in AGENTS.values():
        for p in (a.path(), *a.config_files()):
            try:
                st = os.stat(p) if p else None
            except OSError:
                st = None
            out.append((p, st.st_mtime_ns, st.st_size) if st else (p, 0, -1))
    return out
