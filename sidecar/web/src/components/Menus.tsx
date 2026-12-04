// The menus (Strict D, F, G, I, J, P): one at a time, over the input (or under the title for the chats).
import {t} from "../i18n";
import {memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState} from "react";
import * as A from "../actions";
import * as ed from "../composer";
import {EXCLUSIVE, REMARKS, ago, group, originName, originOf, short} from "../lib/format";
import {activeEffortOf, agentEffortOptions, findModelGroup, matchesModel, visibleModelGroups} from "../lib/models";
import {selectedLayers, agentOf, autoOn, get, modelName, pinned, set, skillOf, useApp, type State} from "../store";
import type {Axis, Effort, Lane, Skill} from "../api";
import {Icon, Mark, Swatches} from "./bits";
import {GlideMenu} from "./primitives";
import {ModelPickerOverlay} from "./ModelPicker";
import {isIcon} from "../lib/icons";
import {shortcut} from "../lib/keyboard";
import {toggleFavorite} from "../skillPrefs";
import {SourceFilter} from "./SourceFilter";
import {ResourceFilter, ResourceTags} from "./ResourceFilter";
import {sourceEnabled} from "../lib/skillSources";
import {computeWindow} from "../lib/skillSearch";

export function Menus() {
  const s = useApp(s => [
    s.menu, s.settingsOpen, !!s.library, s.S.settings, s.S.agents,
    ...(s.menu ? [s.view, s.chat?.id, s.chat?.skills, s.chat?.autoSkills, s.S.running, s.S.chats, s.gone,
      s.R, s.S.designMd, selectedLayers(s), s.S.skills, s.S.skillDefaults, s.draftSkills, s.draftAuto,
      s.slash, s.slashView, s.slashSources, s.skillPrefs, s.mention, s.times, s.draft, s.failed, s.uploads] : []),
  ]);
  const overlay = !s.settingsOpen && !s.library ? <ModelPickerOverlay s={s} /> : null;
  if (!s.menu || s.settingsOpen || s.library) return overlay;
  if (s.menu === "chats") return <>{overlay}<Menu kind="chats" anchor="chatsBtn" below><ChatsMenu s={s} /></Menu></>;
  if (s.menu === "plus") return <>{overlay}<Menu kind="plus" anchor="box"><PlusMenu s={s} /></Menu></>;
  if (s.menu === "models") return overlay;
  if (s.menu === "effort") return <>{overlay}<Menu kind="effort" anchor="effortBtn" className="effort-menu"><EffortMenu s={s} /></Menu></>;
  if (s.menu === "access") return <>{overlay}<Menu kind="access" anchor="modeBtn" className="access-menu"><AccessMenu s={s} /></Menu></>;
  if (s.menu === "pinned") return <>{overlay}<Menu kind="pinned" anchor="box"><PinnedMenu s={s} /></Menu></>;
  if (s.menu === "slash" && s.slash) return <>{overlay}<Menu kind="slash" anchor="box"><SlashMenu s={s} /></Menu></>;
  if (s.menu === "mention" && s.mention) return <>{overlay}<Menu kind="mention" anchor="box"><MentionMenu s={s} /></Menu></>;
  if (s.menu === "variants") return <>{overlay}<Menu kind="variants" anchor="timesBtn" className="variants-menu"><VariantsMenu s={s} /></Menu></>;
  return overlay;
}

function Menu({kind, anchor, below, className = "", children}: {kind: string; anchor: string; below?: boolean; className?: string; children: React.ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {  // follows its anchor: the input grows under it; adapts cleanly to floating side panel & bottom dock
    const r = document.getElementById(anchor)?.getBoundingClientRect(), m = ref.current!;
    if (!r) return;
    if (kind === "effort") {
      const w = Math.min(300, innerWidth - 16);
      m.style.position = "fixed";
      m.style.width = w + "px";
      m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
      m.style.right = "auto";
      const above = r.top - 14, belowRoom = innerHeight - r.bottom - 14;
      const upwards = above >= m.offsetHeight || above > belowRoom;
      m.style.maxHeight = Math.max(0, upwards ? above : belowRoom) + "px";
      m.style.top = upwards ? "auto" : r.bottom + 6 + "px";
      m.style.bottom = upwards ? innerHeight - r.top + 6 + "px" : "auto";
      return;
    }
    const chatPane = document.querySelector(".review-workspace > .review-chat");
    const inDock = !!chatPane?.classList.contains("in-dock");
    const pane = chatPane?.getBoundingClientRect();
    m.style.position = "fixed";
    // Flip upwards if an anchor requested `below` while sitting in the bottom dock.
    const openBelow = !!below && !inDock && r.bottom < innerHeight * 0.65;
    const dockAnchor = inDock ? (document.getElementById("agentDock")?.getBoundingClientRect() ?? pane) : null;
    if (inDock && dockAnchor) {
      const wantW = kind === "slash" ? Math.min(760, innerWidth - 32) : Math.min(Math.max(dockAnchor.width, 320), innerWidth - 24);
      const left = Math.max(12, Math.min(dockAnchor.left + (dockAnchor.width - wantW) / 2, innerWidth - wantW - 12));
      m.style.left = left + "px";
      m.style.right = "auto";
      m.style.width = wantW + "px";
      const topLimit = 60;
      const bottomEdge = innerHeight - dockAnchor.top + 8;
      m.style.top = "auto";
      m.style.bottom = bottomEdge + "px";
      m.style.maxHeight = Math.max(160, dockAnchor.top - topLimit - 8) + "px";
      return;
    }
    const left = Math.max(8, (pane?.left || 0) + 8);
    const right = Math.max(8, innerWidth - (pane?.right ?? innerWidth) + 8);
    m.style.width = "";
    m.style.left = left + "px";
    m.style.right = right + "px";
    if (openBelow) {
      m.style.top = r.bottom + 6 + "px";
      m.style.bottom = "auto";
      m.style.maxHeight = Math.max(160, innerHeight - r.bottom - 18) + "px";
    } else {
      m.style.top = "auto";
      m.style.bottom = innerHeight - r.top + 6 + "px";
      m.style.maxHeight = Math.max(160, r.top - 64) + "px";
    }
  });
  useLayoutEffect(() => {
    if (kind === "effort") ref.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll: true});
  }, [kind]);
  function effortKeys(e: React.KeyboardEvent) {
    if (kind !== "effort") return;
    if (e.key === "Escape") {
      e.stopPropagation(); A.closeMenu(); document.getElementById(anchor)?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const rows = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-effort-opt]")];
      const i = rows.indexOf(document.activeElement as HTMLButtonElement);
      rows[(i + rows.length + (e.key === "ArrowDown" ? 1 : -1)) % rows.length]?.focus();
    }
  }
  return <div ref={ref} className={`menu ${className}`} data-kind={kind} onKeyDown={effortKeys} role={kind === "effort" ? "dialog" : undefined} aria-label={kind === "effort" ? t("Уровень рассуждения") : undefined} style={{left: 8, right: 8}} onClick={(e) => e.stopPropagation()}>{children}</div>;
}

// a group's label: «Чаты файла 3», «Доступ для всех чатов»
export const Lbl = ({children, note, right, g}: {children: React.ReactNode; note?: string; right?: React.ReactNode; g?: string}) => (
  <div className={`lbl${g ? " g-" + g : ""}`}>{g && <i className="gdot" />}<span>{children}</span>{note && <span className="note">{note}</span>}{right != null && <span className="right">{right}</span>}</div>
);
export const Keys = ({pairs, children}: {pairs: [string, string][]; children?: React.ReactNode}) => (
  <div className="keys">{pairs.map(([k, v]) => [<kbd key={k}>{k}</kbd>, <span key={k + v}>{v}</span>])}{children}</div>
);
const Divider = () => <div className="divider" />;
export const Toggle = ({on}: {on: boolean}) => <span className={`toggle ${on ? "on" : ""}`} />;

