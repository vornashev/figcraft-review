import {t} from "../i18n";
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {api} from "../api";
import {ORIGINS} from "../lib/format";
import {sourceEnabled, toggleSkillSource, type SkillSources} from "../lib/skillSources";
import {useApp} from "../store";
import {Icon} from "./bits";

type Origin = {id: string; label: string; count: number};
// Collections that aren't shipped: the server runs their importer into ~/.config/figcraft-agent/skills
const DOWNLOADS: Record<string, {missing: string; update: string}> = {
  opendesign: {missing: t("Скачать промпты OpenDesign с open-design.ai в ~/.config/figcraft-agent/skills"), update: t("Скачать новые промпты OpenDesign")},
  uxui: {missing: t("Скачать спецификации брендов UX-UI Agent Skills с GitHub в ~/.config/figcraft-agent/skills"), update: t("Скачать спецификации брендов UX-UI Agent Skills заново")},
};
export function SourceFilter({options, value, onChange, scope, back}: {options: Origin[]; value: SkillSources;
  onChange(value: SkillSources): void; scope: "slash" | "library"; back?(): void}) {
  const [open, setOpen] = useState(false), [position, setPosition] = useState({left: 12, top: 12});
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const ids = options.map((o) => o.id), enabled = options.filter((o) => sourceEnabled(value, o.id));
  const all = value === null || options.length > 0 && enabled.length === options.length;
  const summary = all ? t("Все {length}", {length: options.length}) : `${enabled.length}/${options.length}`;
  const downloads = useApp(s => [s.S.downloads]).S.downloads, [failed, setFailed] = useState<{id: string; message: string} | null>(null);
  const missing = Object.keys(DOWNLOADS).filter((id) => !ids.includes(id));
  const errors = Object.keys(DOWNLOADS).map((id) => failed?.id === id ? failed.message : downloads?.[id]?.error ? downloads[id].error : "")
    .map((message, i) => message && `${ORIGINS[Object.keys(DOWNLOADS)[i]]}: ${message}`).filter(Boolean);
  const fetchSkills = (e: React.MouseEvent, id: string) => {
    e.preventDefault(); e.stopPropagation(); setFailed(null);
    api("/api/skills-download", {source: id}).catch((err) => setFailed({id, message: err.message}));
  };
  const downloadButton = (id: string) => {
    const download = downloads?.[id], absent = missing.includes(id), error = failed?.id === id || !!download?.error;
    return <button className="btn source-download" data-download={id} disabled={download?.running}
      title={absent ? DOWNLOADS[id].missing : DOWNLOADS[id].update} onClick={(e) => fetchSkills(e, id)}>
      {download?.running ? `${download.done}/${download.total || "…"}` : error ? t("Повторить") : absent ? t("Скачать") : t("Обновить")}
    </button>;
  };
  const close = (restore = true) => { setOpen(false); if (restore) back ? back() : trigger.current?.focus(); };

  useLayoutEffect(() => { if (open) panel.current?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus(); }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const move = () => {
      const button = trigger.current?.getBoundingClientRect(), box = panel.current?.getBoundingClientRect();
      if (!button || !box) return;
      const next = {left: Math.max(12, Math.min(button.left, innerWidth - box.width - 12)),
        top: Math.max(12, Math.min(button.bottom + 6, innerHeight - box.height - 12))};
      setPosition((old) => old.left === next.left && old.top === next.top ? old : next);
    };
    move();
    window.addEventListener("resize", move); window.addEventListener("scroll", move, true);
    return () => { window.removeEventListener("resize", move); window.removeEventListener("scroll", move, true); };
  }, [open, value, options.length]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (panel.current?.contains(event.target as Node) || trigger.current?.contains(event.target as Node)) return;
      close(false);
      if ((event.target as Element).closest?.('.menu[data-kind="slash"]')) back?.();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.preventDefault(); event.stopPropagation(); close();
    };
    document.addEventListener("pointerdown", outside, true); document.addEventListener("keydown", escape, true);
    return () => { document.removeEventListener("pointerdown", outside, true); document.removeEventListener("keydown", escape, true); };
  }, [open]);

  return <>
    <button ref={trigger} className="source-trigger" data-source-trigger={scope} data-filtered={!all}
      aria-haspopup="dialog" aria-expanded={open} aria-controls={`source-panel-${scope}`}
      title={t("Источники: {0} · Alt+←/→", {0: all ? t("все") : enabled.length ? enabled.map((o) => o.label).join(", ") : t("выключены")})}
      onMouseDown={(e) => e.preventDefault()} onClick={() => open ? close() : setOpen(true)}>
      <Icon n="puzzle" /><span>{t("Источники")}</span><small>{summary}</small><Icon n="chevron" />
    </button>
    {open && createPortal(<div ref={panel} className="source-popover" id={`source-panel-${scope}`} data-source-options={scope}
      role="dialog" aria-label={t("Источники навыков")} style={position} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
        const rows = [...panel.current!.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
        if (!rows.length) return;
        e.preventDefault();
        const at = rows.indexOf(document.activeElement as HTMLInputElement), forward = e.key === "ArrowDown" || e.key === "ArrowRight";
        rows[at < 0 ? (forward ? 0 : rows.length - 1) : (at + (forward ? 1 : rows.length - 1)) % rows.length].focus();
      }}>
      <div className="source-popover-head"><strong>{t("Источники")}</strong><span>{t("{length} из {length2}", {length: enabled.length, length2: options.length})}</span></div>
      <div className="source-options">{options.map((o) => <label className="source-option" key={o.id}>
        <input type="checkbox" data-source-scope={scope} data-origin={o.id} checked={sourceEnabled(value, o.id)}
          onChange={() => onChange(toggleSkillSource(value, o.id, ids))}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault(); onChange(toggleSkillSource(value, o.id, ids));
          } }} />
        <span>{o.label}</span><small>{o.count}</small>{DOWNLOADS[o.id] && downloadButton(o.id)}
      </label>)}
      {missing.map((id) => <div className="source-option" key={id} data-origin-missing={id}>
        <Icon n="download" /><span>{ORIGINS[id]}</span><small>{t("не установлен")}</small>{downloadButton(id)}
      </div>)}</div>
      <div className="source-popover-actions">
        <button className="btn" data-origin="all" onClick={() => onChange(null)}>{t("Все")}</button>
        <button className="btn" data-source-none onClick={() => onChange([])}>{t("Ни одного")}</button>
        <button className="btn" data-source-done onClick={() => close()}>{t("Готово")}</button>
      </div>
      <div className="source-popover-note" data-error={!!errors.length || undefined}>{errors.length ? errors.join(" · ") : t("Изменения сохраняются сразу")}</div>
    </div>, document.body)}
  </>;
}
