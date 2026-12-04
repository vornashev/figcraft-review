import {useState} from "react";
import {api, type ServerState} from "../api";
import {t} from "../i18n";

export function ReleaseUpdate({update}: {update: NonNullable<ServerState["update"]>}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const install = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await api<{restarting?: string}>("/api/update", {});
      if (result.restarting) {
        for (let attempt = 0; attempt < 30; attempt++) {
          await new Promise(resolve => setTimeout(resolve, 500));
          const info = await fetch("/api/server").then(r => r.json()).catch(() => null);
          if (info?.version === result.restarting) {
            location.reload();
            return;
          }
        }
        setError(t("Не удалось подтвердить перезапуск. Откройте FigCraft Review снова."));
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return <div className="banner info" data-update={update.version}><i /><div>
    <b>{t("Доступна версия {version}", {version: update.version})}</b>
    <span>{update.auto ? t("Скачается и установится, приложение перезапустится.") : t("Скачайте её на странице релиза.")}</span>
    <div className="row"><button type="button" className="btn" data-update-install disabled={busy} onClick={install}>
      {busy ? t("Обновляю…") : update.auto ? t("Обновить") : t("Открыть релиз")}</button></div>
    {error && <span role="alert">{error}</span>}
  </div></div>;
}