type ChatMoreState = {id: string; trigger: HTMLButtonElement; byKey?: boolean};

function supportsPopoverApi(): boolean {
  return typeof HTMLElement !== "undefined" && Object.hasOwn(HTMLElement.prototype, "popover");
}

function supportsPositionArea(): boolean {
  return typeof CSS !== "undefined" && CSS.supports("position-area: block-end") && supportsPopoverApi();
}

function supportsImplicitAnchor(): boolean {
  return supportsPositionArea()
    && typeof ToggleEvent !== "undefined"
    && "source" in ToggleEvent.prototype;
}

const CHAT_ROW_ANCHOR = "--chat-row-more";

function ChatRowMenu({
  id,
  state,
  onRename,
  onCopy,
  onDelete,
  onClose,
}: {
  id: string;
  state: ChatMoreState | null;
  onRename: (chatId: string) => void;
  onCopy: (chatId: string) => void;
  onDelete: (chatId: string) => void;
  onClose: () => void;
}) {
  const popRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pop = popRef.current;
    const list = listRef.current;
    if (!pop || !list) return;
    const nativeFocusgroup = typeof HTMLElement !== "undefined" && "focusGroup" in HTMLElement.prototype;
    if (!nativeFocusgroup) {
      list.setAttribute("role", "menu");
      list.querySelectorAll<HTMLButtonElement>("button:not([role])").forEach((b) => b.setAttribute("role", "menuitem"));
    } else {
      list.removeAttribute("role");
      list.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]').forEach((b) => b.removeAttribute("role"));
    }

    if (!state) {
      pop.style.removeProperty("position-anchor");
      if (supportsPopoverApi()) {
        try { if (pop.matches(":popover-open")) (pop as HTMLElement & {hidePopover(): void}).hidePopover(); } catch { /* already closed */ }
      }
      pop.classList.remove("open");
      return;
    }

    let explicitAnchorTrigger: HTMLButtonElement | null = null;
    if (supportsImplicitAnchor()) {
      pop.style.removeProperty("left");
      pop.style.removeProperty("top");
      pop.style.removeProperty("position-anchor");
      try {
        (pop as HTMLElement & {showPopover(opts?: {source?: Element}): void}).showPopover({source: state.trigger});
      } catch {
        try { (pop as HTMLElement & {showPopover(): void}).showPopover(); } catch { /* ignore */ }
      }
    } else if (supportsPositionArea()) {
      pop.style.removeProperty("left");
      pop.style.removeProperty("top");
      explicitAnchorTrigger = state.trigger;
      explicitAnchorTrigger.style.setProperty("anchor-name", CHAT_ROW_ANCHOR);
      pop.style.setProperty("position-anchor", CHAT_ROW_ANCHOR);
      try { if (!pop.matches(":popover-open")) (pop as HTMLElement & {showPopover(): void}).showPopover(); } catch { /* ignore */ }
    } else {
      if (supportsPopoverApi()) {
        try { if (!pop.matches(":popover-open")) (pop as HTMLElement & {showPopover(): void}).showPopover(); } catch { /* ignore */ }
      } else {
        pop.classList.add("open");
      }
      const tr = state.trigger.getBoundingClientRect();
      const pr = pop.getBoundingClientRect();
      const mw = pr.width || 212;
      const mh = pr.height || 132;
      const pad = 8;
      const left = Math.max(pad, Math.min(tr.right - mw, window.innerWidth - mw - pad));
      const below = tr.bottom + 4;
      const top = below + mh <= window.innerHeight - pad ? below : Math.max(pad, tr.top - mh - 4);
      pop.style.left = `${Math.round(left)}px`;
      pop.style.top = `${Math.round(top)}px`;
    }

    if (state.byKey) {
      list.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({preventScroll: true});
    } else if (document.activeElement !== state.trigger) {
      state.trigger.focus({preventScroll: true});
    }

    return () => {
      if (explicitAnchorTrigger) explicitAnchorTrigger.style.removeProperty("anchor-name");
    };
  }, [state]);

  useEffect(() => {
    const pop = popRef.current;
    const list = listRef.current;
    if (!pop || !list || !state) return;
    const nativeFocusgroup = "focusGroup" in HTMLElement.prototype;

    const onToggle = (e: Event) => {
      const te = e as ToggleEvent;
      if (te.newState === "closed") onClose();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!supportsPopoverApi() && !pop.contains(e.target as Node) && !state.trigger.contains(e.target as Node)) onClose();
    };
    const onDocumentKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        state.trigger.focus({preventScroll: true});
        onClose();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as Node | null;
      if (target && !pop.contains(target) && !state.trigger.contains(target)) onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.stopPropagation();
        return;
      }
      if (e.key === "Tab") {
        onClose();
        return;
      }
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.stopPropagation();
        if (!nativeFocusgroup || e.key === "Home" || e.key === "End") {
          const items = [...list.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
          if (!items.length) return;
          const idx = items.indexOf(document.activeElement as HTMLButtonElement);
          const next = e.key === "Home" ? 0
            : e.key === "End" ? items.length - 1
              : (idx + (e.key === "ArrowUp" ? -1 : 1) + items.length) % items.length;
          e.preventDefault();
          items[next]?.focus({preventScroll: true});
        }
      }
    };
    const onTriggerKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        list.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({preventScroll: true});
      }
    };
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && pop.contains(e.target)) return;
      onClose();
    };

    pop.addEventListener("toggle", onToggle);
    pop.addEventListener("keydown", onKeyDown);
    state.trigger.addEventListener("keydown", onTriggerKeyDown);
    document.addEventListener("keydown", onDocumentKeyDown, true);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      pop.removeEventListener("toggle", onToggle);
      pop.removeEventListener("keydown", onKeyDown);
      state.trigger.removeEventListener("keydown", onTriggerKeyDown);
      document.removeEventListener("keydown", onDocumentKeyDown, true);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [state, onClose]);

  const hoverFocus = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && document.activeElement !== e.currentTarget) {
      e.currentTarget.focus({preventScroll: true});
    }
  };

  const chatId = state?.id;
  return (
    <div
      ref={popRef}
      id={id}
      className="rowmenu"
      {...({popover: "auto"} as Record<string, string>)}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        ref={listRef}
        className="rowmenu-list"
        aria-label={t("Действия с чатом")}
        {...({focusgroup: "menu nomemory"} as Record<string, string>)}
      >
        {chatId && (
          <>
            <button type="button" className="rowmenu-item" data-chat-act="rename" onPointerMove={hoverFocus} onClick={() => { onClose(); onRename(chatId); }}>
              <Icon n="edit" />
              <span className="t">{t("Переименовать")}</span>
            </button>
            <button type="button" className="rowmenu-item" data-chat-act="copy" onPointerMove={hoverFocus} onClick={() => { onClose(); onCopy(chatId); }}>
              <Icon n="copy" />
              <span className="t">{t("Копировать как Markdown")}</span>
            </button>
            <hr className="rowmenu-sep" />
            <button type="button" className="rowmenu-item danger" data-del={chatId} onPointerMove={hoverFocus} onClick={() => { onClose(); onDelete(chatId); }}>
              <Icon n="trash" />
              <span className="t">{t("Удалить чат")}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ChatsMenu({s}: {s: State}) {  // F: the file's remarks and chats; a chat's actions behind ⋯ (V)
  const busy = new Set(s.S.running.map((r) => r.chat)), here = (id: string) => s.view === "chat" && s.chat?.id === id;
  const chats = s.S.chats.filter((c) => !s.gone.includes(c.id)), open = s.R.list.filter((r) => r.status === "open").length;
  const [more, setMore] = useState<ChatMoreState | null>(null), [renaming, setRenaming] = useState<string | null>(null);
  const [searching, setSearching] = useState(false), [q, setQ] = useState("");
  const rowMenuId = useId();
  const skipClickIdRef = useRef<string | null>(null);
  const closeMore = useCallback(() => setMore(null), []);
  const query = q.trim().toLowerCase();
  const visible = query ? chats.filter((c) => `${c.title} ${c.model || ""} ${c.agent || ""}`.toLowerCase().includes(query)) : chats;
  return <>
    <GlideMenu rowSelector=".item">
      <button className={`item two ${s.view === "remarks" ? "on" : ""}`} data-remarks onClick={A.showRemarks}>
        <span className="lead"><i className={`sqm${open ? "" : " off"}`} /></span><span className="grow">{t("Замечания")}<br /><small>{open || s.R.list.length ? A.remarksCount() : t("нет открытых")}</small></span><span className="lead">›</span>
      </button>
    </GlideMenu>
    <Divider />
    {chats.length ? <>
      <Lbl right={
        <span className="right-group">
          <span>{chats.length}</span>
          {chats.length > 1 && (
            <button type="button" className={`chat-search-toggle${searching ? " on" : ""}`} aria-label={t("Найти чат")} title={t("Найти чат")}
              onClick={() => { setSearching((v) => !v); setQ(""); }}>
              <Icon n="search" />
            </button>
          )}
        </span>
      }>{t("Чаты файла")}</Lbl>
      {searching && (
        <div className="chat-search-row">
          <div className="search"><Icon n="search" />
            <input type="search" autoComplete="off" spellCheck={false} aria-label={t("Найти чат")} placeholder={t("Найти чат…")} value={q} autoFocus
              onInput={(e) => setQ(e.currentTarget.value)}
              onKeyDown={(e) => { if (e.key === "Escape" && q) { e.stopPropagation(); setQ(""); } }} />
          </div>
        </div>
      )}
      {visible.length ? (
        <GlideMenu rowSelector=".item[data-id]">
          {visible.map((c) => (
            <div key={c.id} className={`item two ${here(c.id) ? "on" : ""}${more?.id === c.id ? " hold" : ""}`} data-id={c.id} onClick={() => renaming !== c.id && A.openChat(c.id)}>
              <span className="lead"><Mark id={c.agent} /></span>
              {renaming === c.id
                ? <input className="grow rename" data-rename autoComplete="off" defaultValue={c.title} autoFocus onClick={(e) => e.stopPropagation()} onFocus={(e) => e.currentTarget.select()}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Enter") { setRenaming(null); A.renameChat(c.id, e.currentTarget.value); }
                      if (e.key === "Escape") setRenaming(null);
                    }} onBlur={() => setRenaming(null)} />
                : <span className="grow">{c.title}<br /><small>{busy.has(c.id) ? t("работает · ") : ""}{ago(c.updated)}{c.model ? " · " + modelName(agentOf(c.agent, s), c.model) : ""}</small></span>}
              {busy.has(c.id) ? <span className="spin" /> : here(c.id) ? <span className="check">✓</span> : null}
              <button
                type="button"
                className={`ic more${more?.id === c.id ? " open" : ""}`}
                data-more-chat={c.id}
                aria-haspopup="menu"
                aria-expanded={more?.id === c.id}
                aria-controls={rowMenuId}
                title={t("Действия с чатом")}
                aria-label={t("Действия с чатом")}
                onPointerDown={() => {
                  skipClickIdRef.current = more?.id === c.id ? c.id : null;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  const trigger = e.currentTarget;
                  const byKey = e.detail === 0;
                  if (!byKey && skipClickIdRef.current === c.id) {
                    skipClickIdRef.current = null;
                    setMore(null);
                    return;
                  }
                  skipClickIdRef.current = null;
                  setMore((cur) => cur?.id === c.id ? null : {id: c.id, trigger, byKey});
                }}
                onKeyDown={(e) => {
                  skipClickIdRef.current = null;
                  if (e.key === "ArrowDown" && more?.id !== c.id) {
                    e.preventDefault();
                    e.stopPropagation();
                    const trigger = e.currentTarget;
                    setMore({id: c.id, trigger, byKey: true});
                  }
                }}
              >
                <Icon n="more" />
              </button>
            </div>
          ))}
        </GlideMenu>
      ) : (
        <Empty title={t("Чаты не найдены")} hint={t("Попробуйте другое слово.")} />
      )}
      <ChatRowMenu
        id={rowMenuId}
        state={more}
        onRename={(id) => setRenaming(id)}
        onCopy={(id) => A.copyChat(id)}
        onDelete={(id) => A.deleteChat(id)}
        onClose={closeMore}
      />
      <Keys pairs={[["↑↓", t("выбрать")], ["↵", t("открыть")]]}><button className="btn primary" data-new onClick={A.newChat}>{t("+ Новый чат")}</button></Keys>
    </> : (
      <Empty title={t("Чатов пока нет")} hint={t("Опишите задачу в поле ниже — чат появится здесь.")}>
        <button className="btn" data-new onClick={A.newChat}>{t("+ Новый чат")}</button>
      </Empty>
    )}
  </>;
}

// AB: nothing to show, said once and the same everywhere
export const Empty = ({title, hint, children}: {title: string; hint?: string; children?: React.ReactNode}) => (
  <div className="empty-state"><i /><b>{title}</b>{hint && <span>{hint}</span>}{children}</div>
);

// a row of a menu: lead glyph, title, a faint description, something on the right
function Item({a, lead, title, desc, trail, on, onClick, k}: {a?: string; lead?: React.ReactNode; title: React.ReactNode; desc?: React.ReactNode;
  trail?: React.ReactNode; on?: boolean; onClick: () => void; k?: number}) {
  return (
    <button className={`item ${on ? "on" : ""}`} data-a={a} data-k={k} onMouseDown={(e) => k != null && e.preventDefault()} onClick={onClick}>
      {lead != null && (typeof lead === "string" ? <span className="ic">{isIcon(lead) ? <Icon n={lead} /> : lead}</span> : lead)}
      <span className="t">{title}</span><span className="desc">{desc}</span>{trail}
    </button>
  );
}

function PlusMenu({s}: {s: State}) {  // I: what can go into the message
  const sel = selectedLayers(s).filter((n) => !n.more), open = s.R.list.filter((r) => r.status === "open").length;
  const pins = pinned(s).map(ed.skillName);
  const run = (a: string) => () => {
    A.closeMenu();
    if (a === "sel") ed.insertSelection();
    else if (a === "rem") { if (!ed.segments().some((x) => x.kind === "remarks")) ed.insertChips([REMARKS]); }
    else if (a === "library") A.openLibrary();
    else if (a === "skill") setTimeout(ed.openSlashInText);
    else if (a === "pins") setTimeout(() => A.openMenu("pinned"));
    else if (a === "at") A.insertMention();
    else if (a === "pic") A.pickFiles();
    else if (a === "vars" || a === "design") A.insertTask(a);
  };
  return <GlideMenu rowSelector=".item">
    <Lbl>{t("Вставить")}</Lbl>
    <Item a="sel" lead="#" title={t("Выделенные слои")} desc={sel.length ? short(sel.map((n) => n.name).join(", "), 40) : t("ничего не выделено")} trail={<kbd>Tab</kbd>} onClick={run("sel")} />
    <Item a="rem" lead="alert" title={t("Открытые замечания")} desc={t("{open} открыто", {open})} onClick={run("rem")} />
    <Item a="at" lead="@" title={t("Слой или замечание")} desc={t("по имени")} trail={<kbd>@</kbd>} onClick={run("at")} />
    <Item a="pic" lead="attach" title={t("Файлы и картинки")} desc={t("или вставьте, перетащите")} onClick={run("pic")} />
    <Divider />
    <Lbl>{t("Навыки")}</Lbl>
    <Item a="skill" lead="book" title={t("Навык к сообщению")} trail={<kbd>/</kbd>} onClick={run("skill")} />
    <Item a="pins" lead="pin" title={t("Навыки чата")} desc={pins.length ? pins.join(" · ") : t("ничего не закреплено")} onClick={run("pins")} />
    <Item a="library" lead="puzzle" title={t("Все навыки")} desc={t("библиотека и режимы")} trail={<span className="ic">›</span>} onClick={run("library")} />
    <Divider />
    <Lbl>{t("Задачи")}</Lbl>
    <Item a="vars" lead="branch" title={t("Варианты")} desc={t("2–3 направления, сценарии те же")} onClick={run("vars")} />
    <Item a="design" lead="doc" title={s.S.designMd?.exists ? t("Обновить DESIGN.md") : t("Составить DESIGN.md")} desc={t("о продукте для агента")} onClick={run("design")} />
    <Divider />
    <Item a="shots" lead="image" title={t("PNG слоёв из чипов")} desc={t("к каждому сообщению")} trail={<Toggle on={!!s.S.settings.shots} />}
      onClick={() => A.saveSettings({shots: !s.S.settings.shots})} />
    <Item a="follow" lead="follow" title={t("Показывать новый экран")} desc={t("холст переходит к нему, когда агент начинает строить")}
      trail={<Toggle on={s.S.settings.follow !== false} />} onClick={() => A.saveSettings({follow: s.S.settings.follow === false})} />
  </GlideMenu>;
}

const ACCESS: [string, string, string][] = [["figcraft", t("Только FigCraft"), t("макет и файлы проекта")], ["terminal", t("Как в терминале"), t("права из настроек агента")],
  ["full", t("Полный доступ"), t("не спрашивает: любые команды, файлы и сеть")]];
export const AccessRadios = ({mode}: {mode: string}) => <>{ACCESS.map(([k, n, d]) => (
  <button key={k} className={`rradio ${mode === k ? "on" : ""}`} role="radio" aria-checked={mode === k} data-m={k} onClick={() => A.saveSettings({mode: k})}>
    <span className="r" /><span>{n}</span><span className="desc">{d}</span></button>
))}</>;

const EFFORT_META: Record<Effort | "", [string, string, number]> = {
  "": [t("Авто"), t("по умолчанию модели"), 0],
  low: ["Low", t("быстрые ответы"), 1],
  medium: ["Medium", t("баланс скорости и качества"), 2],
  high: ["High", t("глубокий анализ"), 3],
  xhigh: ["XHigh", t("максимальная глубина"), 3],
  max: ["Max", t("предельный бюджет мышления"), 3],
};

function EffortMenu({s}: {s: State}) {
  const a = agentOf(s.S.settings.agent, s) || s.S.agents[0];
  const opts = agentEffortOptions(a, s.S.settings.model);
  const current = activeEffortOf(a, s.S.settings.model, s.S.settings.effort);
  const pick = (lv: Effort | "") => {
    A.chooseEffort(lv);
    A.closeMenu();
    document.getElementById("effortBtn")?.focus();
  };
  return <>
    <Lbl>{t("Уровень рассуждения")}</Lbl>
    <GlideMenu rowSelector=".item">
      {opts.levels.map((lv) => {
        const [label, desc, lit] = EFFORT_META[lv];
        const on = lv === current;
        return (
          <button key={lv || "auto"} type="button" className={`item ${on ? "on" : ""}`} data-effort-opt={lv || "auto"}
            aria-pressed={on} onClick={() => pick(lv)}>
            <span className={`effort-bars-mini${lv ? ` lv-${lv}` : ""}`} aria-hidden="true">
              <i className={lit >= 1 ? "on" : ""} style={{height: 4}} />
              <i className={lit >= 2 ? "on" : ""} style={{height: 7}} />
              <i className={lit >= 3 ? "on" : ""} style={{height: 10}} />
            </span>
            <span className="t">{label}</span>
            <span className="desc">{desc}</span>
            {on && <span className="check">✓</span>}
          </button>
        );
      })}
    </GlideMenu>
  </>;
}

function AccessMenu({s}: {s: State}) {
  return <>
    <Lbl note={t("для всех чатов")}>{t("Доступ")}</Lbl>
    <GlideMenu rowSelector=".rradio"><AccessRadios mode={s.S.settings.mode} /></GlideMenu>
    <div className="divider" />
    <Keys pairs={[["Esc", t("закрыть")]]}>
      <button type="button" className="btn" data-open-settings title={t("Агенты, доступ, навыки и чаты файла")}
        onClick={() => set({menu: null, settingsOpen: true})}><Icon n="gear" />{t("Настройки")}<kbd>{shortcut(",")}</kbd></button>
    </Keys>
  </>;
}

function PinnedMenu({s}: {s: State}) {  // P: the chat's skills: always on, pinned, may the agent pick more
  const always = (s.S.skills || []).filter((k) => k.mode === "always");
  const pins = pinned(s).map((n) => skillOf(n, s) || {name: n, title: n, group: "other", summary: t("нет такого навыка"), mode: "", source: ""});
  const defaults = s.S.skillDefaults || [];
  const same = defaults.length === pins.length && pins.every((k) => defaults.includes(k.name));
  const unpin = (n: string) => A.setPinned(pinned().filter((x) => x !== n)).catch((err) => A.toast(err.message));
  const row = (k: typeof pins[number], lock?: boolean) => (
    <div className={`item g-${k.group}`} key={k.name}><i className="gdot" />
      <span className="t">{k.title}</span><span className="desc">{lock ? k.summary : group(k.group)[0].toLowerCase()}</span><Swatches s={k} />
      {lock ? <span className="ic" title={t("Режим «всегда»")}><Icon n="lock" /></span>
        : <button className="ic" data-unpin={k.name} title={t("Убрать из чата")} onClick={() => unpin(k.name)}>×</button>}
    </div>
  );
  return <>
    <div className="mhead"><b>{t("Навыки этого чата")}</b><span>{t("идут с каждым сообщением")}</span></div>
    <GlideMenu rowSelector=".item">
      {always.length > 0 && <><Lbl>{t("Всегда")}</Lbl>{always.map((k) => row(k, true))}</>}
      <Lbl right={pins.length}>{t("Закреплены")}</Lbl>{pins.map((k) => row(k))}
      <Item a="add" lead="+" title={t("Добавить навык")} onClick={A.openPinSkills} />
      <Divider />
      <button className="item two" data-a="auto" onClick={A.toggleAuto}>
        <span className="grow" style={{whiteSpace: "normal"}}><span className="t">{t("Агент может взять ещё")}</span><br /><small>{t("навыки с режимом «Сам» — по описанию")}</small></span><Toggle on={autoOn(s)} />
      </button>
    </GlideMenu>
    <Divider />
    <div className="row" style={{padding: "6px 4px 4px"}}>
      <button className="btn" data-a="library" onClick={A.openLibrary}>{t("Все навыки ›")}</button><span className="grow" />
      <button className="btn" data-a="defaults" disabled={same} onClick={A.saveDefaults}>{same ? <><Icon n="check" />{t(" Так начинаются новые чаты файла")}</> : t("Для новых чатов файла")}</button>
    </div>
  </>;
}

const SLASH_VIRTUAL_THRESHOLD = 60;

const SlashEntry = memo(function SlashEntry({
  k, i, on, now, radio, preview, pinnedInChat, favorite, onPick, onFocus,
}: {
  k: Skill; i: number; on: boolean; now: boolean; radio: boolean; preview: boolean;
  pinnedInChat: boolean; favorite: boolean; onPick: (idx: number) => void; onFocus: (idx: number) => void;
}) {
  return (
    <div className="slash-entry">
      {preview && <button className={`slash-check ${on ? "picked" : ""}`} aria-label={`${on ? t("Убрать") : t("Выбрать")}: ${k.title}`} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(i)}><span className={`ctl ${radio ? "round" : "check"}`} /></button>}
      <button className={`item slash-choice ${on ? "picked" : ""} ${now ? "on" : ""}`} data-k={i} title={[k.title, originName(k), k.description || k.summary].join(" · ")} aria-pressed={preview ? undefined : on} aria-current={preview && now ? "true" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => preview ? onFocus(i) : onPick(i)}>
        {!preview && <span className={`ctl ${radio ? "round" : "check"}`} />}
        {k.thumbnail && <span className="slash-preview"><img className="slash-thumb" src={k.thumbnail} alt="" loading="lazy" decoding="async" /></span>}
        <span className="slash-copy"><span data-skill-title>{k.title}</span><small>{k.summary}</small>
          <span className="slash-meta">{k.origin || k.source !== "builtin" ? <span className="src">{originName(k)}</span> : null}<Swatches s={k} /></span>
          <ResourceTags skill={k} />
        </span>
        {pinnedInChat && <span className="pin" title={t("Закреплён в чате")}><Icon n="pin" /></span>}
      </button>
      {!preview && <button className={`favorite-btn${favorite ? " selected" : ""}`} data-favorite={k.name} aria-label={`${favorite ? t("Убрать из избранного") : t("В избранное")}: ${k.title}`}
        aria-pressed={favorite} title={favorite ? t("Убрать из избранного") : t("В избранное")} onMouseDown={(e) => e.preventDefault()} onClick={() => toggleFavorite(k.name)}>
        <Icon n={favorite ? "starred" : "star"} /></button>}
    </div>
  );
});

