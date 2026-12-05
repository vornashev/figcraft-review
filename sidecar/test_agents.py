"""python3 -m unittest sidecar/test_agents.py — the agents' JSON lines as chat events (samples from real runs)."""
import http.server
import json
import os
import subprocess
import sys
import tempfile
import threading
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "agent"))
import agents  # noqa: E402
from agents import AGENTS, changes_design, claude_accounts, layer_ids, tool_label  # noqa: E402
import bridge  # noqa: E402
from texts import tr  # noqa: E402
os.environ.setdefault("FIGCRAFT_REVIEW_LANG", "ru")  # the texts below are the Russian ones


class Parse(unittest.TestCase):
    def test_claude(self):
        p = AGENTS["claude"].parse
        self.assertEqual(p({"type": "system", "subtype": "init", "session_id": "s1"}), [{"kind": "session", "id": "s1"}])
        out = p({"type": "assistant", "message": {"content": [
            {"type": "text", "text": "Смотрю"},
            {"type": "tool_use", "id": "t1", "name": "mcp__figcraft__batch", "input": {"label": "Review UX", "commands": []}}]}})
        self.assertEqual(out, [{"kind": "text", "text": "Смотрю"},
                               {"kind": "step", "id": "t1", "label": "batch · Review UX", "status": "run", "mut": False, "ids": []}])
        self.assertEqual(p({"type": "user", "message": {"content": [{"type": "tool_result", "tool_use_id": "t1", "is_error": True}]}}),
                         [{"kind": "step", "id": "t1", "status": "error", "ids": []}])
        res = p({"type": "user", "message": {"content": [{"type": "tool_result", "tool_use_id": "t2",
                                                           "content": [{"type": "text", "text": '{"created": [{"id": 41}]}'}]}]}})
        self.assertEqual(res[0]["ids"], [41])
        shot = p({"type": "user", "message": {"content": [{"type": "tool_result", "tool_use_id": "t3", "content": [
            {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": "iVBO"}}]}]}})
        self.assertEqual(shot[0]["images"], [{"type": "image/png", "data": "iVBO"}])
        pi = AGENTS["pi"].parse({"type": "tool_execution_end", "toolCallId": "t4", "result": {"content": [
            {"type": "image", "data": "R0lG", "mimeType": "image/gif"}]}})
        self.assertEqual(pi[0]["images"], [{"type": "image/gif", "data": "R0lG"}])
        delta = {"type": "stream_event", "event": {"type": "content_block_delta", "delta": {"type": "text_delta", "text": "См"}}}
        self.assertEqual(p(delta), [{"kind": "delta", "text": "См"}])
        self.assertEqual(p({"type": "user", "message": {"content": "plain"}}), [])
        done = p({"type": "result", "session_id": "s1", "total_cost_usd": 0.01, "is_error": True, "result": "limit"})
        self.assertEqual(done[-1], {"kind": "done", "cost": 0.01, "error": "limit"})
        denied = p({"type": "result", "permission_denials": [{"tool_name": "Bash", "tool_input": {"command": "ls"}}]})
        self.assertEqual(denied[-1]["denied"], [{"tool": "Bash", "label": "Bash · ls"}])
        usage = p({"type": "result", "num_turns": 2, "modelUsage": {"m": {"contextWindow": 1000000}}, "usage": {
            "input_tokens": 3, "output_tokens": 50, "cache_read_input_tokens": 900, "cache_creation_input_tokens": 400,
            "iterations": [{"input_tokens": 1, "cache_creation_input_tokens": 300},
                           {"input_tokens": 2, "cache_read_input_tokens": 900, "cache_creation_input_tokens": 100}]}})[1]
        self.assertEqual(usage, {"kind": "usage", "input": 3, "output": 50, "cacheRead": 900, "cacheWrite": 400,
                                 "turns": 2, "context": 1002, "window": 1000000, "requests": [
                                     {"input": 1, "output": 0, "cacheRead": 0, "cacheWrite": 300, "context": 301},
                                     {"input": 2, "output": 0, "cacheRead": 900, "cacheWrite": 100, "context": 1002},
                                 ]})
        # Live per-step progress when live dict is passed; omitted when live is None
        msg_with_usage = {"type": "assistant", "message": {"content": [], "usage": {
            "input_tokens": 50, "cache_read_input_tokens": 10000, "cache_creation_input_tokens": 2400, "output_tokens": 320}}}
        self.assertEqual(p(msg_with_usage), [])
        self.assertEqual(p(msg_with_usage, {}), [{"kind": "progress", "context": 12450, "output": 320}])

    def test_codex(self):
        p = AGENTS["codex"].parse
        self.assertEqual(p({"type": "thread.started", "thread_id": "x"}), [{"kind": "session", "id": "x"}])
        cmd = {"id": "i1", "type": "command_execution", "command": "/usr/bin/bash -lc 'echo hi'", "exit_code": None}
        self.assertEqual(p({"type": "item.started", "item": cmd})[0]["label"], "shell · echo hi")
        self.assertEqual(p({"type": "item.completed", "item": cmd | {"exit_code": 1}})[0]["status"], "error")
        self.assertEqual(p({"type": "item.completed", "item": {"type": "agent_message", "text": "готово"}}),
                         [{"kind": "text", "text": "готово"}])
        self.assertEqual(p({"type": "item.completed", "item": {"type": "reasoning", "text": "…"}}), [])
        self.assertEqual(p({"type": "turn.failed", "error": {"message": "нет доступа"}}), [{"kind": "done", "error": "нет доступа"}])
        self.assertEqual(p({"type": "turn.completed", "usage": {"input_tokens": 1000, "cached_input_tokens": 800, "output_tokens": 30}}),
                         [{"kind": "usage", "input": 200, "output": 30, "cacheRead": 800, "cacheWrite": 0}, {"kind": "done"}])

    def test_pi(self):
        p = AGENTS["pi"].parse
        self.assertEqual(p({"type": "session", "id": "p1"}), [{"kind": "session", "id": "p1"}])
        start = p({"type": "tool_execution_start", "toolCallId": "c1", "toolName": "mcp",
                   "args": {"tool": "figcraft_inspect_document", "server": "figcraft", "args": {}}})
        self.assertEqual(start, [{"kind": "step", "id": "c1", "label": "inspect_document", "status": "run", "mut": False, "ids": []}])
        self.assertEqual(p({"type": "message_end", "message": {"role": "assistant", "content": [
            {"type": "toolCall", "name": "bash"}, {"type": "text", "text": "ок"}]}}), [{"kind": "text", "text": "ок"}])
        self.assertEqual(p({"type": "message_end", "message": {"role": "user", "content": [{"type": "text", "text": "q"}]}}), [])
        self.assertEqual(p({"type": "message_end", "message": {"role": "assistant", "content": [], "usage": {
            "input": 10, "output": 5, "cacheRead": 90, "cacheWrite": 0, "cost": {"total": 0.1}}}}),
            [{"kind": "usage", "input": 10, "output": 5, "cacheRead": 90, "cacheWrite": 0, "turns": 1, "context": 100, "cost": 0.1}])
        self.assertEqual(p({"type": "agent_end"}), [{"kind": "done"}])
        self.assertEqual(p({"type": "message_end", "message": {"role": "assistant", "content": [], "stopReason": "error",
                            "errorMessage": "Upstream error from GMICloud: Upstream tool call has missing required arguments"}}),
                         [{"kind": "done", "error": "Upstream error from GMICloud: Upstream tool call has missing required arguments"}])

    def test_antigravity(self):
        agy = AGENTS["antigravity"]
        live = {}
        self.assertEqual(
            agy.parse({"event": "init", "conversation_id": "c1", "init": {"model": "gemini-4-neon-high"}}, live),
            [{"kind": "session", "id": "c1"}],
        )
        # Streaming response across ACTIVE + DONE with per-request usage (cacheRead separate from input)
        self.assertEqual(
            agy.parse({"event": "step_update", "step_update": {
                "step_index": 1, "state": "ACTIVE", "step_type": "agent_response", "text_delta": "Смотрю"}}, live),
            [{"kind": "delta", "text": "Смотрю"}],
        )
        done_resp = agy.parse({"event": "step_update", "step_update": {
            "step_index": 1, "state": "DONE", "step_type": "agent_response", "text_delta": " макет\n",
            "usage": {"input_tokens": 278, "output_tokens": 12, "thinking_tokens": 8, "cache_read_tokens": 30214,
                      "cache_write_tokens": 500}}}, live)
        self.assertEqual(done_resp, [
            {"kind": "text", "text": "Смотрю макет\n"},
            {"kind": "usage", "input": 278, "output": 12, "cacheRead": 30214, "cacheWrite": 500, "turns": 1, "context": 30992},
        ])
        # Checkpoint step is ignored so it doesn't clobber context or add fake turns
        self.assertEqual(
            agy.parse({"event": "step_update", "step_update": {
                "step_index": 2, "state": "DONE", "step_type": "checkpoint",
                "usage": {"input_tokens": 116, "output_tokens": 7}}}, live),
            [],
        )
        # Eager FigCraft tool: start + completion with timestamps and JSON layer ids
        start = agy.parse({"event": "step_update", "step_update": {
            "step_index": 3, "state": "ACTIVE", "step_type": "tool", "tool_name": "mcp_figcraft_build",
            "tool_info": {"name": "mcp_figcraft_build", "parameters": {"label": "Hero", "tree": {}}}}}, live)
        self.assertEqual(start, [{"kind": "step", "id": "s3", "label": "build · Hero", "status": "run", "mut": True, "ids": []}])
        end = agy.parse({"event": "step_update", "step_update": {
            "step_index": 3, "state": "DONE", "step_type": "tool", "tool_name": "mcp_figcraft_build",
            "tool_info": {"name": "mcp_figcraft_build", "parameters": {"label": "Hero"},
                          "output": 'Created At: 2026-11-25T11:23:25+03:00\nCompleted At: 2026-11-25T11:23:25+03:00\n{"created":[{"id":41}]}'}}}, live)
        self.assertEqual(end, [{"kind": "step", "id": "s3", "label": "build · Hero", "status": "ok", "mut": True, "ids": [41]}])
        # Offloaded screenshot image in tool output
        with tempfile.TemporaryDirectory() as d:
            png = os.path.join(d, "media_0.png")
            with open(png, "wb") as f:
                f.write(b"\x89PNG\r\n\x1a\n")
            uri = "file://" + ("/" if not png.startswith("/") else "") + png.replace("\\", "/")
            shot = agy.parse({"event": "step_update", "step_update": {
                "step_index": 4, "state": "DONE", "step_type": "tool", "tool_name": "mcp_figcraft_screenshot",
                "tool_info": {"name": "mcp_figcraft_screenshot",
                              "output": f"Created At: x\nCompleted At: x\n[Resource offloaded to {uri}]"}}}, live)
        self.assertEqual(shot[0]["images"], [{"type": "image/png", "data": "iVBORw0KGgo="}])
        # Lazy MCP tool via call_mcp_tool (FigCraft vs non-FigCraft)
        lazy = agy.parse({"event": "step_update", "step_update": {
            "step_index": 5, "state": "ACTIVE", "step_type": "tool", "tool_name": "call_mcp_tool",
            "tool_info": {"name": "call_mcp_tool", "parameters": {
                "ServerName": "figcraft", "ToolName": "set_properties", "Arguments": {"ids": [4], "props": {}}}}}}, live)
        self.assertEqual(lazy, [{"kind": "step", "id": "s5", "label": "set_properties", "status": "run", "mut": True, "ids": [4]}])
        other = agy.parse({"event": "step_update", "step_update": {
            "step_index": 6, "state": "ACTIVE", "step_type": "tool", "tool_name": "call_mcp_tool",
            "tool_info": {"name": "call_mcp_tool", "parameters": {
                "ServerName": "github", "ToolName": "get_issue", "Arguments": {"id": 5}}}}}, live)
        self.assertEqual(other, [{"kind": "step", "id": "s6", "label": "github:get_issue · 5", "status": "run", "mut": False, "ids": []}])
        # Built-in shell run_command does not count as design mutation; read_file detects SKILL.md
        sh = agy.parse({"event": "step_update", "step_update": {
            "step_index": 7, "state": "ACTIVE", "step_type": "tool", "tool_name": "run_command",
            "tool_info": {"name": "run_command", "parameters": {"CommandLine": "echo hi"}}}}, live)
        self.assertEqual(sh, [{"kind": "step", "id": "s7", "label": "run_command · echo hi", "status": "run", "mut": False, "ids": []}])
        rf = agy.parse({"event": "step_update", "step_update": {
            "step_index": 8, "state": "ACTIVE", "step_type": "tool", "tool_name": "read_file",
            "tool_info": {"name": "read_file", "parameters": {"Path": "/x/skills/better-ui/SKILL.md"}}}}, live)
        self.assertEqual(rf[0]["label"], "read_file · SKILL.md")
        self.assertEqual(rf[0]["skill"], "better-ui")
        vf = agy.parse({"event": "step_update", "step_update": {
            "step_index": 81, "state": "ACTIVE", "step_type": "tool", "tool_name": "view_file",
            "tool_info": {"name": "view_file", "parameters": {"AbsolutePath": "/x/DESIGN.md"}}}}, live)
        self.assertEqual(vf[0]["label"], "view_file · DESIGN.md")
        wf = agy.parse({"event": "step_update", "step_update": {
            "step_index": 82, "state": "ACTIVE", "step_type": "tool", "tool_name": "write_to_file",
            "tool_info": {"name": "write_to_file", "parameters": {"TargetFile": "/x/tokens.json"}}}}, live)
        self.assertEqual(wf[0]["label"], "write_to_file · tokens.json")
        # Tool failure
        err = agy.parse({"event": "step_update", "step_update": {
            "step_index": 9, "state": "ERROR", "step_type": "tool", "tool_name": "mcp_figcraft_batch",
            "tool_info": {"name": "mcp_figcraft_batch", "error": {"type": "TOOL_ERROR", "message": "boom"}}}}, live)
        self.assertEqual(err[0]["status"], "error")
        # Result after streamed text doesn't duplicate text or cumulative usage
        res = agy.parse({"event": "result", "result": {
            "conversation_id": "c1", "status": "SUCCESS", "response": "Смотрю макет\n", "num_turns": 2,
            "usage": {"input_tokens": 9999, "output_tokens": 99, "cache_read_tokens": 99999}}}, live)
        self.assertEqual(res, [{"kind": "session", "id": "c1"}, {"kind": "done"}])
        # Result with denied actions flips preceding output-less DONE tool to error
        deny_live = {}
        agy.parse({"event": "step_update", "step_update": {
            "step_index": 2, "state": "DONE", "step_type": "tool", "tool_name": "run_command",
            "tool_info": {"name": "run_command", "parameters": {"CommandLine": "echo hi"}}}}, deny_live)
        denied = agy.parse({"event": "result", "result": {
            "conversation_id": "c2", "status": "SUCCESS", "response": "",
            "denied_actions": [{"action": "command", "display_name": "Bash"}]}}, deny_live)
        self.assertEqual(denied, [
            {"kind": "session", "id": "c2"},
            {"kind": "step", "id": "s2", "status": "error", "ids": []},
            {"kind": "done", "denied": [{"tool": "command", "label": "Bash"}]},
        ])
        failed = agy.parse({"event": "result", "result": {
            "conversation_id": "", "status": "ERROR", "response": "", "error": "invalid model"}}, {})
        self.assertEqual(failed, [{"kind": "done", "error": "invalid model"}])

    def test_antigravity_command_models_and_cleanup(self):
        agy = AGENTS["antigravity"]
        self.assertTrue(agy.allows())
        self.assertTrue(agy.system_in_prompt())
        self.assertEqual(json.loads(agy.stdin_payload("привет")), {"event": "user", "message": {"content": "привет"}})
        with tempfile.TemporaryDirectory() as d:
            mcp = os.path.join(d, "m.json")
            with open(mcp, "w", encoding="utf-8") as f:
                json.dump({"mcpServers": {"figcraft": {"command": "/usr/bin/python3", "args": ["bridge.py", "--doc", "k"]}}}, f)
            # figcraft mode with session and granted permissions
            cmd = agy.command("gemini-4-neon-high", "c1", mcp, "sys", "figcraft", allow=["command", "Edit"])
            self.assertEqual(cmd[cmd.index("--input-format") + 1], "stream-json")
            self.assertEqual(cmd[cmd.index("--output-format") + 1], "stream-json")
            self.assertEqual(cmd[cmd.index("--model") + 1], "gemini-4-neon-high")
            self.assertEqual(cmd[cmd.index("--conversation") + 1], "c1")
            self.assertIn("--disable-slash-commands", cmd)
            self.assertNotIn("--dangerously-skip-permissions", cmd)
            cfg_dir = cmd[cmd.index("--add-dir") + 1]
            with open(os.path.join(cfg_dir, ".agents", "mcp_config.json"), encoding="utf-8") as f:
                mc = json.load(f)["mcpServers"]["figcraft"]
            self.assertEqual((mc["command"], mc["args"]), ("/usr/bin/python3", ["bridge.py", "--doc", "k"]))
            self.assertTrue(mc["tools"]["build"]["eager"])
            self.assertNotIn("delete_nodes", mc["tools"])
            with open(cmd[cmd.index("--settings") + 1], encoding="utf-8") as f:
                st = json.load(f)
            self.assertEqual(st["toolPermission"], "request-review")
            self.assertIn("mcp(figcraft/*)", st["permissions"]["allow"])
            self.assertIn("command(*)", st["permissions"]["allow"])
            self.assertIn("write_file(*)", st["permissions"]["allow"])
            self.assertEqual(st["permissions"]["ask"], ["read_url(*)", "execute_url(*)"])
            # terminal mode preserves user's own permissions from SETTINGS
            user_settings = os.path.join(d, "user_settings.json")
            with open(user_settings, "w", encoding="utf-8") as f:
                json.dump({"permissions": {"allow": ["command(git)"], "deny": ["command(rm -rf)"]}}, f)
            orig_settings = agy.SETTINGS
            agy.SETTINGS = user_settings
            try:
                term = agy.command("", None, mcp, "sys", "terminal")
                self.assertNotIn("--model", term)
                self.assertNotIn("--disable-slash-commands", term)
                self.assertNotIn("--dangerously-skip-permissions", term)
                with open(term[term.index("--settings") + 1], encoding="utf-8") as f:
                    tst = json.load(f)
                self.assertEqual(tst["permissions"]["allow"], ["command(git)", "mcp(figcraft/*)"])
                self.assertEqual(tst["permissions"]["deny"], ["command(rm -rf)"])
            finally:
                agy.SETTINGS = orig_settings
            # full mode
            full = agy.command("gemini-4-neon-high", None, mcp, "sys", "full")
            self.assertIn("--dangerously-skip-permissions", full)
            self.assertIn("--disable-slash-commands", full)
            # cleanup removes the temp dir
            self.assertTrue(os.path.isdir(cfg_dir))
            agy.cleanup(mcp)
            self.assertFalse(os.path.exists(cfg_dir))
        # models() parses tab-separated and space-separated output
        orig_run = subprocess.run
        orig_path = agy.path
        agy.path = lambda: "/usr/bin/agy"
        subprocess.run = lambda *a, **kw: type("R", (), {
            "stdout": (
                "gemini-4-neon-high\tGemini 4 Neon (High)\n"
                "gemini-3.8-flash-low   Gemini 3.8 Flash (Low)\n"
                "claude-opus-5-5-high   Claude Opus 5.5 (High)\n"
                "gpt-oss-120b-medium   GPT-OSS 120B (Medium)\n"
            )
        })()
        try:
            self.assertEqual(agy.models(), [
                {"id": "gemini-4-neon-high", "name": "Gemini 4 Neon (High)", "window": 1_000_000},
                {"id": "gemini-3.8-flash-low", "name": "Gemini 3.8 Flash (Low)", "window": 1_000_000},
                {"id": "claude-opus-5-5-high", "name": "Claude Opus 5.5 (High)", "window": 1_000_000},
                {"id": "gpt-oss-120b-medium", "name": "GPT-OSS 120B (Medium)", "window": 128_000},
            ])
        finally:
            subprocess.run = orig_run
            agy.path = orig_path

    def test_pi_free_and_unknown_cost(self):
        p = AGENTS["pi"].parse
        for usage, cost in (({"input": 10}, None), ({"input": 10, "cost": {"total": 0}}, 0)):
            event = p({"type": "message_end", "message": {"role": "assistant", "usage": usage}})[0]
            self.assertEqual(event.get("cost"), cost)
            self.assertEqual("cost" in event, cost is not None)

    def test_parse_context_window(self):
        self.assertEqual(agents.parse_context_window("65.5K"), 65500)
        self.assertEqual(agents.parse_context_window("1.0M"), 1000000)
        self.assertEqual(agents.parse_context_window("128K"), 128000)
        self.assertEqual(agents.parse_context_window(500000), 500000)
        self.assertIsNone(agents.parse_context_window("?"))

    def test_pi_gets_figcraft_tools_of_their_own(self):
        import json
        import tempfile
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
            json.dump({"mcpServers": {"figcraft": {"command": "py", "args": ["bridge.py"]}}}, f)
        try:
            c = AGENTS["pi"].command("openrouter/m", None, f.name, "sys", "figcraft")
            with open(f.name) as g:
                self.assertTrue(json.load(g)["mcpServers"]["figcraft"]["directTools"])
        finally:
            os.unlink(f.name)
        self.assertEqual(c[c.index("--tools") + 1], "read,grep,find,ls,mcp,figcraft_*")
        self.assertEqual(c[c.index("--exclude-tools") + 1], "mcp__figcraft")
        self.assertEqual(AGENTS["pi"].parse({"type": "tool_execution_start", "toolCallId": "c2", "toolName": "figcraft_set_properties",
                                             "args": {"ids": [4], "props": {}}}),
                         [{"kind": "step", "id": "c2", "label": "set_properties", "status": "run", "mut": True, "ids": [4]}])

    def test_changes(self):
        self.assertFalse(changes_design("mcp__figcraft__get_node", {"id": 3}))
        self.assertFalse(changes_design("mcp__figcraft__get_nodes", {"ids": [3, 4]}))
        self.assertFalse(changes_design("mcp__figcraft__lint_frame", {"id": 3}))
        self.assertFalse(changes_design("mcp__figcraft__styles", {"query": "dark"}))
        self.assertTrue(changes_design("mcp__figcraft__apply_tokens", {"style": "cobalt"}))
        self.assertFalse(changes_design("Read", {"file_path": "x"}))
        self.assertTrue(changes_design("mcp__figcraft__set_properties", {"ids": [3]}))
        self.assertFalse(changes_design("mcp__figcraft__run_command", {"command": "variable.list"}))
        self.assertTrue(changes_design("mcp__figcraft__batch", {"commands": [{"command": "page.list"}, {"command": "node.reparent"}]}))
        self.assertTrue(changes_design("mcp", {"tool": "figcraft_create_node", "args": {}}))
        self.assertEqual(layer_ids({"ids": [1, 2], "x": {"parent": 7, "id": True}, "s": '[{"id": 9}]'}), {1, 2, 7, 9})
        step = AGENTS["claude"].parse({"type": "assistant", "message": {"content": [
            {"type": "tool_use", "id": "t", "name": "mcp__figcraft__set_properties", "input": {"ids": [5], "props": {}}}]}})
        self.assertEqual((step[0]["mut"], step[0]["ids"]), (True, [5]))

    def test_labels_and_commands(self):
        self.assertEqual(tool_label("Read", {"file_path": "/a/b/lib.py"}), "Read · lib.py")
        self.assertEqual(tool_label("mcp__figcraft__screenshot", {}), "screenshot")
        self.assertEqual(AGENTS["codex"].title("gpt-6.1-sol"), "GPT-6.1 Sol")
        c = AGENTS["claude"].command("claude-opus-5-5", "s1", "/tmp/m.json", "sys", "figcraft")
        self.assertEqual(c[c.index("--resume") + 1], "s1")
        self.assertIn("mcp__figcraft", c)
        self.assertIn("--include-partial-messages", c)
        self.assertEqual(c[c.index("--permission-mode") + 1], "default")
        self.assertEqual(c[c.index("--tools") + 1:c.index("--allowedTools")], ["Bash", "Edit", "Glob", "Grep", "Read", "Write"])
        self.assertIn("--disable-slash-commands", c)
        c = AGENTS["claude"].command("m", None, "/tmp/m.json", "sys", "figcraft", allow=["Bash", "WebFetch(domain:a.b)"])
        self.assertIn("Bash", c[c.index("--allowedTools") + 1:])
        self.assertIn("WebFetch", c[c.index("--tools") + 1:c.index("--allowedTools")], "a granted tool has to exist too")
        t = AGENTS["claude"].command("m", None, "/tmp/m.json", "sys", "terminal")
        self.assertFalse({"--allowedTools", "--tools", "--disable-slash-commands"} & set(t))
        self.assertNotIn("--dangerously-skip-permissions", t)
        full = AGENTS["claude"].command("m", None, "/tmp/m.json", "sys", "full")
        self.assertIn("--dangerously-skip-permissions", full, "full access never stops the turn to ask")
        self.assertIn("--disable-slash-commands", full, "avoid unrelated slash-skill prompt tax in full mode")
        self.assertIn("--tools", full, "scope built-in tools to prevent ToolSearch deferral")
        self.assertNotIn("--permission-mode", full)
        with tempfile.TemporaryDirectory() as d:
            mcp = os.path.join(d, "m.json")
            with open(mcp, "w", encoding="utf-8") as f:
                json.dump({"mcpServers": {"figcraft": {"command": "/usr/bin/python3", "args": ["bridge.py", "--doc", "k"]}}}, f)
            x = AGENTS["codex"].command("gpt-6-luna", "t1", mcp, "sys", "figcraft")
            y = AGENTS["codex"].command("gpt-6-luna", None, mcp, "sys", "figcraft", images=["/tmp/a.png"])
            z = AGENTS["codex"].command("gpt-6-luna", None, mcp, "sys", "full")
        self.assertIn('mcp_servers.figcraft.args=["bridge.py", "--doc", "k"]', x)
        self.assertEqual(x[1:4], ["exec", "resume", "t1"])
        self.assertNotIn("-s", x, "`codex exec resume` has no -s")
        self.assertIn('sandbox_mode="read-only"', x)
        self.assertIn('mcp_servers.figcraft.default_tools_approval_mode="approve"', x,
                      "approval_policy never refuses the tools that write unless they are approved up front")
        self.assertEqual(x[-1], "-")
        self.assertEqual(y[y.index("-i") + 1], "/tmp/a.png")
        self.assertIn('sandbox_mode="danger-full-access"', z)

    def test_skills_reach_every_agent_the_same_way(self):
        import tempfile
        mcp = os.path.join(tempfile.mkdtemp(), "m.json")
        with open(mcp, "w") as f:
            f.write('{"mcpServers": {"figcraft": {"command": "py", "args": []}}}')
        for a in ("claude", "pi", "antigravity"):
            c = AGENTS[a].command("m", None, mcp, "sys", "figcraft")
            AGENTS[a].cleanup(mcp)
            self.assertFalse({"--plugin-dir", "--skill"} & set(c), "skills come in the prompt, not as flags")
        step = AGENTS["claude"].parse({"type": "assistant", "message": {"content": [
            {"type": "tool_use", "id": "r", "name": "Read", "input": {"file_path": "/x/skills/better-ui/SKILL.md"}}]}})[0]
        self.assertEqual(step["skill"], "better-ui")
        step = AGENTS["codex"].parse({"type": "item.started", "item": {"id": "c", "type": "command_execution",
                                                                     "command": "cat /s/better-layout/SKILL.md"}})[0]
        self.assertEqual(step["skill"], "better-layout")
        self.assertNotIn("skill", AGENTS["claude"].parse({"type": "assistant", "message": {"content": [
            {"type": "tool_use", "id": "r", "name": "Read", "input": {"file_path": "/x/README.md"}}]}})[0])

    def test_claude_accounts(self):
        with tempfile.TemporaryDirectory() as home:
            for d, f in ((".claude-second", ".credentials.json"), (".claude-work", ".claude.json"), (".claude-empty", None)):
                os.makedirs(os.path.join(home, d))
                if f:
                    open(os.path.join(home, d, f), "w", encoding="utf-8").close()
            rc = os.path.join(home, ".bashrc")
            with open(rc, "w", encoding="utf-8") as f:
                f.write("alias ll='ls -l'\nalias claude-2='CLAUDE_CONFIG_DIR=\"$HOME/.claude-second\" claude'\n"
                        "alias claude='claude --verbose'\n")
            accs = {a.id: a for a in claude_accounts([rc], home)}
            self.assertEqual(list(accs), ["claude:claude-2", "claude:claude-work"], "the alias names its folder; others by name")
            a = accs["claude:claude-2"]
            self.assertEqual((a.name, a.env(), a.account()), ("Claude Code · claude-2",
                             {"CLAUDE_CONFIG_DIR": os.path.join(home, ".claude-second")}, os.path.join(home, ".claude-second")))
            self.assertEqual(a.command("m", None, "/tmp/m.json", "sys", "figcraft")[1:3], ["-p", "--output-format"])
        self.assertEqual(AGENTS["claude"].env(), {"CLAUDE_CONFIG_DIR": None}, "the default login even under claude-2")


class Writing(unittest.TestCase):
    def test_a_call_shows_as_it_is_written(self):
        """Claude streams a tool call's arguments: the step starts with the call, and its label follows the tree."""
        claude, live, W = AGENTS["claude"], {}, tr("пишу")
        agents.WRITING_EVERY = 0  # every piece

        def ev(event, **kw):
            return claude.parse({"type": "stream_event", "event": event, **kw}, live)
        start = ev({"type": "content_block_start", "index": 1,
                    "content_block": {"type": "tool_use", "id": "tu1", "name": "mcp__figcraft__build", "input": {}}})
        self.assertEqual(start, [{"kind": "step", "id": "tu1", "label": "build", "status": "run", "mut": False, "ids": []}])
        piece = lambda s: ev({"type": "content_block_delta", "index": 1, "delta": {"type": "input_json_delta", "partial_json": s}})  # noqa: E731
        self.assertEqual(piece('{"label": "Home", "tree": {"name": "Home", "children": [{"name": "Hero", "placeholder": true}, '),
                         [{"kind": "step", "id": "tu1", "label": f"build · {W} · Home › Hero · {tr('слоёв: {n}', n=2)}", "status": "run",
                           "mut": False, "ids": []}])
        self.assertEqual(piece(" "), [], "nothing new: no event")
        self.assertIn(f"Hero › Footer · {tr('слоёв: {n}', n=3)}", piece('{"name": "Footer", "properties": {"A": 1}}')[0]["label"])
        self.assertEqual(ev({"type": "content_block_stop", "index": 1}), [])
        self.assertEqual(live, {})
        self.assertEqual(ev({"type": "content_block_start", "index": 0, "content_block": {"type": "text"}}), [])
        self.assertEqual(ev({"type": "content_block_start", "index": 2, "content_block": {"type": "tool_use", "id": "tu2", "name": "x"}},
                            parent_tool_use_id="sub"), [], "a subagent's calls aren't the turn's")
        ev({"type": "content_block_start", "index": 3, "content_block": {"type": "tool_use", "id": "tu3", "name": "mcp__figcraft__batch"}})
        out = ev({"type": "content_block_delta", "index": 3, "delta": {"type": "input_json_delta",
                                                                      "partial_json": '{"commands": [{"command": "a"}, {"command": "b"'}})
        self.assertEqual(out[0]["label"], f"batch · {W} · {tr('команд: {n}', n=2)}")
        ev({"type": "content_block_start", "index": 4, "content_block": {"type": "tool_use", "id": "tu4", "name": "Read"}})
        self.assertEqual(ev({"type": "content_block_delta", "index": 4, "delta": {"type": "input_json_delta", "partial_json": '{"a'}}), [],
                         "other tools wait for the call")
        self.assertEqual(claude.parse({"type": "stream_event", "event": {"type": "content_block_start", "index": 1,
                         "content_block": {"type": "tool_use", "id": "x", "name": "y"}}}), [], "without live: as before")


    def test_pi_and_codex_live_progress(self):
        """pi streams toolcall_delta into writing(); Codex surfaces brief live reasoning progress."""
        pi, codex, live, W = AGENTS["pi"], AGENTS["codex"], {}, tr("пишу")
        agents.WRITING_EVERY = 0
        start = pi.parse({"type": "message_update", "assistantMessageEvent": {
            "type": "toolcall_start", "contentIndex": 0, "id": "tc1", "toolName": "figcraft_build"}}, live)
        self.assertEqual(start, [{"kind": "step", "id": "tc1", "label": "build", "status": "run", "mut": False, "ids": []}])
        delta = pi.parse({"type": "message_update", "assistantMessageEvent": {
            "type": "toolcall_delta", "contentIndex": 0,
            "delta": '{"tree":{"name":"App","children":[{"name":"Nav"}]}}'}}, live)
        self.assertIn(f"build · {W} · App › Nav · {tr('слоёв: {n}', n=2)}", delta[0]["label"])
        self.assertEqual(pi.parse({"type": "message_update", "assistantMessageEvent": {"type": "toolcall_end", "contentIndex": 0}}, live), [])
        self.assertEqual(live, {})
        # Codex reasoning: hidden without live, brief progress with live
        self.assertEqual(codex.parse({"type": "item.completed", "item": {"id": "r1", "type": "reasoning", "text": "**Planning layout**\nmore"}}), [])
        r_start = codex.parse({"type": "item.started", "item": {"id": "r1", "type": "reasoning", "text": ""}}, {})
        self.assertEqual(r_start, [{"kind": "step", "id": "r1", "label": tr("думаю"), "status": "run", "mut": False, "ids": []}])
        r_done = codex.parse({"type": "item.completed", "item": {"id": "r1", "type": "reasoning", "text": "**Planning layout**\nmore"}}, {})
        self.assertEqual(r_done[0]["label"], f"{tr('думаю')} · Planning layout")
        self.assertEqual(r_done[0]["status"], "ok")


class Bridge(unittest.TestCase):
    def test_answers_on_one_line(self):
        tree = {"id": 7, "x": 2.0, "w": 2.5, "styles": {"fill": None, "text": "S:1"}, "fills": [], "children": [],
                "layout": {"mode": "horizontal", "gridRows": 2, "crossGap": 4.0}}
        out = {"result": {"content": [{"type": "text", "text": json.dumps(tree, indent=2)}, {"type": "image", "data": "x"}]}}
        bridge.compact({"method": "tools/call", "params": {"name": "get_node"}}, out)
        self.assertEqual(out["result"]["content"][0]["text"],
                         '{"id":7,"x":2,"w":2.5,"styles":{"text":"S:1"},"layout":{"mode":"horizontal","crossGap":4}}')
        self.assertEqual(layer_ids(out["result"]["content"][0]["text"]), {7})
        out = {"result": {"content": [{"type": "text", "text": json.dumps({"a": None, "b": [1]}, indent=2)}]}}
        bridge.compact({"method": "tools/call", "params": {"name": "run_command"}}, out)
        self.assertEqual(out["result"]["content"][0]["text"], '{"a":null,"b":[1]}', "only layer trees are pruned")
        text = {"result": {"content": [{"type": "text", "text": "3 commands (id — label"}]}}
        self.assertEqual(bridge.compact({"method": "tools/call", "params": {"name": "list_commands"}}, text), text)

    def test_list_commands_keeps_parameters_for_the_commands_it_names(self):
        listed = ("3 commands (id — label [menu] (shortcut) params; * = undoable):\n"
                  "node.create* — Create layer {type, path? (vector: SVG path data), props?}\n"
                  "file.exportSvg — Export selection as SVG [File] {ids?, path?}\n"
                  "vector.create* — Vector {path (SVG path data)}")
        out = {"result": {"content": [{"type": "text", "text": listed}]}}
        bridge.compact({"method": "tools/call", "params": {"name": "list_commands", "arguments": {"filter": "svg"}}}, out)
        lines = out["result"]["content"][0]["text"].splitlines()
        self.assertEqual(lines[1:4], ["node.create* — Create layer", "file.exportSvg — Export selection as SVG [File] {ids?, path?}",
                                      "vector.create* — Vector"], "svg only in their parameters: id and label")
        self.assertIn("filter = id", lines[-1])
        out = {"result": {"content": [{"type": "text", "text": listed}]}}
        bridge.compact({"method": "tools/call", "params": {"name": "list_commands", "arguments": {"filter": "node.create"}}}, out)
        self.assertIn("node.create* — Create layer {type,", out["result"]["content"][0]["text"])


    def test_build_is_one_batch(self):
        tree = {"name": "Card", "layout": "vertical", "fill": "$color/bg", "children": [
            {"type": "text", "text": "Hi", "textStyle": "Body", "fills": "$color/text"},
            {"component": "Site/Header", "properties": {"Title": "A"}, "width": 300}]}
        steps, made = bridge.expand({"tree": tree, "parent": 9}, lambda: {"Site/Header": 77})
        self.assertEqual([s["command"] for s in steps], ["node.create", "variable.bind", "node.create", "style.apply",
                                                         "variable.bind", "instance.create", "node.set", "instance.setProperties"])
        self.assertEqual(steps[0]["params"], {"type": "frame", "name": "Card", "parent": 9, "select": False,
                                              "props": {"layout": "vertical", "sizingH": "hug", "sizingV": "hug"}})
        row = bridge.expand({"tree": {"layout": "horizontal", "width": 200}})[0][0]["params"]["props"]
        self.assertEqual(row, {"layout": "horizontal", "fill": "none", "sizingV": "hug"}, "see-through, hugs what isn't sized")
        self.assertEqual(steps[1]["params"], {"ids": [{"$step": 0}], "field": "fill", "variable": "color/bg"})
        self.assertEqual(steps[2]["params"]["parent"], {"$step": 0})
        self.assertEqual(steps[4]["params"]["field"], "fill", "fills binds the first fill")
        self.assertEqual(steps[5]["params"], {"component": 77, "parent": {"$step": 0}})
        self.assertEqual(steps[6]["params"], {"ids": [{"$step": 5}], "width": 300})
        self.assertEqual(made, [(0, "Card"), (2, "Hi"), (5, "frame")])
        sent = []

        def send(msg):
            sent.append(msg)
            return {"result": {"content": [{"type": "text", "text": json.dumps([{"id": 10 + i} for i in range(len(steps))])}]}}
        out = bridge.build({"id": 1, "method": "tools/call", "params": {"name": "build", "arguments": {"tree": tree}}}, send)
        self.assertEqual([m["method"] for m in sent[-2:]], ["tools/call", "figcraft-agent/follow"])
        self.assertEqual(sent[-2]["params"]["name"], "batch")
        self.assertEqual(sent[-1]["params"], {"ids": [10]}, "a new layer on the page: the chat may show it")
        self.assertEqual(json.loads(out["result"]["content"][0]["text"])[0], {"id": 10, "name": "Card"})
        self.assertEqual(layer_ids(out["result"]["content"][0]["text"]), {10, 12, 15}, "«Показать» finds the layers it made")
        self.assertTrue(bridge.build({"id": 2, "params": {"arguments": {"tree": [3]}}}, send)["result"]["isError"])


    def test_build_by_sections(self):
        """A skeleton of placeholders, then a build per section that takes its mark off in the same batch."""
        bridge.PLACEHOLDERS.clear()
        skeleton = {"name": "Home", "layout": "vertical", "width": 1440, "children": [
            {"name": "Hero", "placeholder": True, "height": 600},
            {"name": "Footer", "placeholder": True, "stroke": "#000000"}]}
        marks, tops = {}, []
        steps, _ = bridge.expand({"tree": skeleton}, None, marks, tops)
        self.assertEqual((marks, tops), ({1: ("Hero", True), 2: ("Footer", False)}, [0]))
        self.assertEqual(steps[1]["params"]["name"], "⏳ Hero")
        self.assertEqual(steps[1]["params"]["props"]["dashes"], [8, 6])
        self.assertNotIn("dashes", steps[2]["params"]["props"], "its own outline stays, only the name is marked")
        self.assertNotIn("placeholder", steps[1]["params"]["props"])
        sent = []

        def send(msg):
            sent.append(msg)
            args = msg.get("params", {}).get("arguments") or {}
            if args.get("command") == "node.get":  # a placeholder from an earlier turn
                node = {"id": 99, "name": "⏳ Pricing", "strokes": [{"color": "#7dcfff"}]}
                return {"result": {"content": [{"type": "text", "text": json.dumps(node)}]}}
            n = len(args.get("commands") or [])
            return {"result": {"content": [{"type": "text", "text": json.dumps([{"id": 50 + i} for i in range(n)])}]}}

        def run(args):
            sent.clear()
            return bridge.build({"id": 1, "method": "tools/call", "params": {"name": "build", "arguments": args}}, send)
        out = run({"tree": skeleton})
        self.assertIn(": 2", out["result"]["content"][1]["text"], "how many to fill")
        self.assertEqual(json.loads(out["result"]["content"][0]["text"])[1], {"id": 51, "name": "Hero"})
        self.assertEqual(bridge.PLACEHOLDERS, {51: ("Hero", True), 52: ("Footer", False)})
        run({"parent": 51, "tree": {"type": "text", "text": "Hi"}})
        self.assertEqual(len(sent), 1, "a section: no lookup, and the view doesn't move")
        self.assertEqual(sent[0]["params"]["arguments"]["commands"][-1],
                         {"command": "node.set", "params": {"ids": [51], "name": "Hero", "stroke": "none", "dashes": []}})
        self.assertNotIn(51, bridge.PLACEHOLDERS)
        run({"parent": "52", "tree": {"type": "text", "text": "©"}})
        self.assertEqual(sent[0]["params"]["arguments"]["commands"][-1]["params"], {"ids": [52], "name": "Footer"})
        run({"parent": 99, "tree": {"type": "text", "text": "Plans"}})
        self.assertEqual(sent[1]["params"]["arguments"]["commands"][-1]["params"]["name"], "Pricing")
        self.assertEqual(bridge.marked({"name": "Plain"}), None)

    def test_bridge_adds_styles_everywhere_and_variants_outside_lanes(self):
        names = lambda slot: [t["name"] for t in bridge.tools_for(slot)]  # noqa: E731
        self.assertEqual(names("0"), ["build", "apply_tokens", "get_nodes", "lint_frame", "styles", "variants", "lane", "propose"])
        self.assertEqual(names("2"), ["build", "apply_tokens", "get_nodes", "lint_frame", "styles"], "a lane can't start variants of its own")

    def test_trim_tools_drops_unused_and_clips_verbose_descriptions(self):
        long_desc = "First sentence describes what it does clearly. " + ("Extra verbose detail. " * 25)
        raw = [
            {"name": "open_file", "description": "Open"},
            {"name": "pointer", "description": "Mouse"},
            {"name": "create_node", "description": "Create"},
            {"name": "get_node", "description": long_desc, "inputSchema": {"type": "object", "properties": {
                "id": {"type": "integer", "description": "Layer id"},
                "fields": {"type": "array", "description": "Fields list. " + ("Details. " * 30)},
            }}},
            {"name": "run_command", "description": "Команда → слой", "inputSchema": {"type": "object"}},
        ]
        trimmed = bridge.trim_tools(raw)
        self.assertEqual([t["name"] for t in trimmed], ["get_node", "run_command"])
        self.assertLessEqual(len(trimmed[0]["description"]), bridge.TOOL_DESC_MAX + 2)
        self.assertLessEqual(len(trimmed[0]["inputSchema"]["properties"]["fields"]["description"]), bridge.PROP_DESC_MAX + 2)
        self.assertEqual(trimmed[1]["description"], "Команда → слой", "short descriptions stay untouched")

    def test_build_defs_shorthands_and_compact_output(self):
        args = {
            "defs": {
                "item": {"type": "row", "name": "{{title}}", "gap": 8, "pad": [6, 10], "r": 8, "bg": "{{bg}}",
                         "sizing": "FILL hug", "children": [["{{title}}", "Body", "$color/text"], "{{meta}}"]},
            },
            "tree": {"type": "col", "name": "List", "gap": 8, "children": [
                {"use": "item", "items": [
                    {"title": "Alpha", "meta": "12 items", "bg": "$color/card"},
                    {"title": "Beta", "meta": "4 items", "bg": None},
                ]},
            ]},
        }
        steps, made = bridge.expand(args)
        # Root col + 2 rows (each with 2 text children) = 7 nodes created
        self.assertEqual(len(made), 7)
        self.assertEqual(steps[0]["params"]["props"], {"layout": "vertical", "gap": 8, "fill": "none", "sizingH": "hug", "sizingV": "hug"})
        row1 = next(s for s in steps if s["command"] == "node.create" and s["params"].get("name") == "Alpha")
        self.assertEqual(row1["params"]["props"], {"layout": "horizontal", "crossAlign": "center", "gap": 8, "padding": [6, 10],
                                                   "cornerRadius": 8, "sizingH": "fill", "sizingV": "hug"})
        # Second item had bg=None so it stays transparent (no fill bind)
        row2 = next(s for s in steps if s["command"] == "node.create" and s["params"].get("name") == "Beta")
        self.assertEqual(row2["params"]["props"]["fill"], "none")
        # Compact output when > COMPACT_THRESHOLD layers
        big_tree = {"type": "col", "name": "Screen", "children": [{"use": "item", "items": [{"title": f"R{i}", "meta": "x", "bg": None} for i in range(6)]}]}
        sent = []
        def send(msg):
            sent.append(msg)
            n = len((msg.get("params") or {}).get("arguments", {}).get("commands") or [])
            return {"result": {"content": [{"type": "text", "text": json.dumps([{"id": 100 + i} for i in range(n)])}]}}
        out = bridge.build({"id": 9, "method": "tools/call", "params": {"name": "build", "arguments": {"defs": args["defs"], "tree": big_tree}}}, send)
        returned = json.loads(out["result"]["content"][0]["text"])
        self.assertEqual(returned, [{"id": 100, "name": "Screen"}], "large builds return root/placeholder ids only")
        self.assertIn("19", out["result"]["content"][1]["text"])
        # Unknown def fails cleanly
        err = bridge.build({"id": 10, "method": "tools/call", "params": {"name": "build", "arguments": {"tree": {"use": "missing"}}}}, send)
        self.assertTrue(err["result"]["isError"])

    def test_get_nodes_and_lint_frame(self):
        sent = []
        def send(msg):
            sent.append(msg)
            p = msg.get("params") or {}
            name, a = p.get("name"), p.get("arguments") or {}
            if name == "run_command" and a.get("command") == "node.find":
                return {"result": {"content": [{"type": "text", "text": json.dumps({"ids": [10, 11], "total": 5})}]}}
            if name == "batch" and a.get("label") == "Inspect":
                return {"result": {"content": [{"type": "text", "text": json.dumps([
                    {"id": 10, "name": "A", "width": 100.0, "empty": []},
                    {"id": 11, "name": "B", "width": 50.0},
                ])}]}}
            if name == "get_node":
                tree = {
                    "id": 1, "name": "Screen", "type": "FRAME", "width": 300, "height": 200, "clip": True,
                    "absoluteBounds": {"x": 0, "y": 0, "width": 300, "height": 200},
                    "fills": [{"type": "solid", "color": "#111111"}],
                    "children": [
                        {"id": 2, "name": "⏳ Hero", "type": "FRAME", "width": 300, "height": 0,
                         "absoluteBounds": {"x": 0, "y": 0, "width": 300, "height": 0}},
                        {"id": 3, "name": "Text", "type": "TEXT", "width": 100, "height": 20, "fontSize": 14, "fontStyle": "Regular",
                         "fills": [{"type": "solid", "color": "#FFFFFF"}],
                         "absoluteBounds": {"x": 250, "y": 10, "width": 100, "height": 20}},
                        {"id": 4, "name": "Text 2", "type": "TEXT", "width": 90, "height": 20, "fontSize": 14, "fontStyle": "Regular",
                         "fills": [{"type": "solid", "color": "#FFFFFF"}],
                         "absoluteBounds": {"x": 255, "y": 12, "width": 90, "height": 20}},
                        {"id": 5, "name": "Frame 1", "type": "FRAME", "width": 10, "height": 10,
                         "absoluteBounds": {"x": 0, "y": 0, "width": 10, "height": 10}},
                    ],
                }
                return {"result": {"content": [{"type": "text", "text": json.dumps(tree)}]}}
            if name == "batch" and a.get("label") == "Lint meta":
                return {"result": {"content": [{"type": "text", "text": json.dumps([
                    {"variables": [{"id": "V:1", "resolvedType": "color"}]},
                    [{"id": "S:1", "type": "text", "name": "Body"}],
                ])}]}}
            return {"result": {"content": [{"type": "text", "text": "{}"}]}}

        res = bridge.get_nodes({"id": 1, "method": "tools/call", "params": {"name": "get_nodes", "arguments": {"find": {"type": "TEXT"}}}}, send)
        payload = json.loads(res["result"]["content"][0]["text"])
        self.assertEqual(payload, {"nodes": [{"id": 10, "name": "A", "width": 100}, {"id": 11, "name": "B", "width": 50}], "total": 5})

        lint = bridge.lint_frame({"id": 2, "method": "tools/call", "params": {"name": "lint_frame", "arguments": {"id": 1}}}, send)
        report = json.loads(lint["result"]["content"][0]["text"])
        self.assertFalse(report["ok"])
        self.assertEqual(report["layers"], 5)
        issues = report["issues"]
        self.assertEqual(issues["placeholders"][0]["id"], 2)
        self.assertEqual(issues["zeroSize"][0]["id"], 2)
        self.assertEqual(issues["clipped"]["count"], 2)
        self.assertEqual(issues["textOverlap"], [{"a": 3, "b": 4}])
        self.assertIn("#FFFFFF", issues["unboundColors"])
        self.assertIn("14 Regular", issues["unstyledText"])
        self.assertEqual(issues["genericNames"]["count"], 3)

    def test_renamed_lucide_icons_keep_their_paths(self):
        import icons
        for old, new in {
            "accessibility": "person-wheelchair-mobility", "bike": "person-cycling",
            "link-2": "link-horizontal", "link-2-off": "link-horizontal-off",
            "person-standing": "person-arms-spread", "rectangle-landscape-play": "rectangle-horizontal-play",
            "unlink": "link-broken", "unlink-2": "link-horizontal-broken",
        }.items():
            with self.subTest(old=old):
                self.assertEqual(icons.lookup(old)[1], icons.lookup(new)[1])

    def test_build_icons_vectors_errors_and_inline_checks(self):
        tree = {
            "name": "Slide",
            "width": 1280,
            "height": 720,
            "children": [
                {"type": "icon", "icon": "MousePointer2", "size": 32, "x": 16, "y": 16, "color": "$deck/violet"},
                {"type": "path", "name": "Arrow", "geometry": "M 0 0 Q 20 10 40 0", "stroke": "#5546C4", "strokeWidth": 2.5, "strokeLinecap": "round"},
                {"type": "vector", "name": "Diamond", "points": [[0, 10], [10, 0], [20, 10], [10, 20]], "closed": True},
            ],
        }
        owners = {}
        steps, _ = bridge.expand({"tree": tree}, owners=owners)
        # Icon expands into 32x32 frame + vector child + variable.bind on stroke
        ico_frame = next(s for s in steps if s["command"] == "node.create" and s["params"].get("name") == "icon/mouse-pointer-2")
        self.assertEqual((ico_frame["params"]["width"], ico_frame["params"]["height"]), (32, 32))
        ico_vec = next(s for s in steps if s["command"] == "node.create" and s["params"].get("name") == "path")
        self.assertEqual(ico_vec["params"]["type"], "vector")
        self.assertTrue(ico_vec["params"]["path"].startswith("M"))
        self.assertEqual(ico_vec["params"]["props"]["strokeCap"], "round")
        ico_bind = next(s for s in steps if s["command"] == "variable.bind")
        self.assertEqual(ico_bind["params"]["field"], "stroke")
        self.assertEqual(ico_bind["params"]["variable"], "deck/violet")
        # Path alias and vector points/closed stay at top-level of node.create
        arrow = next(s for s in steps if s["command"] == "node.create" and s["params"].get("name") == "Arrow")
        self.assertEqual(arrow["params"]["type"], "vector")
        self.assertEqual(arrow["params"]["path"], "M 0 0 Q 20 10 40 0")
        self.assertEqual(arrow["params"]["props"]["strokeWeight"], 2.5)
        self.assertEqual(arrow["params"]["props"]["strokeCap"], "round")
        self.assertEqual(arrow["params"]["props"]["fill"], "none", "stroked vector without fill defaults to none")
        # Inline {{key}} interpolation inside strings emits the value, not the (val, found) tuple
        tpl_steps, _ = bridge.expand({"defs": {"n": {"type": "text", "text": "{{idx}} / 08"}}, "tree": {"use": "n", "idx": "01"}})
        self.assertEqual(tpl_steps[0]["params"]["text"], "01 / 08")
        diamond = next(s for s in steps if s["command"] == "node.create" and s["params"].get("name") == "Diamond")
        self.assertEqual(diamond["params"]["points"], [[0, 10], [10, 0], [20, 10], [10, 20]])
        self.assertTrue(diamond["params"]["closed"])
        self.assertNotIn("points", diamond["params"].get("props") or {})
        self.assertNotIn("closed", diamond["params"].get("props") or {})
        # Unknown Lucide icon gives helpful suggestion
        bad_ico = bridge.build({"id": 1, "method": "tools/call", "params": {"name": "build", "arguments": {"tree": {"type": "icon", "icon": "mouse-pointer-99"}}}}, lambda m: {})
        self.assertTrue(bad_ico["result"]["isError"])
        self.assertIn("mouse-pointer", bad_ico["result"]["content"][0]["text"])
        # Enriched batch error identifies layer, field, variable and double-$ mistake
        def fail_send(msg):
            return {"result": {"isError": True, "content": [{"type": "text", "text": "invalid parameters for `variable.bind`: step 1: no such variable"}]}}
        bad_var = bridge.build({"id": 2, "method": "tools/call", "params": {"name": "build", "arguments": {"tree": {"name": "Заявка", "fill": "$$deck/lavender"}}}}, fail_send)
        err_msg = bad_var["result"]["content"][0]["text"]
        self.assertIn("Заявка", err_msg)
        self.assertIn("$deck/lavender", err_msg)
        self.assertIn("double '$'", err_msg)
        # Inline lint + screenshot inside build
        def ok_send(msg):
            p = msg.get("params") or {}
            name, a = p.get("name"), p.get("arguments") or {}
            if name == "batch" and a.get("label") == "Build":
                return {"result": {"content": [{"type": "text", "text": json.dumps([{"id": 50 + i} for i in range(len(a["commands"]))])}]}}
            if name == "batch" and a.get("label") == "Lint meta":
                return {"result": {"content": [{"type": "text", "text": json.dumps([{"variables": []}, []])}]}}
            if name == "get_node":
                return {"result": {"content": [{"type": "text", "text": json.dumps({"id": 50, "name": "Slide", "type": "FRAME", "width": 1280, "height": 720, "absoluteBounds": {"x": 0, "y": 0, "width": 1280, "height": 720}})}]}}
            if name == "screenshot":
                return {"result": {"content": [{"type": "image", "mimeType": "image/png", "data": "iVBORw0="}]}}
            return {"result": {"content": [{"type": "text", "text": "{}"}]}}
        built = bridge.build({"id": 3, "method": "tools/call", "params": {"name": "build", "arguments": {"tree": {"name": "Slide", "width": 1280, "height": 720}, "lint": True, "screenshot": True}}}, ok_send)
        content = built["result"]["content"]
        self.assertTrue(any(c.get("type") == "text" and c.get("text", "").startswith("lint: ") for c in content))
        self.assertTrue(any(c.get("type") == "image" and c.get("data") == "iVBORw0=" for c in content))

    def test_tools_with_non_ascii_descriptions_survive_a_windows_code_page(self):
        """The agent reads the bridge's stdout as UTF-8: a code page (cp1252 on Windows) used to crash it on tools/list."""
        class Server(http.server.BaseHTTPRequestHandler):
            def do_POST(self):
                msg = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                tool = {"name": "run_command", "description": "Команда → слой", "inputSchema": {"type": "object"}}
                body = json.dumps({"jsonrpc": "2.0", "id": msg["id"], "result": {"tools": [tool]}}).encode()
                self.send_response(200)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *args):
                pass
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Server)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.shutdown)
        from desktop import windowless_python  # pythonw on Windows: its pipes must work too
        out = subprocess.run([windowless_python(), bridge.__file__, "--doc", "k", "--port", str(server.server_port), "--token", "t"],
                             input='{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n'.encode(), capture_output=True, timeout=30,
                             env={**os.environ, "PYTHONIOENCODING": "cp1252", "PYTHONUTF8": "0"})
        self.assertEqual(out.returncode, 0, out.stderr.decode("utf-8", "replace"))
        tools = json.loads(out.stdout.decode("utf-8"))["result"]["tools"]
        self.assertEqual(tools[0]["description"], "Команда → слой")
        self.assertIn("build", [t["name"] for t in tools])

    def test_detect_all_parallelizes_and_deduplicates_version_by_binary(self):
        version_calls = []

        class StubAgent(agents.Agent):
            def __init__(self, aid, bin_path, models_list):
                self.id, self.name, self.binary = aid, aid.title(), bin_path
                self._bin = bin_path
                self._models = models_list

            def path(self):
                return self._bin

            def version(self):
                version_calls.append(self.id)
                return f"v-{self._bin}"

            def models(self):
                return list(self._models)

        a1 = StubAgent("claude", "/bin/claude", [{"id": "m1", "name": "M1"}])
        a2 = StubAgent("claude:work", "/bin/claude", [{"id": "m1", "name": "M1"}])
        a3 = StubAgent("missing", None, [])
        res = agents.detect_all({"claude": a1, "claude:work": a2, "missing": a3})
        self.assertEqual([r["id"] for r in res], ["claude", "claude:work", "missing"])
        self.assertEqual(len(version_calls), 1, "shared binary should only run --version once")
        self.assertEqual((res[0]["version"], res[1]["version"], res[2]["ok"]), ("v-/bin/claude", "v-/bin/claude", False))

    def test_bridge_reuses_http11_keep_alive_connection(self):
        connections = set()

        class KeepAliveServer(http.server.BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def do_POST(self):
                connections.add(self.client_address)
                msg = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                if msg.get("method") == "tools/list":
                    res = {"tools": []}
                else:
                    res = {"content": [{"type": "text", "text": json.dumps({"echo": msg["id"]})}]}
                body = json.dumps({"jsonrpc": "2.0", "id": msg["id"], "result": res}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *args):
                pass

        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), KeepAliveServer)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        self.addCleanup(srv.server_close)
        self.addCleanup(srv.shutdown)
        reqs = "\n".join(json.dumps(m) for m in (
            {"jsonrpc": "2.0", "id": 1, "method": "tools/list"},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "run_command", "arguments": {}}},
            {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "run_command", "arguments": {}}},
        )) + "\n"
        out = subprocess.run(
            [sys.executable, bridge.__file__, "--doc", "k", "--port", str(srv.server_port), "--token", "t"],
            input=reqs.encode(),
            capture_output=True,
            timeout=15,
        )
        self.assertEqual(out.returncode, 0, out.stderr.decode("utf-8", "replace"))
        replies = [json.loads(line) for line in out.stdout.decode("utf-8").splitlines() if line.strip()]
        self.assertEqual([r["id"] for r in replies], [1, 2, 3])
        self.assertEqual(len(connections), 1, "all MCP requests in a turn should share one keep-alive socket")


if __name__ == "__main__":
    unittest.main()
