import { Play, Pause, RotateCcw, AlertCircle, MessagesSquare, Briefcase, Clock } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { formatTime, formatClockTime } from "../utils/timeFormatters";
import { Fragment, useMemo, useState, useEffect } from "react";
import { t, tx } from "@/i18n";
import StudyBar from "./StudyBar";
import EndEarly from "./EndEarly";

export function TimerDisplay({
  elapsedTime,
  isTimerRunning,
  startTime,
  endTime,
  progressPercentage,
  onToggle,
  onReset,
  remainingTime,
  totalDuration = 60,
  manualEndTime,
  meetingEndTime = null,   // hora de fin según la hora de inicio de la reunión
  onManualEndTimeChange,
  meetingStart = "",       // hora de inicio de la reunión ("HH:MM"); vacía = sin poner
  onMeetingStartChange,
  fiveMinuteWarningEnabled = true,
  studyBar,               // barra del estudio (null = barra de progreso de siempre)
  perQuestion,            // segundos de comentario por pregunta según el plan en vivo
  plannedPerQuestion,     // segundos por pregunta según el plan inicial
  circuitVisitMode = false,
  onCircuitVisitChange,
  circuitVisitMinutes = 30,
}) {
  // Segundos de pasado la hora de fin (remainingTime se queda en 0)
  const studySeconds = startTime && endTime ? Math.round((endTime.getTime() - startTime.getTime()) / 1000) : totalDuration * 60;
  const overtimeSeconds = startTime ? Math.max(0, elapsedTime - studySeconds) : 0;
  const isLowTime = !!startTime && remainingTime <= 300;
  const isOvertime = !!startTime && remainingTime <= 0 && overtimeSeconds > 0;
  const showFiveMinuteWarning = fiveMinuteWarningEnabled && !!startTime && remainingTime > 0 && remainingTime <= 300;
  
  // Real-time clock state
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate projected times based on current time and configured duration
  const { displayEndTime, calculatedDuration } = useMemo(() => {
    if (startTime && endTime) {
      const diffMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000);
      return { displayEndTime: endTime, calculatedDuration: diffMinutes };
    }
    const now = new Date();
    // Use manual end time if set, otherwise calculate from duration
    const projected = new Date(now.getTime() + totalDuration * 60 * 1000);
    // La hora de fin manual solo acorta: nunca alarga el estudio más de lo configurado
    const target = manualEndTime || meetingEndTime;
    if (target && target < projected) {
      const diffMinutes = Math.round((target.getTime() - now.getTime()) / 60000);
      return { displayEndTime: target, calculatedDuration: diffMinutes };
    }
    return { displayEndTime: projected, calculatedDuration: totalDuration };
  }, [startTime, endTime, totalDuration, manualEndTime, meetingEndTime]);

  // Display duration - use calculated duration when we have start and end times, or manual end time
  const displayDuration = (startTime && endTime) || manualEndTime || meetingEndTime ? calculatedDuration : totalDuration;

  // Hora de fin sin ajustes a mano (para «Terminar antes»)
  const autoEnd = useMemo(() => {
    const projected = new Date(currentTime.getTime() + totalDuration * 60 * 1000);
    return meetingEndTime && meetingEndTime < projected ? meetingEndTime : projected;
  }, [currentTime, totalDuration, meetingEndTime]);

  const started = !!startTime;
  const remainingColor = isOvertime ? "text-rose-400" : isLowTime ? "text-rose-300" : "text-orange-400";

  return (
    <div
      className="rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-800 text-white shadow-xl border border-zinc-700 p-4 sm:p-5"
      data-testid="main-timer-card"
    >
      <div data-testid="time-schedule-card">
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-[11px] sm:text-xs font-bold tracking-[0.15em] text-zinc-400 uppercase">
            {!started && <>{t('planToday', { n: displayDuration })}</>}
            {started && (
              <>
                {isTimerRunning ? t("running") : t("paused")} · {t("started")}{" "}
                <span className="text-emerald-400" data-testid="start-time-display">{formatClockTime(startTime)}</span>
              </>
            )}
          </p>
          {started && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggle}
                className="w-9 h-9 rounded-xl bg-zinc-700 hover:bg-zinc-600 flex items-center justify-center"
                aria-label={isTimerRunning ? t("pause") : t("resume")}
                data-testid="timer-toggle-btn"
              >
                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={onReset}
                className="w-9 h-9 rounded-xl bg-zinc-700 hover:bg-zinc-600 flex items-center justify-center"
                aria-label={t("restart")}
                title={t("restart")}
                data-testid="timer-reset-btn"
              >
                <RotateCcw className="w-4 h-4 text-zinc-300" />
              </button>
            </div>
          )}
        </div>

        {/* Ahora · Termina · Duración/Restante */}
        <div className="grid grid-cols-3 gap-2 text-center items-start">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold tracking-wider text-zinc-400 uppercase">{t("now")}</p>
            <p className="text-2xl sm:text-3xl font-black tabular-nums" data-testid="current-time-display">{formatClockTime(currentTime)}</p>
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
              {t("ends")}{!started ? (manualEndTime ? ` (${t("manual")})` : meetingEndTime ? ` (${t("meetingEnd")})` : "") : ""}
            </p>
            <p
              className={`text-2xl sm:text-3xl font-black tabular-nums ${isOvertime || isLowTime ? "text-rose-400" : "text-yellow-400"}`}
              data-testid="end-time-display"
            >
              {formatClockTime(displayEndTime)}
            </p>
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
              {started ? (isOvertime ? t("over") : t("remaining")) : t("duration")}
            </p>
            {started ? (
              <p className={`text-2xl sm:text-3xl font-black tabular-nums ${remainingColor} ${isOvertime ? "animate-pulse" : ""}`} data-testid="remaining-time">
                {isOvertime ? `-${formatTime(overtimeSeconds)}` : formatTime(Math.max(0, remainingTime))}
              </p>
            ) : (
              <p className={`text-2xl sm:text-3xl font-black tabular-nums ${manualEndTime || meetingEndTime ? "text-cyan-400" : "text-orange-400"}`}>
                {displayDuration}<span className="text-sm ml-0.5">min</span>
              </p>
            )}
          </div>
        </div>

        {/* Antes de empezar: «Terminar antes» (la hora de fin sale de la reunión) y visita del superintendente */}
        {!started && (
          <div className="mt-4 space-y-2">
            <EndEarly autoEnd={autoEnd} manualEndTime={manualEndTime} onManualEndTimeChange={onManualEndTimeChange}
              meetingStart={meetingStart} onMeetingStartChange={onMeetingStartChange} />
            {onCircuitVisitChange && (
              <div className="flex justify-center">
                <label
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer ${circuitVisitMode ? "bg-indigo-600" : "bg-zinc-700/80 hover:bg-zinc-700"}`}
                  data-testid="plan-circuit-visit"
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span className="leading-tight text-left whitespace-nowrap">{t("circuitShort")}</span>
                  <Switch
                    checked={!!circuitVisitMode}
                    onCheckedChange={(v) => onCircuitVisitChange(!!v)}
                    className="data-[state=checked]:bg-indigo-300 scale-90"
                    data-testid="plan-circuit-visit-switch"
                  />
                </label>
              </div>
            )}
          </div>
        )}
        {!started && circuitVisitMode && (
          <p className="text-[11px] text-indigo-200 text-center mt-2">{t("circuitPlanNote", { n: circuitVisitMinutes })}</p>
        )}

        {/* Durante el estudio: progreso, aviso de 5 minutos y tiempo por pregunta */}
        {started && (
          <div className="mt-4 space-y-2">
            {studyBar ? (
              <StudyBar bar={studyBar} variant="dark" className="pt-2 pb-1" />
            ) : (
              <div className="h-2 rounded-full bg-zinc-700 overflow-hidden">
                <div className="h-full bg-orange-500 rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, progressPercentage)}%` }} />
              </div>
            )}
            <p className="flex items-center justify-center gap-1.5 text-xs text-zinc-400">
              <Clock className="w-3.5 h-3.5" /> {t("elapsed")}{" "}
              <b className="text-zinc-200 tabular-nums" data-testid="elapsed-time">{formatTime(elapsedTime)}</b> · {Math.round(progressPercentage)}%
            </p>
            {(showFiveMinuteWarning || (fiveMinuteWarningEnabled && isOvertime)) && (
              <div className={`rounded-xl px-3 py-2 flex items-center justify-center gap-2 animate-pulse ${isOvertime ? "bg-red-600/90" : "bg-yellow-400 text-zinc-900"}`} data-testid="five-minute-warning">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="font-bold text-sm uppercase tracking-wider">
                  {isOvertime ? (
                    <>{tx("minutesOver", { time: <span key="t" className="text-xl font-black tabular-nums">{formatTime(overtimeSeconds)}</span> }).map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
                  ) : (
                    <>{tx("mustEndIn", { time: <span key="t" className="text-xl font-black tabular-nums">{formatTime(remainingTime)}</span> }).map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
                  )}
                </span>
              </div>
            )}
          </div>
        )}

        {perQuestion !== undefined && perQuestion !== null && (
          <div className={`mt-3 rounded-xl px-3 py-1.5 flex items-center justify-center gap-2 text-xs sm:text-sm ${
            isTimerRunning && perQuestion < 20 ? "bg-orange-500/20 text-orange-200" : "bg-zinc-700/50 text-zinc-300"
          }`} data-testid="per-question-info">
            <MessagesSquare className="w-4 h-4 shrink-0" />
            <span>{tx("commentsPerQuestion", { time: <b key="t" className="tabular-nums">{Math.round(perQuestion)} s</b> }).map((p, i) => <Fragment key={i}>{p}</Fragment>)}</span>
            {isTimerRunning && plannedPerQuestion && Math.abs(perQuestion - plannedPerQuestion) >= 1 && (
              <span className={`text-xs font-semibold ${perQuestion >= plannedPerQuestion ? "text-green-400" : "text-orange-300"}`}>
                ({perQuestion >= plannedPerQuestion ? "+" : "−"}{Math.round(Math.abs(perQuestion - plannedPerQuestion))} s)
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
