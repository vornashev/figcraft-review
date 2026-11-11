// The window: the top bar, then the chat, the remarks, the settings or the skill library.
import {t} from "./i18n";
import {useEffect, useState} from "react";
import {closeMenu, handoff, newChat, onKey, remarkOrder, toast} from "./actions";
import {api} from "./api";
import {plural} from "./lib/format";
import {shortcut} from "./lib/keyboard";
import {answered, remarksView, set, useApp, waiting, type State} from "./store";
import {Icon} from "./components/bits";
import {Composer} from "./components/Composer";
import {Library} from "./components/Library";
import {Menus} from "./components/Menus";
import {Messages} from "./components/Messages";
import {RemarkTabs, Remarks} from "./components/Remarks";
import {Settings} from "./components/Settings";
import {Viewer} from "./components/Viewer";

export function App() {
  const s = useApp();
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!(e.target as Element).closest?.(".menu")) closeMenu(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", click);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", click); };
  }, []);
  const rv = remarksView(s), chatView = !s.settingsOpen && !s.library && s.view === "chat";
  return <>
    {!s.settingsOpen && !s.library && <TopBar s={s} />}
    {rv && <RemarkTabs />}
    <div id="banner"><Banner s={s} /></div>
    {chatView && <Messages />}
    {rv && <>
      <Remarks />
      <RemarkKeys s={s} />
    </>}
    {s.settingsOpen && <Settings hidden={!!s.library} />}
    {s.library && <Library />}
    {/* the input stays mounted: its text is the draft */}
    <div hidden={!chatView} style={{display: "contents"}}><Composer /></div>
    <Menus />
    <Viewer />
  </>;
}

// T: what the keys do for the selected remark, and the way back to the chat
function RemarkKeys({s}: {s: State}) {
  const {order} = remarkOrder(s), r = order[Math.min(s.R.active, Math.max(order.length - 1, 0))];
  const pairs: [string, string][] = [["↑↓", t("выбрать")], ...(r?.status === "open" ? [["↵", t("исправить")]] as [string, string][]
    : r?.status === "question" ? [[`1–${Math.min(r.options.length, 9) || 1}`, t("ответить")]] as [string, string][]
    : r?.status === "review" ? [["A", t("принять")], ["R", t("вернуть")]] as [string, string][] : []), ["Esc", t("к чату")]];
  return <div className="rfoot" id="rfoot">{order.length ? pairs.map(([k, v]) => [<kbd key={k}>{k}</kbd>, <span key={k + v} className="caption">{v}</span>])
    : [<kbd key="e">Esc</kbd>, <span key="c" className="caption">{t("к чату")}</span>]}</div>;
}

// The file on a quiet first line, the chat on the second; the whole width up to «+» opens the chats.
function TopBar({s}: {s: State}) {
  const rv = remarksView(s), n = waiting(s).length + answered(s).length;
  return (
    <div className="top" id="top">
      <button className={`chats${s.menu === "chats" ? " open" : ""}`} id="chatsBtn" title={t("Чаты и замечания файла")}
        onClick={(e) => { e.stopPropagation(); set({menu: s.menu === "chats" ? null : "chats", slash: null, mention: null}); }}>
        <span className="lines">
          <small id="docName">{s.S.doc.name ? s.S.doc.name + (s.S.doc.path ? "" : t(" · не сохранён")) : t("FigCraft не открыт")}</small>
          <b id="chatTitle">{rv ? t("Замечания") : s.chat ? s.chat.title : t("Новый чат")}</b>
        </span>
        <span className="wait" id="badge" title={t("{n} ждёт ответа", {n})} hidden={!n || rv}>{n}</span>
        <Icon n="chevron" className="chev" />
      </button>
      <button className="btn primary" id="fixAll" hidden={!rv || !s.R.list.some((r) => r.status === "open")} onClick={() => handoff()}>{t("Исправить все")}</button>
      <button className="iconbtn" id="newBtn" title={t("Новый чат — {0}", {0: shortcut("N")})} aria-label={t("Новый чат")} hidden={rv} onClick={newChat}><Icon n="plus" /></button>
    </div>
  );
}

// FigCraft doesn't answer: why, as the server sees it, and the button that fixes it (it starts FigCraft with its
// control port, closing first the one started without it).
function FigcraftDown({why, asks}: {why?: string | null; asks: boolean}) {
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const act = (action: string) => {
    setAsking(false);
    setBusy(action !== "download");
    api("/api/figcraft", {action}).catch((e) => toast(e.message, {tone: "danger"})).finally(() => setBusy(false));
  };
  const [title, text, button, action] = (({
    closed: [t("FigCraft не запущен"), t("Агентам нужен FigCraft с каналом управления — он откроется сам."), t("Запустить FigCraft"), "start"],
    nocontrol: [t("FigCraft запущен без канала управления"), t("Агенты не могут к нему подключиться. Перезапустите его с каналом."), t("Перезапустить"), "restart"],
    missing: [t("FigCraft не установлен"), t("Установите его, затем запустите отсюда."), t("Скачать FigCraft"), "download"],
  } as Record<string, string[]>)[why || ""]) || [t("FigCraft не отвечает"), t("Он занят или его окно скрыто: FigCraft до 0.17 отвечает, только пока окно видно.")];
  return (
    <div className="banner danger" data-figcraft={why || "quiet"}><i /><div><b>{title}</b>
      <span>{asking ? (asks ? t("FigCraft закроется. Если есть несохранённые изменения, он спросит, сохранить ли их.")
        : t("FigCraft закроется, несохранённые изменения пропадут. Сохраните файлы перед перезапуском.")) : text}</span>
      {button && <div className="row">
        {asking && <button className="btn" onClick={() => setAsking(false)}>{t("Отмена")}</button>}
        <button className="btn line" data-figcraft-act={action} disabled={busy}
          onClick={() => action === "restart" && !asking ? setAsking(true) : act(action)}>
          {busy ? (action === "restart" ? t("Перезапускаю…") : t("Запускаю…")) : asking ? t("Закрыть и перезапустить") : button}</button>
      </div>}
    </div></div>
  );
}

// What stays until it changes: under the bar, with the reason and what to do.
function Banner({s}: {s: State}) {
  if (s.settingsOpen) return null;
  const elsewhere = new Set(s.S.running.filter((r) => r.file && r.file !== s.S.doc.path).map((r) => r.file)).size;
  const b = (tone: string, title: string, text: string) => <div className={`banner ${tone}`}><i /><div><b>{title}</b><span>{text}</span></div></div>;
  if (s.S.stale || s.S.doc.error) return <FigcraftDown why={s.S.figcraft} asks={!!s.S.figcraftAsks} />;
  if (s.S.doc.name && !s.S.doc.path) return b("warn", t("Сохраните файл"), t("Чаты хранятся рядом с файлом — у несохранённого их негде держать."));
  if (elsewhere) return b("info", t("Агенты работают ещё в {0}", {0: plural(elsewhere, ["файле", "файлах", "файлах"])}), t("Откройте файл в FigCraft, чтобы увидеть чат. Когда закончат — придёт уведомление."));
  const up = s.S.update;
  if (up) return <div className="banner info" data-update={up.version}><i /><div><b>{t("Доступна версия {version}", {version: up.version})}</b>
    <span>{up.auto ? t("Скачается и установится, приложение перезапустится.") : t("Скачайте её на странице релиза.")}</span>
    <div className="row"><button className="btn" data-update-install onClick={() => api("/api/update", {}).catch((e) => toast(e.message))}>
      {up.auto ? t("Обновить") : t("Открыть релиз")}</button></div></div></div>;
  return null;
}
