import { useState } from "react";
import { Megaphone, Check, X, RotateCcw, CalendarClock, Briefcase } from "lucide-react";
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

const TONES = {
  dark: {
    field: "bg-zinc-800 border-yellow-500/60 text-yellow-300 focus:border-yellow-400", colon: "text-yellow-400",
    chip: "bg-zinc-800 hover:bg-zinc-700 text-zinc-200", chipOn: "bg-indigo-600 hover:bg-indigo-500 text-white", close: "bg-zinc-700 hover:bg-zinc-600", save: "bg-emerald-600 hover:bg-emerald-500 text-white",
    hint: "text-zinc-400", state: "text-cyan-300", undo: "bg-zinc-800 hover:bg-zinc-700 text-cyan-300", meeting: "bg-cyan-700 hover:bg-cyan-600 text-white", icon: "text-yellow-400",
  },
  glass: {
    field: "bg-white/15 border-white/60 text-white placeholder:text-white/60 focus:border-white", colon: "text-white",
    chip: "bg-white/20 hover:bg-white/30 text-white", chipOn: "bg-white hover:bg-white/90 text-zinc-900", close: "bg-white/15 hover:bg-white/25 text-white", save: "bg-white hover:bg-white/90 text-zinc-900",
    hint: "text-white/85", state: "text-white", undo: "bg-white/20 hover:bg-white/30 text-white", meeting: "bg-white hover:bg-white/90 text-zinc-900", icon: "text-white",
  },
};