type SlashVisualRow =
  | {kind: "head"; key: string; group: string; h: number}
  | {kind: "sep"; key: string; h: number}
  | {kind: "more"; key: string; group: string; count: number; h: number}
  | {kind: "items"; key: string; entries: {skill: Skill; index: number}[]; h: number};

function SlashMenu({s}: {s: State}) {  // D
  const slash = s.slash!, it = slash.items, msg = slash.mode === "message";
  const sources = slash.sources === undefined ? s.slashSources : slash.sources;
  const origins = useMemo(() => ed.slashOrigins(), [s.S.skills]);
  const categories = useMemo(() => ed.slashCategories(sources), [s.S.skills, sources, s.skillPrefs]);
  const category = slash.category || "all";
  const grid = s.slashView === "grid", preview = s.slashView === "preview";
  const picked = new Set(msg ? ed.inMessage() : pinned(s)), pins = new Set(pinned(s));
  const favSet = useMemo(() => new Set(s.skillPrefs.favorites), [s.skillPrefs.favorites]);
  const cur = Math.min(slash.i, Math.max(it.length - 1, 0));
  const active = it[cur];
  const ref = useRef<HTMLDivElement>(null), inspector = useRef<HTMLElement>(null);
  const virtualize = it.length > SLASH_VIRTUAL_THRESHOLD;
  const [cols, setCols] = useState(2);
  const [scrollState, setScrollState] = useState({top: 0, height: 420});

  // Track grid column count and scroll position only when virtualizing large skill lists.
  useEffect(() => {
    if (!virtualize) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const sync = () => {
      raf = 0;
      const top = el.scrollTop, height = el.clientHeight || 420;
      setScrollState((prev) => (Math.abs(prev.top - top) < 24 && prev.height === height ? prev : {top, height}));
      if (grid) {
        const w = el.clientWidth || 380;
        const nextCols = w < 360 ? 1 : w < 460 ? 2 : Math.max(2, Math.floor((w + 10) / 230));
        setCols((prev) => (prev === nextCols ? prev : nextCols));
      }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(sync); };
    sync();
    el.addEventListener("scroll", schedule, {passive: true});
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
    ro?.observe(el);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("scroll", schedule);
      ro?.disconnect();
    };
  }, [virtualize, grid, it.length]);

  const {vRows, heights, rowOfIndex} = useMemo(() => {
    if (!virtualize) return {vRows: [] as SlashVisualRow[], heights: [] as number[], rowOfIndex: new Map<number, number>()};
    const rows: SlashVisualRow[] = [];
    const byIndex = new Map<number, number>();
    const perRow = grid ? Math.max(1, cols) : 1;
    let g: string | null = null;
    let pending: {skill: Skill; index: number}[] = [];
    const flush = () => {
      if (!pending.length) return;
      const rowIdx = rows.length;
      for (const e of pending) byIndex.set(e.index, rowIdx);
      const hasThumb = pending.some((e) => !!e.skill.thumbnail);
      const h = grid ? (hasThumb ? 260 : 148) : preview ? 48 : hasThumb ? 78 : 56;
      rows.push({kind: "items", key: "r-" + pending[0].index, entries: pending, h});
      pending = [];
    };
    const pushMore = (gr: string | null) => {
      if (gr && it.more?.[gr]) rows.push({kind: "more", key: "m-" + gr, group: gr, count: it.more[gr], h: 34});
    };
    for (let i = 0; i < it.length; i++) {
      const k = it[i];
      if (k.group !== g) {
        flush();
        if (g !== null) {
          pushMore(g);
          rows.push({kind: "sep", key: "s-" + k.group + i, h: 9});
        }
        g = k.group;
        rows.push({kind: "head", key: "h-" + k.group + i, group: k.group, h: 26});
      }
      pending.push({skill: k, index: i});
      if (pending.length >= perRow) flush();
    }
    flush();
    pushMore(g);
    return {vRows: rows, heights: rows.map((r) => r.h), rowOfIndex: byIndex};
  }, [virtualize, it, grid, cols, preview]);

  const win = useMemo(
    () => (virtualize ? computeWindow(heights, scrollState.top, scrollState.height, 450) : null),
    [virtualize, heights, scrollState.top, scrollState.height],
  );

  // Keep active keyboard item scrolled into view (including virtualized jump across 2,000+ rows).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (virtualize && win) {
      const rowIdx = rowOfIndex.get(cur);
      if (rowIdx !== undefined) {
        const top = win.offsets[rowIdx], bottom = win.offsets[rowIdx + 1];
        if (top < el.scrollTop) {
          el.scrollTop = top;
          setScrollState((prev) => ({...prev, top}));
        } else if (bottom > el.scrollTop + el.clientHeight) {
          const nextTop = Math.max(0, bottom - el.clientHeight);
          el.scrollTop = nextTop;
          setScrollState((prev) => ({...prev, top: nextTop}));
        }
      }
    }
    el.querySelector(".item.on")?.scrollIntoView({block: "nearest"});
  }, [cur, category, sources, slash.q, s.slashView, virtualize]);
  useLayoutEffect(() => { if (inspector.current) inspector.current.scrollTop = 0; }, [active?.name]);

  const pick = useCallback((k: number) => {
    const curSlash = get().slash;
    if (!curSlash) return;
    set({slash: {...curSlash, i: k}});
    if (curSlash.mode === "message") ed.toggleSlash(); else A.pinSlash();
  }, []);
  const focusRow = useCallback((k: number) => {
    const curSlash = get().slash;
    if (curSlash) set({slash: {...curSlash, i: k}});
  }, []);
  const showMore = (g: string) => { const open = new Set([...slash.open, g]); set({slash: {...slash, open, items: ed.slashItems(slash.q, open, category, sources)}}); };
  const sourceHint = sources === null ? "" : sources.length ? t("Источники: {0}. ", {0: origins.filter((o) => sources.includes(o.id)).map((o) => o.label).join(", ")}) : t("Включите хотя бы один источник. ");
  const backToSkills = () => msg ? ed.focusEditor() : document.getElementById("sq")?.focus();

  const renderEntry = (k: Skill, i: number) => (
    <SlashEntry key={k.name} k={k} i={i} on={picked.has(k.name)} now={i === cur} radio={EXCLUSIVE.has(k.group)}
      preview={preview} pinnedInChat={msg && pins.has(k.name)} favorite={favSet.has(k.name)} onPick={pick} onFocus={focusRow} />
  );
  const moreBtn = (gr: string | null, count?: number) => {
    const n = count ?? (gr ? it.more?.[gr] : 0);
    return gr && n ? <button key={"m" + gr} className="item more" data-more={gr} onMouseDown={(e) => e.preventDefault()} onClick={() => showMore(gr)}>{t("Ещё ")}{n}<span className="note">{t("прокрутите или нажмите ↓")}</span></button> : null;
  };

  let out: React.ReactNode[];
  if (virtualize && win) {
    out = [];
    if (win.topPad > 0) out.push(<div key="vt" className="vspacer" aria-hidden="true" style={{height: win.topPad}} />);
    for (let r = win.start; r < win.end; r++) {
      const row = vRows[r];
      if (row.kind === "head") {
        const gr = group(row.group);
        out.push(<div key={row.key} className={`head g-${row.group}`}>{gr[0]}{gr[2] && row.group !== "base" && <span className="note">{gr[2]}</span>}</div>);
      } else if (row.kind === "sep") {
        out.push(<div key={row.key} className="sep" />);
      } else if (row.kind === "more") {
        out.push(moreBtn(row.group, row.count));
      } else {
        for (const e of row.entries) out.push(renderEntry(e.skill, e.index));
      }
    }
    if (win.bottomPad > 0) out.push(<div key="vb" className="vspacer" aria-hidden="true" style={{height: win.bottomPad}} />);
  } else {
    out = [];
    let g: string | null = null;
    it.forEach((k, i) => {
      if (k.group !== g) {
        if (g !== null) out.push(moreBtn(g), <div key={"s" + k.group + i} className="sep" />);
        g = k.group;
        const gr = group(k.group);
        out.push(<div key={"h" + k.group + i} className={`head g-${k.group}`}>{gr[0]}{gr[2] && k.group !== "base" && <span className="note">{gr[2]}</span>}</div>);
      }
      out.push(renderEntry(k, i));
    });
    out.push(moreBtn(g));
  }
  return <>
    <div className="slash-header">
      <div className="title"><span className="grow">{msg ? t("Навыки к сообщению") : t("Закрепить в чате")}</span>{picked.size > 0 && <span>{t("{size} выбрано", {size: picked.size})}</span>}
        <div className="slash-tools"><SourceFilter options={origins} value={sources} scope="slash" onChange={ed.filterSlashSources} back={backToSkills} />
        <div className="slash-display" role="group" aria-label={t("Вид навыков")}>{(["list", "grid", "preview"] as const).map((view) => <button key={view} data-skill-view={view} aria-pressed={s.slashView === view}
          onMouseDown={(e) => e.preventDefault()} onClick={() => ed.setSlashView(view)}>{view === "list" ? t("Список") : view === "grid" ? t("Сетка") : t("Просмотр")}</button>)}</div>
        </div>
      </div>
      <div className="slash-filters">
        <div className="tabs slash-collections" role="group" aria-label={t("Подборка навыков")}>{categories.filter((c) => ["all", "recent", "favorites"].includes(c.id)).map((c) => <button key={c.id} className="tab" data-slash-category={c.id}
          aria-pressed={category === c.id} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => ed.filterSlash(c.id)}>{c.label}<small>{c.count}</small></button>)}</div>
        <div className="tabs slash-types" role="group" aria-label={t("Тип навыка")}>{categories.filter((c) => !["all", "recent", "favorites"].includes(c.id)).map((c) => <button key={c.id} className="tab" data-slash-category={c.id}
          aria-pressed={category === c.id} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => ed.filterSlash(c.id)}>{c.label}<small>{c.count}</small></button>)}</div>
        {category === "design-systems" && <ResourceFilter composer skills={(s.S.skills || []).filter((k) => k.mode !== "always" && sourceEnabled(sources, originOf(k)))} value={slash.resourceKind} onChange={ed.filterSlashResourceKind} />}
      </div>
      {!msg && <div style={{padding: "0 4px 4px"}}><input id="sq" type="search" autoComplete="off" spellCheck={false} placeholder={t("Найти навык…")} autoFocus value={slash.q}
        onChange={(e) => set({slash: {...slash, q: e.target.value, i: 0, items: ed.slashItems(e.target.value, slash.open, category, sources)}})}
        onKeyDown={(e) => A.slashKeys(e)} /></div>}
    </div>
    <div className={`slash-body${preview ? " with-preview" : ""}`}>
    <div className={`slash-list${grid ? " skill-grid" : ""}`} ref={ref} aria-label={t("Навыки выбранного типа")} onWheel={(e) => { if (e.deltaY > 0) ed.expandSlash(); }} onScroll={(e) => { if (e.currentTarget.scrollTop > 0) ed.expandSlash(); }}>
      {out}
      {!it.length && <Empty title={sources?.length === 0 ? t("Источники выключены") : category === "favorites" && !slash.q ? t("В избранном пока пусто") : category === "recent" && !slash.q ? t("Недавних навыков пока нет") : t("Ничего не нашлось")} hint={sourceHint + (slash.q ? t("Нет навыка «{q}»{1}. Измените запрос, тип или источник.", {q: slash.q, 1: category !== "all" ? t(" в разделе «{label}»", {label: categories.find((c) => c.id === category)?.label}) : ""}) : category === "favorites" ? t("Нажмите звёздочку рядом с нужным навыком.") : category === "recent" ? t("Здесь появятся выбранные и закреплённые навыки.") : t("Выберите другой тип, источник или откройте библиотеку."))}>
        {category !== "all" && <button className="btn line" data-reset-slash onMouseDown={(e) => e.preventDefault()} onClick={() => ed.filterSlash("all")}>{t("Все типы")}</button>}
        {sources !== null && <button className="btn line" data-reset-origin onMouseDown={(e) => e.preventDefault()} onClick={() => ed.filterSlashSources(null)}>{t("Все источники")}</button>}
      </Empty>}
    </div>
    {preview && active && <aside className={`slash-inspector${active.thumbnail ? "" : " text-only"}`} ref={inspector} aria-label={t("Предпросмотр навыка")} data-preview-skill={active.name}>
      {active.thumbnail && <div className="inspector-media"><img key={active.name} src={active.thumbnail} alt={t("Превью {title}", {title: active.title})} /></div>}
      <div className="inspector-copy"><strong>{active.title}</strong><div className="slash-meta"><span className="src">{originName(active)}</span><Swatches s={active} /></div>
        <ResourceTags skill={active} /><p>{active.description || active.summary}</p></div>
      <div className="inspector-actions"><button className={`btn inspector-select ${picked.has(active.name) ? "picked" : ""}`} data-preview-select aria-pressed={picked.has(active.name)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(cur)}>
        <span className={`ctl ${EXCLUSIVE.has(active.group) ? "round" : "check"}`} />{picked.has(active.name) ? msg ? t("Добавлен к сообщению") : t("Закреплён в чате") : msg ? t("Добавить к сообщению") : t("Закрепить в чате")}</button>
        <button className={`favorite-btn${s.skillPrefs.favorites.includes(active.name) ? " selected" : ""}`} data-favorite={active.name} aria-label={s.skillPrefs.favorites.includes(active.name) ? t("Убрать из избранного") : t("В избранное")} title={s.skillPrefs.favorites.includes(active.name) ? t("Убрать из избранного") : t("В избранное")} aria-pressed={s.skillPrefs.favorites.includes(active.name)} onMouseDown={(e) => e.preventDefault()} onClick={() => toggleFavorite(active.name)}><Icon n={s.skillPrefs.favorites.includes(active.name) ? "starred" : "star"} /></button>
      </div>
    </aside>}
    </div>
    <div className="slash-footer">
      <div className="keys"><kbd>Tab</kbd>{t("тип")}<kbd>Alt+←/→</kbd>{t("источник")}<kbd>{grid ? "←↑↓→" : "↑↓"}</kbd>{t("навык")}{msg && <><kbd>Space</kbd>{t("отметить")}</>}<kbd>Enter</kbd>{msg ? t("готово") : t("закрепить")}</div>
      <div className="slash-actions">
        {msg && <button className="btn" data-pin-current disabled={!it.length} onMouseDown={(e) => e.preventDefault()} onClick={A.pinSlash}>
          <Icon n="pin" />{it[cur] && pins.has(it[cur].name) ? t("Открепить") : t("Закрепить в чате")}<kbd>{shortcut("Enter")}</kbd></button>}
        <button className="btn" data-library onClick={A.openLibrary}>{t("Все навыки ›")}</button>
      </div>
    </div>
  </>;
}

