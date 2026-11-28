// Rare UI PromptBox + ModelPicker trigger adapted onto FigCraft Review's contentEditable chip editor:
// hold-to-charge effort (liquid wave fill, squeeze, rising 3-bar meter), word-lift ghost flight,
// rotating animated placeholders, and rolling-text model trigger pill.
import {t} from "../i18n";
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import type {Effort, Message, Step} from "../api";
import * as A from "../actions";
import * as ed from "../composer";
import {clock, layerChip, plural, tokens} from "../lib/format";
import {agentOf, get, modelName, pinned, running, set, useApp} from "../store";
import {Chip, FileTile, Icon, Mark, Picture} from "./bits";
import {AiStatusIcon, inferPhase} from "./primitives";
import {prefersReducedMotion} from "./ModelPicker";

import {PromptToolbar, usePromptSend} from "./PromptToolbar";

const MODES: Record<string, string> = {figcraft: t("Только FigCraft"), terminal: t("Как в терминале"), full: t("Полный доступ")};
const SHOWN = 4;  // pictures in the tray before the rest fold into «+N»

const EMPTY_PLACEHOLDERS = [
  t("Задача. @слои. /навыки."),
  t("@экран сделай контрастнее и чище"),
  t("/стиль собери карточку настроек"),
  t("Проверь отступы и выравнивание"),
];
const FOLLOWUP_PLACEHOLDERS = [
  t("Уточнить. @слои. /навыки."),
  t("Сделай акцент заметнее"),
  t("Проверь тёмную и светлую тему"),
  t("Добавь состояния hover и focus"),
];

const PLACEHOLDER_MS = 3600;
const MAX_WORDS = 80;
const RISE = 24;

type Ghost = {id: number; text: string; scroll: number; width: number; height: number};

