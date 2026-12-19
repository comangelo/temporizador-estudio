import { useEffect, useState } from "react";
import { Undo2 } from "lucide-react";
import { t } from "@/i18n";

/**
 * Pastilla «Deshacer» que aparece unos segundos después de pulsar «Siguiente».
 * Tiene otro estilo y otro sitio que el botón de avanzar, para no confundirse con él.
 * El aro se vacía mientras dura la oferta.
 */
// Se coloca justo encima de los botones grandes de abajo (Comentario / Siguiente), sin taparlos
const BUTTONS = ["presentation-add-comment", "presentation-smart-button", "bar-add-comment", "bar-next"]
  .map((id) => `[data-testid="${id}"]`).join(",");

export function UndoPill({ offer, onUndo, bottom }) {
  const [ms] = useState(() => Math.max(0, offer.until - Date.now()));
  const [pos, setPos] = useState(null);
  useEffect(() => {
    const place = () => {
      const tops = [...document.querySelectorAll(BUTTONS)]
        .map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top);
      if (!tops.length) { setPos(null); return; }
      const h = window.visualViewport?.height || window.innerHeight;
      setPos(Math.max(8, Math.round(h - Math.min(...tops) + 10)));
    };
    place();
    const id = setTimeout(place, 120);
    window.addEventListener("resize", place);
    return () => { clearTimeout(id); window.removeEventListener("resize", place); };
  }, []);
  return (
    <div className="undo-pill-wrap" style={{ bottom: pos != null ? `${pos}px` : bottom }}>
      <button type="button" className="undo-pill" onClick={onUndo} data-testid="undo-pill"
        aria-label={`${t("undoAction")} · ${t("undoTo", { label: offer.label })}`}>
        <span className="undo-pill-ring" aria-hidden="true">
          <svg viewBox="0 0 36 36" className="undo-pill-svg">
            <circle cx="18" cy="18" r="15.5" className="undo-pill-track" />
            <circle cx="18" cy="18" r="15.5" className="undo-pill-progress" style={{ animationDuration: `${ms}ms` }} />
          </svg>
          <Undo2 />
        </span>
        <span className="undo-pill-text">
          <b>{t("undoAction")}</b>
          <span>{t("undoTo", { label: offer.label })}</span>
        </span>
      </button>
    </div>
  );
}