function MentionMenu({s}: {s: State}) {  // J: the page's remarks and layers
  const m = s.mention!;
  const indexed = m.items.map((x, k) => [x, k] as const);
  const row = ([x, k]: typeof indexed[number]) => (
    <Item key={k} k={k} on={k === m.i} title={x.c.label} desc={x.desc}
      lead={x.c.kind === "remark" ? <span className={`ring ${x.status || ""}`} /> : <span className={`ic${x.mauve ? " mauve" : ""}`}>{x.c.icon}</span>}
      trail={k === m.i ? <kbd>↵</kbd> : undefined} onClick={() => ed.chooseMention(k)} />
  );
  const remarks = indexed.filter(([x]) => x.c.kind === "remark"), layers = indexed.filter(([x]) => x.c.kind !== "remark");
  return <>
    <div className="mhead"><b>{m.q ? `@${m.q}` : t("Слои страницы и замечания")}</b>{m.items.length > 0 && <span>{t("{length} найдено", {length: m.items.length})}</span>}</div>
    <GlideMenu rowSelector=".item">
      {remarks.length > 0 && <><Lbl>{t("Замечания")}</Lbl>{remarks.map(row)}</>}
      {layers.length > 0 && <><Lbl>{t("Слои страницы")}</Lbl>{layers.map(row)}</>}
    </GlideMenu>
    {!m.items.length && (m.indexing ? <div className="item"><small>{t("Собираю слои страницы…")}</small></div>
      : <Empty title={t("Ничего не нашлось")} hint={t("Попробуйте другое слово: имя слоя или текст замечания.")} />)}
    <Keys pairs={[["↑↓", t("выбрать")], ["↵", t("вставить")], ["Esc", t("закрыть")]]} />
  </>;
}

