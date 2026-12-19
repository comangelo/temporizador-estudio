import { createContext, useContext } from "react";
import {
  Settings, Timer, Mic, Sparkles, Clock, MessageCircleQuestion,
  CalendarClock, Bell, Volume2, Vibrate, MonitorPlay, Sun, Moon, Check, BookOpen, Palette, Languages, ArrowRight, ExternalLink, Share2,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { LAYOUTS } from "@/components/PresentationMode";
import { darkThemes, lightThemes } from "@/utils/darkThemes";
import { t, LANGUAGES, currentLanguage, setLanguage, currentPtVariant, setPtVariant } from "@/i18n";
import { manualUrl } from "@/utils/manual";
import { toast as sonner } from "sonner";

// Las tarjetas de Cronalia y del App Store pasan por /go/*.html para contar los clics en las estadísticas de Vercel.

// Cronalia solo existe para Android: la tarjeta no se muestra en iPhone ni en el ordenador.
const IS_ANDROID = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent || "");
// Versión para iPhone y iPad (la misma app, publicada en el App Store por Kalebtec Studio con autorización): solo se muestra en iPhone y iPad.
const IS_IOS = typeof navigator !== "undefined" &&
  (/iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (/Macintosh/i.test(navigator.userAgent || "") && navigator.maxTouchPoints > 1));

// Enlace neutro para compartir: la página /app lleva a Google Play o al App Store según el móvil.
const SHARE_URL = `https://temporizador-estudio.vercel.app/app?ref=${IS_ANDROID ? "android_app" : IS_IOS ? "ios_web" : "web"}`;

async function shareApp() {
  const text = t("shareAppText");
  try {
    if (navigator.share) { await navigator.share({ title: "Temporizador Estudio", text, url: SHARE_URL }); return; }
  } catch (e) {
    if (e && e.name === "AbortError") return; // el usuario cerró el menú
  }
  try { await navigator.clipboard.writeText(`${text} ${SHARE_URL}`); sonner.success(t("linkCopied")); }
  catch { window.prompt(t("shareApp"), SHARE_URL); }
}

const ThemeCtx = createContext({});

/** Panel lateral (ordenador) o pantalla normal (móvil, modo app). */
function Frame({ inline, open, onOpenChange, className, children }) {
  if (inline) return <div className="app-settings" data-testid="settings-screen">{children}</div>;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" overlayClassName="z-[10000]"
        className={`z-[10000] w-full sm:max-w-md p-0 flex flex-col gap-0 ${className} [&>button]:text-current [&>button]:opacity-80 [&>button]:top-5`}
        data-testid="settings-sheet">
        {children}
      </SheetContent>
    </Sheet>
  );
}

function Section({ children, testid }) {
  const c = useContext(ThemeCtx);
  return (
  <div className={`rounded-2xl border p-4 space-y-4 ${c.card}`} data-testid={testid}>{children}</div>
  );
}

function Row({ icon: Icon, color = "text-brand-500", label, hint, value, valueColor = "text-brand-500" }) {
  const c = useContext(ThemeCtx);
  return (
  <div className="flex items-start justify-between gap-3">
    <div className="flex items-start gap-2 min-w-0">
      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${color}`} />
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${c.text}`}>{label}</p>
        {hint && <p className={`text-xs ${c.muted}`}>{hint}</p>}
      </div>
    </div>
    {value != null && <span className={`text-base font-bold tabular-nums shrink-0 ${valueColor}`}>{value}</span>}
  </div>
  );
}

function Range({ value, onChange, min, max, step, left, right, thumb = "", range = "[&>span>span]:bg-brand-500", testid }) {
  const c = useContext(ThemeCtx);
  return (
  <div>
    <Slider value={[value]} onValueChange={(v) => onChange(v[0])} min={min} max={max} step={step}
      className={`w-full ${range} ${c.track || ""} ${thumb}`} data-testid={testid} />
    <div className={`flex justify-between text-[11px] mt-1.5 ${c.subtle}`}><span>{left}</span><span>{right}</span></div>
  </div>
  );
}

