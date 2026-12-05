# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright"]
# ///
"""uv run scripts/check_frame_drag.py [web-bundle.zip] — check drag pixels in a disposable Chromium editor."""

import functools
import shutil
import sys
import tempfile
import threading
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class StaticFiles(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


# Hold raster replies during the drag. This makes the gap between pointer-up
# and the final full-resolution image observable even on a fast machine.
PROBE = """
const get = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function(type, options) {
    if (type !== 'webgl2') return get.call(this, type, options);
    const gl = get.call(this, type, {...options, preserveDrawingBuffer: true});
    if (gl) window.editorCanvas = this;
    return gl;
};
const handler = Object.getOwnPropertyDescriptor(Worker.prototype, 'onmessage');
const pending = [];
let hold = false;
addEventListener('pointerdown', () => { hold = true; }, true);
Object.defineProperty(Worker.prototype, 'onmessage', {...handler, set(fn) {
    handler.set.call(this, event => {
        if (hold && event.data.bytes) pending.push(() => fn.call(this, event));
        else fn.call(this, event);
    });
}});
window.finishRaster = () => { hold = false; pending.splice(0).forEach(reply => reply()); };
const sample = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
window.rgbAt = ([x, y]) => {
    sample.drawImage(editorCanvas, x, y, 1, 1, 0, 0, 1, 1);
    return Array.from(sample.getImageData(0, 0, 1, 1).data).slice(0, 3);
};
window.redAt = point => {
    const [r, g, b] = rgbAt(point);
    return r > 230 && g < 30 && b < 30;
};
// An ordinary first move inside the cached viewport should use its existing
// texture. Count raster uploads instead of asserting a machine-specific time.
window.rasterUploads = [];
window.canvasDrags = 0;
addEventListener('dragstart', e => { if (e.target === window.editorCanvas) ++window.canvasDrags; }, true);
const upload = WebGL2RenderingContext.prototype.texSubImage2D;
WebGL2RenderingContext.prototype.texSubImage2D = function(...args) {
    if (args.length >= 9 && args[4] * args[5] >= 128 * 1024) {
        rasterUploads.push([args[4], args[5]]);
    }
    return upload.apply(this, args);
};
"""


def check(browser, url, widths, select_all=False):
    page = browser.new_page(viewport={"width": 1000, "height": 700})
    try:
        page.add_init_script(PROBE)
        page.goto(url)
        page.wait_for_function("window.figcraft && window.editorCanvas")

        def execute(cmd, args):
            return page.evaluate("([cmd, args]) => figcraft.execute(cmd, args)", [cmd, args])

        execute("view.toggleUi", {"on": True})
        ids = []
        lefts = []
        x = 0
        for width in widths:
            frame = execute(
                "node.create",
                {"type": "frame", "x": x, "y": 0, "width": width, "height": 960, "props": {"fill": "#ff0000"}},
            )
            lefts.append(x)
            ids.append(frame["id"])
            children = [
                {
                    "command": "node.create",
                    "params": {
                        "type": "rectangle",
                        "parent": frame["id"],
                        "x": 20 + i % 8 * 12,
                        "y": 200 + i // 8 * 12,
                        "width": 10,
                        "height": 10,
                    },
                }
                for i in range(96)
            ]
            execute("command.batch", {"commands": children})
            x += width + 20
        # A third frame starts above the cached viewport. On a long drag it
        # enters the screen. A partial selection leaves it where it started.
        marker = execute(
            "node.create",
            {"type": "frame", "x": 0, "y": -530, "width": 70, "height": 60, "props": {"fill": "#ff0000"}},
        )["id"]
        if select_all:
            locked = execute("node.create", {
                "type": "rectangle", "x": 100, "y": -530, "width": 50, "height": 60,
                "props": {"fill": "#ff0000", "locked": True},
            })["id"]
        execute("select.set", {"ids": ids})
        execute("view.set", {"cx": 225, "cy": 0, "zoom": 1})
        rect = page.evaluate("async () => (await figcraft.request('ui.inspect', {})).canvas.rect")
        cx = round((rect[0] + rect[2]) / 2) - 225
        top = round((rect[1] + rect[3]) / 2)
        points = [[cx + left + 18, top + 12] for left in lefts]
        page.wait_for_function("points => points.every(redAt)", arg=points)
        if select_all:
            page.mouse.click(cx - 60, top + 35)
            page.evaluate("finishRaster()")
            page.keyboard.press("Control+a")
            page.wait_for_function(
                "async n => (await figcraft.request('document.inspect', {depth:0})).selection.length === n",
                arg=len(ids) + 1,
            )
            selection = page.evaluate("async () => (await figcraft.request('document.inspect', {depth:0})).selection")
            assert set(selection) == {*ids, marker}, selection
            assert page.evaluate("getSelection().isCollapsed || !getSelection().containsNode(editorCanvas, true)")
        page.mouse.move(cx + 18, top + 20)
        page.mouse.down()
        expected = "([old, moved]) => old.every(p => !redAt(p)) && moved.every(redAt)"
        if select_all:
            page.evaluate("rasterUploads.length = 0")
            page.mouse.move(cx + 18, top + 48)
            page.wait_for_function(expected, arg=[points, [[px, py + 28] for px, py in points]], timeout=3000)
            assert not (uploads := page.evaluate("rasterUploads")), uploads
        dy = 266 if select_all else 110
        page.mouse.move(cx + 18, top + 20 + dy, steps=8)
        arrived = [[px, py + dy] for px, py in points]
        if select_all:
            arrived.append([cx + 34, top - 510 + dy])
            # The translated source now includes the locked shape. Its pixels
            # must stay offscreen while the selected marker beside it comes in.
            points.append([cx + 120, top - 510 + dy])
        page.wait_for_function(expected, arg=[points, arrived], timeout=3000)
        page.mouse.up()
        assert page.evaluate("canvasDrags") == 0
        # Flush input before sampling the presented canvas, with raster replies still held.
        for node in ids:
            bounds = page.evaluate("id => figcraft.request('node.get', {id, fields:['absoluteBounds']})", node)
            assert bounds["absoluteBounds"]["y"] == dy, bounds
        marker_y = page.evaluate(
            "async id => (await figcraft.request('node.get', {id, fields:['absoluteBounds']})).absoluteBounds.y",
            marker,
        )
        assert marker_y == -530 + (dy if select_all else 0), marker_y
        page.wait_for_function(expected, arg=[points, arrived], timeout=3000)
        if select_all:
            locked_node = page.evaluate("id => figcraft.request('node.get', {id, fields:['absoluteBounds']})", locked)
            assert locked_node["absoluteBounds"]["y"] == -530
            # Start another gesture before the worker can publish the first drop.
            page.mouse.move(cx + 18, top + dy + 20)
            page.mouse.down()
            stable = page.evaluate("""async ([old, moved]) => {
                for (let i = 0; i < 4; i++) {
                    await new Promise(requestAnimationFrame);
                    if (old.some(redAt) || !moved.every(redAt)) return false;
                }
                return true;
            }""", [points, arrived])
            assert stable, "second press exposed the pre-drag canvas"
            page.mouse.up()
        page.evaluate("finishRaster()")
        page.wait_for_function(expected, arg=[points, arrived])
        if select_all:
            page.evaluate("""() => {
                const field = document.body.appendChild(document.createElement('input'));
                field.value = 'frame name';
                field.focus();
            }""")
            page.keyboard.press("Control+a")
            assert page.evaluate(
                "(() => { const f = document.activeElement; return f.value.slice(f.selectionStart, f.selectionEnd); })()"
            ) == "frame name"
    finally:
        page.close()


def check_large_frame(browser, url):
    page = browser.new_page(viewport={"width": 1000, "height": 700})
    try:
        page.add_init_script(PROBE)
        page.goto(url)
        page.wait_for_function("window.figcraft && window.editorCanvas")

        def run(cmd, params):
            return page.evaluate("([c,p]) => figcraft.execute(c,p)", [cmd, params])

        def create(kind, parent, x, y, width, height, **props):
            return run("node.create", {
                "type": kind, "parent": parent, "x": x, "y": y, "width": width, "height": height, "props": props,
            })["id"]

        run("view.toggleUi", {"on": True})
        run("view.snapObjects", {"on": False})
        root = page.evaluate("async () => (await figcraft.request('document.inspect', {depth:0})).currentPage")
        frame = create("frame", root, 0, 0, 2400, 1800, fill="#ffffff", clipsContent=True, opacity=0.5)
        for i in range(16):
            group = create("frame", frame, 150 * i, 250, 140, 1480, fill="#eeeeee")
            run("command.batch", {"commands": [
                {"command": "node.create", "params": {
                    "type": "rectangle", "parent": group, "x": 5 + j % 4 * 30, "y": 8 + j // 4 * 82,
                    "width": 23, "height": 72, "props": {"fill": "#3355aa"},
                }} for j in range(64)
            ]})
        child = create("rectangle", frame, 2310, 100, 80, 85, fill="#ff0000")
        cover = create("rectangle", root, 2375, 115, 18, 55, fill="#0000ff", locked=True)
        run("select.set", {"ids": [child]})
        run("view.set", {"cx": 2390, "cy": 125, "zoom": 1})
        rect = page.evaluate("async () => (await figcraft.request('ui.inspect', {})).canvas.rect")
        left, top = (rect[0] + rect[2]) / 2 - 2390, (rect[1] + rect[3]) / 2 - 125

        def at(x, y):
            return [round(left + x), round(top + y)]

        def pixels(points):
            return page.evaluate("points => points.map(rgbAt)", points)

        checks = [at(2382, 139), at(2366, 145), at(2415, 142)]
        page.wait_for_function("p => rgbAt(p)[2] === 255 && rgbAt(p)[0] === 0", arg=checks[0])
        colors = pixels(checks)
        assert colors[0] == [0, 0, 255] and 90 < colors[1][1] < 180 and colors[1][0] > 220, colors
        assert max(colors[2]) - min(colors[2]) < 3, colors
        page.mouse.move(*at(2331, 130))
        page.mouse.down()
        page.mouse.move(*at(2376, 130), steps=7)
        page.wait_for_function("async id => (await figcraft.request('node.get', {id,fields:['x']})).x === 2355", arg=child)
        assert pixels(checks) == colors, "stacking, ancestor opacity or clipping changed during drag"
        page.mouse.up()
        assert pixels(checks) == colors
        page.evaluate("finishRaster()")

        def geometry():
            return page.evaluate("""async frame => {
                const root = await figcraft.request('node.get', {id:frame,depth:3,fields:['absoluteBounds']});
                const collect = n => [[n.id, n.absoluteBounds.x, n.absoluteBounds.y], ...(n.children || []).flatMap(collect)];
                return collect(root);
            }""", frame)

        run("select.set", {"ids": [frame]})
        before = geometry()
        assert len(before) == 1042
        page.mouse.move(*at(2250, 108))
        page.mouse.down()
        page.mouse.move(*at(2190, 133), steps=8)
        page.mouse.up()
        after = geometry()
        assert after == [[node, x - 60, y + 25] for node, x, y in before]
        assert page.evaluate("async id => (await figcraft.request('node.get', {id,fields:['x']})).x", cover) == 2375
        # Re-grab the large frame while its full-resolution drop is still pending.
        moved_ink = [at(2325, 154), at(2396, 143), checks[0]]
        expected_ink = [colors[1], colors[2], colors[0]]
        assert pixels(moved_ink) == expected_ink
        page.mouse.move(*at(2180, 100))
        page.mouse.down()
        for _ in range(3):
            page.evaluate("new Promise(requestAnimationFrame)")
            assert pixels(moved_ink) == expected_ink
        page.mouse.up()
        page.evaluate("finishRaster()")
        page.keyboard.press("Control+z")
        assert geometry() == before
        page.keyboard.press("Control+Shift+z")
        assert geometry() == after

        # Ctrl+A still selects the same large frame when the locked layer is
        # outside the viewport. The first movement should reuse the sharp image.
        run("node.set", {"id": cover, "props": {"x": 4500}})
        page.mouse.click(*at(2500, 180))
        page.evaluate("finishRaster()")
        page.keyboard.press("Control+a")
        page.wait_for_function(
            "async id => (await figcraft.request('document.inspect', {depth:0})).selection.join() === String(id)",
            arg=frame,
        )
        page.wait_for_function("p => { const [r,g,b] = rgbAt(p); return r === g && g === b; }", arg=checks[0])
        page.mouse.move(*at(2200, 113))
        page.mouse.down()
        page.evaluate("rasterUploads.length = 0")
        page.mouse.move(*at(2218, 121))
        shifted = geometry()
        assert shifted == [[node, x + 18, y + 8] for node, x, y in after]
        assert not (uploads := page.evaluate("rasterUploads")), uploads
        page.mouse.up()
        page.evaluate("finishRaster()")
    finally:
        page.close()


def main():
    default = Path(__file__).resolve().parents[1] / "engine/figcraft-web-0.19.0.zip"
    with (
        tempfile.TemporaryDirectory() as folder,
        zipfile.ZipFile(sys.argv[1] if len(sys.argv) > 1 else default) as archive,
    ):
        archive.extractall(folder)
        (index,) = Path(folder).glob("*/index.html")
        handler = functools.partial(StaticFiles, directory=index.parent)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            browser = playwright.chromium.launch(
                executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"]
            )
            try:
                url = f"http://127.0.0.1:{server.server_port}/?webgl&control"
                check(browser, url, [180, 180])
                check(browser, url, [5000])
                check(browser, url, [180, 180], select_all=True)
                check_large_frame(browser, url)
                print("Group, oversized frame, Ctrl+A, re-grab and 1,041 nested layers passed")
            finally:
                browser.close()
                server.shutdown()


if __name__ == "__main__":
    main()
