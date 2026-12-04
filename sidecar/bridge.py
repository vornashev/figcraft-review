#!/usr/bin/env python3
"""MCP server an agent runs in place of FigCraft's: it hands each request to the chat server, which runs it
in that file's own headless FigCraft (a guest in the app's live session), so agents in different files work
at once and whatever tab or workspace is in front.

  bridge.py --doc KEY --port 7980 --token TOKEN [--slot N] [--turn ID]      (server.py writes this into the MCP config)

Besides FigCraft's tools (trimmed to cut per-request schema tokens) the agent gets:
- build (a tree in one undo step, with defs/use/items templates, row/col/text shorthands, and section placeholders)
- apply_tokens (create/update a collection, variables and text styles — or import from a style skill — in one batch)
- get_nodes (batch-read many layers by ids or by a node.find query in one call)
- lint_frame (fast structural + token check of a frame with zero image tokens)
- styles (the style & task skill library)
- variants, lane, propose (outside a variants lane, slot 0).
"""
import http.client
import json
import re
import sys

import icons  # beside this script, which is on the path
from texts import tr  # beside this script, which is on the path


INIT_INSTRUCTIONS = (
    "FigCraft canvas MCP (1 unit = 1 px, x right, y down; child x/y relative to parent frame). "
    "Prefer build, apply_tokens, get_nodes, lint_frame, screenshot."
)


TREES = {"get_node", "get_nodes", "inspect_document", "inspect_ui"}  # layer trees: what they leave out is the default
GRID = {"columnTracks", "rowTracks", "gridColumns", "gridRows"}

# Native FigCraft MCP tools that are forbidden (open/save), unused GUI automation, or superseded by build/batch.
DROP_NATIVE = {
    "open_file",
    "save_file",
    "pointer",
    "key",
    "type_text",
    "inspect_ui",
    "wait_for_changes",
    "redo",
    "create_node",
}
TOOL_DESC_MAX = 320
PROP_DESC_MAX = 180


