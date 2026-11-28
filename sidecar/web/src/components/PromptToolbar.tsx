import {useEffect, useRef, useState} from "react";
import {t} from "../i18n";
import type {Effort} from "../api";
import * as A from "../actions";
import {modelDescription} from "../lib/format";
import {activeEffortOf, agentEffortOptions} from "../lib/models";
import {agentOf, modelName, useApp} from "../store";
import {Icon, Mark} from "./bits";
import {ChevronsUpDown} from "./primitives";
import {RollingText, prefersReducedMotion} from "./ModelPicker";

type PromptEffortTier = {id?: Effort; key: "quick" | "high" | "max"; label: string; color?: string};
const EFFORT_TIERS: PromptEffortTier[] = [
  {key: "quick", label: t("Обычный")},
  {id: "high", key: "high", label: t("Подумать"), color: "#F5A524"},
  {id: "max", key: "max", label: t("Подумать глубже"), color: "#F2552C"},
];

const HOLD_DELAY = 180;
const LEVEL_MS = 650;
const SLOP = 8;

const EFFORT_SHORT: Record<string, string> = {
  "": t("Авто"),
  low: "Low",
  medium: "Med",
  high: "High",
  xhigh: "XHigh",
  max: "Max",
};

function EffortBarsGlyph({level}: {level: Effort | ""}) {
  const lit = level === "max" || level === "xhigh" ? 3 : level === "high" ? 3 : level === "medium" ? 2 : level === "low" ? 1 : 0;
  return (
    <span className={`effort-bars-mini${level ? ` lv-${level}` : ""}`} aria-hidden="true">
      <i className={lit >= 1 ? "on" : ""} style={{height: 4}} />
      <i className={lit >= 2 ? "on" : ""} style={{height: 7}} />
      <i className={lit >= 3 ? "on" : ""} style={{height: 10}} />
    </span>
  );
}

export function usePromptSend(canSend: boolean, canCharge: boolean, submit: (effort?: Effort) => void) {
  const sendBtnRef = useRef<HTMLButtonElement>(null);
  const liquidRef = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  // Hold-to-charge refs (60fps DOM updates without React re-renders per frame)
  const pressRef = useRef<"key" | "pointer" | null>(null);
  const pointeredRef = useRef(false);
  const holdTimerRef = useRef<number | undefined>(undefined);
  const rafRef = useRef<number | undefined>(undefined);
  const unlistenRef = useRef<(() => void) | null>(null);
  const progressRef = useRef(0);
  const levelRef = useRef(0);
  const [charging, setCharging] = useState(false);
  const [level, setLevel] = useState(0);
  const top = EFFORT_TIERS.length - 1;
  const tier = EFFORT_TIERS[Math.min(level, top)];

  const applyProgress = (p: number) => {
    progressRef.current = p;
    const ratio = top ? Math.min(Math.max(p / top, 0), 1) : 0;
    const liq = liquidRef.current;
    if (liq) {
      liq.style.transform = `translate3d(0, ${(1 - ratio) * 100}%, 0)`;
      liq.style.opacity = p > 0.01 ? "1" : "0";
    }
    const btn = sendBtnRef.current;
    if (btn) {
      btn.style.setProperty("--charge-scale", String(1 - ratio * 0.08));
    }
  };

  const stopRaf = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
  };

  const settle = () => {
    pressRef.current = null;
    unlistenRef.current?.();
    unlistenRef.current = null;
    window.clearTimeout(holdTimerRef.current);
    stopRaf();
    setCharging(false);
    const startP = progressRef.current;
    if (startP <= 0.005 || prefersReducedMotion()) {
      applyProgress(0);
      levelRef.current = 0;
      setLevel(0);
      return;
    }
    const t0 = performance.now();
    const dur = 320;
    const drain = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      applyProgress(startP * (1 - eased));
      if (k < 1) {
        rafRef.current = requestAnimationFrame(drain);
      } else {
        rafRef.current = undefined;
        levelRef.current = 0;
        setLevel(0);
      }
    };
    rafRef.current = requestAnimationFrame(drain);
  };

  const cancelCharge = () => {
    if (pressRef.current) settle();
  };

  useEffect(() => () => {
    window.clearTimeout(holdTimerRef.current);
    stopRaf();
    unlistenRef.current?.();
  }, []);

  const beginCharge = (source: "key" | "pointer") => {
    if (!canSend || pressRef.current) return;
    pressRef.current = source;
    const onEscape = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        ev.stopPropagation();
        cancelCharge();
      }
    };
    window.addEventListener("keydown", onEscape, true);
    unlistenRef.current = () => window.removeEventListener("keydown", onEscape, true);
    stopRaf();
    applyProgress(0);
    levelRef.current = 0;
    setLevel(0);
    if (liquidRef.current) liquidRef.current.style.setProperty("--liquid-color", "var(--faint)");
    if (!canCharge) return;

    holdTimerRef.current = window.setTimeout(() => {
      if (!pressRef.current) return;
      setCharging(true);
      const t0 = performance.now();
      const totalMs = top * LEVEL_MS;
      const step = (now: number) => {
        if (!pressRef.current) return;
        const p = Math.min(top, ((now - t0) / totalMs) * top);
        applyProgress(p);
        const nextLevel = Math.max(0, Math.min(Math.floor(p + 0.001), top));
        if (nextLevel !== levelRef.current) {
          const climbed = nextLevel > levelRef.current;
          levelRef.current = nextLevel;
          setLevel(nextLevel);
          const nextTier = EFFORT_TIERS[nextLevel];
          if (liquidRef.current && nextTier.color) {
            liquidRef.current.style.setProperty("--liquid-color", nextTier.color);
          }
          if (climbed && !prefersReducedMotion()) {
            iconRef.current?.animate?.(
              [{transform: "scale(1)"}, {transform: "scale(1.16)"}, {transform: "scale(1)"}],
              {duration: 380, easing: "ease-in-out"},
            );
            navigator.vibrate?.(8);
          }
        }
        if (p < top) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = undefined;
        }
      };
      rafRef.current = requestAnimationFrame(step);
    }, HOLD_DELAY);
  };

  const releaseCharge = () => {
    if (!pressRef.current) return;
    const chosen = EFFORT_TIERS[Math.min(levelRef.current, top)];
    settle();
    submit(chosen.id);
  };

  return {charging, tier, top, level, canSend, canCharge, submit, beginCharge, releaseCharge, cancelCharge,
          sendBtnRef, liquidRef, iconRef, pressRef, pointeredRef};
}