// VA, VB, VH: ×N — how many variants the next message asks for, presets, what the lanes differ in, who orchestrates,
// each lane's agent, model and style, how long a lane may take. Kept for every chat; a lane left unset draws with the
// orchestrator's agent and model. A frame chip in the message: the lanes redo copies of it.
const TIMES = [1, 2, 3, 4, 6];
const AXES: [Axis, string][] = [["style", t("Стиль")], ["structure", t("Структура")], ["adaptive", t("Адаптив")]];
const LIMITS: [number, string][] = [[0, "∞"], [10, t("10 мин")], [20, t("20 мин")]];
function VariantsMenu({s}: {s: State}) {
  const [pick, setPick] = useState<{who: number; kind: "model" | "style"} | null>(null);  // who: -1 the orchestrator
  const v = s.S.settings.variants || {}, n = s.times;
  const orch = v.orchestrator || {agent: s.S.settings.agent || "claude", model: s.S.settings.model || ""};
  const lane = (i: number) => v.lanes?.[i] || {agent: orch.agent, model: orch.model};
  const frames = ed.segments().filter((x) => x.kind === "layer"), base = frames.length === 1 ? frames[0] : null;
  if (pick) return <VariantPick s={s} pick={pick} lane={pick.who < 0 ? orch : lane(pick.who)} back={() => setPick(null)} />;
  const who = (l: Lane, i: number) => {
    const agent = agentOf(l.agent, s);
    const model = l.model ? findModelGroup(agent?.models || [], l.model) : undefined;
    return <>
      <button className="vsel" data-vmodel={i} title={t("Агент и модель")} onClick={() => setPick({who: i, kind: "model"})}>
        <Mark id={l.agent} /><span>{model?.name || l.model || t("модель агента")}</span><Icon n="chevron" />
      </button>
      {model && model.variants.length > 1 && <select className="vsel" aria-label={t("Уровень рассуждения")} data-veffort={i}
        value={model.variants.find((v) => v.model.id === l.model)?.model.id || model.defaultModel.id}
        onChange={(e) => {
          const model = e.currentTarget.value;
          if (i < 0) A.saveVariants({orchestrator: {agent: l.agent, model}});
          else A.setLane(i, {...l, model});
        }}>
        {model.variants.map((v) => <option key={v.model.id} value={v.model.id}>{EFFORT_META[v.effort][0]}</option>)}
      </select>}
    </>;
  };
  return <div onKeyDown={(e) => { const k = Number(e.key); if (TIMES.includes(k) && !(e.target as HTMLElement).closest("input, select")) set({times: k}); }}
    style={{display: "contents"}}>
    <div className="mhead"><b>{t("Варианты")}</b>
      <span className="seg" role="radiogroup" aria-label={t("Сколько вариантов")}>{TIMES.map((k) => (
        <button key={k} role="radio" aria-checked={k === n} className={k === n ? "on" : ""} data-times={k} onClick={() => set({times: k})}>×{k}</button>))}</span>
    </div>
    {!!v.presets?.length || n > 1 ? <div className="presets">{(v.presets || []).map((p) => (
      <span key={p.name} className="chip preset"><button data-preset={p.name} title={`×${p.count}`} onClick={() => A.applyPreset(p.name)}>{p.name}</button>
        <button className="x" aria-label={t("Удалить пресет {name}", {name: p.name})} onClick={() => A.dropPreset(p.name)}>×</button></span>))}
      <span className="grow" />{n > 1 && <button className="link" data-preset-save onClick={() => A.savePreset()}>{t("+ Сохранить")}</button>}</div> : null}
    {n === 1 ? <p className="vnote">{t("×1 — обычный ответ. С ×2 и больше оркестратор подберёт разные направления, а дорожки нарисуют их параллельно — каждая своим агентом, курсором и отменой.")}</p> : <>
      <Lbl>{t("Чем отличаются")}</Lbl>
      <div className="vrow"><span className="seg wide" role="radiogroup" aria-label={t("Чем отличаются варианты")}>{AXES.map(([k, label]) => (
        <button key={k} role="radio" aria-checked={(v.axis || "style") === k} className={(v.axis || "style") === k ? "on" : ""} data-axis={k}
          onClick={() => A.saveVariants({axis: k})}>{label}</button>))}</span></div>
      {base && <div className="vrow base"><Icon n="branch" /><small>{t("От рамки «{label}»: копии, а не пустые рамки", {label: base.label})}</small></div>}
      <Divider />
      <Lbl note={t("план и сравнение")}>{t("Оркестратор")}</Lbl>
      <div className="vrow">{who(orch, -1)}<small>{t("выбирает направления, не рисует")}</small></div>
      <Divider />
      <Lbl note={t("каждая — свой агент, курсор и отмена")}>{t("Дорожки")}</Lbl>
      {Array.from({length: n}, (_, i) => {
        const l = lane(i), st = l.style ? skillOf(l.style, s) : undefined;
        return <div className="vrow" key={i} data-lane={i + 1}><b className="num">{i + 1}</b>{who(l, i)}
          <button className="vsel style" data-vstyle={i} title={t("Стиль дорожки")} onClick={() => setPick({who: i, kind: "style"})}>
            <Icon n="palette" /><span className={st ? "" : "auto"}>{st ? st.title : t("Авто")}</span>{st && <Swatches s={st} />}<Icon n="chevron" /></button>
        </div>;
      })}
      <div className="vrow limit"><small className="grow">{t("Не дольше")}</small><span className="seg" role="radiogroup" aria-label={t("Время на дорожку")}>{LIMITS.map(([k, label]) => (
        <button key={k} role="radio" aria-checked={(v.limit || 0) === k} className={(v.limit || 0) === k ? "on" : ""} data-limit={k}
          onClick={() => A.saveVariants({limit: k})}>{label}</button>))}</span></div>
    </>}
    <Keys pairs={[["1–6", t("сколько")], ["Esc", t("готово")]]} />
  </div>;
}

