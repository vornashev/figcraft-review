// The full skill library: the catalog, a skill's card, how skills work, adding one.
import {t} from "../i18n";
import {memo, useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {api, type Skill, type SkillReferences} from "../api";
import * as A from "../actions";
import {CATEGORIES, EXCLUSIVE, GROUPS, SKILL_MODES, group, originName, originOf, plural, sizeLabel} from "../lib/format";
import {pinned, set, skillOf, useApp, type Library as Lib, type State} from "../store";
import {Icon, Swatches} from "./bits";
import {AiStatusIcon, CodeFrame} from "./primitives";
import {Empty, Lbl} from "./Menus";
import {BackTop} from "./Settings";
import {shortcut} from "../lib/keyboard";
import {setSkillSources, skillCollection, toggleFavorite} from "../skillPrefs";
import {skillOrigins, sourceEnabled} from "../lib/skillSources";
import {SourceFilter} from "./SourceFilter";
import {ResourceFilter, ResourceTags} from "./ResourceFilter";
import {matchesResourceKind} from "../lib/designResources";
import {computeWindow} from "../lib/skillSearch";
import {inMessage} from "../composer";

const scrolls: Record<string, number> = {};  // where each screen was scrolled to
const VIRTUAL_THRESHOLD = 60;

export function Library({inDashboard = false}: {inDashboard?: boolean} = {}) {
  const s = useApp(s => [s.S.skills, s.skillPrefs, s.library, s.chat?.id, s.chat?.skills, s.draftSkills, s.S.skillDefaults, s.slashSources, s.draft, s.S.settings, s.S.downloads]), lib = s.library!, body = useRef<HTMLDivElement>(null);
  const card = lib.screen === "card", k = card ? skillOf(lib.name!, s) : undefined;
  const key = lib.screen + (card ? lib.name : "");
  useLayoutEffect(() => {
    const el = body.current!;
    el.scrollTop = scrolls[key] || 0;
    return () => { scrolls[key] = el.scrollTop; };
  }, [key]);
  const title = card ? k?.title || lib.name! : lib.screen === "help" ? t("Как устроены навыки") : lib.screen === "add" ? t("Добавить навык") : t("Навыки");
  const meta = card ? [group(k?.group)[0], k && originName(k), k?.category && CATEGORIES[k.category], k?.style].filter(Boolean).join(" · ") : t("для всех файлов · {length}", {length: (s.S.skills || []).length});
  const [content, footer] = lib.screen === "catalog"
    ? [<Catalog key="cat" s={s} lib={lib} scrollRef={body} />, <>
        <span className="grow" />
        <button className="btn" data-page="add" onClick={() => set({library: {...lib, screen: "add"}})}>{t("+ Добавить навык")}</button>
      </>]
    : card ? Card(s, lib, k, inDashboard) : lib.screen === "help" ? [<Help key="h" />, null] : [<Add key="a" />, null];
  return (
    <section className="skill-library page" id="skillLibrary" aria-label={t("Библиотека навыков")}>
      <BackTop id="libraryBack" title={title} sub={meta} onBack={A.libraryBack}>
        {lib.screen === "catalog" && <button className="btn" data-page="help" aria-label={t("Как устроены навыки")} onClick={() => set({library: {...lib, screen: "help"}})}>?</button>}
      </BackTop>
      <div className="body" ref={body}>{content}</div>
      {footer && <footer className="pfoot">{footer}</footer>}
    </section>
  );
}

// Y: «Сам ⌄» opens a small menu of the three modes, with what each one means
function ModeSelect({k}: {k: Skill}) {
  const [open, setOpen] = useState(false), ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", away);
    return () => document.removeEventListener("click", away);
  }, [open]);
  return (
    <span className="modewrap" ref={ref}>
      <button className={`modesel ${k.mode}`} data-mode={k.name} aria-label={t("Режим {title}", {title: k.title})} aria-expanded={open} disabled={k.source === "pen.dev"}
        onClick={() => setOpen(!open)}>{SKILL_MODES[k.mode] || k.mode}<Icon n="chevron" /></button>
      {open && <div className="menu modemenu" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } }}>
        <div className="mhead"><b>{k.title}</b></div>
        {Object.keys(MODE_TEXT).map((m) => (
          <button key={m} className={`item two ${k.mode === m ? "on" : ""}`} data-set-mode={m} onClick={() => { setOpen(false); if (m !== k.mode) A.changeSkillMode(k.name, m); }}>
            <span className="grow">{MODE_TEXT[m][0]}<br /><small>{MODE_TEXT[m][1]}</small></span>{k.mode === m && <span className="check">✓</span>}</button>
        ))}
      </div>}
    </span>
  );
}

