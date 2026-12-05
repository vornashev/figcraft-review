# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/). The `#N · text` annotation label and the Markdown export are public formats: changes to them go under **Changed**.

## [Unreleased]

### Changed

- The bundled FigCraft CLI and web canvas use 0.19.0. Review keeps its conditional saves, version-history handling and drag previews for large selections.
- The chat and design agent use Lucide 1.88.0. The agent recognizes new icons and continues to accept earlier icon names such as `bike` and `link-2`.
- The Windows and macOS installers bundle Python 3.15.2. The macOS tray uses PyObjC 13.1.
- The web build uses TypeScript 7 and Vite 8.4. The theme importer reads TypeScript presets with Babel and accepts literal data without running downloaded code.

## [0.7.0] - 2026-12-05

### Added

- Manage projects from the dashboard. Rename or duplicate a project, open its folder, archive and restore it, or remove it from the list. Deleting the file is a separate action with confirmation.
- Follow running agents across projects. The dashboard shows their current step and opens the corresponding chat from a completion notification.
- Browse and filter style previews and design systems from the dashboard or project composer. The library adds the `states` and `stress-test` skills and refreshes the UI UX Pro Max catalog to 80 styles and 194 product types.
- Agents can insert editable Lucide vector icons by name. When a build step fails, the error identifies the affected layer and command.
- Linux x86_64 bundle installations can update from dashboard settings or chat. The updater verifies the release checksum and keeps the previous installation. To enable updates on an older installation, download this release and run `./install.sh` once.

### Fixed

- Moving a large selection after Ctrl+A no longer stalls on the first movement when a locked layer is outside the viewport.
- Moving one or several frames keeps them at the drop position, including when you grab them again before the canvas finishes rendering.
- During a drag, overlapping layers keep their stacking order and nested layers retain their parent's clipping and opacity.
- The Remarks panel opens on documents with long layer names and comments. Long entries are shortened in the list and the full comment stays in the document.

## [0.6.1] - 2026-11-30

### Fixed

- Windows opens the project picker and individual projects in a separate Chromium app window when a supported browser is installed.
- Projects and chats from history reopen when the stored path uses different casing or another spelling of the same file. Existing project links resolve to the same live session.

## [0.6.0] - 2026-11-29

### Added

- Open a local `.figcraft` file directly in Review, edit its canvas, and save it with Ctrl+S. The project picker remembers recent files, and the optional Orca editor opens a file from the workspace tree.

- **Design review**: the agent reviews the screens (the selected ones, or every top-level frame), takes screenshots and leaves each finding as a **Suggestion** (Предложение), a new remark status, through the chat's `propose` tool (or `review.py propose ID TEXT --why …`) without changing the design. Each suggestion also shows on the design as a comment pin on its layer (annotations show only in Dev Mode), so you can answer on the canvas: 👍 approves, 👎 declines, a reply in the thread approves with your answer, and a decided suggestion's pin closes. Or answer in the Remarks tab, whenever you like: **Yes** (Y) approves it, **No** (N) declines it, your own answer approves it with that answer (`review.py approve` / `decline`). A bar under the review's answer counts approved, declined and waiting suggestions. **Continue** hands the approved ones back to the same chat, and the agent does them through the usual Check loop. Suggestions you haven't answered wait. Start it from the empty chat's **Design review**, the Remarks tab's button, or the `review` skill in `/`. The plugin's widget shows suggestions with ✦ and a filter, and a click on the badge approves one.

