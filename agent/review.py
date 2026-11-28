#!/usr/bin/env python3
"""Design remarks in FigCraft annotations: numbered, one status each, replies from the agent.

  review.py                     Markdown of the open remarks for the agent
  review.py --all               every remark, done ones too
  review.py --shots             with a PNG of each remark's context
  review.py --copy              also to the clipboard with a notification; bind it to a key
  review.py annotate            ask for a remark on the selected layers in a dialog; bind it to a key
  review.py list                one line per remark
  review.py next                the first open remark (an agent's loop: next → fix → done)
  review.py show N              one remark in full
  review.py add [ID] TEXT       a remark on layer ID (default: the selection)
  review.py propose ID TEXT [--why WHY]   the agent's suggestion on layer ID (status «Предложение»/Suggestion): the
                                designer approves it (→ open), declines it or answers it
  review.py approve N [TEXT]    the designer takes a suggestion (→ «Открыто»/Open, TEXT as the answer)
  review.py decline N [TEXT]    the designer turns a suggestion down (→ «Отклонено»/Rejected)
  review.py done N [TEXT]       the agent's fix: #N goes to «Проверь»/Check for the designer, TEXT as the reply
  review.py ask N TEXT [--option A --option B…]   a question back (status «Вопрос»/Question), with answers to pick
  review.py accept N            the designer takes the fix (status «Готово»/Done)
  review.py reject N TEXT       won't do, and why
  review.py reopen N [TEXT]
  review.py reply N TEXT        a reply without a status change
  --as NAME                     who replies (default Claude)

A remark is a native annotation (Dev Mode, Shift+D): its label is `#N · text`, then reply lines
`↳ Author: text`; its category is the status, named in Russian or English (agent/i18n.py). Same format as
the plugin (src/review.rs).
"""
import os
import re
import sys

import desktop
import i18n
from fc import FC
from paths import facts

HERE = os.path.dirname(os.path.abspath(__file__))
PLUGIN = "vornashev.figcraft-review"
SHOTS = os.path.join(desktop.runtime_dir(), "figcraft-review")
STATUSES = {"open": "#F7768E", "question": "#E0AF68", "review": "#7DCFFF", "done": "#9ECE6A", "rejected": "#737AA2",
            "proposal": "#BB9AF7"}
BY_NAME = i18n.BY_NAME  # a category name in either language → status
ACTIVE = ("open", "question", "review", "proposal")  # not closed; the agent gets only "open" ones
VERBS = {"done": "review", "ask": "question", "reject": "rejected", "reopen": "open", "accept": "done",
         "approve": "open", "decline": "rejected"}  # a verb → the status it sets
HEAD = re.compile(r"^#(\d+)\s*·\s*(.*)$", re.S)
REPLY = re.compile(r"^↳\s*([^:]{1,40}):\s*(.*)$")


def parse(label):
    """label → {num, text, replies}."""
    body, replies = [], []
    for line in (label or "").split("\n"):
        m = REPLY.match(line)
        if m and (body or replies):
            replies.append((m[1].strip(), m[2].strip()))
        elif replies:  # a reply continued on the next line
            replies[-1] = (replies[-1][0], replies[-1][1] + "\n" + line)
        else:
            body.append(line)
    text = "\n".join(body).strip()
    m = HEAD.match(text)
    num, text = (int(m[1]), m[2].strip()) if m else (None, text)
    return {"num": num, "text": text, "replies": replies}


def build(n):
    return "\n".join([f"#{n['num']} · {n['text']}"] + [f"↳ {a}: {r}" for a, r in n.get("replies") or []])


plural = i18n.plural


def ensure_statuses(fc):
    """The document's category name for each status: the one it has, in whichever language, else a new one
    in the interface language."""
    names = {}
    for c in fc.cmd("annotation.categories")["categories"]:
        key = BY_NAME.get(c["name"])
        if key and key not in names:
            names[key] = c["name"]
    for key, color in STATUSES.items():
        if key not in names:
            names[key] = i18n.status_name(key)
            fc.cmd("annotation.addCategory", name=names[key], color=color)
    return names


