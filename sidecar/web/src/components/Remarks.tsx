import {selectedLayers} from "../store";
// Remarks: filters, groups by what they wait for, the selected one opened.
import {t} from "../i18n";
import {useState} from "react";
import {projectBase} from "../api";
import type {Comment, Remark} from "../api";
import {act, actComment, askRemark, continueReview, fixComment, fixRemark, openViewer, remarkOrder, reviewState, startReview} from "../actions";
import {short} from "../lib/format";
import {set, useApp, type State} from "../store";
import {GlideMenu, TaskCheck} from "./primitives";

export function RemarkTabs() {
  const s = useApp(s => [s.R, s.S.doc.name]);
  if (!s.S.doc.name) return <div className="rtabs" id="rtabs" />;
  const {by} = remarkOrder(s);
  const n = (st: string) => by([st]).length;
  const tabs: [string, string, number][] = [["all", t("Все"), n("open") + n("question") + n("review") + n("proposal")],
    ...(n("proposal") || s.R.filter === "proposal" ? [["proposal", t("Предложения"), n("proposal")] as [string, string, number]] : []),
    ["open", t("Открыто"), n("open")], ["question", t("Вопросы"), n("question")], ["review", t("Проверь"), n("review")]];
  return (
    <div className="rtabs" id="rtabs">
      {tabs.map(([k, l, c]) => <button key={k} className={`rtab ${s.R.filter === k ? "on" : ""}`} data-filter={k} aria-pressed={s.R.filter === k} onClick={() => set({R: {...s.R, filter: k, active: 0}})}>
        {k !== "all" && <span aria-hidden="true" className={`rtab-dot ${k}`} />}{l}<span>{c}</span>
      </button>)}
    </div>
  );
}

export function Remarks() {
  const s = useApp(s => [s.R, s.S.doc.name, s.canvasOpen ? s.canvasLayers : s.S.selection]);
  if (!s.S.doc.name) return <div className="remarks" id="remarks"><div className="rempty">{t("FigCraft не открыт")}</div></div>;
  const {groups, order, closed} = remarkOrder(s);
  const comments = s.R.filter === "all" ? [...s.R.comments].sort((a, b) => Number(b.answered) - Number(a.answered)) : [];
  const active = order[Math.min(s.R.active, Math.max(order.length - 1, 0))];
  const sel = selectedLayers(s).filter((n) => !n.more);
  const pick = (r: Remark) => {
    const i = order.indexOf(r);
    if (i >= 0 && i !== s.R.active) set({R: {...s.R, active: i}});
    act(r.num, "go");
  };
  return (
    <div className="remarks" id="remarks">
      {s.R.error && <div className="error" style={{padding: 8}}>{s.R.error}</div>}
      <div className="addbox">
        {sel.length > 0 && <Field id="newRemark" placeholder={t("Замечание к «{0}»{1} — Enter", {0: short(sel[0].name, 24), 1: sel.length > 1 ? ` +${sel.length - 1}` : ""})} onEnter={(t) => act(0, "add", t)} />}
        <button className="btn" data-review title={t("Агент посмотрит макеты и оставит предложения; ничего не меняет, пока не согласуешь")} onClick={startReview}>
          {sel.length ? t("Ревью выделенного") : t("Дизайн-ревью")}</button>
      </div>
      <ReviewBar />
      {groups.map(([k, l, list]) => [
        <div key={"g" + k} className={`rgroup ${k}`}><span>{l}</span><span>{list.length}</span></div>,
        ...list.map((r) => r === active || r.status === "question" || r.status === "proposal" ? <Card key={r.num} r={r} s={s} onPick={() => pick(r)} /> : <Row key={r.num} r={r} onPick={() => pick(r)} />),
      ])}
      {comments.length > 0 && [
        <div key="gc" className="rgroup comments"><span>{t("Комментарии FigCraft")}</span><span>{comments.length}</span></div>,
        ...comments.map((c) => <CommentCard key={"c" + c.id} c={c} />),
      ]}
      {!order.length && !comments.length && <div className="rempty">{s.R.list.length ? t("Здесь пусто") : t("Замечаний нет. Выдели слой в FigCraft, чтобы добавить замечание")}</div>}
      {closed.length > 0 && (
        <details className="rclosed" id="closed" open={!!s.R.showClosed} onToggle={(e) => { const open = (e.target as HTMLDetailsElement).open; if (open !== !!s.R.showClosed) set({R: {...s.R, showClosed: open}}); }}>
          <summary className="rgroup closed"><span>{t("Закрыто")}</span><span>{closed.length}</span></summary>
          {closed.map((r) => <Row key={r.num} r={r} onPick={() => act(r.num, "go")} />)}
        </details>
      )}
    </div>
  );
}