const LibraryRow = memo(function LibraryRow({k, favorite, extraClass = ""}: {k: Skill; favorite: boolean; extraClass?: string}) {
  return (
    <div className={`crow skill-entry${extraClass}`}>
      <button data-skill={k.name} title={k.title} onClick={() => A.openSkill(k.name)}>
        {k.thumbnail && <img className="skill-thumb" src={k.thumbnail} alt="" width="64" height="44" loading="lazy" decoding="async" />}
        <span className="skill-copy"><span className="skill-heading"><span className="t">{k.title}</span>
          <span className={`origin-tag ${originOf(k)}`}>{originName(k)}</span><Swatches s={k} /></span>
          <span className="desc">{[CATEGORIES[k.category || ""], k.style, k.summary].filter(Boolean).join(" · ")}</span><ResourceTags skill={k} /></span>
      </button>
      <button className={`favorite-btn${favorite ? " selected" : ""}`} data-favorite={k.name} aria-pressed={favorite} aria-label={t("Избранное: {title}", {title: k.title})} title={t("Избранное")} onClick={() => toggleFavorite(k.name)}><Icon n={favorite ? "starred" : "star"} /></button>
      <ModeSelect k={k} />
    </div>
  );
});

type CatalogRow =
  | {kind: "head"; key: string; g?: string; label: string; note?: string; h: number}
  | {kind: "skill"; key: string; skill: Skill; first: boolean; last: boolean; h: number};