- Screens grow on the canvas as the agent builds them. The agent lays out a skeleton first (the screen frame and a placeholder frame per section, marked with ⏳ and a dashed outline), then fills one section per `build` call, which takes that section's mark off in the same undo step (a placeholder left from an earlier turn too). The chat's **Undo** still takes the whole turn back.
- While Claude Code writes a tool call, the chat shows the step at once and follows the writing: `build · writing · Hero › Card · layers: 24`, `batch · writing · commands: 12`.
- **Antigravity** (`agy`) as a chat agent alongside Claude Code, Codex and pi: lists models via `agy models`, passes the per-turn FigCraft MCP server with eager tools through `--add-dir`, streams text/tools/screenshots/tokens over `--input-format stream-json --output-format stream-json`, resumes sessions with `--conversation`, supports all three access modes (`--settings` and `--dangerously-skip-permissions`) and **Allow and continue** on denied actions.
- **Full access**, a third access mode beside **Only FigCraft** and **As in the terminal** (the agent menu, remembered across chats and restarts): the agent never stops to ask. Claude Code runs with `--dangerously-skip-permissions`, Codex with the `danger-full-access` sandbox, Antigravity with `--dangerously-skip-permissions`.
- **Show a new screen** (in the composer's menu, on by default): when the agent puts a new screen on the page, FigCraft's view goes to it, if that file is the one in front. The selection stays, the zoom never passes 100%, and a long page shows from its top.
- English. Everything follows the system's interface language (Russian when it comes first, English otherwise): the chat, the tray, the plugin's panel and widget, the CLI's notifications and the Windows installer. **Settings ▸ Language** in the chat pins one, and the plugin gets a **Language…** command the chat and the CLI set for it.
- Brand looks from [UX-UI Agent Skills](https://github.com/plugin87/ux-ui-agent-skills): `skills/designmd.py` imports about 1,500 measured brand specs (DESIGN.md) as styles in a new **Бренды** category; the **Источники** popup downloads them like OpenDesign. The Thai brands come with `--all`.
- UI UX Pro Max product types: 192 `uipro-product-*` styles (SaaS, Fintech, Healthcare, Pet Services…), each with the catalog's palette of 16 tokens, its primary and secondary styles linked to the `uipro-*` skills, the landing pattern, decision rules and anti-patterns. The category (as on uupm.cc, plus Productivity, Lifestyle, Social & Community, Media & Publishing, Public & Non-profit) shows beside the title and is searchable. Previously only the 79 styles were imported.
- The chat's «FigCraft doesn't answer» banner says why and fixes it in one click: **Start FigCraft** when it's closed (with `--control 7979`, no terminal needed), **Restart** when it runs without its control port (it closes FigCraft as its close button does, so FigCraft asks about unsaved changes; on Linux desktops other than Hyprland it can only stop it, and warns first), **Download FigCraft** when it isn't installed. The newest AppImage is picked by version (0.16 after 0.9), and a start from the app no longer lets the AppImage rewrite the menu entry.
- The `taste` quality skill: decide the brief before drawing, vary the layout, keep new blocks coherent, screen economy and a pre-flight check (adapted from UX-UI Agent Skills).

### Changed

- The chat streams individual replies and restores the active conversation on reconnect. Changing the canvas selection updates the composer independently of chat history.
- Canvas navigation keeps a preview visible during scrolling and zooming. After an edit, Zoom to selection (Shift+2) sends changed layers to the renderer. Dragging a nested layer keeps its final position visible while the next frame renders. The zoom percentage updates with the canvas.
- Standalone Review verifies the current document and its images before saving, reuses compressed version history, and checks for external file changes before writing.

- The plugin needs plugin API 4 (FigCraft from late October 2026; checked with 0.17). Its widget filters the remarks (active, to check, questions, with or without done ones), shows each one's status, edits a remark's text on the canvas with a double-click, accepts or sends back a remark to check, and has a property menu: done ones, a compact view, a dark or light theme. It draws as many rows as fit in a widget instead of at most 30.
- The skill catalog re-reads only the skills whose files changed, so large collections don't load the chat server every few seconds.
- The agents' prompts and the Markdown export are in the interface language, so the agents answer in it.
- Status categories are created in the interface language (Open, Question, Check, Done, Rejected in English). A file keeps the names it has, and every part reads both languages; so do the ask options (` · options: ` beside ` · варианты: `).

### Fixed

- A chat server started without the launcher (from a terminal, or by an older app) was never restarted when the code changed: the app kept its old model lists and its old routes, so **Обновить** answered «not found» and models added to pi never showed. The server now says who it is (`/api/server`: its pid, when it started, which copy of the code it runs) and the launcher restarts a server older than the code it runs, whoever started it; a page that reconnects to a restarted server fetches the state again instead of keeping the old one's lists.
- The models an agent listed were read once, when the chat server started: models added to pi's `models.json` (or a CLI updated under the app) never reached the model picker until a restart. The lists are now read again when a CLI or its config changes, and **Settings ▸ Агенты ▸ Обновить** reads them on demand.
- The app updates the plugin in FigCraft again: it asked for `plugin.list` and `plugin.import` as control methods, which FigCraft doesn't have, so a new version was never imported. They now go through `engine.execute`, and a copy of the plugin left under its former id (`tema.figcraft-review`) is removed.
- pi: weaker models (minimax-m3.1-flash) called FigCraft's tools through the `mcp__figcraft` proxy with `args` as a string and were refused again and again. pi now gets each FigCraft tool as a tool of its own with its schema (`directTools`), and the proxy is off.
- pi: a turn the model's provider failed ended without a word in the chat; its error is now shown. So is a turn an agent ends cleanly with neither text nor a tool call.
- Restored previews of the agent's screenshots below tool calls in the React chat, with a gallery for the answer. Screenshots are also kept when a tool result arrives without a start event.

## [0.5.0] - 2026-10-31

First public release.

### Added

- Remarks as native FigCraft annotations: `#N · text`, with the status as the category (Открыто, Вопрос, Проверь, Готово, Отклонено) and replies from the agent.
- `agent/review.py`:
  - Markdown export of the open remarks for a coding agent, with optional context screenshots
  - the agent's loop: `next`, `show`, `done`, `ask` with options, `reject`, `reply`
  - the designer's side: `accept`, `reopen`
  - `annotate` and `--copy` for hotkeys
- FigCraft plugin (plugin API 3): a **Review** widget on the canvas and a **Remark…** panel.
- Agent chat (`sidecar/`) for Claude Code, Codex and pi:
  - context from the selection, @-mentions, remarks and images
  - one history per file, with undo per answer
  - agents in several files at once, each in its own headless FigCraft
  - variants (×N) with an orchestrator
  - a **Замечания** tab and FigCraft comment threads
- Design skills for the chat's agents:
  - Hallmark's 50 themes
  - better-*
  - seven design systems (Material 3, Fluent 2, Carbon, Gravity UI, Material UI, shadcn/ui, Figma Simple Design System)
  - TypeUI, tweakcn and UI UX Pro Max styles
  - a skill library with search, sources, favourites and reference previews
- `skills/opendesign.py` imports OpenDesign's prompt bundles into your own skills; the chat's **Источники** popup runs it with **Скачать** / **Обновить** and shows the progress.
- The FigCraft Review app for Windows (a per-user setup `.exe`) and macOS (a `.dmg` for Apple silicon and Intel), with its own Python:
  - one click starts FigCraft with its control port, imports or updates the plugin, starts the chat and opens it
  - a tray / menu-bar icon: open the chat, copy the remarks, add a remark, start FigCraft, updates
  - updates from GitHub Releases in one click, checked against `SHA256SUMS`; the chat shows a banner when one is out
  - on macOS, `figcraft-cli` for the installed FigCraft is downloaded once
- Linux, macOS and Windows support:
  - clipboard, dialogs, notifications and process handling per OS (`agent/desktop.py`)
  - a Python launcher for the chat (`sidecar/launch.py`) with `figcraft-agent` / `figcraft-agent.cmd` wrappers
  - install scripts in the release bundles

### Fixed

- The skill importers' TypeScript reader: TypeScript stays on 6.0, since 7 has no JS API.
- Windows: agents, figcraft-cli and the MCP bridge no longer open console windows.
- Windows: the chat's agents got no FigCraft tools ("No such tool available") because the MCP bridge wrote in the system code page and crashed on the first non-ASCII tool description (in 0.5.0-rc.1).

[Unreleased]: https://github.com/vornashev/figcraft-review/compare/v0.7.0...HEAD
[0.7.0]: https://github.com/vornashev/figcraft-review/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/vornashev/figcraft-review/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/vornashev/figcraft-review/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/vornashev/figcraft-review/releases/tag/v0.5.0