const meta = (r: Remark) => [r.page, r.name].filter(Boolean).join(" / ");
const said = (r: Remark) => r.replies.length ? r.replies[r.replies.length - 1] : null;

const Row = ({r, extra, onPick}: {r: Remark; extra?: string; onPick: () => void}) => (
  <button className={`rrow${r.status === "done" ? " is-done" : ""}`} data-n={r.num} data-pick title={r.text} onClick={onPick}>
    <TaskCheck status={r.status} /><span className="rtext"><span>{r.text}</span><small>{extra || meta(r)}</small></span><span className="rid">#{r.num}</span>
  </button>
);

// a text field that sends on Enter and forgets on Esc; it keeps what is typed while the list refreshes
function Field({onEnter, onEscape, ...props}: {onEnter: (t: string) => void; onEscape?: () => void} & React.InputHTMLAttributes<HTMLInputElement>) {
  const [v, setV] = useState("");
  return <input autoComplete="off" {...props} value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => {
    if (e.key === "Escape") { setV(""); e.currentTarget.blur(); onEscape?.(); e.stopPropagation(); }
    if (e.key !== "Enter" || !v.trim()) return;
    e.stopPropagation();  // or the page's Enter would act on the card once the field is blurred
    const t = v.trim(); setV(""); e.currentTarget.blur(); onEnter(t);
  }} />;
}

// A FigCraft comment thread: the agent fixes it and replies in the thread; the designer resolves it or answers.
function CommentCard({c}: {c: Comment}) {
  const [replying, setReplying] = useState(false);
  const where = [c.author, [c.page, c.frame].filter(Boolean).join(" / "), c.replies ? t("{replies} отв.", {replies: c.replies}) : ""].filter(Boolean).join(" · ");
  return (
    <div className="rcard comment" data-comment={c.id}>
      <button className="rrow" data-pick title={c.text} onClick={() => actComment(c.id, "go")}>
        <TaskCheck status={c.answered ? "review" : "open"} />
        <span className="rtext"><span>{c.text}</span><small>{where}</small></span>
        {c.mentions.length > 0 && <span className="rid">@{c.mentions.join(" @")}</span>}
      </button>
      {c.last && <div className="says">{c.last[0]}: {c.last[1]}</div>}
      {replying && <Field data-reply="" placeholder={t("Ответ в треде — Enter")} autoFocus onEscape={() => setReplying(false)}
        onEnter={(t) => { setReplying(false); actComment(c.id, "reply", t); }} />}
      <div className="ractions">
        <button className="btn" data-go onClick={() => actComment(c.id, "go")}>{t("Показать")}</button>
        <button className="btn grow" data-reply-open style={{justifyContent: "flex-start"}} onClick={() => setReplying(true)}>{t("Ответить")}</button>
        {c.answered
          ? <><button className="btn" data-fix onClick={() => fixComment(c)}>{t("Ещё раз")}</button>
            <button className="btn primary" data-resolve onClick={() => actComment(c.id, "resolve")}>{t("Решить")}</button></>
          : <><button className="btn" data-resolve onClick={() => actComment(c.id, "resolve")}>{t("Решить")}</button>
            <button className="btn primary" data-fix onClick={() => fixComment(c)}>{t("Исправить")}</button></>}
      </div>
    </div>
  );
}

// The last design review in this chat: what the designer did with its suggestions, and «Продолжить» for the approved.
export function ReviewBar({nums}: {nums?: number[]}) {
  const s = useApp(s => [s.R, nums ? null : s.chat?.messages]);
  const list = nums || [...(s.chat?.messages || [])].reverse().find((m) => m.proposed?.length)?.proposed;
  if (!list?.length) return null;
  const st = reviewState(list, s);
  if (!st.all) return null;
  return (
    <div className="changes reviewbar" data-review-bar>
      <i>✦</i>
      <span className="grow">{t("Предложено {all} · согласовано {agreed} · отклонено {declined} · ждут {pending}",
        {all: st.all, agreed: st.agreed, declined: st.declined, pending: st.pending})}</span>
      <button className="btn primary" data-continue disabled={!st.todo.length}
        title={st.todo.length ? st.todo.map((r) => `#${r.num} ${r.text}`).join("\n") : t("Согласуй предложения во вкладке «Замечания»")}
        onClick={() => continueReview(list)}>{st.todo.length ? t("Продолжить · {n}", {n: st.todo.length}) : t("Продолжить")}</button>
    </div>
  );
}

