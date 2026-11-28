// Rare UI ModelPicker adapted onto FigCraft Review's monochrome tokens and multi-agent workflow:
// pill-to-panel unfolding morph, fold-back onto the chosen row, rolling pill text on external switches,
// gliding highlight, and animated Speed / Quality meters.
import {t} from "../i18n";
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import * as A from "../actions";
import {activeEffortOf, matchesModel, resolveModelForEffort, visibleModelGroups} from "../lib/models";
import {agentOf, type State} from "../store";
import {Icon, Mark} from "./bits";
import {GlideMenu} from "./primitives";

const EDGE = 8;
const PANEL_RADIUS = 16;
const PANEL_MAX_W = 356;
const OPEN_EASE = "linear(0, 0.36 10%, 0.72 22%, 0.96 36%, 1.04 52%, 1.01 72%, 1)";
const CLOSE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const OPEN_MS = 320;
const CLOSE_MS = 260;
const ROLL_STAGGER = 14;

export function prefersReducedMotion() {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Rolling character swap for the model trigger pill: characters keep identity by occurrence
// so shared letters stay put while changed ones roll smoothly into place.
export function RollingText({text, roll}: {text: string; roll: boolean}) {
  const prevRef = useRef(text);
  const [animSeq, setAnimSeq] = useState(0);

  useEffect(() => {
    if (prevRef.current !== text) {
      prevRef.current = text;
      if (roll && !prefersReducedMotion()) setAnimSeq((n) => n + 1);
    }
  }, [text, roll]);

  if (!roll || animSeq === 0) return <>{text}</>;
  const seen: Record<string, number> = {};
  return (
    <span className="mp-roll" data-roll={animSeq}>
      {[...text].map((char, i) => {
        seen[char] = (seen[char] ?? 0) + 1;
        return (
          <span
            key={`${animSeq}-${char}-${seen[char]}`}
            className="mp-roll-ch"
            style={{"--roll-delay": `${Math.min(i * ROLL_STAGGER, 220)}ms`} as React.CSSProperties}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}

type Phase = "closed" | "open" | "closing";
type Snap = {
  query: string;
  foldTo: HTMLElement | null;
  panelLeft: number;
  panelTop: number;
  panelWidth: number;
  panelHeight: number;
};

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(v, hi));
}

function pillInset(panel: {left: number; top: number; width: number; height: number}, pill: DOMRect) {
  const top = clamp(pill.top - panel.top, 0, panel.height);
  const left = clamp(pill.left - panel.left, 0, panel.width);
  const right = clamp(panel.left + panel.width - pill.right, 0, panel.width);
  const bottom = clamp(panel.top + panel.height - pill.bottom, 0, panel.height);
  const r = Math.max(8, Math.round(pill.height / 2));
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${r}px)`;
}

export function ModelPickerOverlay({s}: {s: State}) {
  const wantOpen = s.menu === "models" && !s.settingsOpen && !s.library;
  const agents = s.S.agents.filter((a) => a.ok);

  const [phase, setPhase] = useState<Phase>(() => (wantOpen ? "open" : "closed"));
  const [q, setQ] = useState("");

  const surfaceRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const runningAnims = useRef<Animation[]>([]);
  const pickedRef = useRef<HTMLElement | null>(null);
  const placeRef = useRef({left: EDGE, top: EDGE, width: PANEL_MAX_W, height: 320});
  const snapRef = useRef<Snap | null>(null);

  const stopAnims = () => {
    runningAnims.current.forEach((a) => {
      try { a.cancel(); } catch { /* already finished */ }
    });
    runningAnims.current = [];
  };

  // Sync external store menu state -> internal open/closing/closed lifecycle.
  useLayoutEffect(() => {
    if (wantOpen) {
      stopAnims();
      pickedRef.current = null;
      setQ("");
      setPhase("open");
      return;
    }
    if (phase === "open") {
      if (prefersReducedMotion() || !document.getElementById("pickerBtn")) {
        stopAnims();
        setPhase("closed");
        return;
      }
      snapRef.current = {
        query: q,
        foldTo: pickedRef.current ?? listRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]') ?? null,
        panelLeft: placeRef.current.left,
        panelTop: placeRef.current.top,
        panelWidth: placeRef.current.width,
        panelHeight: contentRef.current?.offsetHeight || placeRef.current.height,
      };
      setPhase("closing");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantOpen]);

  useEffect(() => () => stopAnims(), []);

  // Measure and animate open & fold-back transitions on the compositor.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const content = contentRef.current;
    const list = listRef.current;
    const trigger = document.getElementById("pickerBtn");
    if (phase === "closed" || !surface || !content || !trigger) return;

    const pill = trigger.getBoundingClientRect();
    const reduced = prefersReducedMotion();
    const fullWindow = `inset(0px 0px 0px 0px round ${PANEL_RADIUS}px)`;

    stopAnims();

    if (phase === "open") {
      const panelWidth = Math.min(PANEL_MAX_W, Math.max(260, window.innerWidth - EDGE * 2));
      content.style.width = `${panelWidth}px`;
      if (list) {
        list.scrollTop = 0;
        const selected = list.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
        const viewport = list.getBoundingClientRect();
        if (selected && selected.bottom > viewport.bottom) {
          list.scrollTop = (selected.top + selected.bottom - viewport.top - viewport.bottom) / 2;
        }
      }
      const height = content.offsetHeight;
      const left = clamp(pill.left - 8, EDGE, Math.max(EDGE, window.innerWidth - EDGE - panelWidth));
      // Sit directly over/above the trigger pill with clean breathing room, clamped to viewport.
      const desiredTop = pill.bottom - height + 4;
      const top = clamp(desiredTop, EDGE, Math.max(EDGE, window.innerHeight - EDGE - height));

      placeRef.current = {left, top, width: panelWidth, height};
      Object.assign(content.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${panelWidth}px`,
        clipPath: fullWindow,
        transform: "none",
        opacity: "1",
      });
      Object.assign(surface.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${panelWidth}px`,
        height: `${height}px`,
        borderRadius: `${PANEL_RADIUS}px`,
        opacity: "1",
      });
      // Focus search only after the panel is positioned so the browser never anchors anything at (0, 0).
      inputRef.current?.focus({preventScroll: true});

      if (reduced || typeof content.animate !== "function") {
        return;
      }

      const startInset = pillInset({left, top, width: panelWidth, height}, pill);
      const pillRadius = `${Math.max(8, Math.round(pill.height / 2))}px`;

      // Do not use fill: "forwards" on open animations — final styles are already applied above,
      // so ResizeObserver can freely update surface/content top & height without fighting a frozen effect.
      runningAnims.current = [
        content.animate(
          [{clipPath: startInset}, {clipPath: fullWindow}],
          {duration: OPEN_MS, easing: OPEN_EASE},
        ),
        surface.animate(
          [
            {left: `${pill.left}px`, top: `${pill.top}px`, width: `${pill.width}px`, height: `${pill.height}px`, borderRadius: pillRadius},
            {left: `${left}px`, top: `${top}px`, width: `${panelWidth}px`, height: `${height}px`, borderRadius: `${PANEL_RADIUS}px`},
          ],
          {duration: OPEN_MS, easing: OPEN_EASE},
        ),
        surface.animate(
          [{opacity: 0.75}, {opacity: 1}],
          {duration: 90, easing: "ease-out"},
        ),
      ];
      return;
    }

    // phase === "closing": fold the panel back into the trigger pill, carrying the chosen row onto it.
    const snap = snapRef.current;
    if (!snap || typeof content.animate !== "function") {
      setPhase("closed");
      return;
    }
    const {panelLeft: left, panelTop: top, panelWidth: width, panelHeight: height, foldTo} = snap;
    Object.assign(content.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      clipPath: fullWindow,
      opacity: "1",
    });
    Object.assign(surface.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      borderRadius: `${PANEL_RADIUS}px`,
      opacity: "1",
    });

    // If the chosen row is visible in the list, translate the panel so that row rides onto the pill.
    let dx = 0;
    let dy = 0;
    let hasRow = false;
    if (foldTo && list?.contains(foldTo)) {
      const rr = foldTo.getBoundingClientRect();
      const lr = list.getBoundingClientRect();
      if (rr.top >= lr.top - 2 && rr.bottom <= lr.bottom + 2) {
        hasRow = true;
        dx = pill.left - rr.left;
        dy = pill.top + pill.height / 2 - (rr.top + rr.height / 2);
      }
    }

    const endInset = pillInset({left: left + dx, top: top + dy, width, height}, pill);
    const pillRadius = `${Math.max(8, Math.round(pill.height / 2))}px`;

    const anims = [
      content.animate(
        [
          {transform: "translate3d(0, 0, 0)", clipPath: fullWindow, opacity: 1},
          {transform: `translate3d(${dx}px, ${dy}px, 0)`, clipPath: endInset, opacity: hasRow ? 0.92 : 0},
        ],
        {duration: CLOSE_MS, easing: CLOSE_EASE, fill: "forwards"},
      ),
      surface.animate(
        [
          {left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, borderRadius: `${PANEL_RADIUS}px`, opacity: 1},
          {left: `${pill.left}px`, top: `${pill.top}px`, width: `${pill.width}px`, height: `${pill.height}px`, borderRadius: pillRadius, opacity: 0},
        ],
        {duration: CLOSE_MS, easing: CLOSE_EASE, fill: "forwards"},
      ),
    ];
    runningAnims.current = anims;
    Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      if (runningAnims.current === anims) {
        runningAnims.current = [];
        setPhase("closed");
      }
    });
  }, [phase]);

  // Follow content height changes while filtering.
  useEffect(() => {
    const content = contentRef.current;
    const surface = surfaceRef.current;
    const trigger = document.getElementById("pickerBtn");
    if (phase !== "open" || !content || !surface || !trigger) return;
    const observer = new ResizeObserver(() => {
      const nextH = content.offsetHeight;
      if (!nextH || nextH === placeRef.current.height) return;
      const prevTop = placeRef.current.top;
      const prevH = placeRef.current.height;
      const pill = trigger.getBoundingClientRect();
      const nextTop = clamp(pill.bottom - nextH + 4, EDGE, Math.max(EDGE, window.innerHeight - EDGE - nextH));
      placeRef.current = {...placeRef.current, top: nextTop, height: nextH};
      content.style.top = `${nextTop}px`;
      surface.style.top = `${nextTop}px`;
      surface.style.height = `${nextH}px`;
      if (!prefersReducedMotion() && typeof surface.animate === "function") {
        surface.animate(
          [
            {top: `${prevTop}px`, height: `${prevH}px`},
            {top: `${nextTop}px`, height: `${nextH}px`},
          ],
          {duration: 220, easing: CLOSE_EASE},
        );
      }
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [phase]);

  // Keep trigger pill hidden while panel is visually morphing over it.
  useLayoutEffect(() => {
    const btn = document.getElementById("pickerBtn");
    if (!btn) return;
    btn.classList.toggle("mp-morphing", phase !== "closed");
    return () => { btn.classList.remove("mp-morphing"); };
  }, [phase]);

  if (phase === "closed") return null;

  const isClosing = phase === "closing";
  const viewQuery = isClosing && snapRef.current ? snapRef.current.query : q;
  const terms = viewQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const sections = agents.map((agent) => ({
    agent,
    models: visibleModelGroups(agent, s.S.settings.hiddenModels).filter((g) => matchesModel(g, terms, `${agent.name} ${agent.id}`)),
  })).filter(({models}) => models.length > 0);
  const curEffort = activeEffortOf(agentOf(s.S.settings.agent, s), s.S.settings.model, s.S.settings.effort);
  const dismiss = () => {
    const trigger = document.getElementById("pickerBtn");
    trigger?.setAttribute("data-restored-focus", "");
    A.closeMenu();
    trigger?.focus({preventScroll: true});
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      dismiss();
      return;
    }
    if (e.key === "Tab") {
      dismiss();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const rows = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-model]") || [])];
      if (!rows.length) return;
      const at = rows.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      const back = e.key === "ArrowUp";
      const nextRow = rows[at < 0 ? (back ? rows.length - 1 : 0) : (at + (back ? -1 : 1) + rows.length) % rows.length];
      nextRow.focus({preventScroll: true});
      nextRow.scrollIntoView({block: "nearest", inline: "nearest"});
    } else if (e.key === "Enter") {
      const target = e.target as HTMLElement;
      const row = target === inputRef.current ? listRef.current?.querySelector<HTMLElement>("[data-model]") : target.closest<HTMLElement>("[data-model]");
      if (!row) return;
      e.preventDefault();
      row.click();
    }
  };

  return (
    <>
      <div ref={surfaceRef} aria-hidden="true" className="mp-surface" />
      <div
        ref={contentRef}
        className={isClosing ? "mp-closing model-picker" : "menu model-picker mp-panel"}
        data-kind={isClosing ? undefined : "models"}
        role={isClosing ? undefined : "dialog"}
        aria-label={isClosing ? undefined : t("Модель и агент")}
        aria-hidden={isClosing || undefined}
        inert={isClosing}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={isClosing ? undefined : onKeyDown}
      >
        <div className="mp-search">
          <Icon n="search" />
          <input
            ref={inputRef}
            id={isClosing ? undefined : "q"}
            type="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={t("Найти модель")}
            placeholder={t("Найти модель…")}
            value={viewQuery}
            readOnly={isClosing}
            onInput={(e) => {
              if (listRef.current) listRef.current.scrollTop = 0;
              setQ(e.currentTarget.value);
            }}
          />
        </div>
        <div className="model-list" ref={listRef}>
          {sections.length ? (
            <GlideMenu rowSelector=".item">
              {sections.map(({agent, models}) => (
                <div key={agent.id} className="mp-group" data-agent={agent.id} role="group" aria-labelledby={`mp-agent-${agent.id}`}>
                  <div className="mp-group-label" id={`mp-agent-${agent.id}`}>{agent.name}</div>
                  {models.map((g) => {
                    const selected = s.S.settings.agent === agent.id ? g.models.find((m) => m.id === s.S.settings.model) : undefined;
                    const model = selected ?? resolveModelForEffort(g, curEffort);
                    return (
                      <button
                        key={g.key}
                        type="button"
                        tabIndex={-1}
                        className={`item mp-row ${selected ? "on" : ""}`}
                        data-model={model.id}
                        aria-pressed={!!selected}
                        onClick={(e) => {
                          pickedRef.current = e.currentTarget;
                          A.chooseModel(agent.id, model.id, "pick");
                          dismiss();
                        }}
                      >
                        <Mark id={agent.id} />
                        <span className="t">{g.name}</span>
                        {selected && <span className={`check${isClosing ? " mp-check-hide" : ""}`} aria-hidden="true">✓</span>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </GlideMenu>
          ) : (
            <div className="item mp-empty" role="status"><small>{agents.length ? t("Модели не найдены") : t("Нет доступных агентов")}</small></div>
          )}
        </div>
      </div>
    </>
  );
}