def remarks(fc, doc):
    """Every remark on every page; unnumbered annotations get the next numbers (and «Открыто»/Open)."""
    pages = doc["pages"]
    lists = None
    if len(pages) > 1 and getattr(fc, "supports_read_batch", isinstance(fc, FC)):
        try:
            got = fc.batch(
                [{"command": "annotation.list", "params": {"page": page["id"]}} for page in pages],
                label="Remarks",
            )
            if isinstance(got, list) and len(got) == len(pages) and all(isinstance(x, dict) for x in got):
                lists = [x.get("annotations") or [] for x in got]
        except Exception:
            lists = None
    if lists is None:
        lists = [fc.cmd("annotation.list", page=page["id"])["annotations"] for page in pages]
    out = []
    for page, anns in zip(pages, lists):
        for a in anns:
            cat = (a.get("category") or {}).get("name")
            out.append(dict(parse(a.get("label")), page=page, layer=a["id"], name=a.get("name"), index=a["index"],
                            status=BY_NAME.get(cat)))
    last = max([r["num"] for r in out if r["num"]] or [0])
    for r in out:
        if r["num"] is None or r["status"] is None:
            if r["num"] is None:
                last += 1
                r["num"] = last
            r["status"] = r["status"] or "open"
            save(fc, r)
    return sorted(out, key=lambda r: r["num"])


def save(fc, r):
    fc.cmd("annotation.edit", id=r["layer"], index=r["index"], label=build(r), category=ensure_statuses(fc)[r["status"]])


def add(fc, rs, ids, text):
    """New remarks #N… on layers ids; their numbers."""
    num = max([r["num"] for r in rs] or [0]) + 1
    nums, name = [], ensure_statuses(fc)["open"]
    for i in ids:
        fc.cmd("annotation.add", id=i, label=build({"num": num, "text": text}), category=name)
        nums.append(num)
        num += 1
    refresh_widgets(fc)
    return nums


def propose(fc, rs, layer, text, why="", who="Claude"):
    """The agent's suggestion #N on layer `layer`, with why as its first reply; its number. The designer decides:
    approve (→ open, for the agent to do), decline, or answer — in the chat's panel or on the canvas, where a
    comment pin (`pin`) mirrors it."""
    num = max([r["num"] for r in rs] or [0]) + 1
    r = {"num": num, "text": text.strip(), "replies": [(who, why.strip())] if why and why.strip() else []}
    fc.cmd("annotation.add", id=layer, label=build(r), category=ensure_statuses(fc)["proposal"])
    pin(fc, layer, r)
    refresh_widgets(fc)
    return num


# A suggestion shows on the canvas as a comment thread pinned to its layer: «#N · text», why, how to answer. Annotations
# show only in Dev Mode; the pin shows in Design. The annotation keeps the status: the pin is how the designer sees
# the suggestion on the design and answers it there (sync_pins reads the answer back and closes the thread).
YES, NO = ("👍", "+1", "thumbsup", "✅", "👌"), ("👎", "-1", "thumbsdown", "❌", "🚫")


def pin(fc, layer, r):
    """The suggestion's comment thread, pinned near the top right of its layer; its id, or None without comments."""
    try:
        b = fc.node(layer, 0, fields=["absoluteBounds"]).get("absoluteBounds") or {}
        why = r["replies"][0][1] if r.get("replies") else ""
        text = "\n\n".join(x for x in (f"#{r['num']} · {r['text']}", why, i18n.t("pin.hint")) if x)
        x, y = b.get("x", 0) + max(b.get("width", 0) - 12, 0), b.get("y", 0) + min(12, b.get("height", 0) / 2)
        return fc.cmd("comment.add", x=x, y=y, text=text, anchor=layer).get("id")
    except (RuntimeError, AttributeError, TypeError):  # an app without comments: the panel and Dev Mode still have it
        return None