export function Composer({dock = false}: {dock?: boolean}) {
  const s = useApp(s => [s.chat, s.S.running, s.S.settings, s.S.agents, s.S.skills, s.S.skillDefaults,
    s.draft, s.draftSkills, s.draftMode, s.dragging, s.escArmed, s.failed, s.menu, s.parallelMode, s.target,
    s.times, s.uploads, s.canvasOpen ? s.canvasLayers : s.S.selection, s.S.doc]);
  const edRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const drag = useRef(0);

  const ghostSeqRef = useRef(0);

  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => { ed.mountEditor(edRef.current!); edRef.current!.focus(); }, []);

  const busy = running(s), segs = ed.segments(), live = ed.suggested();
  const pics = segs.filter((x) => x.kind === "image" && x.path), files = segs.filter((x) => x.kind === "file");
  const skillsN = segs.filter((x) => x.kind === "skill").length, layersN = segs.filter((x) => x.kind === "layer").length;
  const menuOpen = s.menu === "slash" || s.menu === "mention";
  const el = edRef.current;
  const pins = pinned(s).map(ed.skillName);
  const counts = [pics.length && plural(pics.length, ["картинка", "картинки", "картинок"]), files.length && plural(files.length, ["файл", "файла", "файлов"]),
                  skillsN && plural(skillsN, ["навык", "навыка", "навыков"]), layersN && plural(layersN, ["слой", "слоя", "слоёв"])].filter(Boolean);
  const queues = busy && !s.target && segs.length > 0;  // a message into a lane goes at once
  const canSend = segs.length > 0 && s.uploads === 0;
  const canCharge = canSend && !busy && !s.target && s.times === 1;
  const send = usePromptSend(canSend, canCharge, submit);
  const {charging, tier, iconRef, pressRef, beginCharge, releaseCharge, cancelCharge} = send;
  const placeholders = s.chat?.messages?.length ? FOLLOWUP_PLACEHOLDERS : EMPTY_PLACEHOLDERS;
  const blank = !segs.length && !el?.textContent && !el?.querySelector(".chip");

  // Rotate subtle placeholder ideas when empty and idle (disabled under reduced motion).
  useEffect(() => {
    setPlaceholderIndex(0);
  }, [Boolean(s.chat?.messages?.length)]);
  useEffect(() => {
    if (!blank || ghost || prefersReducedMotion()) return;
    const id = window.setInterval(() => setPlaceholderIndex((i) => (i + 1) % placeholders.length), PLACEHOLDER_MS);
    return () => window.clearInterval(id);
  }, [blank, ghost, placeholders.length]);

  // Word-lift ghost flight animation on send (leaves the real editor immediately empty).
  useLayoutEffect(() => {
    const layer = ghostRef.current;
    if (!ghost || !layer) return;
    let cancelled = false;
    const view = layer.getBoundingClientRect();
    const words = Array.from(layer.querySelectorAll<HTMLElement>("[data-word]")).filter((w) => {
      const b = w.getBoundingClientRect();
      const seen = b.bottom > view.top + RISE && b.top < view.bottom;
      if (!seen) w.style.visibility = "hidden";
      return seen;
    });
    const step = Math.min(28, 260 / Math.max(words.length, 1));
    const anims = typeof layer.animate === "function"
      ? (words.length
        ? words.map((w, i) => w.animate(
            [
              {transform: "translate3d(0, 0, 0)", opacity: 1, filter: "blur(0px)"},
              {transform: `translate3d(0, -${RISE}px, 0)`, opacity: 0, filter: "blur(4px)"},
            ],
            {duration: 360, delay: i * step, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards"},
          ))
        : [(layer.firstElementChild ?? layer).animate(
            [
              {transform: "translate3d(0, 0, 0)", opacity: 1, filter: "blur(0px)"},
              {transform: "translate3d(0, -8px, 0)", opacity: 0, filter: "blur(4px)"},
            ],
            {duration: 300, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards"},
          )])
      : [];

    Promise.all(anims.map((an) => an.finished.catch(() => {}))).then(() => {
      if (cancelled) return;
      setGhost(null);
      if (iconRef.current && !prefersReducedMotion() && typeof iconRef.current.animate === "function") {
        iconRef.current.animate(
          [{transform: "scale(1)"}, {transform: "scale(1.22)"}, {transform: "scale(1)"}],
          {duration: 320, easing: "ease-out"},
        );
      }
    });
    return () => {
      cancelled = true;
      anims.forEach((an) => { try { an.cancel(); } catch { /* noop */ } });
    };
  }, [ghost]);

  function submit(effort?: Effort) {
    const curSegs = ed.segments();
    if (!curSegs.length || get().uploads > 0) return;
    const editorEl = edRef.current;
    const plain = curSegs.filter((x) => x.kind === "text").map((x) => x.text || "").join(" ").trim();
    if (!prefersReducedMotion() && editorEl && plain && !editorEl.querySelector(".chip")) {
      ghostSeqRef.current += 1;
      setGhost({
        id: ghostSeqRef.current,
        text: editorEl.innerText || plain,
        scroll: editorEl.scrollTop,
        width: editorEl.clientWidth,
        height: Math.max(editorEl.offsetHeight, 16),
      });
    }
    A.send(effort);
  }

  const boxHintText = menuOpen ? t("Esc закрыть меню")
    : s.uploads ? t("Отправка после загрузки")
    : queues ? t("↵ в очередь")
    : counts.length ? counts.join(" · ")
    : "";
  const fold = pics.length > SHOWN + 1 ? pics.length - SHOWN : 0;
  const toggle = (kind: "plus" | "models" | "effort" | "access" | "variants") => (e: React.MouseEvent) => {
    e.stopPropagation();
    s.menu === kind || (kind === "models" && s.menu) ? A.closeMenu() : A.openMenu(kind);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    // IME-safe Enter check (including Safari's out-of-order compositionend keyCode === 229)
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
    const st = get();
    if (st.slash?.mode === "message" && st.menu === "slash" && A.slashKeys(e)) return;
    if (st.mention && st.menu === "mention") {
      const m = st.mention, n = m.items.length;
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) { e.preventDefault(); set({mention: {...m, i: (m.i + (e.key === "ArrowDown" ? 1 : n - 1)) % n}}); return; }
      if ((e.key === "Enter" || e.key === "Tab") && n) { e.preventDefault(); return ed.chooseMention(m.i); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return ed.closeMention(); }
    }
    if (A.startShown() && !e.shiftKey) {  // the start card: 1–3 or ↑↓ pick, Enter starts, Esc hides it
      const pick = st.start.pick;
      const k = /^[1-3]$/.test(e.key) ? +e.key - 1 : e.key === "ArrowDown" ? (pick + 1) % 3 : e.key === "ArrowUp" ? (pick + 2) % 3 : null;
      if (k != null) { e.preventDefault(); set({start: {...st.start, pick: k}}); return; }
      if (e.key === "Enter") { e.preventDefault(); A.startPicked(); return; }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); set({start: {...st.start, off: true}}); return; }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) {
        if (canCharge) beginCharge("key");
        else submit(undefined);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      document.execCommand("insertLineBreak");
      ed.changed();
    } else if (e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey && !st.menu) {
      if (!e.shiftKey && ed.suggested().length) { e.preventDefault(); ed.insertSelection(); }
      else if (A.cycleAgent(e.shiftKey ? -1 : 1)) e.preventDefault();
    }
  };

  const onKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && pressRef.current === "key") {
      releaseCharge();
    }
  };

  const dragFiles = (e: React.DragEvent) => [...(e.dataTransfer?.types || [])].includes("Files");

  const ghostTokens = ghost?.text.split(/(\s+)/) ?? [];
  const flyWords = ghostTokens.filter((tok) => tok.trim()).length <= MAX_WORDS;
  return (
    <div className={`composer${dock ? " in-dock" : ""}`} id="composer"
      onDragEnter={(e) => { if (!dragFiles(e)) return; e.preventDefault(); if (drag.current++) return; set({dragging: [...e.dataTransfer.items].filter((i) => i.kind === "file").length || -1}); }}
      onDragLeave={() => { if (drag.current && !--drag.current) set({dragging: 0}); }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); drag.current = 0; set({dragging: 0}); A.addFiles(e.dataTransfer); }}>
      {(
        <div className={`pinned${s.menu === "pinned" ? " open" : ""}`} id="pinnedBtn" hidden={!pins.length}>
          <span>{t("Закреплено в чате")}</span>
          <b title={t("Навыки этого чата")} onClick={(e) => { e.stopPropagation(); s.menu === "pinned" ? A.closeMenu() : A.openMenu("pinned"); }}>{pins.join(" · ")}</b>
          <span className="chev" onClick={(e) => { e.stopPropagation(); s.menu === "pinned" ? A.closeMenu() : A.openMenu("pinned"); }}>{s.menu === "pinned" ? "⌄" : "⌃"}</span>
        </div>
      )}
      {!dock && live.length > 0 && (
        <button className="selection-suggestion" id="selectionSuggestion" title={t("Добавить выделенные слои в сообщение")}
          onMouseDown={(e) => e.preventDefault()} onClick={() => ed.insertSelection()}>
          <span className="caption grow">{t("Выделено в FigCraft")}</span><span className="caption"><kbd>Tab</kbd>{t(" вставить")}</span>
          <span className="selection-layers">{live.map((n) => <Chip key={n.id} c={layerChip(n)} />)}</span>
        </button>
      )}
      {!dock && busy && <Working armed={s.escArmed} chat={s.chat!.id} lanes={s.S.running.filter((r) => r.chat === s.chat!.id && r.lane).length} messages={s.chat?.messages || []} />}
      {s.target && (  // VF: the next message goes into this lane — its agent, session and frame
        <div className="target" id="laneTarget"><Icon n="branch" /><b className="grow">{t("В вариант {n} · {title}", {n: s.target.n, title: s.target.title})}</b>
          {s.target.agent && <Mark id={s.target.agent} />}<small>{modelName(agentOf(s.target.agent, s), s.target.model)}</small>
          <button aria-label={t("Писать оркестратору")} title={t("Писать в чат — Esc")} onClick={() => { set({target: null}); ed.editor().focus(); }}>×</button></div>
      )}
      {layersN >= 2 && layersN <= 6 && !s.target && s.times === 1 && (
        <div className="parallel-bar" id="parallelBar">
          <button className={`parallelbtn${s.parallelMode ? " on" : ""}`} id="parallelBtn" aria-pressed={s.parallelMode}
            onClick={() => set({parallelMode: !s.parallelMode})}>
            <Icon n="branch" />
            <b>{t("Параллельно · {0}", {0: plural(layersN, ["экран", "экрана", "экранов"])})}</b>
            <small>{t("по дорожке на экран · быстрее")}</small>
          </button>
        </div>
      )}
      <div
        className={`box prompt-box${charging ? " charging" : ""}`}
        id="box"
        data-charging={charging || undefined}
        data-effort={charging ? tier.key : undefined}
      >
        <div className="attachments" id="attachments">
          {pics.slice(0, fold ? SHOWN : pics.length).map((p, i) => (
            <div className="attachment" key={p.path! + i}><Picture s={p} i={i} onOpen={() => A.openViewer(pics, i)} />
              <button className="remove-image" data-remove={i} aria-label={t("Убрать {label}", {label: p.label})} onClick={() => ed.removeChip("image", i)}>×</button></div>
          ))}
          {fold > 0 && <button className="more-tile" data-picture-more title={t("Все картинки")} onClick={() => A.openViewer(pics, SHOWN)}><b>+{fold}</b><small>{plural(fold, ["картинка", "картинки", "картинок"]).replace(/^\d+ /, "")}</small></button>}
          {files.map((f, i) => (
            <div className="attachment" key={f.path! + i}><FileTile s={f} />
              <button className="remove-image" data-remove-file={i} aria-label={t("Убрать {label}", {label: f.label})} onClick={() => ed.removeChip("file", i)}>×</button></div>
          ))}
          {Array.from({length: s.uploads}, (_, i) => <div key={"u" + i} className="attachment uploading" role="status" aria-label={t("Загрузка")}><span /></div>)}
          {s.failed.map((f, i) => (
            <div className="failed" key={"f" + i}><div className="uploading">!</div>
              <div><b>{t("{0} не загрузился", {0: f.file.name || "Файл"})}</b><small>{f.error}. <button data-retry={i} onClick={() => A.retryUpload(i)}>{t("Повторить")}</button> · <button data-drop={i} onClick={() => set((st) => ({failed: st.failed.filter((_, k) => k !== i)}))}>{t("Убрать")}</button></small></div></div>
          ))}
        </div>
        <div className="editor-wrap" style={ghost ? {minHeight: ghost.height} : undefined}>
          {blank && !ghost && (
            <span className="prompt-placeholder" aria-hidden="true">
              <span key={placeholderIndex} className="prompt-placeholder-text">
                {placeholders[placeholderIndex % placeholders.length]}
              </span>
            </span>
          )}
          <div
            className="editor blank has-ph-overlay"
            id="input"
            ref={edRef}
            contentEditable
            spellCheck={false}
            suppressContentEditableWarning
            data-placeholder={placeholders[0]}
            aria-label={placeholders[0]}
            onInput={() => { ed.changed(); ed.updateMention(); ed.updateSlash(); }}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onBlur={() => { if (pressRef.current === "key") cancelCharge(); }}
            onPaste={(e) => { e.preventDefault(); if (!ed.pasteSegments(e.clipboardData) && !A.addFiles(e.clipboardData)) ed.insertText(e.clipboardData.getData("text/plain")); }}
          />
          {ghost && (
            <div
              key={ghost.id}
              ref={ghostRef}
              aria-hidden="true"
              className="prompt-ghost"
              style={{
                top: -(flyWords ? RISE : 0),
                height: ghost.height + (flyWords ? RISE : 0),
                paddingTop: flyWords ? RISE : 0,
              }}
            >
              <div className="prompt-ghost-inner" style={{marginTop: -ghost.scroll, width: ghost.width || undefined}}>
                {flyWords
                  ? ghostTokens.map((tok, i) => (tok.trim() ? <span key={i} data-word="" className="prompt-ghost-word">{tok}</span> : tok))
                  : ghost.text}
              </div>
            </div>
          )}
        </div>
        <PromptToolbar send={send} busy={busy} hint={boxHintText} onAttach={toggle("plus")} />
        {s.dragging !== 0 && (
          <div className="drop" id="drop"><span>{t("Отпустите, чтобы прикрепить {1}", {1: s.dragging > 0 ? plural(s.dragging, ["файл", "файла", "файлов"]) : t("файлы")})}</span><small>{t("Картинки и любые файлы — без ограничений")}</small></div>
        )}
      </div>
      <div className="modelrow subrow">
        <button type="button" className={`mode${s.menu === "access" ? " open" : ""}`} id="modeBtn"
          title={t("Доступ агента")} aria-haspopup="dialog" aria-expanded={s.menu === "access"} onClick={toggle("access")}>
          <span>{MODES[s.S.settings.mode] || ""}</span>
          <Icon n="chevron" className="mode-chev" />
        </button>
        <span className="grow" />
        <button type="button" className={`draftbtn${s.draftMode ? " on" : ""}`} id="draftBtn" aria-pressed={s.draftMode}
          title={t("Быстрый набросок: один экран за 20–40 с, затем доработка")}
          onClick={() => set({draftMode: !s.draftMode})}><Icon n="flash" /><span>{t("Набросок")}</span></button>
        <button type="button" className={`times${s.times > 1 ? " on" : ""}${s.menu === "variants" ? " open" : ""}`} id="timesBtn"
          title={t("Варианты: оркестратор и дорожки")} aria-haspopup="dialog" aria-expanded={s.menu === "variants"}
          onClick={toggle("variants")}><Icon n="branch" />×{s.times}</button>
      </div>
    </div>
  );
}

