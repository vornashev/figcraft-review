<div align="center">

# FigCraft Review

**AI-first design studio and review loop for [FigCraft](https://github.com/storytold/figcraft).**

Edit local `.figcraft` files directly with **Claude Code**, **Codex**, **Antigravity** (`agy`) or **pi** —<br/>
draw parallel variants, apply 250+ design systems, and review every change right on the canvas.

[![CI](https://github.com/vornashev/figcraft-review/actions/workflows/ci.yml/badge.svg)](https://github.com/vornashev/figcraft-review/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/vornashev/figcraft-review?include_prereleases)](https://github.com/vornashev/figcraft-review/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Download](https://github.com/vornashev/figcraft-review/releases) · [Features](#features) · [Install](#install) · [External MCP](#edit-an-open-project-from-an-external-mcp-client) · [CLI & Plugin](#cli-agentreviewpy)

</div>

![The agent chat beside a FigCraft file: Claude builds a Button component on the tokens and swaps the old buttons for it, listing every change on the canvas](docs/img/chat.png)

Runs on **Linux, macOS, and Windows** in **English and Russian** (follows your system language automatically, or pin one in **Settings ▸ Language**). Bring your own installed agent CLI — no extra subscription or API markup.

---

## Features

### Projects & background agents

Open any local `.figcraft` file in an embedded FigCraft canvas or start a new design from a prompt. Agents run in isolated headless sessions per file, so multiple projects can keep progressing in the background while you work.

![Projects dashboard: create a new design from a prompt, browse recent .figcraft projects with live previews, and let agents keep working in the background](docs/img/projects.png)

### Human-in-the-loop design review

Turn the loop around: let the agent inspect your screens first and leave suggestions or clarifying questions with clickable options. Review fixes side-by-side with **before / after** previews, then **Accept** (`A`) or **Send back** (`R`) — every answer is undoable in one click.

![Design review loop: clickable question options and a before/after visual diff card in the Remarks panel beside the canvas](docs/img/review-loop.png)

### Native canvas remarks

Point at any layer and leave a remark. Remarks are stored as native FigCraft annotations (`Shift+D`) right inside the `.figcraft` file — nothing lives outside the document, so your remarks survive without this tool. Statuses map to annotation categories: **Open**, **Question**, **Check**, **Done**, **Rejected**, and **Suggestion** (bilingual EN/RU).

![Remarks on a billing screen: numbered pins in the status colours on the canvas, and the chat's Remarks tab with a fixed remark waiting to be accepted or sent back](docs/img/remarks.png)

### Parallel variants (`×2` – `×6`)

Ask for `×2` or more directions and an orchestrator plans distinct approaches. Each lane draws in its own frame in parallel — with its own agent, style, live cursor, and independent undo.

![Three variants of a portfolio home page drawn in parallel: the orchestrator's plan and three lanes in the chat, their frames and cursors on the canvas](docs/img/variants.png)

### Styles, design systems & brand specs

Browse ~250 bundled style, design-system, and UI quality skills with live visual previews (see [THIRD_PARTY.md](THIRD_PARTY.md)). In the **Sources** popup you can also pull in:

- **OpenDesign** (`python3 skills/opendesign.py`) — 230 prompt bundles imported into `~/.config/figcraft-agent/skills`
- **UX-UI Agent Skills** (`python3 skills/designmd.py`, `--all` for Thai brands) — ~1,500 measured `DESIGN.md` brand specs (Stripe, Linear, Airbnb…) adapted to FigCraft variables

![Styles and design systems gallery: browse visual previews across built-in design systems, OpenDesign, Hallmark and brand specs and attach a style to a prompt](docs/img/styles.png)

---

## Install

### Windows & macOS (desktop app)

1. Install at least one agent CLI: [Claude Code](https://docs.anthropic.com/en/docs/claude-code), [Codex](https://github.com/openai/codex), [Antigravity](https://antigravity.google/docs/getting-started) (`agy`), or **pi**.
2. Download the installer from [Releases](https://github.com/vornashev/figcraft-review/releases):
   - **Windows:** `FigCraftReview-Setup-vX.Y.Z.exe` (per-user install, no admin rights needed)
   - **macOS:** `FigCraftReview-vX.Y.Z-macos-arm64.dmg` (Apple silicon) or `-x64.dmg` (Intel) — drag to **Applications**
3. Open **FigCraft Review**, pick a `.figcraft` file (or start from a prompt), and select any layer to attach it to chat.

> Builds ship with the FigCraft **0.19.0** CLI and embedded web canvas (Windows and macOS installers also bundle Python). The desktop plugin workflow uses a separate [FigCraft installation](https://github.com/storytold/figcraft/releases) with its control channel enabled.

<details>
<summary>First-start note (unsigned builds) & auto-updates</summary>

- **Windows** (*"Windows protected your PC"*): click **More info ▸ Run anyway**.
- **macOS** (*"app can't be opened"*): open **System Settings ▸ Privacy & Security** and click **Open Anyway** beside FigCraft Review.
- **Updates:** the app checks GitHub once a day and offers **Update** in the tray menu and chat, verifying `SHA256SUMS` before installing and restarting. The first-start step is only needed once.

</details>

### Linux & terminal bundles

Download the archive for your OS from [Releases](https://github.com/vornashev/figcraft-review/releases) and run the install script:

```sh
# Linux / macOS
tar xzf figcraft-review-v0.7.0-linux.tar.gz && cd figcraft-review && ./install.sh
```

```powershell
# Windows
Expand-Archive figcraft-review-v0.7.0-windows.zip .; cd figcraft-review
powershell -ExecutionPolicy Bypass -File install.ps1
```

The installer puts `figcraft-agent` (the app/chat) and `figcraft-review` (the CLI) on your `PATH` and prints the plugin manifest path for **Plugins ▸ Development ▸ Import plugin from manifest…**. On Linux x86_64, future updates run directly from **Settings ▸ Update** (verified by checksum under `${PREFIX:-~/.local}/lib/figcraft-review`).

If you only want the FigCraft plugin, download `figcraft-review-plugin-vX.Y.Z.zip` (same for every OS).

<details>
<summary>Requirements & building from source</summary>

**Requirements:**
- **Python 3.11+** (stdlib only; `pystray` + `Pillow` add the tray icon)
- At least one agent CLI (`claude`, `codex`, `agy`, or `pi`) and a Chromium-family browser for the app window (falls back to your default browser)
- **Node.js 20+** and **Rust / Cargo** only when building from source

**Build from source:**

```sh
git clone https://github.com/vornashev/figcraft-review && cd figcraft-review
rustup target add wasm32-unknown-unknown
cargo build --release --target wasm32-unknown-unknown          # FigCraft plugin
npm --prefix sidecar/web ci && npm --prefix sidecar/web run build  # web UI
python3 scripts/figcraft_runtime.py                           # stage FigCraft 0.19.0 CLI + web canvas
sidecar/figcraft-agent                                        # launch
```

- Set `FIGCRAFT_CLI` to point at a compatible CLI explicitly.
- Cross-platform packaging: run `python scripts/build_figcraft_cli.py` on each OS and copy `dist/native/<os>/` to the packaging machine (macOS builds a universal binary).
- Desktop plugin: import `figcraft-plugin.json` in FigCraft and re-import after rebuilding.
- Standalone projects run in a headless FigCraft 0.19.0 session scoped to the project folder with conditional single-pass saves, cached layer/pan previews, and worker-rendered full-resolution views.

</details>

---

## What's inside

| Part | Role |
|---|---|
| **Agent studio (`sidecar/`)** | Standalone canvas + chat for Claude Code, Codex, Antigravity, or pi over MCP: selection context, one-click undo, parallel variants, styles gallery, and Remarks tab ([sidecar/README.md](sidecar/README.md)) |
| **CLI (`agent/review.py`)** | Exports open remarks as Markdown and drives the agent loop (`next`, `done`, `ask`, `accept`, `reopen`) |
| **Plugin (`src/`, Rust → wasm)** | Native **Review** canvas widget and **Remark…** panel for desktop FigCraft |
| **Design skills (`skills/`)** | ~250 style, design-system, and UI quality skills ([THIRD_PARTY.md](THIRD_PARTY.md)) |

### Launching `figcraft-agent`

- `figcraft-agent` — open the Projects dashboard and file picker
- `figcraft-agent path/to/design.figcraft` — open a file directly
- `figcraft-agent --orca path/to/design.figcraft` — open or focus its Orca browser tab (see `orca-plugin/` for worktree file-tree integration)
- `figcraft-agent --chat` — open desktop-connected chat beside native FigCraft

---

## Edit an open project from an external MCP client

Any external MCP client (Codex, Claude Code, etc.) can edit the project currently open in Review. The first design call of each turn automatically binds to the most recently focused canvas (or pass an explicit `open_file` / use `list_projects`). Both the agent's `save_file` and the canvas's **Save** write through the synchronized Review host.

Register the stdio MCP server once:

```sh
python3 /path/to/figcraft-review/sidecar/project_mcp.py
```

<details>
<summary>Turn-tracking hook for Claude Code & port notes</summary>

Codex sends its turn ID automatically. For **Claude Code**, add this entry to `hooks.UserPromptSubmit` in your Claude settings (other MCP clients can call `begin_task` at the start of each request):

```json
{"hooks": [{"type": "mcp_tool", "server": "figcraft", "tool": "begin_task", "input": {}}]}
```

- Connects to the local Review server on port `7980` by default (override with `--port`).
- Automation targeting a fixed file can pass its path as the optional final argument.
- For a file open in the native FigCraft desktop app, use `figcraft-cli mcp --attach 7979` instead of opening a second headless writer.

</details>

---

## CLI (`agent/review.py`)

| Command | Action |
|---|---|
| `review.py [--all] [--shots] [--copy]` | Export open remarks as Markdown (`--all`: every status, `--shots`: PNG context per remark, `--copy`: to clipboard) |
| `review.py annotate` | Prompt for a remark on the current selection (bind to a hotkey, see [docs/hotkeys.md](docs/hotkeys.md)) |
| `review.py list` | One-line summary of remarks |
| `review.py next` / `show N` | First open remark / full details for remark `N` (agent loop: `next` → fix → `done`) |
| `review.py add [ID] TEXT` | Add a remark on layer `ID` or current selection |
| `review.py done\|ask\|reject\|reopen\|reply\|accept N TEXT [--as NAME] [--option X…]` | Update status and append a signed reply (`done` → Check, `ask` → Question, `accept` → Done, `reopen` → Open) |

<details>
<summary>Annotation format, environment variables & desktop plugin details</summary>

**Native annotation format:**

```text
#7 · Кнопка налезает на край          number and text
↳ Claude: увеличил padding до 16      replies
```

**Environment variables** (default attach: `figcraft-cli mcp --attach 7979`):
- `FIGCRAFT_PORT` — control port (default `7979`)
- `FIGCRAFT_FILE=x.figcraft` — open a file headless (nothing saved)
- `FIGCRAFT_DOCUMENT=<path or id>` — target a specific open tab
- `FIGCRAFT_AGENT=<name>` — author name for signed replies

System clipboard, dialogs, and notifications use native tools (`pbcopy`/`osascript`, PowerShell, `wl-copy`/`xclip` + `zenity`/`kdialog` + `notify-send`). Agents working directly via CLI should read [AGENTS.md](AGENTS.md).

**Desktop Plugin (`src/`, Rust → `wasm32-unknown-unknown`, API 4, FigCraft 0.17+):**
- **Review widget:** on-canvas card with status filters (**Active**, **Check**, **Questions**, **+ done**), inline double-click editing, one-click **✓ Accept** / **↩ Send back**, compact/theme toggles, and automatic refresh when `review.py` runs.
- **Remark… panel:** add `#N` on the selected layer, jump to remarks, mark done/reopen, or delete.

</details>

---

## Development & License

See [CONTRIBUTING.md](CONTRIBUTING.md) for test suites, changelog workflow, and releases. The concept screens and README visuals live in [design/review-ux.figcraft](design/review-ux.figcraft) (`design/*.py`).

MIT — see [LICENSE](LICENSE). Bundled design skills retain their respective licences in [THIRD_PARTY.md](THIRD_PARTY.md).