function TimeInput({ value, onChange, onSave, onCancel, testid, tone }) {
  const [h, m] = value;
  const field = `w-11 h-10 text-center border-2 rounded-lg text-xl font-black focus:outline-none ${tone.field}`;
  return (
    <div className="flex items-center justify-center gap-2 flex-wrap" data-testid={testid}>
      <div className="flex items-center gap-1">
        <input type="text" inputMode="numeric" value={h} autoFocus maxLength={2} placeholder="HH" className={field}
          onChange={(e) => onChange([e.target.value.replace(/\D/g, "").slice(0, 2), m])} data-testid={`${testid}-hours`} />
        <span className={`${tone.colon} text-xl font-black`}>:</span>
        <input type="text" inputMode="numeric" value={m} maxLength={2} placeholder="MM" className={field}
          onChange={(e) => onChange([h, e.target.value.replace(/\D/g, "").slice(0, 2)])} data-testid={`${testid}-minutes`} />
      </div>
      <button onClick={onSave} className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 h-9 text-sm font-bold ${tone.save}`} data-testid={`${testid}-save`}>
        <Check className="w-4 h-4" /> {t("save")}
      </button>
      <button onClick={onCancel} className={`inline-flex items-center justify-center rounded-xl w-9 h-9 ${tone.close}`} aria-label={t("cancel")}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function EndEarly({ autoEnd, manualEndTime, onManualEndTimeChange, meetingStart, onMeetingStartChange, tone: toneName = "dark", circuitVisit, onCircuitVisitChange }) {
  const tone = TONES[toneName] || TONES.dark;
  // "" | "menu" | "custom" | "meeting"
  const [open, setOpen] = useState("");
  const [val, setVal] = useState(["", ""]);
  const chip = "inline-flex items-center gap-1.5 rounded-xl px-3.5 h-9 text-sm font-semibold";

  const parse = ([h, m]) => {
    const hh = parseInt(h, 10), mm = parseInt(m, 10);
    return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59 ? [hh, mm] : null;
  };
  const circuitBtn = onCircuitVisitChange ? (
    <button onClick={() => onCircuitVisitChange(!circuitVisit)} aria-pressed={!!circuitVisit}
      className={`${chip} w-full h-auto min-h-9 justify-center px-3 text-[13px] whitespace-nowrap ${circuitVisit ? tone.chipOn : tone.chip}`} data-testid="plan-circuit-visit">
      {circuitVisit ? <Check className="w-4 h-4" /> : <Briefcase className={`w-4 h-4 ${tone.icon}`} />} {t("circuitShort")}
    </button>
  ) : null;
  const earlier = (min) => { onManualEndTimeChange(new Date(autoEnd.getTime() - min * 60000)); setOpen(""); };

  // Ya se ha adelantado el fin: se dice cuánto y se puede deshacer
  if (manualEndTime) {
    const diff = Math.round((autoEnd.getTime() - manualEndTime.getTime()) / 60000);
    return (
      <div className="flex flex-wrap items-center justify-center gap-2" data-testid="end-early">
        <span className={`text-sm font-semibold ${tone.state}`} data-testid="end-early-state">
          {diff > 0 ? t("endsEarlyBy", { n: diff }) : t("manualEnd")} · {hhmm(manualEndTime)}
        </span>
        <button onClick={() => onManualEndTimeChange(null)} className={`${chip} ${tone.undo}`} data-testid="end-early-undo">
          <RotateCcw className="w-4 h-4" /> {t("autoTime")}
        </button>
      </div>
    );
  }

  if (open === "custom") {
    return <TimeInput tone={tone} testid="end-early-custom" value={val} onChange={setVal} onCancel={() => setOpen("")}
      onSave={() => { const p = parse(val); if (!p) return; const d = new Date(); d.setHours(p[0], p[1], 0, 0); onManualEndTimeChange(d); setOpen(""); }} />;
  }
  if (open === "meeting") {
    return (
      <div className="space-y-1.5">
        <p className={`text-xs text-center ${tone.hint}`}>{t("meetingStart")}</p>
        <TimeInput tone={tone} testid="meeting-start-quick" value={val} onChange={setVal} onCancel={() => setOpen("")}
          onSave={() => { const p = parse(val); if (!p) return; onMeetingStartChange(`${pad(p[0])}:${pad(p[1])}`); setOpen(""); }} />
      </div>
    );
  }
  if (open === "menu") {
    return (
      <div className="space-y-1.5" data-testid="end-early-menu">
      <p className={`text-xs text-center ${tone.hint}`}>{t("endEarlyAsk")}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button onClick={() => earlier(2)} className={`${chip} ${tone.chip}`} data-testid="end-early-2">{t("minEarlier", { n: 2 })}</button>
        <button onClick={() => earlier(5)} className={`${chip} ${tone.chip}`} data-testid="end-early-5">{t("minEarlier", { n: 5 })}</button>
        <button onClick={() => { setVal([pad(autoEnd.getHours()), pad(autoEnd.getMinutes())]); setOpen("custom"); }} className={`${chip} ${tone.chip}`} data-testid="end-early-other">{t("otherTime")}</button>
        <button onClick={() => setOpen("")} className={`inline-flex items-center justify-center rounded-xl w-9 h-9 ${tone.close}`} aria-label={t("cancel")}>
          <X className="w-4 h-4" />
        </button>
      </div>
      </div>
    );
  }
  return (
    <div className={`grid gap-2 ${circuitBtn ? "grid-cols-[minmax(0,1fr)_auto]" : "grid-cols-1 justify-items-center"}`} data-testid="end-early">
      {!meetingStart && onMeetingStartChange && (
        <button onClick={() => { setVal(["", ""]); setOpen("meeting"); }} className={`${chip} ${tone.meeting} font-bold justify-center ${circuitBtn ? "col-span-2" : ""}`} data-testid="meeting-start-quick-btn">
          <CalendarClock className="w-4 h-4" /> {t("setMeetingStart")}
        </button>
      )}
      <button onClick={() => setOpen("menu")} className={`${chip} ${tone.chip} justify-center ${circuitBtn ? "w-full h-auto min-h-9 py-1.5 px-2.5 text-[13px] leading-tight" : ""}`} data-testid="end-early-btn">
        <Megaphone className={`w-4 h-4 shrink-0 ${tone.icon}`} /> <span className="text-center">{t("endEarly")}</span>
      </button>
      {circuitBtn}
    </div>
  );
}