// X: while the agent works, ↵ and the round button queue a message; stopping is this row's own button, or Esc twice
const started: Record<string, number> = {};
function Working({armed, chat, lanes, messages}: {armed: boolean; chat: string; lanes: number; messages: Message[]}) {
  const [, tick] = useState(0);
  started[chat] ??= Date.now();
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => { clearInterval(t); delete started[chat]; }; }, [chat]);
  const active = messages.filter((m) => m.role === "assistant" && m.running);
  const liveCtx = Math.max(0, ...active.map((m) => m.liveContext || m.usage?.context || 0));
  const liveSteps = active.reduce((sum, m) => sum + (m.parts || []).filter((p) => p.kind === "step").length, 0);
  const latestStep = [...active].reverse().flatMap((m) => (m.parts || []).filter((p): p is Step => p.kind === "step")).at(-1);
  const phase = inferPhase(latestStep?.label);
  const ctxTone = liveCtx >= 180_000 ? " bad" : liveCtx >= 120_000 ? " warn" : "";
  return (
    <div className="working" id="working">
      <AiStatusIcon state={phase} size={15} />
      <span className="grow shimmer">
        {lanes ? t("Работают {0}", {0: plural(lanes, ["дорожка", "дорожки", "дорожек"])}) : t("Работает")} · {clock((Date.now() - started[chat]) / 1000)}
        {liveSteps > 0 ? ` · ${plural(liveSteps, ["шаг", "шага", "шагов"])}` : ""}
      </span>
      {liveCtx > 0 && <span className={`live-ctx${ctxTone}`} title={t("Текущий контекст хода")}>{tokens(liveCtx)}</span>}
      <button className={`stopbtn${armed ? " armed" : ""}`} id="stopBtn" onClick={A.stop}>
        <i />{armed ? t("Esc ещё раз — остановить") : t("Остановить")}<kbd>Esc Esc</kbd></button>
    </div>
  );
}
