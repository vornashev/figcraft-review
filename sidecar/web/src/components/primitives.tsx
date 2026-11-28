// Crafted AI-native UI primitives adapted from Rare UI & Beautiful UI (MIT) onto FigCraft Review's CSS tokens.
import {useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode} from "react";
import {syncCanvasTheme} from "../canvas";
import {t} from "../i18n";
import {Icon} from "./bits";

// ---- Rare UI: Inline AI Status icons + live phase inference ----
export type AiPhase = "thinking" | "researching" | "analyzing" | "writing" | "done" | "error";

export function inferPhase(stepLabel?: string): AiPhase {
  if (!stepLabel) return "thinking";
  const s = stepLabel.toLowerCase();
  if (/screenshot|inspect|read|get_|find|search|glob|grep|list|styles|fetch|open/.test(s)) return "researching";
  if (/lint|check|compare|review|audit|propose|verify|test/.test(s)) return "analyzing";
  if (/build|create|set_|edit|update|bind|apply|write|delete|move|copy|rename|variable|component|instance|style/.test(s)) return "writing";
  return "thinking";
}

export function AiStatusIcon({state = "thinking", size = 16}: {state?: AiPhase; size?: number}) {
  if (state === "researching") {
    return (
      <svg aria-hidden="true" className="ai-ico researching" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <g className="ai-loupe">
          <circle cx="10.5" cy="10.5" r="5.5" strokeWidth="2.1" />
          <path d="M14.75 14.75L19 19" strokeWidth="2.3" />
        </g>
      </svg>
    );
  }
  if (state === "analyzing") {
    return (
      <svg aria-hidden="true" className="ai-ico analyzing" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
        <line className="ai-bar b1" x1="6" x2="6" y1="9" y2="19" strokeWidth="2.6" />
        <line className="ai-bar b2" x1="12" x2="12" y1="6" y2="19" strokeWidth="2.6" />
        <line className="ai-bar b3" x1="18" x2="18" y1="11" y2="19" strokeWidth="2.6" />
      </svg>
    );
  }
  if (state === "writing") {
    return (
      <svg aria-hidden="true" className="ai-ico writing" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path className="ai-pen" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8.5 17.5 4 19l1.5-4.5Z" strokeWidth="2" />
        <path className="ai-inkline" d="M4 21h7" strokeWidth="2" />
      </svg>
    );
  }
  if (state === "done") {
    return (
      <svg aria-hidden="true" className="ai-ico done" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5L10 17.5L19 7" />
      </svg>
    );
  }
  if (state === "error") {
    return (
      <svg aria-hidden="true" className="ai-ico error" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M7 7L17 17M17 7L7 17" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="ai-ico thinking" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path className="ai-spark" d="M11 5Q12 12 19 13Q12 14 11 21Q10 14 3 13Q10 12 11 5Z" />
      <path className="ai-twinkle" d="M18 2Q18.4 4.6 21 5Q18.4 5.4 18 8Q17.6 5.4 15 5Q17.6 4.6 18 2Z" />
    </svg>
  );
}

// 01 · Loading State: 3×3 pixel-grid loader (kept for compact secondary loaders).
const CHEVRON_DELAYS = Array.from({length: 9}, (_, i) => {
  const r = Math.floor(i / 3), c = i % 3;
  return (c + Math.abs(r - 1)) * 90;
});

export function PixelLoader({size = "md", className = ""}: {size?: "sm" | "md"; className?: string}) {
  return (
    <span aria-hidden="true" className={`pixel-loader ${size}${className ? ` ${className}` : ""}`}>
      {CHEVRON_DELAYS.map((delay, idx) => (
        <span
          key={idx}
          className="pixel-cell"
          style={{"--pixel-dur": "650ms", "--pixel-delay": `${delay}ms`} as React.CSSProperties}
        />
      ))}
    </span>
  );
}

// Live elapsed seconds in mono tabular figures for the initial thinking indicator.
export function ElapsedTimer({since}: {since?: number}) {
  const start = useRef(since ?? Date.now());
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSec(Math.floor((Date.now() - start.current) / 1000)), 500);
    return () => clearInterval(id);
  }, []);
  const text = sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
  return <span className="elapsed">{text}</span>;
}

// Rare UI ModelPicker dual chevron glyph (↕), backed by Lucide ChevronsUpDown.
export function ChevronsUpDown({className = ""}: {className?: string}) {
  return <Icon n="chevrons" className={`chev-ud${className ? ` ${className}` : ""}`} />;
}