// The agent's suggestion: yes (to do), no, or one's own answer (yes, with it).
function Proposal({r, onPick}: {r: Remark; onPick: () => void}) {
  const why = r.replies[0], shot = `/api/shot?num=${r.num}&kind=before&key=`;
  return (
    <div className="rcard proposal" data-n={r.num}>
      <div className="pbody">
        <Row r={r} onPick={onPick} />
        {r.before && <button className="pthumb" title={t("Сейчас — открыть")} onClick={() => openViewer([{kind: "image", path: shot, label: `#${r.num} ${r.text}`}], 0)}>
          <img src={projectBase + shot} alt={t("сейчас")} /></button>}
      </div>
      {why?.[1] && <div className="says">{why[0]}: {why[1]}</div>}
      <Field data-answer="" placeholder={t("Свой ответ — Enter согласует с ним")} onEnter={(text) => act(r.num, "approve", text)} />
      <div className="ractions"><button className="btn" data-go onClick={() => act(r.num, "go")}>{t("Показать")}</button><span className="grow" />
        <button className="btn" data-decline onClick={() => act(r.num, "decline")}>{t("Нет N")}</button>
        <button className="btn primary" data-approve onClick={() => act(r.num, "approve")}>{t("Да Y")}</button></div>
    </div>
  );
}

function Card({r, s, onPick}: {r: Remark; s: State; onPick: () => void}) {
  const [answer, setAnswer] = useState("");
  if (r.status === "proposal") return <Proposal r={r} onPick={onPick} />;
  if (r.status === "question") {
    const go = () => { if (answer.trim()) { const t = answer.trim(); setAnswer(""); act(r.num, "answer", t); } };  // an option answers by itself
    return (
      <div className="rcard question" data-n={r.num}>
        <div className="qhead"><span>{r.question || said(r)?.[1] || r.text}</span><span className="rid">#{r.num}</span></div>
        <GlideMenu className="qopts" rowSelector=".choice">
          {r.options.map((o, k) => <button key={k} className="choice" data-opt={o} onClick={() => act(r.num, "answer", o)}><span>{k + 1}</span><span><b>{o}</b></span></button>)}
        </GlideMenu>
        <div className="qcustom">
          <input autoComplete="off" data-answer placeholder={t("Свой ответ…")} value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => {
            if (e.key === "Escape") { setAnswer(""); e.currentTarget.blur(); e.stopPropagation(); }
            if (e.key !== "Enter" || !answer.trim()) return;
            e.stopPropagation(); e.currentTarget.blur(); go();
          }} />
        </div>
        <div className="ractions"><small className="grow">{meta(r)}</small><button className="btn primary" data-answer-go disabled={!answer.trim()} onClick={go}>{t("Ответить ↵")}</button></div>
      </div>
    );
  }
  if (r.status === "review") {
    const img = (kind: string, key = "") => <img src={`${projectBase}/api/shot?num=${r.num}&kind=${kind}&key=${key}`} alt="" />;
    const reopen = s.R.reopen === r.num, close = () => set({R: {...s.R, reopen: undefined}});
    return (
      <div className="rcard" data-n={r.num}>
        <Row r={r} extra={said(r)?.[1] || meta(r)} onPick={onPick} />
        <div className="shots">
          <figure>{r.before ? img("before") : <div className="none">{t("нет снимка")}</div>}<figcaption>{t("было")}</figcaption></figure>
          <figure>{r.after ? img("after", r.after) : <div className="none">{t("снимаю…")}</div>}<figcaption>{t("стало")}</figcaption></figure>
        </div>
        {reopen && <Field data-reopen="" placeholder={t("Что не так — Enter вернёт агенту")} autoFocus onEscape={close} onEnter={(t) => { close(); act(r.num, "reopen", t); }} />}
        <div className="ractions"><button className="btn" data-go onClick={() => act(r.num, "go")}>{t("Показать")}</button><span className="grow" />
          <button className="btn" data-back onClick={() => set({R: {...s.R, reopen: r.num}})}>{t("Вернуть")}</button>
          <button className="btn primary" data-accept onClick={() => act(r.num, "accept")}>{t("Принять A")}</button></div>
      </div>
    );
  }
  const txt = said(r);
  return (
    <div className="rcard" data-n={r.num}>
      <Row r={r} onPick={onPick} />
      {txt?.[1] && <div className="says">{txt[0]}: {txt[1]}</div>}
      <div className="ractions"><button className="btn" data-reject onClick={() => act(r.num, "reject")}>{t("Отклонить")}</button>
        <button className="btn grow" data-ask style={{justifyContent: "flex-start"}} onClick={() => askRemark(r.num)}>{t("Спросить")}</button>
        <button className="btn primary" data-fix onClick={() => fixRemark(r.num)}>{t("Исправить ↵")}</button></div>
    </div>
  );
}
