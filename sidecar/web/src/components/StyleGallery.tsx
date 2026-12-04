// Full-width visual style & design-system gallery that replaces the lower dashboard panel with smooth transitions.
import {memo, useEffect, useId, useMemo, useRef, useState} from "react";
import {api, type Skill, type SkillDetail} from "../api";
import {lang, t} from "../i18n";
import {CATEGORIES, originName, originOf} from "../lib/format";
import {attachLightDismissFallback, closeDialogSmooth} from "../lib/topLayer";
import {toast} from "../notifications";
import {toggleFavorite} from "../skillPrefs";
import {useApp} from "../store";
import {Icon, LoadingStatus, Swatches} from "./bits";

type GroupFilter = "all" | "system" | "style" | "templates" | "favorites";

const PAGE_SIZE = 48;

function detectDark(): boolean {
  if (typeof document === "undefined") return false;
  const content = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
  if (content === "dark") return true;
  if (content === "light") return false;
  return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
}

function useIsDark(): boolean {
  const [dark, setDark] = useState(detectDark);
  useEffect(() => {
    const sync = () => setDark(detectDark());
    const meta = document.querySelector('meta[name="color-scheme"]');
    const mo = meta ? new MutationObserver(sync) : null;
    mo?.observe(meta!, {attributes: true, attributeFilter: ["content"]});
    const mq = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    mq?.addEventListener?.("change", sync);
    return () => {
      mo?.disconnect();
      mq?.removeEventListener?.("change", sync);
    };
  }, []);
  return dark;
}

function galleryOriginLabel(id: string, fallback: string): string {
  return id === "design-resources" ? t("Дизайн-системы") : fallback;
}

export function isGallerySkill(k: Skill): boolean {
  if (k.group === "system" || k.group === "library" || k.group === "style") return true;
  if (k.group === "task" && (Boolean(k.thumbnail) || Boolean(k.preview?.colors?.length))) return true;
  return false;
}

export function sortGallerySkills(list: Skill[]): Skill[] {
  const rank = (k: Skill) => {
    if (k.group === "system") return 0;
    if (k.group === "library") return 1;
    if (k.thumbnail) return 2;
    return 3;
  };
  return [...list].sort((a, b) => {
    const ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra - rb;
    return a.title.localeCompare(b.title);
  });
}

function PaletteSpecimen({colors, font, title}: {colors: string[]; font?: string; title: string}) {
  const bg = colors[0] || "#1a1b1f";
  const surface = colors[1] || colors[0] || "#262830";
  const ink = colors[2] || "#f3f4f6";
  const accent = colors[3] || colors[1] || "#e85d4a";
  return (
    <div className="style-specimen" style={{background: bg, color: ink}} aria-hidden="true">
      <div className="style-specimen-top">
        <span className="style-specimen-brand" style={{background: surface, borderColor: ink + "24"}}>
          <i style={{background: accent}} />
          <span style={{color: ink}}>{font || title}</span>
        </span>
        <span className="style-specimen-pill" style={{background: accent, color: bg}}>Aa</span>
      </div>
      <div className="style-specimen-body">
        <div className="style-specimen-card" style={{background: surface, borderColor: ink + "1f"}}>
          <span className="style-specimen-line strong" style={{background: ink}} />
          <span className="style-specimen-line" style={{background: ink}} />
          <span className="style-specimen-cta" style={{background: accent}} />
        </div>
        <div className="style-specimen-card quiet" style={{background: surface, borderColor: ink + "18"}}>
          <span className="style-specimen-line" style={{background: ink}} />
          <span className="style-specimen-line short" style={{background: ink}} />
        </div>
      </div>
      <div className="style-specimen-swatches">
        {colors.slice(0, 6).map((c, i) => <i key={i} style={{background: c}} />)}
      </div>
    </div>
  );
}

