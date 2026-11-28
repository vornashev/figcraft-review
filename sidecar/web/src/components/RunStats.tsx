import type {Message} from "../api";
import {t} from "../i18n";
import {duration, plural, tokens} from "../lib/format";
import {get, set} from "../store";

// What the turn took, folded under one line; open or closed, every answer follows the last choice.
export function RunStats({msg, open}: {msg: Message; open: boolean}) {
  const u = msg.usage || {};
  const cacheRead = u.cacheRead || 0;
  const newInput = (u.input || 0) + (u.cacheWrite || 0);
  const totalInput = cacheRead + newInput;
  const output = u.output || 0;
  const totalTokens = totalInput + output;
  const turns = u.turns || u.requests?.length || 0;

  const cost = msg.cost == null ? "" : msg.cost > 0 && msg.cost < 0.01 ? "<$0.01" : `$${msg.cost.toFixed(2)}`;
  const lead = [msg.took ? t("Работал {0}", {0: duration(msg.took)}) : t("Готово"), cost].filter(Boolean).join(" · ");

  const hasTokens = totalTokens > 0;
  const hasContext = !!u.context;
  const hasTiming = turns > 0 || msg.phases?.prep != null || msg.phases?.first != null;

  const pct = (v: number) => (totalTokens > 0 ? Math.round((v / totalTokens) * 100) : 0);
  const ctxPct = u.context && u.window ? Math.min(100, (u.context / u.window) * 100) : 0;

  return (
    <details
      className="stats"
      open={open}
      onToggle={(e) => {
        const now = (e.target as HTMLDetailsElement).open;
        if (now === get().statsOpen) return;
        set({statsOpen: now});
        try { localStorage.setItem("statsOpen", now ? "1" : "0"); } catch { /* no storage */ }
      }}
    >
      <summary>
        <span className="stats-lead">{lead}</span>
        <span className="grow" />
        <span className="stats-tail-closed">
          {u.context ? <span className="stats-ctx">{tokens(u.context)}</span> : null}
          {totalTokens > 0 && (
            <span className="stats-tot">
              {u.context ? "· " : ""}
              {tokens(totalTokens)} {t("ток.")}
            </span>
          )}
        </span>
        <span className="stats-tail-open">
          {totalTokens > 0 && `${tokens(totalTokens)} ${t("токенов")}`}
          {totalTokens > 0 && turns > 0 && " · "}
          {turns > 0 && plural(turns, ["запрос", "запроса", "запросов"])}
        </span>
      </summary>

      {(hasTokens || hasContext || hasTiming) && (
        <div className="stats-card">
          {hasTokens && (
            <>
              <div className="stats-tbar">
                {cacheRead > 0 && <span style={{flex: cacheRead, background: "var(--accent)"}} />}
                {newInput > 0 && <span style={{flex: newInput, background: "var(--cyan)"}} />}
                {output > 0 && <span style={{flex: output, background: "var(--mauve)"}} />}
              </div>
              <div className="stats-rows">
                <div className="stats-row">
                  <span className="stats-dot" style={{background: "var(--accent)"}} />
                  <span className="stats-rk">{t("Чтение кэша")}</span>
                  <span className="stats-rpct">{pct(cacheRead)}%</span>
                  <span className="stats-tval">{tokens(cacheRead)}</span>
                </div>
                <div className="stats-row">
                  <span className="stats-dot" style={{background: "var(--cyan)"}} />
                  <span className="stats-rk">{t("Новые входящие")}</span>
                  <span className="stats-rpct">
                    {cacheRead > 0 ? t("из {0} · {1}%", {0: tokens(totalInput), 1: pct(newInput)}) : `${pct(newInput)}%`}
                  </span>
                  <span className="stats-tval">{tokens(newInput)}</span>
                </div>
                <div className="stats-row">
                  <span className="stats-dot" style={{background: "var(--mauve)"}} />
                  <span className="stats-rk">{t("Исходящие токены")}</span>
                  <span className="stats-rpct">{pct(output)}%</span>
                  <span className="stats-tval">{tokens(output)}</span>
                </div>
              </div>
            </>
          )}

          {hasTokens && hasContext && <div className="stats-div" />}

          {hasContext && (
            <div className="stats-ctxblock">
              <div className="stats-ctxhead">
                <span className="stats-rk">{t("Контекст")}</span>
                <span className="stats-cright">
                  <span className="stats-cval">{tokens(u.context!)}</span>
                  {u.window ? <span className="stats-cmax">/ {tokens(u.window)}</span> : null}
                </span>
              </div>
              {u.window ? (
                <div className="stats-ctrack">
                  <span style={{width: `${ctxPct.toFixed(1)}%`}} />
                </div>
              ) : null}
            </div>
          )}

          {(hasTokens || hasContext) && hasTiming && <div className="stats-div" />}

          {hasTiming && (
            <div className="stats-timing">
              <span className="stats-timitem">
                <span className="stats-timk">{t("Запросов")}</span>
                <span className="stats-timv">{turns || "—"}</span>
              </span>
              <span className="stats-timitem">
                <span className="stats-timk">{t("Подготовка")}</span>
                <span className="stats-timv">{msg.phases?.prep != null ? t("{prep} с", {prep: msg.phases.prep}) : "—"}</span>
              </span>
              <span className="stats-timitem">
                <span className="stats-timk">{t("До ответа")}</span>
                <span className="stats-timv">{msg.phases?.first != null ? t("{first} с", {first: msg.phases.first}) : "—"}</span>
              </span>
            </div>
          )}
        </div>
      )}
    </details>
  );
}