function Choice({ options, value, onChange, active = "bg-brand-500 text-white", sub = "text-brand-100", testid }) {
  const c = useContext(ThemeCtx);
  return (
  <div className="flex gap-2">
    {options.map((o) => {
      const on = value === o.value;
      return (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`flex-1 rounded-xl py-2.5 px-1 text-center transition-all ${on ? `${active} shadow-md` : c.chip}`}
          data-testid={`${testid}-${o.value}`}>
          <span className="block text-sm font-semibold">{o.label}</span>
          {o.description && <span className={`block text-[11px] mt-0.5 ${on ? sub : c.subtle}`}>{o.description}</span>}
        </button>
      );
    })}
  </div>
  );
}


/* Vista en miniatura de cada diseño del modo presentación (para elegirlo de un vistazo) */
function LayoutPreview({ id }) {
  const G = "#16a34a";
  const btns = (
    <div className="absolute left-[8%] right-[8%] bottom-[6%] flex gap-[6%]">
      <span className="flex-1 h-[9px] rounded-[3px]" style={{ background: "#ea580c" }} />
      <span className="flex-1 h-[9px] rounded-[3px]" style={{ background: id === "panel" || id === "semaforo" ? "#2563eb" : G }} />
    </div>
  );
  const clock = (color, w = "56%") => <span className="block h-[9px] rounded-[3px] mx-auto" style={{ width: w, background: color }} />;
  const box = "relative w-full aspect-[9/15] rounded-[10px] overflow-hidden border border-black/10";
  if (id === "panel") return (
    <div className={box} style={{ background: "#18181b" }}>
      <div className="absolute top-[8%] left-[10%] right-[10%] flex gap-[6%]">{[0, 1, 2].map((i) => <span key={i} className="flex-1 h-[5px] rounded-sm bg-white/30" />)}</div>
      <div className="absolute top-[24%] left-[10%] right-[10%] h-[40%] rounded-[6px] flex items-center justify-center" style={{ background: G }}>{clock("rgba(255,255,255,.95)", "62%")}</div>
      {btns}
    </div>
  );
  if (id === "semaforo") return (
    <div className={box} style={{ background: G }}>
      <span className="absolute top-[10%] left-[22%] right-[22%] h-[5px] rounded-sm bg-white/50" />
      <div className="absolute top-[34%] left-0 right-0">{clock("#fff", "66%")}</div>
      <span className="absolute top-[52%] left-[30%] right-[30%] h-[4px] rounded-sm bg-white/60" />
      {btns}
    </div>
  );
  if (id === "bar") return (
    <div className={box} style={{ background: "#e7f3ea" }}>
      <span className="absolute top-[10%] left-[22%] right-[22%] h-[5px] rounded-sm bg-black/15" />
      <div className="absolute top-[30%] left-0 right-0">{clock("#27272a", "62%")}</div>
      <div className="absolute top-[52%] left-[10%] right-[10%] h-[8px] rounded-full overflow-hidden flex" style={{ background: "#c7e5cf" }}>
        <span className="h-full" style={{ width: "45%", background: G }} /><span className="ml-auto h-full" style={{ width: "22%", background: "repeating-linear-gradient(45deg,#fde68a 0 3px,#fef3c7 3px 6px)" }} />
      </div>
      {btns}
    </div>
  );
  if (id === "fill") return (
    <div className={box} style={{ background: "#f4f7f4" }}>
      <div className="absolute left-0 right-0 bottom-0 h-[58%]" style={{ background: "#c9ebd3", borderTop: `2px solid ${G}` }} />
      <span className="absolute top-[10%] left-[22%] right-[22%] h-[5px] rounded-sm bg-black/15" />
      <div className="absolute top-[32%] left-0 right-0">{clock("#27272a", "62%")}</div>
      {btns}
    </div>
  );
  return ( // ring
    <div className={box} style={{ background: "#e7f3ea" }}>
      <span className="absolute top-[8%] left-[22%] right-[22%] h-[5px] rounded-sm bg-black/15" />
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[66%] aspect-square rounded-full flex items-center justify-center"
        style={{ background: `conic-gradient(${G} 0 65%, #c7e5cf 65% 100%)` }}>
        <div className="w-[78%] aspect-square rounded-full flex items-center justify-center" style={{ background: "#e7f3ea" }}>{clock("#27272a", "60%")}</div>
      </div>
      {btns}
    </div>
  );
}