function StylePreviewDialog({
  skill,
  selected,
  favorite,
  isDark,
  onSelect,
  onClose,
}: {
  skill: Skill;
  selected: boolean;
  favorite: boolean;
  isDark: boolean;
  onSelect: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const [detail, setDetail] = useState<SkillDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.returnValue = "";
    dialog.showModal();
    titleRef.current?.focus();
    const onCancel = (e: Event) => {
      e.preventDefault();
      void closeDialogSmooth(dialog, "cancel");
    };
    const detachOutside = attachLightDismissFallback(dialog, () => {
      void closeDialogSmooth(dialog, "cancel");
    });
    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      detachOutside();
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveImg(0);
    api<SkillDetail>("/api/skill?name=" + encodeURIComponent(skill.name))
      .then((d) => {
        if (!active) return;
        setDetail(d);
        if (isDark && d?.references?.images?.length) {
          const darkIdx = d.references.images.findIndex((i) =>
            i.file.toLowerCase().includes("dark") || i.label.toLowerCase().includes("тёмн"),
          );
          if (darkIdx >= 0) setActiveImg(darkIdx);
        }
      })
      .catch(() => { if (active) setDetail(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [skill.name, isDark]);

  const requestClose = () => {
    const dialog = ref.current;
    if (dialog?.open) void closeDialogSmooth(dialog, "cancel");
    else onClose();
  };

  const fallbackThumb = isDark && skill.thumbnailDark ? skill.thumbnailDark : skill.thumbnail;
  const images = detail?.references?.images?.length
    ? detail.references.images
    : fallbackThumb
      ? [{file: "preview", label: t("Превью"), url: fallbackThumb}]
      : [];
  const currentImg = images[Math.min(activeImg, Math.max(0, images.length - 1))];
  const colors = detail?.preview?.colors || skill.preview?.colors || [];
  const font = detail?.preview?.font || skill.preview?.font || "";
  const description = detail?.description || skill.description || skill.summary || "";

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).then(() => toast(t("Цвет {hex} скопирован", {hex}), {tone: "ok"})).catch(() => {});
  };

  return (
    <dialog
      ref={ref}
      className="style-preview-dialog"
      aria-labelledby={titleId}
      onClose={() => { if (ref.current) ref.current.returnValue = ""; onClose(); }}
      {...({closedby: "any"} as Record<string, string>)}
    >
      <div className="style-preview-shell">
        <header className="style-preview-head">
          <div className="style-preview-title">
            <h1 ref={titleRef} id={titleId} tabIndex={-1}>{skill.title}</h1>
            <small>
              {[
                skill.group === "system" ? t("Дизайн-система") : skill.group === "library" ? t("Библиотека компонентов") : originName(skill),
                skill.category && CATEGORIES[skill.category],
                skill.style,
                font,
              ].filter(Boolean).join(" · ")}
            </small>
          </div>
          <div className="style-preview-head-actions">
            <button
              type="button"
              className={`iconbtn favorite-btn${favorite ? " selected" : ""}`}
              aria-pressed={favorite}
              aria-label={favorite ? t("Убрать из избранного") : t("В избранное")}
              title={favorite ? t("Убрать из избранного") : t("В избранное")}
              onClick={() => toggleFavorite(skill.name)}
            >
              <Icon n={favorite ? "starred" : "star"} />
            </button>
            <button type="button" className="iconbtn" aria-label={t("Закрыть")} onClick={requestClose}>
              <Icon n="close" />
            </button>
          </div>
        </header>

        <div className="style-preview-stage">
          {currentImg ? (
            <div className="style-preview-image-wrap">
              <img src={currentImg.url} alt={`${skill.title} — ${currentImg.label}`} />
            </div>
          ) : colors.length > 0 ? (
            <div className="style-preview-specimen-wrap">
              <PaletteSpecimen colors={colors} font={font} title={skill.title} />
            </div>
          ) : (
            <div className="style-preview-empty">
              {loading ? <LoadingStatus label={t("Загрузка…")} /> : <Icon n="palette" />}
            </div>
          )}

          {images.length > 1 && (
            <div className="style-preview-views" role="group" aria-label={t("Вид превью")}>
              {images.map((im, idx) => (
                <button
                  key={im.file + idx}
                  type="button"
                  aria-pressed={idx === activeImg}
                  onClick={() => setActiveImg(idx)}
                >
                  {im.label || `#${idx + 1}`}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="style-preview-info">
          {description && <p className="style-preview-desc">{description}</p>}
          {colors.length > 0 && (
            <div className="style-preview-palette" aria-label={t("Палитра стиля")}>
              {colors.map((hex, i) => (
                <button
                  key={hex + i}
                  type="button"
                  className="style-palette-chip"
                  title={t("Скопировать цвет {hex}", {hex})}
                  onClick={() => copyHex(hex)}
                >
                  <i style={{background: hex}} />
                  <span>{hex}</span>
                </button>
              ))}
            </div>
          )}
          {!!detail?.references?.links?.length && (
            <div className="style-preview-links">
              {detail.references.links.map((lk, i) => (
                <a key={lk.url + i} href={lk.url} target="_blank" rel="noreferrer">
                  <Icon n="external" />
                  <span>{lk.label || lk.url}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <footer className="style-preview-foot">
          <button type="button" className="btn line" onClick={requestClose}>{t("Закрыть")}</button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              onSelect();
              requestClose();
            }}
          >
            {selected ? t("Убрать стиль") : t("Выбрать этот стиль")}
          </button>
        </footer>
      </div>
    </dialog>
  );
}

const StyleGalleryCard = memo(function StyleGalleryCard({
  skill,
  selected,
  favorite,
  isDark,
  onPick,
  onPreview,
}: {
  skill: Skill;
  selected: boolean;
  favorite: boolean;
  isDark: boolean;
  onPick: (name: string) => void;
  onPreview: (skill: Skill) => void;
}) {
  const thumbUrl = (isDark && skill.thumbnailDark) ? skill.thumbnailDark : skill.thumbnail;
  const [failedUrl, setFailedUrl] = useState("");
  const showImg = Boolean(thumbUrl) && failedUrl !== thumbUrl;
  const colors = skill.preview?.colors || [];
  const originLabel = skill.group === "system"
    ? t("Дизайн-система")
    : skill.group === "library"
      ? t("Библиотека компонентов")
      : galleryOriginLabel(originOf(skill), originName(skill)) || t("Стиль");
  const categoryLabel = skill.category
    && skill.category !== "design-systems"
    && !(skill.category === "themes" && skill.group === "style")
    ? (CATEGORIES[skill.category] || skill.category)
    : "";

  return (
    <div className={`style-card-slot${selected ? " on" : ""}`}>
      <button
        type="button"
        className={`dashboard-style-card${selected ? " on" : ""}`}
        data-style-name={skill.name}
        aria-pressed={selected}
        onClick={() => onPick(skill.name)}
      >
        <div className="style-card-media">
          {showImg ? (
            <img
              src={thumbUrl!}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setFailedUrl(thumbUrl || "")}
            />
          ) : colors.length > 0 ? (
            <PaletteSpecimen colors={colors} font={skill.preview?.font} title={skill.title} />
          ) : (
            <div className="style-card-no-media"><Icon n="palette" /></div>
          )}
          {selected && (
            <span className="style-card-selected">
              <Icon n="check" />
              <span>{t("Выбран")}</span>
            </span>
          )}
        </div>
        <div className="style-card-body">
          <div className="style-card-title-row">
            <b>{skill.title}</b>
            <Swatches s={skill} />
          </div>
          <small>{skill.summary || skill.preview?.font || skill.name}</small>
          <div className="style-card-meta">
            <span className={`style-card-source g-${skill.group}`}>{originLabel}</span>
            {skill.preview?.font && <span>{skill.preview.font}</span>}
            {categoryLabel && <span>{categoryLabel}</span>}
          </div>
        </div>
      </button>
      <div className="style-card-actions">
        <button
          type="button"
          className={`style-card-act favorite-btn${favorite ? " selected" : ""}`}
          aria-pressed={favorite}
          aria-label={favorite ? t("Убрать {title} из избранного", {title: skill.title}) : t("Добавить {title} в избранное", {title: skill.title})}
          title={favorite ? t("Убрать из избранного") : t("В избранное")}
          onClick={(e) => { e.stopPropagation(); toggleFavorite(skill.name); }}
        >
          <Icon n={favorite ? "starred" : "star"} />
        </button>
        <button
          type="button"
          className="style-card-act"
          aria-label={t("Превью {title}", {title: skill.title})}
          title={t("Открыть превью")}
          onClick={(e) => { e.stopPropagation(); onPreview(skill); }}
        >
          <Icon n="eye" />
        </button>
      </div>
    </div>
  );
});

export function StyleGallery({
  skills,
  selected,
  onSelect,
  onClose,
}: {
  skills: Skill[];
  selected: string;
  onSelect: (name: string) => void;
  onClose: () => void;
}) {
  const {skillPrefs} = useApp((s) => [s.skillPrefs]);
  const isDark = useIsDark();
  const fmt = useMemo(() => new Intl.NumberFormat(lang), []);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<GroupFilter>("all");
  const [origin, setOrigin] = useState("all");
  const [onlyVisual, setOnlyVisual] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [previewSkill, setPreviewSkill] = useState<Skill | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const favSet = useMemo(() => new Set(skillPrefs.favorites), [skillPrefs.favorites]);

  const gallerySkills = useMemo(() => sortGallerySkills(skills.filter(isGallerySkill)), [skills]);

  const origins = useMemo(() => {
    const counts = new Map<string, {id: string; label: string; count: number; thumbs: number}>();
    for (const k of gallerySkills) {
      const id = originOf(k);
      const cur = counts.get(id);
      if (cur) {
        cur.count++;
        if (k.thumbnail) cur.thumbs++;
      } else {
        counts.set(id, {id, label: galleryOriginLabel(id, originName(k)), count: 1, thumbs: k.thumbnail ? 1 : 0});
      }
    }
    return [...counts.values()].sort((a, b) => (b.thumbs > 0 ? 1 : 0) - (a.thumbs > 0 ? 1 : 0) || b.count - a.count);
  }, [gallerySkills]);

  const counts = useMemo(() => {
    let systems = 0, styles = 0, templates = 0, favorites = 0, visuals = 0;
    for (const k of gallerySkills) {
      if (origin !== "all" && originOf(k) !== origin) continue;
      if (k.thumbnail) visuals++;
      if (k.group === "system" || k.group === "library") systems++;
      else if (k.group === "style") styles++;
      else if (k.group === "task") templates++;
      if (favSet.has(k.name)) favorites++;
    }
    return {all: systems + styles + templates, system: systems, style: styles, templates, favorites, visuals};
  }, [gallerySkills, origin, favSet]);

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return gallerySkills.filter((k) => {
      if (origin !== "all" && originOf(k) !== origin) return false;
      if (onlyVisual && !k.thumbnail) return false;
      if (group === "system" && k.group !== "system" && k.group !== "library") return false;
      if (group === "style" && k.group !== "style") return false;
      if (group === "templates" && k.group !== "task") return false;
      if (group === "favorites" && !favSet.has(k.name)) return false;
      if (!words.length) return true;
      const hay = `${k.name} ${k.title} ${k.summary || ""} ${k.description || ""} ${k.style || ""} ${k.preview?.font || ""} ${originName(k)} ${CATEGORIES[k.category || ""] || ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [gallerySkills, origin, onlyVisual, group, favSet, query]);

  useEffect(() => { setLimit(PAGE_SIZE); }, [query, group, origin, onlyVisual]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || limit >= filtered.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLimit((n) => Math.min(filtered.length, n + PAGE_SIZE));
        }
      },
      {rootMargin: "320px"},
    );
    io.observe(el);
    return () => io.disconnect();
  }, [limit, filtered.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || previewSkill) return;
      if (document.querySelector("dialog:modal")) return;
      e.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, previewSkill]);

  const selectedSkill = useMemo(() => gallerySkills.find((k) => k.name === selected), [gallerySkills, selected]);
  const visible = filtered.slice(0, limit);

  const pickAndClose = (name: string) => {
    onSelect(selected === name ? "" : name);
    onClose();
  };

  return (
    <section
      id="styleGallery"
      className="dashboard-style-gallery dashboard-style-pop"
      aria-labelledby="styleGalleryTitle"
    >
      <div className="style-gallery-toolbar">
        <div className="style-gallery-head">
          <div className="style-gallery-title-group">
            <button
              type="button"
              id="styleGalleryBack"
              className="btn line style-gallery-back"
              onClick={onClose}
            >
              <Icon n="back" />
              <span>{t("К проектам")}</span>
            </button>
            <h2 id="styleGalleryTitle" tabIndex={-1}>{t("Стили и дизайн-системы")}</h2>
            <span className="style-gallery-count">{fmt.format(filtered.length)}</span>
          </div>

          <div className="style-gallery-controls">
            {selectedSkill && (
              <div className="style-gallery-picked">
                <Swatches s={selectedSkill} />
                <span>{selectedSkill.title}</span>
                <button
                  type="button"
                  aria-label={t("Убрать стиль")}
                  title={t("Убрать стиль")}
                  onClick={() => onSelect("")}
                >
                  <Icon n="close" />
                </button>
              </div>
            )}
            <label className="style-gallery-search">
              <Icon n="search" />
              <input
                id="styleGallerySearch"
                type="search"
                value={query}
                placeholder={t("Поиск стилей, шрифтов и дизайн-систем…")}
                aria-label={t("Поиск стилей, шрифтов и дизайн-систем…")}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="style-search-clear"
                  aria-label={t("Очистить поиск")}
                  title={t("Очистить поиск")}
                  onClick={() => setQuery("")}
                >
                  <Icon n="close" />
                </button>
              )}
            </label>
          </div>
        </div>

        <div className="style-gallery-filters">
          <div className="style-gallery-tabs" role="group" aria-label={t("Раздел стилей")}>
            {([
              ["all", t("Все"), counts.all],
              ["system", t("Дизайн-системы"), counts.system],
              ["style", t("Стили"), counts.style],
              ...(counts.templates > 0 ? [["templates", t("Шаблоны"), counts.templates] as const] : []),
              ...(counts.favorites > 0 ? [["favorites", t("Избранное"), counts.favorites] as const] : []),
            ] as const).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                aria-pressed={group === id}
                onClick={() => setGroup(id)}
              >
                <span>{label}</span>
                <small>{fmt.format(count)}</small>
              </button>
            ))}
          </div>

          {counts.visuals > 0 && (
            <button
              type="button"
              className={`style-visual-toggle${onlyVisual ? " on" : ""}`}
              aria-pressed={onlyVisual}
              onClick={() => setOnlyVisual((v) => !v)}
            >
              <Icon n="image" />
              <span>{t("С превью")}</span>
              <small>{fmt.format(counts.visuals)}</small>
            </button>
          )}
        </div>

        {origins.length > 1 && (
          <div className="style-gallery-origins" role="group" aria-label={t("Источники навыков")}>
            <button
              type="button"
              className={`style-origin-pill${origin === "all" ? " on" : ""}`}
              aria-pressed={origin === "all"}
              onClick={() => setOrigin("all")}
            >
              <span>{t("Все источники")}</span>
            </button>
            {origins.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`style-origin-pill${origin === o.id ? " on" : ""}`}
                aria-pressed={origin === o.id}
                onClick={() => setOrigin(origin === o.id ? "all" : o.id)}
              >
                <span>{o.label}</span>
                <small>{fmt.format(o.count)}</small>
              </button>
            ))}
          </div>
        )}
      </div>

      {visible.length > 0 ? (
        <>
          <div className="style-gallery-grid">
            {visible.map((k) => (
              <StyleGalleryCard
                key={k.name}
                skill={k}
                selected={selected === k.name}
                favorite={favSet.has(k.name)}
                isDark={isDark}
                onPick={pickAndClose}
                onPreview={setPreviewSkill}
              />
            ))}
          </div>
          {limit < filtered.length && (
            <div className="style-gallery-more" ref={sentinelRef}>
              <button
                type="button"
                className="btn line"
                onClick={() => setLimit((n) => Math.min(filtered.length, n + PAGE_SIZE))}
              >
                {t("Показать ещё ({n})", {n: fmt.format(filtered.length - limit)})}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="dashboard-empty">
          <Icon n="palette" />
          <h3>{t("Ничего не нашлось")}</h3>
          <p>{t("Попробуйте другое слово или сбросьте фильтры.")}</p>
          {(query || group !== "all" || origin !== "all" || onlyVisual) && (
            <button
              type="button"
              className="btn line"
              style={{marginTop: 12}}
              onClick={() => { setQuery(""); setGroup("all"); setOrigin("all"); setOnlyVisual(false); }}
            >
              {t("Сбросить фильтры")}
            </button>
          )}
        </div>
      )}

      {previewSkill && (
        <StylePreviewDialog
          skill={previewSkill}
          selected={selected === previewSkill.name}
          favorite={favSet.has(previewSkill.name)}
          isDark={isDark}
          onSelect={() => pickAndClose(previewSkill.name)}
          onClose={() => setPreviewSkill(null)}
        />
      )}
    </section>
  );
}
