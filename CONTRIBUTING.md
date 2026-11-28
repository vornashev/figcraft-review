# Contributing

Issues and pull requests are welcome. For anything bigger than a fix, open an issue first so we can agree on the approach.

## Setup

```sh
rustup target add wasm32-unknown-unknown
cargo build --release --target wasm32-unknown-unknown       # the plugin
npm --prefix sidecar/web ci && npm --prefix sidecar/web run build
```

You need FigCraft 0.13+ running with `--control 7979` to try anything end to end. [AGENTS.md](AGENTS.md) is the guide for coding agents working through remarks.

## Tests

| Suite | Command | Needs |
|---|---|---|
| Plugin | `cargo test` | — |
| Lint | `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `ruff check .` | — |
| CLI and chat server | `python3 -m unittest discover -s agent -p 'test_*.py'` and `… -s sidecar …` | — |
| Chat page | `npm --prefix sidecar/web test` (Vitest) | — |
| Chat in a browser | `node sidecar/test_ui.mjs [shot.png]` | Chromium (`CHROMIUM=path` for another binary) |
| With FigCraft | `FIGCRAFT_TEST_FILE=some.figcraft python3 -m unittest agent/test_review.py agent/test_plugin.py` | `figcraft-cli`, the built plugin |

CI runs everything except the last row on Linux, macOS and Windows. Run the FigCraft suite yourself before a release, or when you touch `agent/review.py`, `agent/fc.py` or the plugin.

## Style

- Match the surrounding code: its comment density, naming and idiom. Python uses the standard library only.
- Commit messages are one plain sentence saying what changed and why («Stop looking for docked panels once a FigCraft without them answers»), with no type prefixes.
- Add a line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md) for anything a user would notice. CI checks for one, unless the PR has the `skip-changelog` label.
- Texts come in Russian and English, gettext-style: write the Russian text in `tr("…")` (Python, English in `sidecar/texts.py`; the agents' prompts in `sidecar/prompts_en.py`), `t("…")` (the chat, English in `sidecar/web/src/locales/en.ts`; `tsc` fails on a missing one) or `tr(lang, "…")` (the plugin, English in `src/i18n.rs`). The CLI's texts are keyed in `agent/i18n.py`. Keep the labels' format (`#N · text`) intact; status names are read in both languages.

## Releases

The version lives in `Cargo.toml`, `figcraft-plugin.json` and `sidecar/web/package.json`; `scripts/release.py` keeps them equal.

1. On an up-to-date `main` with green CI, run `python3 scripts/release.py 0.6.0` (or `0.6.0-rc.1` for a prerelease). It:
   - bumps the versions
   - moves *Unreleased* into a dated section of the CHANGELOG
   - runs the tests (the FigCraft suite too when `FIGCRAFT_TEST_FILE` is set)
   - commits «Release v0.6.0» and tags it
2. Check the commit, then push it: `git push origin main v0.6.0`.
3. The **Release** workflow builds the plugin and the chat page, then packages the plugin zip, the Linux, macOS and Windows bundles, and the apps: the Windows setup (Inno Setup) and the macOS `.dmg` for arm64 and x64, each with Python from `packaging/runtime.json`. It smoke-tests each bundle and app on its own OS: the setup is installed silently, `app.py --check` starts the chat's server, and the setup is uninstalled. Then it publishes a GitHub release with the CHANGELOG section as notes, plus `SHA256SUMS` and build provenance.

To try the installers without a release, run the **Release** workflow by hand (Actions ▸ Release ▸ Run workflow): it builds and tests every asset and keeps them as workflow artifacts, without publishing.

If a release test needs a correction after tagging, land the test on `main`. Run **Release** from `main` with the existing tag in `retry_tag`. The workflow pins every package to the tagged commit, exercises the native binaries with the updated integration test, then runs the installer checks and publishes to the original tag.

Versions follow SemVer while still 0.x. A new feature or a change to the CLI, label or export format bumps the minor version; a fix bumps the patch.