// Rare UI ModelPicker 5-bar monochrome Speed / Intelligence meters.
export function modelMetrics(id: string, name: string): {speed: number; intelligence: number} | null {
  const s = `${id} ${name}`.toLowerCase();
  if (/opus|o1|o3|gpt-6|gpt-5\.4|pro|xhigh|max/.test(s)) return {speed: 3, intelligence: 5};
  if (/haiku|mini|flash|lite|nano|fast/.test(s)) return {speed: 5, intelligence: 3};
  if (/sonnet|codex|gpt-5|gpt-4|neon|high|gemini|claude/.test(s)) return {speed: 4, intelligence: 4};
  return null;
}

export function ModelMeter({label, value}: {label: string; value: number}) {
  return (
    <span className="model-meter">
      <span>{label}</span>
      <span className="meter-bars" role="img" aria-label={`${value}/5`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={`meter-bar${i < value ? " on" : ""}`} style={{transitionDelay: `${i * 28}ms`}} />
        ))}
      </span>
    </span>
  );
}

// GlideMenu: a single hover/focus pill that glides between interactive rows on the compositor thread.
export function GlideMenu({
  children,
  className = "",
  rowSelector = ".item, .choice, .rradio, [data-glide-row]",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  rowSelector?: string;
  as?: "div" | "span";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{x: number; y: number; w: number; h: number} | null>(null);
  const [visible, setVisible] = useState(false);

  const moveTo = useCallback((target: EventTarget | null) => {
    const container = ref.current;
    if (!(target instanceof Element) || !container) return;
    const row = target.closest(rowSelector);
    if (!(row instanceof HTMLElement) || !container.contains(row)) return;
    if ((row as HTMLButtonElement).disabled || row.getAttribute("aria-disabled") === "true") return;
    const cr = container.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    setBox({
      x: rr.left - cr.left + container.scrollLeft,
      y: rr.top - cr.top + container.scrollTop,
      w: rr.width,
      h: rr.height,
    });
    setVisible(true);
  }, [rowSelector]);

  useEffect(() => {
    const onResize = () => { setVisible(false); setBox(null); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      className={`glide-menu${className ? ` ${className}` : ""}`}
      onMouseOver={(e) => moveTo(e.target)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={(e) => moveTo(e.target)}
      onBlurCapture={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setVisible(false);
      }}
    >
      <span
        aria-hidden="true"
        className={`glide-hl${box && visible ? " on" : ""}`}
        style={box ? {
          transform: `translate3d(${box.x}px, ${box.y}px, 0)`,
          width: box.w,
          height: box.h,
        } : undefined}
      />
      {children}
    </Tag>
  );
}

// Rare UI Task List check mark: dashed ring for open, filled circle + crisp checkmark for done/review.
const TASK_RING_R = 9.5;
const TASK_RING_DASH = `1 ${(2 * Math.PI * TASK_RING_R) / 11 - 1}`;

export function TaskCheck({status}: {status: string}) {
  if (status === "done" || status === "review") {
    return (
      <svg aria-hidden="true" className={`task-check ${status}`} width="16" height="16" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10.5" fill="currentColor" />
        <path d="M7.6 12.3 10.6 15.3 16.4 9.1" fill="none" stroke="var(--bg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "proposal") {
    return (
      <svg aria-hidden="true" className="task-check proposal" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3l2.1 6.3L20.5 11.5l-6.4 2.2L12 20l-2.1-6.3-6.4-2.2 6.4-2.2Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className={`task-check ${status}`} width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r={TASK_RING_R} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray={status === "open" ? TASK_RING_DASH : undefined} />
    </svg>
  );
}

// Task Rows / Lane status ring: restrained monochrome spinner arc with lane number, crisp done/error/stopped badge.
export function StatusRing({state, num}: {state: "run" | "done" | "error" | "stopped"; num: number}) {
  const size = 22, stroke = 1.75, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  if (state === "done") {
    return (
      <span className="status-ring done" aria-hidden="true">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </span>
    );
  }
  if (state === "error") {
    return (
      <span className="status-ring error" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </span>
    );
  }
  if (state === "stopped") {
    return (
      <span className="status-ring stopped" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M6 12h12" />
        </svg>
      </span>
    );
  }
  return (
    <span className="status-ring run" aria-hidden="true">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ring-svg">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-strong)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="var(--text)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${c * 0.28} ${c * 0.72}`}
        />
      </svg>
      <span className="ring-num">{num}</span>
    </span>
  );
}

// Rare UI Code Block: monochrome recessed frame with filename header, copy confirmation, and preserved <pre>.
export function CodeFrame({filename, code}: {filename: string; code: string}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };
  return (
    <div className="codeframe">
      <div className="codeframe-head">
        <Icon n="code" className="codeframe-ico" />
        <span className="codeframe-name">{filename}</span>
        <button type="button" className={`codeframe-copy${copied ? " ok" : ""}`} onClick={copy}>
          <Icon n={copied ? "check" : "copy"} />
          <span>{copied ? t("Скопировано") : t("Копировать")}</span>
        </button>
      </div>
      <pre>{code}</pre>
    </div>
  );
}

// Rare UI Theme Selector: miniature dark / light / system UI preview cards backed by <meta name="color-scheme">.
export type ThemeChoice = "system" | "dark" | "light";
const SCHEME_KEY = "color-scheme";

function readStoredTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(SCHEME_KEY);
    if (v === "dark" || v === "light") return v;
  } catch { /* storage blocked */ }
  return "system";
}

function applyThemeChoice(next: ThemeChoice) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = next === "system" ? "light dark" : next;
  try {
    if (next === "system") localStorage.removeItem(SCHEME_KEY);
    else localStorage.setItem(SCHEME_KEY, next);
  } catch { /* storage blocked */ }
  void syncCanvasTheme();
}

function ThemeMiniPreview({mode}: {mode: "dark" | "light"}) {
  return (
    <span aria-hidden="true" className={`ts-mini ${mode}`}>
      <span className="ts-side">
        <span className="ts-dots"><i /><i /><i /></span>
        <span className="ts-nav on"><i /></span>
        <span className="ts-nav"><i /></span>
        <span className="ts-nav short"><i /></span>
      </span>
      <span className="ts-main">
        <span className="ts-line strong" />
        <span className="ts-line" />
        <span className="ts-tiles"><i /><i /></span>
        <span className="ts-box" />
      </span>
    </span>
  );
}

export function ThemeSelector() {
  const [value, setValue] = useState<ThemeChoice>(readStoredTheme);
  const [sysDark, setSysDark] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const mq = typeof matchMedia !== "undefined" ? matchMedia("(prefers-color-scheme: dark)") : null;
    const onMq = (e: MediaQueryListEvent) => setSysDark(e.matches);
    const onStorage = (e: StorageEvent) => {
      if (e.key === SCHEME_KEY || e.key === null) {
        const next = readStoredTheme();
        setValue(next);
        const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
        if (meta) meta.content = next === "system" ? "light dark" : next;
      }
    };
    mq?.addEventListener("change", onMq);
    window.addEventListener("storage", onStorage);
    return () => {
      mq?.removeEventListener("change", onMq);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const options: {id: ThemeChoice; label: string; sub?: string}[] = [
    {id: "system", label: t("Как в системе"), sub: sysDark ? t("сейчас тёмная") : t("сейчас светлая")},
    {id: "dark", label: t("Тёмная")},
    {id: "light", label: t("Светлая")},
  ];

  const pick = (next: ThemeChoice) => {
    setValue(next);
    applyThemeChoice(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    const target = e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : step ? (idx + step + options.length) % options.length : -1;
    if (target < 0) return;
    e.preventDefault();
    refs.current[target]?.focus();
    pick(options[target].id);
  };

  return (
    <div className="theme-selector" role="radiogroup" aria-label={t("Тема")}>
      {options.map((o, idx) => {
        const active = value === o.id;
        return (
          <div className="ts-opt" key={o.id}>
            <button
              ref={(el) => { refs.current[idx] = el; }}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={o.sub ? `${o.label} (${o.sub})` : o.label}
              tabIndex={active ? 0 : -1}
              data-theme-opt={o.id}
              className={`ts-card${active ? " on" : ""}`}
              onClick={() => pick(o.id)}
              onKeyDown={(e) => onKeyDown(e, idx)}
            >
              <span className="ts-well">
                {o.id === "system" ? (
                  <>
                    <span className="ts-split-a"><ThemeMiniPreview mode="dark" /></span>
                    <span className="ts-split-b"><ThemeMiniPreview mode="light" /></span>
                  </>
                ) : (
                  <ThemeMiniPreview mode={o.id} />
                )}
              </span>
            </button>
            <span className={`ts-label${active ? " on" : ""}`}>{o.label}</span>
            {o.sub && <small className="ts-sub">{o.sub}</small>}
          </div>
        );
      })}
    </div>
  );
}
