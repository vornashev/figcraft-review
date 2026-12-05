# FigCraft Review

[![CI](https://github.com/vornashev/figcraft-review/actions/workflows/ci.yml/badge.svg)](https://github.com/vornashev/figcraft-review/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/vornashev/figcraft-review?include_prereleases)](https://github.com/vornashev/figcraft-review/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

AI-first design remarks for [FigCraft](https://github.com/storytold/figcraft). Point at a layer and say what's wrong. One keystroke copies every open remark for a coding agent, and you watch the agent tick them off right where you left them. A chat beside FigCraft lets Claude Code, Codex, Antigravity or pi edit the design directly.

![The agent chat beside a FigCraft file: Claude builds a Button component on the tokens and swaps the old buttons for it, listing every change on the canvas](docs/img/chat.png)

Runs on Linux, macOS and Windows, in English or Russian: everything follows the system's language (Russian when it comes first, English otherwise), and the chat's **Settings ▸ Language** can pin one. The plugin, the tray, the CLI and the prompts the agents get follow it too.

A remark is a native FigCraft annotation (Dev Mode, Shift+D):

```
#7 · Кнопка налезает на край          the number and the text
↳ Claude: увеличил padding до 16      replies
```

Its category is the status: **Open** (Открыто), **Question** (Вопрос), **Check** (Проверь: the agent says it's fixed), **Done** (Готово: the designer accepted it), **Rejected** (Отклонено) or **Suggestion** (Предложение: the agent's own finding from a design review, waiting for the designer's yes or no). The categories are created on first use, named in the interface language; a file keeps the names it already has, and every part reads both, so a team can mix languages. Nothing is kept outside the document, so the remarks survive without this tool.

**Design review** turns the loop around: the agent looks at the screens first and leaves suggestions, you answer them (yes, no, or your own answer) whenever you like, then **Continue** has the agent do what you approved.

## What's inside

| Part | What it is |
|---|---|
| **Plugin** (`src/`, Rust → wasm) | A **Review** widget on the canvas that lists the open remarks, and a **Remark…** panel for adding them |
| **CLI** (`agent/review.py`) | Exports remarks as Markdown for an agent; the agent's side of the loop (`next`, `done`, `ask`…) |
| **Agent chat** (`sidecar/`) | A chat window with Claude Code, Codex, Antigravity or pi that edits the open file over MCP: context from the selection, undo per answer, variants, a remarks tab |
| **Design skills** (`skills/`) | About 250 style, design-system and quality skills the chat's agents use (see [THIRD_PARTY.md](THIRD_PARTY.md)) |

## Install

### Windows and macOS: the app

1. Install at least one agent CLI to edit designs from chat — [Claude Code](https://docs.anthropic.com/en/docs/claude-code), [Codex](https://github.com/openai/codex), [Antigravity](https://antigravity.google/docs/getting-started) (`agy`) or pi.
2. From [Releases](https://github.com/vornashev/figcraft-review/releases), download:
   - Windows: `FigCraftReview-Setup-vX.Y.Z.exe`
   - macOS: `FigCraftReview-vX.Y.Z-macos-arm64.dmg` (Apple silicon) or `-x64.dmg` (Intel)
3. Run it:
   - Windows: run the setup. It installs for you alone, without admin rights.
   - macOS: drag **FigCraft Review** to Applications.
4. Open **FigCraft Review**, choose a local `.figcraft` project, and select a layer to attach it to the chat. The project opens in an embedded FigCraft canvas.

The builds aren't signed yet, so the first start needs one extra step:
- **Windows** says «Windows protected your PC»: click **More info ▸ Run anyway**.
- **macOS** says the app can't be opened: open **System Settings ▸ Privacy & Security** and click **Open Anyway** beside FigCraft Review.

**Updates.** The app checks GitHub once a day. When there's a new version, the tray menu and the chat offer **Update**. The app downloads the new version, checks it against the release's `SHA256SUMS`, installs it and restarts. The extra first-start step isn't needed again.

Builds from this revision ship the FigCraft 0.19.0 CLI and web canvas. The Windows and macOS app installers also include Python. The desktop plugin workflow uses a separate [FigCraft installation](https://github.com/storytold/figcraft/releases) with its control channel enabled.

### Requirements for the other ways

- The Linux release bundle includes the x86_64 CLI. Source checkouts can stage the engines with `python3 scripts/figcraft_runtime.py`. The first run builds the native CLI with Git, Rust and Cargo. Review adds a conditional save command to FigCraft 0.19.0 so the host writes the verified snapshot in one encoding pass. Standalone projects run in a headless session scoped to the project folder. Review opens the file and hosts it on a loopback port for the editor and its agents. The browser engine uses the same revision with cached layer and pan previews. A browser worker renders the full-resolution view after scrolling. Views that need locally installed fonts use the in-page renderer. The staging script installs the Wasm target and matching wasm-bindgen CLI if needed. Set `FIGCRAFT_CLI` to select a compatible CLI explicitly.
- Python **3.11+** (standard library only; `pystray` and `Pillow` add the tray icon)
- For the chat: at least one agent CLI ([Claude Code](https://docs.anthropic.com/en/docs/claude-code), [Codex](https://github.com/openai/codex), [Antigravity](https://antigravity.google/docs/getting-started) or pi) and a Chromium-family browser (Chrome, Edge, Chromium or Brave) for the app window. Without one, the chat opens in the default browser
- Node.js 20+ only when building from source

### Linux, or from a terminal

Download the bundle for your OS from [Releases](https://github.com/vornashev/figcraft-review/releases) and unpack it:

```sh
# Linux / macOS
tar xzf figcraft-review-v0.7.0-linux.tar.gz && cd figcraft-review && ./install.sh
```

```powershell
# Windows
Expand-Archive figcraft-review-v0.7.0-windows.zip .; cd figcraft-review
powershell -ExecutionPolicy Bypass -File install.ps1
```

On Linux x86_64, run the bundle’s `./install.sh` once and start Review with the installed `figcraft-agent` command. When a release is available, choose **Update** in the project dashboard settings or chat. Save your changes and close connected canvases before restarting. The updater verifies the release checksum and switches the commands and plugin path to the new bundle under `${PREFIX:-~/.local}/lib/figcraft-review`. The original extracted folder and previous versions are retained. For an older installation, install the first release containing Linux update support manually.

The install script puts `figcraft-review` (the CLI) and `figcraft-agent` (the chat) on your `PATH`. It then shows where the plugin's manifest is. Import it in FigCraft with **Plugins ▸ Development ▸ Import plugin from manifest…**.

If you only want the plugin, `figcraft-review-plugin-vX.Y.Z.zip` has the manifest and the `.wasm` module. It's the same for every OS.

### From source

```sh
git clone https://github.com/vornashev/figcraft-review && cd figcraft-review
rustup target add wasm32-unknown-unknown
cargo build --release --target wasm32-unknown-unknown   # the plugin
npm --prefix sidecar/web ci && npm --prefix sidecar/web run build   # the chat page
```

For cross-platform packaging, run `python scripts/build_figcraft_cli.py` on each OS and copy its `dist/native/<os>/` directory to the packaging machine. The macOS build produces a universal binary.

For standalone Review run `python3 scripts/figcraft_runtime.py` once, then `sidecar/figcraft-agent`. To use the desktop plugin, import `figcraft-plugin.json` in FigCraft and re-import it after rebuilding the plugin.

## Loop

1. **Annotate.** Select a layer and run `review.py annotate` (bind it to a key, see [docs/hotkeys.md](docs/hotkeys.md)). Type the remark and press Enter. The **Remark…** panel works too, and so does a plain annotation in Dev Mode: it gets the next number.
2. **Copy.** `review.py --copy` copies the open remarks. Pasted, they look like this:

   ```
   # FigCraft — design · 2 замечания
   Поправь макет в FigCraft по этим замечаниям. Значения бери из дизайн-системы файла … Сделал — `review.py done N "что сделано"` …
   ---
   ## 1. Сделать заголовок крупнее
   - **Слой:** `TEXT` «Title» · #812
   - **Путь:** Сцена · Обычное › ◇Окно › Header › Title
   - **Компонент:** Окно · обычное
   - **Текст:** "Mihomo"
   - **Размер:** 120×24
   ```

   An agent with FigCraft access can also run `agent/review.py` itself (see [AGENTS.md](AGENTS.md)).
3. **The agent fixes and reports.** `review.py done N "what changed"` moves the remark to Check. `ask N "question" --option A --option B` moves it to Question. The status and the reply show on the widget, in the panel and in Dev Mode. The next export leaves both out, because they wait for you.
4. **Check.** Use the chat's **Remarks** (Замечания) tab: pick an answer to a question (1, 2…), compare before/after, then **Accept** (Enter or A) or **Send back…** (R) with a comment. You can also run `review.py accept N` / `reopen N "…"`, or click a badge on the widget to tick a remark off or reopen it.

![Remarks on a billing screen: numbered pins in the status colours on the canvas, and the chat's Remarks tab with a fixed remark waiting to be accepted or sent back](docs/img/remarks.png)

## CLI (`agent/review.py`)

| Command | Does |
|---|---|
| `review.py [--all] [--shots] [--copy]` | Prints the open remarks as the Markdown above (`--all`: every remark; `--shots`: a PNG of each remark's context in the temp folder; `--copy`: to the clipboard as well). Numbers new annotations |
| `review.py annotate` | Asks for a remark on the selection in a dialog and adds it |
| `review.py list` | One line per remark |
| `review.py next` / `show N` | The first open remark / one remark in full. An agent's loop is next → fix → done |
| `review.py add [ID] TEXT` | Adds a remark on layer ID or on the selection |
| `review.py done\|ask\|reject\|reopen\|reply\|accept N TEXT [--as NAME] [--option X…]` | Sets the status and adds a reply (default author: Claude). done → Check, ask → Question (with options), accept → Done, reopen → Open |

The CLI attaches to the running app through `figcraft-cli mcp --attach` (port `FIGCRAFT_PORT`, 7979 by default). Other variables:

- `FIGCRAFT_FILE=x.figcraft`: open that file headless instead (nothing is saved)
- `FIGCRAFT_DOCUMENT=<path or id>`: act on that open file, whatever tab is in front
- `FIGCRAFT_AGENT=<name>`: who FigCraft says acts (comments are signed «<name> (agent)»)

Clipboard, dialogs and notifications use the system's own tools: `pbcopy`/`osascript` on macOS, PowerShell on Windows, `wl-copy`/`xclip` and `zenity`/`kdialog` with `notify-send` on Linux.

## Plugin

A FigCraft plugin built on the same annotations (Rust → `wasm32-unknown-unknown`, plugin API 4, checked with FigCraft 0.17; an older FigCraft refuses to import it).

- **Review** widget (Plugins menu): a card on the canvas with a row per remark. Each row shows the number badge in the status colour, the status, the layer, the text and the last reply (a question in yellow).
  - Filters: **Active** (open, questions and to check), **Check**, **Questions**; **+ done N** adds the closed ones. ↻ redraws.
  - Clicking a badge switches the remark between done and open; clicking a row goes to its layer.
  - Double-clicking a remark's text edits it on the canvas; the label is saved as you leave the field.
  - A remark to check has **✓ Accept** (done) and **↩ Send back** (open again).
  - The property menu (while the widget is selected): **Refresh**, **Show done**, **Compact** (one line per remark, no editing) and the dark or light **Theme**.
  - It draws as many rows as fit in a widget's 256 layers and says how many more there are.
  - `review.py` clicks ↻ on every Review widget after a change, so the agent's ticks appear there.
- **Remark…** panel:
  - shows the selected layer, the text and **Добавить #N**
  - lists the remarks, open first; picking one goes to its layer
  - **Готово** / **Вернуть в работу**, **Удалить**

  A panel gets no selection events, so it reads the selection again when you type or press ↻.

Plugins have no clipboard access or hotkeys of their own. That's why copying and quick annotating are done by `review.py`, bound to keys.

## Agent chat (`sidecar/`)

`figcraft-agent` opens the recent projects and file picker. `figcraft-agent path/to/design.figcraft` opens the file directly. With Orca, `figcraft-agent --orca path/to/design.figcraft` opens or focuses its browser tab. The optional `orca-plugin/` custom editor adds the same action to local worktrees' file trees. `figcraft-agent --chat` opens the desktop-connected chat. You can talk to Claude Code, Codex, Antigravity or pi with this context:

- the selection, @-mentioned layers and remarks, pasted images
- one history per file

The agent edits the design through MCP. Each answer's changes are shown and undone in one click. Agents can work in several files at once: each file gets its own headless FigCraft in the app's live session, so FigCraft can stay out of sight. The chat also has a **Remarks** (Замечания) tab for answering and accepting remarks. See [sidecar/README.md](sidecar/README.md).

**Variants.** Ask for ×2 or more and an orchestrator picks different directions; each lane draws one in its own frame, with its own agent, cursor and undo.

![Three variants of a portfolio home page drawn in parallel: the orchestrator's plan and three lanes in the chat, their frames and cursors on the canvas](docs/img/variants.png)

More skills: **Скачать** beside OpenDesign in the chat's **Источники** popup (or `python3 skills/opendesign.py`) imports OpenDesign's 230 prompt bundles into your own skills (`~/.config/figcraft-agent/skills`). They aren't licensed for redistribution, so they don't ship here.

Brand looks: **Скачать** beside UX-UI Agent Skills in the same popup (or `python3 skills/designmd.py`, `--all` to include the Thai brands) imports about 1,500 brand specs (Stripe, Linear, Airbnb…) from [plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills) as styles in the **Бренды** category. Each is the measured DESIGN.md of a site with a FigCraft adapter: tokens become the file's variables, brand faces get a named substitute, logos are never drawn.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for the test suites, the changelog and how releases are made. The concept screens live on the «Агент» page of `design/review-ux.figcraft`; `design/*.py` draws them.

## License

MIT, see [LICENSE](LICENSE). The bundled design skills keep their own licences: see [THIRD_PARTY.md](THIRD_PARTY.md).