function VariantPick({s, pick, lane, back}: {s: State; pick: {who: number; kind: "model" | "style"}; lane: {agent: string; model: string; style?: string}; back: () => void}) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (...xs: (string | undefined)[]) => words.every((w) => xs.join(" ").toLowerCase().includes(w));
  const done = (p: Promise<unknown>) => { p.then(back); };
  const title = pick.who < 0 ? t("Оркестратор") : t("Дорожка {0}", {0: pick.who + 1});
  if (pick.kind === "model") {
    const choose = (agent: string, model: string) => done(pick.who < 0 ? A.saveVariants({orchestrator: {agent, model}})
      : A.setLane(pick.who, {agent, model, ...(lane.style ? {style: lane.style} : {})}));
    const sections = s.S.agents.filter((a) => a.ok).map((agent) => ({
      agent, models: visibleModelGroups(agent, s.S.settings.hiddenModels).filter((g) => matchesModel(g, words, agent.name)),
    })).filter(({models}) => models.length);
    return <>
      <div className="search"><Icon n="search" /><input type="search" autoComplete="off" spellCheck={false} aria-label={t("Найти модель")} placeholder={t("{title}: агент и модель…", {title})} value={q} autoFocus onInput={(e) => setQ(e.currentTarget.value)} /></div>
      <div className="vlist">{sections.map(({agent: a, models}) => (
        <div key={a.id}><Lbl>{a.name}</Lbl>{models.map((g) => {
          const selected = lane.agent === a.id && g.models.find((m) => m.id === lane.model);
          const model = selected || g.defaultModel;
          return <button key={g.key} className={`item ${selected ? "on" : ""}`} data-pick-model={`${a.id}/${model.id}`} onClick={() => choose(a.id, model.id)}>
            <Mark id={a.id} /><span className="t">{g.name}</span>{selected && <span className="check">✓</span>}</button>;
        })}</div>
      ))}{!sections.length && <div className="item" role="status"><small>{t("Модели не найдены")}</small></div>}</div>
      <Keys pairs={[["Esc", t("закрыть")]]}><button className="btn" onClick={back}>{t("← Назад")}</button></Keys>
    </>;
  }
  const choose = (style?: string) => done(A.setLane(pick.who, {agent: lane.agent, model: lane.model, ...(style ? {style} : {})}));
  const all = (s.S.skills || []).filter((k) => ["system", "library", "style"].includes(k.group) && hit(k.title, k.name, k.summary, originName(k)));
  const row = (k: typeof all[number]) => (
    <button key={k.name} className={`item two ${lane.style === k.name ? "on" : ""}`} data-pick-style={k.name} onClick={() => choose(k.name)}>
      <span className="grow"><span className="t">{k.title}</span><small className="desc">{[originName(k), k.summary].filter(Boolean).join(" · ")}</small></span>
      <Swatches s={k} />{lane.style === k.name && <span className="check">✓</span>}</button>
  );
  const systems = all.filter((k) => k.group === "system"), libs = all.filter((k) => k.group === "library"), styles = all.filter((k) => k.group === "style");
  return <>
    <div className="search"><Icon n="search" /><input type="search" autoComplete="off" spellCheck={false} aria-label={t("Найти стиль")} placeholder={t("Стиль: {0}…", {0: title.toLowerCase()})} value={q} autoFocus onInput={(e) => setQ(e.currentTarget.value)} /></div>
    <div className="vlist">
      {!words.length && <button className={`item two ${lane.style ? "" : "on"}`} data-pick-style="" onClick={() => choose()}>
        <span className="grow"><span className="t">{t("Авто")}</span><small className="desc">{t("оркестратор выберет разные")}</small></span>{!lane.style && <span className="check">✓</span>}</button>}
      {systems.length > 0 && <><Lbl g="system" note={t("компоненты и токены")}>{t("Дизайн-системы")}</Lbl>{systems.slice(0, 40).map(row)}</>}
      {libs.length > 0 && <><Lbl g="library" note={t("экран из готовых компонентов")}>{t("Библиотеки компонентов")}</Lbl>{libs.slice(0, 40).map(row)}</>}
      {styles.length > 0 && <><Lbl g="style" right={styles.length}>{t("Стили")}</Lbl>{styles.slice(0, 60).map(row)}</>}
      {!all.length && <div className="item"><small>{t("Ничего не нашлось")}</small></div>}
    </div>
    <Keys pairs={[["Esc", t("закрыть")]]}><button className="btn" onClick={back}>{t("← Назад")}</button></Keys>
  </>;
}