def pin_num(thread):
    """The suggestion a comment thread is the pin of (an agent's thread «#N · …»), else None."""
    m = HEAD.match(thread.get("text") or "") if thread.get("agent") else None
    return int(m[1]) if m else None


def _emojis(reactions):
    out = set()
    for x in reactions or []:
        e = (x.get("emoji") or x.get("name")) if isinstance(x, dict) else x
        if isinstance(x, dict) and x.get("agent") is True:
            continue
        if e:
            out.add(str(e).strip(":"))
    return out


def pin_answer(thread):
    """The designer's answer on the canvas: ("approve" | "decline", text, who) or None. A reply of their own approves
    with it; otherwise 👍 approves and 👎 declines."""
    said = [x for x in thread.get("replies") or [] if not x.get("agent") and (x.get("text") or "").strip()]
    if said:
        return "approve", "\n".join(x["text"].strip() for x in said), said[-1].get("author") or i18n.t("designer")
    got = _emojis(thread.get("reactions"))
    if got & set(YES):
        return "approve", "", None
    if got & set(NO):
        return "decline", "", None
    return None


def sync_pins(fc, rs, threads=None):
    """Answers given on the canvas move their suggestions on; a decided suggestion's pin is resolved, and one without
    a pin yet (made before pins, or when comments failed) gets it. Whether a status changed. Without comments in the
    app: nothing to do."""
    if not rs:
        return False
    if threads is None:
        try:
            threads = fc.cmd("comment.list", page="all", filter="all").get("comments") or []
        except RuntimeError:
            return False
    by = {r["num"]: r for r in rs}
    changed = False
    for t in threads:
        r = by.get(pin_num(t))
        if r is None or t.get("resolved"):
            continue
        if r["status"] == "proposal":
            got = pin_answer(t)
            if not got:
                continue
            verb, text, who = got
            if text:
                r["replies"].append((who, text))
            r["status"] = VERBS[verb]
            save(fc, r)
            changed = True
        try:
            fc.cmd("comment.resolve", id=t["id"])
        except RuntimeError:
            pass
    pinned = {pin_num(t) for t in threads}
    for r in rs:
        if r["status"] == "proposal" and r["num"] not in pinned:
            pin(fc, r["layer"], r)
    if changed:
        refresh_widgets(fc)
    return changed


def push_language(fc, lang=None):
    """Tell the plugin the interface language (it can't read the settings or the system); its widgets redraw when it
    changed. No plugin, or an old one without the command: nothing to do."""
    try:
        out = fc.tool("run_command", {"command": "plugin.run",  # cmd() can't take a `command` parameter
                                      "params": {"id": PLUGIN, "command": "language", "params": {"lang": lang or i18n.lang()}}})
        if (out.get("output") or {}).get("changed"):
            refresh_widgets(fc)
    except (RuntimeError, AttributeError):
        pass


def refresh_widgets(fc):
    """Redraw the plugin's widgets so their ticks follow (no plugin: nothing to do)."""
    try:
        for w in fc.cmd("widget.list").get("widgets") or []:
            if w.get("plugin") == PLUGIN:
                fc.cmd("widget.click", id=w["id"], target="refresh")
    except RuntimeError:
        pass


def shot(fc, doc, r, chain):
    """PNG of the remark's context: the smallest layer around it at least 320×160 (or the top frame)."""
    ctx = next((c for c in reversed(chain) if c.get("width", 0) >= 320 and c.get("height", 0) >= 160), chain[0])
    folder = os.path.join(SHOTS, re.sub(r"[^\w.-]+", "-", doc.get("name") or "design"))
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"{r['num']}.png")
    fc.shot(ctx["id"], path, 800)
    return path, ctx