function LayoutPicker({ value, onChange }) {
  const c = useContext(ThemeCtx);
  const current = LAYOUTS.find((l) => l.id === value) || LAYOUTS[0];
  return (
    <div>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={t("presentationLayout")}>
        {LAYOUTS.map((l) => {
          const on = l.id === current.id;
          return (
            <button key={l.id} role="radio" aria-checked={on} onClick={() => onChange(l.id)}
              className={`relative rounded-2xl p-1.5 flex flex-col items-center gap-1.5 transition-all ${on ? "ring-2 ring-brand-500 shadow-md" : ""} ${c.chip}`}
              data-testid={`layout-option-${l.id}`}>
              <LayoutPreview id={l.id} />
              <span className={`text-[11px] font-semibold leading-tight text-center ${on ? "text-brand-600" : ""}`}>{t(`layout_${l.id}`)}</span>
              {on && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center shadow">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className={`mt-2 text-xs ${c.muted}`} data-testid="layout-description">
        <b className={c.text}>{t(`layout_${current.id}`)}:</b> {t(`layout_${current.id}_desc`)}
      </p>
    </div>
  );
}

function Toggle({ icon: Icon, label, hint, checked, onChange, testid, color = "text-green-500" }) {
  const c = useContext(ThemeCtx);
  return (
  <label className="flex items-center justify-between gap-3 cursor-pointer">
    <span className="flex items-start gap-2 min-w-0">
      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${checked ? color : c.subtle}`} />
      <span className="min-w-0">
        <span className={`block text-sm font-semibold ${c.text}`}>{label}</span>
        {hint && <span className={`block text-xs ${c.muted}`}>{hint}</span>}
      </span>
    </span>
    <Switch checked={!!checked} onCheckedChange={(v) => onChange(!!v)} data-testid={testid} />
  </label>
  );
}

function AlertInput({ label, field, max, testid, alertTimes, setAlertTimes }) {
  const c = useContext(ThemeCtx);
  return (
  <div className="flex items-center gap-2">
    <span className={`text-sm w-20 ${c.text}`}>{label}</span>
    <input type="number" min="0" max={max} placeholder="–" inputMode="numeric"
      value={alertTimes?.[field] || ""}
      onChange={(e) => setAlertTimes((prev) => ({ ...prev, [field]: e.target.value === "" ? 0 : parseInt(e.target.value) || 0 }))}
      className={`w-16 h-9 rounded-lg border px-2 text-sm ${c.input}`} data-testid={testid} />
    <span className={`text-xs ${c.muted}`}>{t("minBefore")}</span>
  </div>
  );
}


export const SETTINGS_TABS = [
  { id: "tiempo", label: "tabTime", icon: Timer },
  { id: "lectura", label: "tabReading", icon: BookOpen },
  { id: "avisos", label: "tabAlerts", icon: Bell },
  { id: "pantalla", label: "tabDisplay", icon: MonitorPlay },
];

const SPEEDS = [
  { value: 150, label: "speedSlow", description: "150 PPM" },
  { value: 180, label: "speedNormal", description: "180 PPM" },
  { value: 210, label: "speedFast", description: "210 PPM" },
];

export const speedLabel = (v) => { const s = SPEEDS.find((x) => x.value === v); return s ? t(s.label) : `${v} PPM`; };

/**
 * Todos los ajustes en un solo panel lateral, con pestañas
 * Tiempo · Lectura · Avisos · Pantalla.
 */
export function SettingsSheet({
  open,
  onOpenChange,
  tab = "tiempo",
  onTabChange,
  hasStarted = false,
  // Tiempo
  totalDuration, setTotalDuration,
  introductionDuration, setIntroductionDuration,
  closingWordsDuration, setClosingWordsDuration,
  circuitVisitMode, setCircuitVisitMode, circuitVisitMinutes,
  meetingStart, setMeetingStart,
  onOpenWhatsNew,
  // Lectura
  readingSpeed, setReadingSpeed,
  answerTime, setAnswerTime,
  // Avisos
  soundEnabled, setSoundEnabled,
  soundStyle, setSoundStyle, onPreviewSound,
  statusIconEnabled, setStatusIconEnabled, statusIconBlocked, statusIconSupported,
  vibrationEnabled, setVibrationEnabled,
  overtimeAlertEnabled, setOvertimeAlertEnabled,
  nextButtonAlertEnabled, setNextButtonAlertEnabled,
  studyBarEnabled, setStudyBarEnabled,
  fiveMinuteWarningEnabled, setFiveMinuteWarningEnabled,
  alertTimes, setAlertTimes,
  onTestSound, onTestVibration,
  // Pantalla
  darkMode, setDarkMode,
  darkTheme, setDarkTheme,
  lightTheme, setLightTheme,
  presentationLayout, setPresentationLayout,
  // En el móvil (modo app) los ajustes son una pantalla de la barra inferior, no un panel lateral
  inline = false,
}) {
  const c = darkMode
    ? {
        sheet: "bg-zinc-900 border-zinc-700 text-zinc-100",
        card: "bg-zinc-800 border-zinc-700",
        text: "text-zinc-100",
        muted: "text-zinc-400",
        subtle: "text-zinc-500",
        chip: "bg-zinc-700 text-zinc-300 hover:bg-zinc-600",
        tabs: "bg-zinc-800",
        tabOff: "text-zinc-400 hover:text-zinc-200",
        tabOn: "bg-zinc-600 text-white shadow",
        input: "bg-zinc-700 border-zinc-600 text-zinc-100",
        btn: "border-zinc-600 text-zinc-200 hover:bg-zinc-700",
        track: "[&>span]:bg-zinc-700 [&_[role=slider]]:border-zinc-300",
      }
    : {
        sheet: "bg-stone-50 border-slate-200 text-slate-900",
        card: "bg-white border-slate-200",
        text: "text-slate-800",
        muted: "text-slate-500",
        subtle: "text-slate-400",
        chip: "bg-slate-100 text-slate-600 hover:bg-slate-200",
        tabs: "bg-slate-200/70",
        tabOff: "text-slate-500 hover:text-slate-800",
        tabOn: "bg-white text-slate-900 shadow",
        input: "bg-white border-slate-300 text-slate-900",
        btn: "border-slate-300 text-slate-700 hover:bg-slate-100",
      };

  return (
    <ThemeCtx.Provider value={c}>
    <Frame inline={inline} open={open} onOpenChange={onOpenChange} className={c.sheet}>
        <div className={inline ? "px-4 pt-1 pb-3" : "px-5 pt-5 pb-3"}>
          {!inline && (
            <SheetTitle className={`flex items-center gap-2 text-lg font-bold ${c.text}`}>
              <Settings className="w-5 h-5 text-brand-500" /> {t("settings")}
            </SheetTitle>
          )}
          {inline
            ? <p className={`text-xs ${c.muted}`}>{t("settingsSavedHere")}</p>
            : <SheetDescription className={`text-xs ${c.muted}`}>{t("settingsSavedHere")}</SheetDescription>}
          {!inline && <a href={manualUrl()} target="_blank" rel="noopener"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:text-brand-600"
            data-testid="settings-manual-link">
            <BookOpen className="w-4 h-4" /> {t("userManual")}
          </a>}
          {onOpenWhatsNew && !inline && (
            <button onClick={onOpenWhatsNew} className="mt-2 ml-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:text-brand-600" data-testid="settings-whats-new">
              <Sparkles className="w-4 h-4" /> {t("whatsNewLink")}
            </button>
          )}
          {IS_ANDROID && (
            <a href="/go/cronalia.html" target="_blank" rel="noopener"
              className={`mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 ${c.chip}`}
              data-testid="settings-cronalia-promo">
              <img src="/cronalia-icon.png" alt="" className="w-10 h-10 rounded-xl shrink-0" />
              <span className="flex-1 min-w-0">
                <span className={`block text-[11px] uppercase tracking-wide ${c.muted}`}>{t("moreAppsTitle")}</span>
                <span className={`block text-sm leading-snug ${c.text}`}>{t("cronaliaPromo")}</span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-500">{t("cronaliaCta")} <ExternalLink className="w-3 h-3" /></span>
              </span>
            </a>
          )}
          {IS_IOS && (
            <a href="/go/ios.html" target="_blank" rel="noopener"
              className={`mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 ${c.chip}`}
              data-testid="settings-ios-app">
              <img src="/icon-192.png" alt="" className="w-10 h-10 rounded-xl shrink-0" />
              <span className="flex-1 min-w-0">
                <span className={`block text-[11px] uppercase tracking-wide ${c.muted}`}>{t("iosAppTitle")}</span>
                <span className={`block text-sm leading-snug ${c.text}`}>{t("iosAppPromo")}</span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-500">{t("iosAppCta")} <ExternalLink className="w-3 h-3" /></span>
              </span>
            </a>
          )}
          <button onClick={shareApp}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold bg-brand-500 text-white hover:bg-brand-600"
            data-testid="settings-share-app">
            <Share2 className="w-4 h-4" /> {t("shareApp")}
          </button>
          <div className={`mt-4 grid grid-cols-4 gap-1 rounded-xl p-1 ${c.tabs}`} role="tablist">
            {SETTINGS_TABS.map((tb) => {
              const Icon = tb.icon;
              const on = tab === tb.id;
              return (
                <button key={tb.id} role="tab" aria-selected={on} onClick={() => onTabChange?.(tb.id)}
                  className={`rounded-lg py-2 flex flex-col items-center gap-0.5 text-xs font-semibold transition-colors ${on ? c.tabOn : c.tabOff}`}
                  data-testid={`settings-tab-${tb.id}`}>
                  <Icon className="w-4 h-4" />{t(tb.label)}
                </button>
              );
            })}
          </div>
        </div>

        <div className={inline ? "px-4 pb-8 space-y-4" : "flex-1 overflow-y-auto px-5 pb-8 space-y-4"}>
          {tab === "tiempo" && (
            <>
              <Section testid="settings-section-tiempo">
                <Row icon={Timer} label={t("studyDuration")} value={`${totalDuration} min`}
                  hint={circuitVisitMode ? t("circuitVisit") : null} />
                <Range value={totalDuration} onChange={setTotalDuration} min={0} max={60} step={1} left="0" right="60 min" testid="duration-slider" />
              </Section>
              {setMeetingStart && (() => {
                const plan = /^\d{1,2}:\d{2}$/.test(meetingStart || "") ? (() => {
                  const [h, m] = meetingStart.split(":").map(Number);
                  const f = (min) => { const x = h * 60 + m + min; return `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
                  return { from: f(40), to: f(40 + totalDuration) };
                })() : null;
                return (
                  <Section testid="settings-meeting">
                    <Row icon={CalendarClock} color="text-cyan-600" label={t("meetingStart")} hint={t("meetingStartHint")} />
                    <div className="flex items-center gap-2">
                      {/* Dos listas (hora y minutos) en lugar del selector de hora del sistema:
                          en algunos móviles su ventana se salía de la pantalla. */}
                      {(() => {
                        const [hh, mm] = (meetingStart || "").split(":");
                        const pad = (n) => String(n).padStart(2, "0");
                        const sel = `h-11 rounded-xl border pl-3 pr-2 text-lg font-bold tabular-nums ${c.input}`;
                        const minutes = Array.from({ length: 12 }, (_, i) => pad(i * 5));
                        if (mm && !minutes.includes(mm)) minutes.push(mm);
                        return (
                          <>
                            <select value={hh || ""} aria-label="h" className={sel} data-testid="meeting-start-input"
                              onChange={(e) => setMeetingStart(e.target.value ? `${e.target.value}:${mm || "00"}` : "")}>
                              <option value="">--</option>
                              {Array.from({ length: 24 }, (_, i) => pad(i)).map((h) => <option key={h} value={h}>{h}</option>)}
                            </select>
                            <span className="text-lg font-bold">:</span>
                            <select value={mm || ""} aria-label="min" className={sel} data-testid="meeting-start-minutes"
                              onChange={(e) => setMeetingStart(`${hh || "10"}:${e.target.value || "00"}`)}>
                              {!mm && <option value="">--</option>}
                              {minutes.sort().map((m) => <option key={m} value={m}>{m}</option>)}
                            </select>
                          </>
                        );
                      })()}
                      {meetingStart ? (
                        <button onClick={() => setMeetingStart("")} className={`h-11 rounded-xl border px-3 text-sm font-semibold ${c.btn}`} data-testid="meeting-start-clear">
                          {t("meetingClear")}
                        </button>
                      ) : null}
                    </div>
                    <p className={`text-xs ${plan ? "font-semibold text-cyan-600" : c.muted}`} data-testid="meeting-study-line">
                      {plan ? t("meetingStudy", { from: plan.from, to: plan.to }) : t("meetingNone")}
                    </p>
                  </Section>
                );
              })()}
              <Section>
                <Row icon={Mic} color="text-blue-500" label={t("introduction")} value={`${introductionDuration} s`} valueColor="text-blue-500" />
                <Range value={introductionDuration} onChange={setIntroductionDuration} min={30} max={180} step={10}
                  left="30 s" right="3 min" thumb="[&_[role=slider]]:bg-blue-500" range="[&>span>span]:bg-blue-500" testid="introduction-time-slider" />
                <Row icon={Sparkles} color="text-purple-500" label={t("conclusion")} value={`${closingWordsDuration} s`} valueColor="text-purple-500" />
                <Range value={closingWordsDuration} onChange={setClosingWordsDuration} min={30} max={180} step={10}
                  left="30 s" right="3 min" thumb="[&_[role=slider]]:bg-purple-500" range="[&>span>span]:bg-purple-500" testid="closing-time-slider" />
              </Section>
              {setCircuitVisitMode && (
                <Section>
                  <label className={`flex items-center justify-between gap-3 ${hasStarted ? "opacity-60" : "cursor-pointer"}`}>
                    <span className="min-w-0">
                      <span className={`block text-sm font-semibold ${c.text}`}>{t("circuitVisit")}</span>
                      <span className={`block text-xs ${c.muted}`}>
                        {hasStarted ? t("cannotChangeRunning") : t("circuitOff", { n: circuitVisitMinutes })}
                      </span>
                    </span>
                    <Switch checked={!!circuitVisitMode} onCheckedChange={(v) => setCircuitVisitMode(!!v)} disabled={hasStarted}
                      className="data-[state=checked]:bg-indigo-600" data-testid="settings-circuit-switch" />
                  </label>
                </Section>
              )}
            </>
          )}

          {tab === "lectura" && (
            <>
              <Section testid="settings-section-lectura">
                <Row icon={Clock} label={t("readingSpeed")} hint={t("readingSpeedHint")} />
                <Choice options={SPEEDS.map((o) => ({ ...o, label: t(o.label) }))} value={readingSpeed} onChange={setReadingSpeed} testid="speed" />
              </Section>
              <Section>
                <Row icon={MessageCircleQuestion} label={t("answerTime")} value={`${answerTime} s`}
                  hint={t("answerTimeHint")} />
                <Range value={answerTime} onChange={setAnswerTime} min={30} max={90} step={5} left="30 s" right="90 s" testid="answer-time-slider" />
              </Section>
              {hasStarted && (
                <p className={`text-xs px-1 ${c.muted}`}>{t("appliesNextStudy")}</p>
              )}
            </>
          )}

          {tab === "avisos" && (
            <>
              <Section testid="settings-section-avisos">
                <Toggle icon={Volume2} label={t("sound")} checked={soundEnabled} onChange={setSoundEnabled} testid="sound-toggle" />
                {setSoundStyle && soundEnabled && (
                  <div data-testid="sound-style">
                    <p className="text-sm font-semibold">{t("soundStyle")}</p>
                    <p className={`text-xs mb-2 ${c.muted}`}>{t("soundStyleHint")}</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {["beep", "soft", "double", "chime", "classic"].map((st) => {
                        const on = (soundStyle || "beep") === st;
                        return (
                          <button key={st} onClick={() => { setSoundStyle(st); onPreviewSound && onPreviewSound(st); }}
                            className={`h-10 rounded-lg border px-2 text-xs font-semibold flex items-center justify-center gap-1.5 ${on ? "bg-brand-500 border-brand-500 text-white" : c.btn} ${st === "classic" ? "col-span-2" : ""}`}
                            aria-pressed={on} data-testid={`sound-style-${st}`}>
                            <Volume2 className="w-3.5 h-3.5" /> {t(`sound_${st}`)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <Toggle icon={Vibrate} label={t("vibration")} checked={vibrationEnabled} onChange={setVibrationEnabled} testid="vibration-toggle" />
                <div className="flex gap-2">
                  <button onClick={onTestSound} disabled={!soundEnabled}
                    className={`flex-1 h-9 rounded-lg border text-xs font-semibold disabled:opacity-40 ${c.btn}`} data-testid="test-sound-btn">{t("testSound")}</button>
                  <button onClick={onTestVibration} disabled={!vibrationEnabled}
                    className={`flex-1 h-9 rounded-lg border text-xs font-semibold disabled:opacity-40 ${c.btn}`} data-testid="test-vibration-btn">{t("testVibration")}</button>
                </div>
              </Section>
              <Section>
                <Toggle icon={Timer} color="text-brand-500" label={t("alertParagraphOver")} hint={t("alertParagraphOverHint")}
                  checked={overtimeAlertEnabled} onChange={setOvertimeAlertEnabled} testid="overtime-alert-toggle" />
                {setNextButtonAlertEnabled && (
                  <Toggle icon={ArrowRight} color="text-red-500" label={t("alertNextButton")} hint={t("alertNextButtonHint")}
                    checked={nextButtonAlertEnabled} onChange={setNextButtonAlertEnabled} testid="next-button-alert-toggle" />
                )}
                <Toggle icon={Timer} color="text-red-500" label={t("alertFiveMin")} hint={t("alertFiveMinHint")}
                  checked={fiveMinuteWarningEnabled} onChange={setFiveMinuteWarningEnabled} testid="five-minute-warning-toggle" />
                {setStatusIconEnabled && statusIconSupported && (
                  <Toggle icon={Bell} color="text-emerald-600" label={t("statusIcon")} hint={statusIconBlocked ? t("statusIconBlocked") : t("statusIconHint")}
                    checked={!!statusIconEnabled} onChange={setStatusIconEnabled} testid="status-icon-toggle" />
                )}
              </Section>
              <Section>
                <Row icon={Bell} label={t("alertBeforeReview")} hint={t("alertBeforeReviewHint")} />
                <AlertInput label={t("firstAlert")} field="firstAlert" max={30} alertTimes={alertTimes} setAlertTimes={setAlertTimes} testid="first-alert-input" />
                <AlertInput label={t("secondAlert")} field="secondAlert" max={10} alertTimes={alertTimes} setAlertTimes={setAlertTimes} testid="second-alert-input" />
              </Section>
            </>
          )}

          {tab === "pantalla" && (
            <>
              <Section testid="settings-section-idioma">
                <Row icon={Languages} label={t("language")} />
                <div className="grid grid-cols-2 gap-2">
                  {LANGUAGES.map((l) => {
                    const on = currentLanguage() === l.code;
                    return (
                      <button key={l.code} onClick={() => setLanguage(l.code)}
                        className={`rounded-xl py-2.5 px-3 flex items-center gap-2 text-sm font-semibold ${on ? "bg-brand-500 text-white shadow-md" : c.chip}`}
                        data-testid={`language-${l.code}`}>
                        <span className="text-[11px] font-black opacity-80 w-6">{l.short}</span>{l.name}
                        {on && <Check className="w-4 h-4 ml-auto" />}
                      </button>
                    );
                  })}
                </div>
                {currentLanguage() === "pt" && (
                  <div className="mt-3" data-testid="settings-pt-variant">
                    <p className="text-xs font-semibold mb-2 opacity-70">{t("ptVariantLabel")}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[{ v: "PT", label: t("ptPortugal") }, { v: "BR", label: t("ptBrazil") }].map(({ v, label }) => {
                        const on = currentPtVariant() === v;
                        return (
                          <button key={v} onClick={() => setPtVariant(v)}
                            className={`rounded-xl py-2 px-3 flex items-center gap-2 text-sm font-semibold ${on ? "bg-brand-500 text-white shadow-md" : c.chip}`}
                            data-testid={`settings-pt-${v}`}>
                            {label}{on && <Check className="w-4 h-4 ml-auto" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Section>
              <Section testid="settings-section-pantalla">
                {setStudyBarEnabled && (
                  <Toggle icon={Timer} color="text-brand-500" label={t("studyBar")} hint={t("studyBarHint")}
                    checked={studyBarEnabled !== false} onChange={setStudyBarEnabled} testid="study-bar-toggle" />
                )}
                <Row icon={darkMode ? Moon : Sun} color={darkMode ? "text-yellow-400" : "text-brand-500"} label={t("theme")} />
                <div className="flex gap-2">
                  {[{ v: false, label: t("light"), Icon: Sun }, { v: true, label: t("dark"), Icon: Moon }].map(({ v, label, Icon }) => (
                    <button key={label} onClick={() => setDarkMode(v)}
                      className={`flex-1 rounded-xl py-2.5 flex items-center justify-center gap-2 text-sm font-semibold ${darkMode === v ? "bg-brand-500 text-white shadow-md" : c.chip}`}
                      data-testid={`theme-${v ? "dark" : "light"}`}>
                      <Icon className="w-4 h-4" />{label}
                    </button>
                  ))}
                </div>
                {!darkMode && (
                  <div className="space-y-1.5" data-testid="light-variants">
                    <p className={`text-xs flex items-center gap-1 ${c.muted}`}><Palette className="w-3 h-3" /> {t("lightVariant")}</p>
                    <div className="grid grid-cols-3 gap-2">
                    {Object.entries(lightThemes).map(([key, th]) => (
                      <button key={key} onClick={() => setLightTheme(key)} data-testid={`light-theme-${key}`} title={t(`ltheme_${key}_desc`)}
                        className={`relative rounded-2xl px-2 py-2.5 flex flex-col items-center gap-1.5 border transition-all ${lightTheme === key ? "ring-2 ring-brand-500 shadow-md" : ""}`}
                        style={{ backgroundColor: th.colors.panel, borderColor: th.colors.border, color: '#1e293b' }}>
                        <span className="relative w-9 h-9 rounded-full border-2 flex items-center justify-center" style={{ backgroundColor: th.colors.bg, borderColor: th.colors.border }}>
                          <span className="w-4 h-4 rounded-full" style={{ backgroundColor: th.colors.accent }} />
                        </span>
                        <span className="text-[12px] font-semibold leading-tight text-center">{t(`ltheme_${key}`)}</span>
                        {lightTheme === key && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: th.colors.accent }}>
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    ))}
                    </div>
                  </div>
                )}
                {darkMode && (
                  <div className="space-y-1.5" data-testid="dark-variants">
                    <p className={`text-xs flex items-center gap-1 ${c.muted}`}><Palette className="w-3 h-3" /> {t("darkVariant")}</p>
                    <div className="grid grid-cols-3 gap-2">
                    {Object.entries(darkThemes).map(([key, th]) => (
                      <button key={key} onClick={() => setDarkTheme(key)} data-testid={`dark-theme-${key}`} title={t(`theme_${key}_desc`)}
                        className={`relative rounded-2xl px-2 py-2.5 flex flex-col items-center gap-1.5 border transition-all ${darkTheme === key ? "ring-2 ring-brand-500 shadow-md" : ""}`}
                        style={{ backgroundColor: th.colors.panel, borderColor: th.colors.border, color: '#f4f4f5' }}>
                        <span className="w-9 h-9 rounded-full border-2" style={{ backgroundColor: th.colors.bg || th.colors.panel, borderColor: th.colors.border }} />
                        <span className="text-[12px] font-semibold leading-tight text-center">{t(`theme_${key}`)}</span>
                        {darkTheme === key && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-brand-500 flex items-center justify-center text-white">
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    ))}
                    </div>
                  </div>
                )}
              </Section>
              <Section>
                <Row icon={MonitorPlay} label={t("presentationLayout")} hint={t("presentationLayoutHint")} />
                <LayoutPicker value={presentationLayout} onChange={setPresentationLayout} />
              </Section>
            </>
          )}
        </div>
    </Frame>
    </ThemeCtx.Provider>
  );
}
