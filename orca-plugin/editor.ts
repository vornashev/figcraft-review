const ru = orca.locale?.startsWith("ru");
const caption = document.createElement("p"), controls = document.createElement("div");
document.body.style.cssText = "margin:24px;font:14px system-ui;color:var(--orca-foreground);background:var(--orca-background)";
caption.setAttribute("role", "status");
document.body.append(caption, controls);
function button(label: string, callback: () => void) {
  const el = document.createElement("button");
  el.textContent = label;
  el.addEventListener("click", callback);
  controls.append(el);
}
async function open(choice?: string) {
  controls.replaceChildren();
  caption.textContent = ru ? "Открываю проект в FigCraft Review…" : "Opening project in FigCraft Review…";
  try {
    const doc = await orca.document!.get();
    if (doc.readOnly || doc.content.kind !== "bytes") throw Error(ru ? "Для этого файла доступен только просмотр." : "This file is read-only.");
    const bytes = doc.content.bytes;
    const result = await crypto.subtle.digest("SHA-256", bytes);
    const hash = Array.from(new Uint8Array(result), x => x.toString(16).padStart(2, "0")).join("");
    const reply = await orca.plugin.request("review.open", {hash, size: bytes.byteLength, choice: choice || ""}, {timeoutMs: 120000}) as {files?: string[]; opened?: string};
    if (reply.files) {
      caption.textContent = ru ? "Одинаковое содержимое. Выберите файл проекта." : "These files match. Choose the project to open.";
      for (const file of reply.files) button(file, () => void open(file));
      return;
    }
    caption.textContent = reply.opened || "";
  } catch (err) { caption.textContent = (err as Error).message || String(err); }
  button(ru ? "Открыть в FigCraft Review" : "Open in FigCraft Review", () => void open());
}
void open();