def remark_md(fc, doc, r, tops, shots=False):
    f = facts(fc, r["layer"], tops)
    t = i18n.t
    status = "" if r["status"] == "open" else f" ({i18n.status_name(r['status']).lower()})"
    lines = [f"## {r['num']}. {r['text'] or t('md.untitled')}{status}",
             f"- **{t('md.layer')}:** `{f['type']}` «{f['name']}» · #{r['layer']}",
             f"- **{t('md.path')}:** {f['path']}"]
    if f["mains"]:
        lines.append(f"- **{t('md.component')}:** {' › '.join(f['mains'])}")
    if len(doc["pages"]) > 1:
        lines.append(f"- **{t('md.page')}:** {r['page']['name']}")
    if f["text"] is not None:
        lines.append(f"- **{t('md.text')}:** \"{f['text'][:120]}\"")
    lines.append(f"- **{t('md.size')}:** {f['size']}")
    if shots:
        try:
            path, ctx = shot(fc, doc, r, f["chain"])
            lines.append(f"- **{t('md.shot')}:** {path} («{ctx.get('name')}»)")
        except RuntimeError:
            pass
    lines += [f"- **{t('md.reply')} ({a}):** {text}" for a, text in r["replies"][-2:]]
    return lines


def markdown(fc, doc, rs, everything=False, shots=False):
    shown = [r for r in rs if everything or r["status"] == "open"]
    waiting = sum(r["status"] in ("question", "review", "proposal") for r in rs)
    me = f"python3 {HERE}/review.py"
    lines = [i18n.t("md.title", name=doc.get("name"), count=plural(len(shown), "remark")), i18n.t("md.intro", me=me), "---"]
    if waiting and not everything:
        lines.insert(2, i18n.t("md.waiting", count=plural(waiting, "remark")))
    tops = {}
    for r in shown:
        pid = r["page"]["id"]
        if pid not in tops:
            tops[pid] = fc.tops(doc, pid)
        lines += remark_md(fc, doc, r, tops[pid], shots)
    if not shown:
        lines.append(i18n.t("md.none"))
    return "\n".join(lines) + "\n"


def question(text):
    """A reply as (question, [options]); options come from ask --option."""
    q, opts = i18n.split_options(text)
    return q.strip(), [o.split(") ", 1)[-1].strip() for o in re.split(r";\s*(?=\d+\) )", opts) if o.strip()] if opts else []


def find(rs, n):
    for r in rs:
        if r["num"] == n:
            return r
    sys.exit(f"no remark #{n}")


def line(r):
    return (f"#{r['num']} [{i18n.status_name(r['status'])}] {r['text'][:80]}  — #{r['layer']} «{r['name']}» · {r['page']['name']}"
            + (f"  ({plural(len(r['replies']), 'reply')})" if r["replies"] else ""))


def notify(title, body=""):
    desktop.notify("FigCraft", title, body)


def annotate(fc, doc, rs):
    """Ask for a remark on the selected layers and add it (the hotkey's side of `add`)."""
    ids = doc.get("selection") or []
    if not ids:
        notify(i18n.t("annotate.none"), i18n.t("annotate.select"))
        return
    n = fc.node(ids[0], 0)
    more = i18n.t("more", n=len(ids) - 1) if len(ids) > 1 else ""
    text = desktop.prompt(i18n.t("annotate.title", num=max([r["num"] for r in rs] or [0]) + 1),
                          i18n.t("annotate.on", name=n.get("name"), type=n.get("type", "").lower(), more=more))
    if not text:
        return
    nums = add(fc, rs, ids, text)
    notify(i18n.t("added", nums=f"{nums[0]}" + (f"–#{nums[-1]}" if len(nums) > 1 else "")), text)