function Catalog({s, lib, scrollRef}: {s: State; lib: Lib; scrollRef: React.RefObject<HTMLDivElement | null>}) {  // N: search, groups, every skill with its mode
  const cat = s.S.skills || [];
  const sources = lib.sources ?? null;
  const favSet = useMemo(() => new Set(s.skillPrefs.favorites), [s.skillPrefs.favorites]);
  const filtered = useMemo(() => A.librarySkills(s), [cat, s.skillPrefs, lib.collection, lib.group, lib.sources, lib.category, lib.resourceKind, lib.q]);
  const origins = useMemo(() => skillOrigins(cat), [cat]);
  const sourceSkills = useMemo(() => cat.filter((k) => sourceEnabled(sources, originOf(k))), [cat, sources]);
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const k of sourceSkills) if (k.category) counts.set(k.category, (counts.get(k.category) || 0) + 1);
    return counts;
  }, [sourceSkills]);
  const categories = useMemo(() => [...categoryCounts.keys()], [categoryCounts]);
  const collectionSkills = useMemo(() => skillCollection(sourceSkills, lib.collection), [sourceSkills, lib.collection, s.skillPrefs]);
  const collectionCounts = useMemo(() => ({
    all: cat.length,
    recent: skillCollection(cat, "recent").length,
    favorites: skillCollection(cat, "favorites").length,
  }), [cat, s.skillPrefs]);
  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {all: 0};
    for (const k of collectionSkills) {
      if ((!lib.category || lib.category === "all" || k.category === lib.category) && matchesResourceKind(k, lib.category, lib.resourceKind)) {
        counts.all++;
        counts[k.group] = (counts[k.group] || 0) + 1;
      }
    }
    return counts;
  }, [collectionSkills, lib.category, lib.resourceKind]);
  const filters = useMemo(
    () => ([["all", [t("Все")]] as [string, string[]], ...Object.entries(GROUPS)]).filter(([g]) => g === "all" || (groupCounts[g] || 0) > 0),
    [groupCounts],
  );

  const grouped = useMemo(() => {
    if (lib.collection === "recent") return filtered.length ? [["recent", [t("Недавно использованные")], filtered] as const] : [];
    const by = new Map<string, Skill[]>();
    for (const k of filtered) {
      let arr = by.get(k.group);
      if (!arr) { arr = []; by.set(k.group, arr); }
      arr.push(k);
    }
    return Object.entries(GROUPS).flatMap(([g, gr]) => {
      const list = by.get(g);
      return list?.length ? [[g, gr, list] as const] : [];
    });
  }, [filtered, lib.collection]);

  const virtualize = filtered.length > VIRTUAL_THRESHOLD;
  const rows = useMemo<CatalogRow[]>(() => {
    if (!virtualize) return [];
    const out: CatalogRow[] = [];
    for (const [g, gr, list] of grouped) {
      out.push({kind: "head", key: "h-" + g, g: g === "recent" ? undefined : g, label: gr[0], note: gr[2], h: 30});
      for (let i = 0; i < list.length; i++) {
        const k = list[i];
        out.push({kind: "skill", key: k.name, skill: k, first: i === 0, last: i === list.length - 1, h: k.thumbnail ? 62 : 54});
      }
    }
    return out;
  }, [grouped, virtualize]);
  const heights = useMemo(() => rows.map((r) => r.h), [rows]);

  const listRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({top: 0, height: 700});
  useEffect(() => {
    if (!virtualize) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    let raf = 0;
    const sync = () => {
      raf = 0;
      const offset = listRef.current?.offsetTop ?? 0;
      const top = Math.max(0, scroller.scrollTop - offset);
      const height = scroller.clientHeight || 700;
      setViewport((prev) => (Math.abs(prev.top - top) < 24 && prev.height === height ? prev : {top, height}));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(sync); };
    sync();
    scroller.addEventListener("scroll", schedule, {passive: true});
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
    ro?.observe(scroller);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", schedule);
      ro?.disconnect();
    };
  }, [virtualize, scrollRef, rows.length]);

  const win = useMemo(
    () => (virtualize ? computeWindow(heights, viewport.top, viewport.height, 450) : null),
    [virtualize, heights, viewport.top, viewport.height],
  );

  return <>
    <div className="search"><Icon n="search" />
      <input id="skillSearch" type="search" autoComplete="off" spellCheck={false} placeholder={t("Найти навык…")} aria-label={t("Найти навык")} autoFocus defaultValue={lib.q} onInput={(e) => set({library: {...lib, q: e.currentTarget.value}})} /></div>
    <div className="tabs">{([["all", t("Все навыки")], ["recent", t("Недавние")], ["favorites", t("Избранное")]] as const).map(([id, name]) => <button key={id} className="tab" data-skill-collection={id} aria-pressed={(lib.collection || "all") === id}
      onClick={() => set({library: {...lib, collection: id}})}>{name}<small>{collectionCounts[id]}</small></button>)}</div>
    <div className="library-filters">
      <SourceFilter options={origins} value={sources} scope="library" onChange={(value) => {
        setSkillSources(value); set({library: {...lib, sources: value, category: "all", resourceKind: "all", group: "all"}});
      }} />
      {categories.length > 0 && <label>{t("Тип")}<select aria-label={t("Тип дизайна")} id="skillCategory" value={lib.category || "all"}
        onChange={(e) => set({library: {...lib, category: e.currentTarget.value, resourceKind: "all", group: "all"}})}>
        <option value="all">{t("Все типы · {length}", {length: sourceSkills.length})}</option>
        {categories.map((c) => <option key={c} value={c}>{CATEGORIES[c] || c} · {categoryCounts.get(c) || 0}</option>)}
      </select></label>}
    </div>
    {lib.category === "design-systems" && <ResourceFilter skills={collectionSkills} value={lib.resourceKind} onChange={(resourceKind) => set({library: {...lib, resourceKind, group: "all"}})} />}
    <div className="tabs" style={{padding: "4px 0"}}>{filters.map(([g, gr]) => (
      <button key={g} data-group={g} className="tab" aria-pressed={lib.group === g} onClick={() => set({library: {...lib, group: g}})}>
        {gr[0]}<small>{groupCounts[g] || 0}</small></button>
    ))}</div>
    {virtualize && win ? (
      <div className="virtual-catalog" ref={listRef}>
        {win.topPad > 0 && <div className="vspacer" aria-hidden="true" style={{height: win.topPad}} />}
        {rows.slice(win.start, win.end).map((row) => row.kind === "head"
          ? <Lbl key={row.key} g={row.g} note={row.note}>{row.label}</Lbl>
          : <LibraryRow key={row.key} k={row.skill} favorite={favSet.has(row.skill.name)}
              extraClass={` virtual-skill-row${row.first ? " first" : ""}${row.last ? " last" : ""}`} />)}
        {win.bottomPad > 0 && <div className="vspacer" aria-hidden="true" style={{height: win.bottomPad}} />}
      </div>
    ) : grouped.map(([g, gr, list]) => (
      <div key={g} style={{display: "contents"}}>
        <Lbl g={g === "recent" ? undefined : g} note={gr[2]}>{gr[0]}</Lbl>
        <div className="card">{list.map((k) => <LibraryRow key={k.name} k={k} favorite={favSet.has(k.name)} />)}</div>
      </div>
    ))}
    {!filtered.length && <Empty title={!lib.q && lib.collection === "favorites" ? t("В избранном пока пусто") : !lib.q && lib.collection === "recent" ? t("Недавних навыков пока нет") : cat.length ? t("Ничего не нашлось") : t("Навыков пока нет")}
      hint={lib.collection === "favorites" ? t("Добавьте нужные навыки звёздочкой в общем списке.") : lib.collection === "recent" ? t("Здесь появятся выбранные и закреплённые навыки.") : cat.length ? t("Попробуйте другое слово или измените фильтры.") : t("Добавьте навык в библиотеку.")}>
      <button className="btn" onClick={() => { setSkillSources(null); set({library: {...lib, collection: "all", q: "", group: "all", sources: null, category: "all", resourceKind: "all"}}); }}>{t("Все навыки")}</button></Empty>}
  </>;
}