type ToolbarProps = {
  send: ReturnType<typeof usePromptSend>; busy?: boolean; hint?: string; locked?: boolean; attachDisabled?: boolean;
  onAttach: React.MouseEventHandler<HTMLButtonElement>; attachLabel?: string; sendLabel?: string; emptyLabel?: string;
};

export function PromptToolbar({send, busy = false, hint, locked, attachDisabled, onAttach,
  attachLabel = t("Добавить в сообщение"), sendLabel, emptyLabel = t("нет агентов")}: ToolbarProps) {
  const s = useApp(s => [s.S.settings, s.S.agents, s.target, s.lastEffort, s.menu, s.modelPickSource]);
  const {charging, tier, top, level, canSend, canCharge, submit, beginCharge, releaseCharge, cancelCharge,
    sendBtnRef, liquidRef, iconRef, pressRef, pointeredRef} = send;
  const toggle = (kind: "models" | "effort") => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (s.menu === kind) A.closeMenu(); else A.openMenu(kind);
  };
  const sendTitle = busy && !s.target ? t("В очередь — Enter") : canCharge ? t("Отправить · удерживайте, чтобы думать глубже") : t("Отправить — Enter");
  const a = agentOf(s.S.settings.agent, s) || s.S.agents[0];
  const model = a?.models.find((m) => m.id === s.S.settings.model);
  const activeModelLabel = a ? (modelName(a, s.S.settings.model) || a.name) : "";
  const rollModel = s.modelPickSource !== "pick";
  const effortOpts = agentEffortOptions(a, s.S.settings.model);
  const activeEffort = activeEffortOf(a, s.S.settings.model, s.S.settings.effort);
  const showEffortBtn = !charging && effortOpts.levels.length > 1;

  return (
    <div className="pb-bar">
      <div className="pb-actions">
        <button type="button" className={`pb-attach${s.menu === "plus" ? " open" : ""}`} id="attachBtn"
          title={attachLabel} aria-label={attachLabel} disabled={attachDisabled || locked} onClick={onAttach}>
          <Icon n="paperclip" />
        </button>
        <span className="model-control">
          <button type="button" className={`picker${s.menu === "models" ? " open" : ""}`} id="pickerBtn" disabled={locked} aria-label={t("Выбрать модель и агента")}
            aria-describedby={a && !s.menu ? "modelTooltip" : undefined} aria-expanded={s.menu === "models"} aria-haspopup="dialog" onClick={toggle("models")}
            onBlur={(e) => e.currentTarget.removeAttribute("data-restored-focus")}
            onKeyDown={(e) => { if (e.key === "Tab" && !s.menu && !e.ctrlKey && !e.altKey && !e.metaKey && A.cycleAgent(e.shiftKey ? -1 : 1)) e.preventDefault(); }}>
            {a ? (
              <>
                <span key={a.id} className={`mp-pill-icon${rollModel ? " swap" : ""}`}><Mark id={a.id} /></span>
                <b><RollingText text={activeModelLabel} roll={rollModel} /></b>
                <ChevronsUpDown className="chev" />
              </>
            ) : emptyLabel}
          </button>
          {a && !s.menu && <span className="model-tooltip" id="modelTooltip" role="tooltip">
            <b>{modelName(a, s.S.settings.model) || a.name}</b><span className="caption">{a.name}</span>
            {model && modelDescription(model) && <span>{modelDescription(model)}</span>}
            {s.S.settings.model && <span className="model-id">{s.S.settings.model}</span>}
            {s.S.agents.filter((ag) => ag.ok).length > 1 && <span className="model-shortcuts"><span><kbd>Tab</kbd>{t(" следующий агент")}</span><span><kbd>Shift+Tab</kbd>{t(" предыдущий агент")}</span></span>}
            <span className="caption">{t("Нажмите, чтобы открыть список моделей и агентов")}</span>
          </span>}
        </span>
        {showEffortBtn && (
          <button
            type="button"
            className={`effort-btn${s.menu === "effort" ? " open" : ""}${activeEffort ? ` lv-${activeEffort}` : ""}`}
            id="effortBtn" disabled={locked}
            aria-haspopup="dialog"
            aria-expanded={s.menu === "effort"}
            aria-label={`${t("Уровень рассуждения")}: ${EFFORT_SHORT[activeEffort] || t("Авто")}`}
            title={t("Уровень рассуждения")}
            onClick={toggle("effort")}
          >
            <EffortBarsGlyph level={activeEffort} />
            <span>{EFFORT_SHORT[activeEffort] || t("Авто")}</span>
          </button>
        )}
      </div>
      <span aria-live="polite" className="sr-only">{charging ? tier.label : ""}</span>
      <span id="boxHint" className={charging ? "charging" : ""}>
        {charging ? (
          <span className="pb-effort" data-slot="prompt-box-effort">
            <span className="pb-effort-bars" aria-hidden="true" style={{color: tier.color ?? "var(--faint)"}}>
              {EFFORT_TIERS.map((item, i) => (
                <span
                  key={item.key}
                  className={`pb-effort-bar${i <= level ? " on" : ""}`}
                  style={{height: 5 + (7 * i) / Math.max(top, 1)}}
                />
              ))}
            </span>
            <span key={tier.key} className="pb-effort-label">{tier.label}</span>
          </span>
        ) : hint}
      </span>
      <span className={`send-wrap${busy ? " busy" : ""}`} data-effort={busy ? s.lastEffort : charging ? tier.key : undefined}>
        <button
          ref={sendBtnRef}
          type="button"
          className={`send${busy ? " busy" : ""}${charging ? " charging" : ""}${charging && level > 0 ? " charged" : ""}`}
          id="sendBtn"
          data-effort={busy ? s.lastEffort : charging ? tier.key : undefined}
          title={sendTitle}
          aria-label={sendLabel || sendTitle}
          disabled={!canSend}
          onMouseDown={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (e.button !== 0 || !canSend) return;
            pointeredRef.current = true;
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
            beginCharge("pointer");
          }}
          onPointerUp={(e) => {
            if (pressRef.current !== "pointer") return;
            const r = e.currentTarget.getBoundingClientRect();
            const inside = e.clientX >= r.left - SLOP && e.clientX <= r.right + SLOP && e.clientY >= r.top - SLOP && e.clientY <= r.bottom + SLOP;
            if (inside) releaseCharge();
            else cancelCharge();
          }}
          onPointerCancel={cancelCharge}
          onKeyDown={() => { pointeredRef.current = false; }}
          onClick={() => {
            const fromPointer = pointeredRef.current;
            pointeredRef.current = false;
            if (!fromPointer) submit(undefined);
          }}
        >
          <span ref={liquidRef} aria-hidden="true" className="send-liquid">
            <svg viewBox="0 0 72 6" className={`send-wave${charging ? " active" : ""}`}>
              <path d="M0 3 Q4.5 0.5 9 3 T18 3 T27 3 T36 3 T45 3 T54 3 T63 3 T72 3 V6 H0 Z" fill="currentColor" />
            </svg>
          </span>
          <span ref={iconRef} className="send-ico" aria-hidden="true">
            <Icon n="send" />
          </span>
        </button>
      </span>
    </div>
  );
}