def main(args):
    if args[:1] in (["-h"], ["--help"]):
        print(__doc__.strip())
        return
    author = "Claude"
    if "--as" in args:
        i = args.index("--as")
        author, args = args[i + 1], args[:i] + args[i + 2:]
    options = []
    while "--option" in args:
        i = args.index("--option")
        options.append(args[i + 1])
        args = args[:i] + args[i + 2:]
    copy, everything, shots = "--copy" in args, "--all" in args, "--shots" in args
    args = [a for a in args if a not in ("--copy", "--all", "--shots")]
    fc = FC()
    doc = fc.doc(1)
    push_language(fc)
    ensure_statuses(fc)
    rs = remarks(fc, doc)
    if sync_pins(fc, rs):  # answers given on the canvas
        rs = remarks(fc, doc)
    verb = args[0] if args else None

    if verb == "annotate":
        annotate(fc, doc, rs)
        return
    if verb == "list":
        print("\n".join(line(r) for r in rs) or "no remarks")
        return
    if verb in ("next", "show"):
        if verb == "next":
            todo = [r for r in rs if r["status"] == "open"]
            if not todo:
                waiting = sum(r["status"] == "question" for r in rs)
                print("no open remarks" + (f" ({waiting} waiting for an answer)" if waiting else ""))
                return
            r = todo[0]
        else:
            r = find(rs, int(args[1].lstrip("#")) if len(args) > 1 and args[1].lstrip("#").isdigit() else sys.exit("usage: review.py show N"))
        print("\n".join(remark_md(fc, doc, r, fc.tops(doc, r["page"]["id"]), shots)))
        return
    if verb == "add":
        rest = args[1:]
        ids = [int(rest.pop(0))] if rest and rest[0].isdigit() else doc.get("selection") or []
        if not ids or not rest:
            sys.exit("usage: review.py add [ID] TEXT  (or select a layer)")
        for i, num in zip(ids, add(fc, rs, ids, " ".join(rest))):
            print(f"#{num} on #{i}")
        return
    if verb == "propose":
        why = ""
        if "--why" in args:
            i = args.index("--why")
            why, args = " ".join(args[i + 1:i + 2]), args[:i] + args[i + 2:]
        if len(args) < 3 or not args[1].lstrip("#").isdigit():
            sys.exit("usage: review.py propose ID TEXT [--why WHY]")
        print(f"#{propose(fc, rs, int(args[1].lstrip('#')), ' '.join(args[2:]), why, author)} → {i18n.status_name('proposal')}")
        return
    if verb in VERBS or verb == "reply":
        if len(args) < 2 or not args[1].lstrip("#").isdigit():
            sys.exit(f"usage: review.py {verb} N TEXT")
        r = find(rs, int(args[1].lstrip("#")))
        text = " ".join(args[2:]).strip()
        if verb in ("ask", "reject", "reply") and not text:
            sys.exit(f"review.py {verb} needs a text")
        if verb == "ask" and options:
            text += i18n.options_marker() + "; ".join(f"{i}) {o}" for i, o in enumerate(options, 1))
        if text:
            r["replies"].append((author, text))
        r["status"] = VERBS.get(verb, r["status"])
        save(fc, r)
        sync_pins(fc, rs)  # a suggestion decided here: its pin on the canvas closes
        refresh_widgets(fc)
        print(f"#{r['num']} → {i18n.status_name(r['status'])}")
        return
    if verb:
        sys.exit(__doc__)

    md = markdown(fc, doc, rs, everything, shots)
    print(md)
    if copy:
        if not desktop.copy(md):
            notify(i18n.t("copy.failed"), i18n.t("copy.no_tool"))
            return
        n = sum(everything or r["status"] == "open" for r in rs)
        notify(i18n.t("copied", count=plural(n, "remark")), doc.get("name") or "")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # an agent reads it through a pipe, which on Windows isn't UTF-8
    try:
        main(sys.argv[1:])
    except RuntimeError as e:  # app not running, window hidden too long…
        if "--copy" in sys.argv or "annotate" in sys.argv:
            notify(i18n.t("no_answer"), str(e)[:200])
        sys.exit(str(e)[:500])
