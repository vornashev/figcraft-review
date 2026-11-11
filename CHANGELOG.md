# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/). The `#N · text` annotation label and the Markdown export are public formats: changes to them go under **Changed**.

## [Unreleased]

### Added

- English. Everything follows the system's interface language (Russian when it comes first, English otherwise): the chat, the tray, the plugin's panel and widget, the CLI's notifications and the Windows installer. **Settings ▸ Language** in the chat pins one, and the plugin gets a **Language…** command the chat and the CLI set for it.
- Brand looks from [UX-UI Agent Skills](https://github.com/plugin87/ux-ui-agent-skills): `skills/designmd.py` imports about 1,500 measured brand specs (DESIGN.md) as styles in a new **Бренды** category; the **Источники** popup downloads them like OpenDesign. The Thai brands come with `--all`.
- UI UX Pro Max product types: 192 `uipro-product-*` styles (SaaS, Fintech, Healthcare, Pet Services…), each with the catalog's palette of 16 tokens, its primary and secondary styles linked to the `uipro-*` skills, the landing pattern, decision rules and anti-patterns. The category (as on uupm.cc, plus Productivity, Lifestyle, Social & Community, Media & Publishing, Public & Non-profit) shows beside the title and is searchable. Previously only the 79 styles were imported.
- The chat's «FigCraft doesn't answer» banner says why and fixes it in one click: **Start FigCraft** when it's closed (with `--control 7979`, no terminal needed), **Restart** when it runs without its control port (it closes FigCraft as its close button does, so FigCraft asks about unsaved changes; on Linux desktops other than Hyprland it can only stop it, and warns first), **Download FigCraft** when it isn't installed. The newest AppImage is picked by version (0.16 after 0.9), and a start from the app no longer lets the AppImage rewrite the menu entry.
- The `taste` quality skill: decide the brief before drawing, vary the layout, keep new blocks coherent, screen economy and a pre-flight check (adapted from UX-UI Agent Skills).

### Changed

- The skill catalog re-reads only the skills whose files changed, so large collections don't load the chat server every few seconds.
- The agents' prompts and the Markdown export are in the interface language, so the agents answer in it.
- Status categories are created in the interface language (Open, Question, Check, Done, Rejected in English). A file keeps the names it has, and every part reads both languages; so do the ask options (` · options: ` beside ` · варианты: `).

### Fixed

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

[Unreleased]: https://github.com/vornashev/figcraft-review/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/vornashev/figcraft-review/releases/tag/v0.5.0
