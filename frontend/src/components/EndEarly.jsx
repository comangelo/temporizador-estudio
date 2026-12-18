import { useState } from "react";
import { Megaphone, Check, X, RotateCcw, CalendarClock } from "lucide-react";
import { t } from "@/i18n";

/**
 * Hora de fin del estudio sin botón «Cambiar hora de fin».
 *
 * La hora de fin sale sola de la hora de inicio de la reunión (inicio + 40 min + estudio).
 * Aquí solo quedan:
 *  - «Terminar antes» (−2 min, −5 min u otra hora), para cuando el presidente pide acabar
 *    unos minutos antes por una carta o un anuncio;
 *  - si aún no hay hora de inicio de la reunión, un acceso para ponerla.
 *
 * autoEnd: la hora de fin sin cambios a mano. manualEndTime / onManualEndTimeChange: el ajuste a mano.
 */
const pad = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function TimeInput({ value, onChange, onSave, onCancel, testid }) {
  const [h, m] = value;
  const field = "w-11 h-10 text-center bg-zinc-800 border-2 border-yellow-500/60 rounded-lg text-yellow-300 text-xl font-black focus:outline-none focus:border-yellow-400";
  return (
    <div className="flex items-center justify-center gap-2 flex-wrap" data-testid={testid}>
      <div className="flex items-center gap-1">
        <input type="text" inputMode="numeric" value={h} autoFocus maxLength={2} placeholder="HH" className={field}
          onChange={(e) => onChange([e.target.value.replace(/\D/g, "").slice(0, 2), m])} data-testid={`${testid}-hours`} />
        <span className="text-yellow-400 text-xl font-black">:</span>
        <input type="text" inputMode="numeric" value={m} maxLength={2} placeholder="MM" className={field}
          onChange={(e) => onChange([h, e.target.value.replace(/\D/g, "").slice(0, 2)])} data-testid={`${testid}-minutes`} />
      </div>
      <button onClick={onSave} className="inline-flex items-center gap-1.5 rounded-xl px-3.5 h-9 bg-emerald-600 hover:bg-emerald-500 text-sm font-bold" data-testid={`${testid}-save`}>
        <Check className="w-4 h-4" /> {t("save")}
      </button>
      <button onClick={onCancel} className="inline-flex items-center justify-center rounded-xl w-9 h-9 bg-zinc-700 hover:bg-zinc-600" aria-label={t("cancel")}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function EndEarly({ autoEnd, manualEndTime, onManualEndTimeChange, meetingStart, onMeetingStartChange }) {
  // "" | "menu" | "custom" | "meeting"
  const [open, setOpen] = useState("");
  const [val, setVal] = useState(["", ""]);
  const chip = "inline-flex items-center gap-1.5 rounded-xl px-3.5 h-9 text-sm font-semibold";

  const parse = ([h, m]) => {
    const hh = parseInt(h, 10), mm = parseInt(m, 10);
    return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59 ? [hh, mm] : null;
  };
  const earlier = (min) => { onManualEndTimeChange(new Date(autoEnd.getTime() - min * 60000)); setOpen(""); };

  // Ya se ha adelantado el fin: se dice cuánto y se puede deshacer
  if (manualEndTime) {
    const diff = Math.round((autoEnd.getTime() - manualEndTime.getTime()) / 60000);
    return (
      <div className="flex flex-wrap items-center justify-center gap-2" data-testid="end-early">
        <span className="text-sm font-semibold text-cyan-300" data-testid="end-early-state">
          {diff > 0 ? t("endsEarlyBy", { n: diff }) : t("manualEnd")} · {hhmm(manualEndTime)}
        </span>
        <button onClick={() => onManualEndTimeChange(null)} className={`${chip} bg-zinc-800 hover:bg-zinc-700 text-cyan-300`} data-testid="end-early-undo">
          <RotateCcw className="w-4 h-4" /> {t("autoTime")}
        </button>
      </div>
    );
  }

  if (open === "custom") {
    return <TimeInput testid="end-early-custom" value={val} onChange={setVal} onCancel={() => setOpen("")}
      onSave={() => { const p = parse(val); if (!p) return; const d = new Date(); d.setHours(p[0], p[1], 0, 0); onManualEndTimeChange(d); setOpen(""); }} />;
  }
  if (open === "meeting") {
    return (
      <div className="space-y-1.5">
        <p className="text-xs text-zinc-400 text-center">{t("meetingStart")}</p>
        <TimeInput testid="meeting-start-quick" value={val} onChange={setVal} onCancel={() => setOpen("")}
          onSave={() => { const p = parse(val); if (!p) return; onMeetingStartChange(`${pad(p[0])}:${pad(p[1])}`); setOpen(""); }} />
      </div>
    );
  }
  if (open === "menu") {
    return (
      <div className="space-y-1.5" data-testid="end-early-menu">
      <p className="text-xs text-zinc-400 text-center">{t("endEarlyAsk")}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button onClick={() => earlier(2)} className={`${chip} bg-zinc-800 hover:bg-zinc-700`} data-testid="end-early-2">{t("minEarlier", { n: 2 })}</button>
        <button onClick={() => earlier(5)} className={`${chip} bg-zinc-800 hover:bg-zinc-700`} data-testid="end-early-5">{t("minEarlier", { n: 5 })}</button>
        <button onClick={() => { setVal([pad(autoEnd.getHours()), pad(autoEnd.getMinutes())]); setOpen("custom"); }} className={`${chip} bg-zinc-800 hover:bg-zinc-700`} data-testid="end-early-other">{t("otherTime")}</button>
        <button onClick={() => setOpen("")} className="inline-flex items-center justify-center rounded-xl w-9 h-9 bg-zinc-700 hover:bg-zinc-600" aria-label={t("cancel")}>
          <X className="w-4 h-4" />
        </button>
      </div>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" data-testid="end-early">
      {!meetingStart && onMeetingStartChange && (
        <button onClick={() => { setVal(["", ""]); setOpen("meeting"); }} className={`${chip} bg-cyan-700 hover:bg-cyan-600 text-white font-bold`} data-testid="meeting-start-quick-btn">
          <CalendarClock className="w-4 h-4" /> {t("setMeetingStart")}
        </button>
      )}
      <button onClick={() => setOpen("menu")} className={`${chip} bg-zinc-800 hover:bg-zinc-700 text-zinc-200`} data-testid="end-early-btn">
        <Megaphone className="w-4 h-4 text-yellow-400" /> {t("endEarly")}
      </button>
    </div>
  );
}