def _clip_desc(text, limit):
    if not isinstance(text, str) or len(text) <= limit:
        return text
    cut = text[:limit]
    end = max(cut.rfind(". "), cut.rfind("; "), cut.rfind("\n"))
    return (cut[: end + 1] if end >= limit // 2 else cut.rsplit(" ", 1)[0]).rstrip() + "…"


def trim_tools(tools):
    """Drop unused/forbidden native tools and tighten verbose schema prose without altering short descriptions."""
    out = []
    for tool in tools:
        if not isinstance(tool, dict) or tool.get("name") in DROP_NATIVE:
            continue
        t = dict(tool)
        if "description" in t:
            t["description"] = _clip_desc(t["description"], TOOL_DESC_MAX)
        schema = t.get("inputSchema")
        if isinstance(schema, dict) and isinstance(schema.get("properties"), dict):
            props = {}
            for k, v in schema["properties"].items():
                if isinstance(v, dict) and isinstance(v.get("description"), str) and len(v["description"]) > PROP_DESC_MAX:
                    props[k] = {**v, "description": _clip_desc(v["description"], PROP_DESC_MAX)}
                else:
                    props[k] = v
            t["inputSchema"] = {**schema, "properties": props}
        out.append(t)
    return out


BUILD = {
    "name": "build",
    "description": (
        "Build layers from a nested tree in ONE undo step (batch of node.create, variable.bind, style.apply, "
        "instance.create). Node: {type? (frame|row|col|text|rectangle|ellipse|line|arrow|polygon|star|vector|icon|"
        "component|section…; row=horizontal+crossAlign:center, col=vertical), name?, text?, x?, y?, width?, height?, "
        "children?, textStyle?/fillStyle?/strokeStyle?/effectStyle?, component? (name or id), properties?, and "
        "node.set keys (layout, gap, padding/pad, sizingH/sizingV or sizing:\"fill hug\", cornerRadius/r, fill/bg, "
        "stroke, strokeWeight, strokeCap/startCap/endCap, strokeJoin, dashes, rotation, opacity, clip…)}. "
        "Vectors: {type:\"vector\", path:\"M… Q…\" (or points:[[x,y],…], closed?), stroke, strokeWeight, fill?}. "
        "Lucide icons: {type:\"icon\", icon:\"mouse-pointer-2\", size?:24, color?:\"$var\"|\"#hex\", strokeWeight?:2}. "
        "Text child shorthands: \"Hello\" or [\"Hello\",\"Body\",\"$color/text\"]. \"$name\" binds a variable. "
        "Use defs:{tpl:{…}} + {use:\"tpl\", items:[{…}]} with {{key}} placeholders for repeated rows/cards/items "
        "instead of repeating JSON. Frames default to transparent and hug unsized layout axes. "
        "Pass lint:true and/or screenshot:true to inspect created root frame(s) in the same tool call."
    ),
    "inputSchema": {"type": "object", "required": ["tree"], "properties": {
        "tree": {"description": "A node or list of nodes", "anyOf": [{"type": "object"}, {"type": "array"}]},
        "defs": {"type": "object", "description": "Reusable templates {name: node} for {use, items?, with?}"},
        "parent": {"description": "Target frame id (default: current page)", "anyOf": [{"type": "integer"}, {"type": "string"}]},
        "label": {"type": "string", "description": "Undo label (default \"Build\")"},
        "verbose": {"type": "boolean", "description": "Return every created layer id (default: key ids when >12 layers)"},
        "lint": {"type": "boolean", "description": "Run lint_frame on created root frame(s) in the same call"},
        "screenshot": {"type": "boolean", "description": "Return PNG screenshot(s) (maxSize 960, up to 4 roots) in the same call"}}},
}
APPLY_TOKENS = {
    "name": "apply_tokens",
    "description": (
        "Create or update a variable collection, variables and text styles in ONE batch (0.2s). "
        "Pass style (a skill name from styles) to import its palette/radii/fonts automatically, and/or inline "
        "colors/numbers/strings/textStyles. Multi-mode: modes:[\"Light\",\"Dark\"] and value:{\"Light\":…,\"Dark\":…}. "
        "textStyles accepts {fontFamily,fontStyle,fontSize,lineHeight?,letterSpacing?} or [family,style,size,lh?,ls?]; "
        "missing fonts fall back to installed ones and are reported."
    ),
    "inputSchema": {"type": "object", "properties": {
        "style": {"type": "string", "description": "Style/system skill name to import tokens from"},
        "collection": {"type": "string", "description": "Collection name (default: skill title or \"Tokens\")"},
        "modes": {"type": "array", "items": {"type": "string"}, "description": "Mode names (e.g. [\"Light\",\"Dark\"])"},
        "prefix": {"type": "string", "description": "Optional prefix for variable/style names (e.g. \"V1/\")"},
        "colors": {"type": "object", "description": "{name: \"#hex\" | {mode: \"#hex\"} | {alpha|mix|alias}}"},
        "numbers": {"type": "object", "description": "{name: number | {mode: number}}"},
        "strings": {"type": "object", "description": "{name: string | {mode: string}}"},
        "textStyles": {"type": "object", "description": "{name: [family,style,size,lh?,ls?] | {fontFamily,…}}"},
        "label": {"type": "string", "description": "Undo label"}}},
}
GET_NODES = {
    "name": "get_nodes",
    "description": (
        "Read many layers in ONE call instead of looping get_node. Pass ids:[…] or find:{root?,name?,type?,text?,"
        "component?,limit?}. Defaults to compact geometry/text/fill/style fields; pass fields:[…] or outline:true."
    ),
    "inputSchema": {"type": "object", "properties": {
        "ids": {"type": "array", "items": {"anyOf": [{"type": "integer"}, {"type": "string"}]}},
        "find": {"type": "object", "description": "node.find params: {root?, name?, type?, text?, component?, limit?}"},
        "fields": {"type": "array", "items": {"type": "string"}},
        "outline": {"type": "boolean"}}},
}
LINT_FRAME = {
    "name": "lint_frame",
    "description": (
        "Fast structural and design-system check of a frame (0 image tokens): catches unfilled ⏳ placeholders, "
        "zero-size layers, clipped/overflowing children, overlapping sibling texts, raw unbound colours, unstyled "
        "text and default layer names. Run before taking the final screenshot."
    ),
    "inputSchema": {"type": "object", "required": ["id"], "properties": {
        "id": {"anyOf": [{"type": "integer"}, {"type": "string"}], "description": "Frame id to check"},
        "depth": {"type": "integer", "description": "Max depth (default 16)"},
        "checkTokens": {"type": "boolean", "description": "Check unbound colours and text styles (default true)"}}},
}
STYLES = {
    "name": "styles",
    "description": (
        "Search or load design systems, component libraries, visual styles and task bundles (group=\"task\"). "
        "Without name: filtered list by query words and optional group. With name: full SKILL.md."
    ),
    "inputSchema": {"type": "object", "properties": {
        "query": {"type": "string"},
        "group": {"type": "string", "enum": ["system", "library", "style", "task"]},
        "name": {"type": "string", "description": "A name from the list: load that skill in full"}}},
}
SIZE = {"type": "object", "required": ["width", "height"],
        "properties": {"width": {"type": "number"}, "height": {"type": "number"}}}
VARIANTS = {
    "name": "variants",
    "description": (
        "Start side-by-side variants: places one frame per direction and runs an independent agent lane per frame. "
        "Call once when asked for ×N options after picking directions with styles; then end with a short plan. "
        "axis: style|structure|adaptive. base: top-level frame id to copy."
    ),
    "inputSchema": {"type": "object", "required": ["directions"], "properties": {
        "axis": {"type": "string", "enum": ["style", "structure", "adaptive"]},
        "base": {"type": "string", "description": "Frame id to copy as base"},
        "frame": {**SIZE, "description": "Anchor screen size (not needed with base)"},
        "directions": {"type": "array", "minItems": 1, "maxItems": 6,
                       "items": {"type": "object", "required": ["title", "idea"], "properties": {
                           "title": {"type": "string", "description": "2–3 words"},
                           "idea": {"type": "string", "description": "Inspiration and product fit"},
                           "style": {"type": "string", "description": "Style name from styles"},
                           "frame": {**SIZE, "description": "Direction's own size (adaptive)"},
                           "brief": {"type": "string", "description": "Direction-specific instructions"}}}}}},
}
LANE = {
    "name": "lane",
    "description": "Send refinement brief into an existing variant lane n (do not edit its frame directly).",
    "inputSchema": {"type": "object", "required": ["n", "brief"], "properties": {
        "n": {"type": "integer", "description": "Variant number"},
        "brief": {"type": "string", "description": "What to change"}}},
}
PROPOSE = {
    "name": "propose",
    "description": (
        "Design review finding: leave a «Suggestion» remark on a layer (what to do + why) without editing the design."
    ),
    "inputSchema": {"type": "object", "required": ["layer", "text", "why"], "properties": {
        "layer": {"description": "Layer id", "anyOf": [{"type": "integer"}, {"type": "string"}]},
        "text": {"type": "string", "description": "Short concrete action"},
        "why": {"type": "string", "description": "One-sentence problem it fixes"}}},
}

NODE_KEYS = {"type", "name", "text", "x", "y", "width", "height", "index", "path", "points", "closed"}
# A placeholder: a section of a skeleton that a later build fills. Its name and a dashed outline mark it meanwhile.
MARK, MARK_STROKE = "⏳ ", "#7DCFFF"
MARK_PROPS = {"stroke": MARK_STROKE, "strokeWeight": 2, "strokeAlign": "inside", "dashes": [8, 6]}
STYLE_KEYS = {"textStyle": None, "fillStyle": "fill", "strokeStyle": "stroke", "effectStyle": None}
FIELDS = {"fills": "fill", "strokes": "stroke"}  # binding fields named after the property
DEFAULT_GET_FIELDS = ["name", "type", "x", "y", "width", "height", "characters", "fills", "styles", "boundVariables"]
COMPACT_THRESHOLD = 12  # builds with more layers than this return key ids only unless verbose=True

_TPL_EXACT = re.compile(r"^\{\{\s*([\w.-]+)\s*\}\}$")
_TPL_ANY = re.compile(r"\{\{\s*([\w.-]+)\s*\}\}")
_ALIGN_MAP = {
    "min": "min", "start": "min", "left": "min", "top": "min",
    "center": "center", "middle": "center",
    "max": "max", "end": "max", "right": "max", "bottom": "max",
    "spacebetween": "spaceBetween", "space_between": "spaceBetween", "space-between": "spaceBetween",
    "stretch": "stretch", "baseline": "baseline",
}
_GENERIC_NAME = re.compile(r"^(Frame|Rectangle|Ellipse|Line|Text|Group|Vector|Polygon|Star)(\s+\d+)?$", re.I)


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def _lookup(ctx, key):
    cur = ctx
    for part in key.split("."):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            return None, False
    return cur, True


def _render_tpl(obj, ctx):
    """Substitute {{key}} placeholders using ctx; exact matches preserve native JSON types."""
    if isinstance(obj, str):
        m = _TPL_EXACT.match(obj)
        if m:
            val, found = _lookup(ctx, m.group(1))
            return val if found else obj
        if "{{" not in obj:
            return obj
        return _TPL_ANY.sub(lambda mm: str(v[0]) if (v := _lookup(ctx, mm.group(1)))[1] and v[0] is not None else mm.group(0), obj)
    if isinstance(obj, list):
        return [_render_tpl(x, ctx) for x in obj]
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            exact_null = isinstance(v, str) and _TPL_EXACT.match(v)
            rv = _render_tpl(v, ctx)
            if exact_null and rv is None:
                continue  # optional template prop omitted when item provides null
            out[k] = rv
        return out
    return obj


def _normalize_shorthand(node):
    """Allow string/tuple text shorthands inside build trees: 'Hi' or ['Hi', 'Body', '$color/text']."""
    if isinstance(node, str):
        return {"type": "text", "text": node}
    if isinstance(node, list) and 1 <= len(node) <= 3 and isinstance(node[0], str):
        out = {"type": "text", "text": node[0]}
        if len(node) >= 2 and isinstance(node[1], str) and node[1]:
            if node[1].startswith(("$", "#")):
                out["fill"] = node[1]
            else:
                out["textStyle"] = node[1]
        if len(node) == 3 and isinstance(node[2], str) and node[2]:
            out["fill"] = node[2]
        return out
    return node


def _resolve_nodes(nodes, defs, depth=0):
    """Expand {use, items?, with?} template nodes and normalize child shorthands into a flat list of node dicts."""
    if depth > 10:
        raise ValueError("template recursion too deep")
    out = []
    for raw in nodes if isinstance(nodes, list) else [nodes]:
        node = _normalize_shorthand(raw)
        if not isinstance(node, dict):
            raise ValueError(f"a node must be an object, not {json.dumps(node)[:60]}")
        if "use" in node:
            tpl_name = node["use"]
            if not isinstance(defs, dict) or tpl_name not in defs:
                raise ValueError(f"unknown def '{tpl_name}'")
            tpl = defs[tpl_name]
            base_ctx = dict(node.get("with") or {}) if isinstance(node.get("with"), dict) else {}
            if "items" in node:
                items = node["items"]
                if not isinstance(items, list):
                    raise ValueError(f"items for '{tpl_name}' must be a list")
                for idx, item in enumerate(items):
                    ctx = {**base_ctx, **(item if isinstance(item, dict) else {"value": item}), "index": idx}
                    rendered = _render_tpl(tpl, ctx)
                    out.extend(_resolve_nodes(rendered, defs, depth + 1))
            else:
                overrides = {k: v for k, v in node.items() if k not in ("use", "with", "items")}
                ctx = {**base_ctx, **overrides}
                rendered = _render_tpl(tpl, ctx)
                expanded = _resolve_nodes(rendered, defs, depth + 1)
                if len(expanded) == 1 and isinstance(expanded[0], dict):
                    for k in ("name", "x", "y", "width", "height", "sizingH", "sizingV", "placeholder"):
                        if k in overrides and k not in tpl:
                            expanded[0][k] = overrides[k]
                out.extend(expanded)
            continue
        if "children" in node and isinstance(node["children"], list):
            node = {**node, "children": _resolve_nodes(node["children"], defs, depth + 1)}
        out.append(node)
    return out


def _expand_icon(n):
    """Turn a {type: 'icon', icon: 'lucide-name', ...} shorthand into a sized frame + scaled vector child."""
    icon_name = n.pop("icon", None) or n.pop("iconName", None)
    n.pop("library", None)
    if not icon_name:
        raise ValueError("icon node requires 'icon' (Lucide icon name)")
    canon, path24 = icons.lookup(icon_name)
    raw_size = n.pop("size", None)
    try:
        size = float(raw_size if raw_size is not None else (n.get("width") or n.get("height") or 24))
    except (TypeError, ValueError) as e:
        raise ValueError(f"icon '{canon}': invalid size {raw_size!r}") from e
    size = max(4.0, size)
    dim = int(size) if size.is_integer() else round(size, 2)
    sw = n.pop("strokeWeight", None)
    if sw is None:
        sw = n.pop("strokeWidth", None)
    else:
        n.pop("strokeWidth", None)
    if sw is None:
        sw = round(max(1.25, 2.0 * size / 24.0), 2)
    stroke_col = n.pop("stroke", None) or n.pop("color", None) or n.pop("fill", None) or "#18181B"
    stroke_style = n.pop("strokeStyle", None)
    bg = n.pop("bg", None)
    vec = {
        "type": "vector",
        "name": "path",
        "x": 0,
        "y": 0,
        "path": icons.scale_path(path24, size),
        "fill": "none",
        "stroke": stroke_col,
        "strokeWeight": sw,
        "strokeCap": "round",
        "strokeJoin": "round",
        **({"strokeStyle": stroke_style} if stroke_style else {}),
    }
    n["type"] = "frame"
    n.setdefault("name", f"icon/{canon}")
    n["width"] = dim
    n["height"] = dim
    n["fill"] = bg if bg is not None else "none"
    n["children"] = [vec]
    return n


def _normalize_node(node):
    """Normalize common ergonomic aliases (icon, path, row/col, pad, r, bg, sizing, enum casing) without mutating input."""
    n = dict(node)
    kind = n.get("type")
    if isinstance(kind, str):
        low = kind.lower()
        if low == "icon":
            n = _expand_icon(n)
            kind = n["type"]
            low = "frame"
        elif low == "row":
            n["type"] = "frame"
            n.setdefault("layout", "horizontal")
            n.setdefault("crossAlign", "center")
        elif low == "col":
            n["type"] = "frame"
            n.setdefault("layout", "vertical")
        elif low == "path":
            n["type"] = "vector"
        elif low != kind:
            n["type"] = low
    for alias, canon in (
        ("pad", "padding"),
        ("r", "cornerRadius"),
        ("bg", "fill"),
        ("strokeWidth", "strokeWeight"),
        ("strokeLinecap", "strokeCap"),
        ("strokeLinejoin", "strokeJoin"),
        ("geometry", "path"),
    ):
        if alias in n and canon not in n:
            n[canon] = n.pop(alias)
        elif alias in n:
            n.pop(alias)
    if (n.get("type") or "frame") == "text":
        if "characters" in n and "text" not in n:
            n["text"] = n.pop("characters")
        if "content" in n and "text" not in n:
            n["text"] = n.pop("content")
        if "color" in n and not ({"fill", "fills", "fillStyle"} & n.keys()):
            n["fill"] = n.pop("color")
    if "sizing" in n:
        raw = n.pop("sizing")
        if isinstance(raw, str):
            parts = raw.lower().split()
            if len(parts) == 1:
                n.setdefault("sizingH", parts[0])
                n.setdefault("sizingV", parts[0])
            elif len(parts) >= 2:
                n.setdefault("sizingH", parts[0])
                n.setdefault("sizingV", parts[1])
    for k in ("layout", "sizingH", "sizingV", "strokeAlign", "textAlign", "strokeCap", "strokeJoin"):
        if isinstance(n.get(k), str):
            n[k] = n[k].lower()
    for k in ("mainAlign", "crossAlign"):
        if isinstance(n.get(k), str):
            n[k] = _ALIGN_MAP.get(n[k].lower(), n[k])
    return n


def expand(args, components=None, marks=None, tops=None, owners=None):
    """build's tree as batch steps, and for each node made the index of its step and its name. A placeholder node
    is marked; `marks` gets {step index: (name, whether the outline is the mark's)} for each, `tops` the step
    indexes of the tree's top nodes, `owners` maps step index -> layer name for clear error reporting."""
    steps, made = [], []
    marks = {} if marks is None else marks
    tops = [] if tops is None else tops
    owners = {} if owners is None else owners

    def emit(step, layer_name):
        idx = len(steps)
        steps.append(step)
        owners[idx] = layer_name
        return idx

    def add(raw_node, parent):
        node = _normalize_node(raw_node)
        layer_name = str(node.get("name") or node.get("text") or node.get("type") or "frame")
        props, binds, styles = {}, [], []
        for k, v in node.items():
            if k in NODE_KEYS or k in ("children", "component", "properties", "placeholder"):
                continue
            if k in STYLE_KEYS:
                styles.append((v, STYLE_KEYS[k]))
            elif isinstance(v, str) and v.startswith("$") and len(v) > 1:
                binds.append((FIELDS.get(k, k), v[1:]))
            else:
                props[k] = v
        if node.get("component") is not None:
            comp = node["component"]
            if not isinstance(comp, int):
                comp = (components() if components else {}).get(str(comp), comp)
            me = emit({"command": "instance.create", "params": {
                "component": comp, **{k: node[k] for k in ("x", "y") if k in node}, **({"parent": parent} if parent is not None else {})}}, layer_name)
            ref = {"$step": me}
            if node.get("name"):
                props["name"] = node["name"]
            props.update({k: node[k] for k in ("width", "height") if k in node})
            if props:
                emit({"command": "node.set", "params": {"ids": [ref], **props}}, layer_name)
            if node.get("properties"):
                emit({"command": "instance.setProperties", "params": {"ids": [ref], "properties": node["properties"]}}, layer_name)
        else:
            kind = node.get("type") or "frame"
            if kind == "frame":  # a container: see-through and, with a layout, the size of its content unless told
                if not {"fill", "fills", "fillStyle"} & node.keys():
                    props["fill"] = "none"
                if props.get("layout"):
                    for axis, size in (("sizingH", "width"), ("sizingV", "height")):
                        if axis not in node and size not in node:
                            props[axis] = "hug"
            elif kind == "vector":  # stroked vector paths (arrows, underlines, curves) default to no fill
                if ({"stroke", "strokes", "strokeStyle"} & node.keys()) and not ({"fill", "fills", "fillStyle"} & node.keys()):
                    props["fill"] = "none"
            params = {"type": kind, **{k: node[k] for k in NODE_KEYS - {"type"} if k in node}}
            if node.get("placeholder") is True:
                name = str(node.get("name") or kind)
                outline = not {"stroke", "strokes", "strokeStyle"} & node.keys()
                params["name"] = MARK + name
                if outline:
                    props.update(MARK_PROPS)
                marks[len(steps)] = (name, outline)
            if parent is not None:
                params["parent"] = parent
            if props:
                params["props"] = props
            params["select"] = False
            me = emit({"command": "node.create", "params": params}, layer_name)
            ref = {"$step": me}
        made.append((me, node.get("name") or node.get("text") or node.get("type") or "frame"))
        for style, target in styles:
            emit({"command": "style.apply", "params": {"ids": [ref], "style": style, **({"target": target} if target else {})}}, layer_name)
        for field, var in binds:
            emit({"command": "variable.bind", "params": {"ids": [ref], "field": field, "variable": var}}, layer_name)
        for child in node.get("children") or []:
            add(child, ref)

    tree = args.get("tree")
    if tree is None:
        return steps, made
    resolved = _resolve_nodes(tree, args.get("defs"))
    for node in resolved:
        tops.append(len(steps))
        add(node, args.get("parent"))
    return steps, made


def unmark(node_id, name, outline):
    """The step that takes a placeholder's mark off: its own name back and, when the outline was the mark's, none."""
    props = {"name": name, **({"stroke": "none", "dashes": []} if outline else {})}
    return {"command": "node.set", "params": {"ids": [node_id], **props}}


def marked(node):
    """A layer as node.get gives it → (name without the mark, whether it has the mark's outline), or None."""
    name = node.get("name") if isinstance(node, dict) else None
    if not isinstance(name, str) or not name.startswith(MARK):
        return None
    strokes = json.dumps(node.get("strokes") or node.get("stroke") or "").upper()
    return name[len(MARK):], MARK_STROKE in strokes


def text_of(out):
    try:
        return json.loads(out["result"]["content"][0]["text"])
    except (KeyError, IndexError, ValueError, TypeError):
        return None


def _answer(msg_id, text, error=False):
    return {"jsonrpc": "2.0", "id": msg_id, "result": {"content": [{"type": "text", "text": text}], "isError": error}}


# Placeholders this bridge made (id → (name, outline)): a turn's sections are filled without asking FigCraft.
PLACEHOLDERS = {}


_STEP_ERR_RE = re.compile(r"\bstep\s+(\d+)\b", re.I)


def _enrich_build_error(msg_id, out, steps, owners):
    """Turn opaque 'step 238: no such variable' errors into actionable layer + command + value diagnostics."""
    err_text = None
    res = out.get("result") or {}
    if isinstance(res.get("content"), list) and res["content"] and isinstance(res["content"][0], dict):
        err_text = res["content"][0].get("text")
    elif isinstance(out.get("error"), dict):
        err_text = out["error"].get("message")
    if not isinstance(err_text, str):
        return out
    m = _STEP_ERR_RE.search(err_text)
    if not m:
        return out
    idx = int(m.group(1))
    if not (0 <= idx < len(steps)):
        return out
    st = steps[idx]
    cmd = st.get("command") or "?"
    params = st.get("params") or {}
    owner = owners.get(idx)
    if cmd == "variable.bind":
        var = params.get("variable")
        hint = " (double '$' prefix?)" if isinstance(var, str) and ("$" in var) else ""
        detail = f"field={params.get('field')!r}, variable={var!r}{hint}"
    elif cmd == "style.apply":
        detail = f"style={params.get('style')!r}" + (f", target={params.get('target')!r}" if params.get("target") else "")
    elif cmd == "instance.create":
        detail = f"component={params.get('component')!r}"
    else:
        shown = {k: v for k, v in params.items() if k not in ("ids", "parent", "select", "props")}
        if isinstance(params.get("props"), dict):
            shown["props"] = list(params["props"].keys())[:10]
        detail = json.dumps(shown, ensure_ascii=False)[:180]
    where = f" on layer {owner!r}" if owner else ""
    return _answer(msg_id, f"{err_text} — {cmd}{where} ({detail})", True)


def build(msg, send):
    """Runs a build call as one batch through the server; the answer lists the layers it made. A build into a
    placeholder takes its mark off in the same batch; one that puts new layers on the page asks the chat to show them.
    Optional lint:true / screenshot:true run structural checks and PNG captures in the same tool call."""
    args = (msg.get("params") or {}).get("arguments") or {}
    cache = {}

    def call(tool, arguments):
        return send({"jsonrpc": "2.0", "id": msg["id"], "method": "tools/call", "params": {"name": tool, "arguments": arguments}})

    def components():  # instance.create takes an id: names are looked up once, only when used
        if "map" not in cache:
            items = text_of(call("run_command", {"command": "component.list", "params": {}})) or []
            cache["map"] = {k: c["id"] for c in items if isinstance(c, dict) for k in (c.get("name"), c.get("label")) if k}
        return cache["map"]

    marks, top_steps, owners = {}, [], {}
    try:
        steps, made = expand(args, components, marks, top_steps, owners)
    except ValueError as e:
        return _answer(msg["id"], f"build: {e}", True)
    if not steps:
        return _answer(msg["id"], "build: an empty tree", True)
    parent = args.get("parent")
    key = parent if isinstance(parent, int) else int(parent) if isinstance(parent, str) and parent.isdigit() else None
    mark = PLACEHOLDERS.get(key) if key is not None else None
    if key is not None and mark is None:  # a placeholder of an earlier turn's skeleton
        mark = marked(text_of(call("run_command", {"command": "node.get", "params": {"id": key}})))
    filling = mark is not None
    if filling:
        owners[len(steps)] = mark[0]
        steps.append(unmark(key, *mark))
    out = call("batch", {"commands": steps, "label": args.get("label") or "Build"})
    res = out.get("result") or {}
    if "error" in out or res.get("isError"):
        return _enrich_build_error(msg["id"], out, steps, owners)
    try:
        results = json.loads(res["content"][0]["text"])
        all_ids = [{"id": results[i].get("id"), "name": name} for i, name in made]
    except (KeyError, IndexError, ValueError, TypeError, AttributeError):
        return out
    if filling:
        PLACEHOLDERS.pop(key, None)
    for i, m in marks.items():
        if isinstance(results[i], dict) and isinstance(results[i].get("id"), int):
            PLACEHOLDERS[results[i]["id"]] = m
    tops = [results[i]["id"] for i in top_steps if isinstance(results[i], dict) and isinstance(results[i].get("id"), int)]
    if tops and parent is None:  # a new screen on the page: the chat shows it to the designer (when its setting says so)
        send({"jsonrpc": "2.0", "id": msg["id"], "method": "figcraft-agent/follow", "params": {"ids": tops}})

    # Keep small builds verbose (<=12 layers); compact large builds to roots + placeholders to save context tokens.
    trimmed = False
    if len(all_ids) > COMPACT_THRESHOLD and not args.get("verbose"):
        keep = set(top_steps) | set(marks.keys())
        ids = [{"id": results[i].get("id"), "name": name} for i, name in made if i in keep]
        if not ids:
            ids = all_ids[:COMPACT_THRESHOLD]
        trimmed = len(ids) < len(all_ids)
    else:
        ids = all_ids
    out = _answer(msg["id"], json.dumps(ids, ensure_ascii=False, separators=(",", ":")))
    if trimmed:
        out["result"]["content"].append({"type": "text", "text": tr("Создано слоёв: {n} (показаны ключевые; verbose: true — все).", n=len(all_ids))})
    if marks:
        out["result"]["content"].append({"type": "text", "text": tr("Заглушек: {n} — заполни каждую: build с parent = её id.", n=len(marks))})
    check_ids = tops or ([key] if key is not None else [])
    if args.get("lint") and check_ids:
        reports = _lint_many(check_ids[:8], call)
        if reports:
            out["result"]["content"].append({"type": "text", "text": "lint: " + json.dumps(reports, ensure_ascii=False, separators=(",", ":"))})
    if args.get("screenshot") and check_ids:
        for cid in check_ids[:4]:
            shot = call("screenshot", {"ids": [cid], "maxSize": 960})
            for item in ((shot.get("result") or {}).get("content") or []):
                if isinstance(item, dict) and item.get("type") == "image":
                    out["result"]["content"].append(item)
    return out


def get_nodes(msg, send):
    """Read many layers in one batch call, either by explicit ids or via a node.find query."""
    args = (msg.get("params") or {}).get("arguments") or {}

    def call(tool, arguments):
        return send({"jsonrpc": "2.0", "id": msg["id"], "method": "tools/call", "params": {"name": tool, "arguments": arguments}})

    ids = args.get("ids")
    total = None
    if isinstance(args.get("find"), dict) and not ids:
        fparams = {k: v for k, v in args["find"].items() if v is not None}
        fparams.setdefault("limit", 50)
        fparams["limit"] = min(int(fparams["limit"]), 100)
        found = text_of(call("run_command", {"command": "node.find", "params": fparams}))
        if not isinstance(found, dict):
            return _answer(msg["id"], "get_nodes: node.find failed", True)
        ids = found.get("ids") or []
        total = found.get("total")
    if not isinstance(ids, list):
        return _answer(msg["id"], "get_nodes: pass ids or find", True)
    clean_ids = []
    for x in ids[:100]:
        if isinstance(x, int) and not isinstance(x, bool):
            clean_ids.append(x)
        elif isinstance(x, str) and x.lstrip("#").isdigit():
            clean_ids.append(int(x.lstrip("#")))
    if not clean_ids:
        return _answer(msg["id"], "[]")
    outline = bool(args.get("outline"))
    fields = args.get("fields") if isinstance(args.get("fields"), list) and args.get("fields") else None
    base = {"outline": True} if outline else {"fields": fields or DEFAULT_GET_FIELDS}
    steps = [{"command": "node.get", "params": {"id": nid, **base}} for nid in clean_ids]
    out = call("batch", {"commands": steps, "label": "Inspect"})
    if "error" in out or (out.get("result") or {}).get("isError"):
        return out
    nodes = prune(text_of(out) or [])
    payload = {"nodes": nodes, "total": total} if total is not None and total > len(clean_ids) else nodes
    return _answer(msg["id"], json.dumps(payload, ensure_ascii=False, separators=(",", ":")))


def _box_of(n):
    b = n.get("absoluteBounds")
    if isinstance(b, dict) and all(isinstance(b.get(k), (int, float)) for k in ("x", "y", "width", "height")):
        return b["x"], b["y"], b["width"], b["height"]
    return None


def _solid_hex(paints):
    for p in paints or []:
        if isinstance(p, dict) and p.get("type") == "solid" and p.get("visible", True) is not False and p.get("color"):
            return str(p["color"]).upper()
    return None


def analyze_frame(tree, has_color_vars=False, has_text_styles=False):
    """Pure structural + token audit of a pruned/raw FigCraft node tree (zero image tokens)."""
    layers = 0
    placeholders, zero_size, clipped, overlaps, generic = [], [], [], [], []
    unbound_colors, unstyled_text = {}, {}
    root_box = _box_of(tree)

    def walk(node, clip_box):
        nonlocal layers
        if not isinstance(node, dict) or node.get("visible") is False:
            return
        layers += 1
        nid = node.get("id")
        name = str(node.get("name") or "")
        ntype = str(node.get("type") or "").upper()
        box = _box_of(node)

        if name.startswith(MARK):
            placeholders.append({"id": nid, "name": name})
        if _GENERIC_NAME.match(name) and ntype not in ("LINE", "VECTOR"):
            generic.append(nid)
        w, h = node.get("width"), node.get("height")
        if ntype not in ("LINE", "VECTOR", "PAGE") and ((isinstance(w, (int, float)) and w <= 0) or (isinstance(h, (int, float)) and h <= 0)):
            zero_size.append({"id": nid, "name": name, "w": w, "h": h})
        if clip_box and box and nid != tree.get("id"):
            cx, cy, cw, ch = clip_box
            x, y, bw, bh = box
            if x < cx - 2 or y < cy - 2 or x + bw > cx + cw + 2 or y + bh > cy + ch + 2:
                clipped.append({"id": nid, "name": name, "type": ntype})

        bv = node.get("boundVariables") or {}
        st = node.get("styles") or {}
        if has_color_vars:
            if not (bv.get("fill") or bv.get("fills/0/color") or st.get("fill")):
                hx = _solid_hex(node.get("fills"))
                if hx:
                    bucket = unbound_colors.setdefault(hx, {"count": 0, "ids": []})
                    bucket["count"] += 1
                    if len(bucket["ids"]) < 4:
                        bucket["ids"].append(nid)
            if not (bv.get("stroke") or bv.get("strokes/0/color") or st.get("stroke")):
                hx = _solid_hex(node.get("strokes"))
                if hx:
                    bucket = unbound_colors.setdefault(hx, {"count": 0, "ids": []})
                    bucket["count"] += 1
                    if len(bucket["ids"]) < 4:
                        bucket["ids"].append(nid)
        if has_text_styles and ntype == "TEXT" and not st.get("text"):
            key = f"{node.get('fontSize', '?')} {node.get('fontStyle', '')}".strip()
            bucket = unstyled_text.setdefault(key, {"count": 0, "ids": []})
            bucket["count"] += 1
            if len(bucket["ids"]) < 4:
                bucket["ids"].append(nid)

        children = node.get("children") or []
        # Check overlapping sibling TEXT nodes only in non-auto-layout containers
        has_layout = isinstance(node.get("layout"), dict) and node["layout"].get("mode") not in (None, "none")
        if not has_layout and len(children) > 1:
            texts = [(c, _box_of(c)) for c in children if isinstance(c, dict) and c.get("visible") is not False and str(c.get("type") or "").upper() == "TEXT"]
            for i in range(len(texts)):
                c1, b1 = texts[i]
                if not b1 or b1[2] <= 0 or b1[3] <= 0:
                    continue
                for j in range(i + 1, len(texts)):
                    c2, b2 = texts[j]
                    if not b2 or b2[2] <= 0 or b2[3] <= 0:
                        continue
                    ox = min(b1[0] + b1[2], b2[0] + b2[2]) - max(b1[0], b2[0])
                    oy = min(b1[1] + b1[3], b2[1] + b2[3]) - max(b1[1], b2[1])
                    if ox > 1 and oy > 1:
                        area = min(b1[2] * b1[3], b2[2] * b2[3])
                        if (ox * oy) / area > 0.3:
                            overlaps.append({"a": c1.get("id"), "b": c2.get("id")})

        next_clip = box if (node.get("clip") and box) else clip_box
        for c in children:
            walk(c, next_clip)

    walk(tree, root_box)
    issues = {}
    if placeholders:
        issues["placeholders"] = placeholders[:10]
    if zero_size:
        issues["zeroSize"] = zero_size[:10]
    if clipped:
        issues["clipped"] = {"count": len(clipped), "sample": clipped[:8]}
    if overlaps:
        issues["textOverlap"] = overlaps[:8]
    if unbound_colors:
        top = sorted(unbound_colors.items(), key=lambda kv: -kv[1]["count"])[:8]
        issues["unboundColors"] = {k: v for k, v in top}
    if unstyled_text:
        top = sorted(unstyled_text.items(), key=lambda kv: -kv[1]["count"])[:8]
        issues["unstyledText"] = {k: v for k, v in top}
    if len(generic) >= 3:
        issues["genericNames"] = {"count": len(generic), "sample": generic[:6]}
    return {"ok": not issues, "layers": layers, **({"issues": issues} if issues else {})}


def _lint_token_flags(call, check_tokens=True):
    has_color_vars = has_text_styles = False
    if check_tokens:
        meta = text_of(call("batch", {"label": "Lint meta", "commands": [
            {"command": "variable.list", "params": {}},
            {"command": "style.list", "params": {"type": "text"}},
        ]}))
        if isinstance(meta, list) and len(meta) == 2:
            vs = (meta[0] or {}).get("variables") if isinstance(meta[0], dict) else []
            has_color_vars = any(v.get("resolvedType") == "color" for v in vs or [] if isinstance(v, dict))
            sts = meta[1] if isinstance(meta[1], list) else (meta[1] or {}).get("styles") if isinstance(meta[1], dict) else []
            has_text_styles = bool(sts)
    return has_color_vars, has_text_styles


def _lint_many(nids, call, depth=16, check_tokens=True):
    has_color_vars, has_text_styles = _lint_token_flags(call, check_tokens)
    out = []
    for nid in nids:
        res = call("get_node", {"id": nid, "depth": depth})
        if "error" in res or (res.get("result") or {}).get("isError"):
            continue
        tree = text_of(res)
        if isinstance(tree, dict):
            out.append({"id": nid, **analyze_frame(tree, has_color_vars, has_text_styles)})
    return out


def lint_frame(msg, send):
    """Inspect a frame subtree and report structural/token defects without spending image tokens."""
    args = (msg.get("params") or {}).get("arguments") or {}
    nid = args.get("id")
    if isinstance(nid, str) and nid.lstrip("#").isdigit():
        nid = int(nid.lstrip("#"))
    if not isinstance(nid, int) or isinstance(nid, bool):
        return _answer(msg["id"], "lint_frame: id must be a layer id", True)

    def call(tool, arguments):
        return send({"jsonrpc": "2.0", "id": msg["id"], "method": "tools/call", "params": {"name": tool, "arguments": arguments}})

    depth = min(max(1, int(args.get("depth") or 16)), 30)
    res = call("get_node", {"id": nid, "depth": depth})
    if "error" in res or (res.get("result") or {}).get("isError"):
        return res
    tree = text_of(res)
    if not isinstance(tree, dict):
        return _answer(msg["id"], "lint_frame: layer not found", True)
    has_color_vars, has_text_styles = _lint_token_flags(call, args.get("checkTokens", True))
    report = analyze_frame(tree, has_color_vars, has_text_styles)
    return _answer(msg["id"], json.dumps(report, ensure_ascii=False, separators=(",", ":")))


def prune(o):
    """A layer tree without nulls, empty lists and objects, grid settings of non-grid layouts, and .0 on whole numbers."""
    if isinstance(o, dict):
        grid = o.get("mode") in (None, "grid")
        out = {}
        for k, v in o.items():
            if k in GRID and not grid:
                continue
            v = prune(v)
            if v is not None and v != [] and v != {}:
                out[k] = v
        return out
    if isinstance(o, list):
        return [prune(x) for x in o]
    if isinstance(o, float) and o.is_integer():
        return int(o)
    return o


COMMANDS_FULL = 6  # list_commands: how many commands keep their parameters when a filter finds more


def commands_brief(text, flt):
    """list_commands answers a filter with every command whose parameters mention it ("svg" brings node.create's
    whole docs): the commands named by the filter keep their parameters, the rest only their id and label, and a
    long list keeps parameters for the first few. A filter that is one command's exact id always gets it in full."""
    lines = text.splitlines()
    if len(lines) < 2 or not flt:
        return text
    q = str(flt).lower()
    full, kept = 0, [lines[0]]
    for line in lines[1:]:
        cid, _, rest = line.partition(" — ")
        label = re.split(r" [\[({]", rest, maxsplit=1)[0]
        named = q in cid.lower() or q in label.lower()
        if named and full < COMMANDS_FULL or cid.rstrip("*") == flt:
            full += 1
            kept.append(line)
        elif line.strip():
            kept.append(f"{cid} — {label}")
    if len(kept) - 1 > full:
        kept.append(tr("(без параметров — те, где фильтр только в описании, или их много: list_commands с filter = id команды)"))
    return "\n".join(kept)


def compact(msg, out):
    """FigCraft answers in indented JSON; the agent rereads every answer on each later step, so it gets them on one
    line (layer trees pruned too): half the characters, the same data."""
    tool = (msg.get("params") or {}).get("name") if msg.get("method") == "tools/call" else None
    for c in ((out.get("result") or {}).get("content") or []) if tool else []:
        if c.get("type") != "text":
            continue
        if tool == "list_commands":
            c["text"] = commands_brief(c.get("text") or "", ((msg["params"].get("arguments") or {}).get("filter")))
            continue
        try:
            data = json.loads(c["text"])
        except (ValueError, TypeError):
            continue
        c["text"] = json.dumps(prune(data) if tool in TREES else data, ensure_ascii=False, separators=(",", ":"))
    return out


def tools_for(slot):
    """The tools the bridge adds to FigCraft's: a variants lane (slot ≠ 0) can't start or steer variants, nor
    leave suggestions."""
    base = [BUILD, APPLY_TOKENS, GET_NODES, LINT_FRAME, STYLES]
    return base + ([VARIANTS, LANE, PROPOSE] if str(slot) == "0" else [])


LOCAL_TOOLS = {"build": build, "get_nodes": get_nodes, "lint_frame": lint_frame}


def main():
    # MCP speaks UTF-8; Windows would otherwise use its code page and fail on the first «→» in a tool's description
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")
    slot = arg("--slot", "0")
    port = int(arg("--port"))
    target = f"/api/mcp?doc={arg('--doc')}&slot={slot}&turn={arg('--turn', '')}"
    if project := arg("--project"):
        # A historical chat's guest uses the original spelling of its file path.
        target = f"/p/{project}{target}"
    extra = tools_for(slot)
    token = arg("--token")
    headers = {"Content-Type": "application/json", "X-Agent-Token": token, "Connection": "keep-alive"}
    conn = None

    def send(msg):
        nonlocal conn
        payload = json.dumps(msg).encode()
        last_err = None
        for attempt in range(2):
            try:
                if conn is None:
                    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=900)
                conn.request("POST", target, body=payload, headers=headers)
                resp = conn.getresponse()
                raw = resp.read()
                if resp.status >= 400:
                    try:
                        text = json.loads(raw).get("error") or f"HTTP {resp.status}"
                    except ValueError:
                        text = f"HTTP {resp.status}"
                    return {"jsonrpc": "2.0", "id": msg["id"], "error": {"code": -32000, "message": f"FigCraft Agent: {text}"}}
                return json.loads(raw)
            except (http.client.RemoteDisconnected, http.client.CannotSendRequest, ConnectionResetError, BrokenPipeError) as e:
                last_err = e
                try:
                    if conn is not None:
                        conn.close()
                except OSError:
                    pass
                conn = None
                if attempt == 0:
                    continue
            except (http.client.HTTPException, OSError, ValueError) as e:
                last_err = e
                try:
                    if conn is not None:
                        conn.close()
                except OSError:
                    pass
                conn = None
                break
        return {"jsonrpc": "2.0", "id": msg["id"], "error": {"code": -32000, "message": f"FigCraft Agent: {last_err}"}}

    for line in sys.stdin:
        try:
            msg = json.loads(line)
        except ValueError:
            continue
        if "id" not in msg:  # notifications: the guest was initialised by the server already
            continue
        name = (msg.get("params") or {}).get("name") if msg.get("method") == "tools/call" else None
        if name in LOCAL_TOOLS:
            out = LOCAL_TOOLS[name](msg, send)
        else:
            out = compact(msg, send(msg))
            if msg.get("method") == "initialize" and isinstance(out.get("result"), dict) and out["result"].get("instructions"):
                out["result"]["instructions"] = INIT_INSTRUCTIONS
            elif msg.get("method") == "tools/list" and isinstance((out.get("result") or {}).get("tools"), list):
                out["result"]["tools"] = trim_tools(out["result"]["tools"]) + extra
        sys.stdout.write(json.dumps(out, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