function Preview({k}: {k: Skill}) {
  const colors = (k.preview?.colors || []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  if (!colors.length) return null;
  const [bg, , ink = "#EDE7DC", accent = ink] = colors;
  return (
    <div className="skill-preview" style={{background: bg, color: ink}}>
      <div className="sample"><b>Aa</b><span>{k.preview!.font || t("Палитра стиля")}</span><em style={{background: accent, color: bg}}>{t("Войти")}</em></div>
      <div className="skill-palette">{colors.map((c, i) => <div key={i} title={[t("фон"), t("поверхность"), t("текст"), t("акцент")][i] || c}><i style={{background: c}} /></div>)}</div>
    </div>
  );
}

function References({title, refs}: {title: string; refs: SkillReferences}) {
  const [index, setIndex] = useState(0), [failed, setFailed] = useState(false);
  const image = refs.images[index];
  const open = () => set({gallery: {pics: refs.images.map((i) => ({kind: "image", path: i.url, label: `${title} · ${i.label}`})), index}});
  return <section className="skill-references" aria-label={t("Референсы навыка")}>
    {refs.images.length > 0 && <>
      <div className="reference-head"><span className="caption grow">{t("Пример оформления")}</span>
        <div className="tabs" aria-label={t("Вид превью")}>{refs.images.map((i, n) => <button key={i.file} className="tab" aria-pressed={index === n} data-preview={n}
          onClick={() => { setIndex(n); setFailed(false); }}>{i.label}</button>)}</div>
      </div>
      {image && (failed ? <div className="reference-error"><span>{t("Не удалось загрузить превью")}</span><button className="btn line" onClick={() => setFailed(false)}>{t("Повторить")}</button></div>
        : <button className="reference-shot" data-reference-image aria-label={t("Увеличить {title} · {label}", {title, label: image.label})} onClick={open}>
          <img key={image.url} src={image.url} alt={`${title} — ${image.label}`} onError={() => setFailed(true)} />
          <span className="enlarge">{t("Увеличить ↗")}</span>
        </button>)}
    </>}
    {refs.links.length > 0 && <div className="reference-links">{refs.links.map((l) => <a key={l.url} className="btn line" href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}</div>}
  </section>;
}

const MODE_TEXT: Record<string, [string, string]> = {manual: [t("Вручную"), t("через / или закрепить в чате")], auto: [t("Сам"), t("агент берёт по описанию")],
  always: [t("Всегда"), t("с каждым сообщением")]};
function Card(s: State, lib: Lib, k?: Skill, inDashboard = false): [React.ReactNode, React.ReactNode] {  // O: its look, what it does, how it applies, its files
  if (!k) return [<p key="none">{t("Навык больше не доступен в этом файле.")}</p>, null];
  const d = lib.detail, ro = k.source === "pen.dev";
  return [<>
    <ResourceTags skill={k} />
    {d?.references && (d.references.images.length > 0 || d.references.links.length > 0) && <References key={k.name} title={k.title} refs={d.references} />}
    <Preview k={k} />
    <p className="desc-text">{k.description || k.summary}</p>
    <Lbl>{t("Как применять")}</Lbl>
    <div className="card">
      {Object.keys(MODE_TEXT).map((m) => (
        <button key={m} className={`rradio ${k.mode === m ? "on" : ""}`} role="radio" aria-checked={k.mode === m} data-card-mode={m} disabled={ro} onClick={() => A.changeSkillMode(k.name, m)}>
          <span className="r" /><span>{MODE_TEXT[m][0]}</span><span className="desc">{MODE_TEXT[m][1]}{m === "manual" && EXCLUSIVE.has(k.group) ? t(" · один в группе") : ""}</span></button>
      ))}
    </div>
    {ro && <small>{t("Источник pen.dev — только чтение")}</small>}
    {lib.error ? <><p className="error">{lib.error}</p><button className="btn line" data-retry onClick={() => A.openSkill(k.name)}>{t("Повторить загрузку")}</button></>
      : !d ? <div className="typing" role="status"><AiStatusIcon state="researching" size={15} /><span className="shimmer">{t("Загрузка файлов навыка…")}</span></div>
      : <>
        <Lbl note={`${plural(d.files.length, ["файл", "файла", "файлов"])}${d.truncated ? "+" : ""} · ${sizeLabel(d.files.reduce((n, f) => n + f.size, 0))}`}>{t("Внутри")}</Lbl>
        <div className="card files">{d.files.map((f) => <div className="f skill-file" key={f.name}><code>{f.name}</code><span>{sizeLabel(f.size)}</span></div>)}</div>
        <details><summary className="caption">{t("Инструкция SKILL.md")}</summary><CodeFrame filename="SKILL.md" code={d.body} /></details>
        <small title={d.dir}>{d.dir}</small>
      </>}
  </>, <>
    {!inDashboard && (
      <div className="skill-apply">
        <button className="btn primary" data-add-message disabled={k.mode === "always" || inMessage().includes(k.name)} onClick={() => A.addSkillToMessage(k)}>
          {inMessage().includes(k.name) ? t("Уже в сообщении") : t("В сообщение")}</button>
        <button className="btn" data-pin disabled={k.mode === "always"} onClick={() => A.togglePin(k).catch((err) => A.toast(err.message))}>
          {k.mode === "always" ? t("Включён всегда") : pinned(s).includes(k.name) ? t("Убрать из чата") : t("Закрепить в чате")}</button>
      </div>
    )}
    <button className={`btn${s.skillPrefs.favorites.includes(k.name) ? " favorite-active" : ""}`} data-favorite={k.name} aria-pressed={s.skillPrefs.favorites.includes(k.name)} onClick={() => toggleFavorite(k.name)}><Icon n={s.skillPrefs.favorites.includes(k.name) ? "starred" : "star"} />{t("Избранное")}</button>
    <span className="grow" />
    <button className="btn" data-folder onClick={() => api("/api/skill-folder", {name: k.name}).catch((err) => A.toast(err.message))}>{t("Папка")}</button>
  </>];
}

// Z: how skills work, in the panel's words
const Help = () => <>
  <section><h2>{t("Четыре уровня")}</h2><p>{t("Всегда — с каждым сообщением. В чате — закреплён над полем ввода. В сообщении — чип через / на один ход; {1} в меню закрепляет его в чате, Tab переключает типы навыков. Сам — агент берёт навык по описанию, если в чате это разрешено. Ответ называет навыки, которые взял.", {1: shortcut("Enter")})}</p></section>
  <section><h2>{t("Группы")}</h2><p>{t("Основа, Стиль, Дизайн-система, Библиотека компонентов, Платформа, Качество, Задачи и Другие. Дизайн-система — одна на чат: вторая заменяет первую. Стили и библиотеки компонентов можно сочетать. Дизайн-система в сообщении заменяет закреплённую на один ход.")}</p></section>
  <section><h2>{t("Дизайн-системы")}</h2><p>{t("Скиллы с локальными токенами, правилами компонентов и превью. «В сообщение» добавляет скилл на один ход, «Закрепить в чате» — для следующих сообщений. Агент читает инструкцию и локальные спецификации, создаёт переменные, стили и редактируемые компоненты выбранной системы. Внутри типа доступны фильтры: дизайн-системы, UI-киты, компоненты и блоки.")}</p></section>
  <section><h2>{t("Источники")}</h2><p>{t("В каталоге можно выбрать OpenDesign, Hallmark или другие источники, затем тип дизайна. Поиск и фильтры сохраняются при переходе между карточками. Миниатюра открывает карточку с полным референсом.")}</p><p>{t("Проект — .figcraft/skills, мои — ~/.config/figcraft-agent/skills, встроенные, pen.dev (только чтение). При одинаковом имени побеждает первый.")}</p></section>
  <section><h2>{t("Агентам")}</h2><p>{t("Текст SKILL.md агент получает один раз на сессию, потом напоминание. Для режима «Сам» — описания и пути к файлам.")}</p></section>
  <section><h2>{t("Новый навык — папка с SKILL.md")}</h2>
  <CodeFrame filename="SKILL.md" code={t("---\nname: style-graphite\ndescription: Тихий рабочий инструмент\nmetadata:\n  group: style\n  title: Graphite\n  summary: Серые поверхности, один акцент\n  preview: \"#1C1D21 #2A2B31 #E4E6EE #8AA4FF · Inter\"\n  mode: manual\n---")} />
  <p className="caption">{t("Без metadata навык попадёт в «Другие» с режимом «Сам». Новые папки появляются без перезапуска.")}</p></section>
</>;

// AA: one field, its error under it, and the way without the form
function Add() {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  return <>
    <p>{t("Папка со SKILL.md на этом компьютере. Её скопируют в мои навыки; папки с тем же именем останутся.")}</p>
    <form id="skillImport" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      try { await A.importSkill((e.currentTarget.elements.namedItem("folder") as HTMLInputElement).value); } catch (err) { setError((err as Error).message); setBusy(false); }
    }}>
      <label htmlFor="skillFolder">{t("Путь к папке")}</label>
      <input id="skillFolder" className={error ? "bad" : ""} placeholder="~/Projects/my-skill" name="folder" required onInput={() => error && setError("")} />
      <p className="error" id="importError" role="alert">{error}</p>
      <div className="row"><span className="grow" /><button type="button" className="btn" onClick={A.libraryBack}>{t("Отмена")}</button>
        <button className="btn primary" disabled={busy}>{t("Добавить")}</button></div>
    </form>
    <section><h2>{t("Или положите папку сами")}</h2><p>{t("В ~/.config/figcraft-agent/skills или в .figcraft/skills проекта — навык появится в библиотеке сразу.")}</p></section>
  </>;
}
