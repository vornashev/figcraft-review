import {afterEach, expect, it, vi} from "vitest";
import {desiredCanvasChrome, showLayers, syncCanvasChrome} from "./canvas";

vi.mock("./actions", () => ({toast: vi.fn()}));
afterEach(() => vi.unstubAllGlobals());

it("maps workspace modes and inspector toggle to FigCraft view.toggleUi and view.minimize", async () => {
  expect(desiredCanvasChrome("dock", false)).toEqual({uiHidden: true, uiMinimized: true});
  expect(desiredCanvasChrome("side", false)).toEqual({uiHidden: true, uiMinimized: true});
  expect(desiredCanvasChrome("dock", true)).toEqual({uiHidden: false, uiMinimized: true});
  expect(desiredCanvasChrome("side", true)).toEqual({uiHidden: false, uiMinimized: true});
  const execute = vi.fn(async () => ({ok: true}));
  await syncCanvasChrome("side", false, {execute} as never);
  expect(execute.mock.calls).toEqual([
    ["view.minimize", {on: true}],
    ["view.toggleUi", {on: true}],
  ]);
});

it("lets FigCraft locate single layers and rechecks cached pages after remote moves", async () => {
  const execute = vi.fn(async (command: string, _params?: object) =>
    command === "collab.peers" ? {status: "live", url: "invite"} : {});
  let first = [2, 3], second = [5];
  const page = (id: number, ids: number[]) => ({id, children: ids.map(id => ({id}))});
  const request = vi.fn(async (method: string) => method === "node.get" ? page(1, first) :
    {currentPage: 4, pages: [page(1, first), page(4, second)]});
  const frame = {dataset: {invite: "invite"}, contentWindow: {figcraft: {execute, request}}};
  vi.stubGlobal("document", {querySelector: () => frame});
  await showLayers([2]);
  expect(request).not.toHaveBeenCalled();
  await showLayers([2, 3]);
  await showLayers([2, 3]);
  expect(request.mock.calls.map(([method]) => method)).toEqual(["document.inspect", "node.get"]);
  first = [2]; second = [3, 5];
  await showLayers([2, 3]);
  expect(execute.mock.calls.filter(([command]) => command === "select.set").at(-1)?.[1]).toEqual({ids: [3]});
});
