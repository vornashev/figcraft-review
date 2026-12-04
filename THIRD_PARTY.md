# Third-party content

FigCraft Review's own code is MIT (see [LICENSE](LICENSE)). The design skills under `skills/skills/` are adapted from other projects; each folder has an `ATTRIBUTION.md` with the exact source and revision, and a `LICENSE` where the upstream one applies.

| Skills | Source | License |
|---|---|---|
| `hallmark`, `hallmark-*` (51) | [nutlope/hallmark](https://github.com/nutlope/hallmark) @ `8f6969f`, themes and preview pictures | MIT |
| `better-*` (7) | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) @ `672ae44` | MIT |
| `states`, `stress-test` | Inspired by `state-machine` and `break` from [jakubkrehel/skills](https://github.com/jakubkrehel/skills) @ `672ae44`, rewritten for FigCraft | MIT |
| `tweakcn-*` (42) | [jnsahaj/tweakcn](https://github.com/jnsahaj/tweakcn) @ `a3b47b3`, theme presets | Apache-2.0 |
| `typeui-*` (67) | [bergside/awesome-design-skills](https://github.com/bergside/awesome-design-skills) @ `f631a09` | MIT |
| `uipro-*` (80 styles), `uipro-product-*` (194 product types) | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) @ `5b829a2`, `styles.csv`; `products.csv`, `colors.csv`, `ui-reasoning.csv`, `landing.csv` | MIT |
| `taste` | [plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills) @ `def84a7`, `taste/design-taste.md` rewritten for FigCraft | MIT |
| `design-*` (7) | Own instructions; theme values from the design systems' npm packages (`@carbon/themes`, `@fluentui/tokens`, `@gravity-ui/uikit`, `@material/web`, `@mui/material`), named with versions in each `ATTRIBUTION.md` | upstream license in `references/upstream/LICENSE` |
| fonts in `design-*/assets/fonts` | Inter, IBM Plex Sans, Roboto, Geist via [Fontsource](https://fontsource.org) | OFL-1.1 (`assets/fonts/LICENSE`) |

Not in this repository:

- **OpenDesign** prompts and reference images are not licensed for redistribution. `python3 skills/opendesign.py` imports them into your own skills (`~/.config/figcraft-agent/skills`).
- **UX-UI Agent Skills** brand specs ([plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills), MIT; brand names, logos and typefaces belong to their owners) are about 27 MB. `python3 skills/designmd.py` imports them, pinned and checked against the upstream sha256, into your own skills as `uxui-*`.

The Windows and macOS installers carry a Python runtime from [python-build-standalone](https://github.com/astral-sh/python-build-standalone) (CPython: PSF-2.0, with the licences of its bundled libraries in `python/`), and the tray app's packages: [pystray](https://github.com/moses-palmer/pystray) (LGPL-3.0, unmodified; its source is on PyPI), [Pillow](https://github.com/python-pillow/Pillow) (MIT-CMU), six (MIT) and, on macOS, [PyObjC](https://github.com/ronaldoussoren/pyobjc) (MIT). The standalone app includes the native engine.

The chat page (`sidecar/web`) bundles React and React DOM (MIT), `@mdi/js` (Apache-2.0), and Golos Text and JetBrains Mono (OFL-1.1) from Fontsource. The plugin links [figcraft-plugin-sdk](https://github.com/storytold/figcraft).

The chat and the agent's vector icon catalog use Lucide 1.80.0. The distribution includes the ISC and Feather MIT notices in [the Lucide license](docs/LICENSE-lucide.txt).

Release bundles include the FigCraft 0.18.1 CLI (Apache-2.0), built with Review’s [prepared-save patch](packaging/figcraft-prepared-save.patch), and the web engine from the same revision with Review’s [canvas motion patch](packaging/figcraft-canvas-motion.patch). Its shell and notices come from the [upstream release](https://github.com/storytold/figcraft/releases/tag/v0.18.1). The engine directory includes both patches. The native and web distributions include their accompanying licenses and notices.
