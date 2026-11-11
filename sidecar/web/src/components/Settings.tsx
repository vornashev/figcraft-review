// L: settings for all files: the agents, their access, the skills, the file's chats.
import {t} from "../i18n";
import {useState} from "react";
import {api} from "../api";
import {openLibrary, saveSettings} from "../actions";
import {familyOf, plural, shortPath} from "../lib/format";
import {get, set, useApp} from "../store";
import {Icon, Mark} from "./bits";
import {AccessRadios, Lbl} from "./Menus";

const INSTALL: Record<string, string> = {claude: "https://docs.anthropic.com/en/docs/claude-code", codex: "https://github.com/openai/codex",
  pi: "https://github.com/badlogic/pi-mono"};
// the languages by their own names; the chat, the plugin's panel and the agents' prompts follow the choice
const LANGUAGES: [string, string, string][] = [["system", t("Как в системе"), t("русский, если он первый в системе, иначе английский")],
  ["ru", "Русский", ""], ["en", "English", ""]];
const chats = (n: number) => plural(n, ["чат", "чата", "чатов"]);

export const BackTop = ({id = "back", title, sub, onBack, children}: {id?: string; title: string; sub: string; onBack: () => void; children?: React.ReactNode}) => (
  <header className="backtop"><button className="iconbtn" id={id} title={t("Назад")} aria-label={t("Назад")} onClick={onBack}><Icon n="back" /></button>
    <b>{title}</b><small>{sub}</small>{children}</header>
);

export function Settings({hidden}: {hidden?: boolean}) {
  const {S} = useApp(), here = S.chats.length, [asking, setAsking] = useState(false);
  const clear = async () => {  // W: asked in its own row, with the count
    setAsking(false);
    for (const c of [...get().S.chats]) await api("/api/delete", {chat: c.id});
    set({chat: null});
  };
  return (
    <div className="settings page" id="settings" hidden={hidden}>
      <BackTop title={t("Настройки")} sub={t("для всех файлов")} onBack={() => set({settingsOpen: false})} />
      <div className="body" style={{gap: 8, padding: "8px 12px 16px"}}>
        <Lbl>{t("Агенты")}</Lbl>
        <div className="card">
          {S.agents.map((a) => (
            <div className="crow" key={a.id}><span className="lead"><Mark id={a.id} /></span>
              <span className="txt"><span style={a.ok ? undefined : {color: "var(--dim)"}}>{a.name}</span>
                <small title={a.account || a.path || ""}>{a.account ? t("аккаунт {0}", {0: shortPath(a.account)}) : a.ok ? [((a.version || "").match(/[\d.]+/) || [""])[0], shortPath(a.path)].filter(Boolean).join(" · ") : t("не найден в PATH")}</small></span>
              {a.ok ? <span className="count">{plural(a.models.length, ["модель", "модели", "моделей"])}</span>
                : <a className="btn" href={INSTALL[familyOf(a.id)]} target="_blank">{t("Как установить")}</a>}
            </div>
          ))}
        </div>
        <Lbl>{t("Доступ агента")}</Lbl>
        <div className="card"><AccessRadios mode={S.settings.mode} /></div>
        <Lbl>{t("Язык")}</Lbl>
        <div className="card" id="language">{LANGUAGES.map(([k, n, d]) => {
          const on = (S.settings.language || "system") === k;
          return <button key={k} className={`rradio ${on ? "on" : ""}`} role="radio" aria-checked={on} data-lang={k} onClick={() => saveSettings({language: k})}>
            <span className="r" /><span>{n}</span><span className="desc">{d}</span></button>;
        })}</div>
        <Lbl>{t("Навыки")}</Lbl>
        <div className="card">
          <button className="crow" id="libraryBtn" onClick={openLibrary}><span className="lead"><Icon n="puzzle" /></span>
            <span className="txt"><span>{t("Все навыки")}</span><small>{t("библиотека · {length} · группы и режимы", {length: (S.skills || []).length})}</small></span><span className="lead">›</span></button>
        </div>
        <Lbl>{t("Чаты")}</Lbl>
        {asking ? (
          <div className="card confirm" id="clearConfirm">
            <b>{t("Удалить {1} файла {name}?", {1: chats(here), name: S.doc.name})}</b>
            <small>{t("Вместе с историей сообщений. Правки на холсте останутся.")}</small>
            <div className="row"><span className="grow" /><button className="btn" onClick={() => setAsking(false)}>{t("Отмена")}</button>
              <button className="btn danger solid" id="clearYes" onClick={clear}>{t("Удалить {1}", {1: chats(here)})}</button></div>
          </div>
        ) : (
          <div className="card">
            <div className="crow"><span className="txt"><span>{S.doc.name ? t("У этого файла {0}", {0: chats(here)}) : t("Файл не открыт")}</span><small>~/.local/state/figcraft-agent</small></span>
              <button className="btn danger" id="clear" disabled={!here} onClick={() => setAsking(true)}>{t("Очистить")}</button></div>
          </div>
        )}
        <div className="caption" style={{padding: "0 4px"}}>{t("Агенты работают через свои CLI и ваши подписки — ключи не нужны. Чат продолжает сессию агента.")}</div>
      </div>
    </div>
  );
}
