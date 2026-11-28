# Notes for agents

- Remarks come as a `# FigCraft — <file> · N замечаний` Markdown document (or run `agent/review.py` yourself). Each `## N. text` is the instruction; its bullets name the layer (`· #ID`), its path (◇ marks an instance) and the component to edit instead of the instance.
- Map values to the file's design system (variables, text styles, components) rather than raw colours and sizes.
- Work through them with `agent/review.py next` and `show N` (`--shots` for a PNG of the context).
- After a fix: `agent/review.py done N "what changed"` — the remark goes to the designer as Check («Проверь»), who accepts it or sends it back open. A question: `ask N "…" --option "A" --option "B"` (the designer picks an option or answers; the remark comes back open). Won't do: `reject N "why"`. Never edit the `#N ·` labels by hand.
- The export lists only open remarks; questions, Check and suggestions wait for the designer — leave them.
- A design review: leave each finding as `agent/review.py propose ID "what to do" --why "why"` (the chat's agents: the `propose` tool), and change nothing until the designer approves. Approved suggestions come back as open remarks with the designer's answers.
- One agent per FigCraft document: the undo history is shared.
- `sidecar/` and `agent/` are script folders, not packages: they put each other on `sys.path` at import time. Lint with `mise x ruff@0.17.3 -- ruff check sidecar agent` and test with `python3 -m unittest` — a type checker without a config says those imports are missing, which is expected here.
