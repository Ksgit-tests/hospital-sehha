import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { patientApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import type { TriageChatStep, TriageScore } from "../../../types";
import { ROUTES } from "../../../router/routes";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  content: string;
}

function getScoreMeta(_: (key: string) => string): Record<TriageScore, { label: string; color: string; bg: string; icon: string }> {
  return {
    P1: { label: _("triage.score_p1"), color: "text-p1", bg: "bg-p1", icon: "warning" },
    P2: { label: _("triage.score_p2"), color: "text-p2", bg: "bg-p2", icon: "emergency" },
    P3: { label: _("triage.score_p3"), color: "text-p3", bg: "bg-p3", icon: "schedule" },
    P4: { label: _("triage.score_p4"), color: "text-p4", bg: "bg-p4", icon: "check_circle" },
  };
}

function getDurationOptions(_: (key: string) => string) {
  return [
    { label: _("triage.dur_0h"), desc: _("triage.dur_0h_desc") },
    { label: _("triage.dur_1h"), desc: _("triage.dur_1h_desc") },
    { label: _("triage.dur_6h"), desc: _("triage.dur_6h_desc") },
    { label: _("triage.dur_1d"), desc: _("triage.dur_1d_desc") },
    { label: _("triage.dur_3d"), desc: _("triage.dur_3d_desc") },
  ];
}

function getSeverityOptions(_: (key: string) => string) {
  return [
    { label: _("triage.sev_mild"), desc: _("triage.sev_mild_desc"), value: "mild" },
    { label: _("triage.sev_moderate"), desc: _("triage.sev_moderate_desc"), value: "moderate" },
    { label: _("triage.sev_severe"), desc: _("triage.sev_severe_desc"), value: "severe" },
    { label: _("triage.sev_very_severe"), desc: _("triage.sev_very_severe_desc"), value: "very_severe" },
  ];
}

function createMsg(role: "bot" | "user", content: string): ChatMessage {
  return { id: crypto.randomUUID(), role, content };
}

export function TriagePage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);

  const [step, setStep] = useState<TriageChatStep>("welcome");
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMsg("bot", _("triage.welcome_msg")),
  ]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [symptomInput, setSymptomInput] = useState("");
  const [duration, setDuration] = useState<string | null>(null);
  const [severity, setSeverity] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scoreMeta = getScoreMeta(_);
  const durationOptions = getDurationOptions(_);
  const severityOptions = getSeverityOptions(_);

  const { mutate, isPending, data: result } = useMutation({
    mutationFn: () => patientApi.triage({
      symptoms,
      additionalInfo: [`${_("triage.duration_label")} : ${duration}`, `${_("triage.severity_label")} : ${severity}`].join(". "),
    }),
    onSuccess: () => {
      setMessages((prev) => [...prev, createMsg("bot", _("triage.analysis_done"))]);
      setStep("result");
    },
    onError: () => {
      setMessages((prev) => [...prev, createMsg("bot", _("triage.error_msg"))]);
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const reset = () => {
    setStep("welcome");
    setMessages([createMsg("bot", _("triage.welcome_msg"))]);
    setSymptoms([]);
    setSymptomInput("");
    setDuration(null);
    setSeverity(null);
  };

  const addSymptom = () => {
    const t = symptomInput.trim();
    if (!t) return;
    setSymptoms((prev) => [...prev, t]);
    setMessages((prev) => [...prev, createMsg("user", t)]);
    setSymptomInput("");
  };

  const triageResult = result?.data;

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* Header */}
      <div className="flex-none flex items-center gap-3 pb-4 border-b border-border-subtle mb-4">
        <Link to={ROUTES.PATIENT_HOME} className="material-symbols-outlined text-on-surface-variant p-1 hover:text-primary transition-colors">arrow_back</Link>
        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shrink-0 ai-pulse-active">
          <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>neurology</span>
        </div>
        <div>
          <h1 className="text-headline-sm font-bold text-primary">{_("triage.title")}</h1>
          <p className="text-caption text-outline uppercase tracking-widest font-medium">{_("triage.subtitle")}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3.5 pr-1">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "bot" && (
              <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center mr-2.5 mt-1 shrink-0">
                <span className="material-symbols-outlined text-white text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>neurology</span>
              </div>
            )}
            <div className={`max-w-[85%] px-4 py-3 text-body-md leading-relaxed ${
              msg.role === "user"
                ? "bg-primary text-white rounded-2xl rounded-tr-none"
                : "bg-surface-white rounded-2xl rounded-tl-none shadow-sm border border-border-subtle"
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Résultat */}
        {step === "result" && triageResult && (
          <div className="space-y-4 py-2">
            <div className={`${scoreMeta[triageResult.score].bg} rounded-3xl p-6 text-center shadow-lg relative overflow-hidden`}>
              <div className="absolute inset-0 bg-white/[0.06]"
                style={{ backgroundImage: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.1) 0%, transparent 60%)" }} />
              <div className="relative">
                <div className="flex items-center justify-center gap-2.5 mb-2">
                  <span className="material-symbols-outlined text-3xl text-white/90" style={{ fontVariationSettings: "'FILL' 1" }}>{scoreMeta[triageResult.score].icon}</span>
                  <span className="text-5xl font-black text-white drop-shadow-lg">{triageResult.score}</span>
                </div>
                <p className="text-sm font-medium text-white/90 max-w-xs mx-auto">{scoreMeta[triageResult.score].label}</p>
              </div>
            </div>
            {triageResult.confidence < 0.7 && (
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-tertiary-container/10 border border-tertiary-container/20">
                <span className="material-symbols-outlined text-tertiary-container shrink-0 mt-0.5">info</span>
                <div className="text-sm text-on-tertiary-fixed-variant leading-relaxed">
                  <span className="font-bold">{_("triage.confidence_title")}</span> ({Math.round(triageResult.confidence * 100)} %). {_("triage.confidence_desc")}
                </div>
              </div>
            )}
            <div className="bg-surface-white rounded-2xl p-5 space-y-4 border border-border-subtle shadow-sm">
              <div>
                <p className="text-caption text-on-surface-variant uppercase tracking-wider font-semibold mb-2.5">{_("triage.symptoms_reported")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {triageResult.symptoms.map((s, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-primary/10 text-xs font-semibold text-primary border border-primary/10">{s}</span>
                  ))}
                </div>
              </div>
              <div className="border-t border-border-subtle pt-3.5">
                <p className="text-caption text-on-surface-variant uppercase tracking-wider font-semibold mb-1.5">{_("triage.recommendation")}</p>
                <p className="text-body-md text-on-surface leading-relaxed">{triageResult.recommendation}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link to={ROUTES.PATIENT_HOME}
                className="flex-1 h-11 rounded-full bg-surface border-2 border-border-subtle text-sm font-semibold flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-all active:scale-[0.97]">
                {_("triage.back_home")}
              </Link>
              <Link to={ROUTES.PATIENT_APPOINTMENTS}
                className="flex-1 h-11 rounded-full bg-primary text-white text-sm font-semibold flex items-center justify-center gap-1.5 hover:opacity-85 transition-all shadow-sm active:scale-[0.97]">
                {_("triage.book_appt")}
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </Link>
            </div>
          </div>
        )}

        {step === "result" && !triageResult && !isPending && (
          <div className="text-center py-10">
            <div className="w-14 h-14 rounded-2xl bg-error-container/30 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl text-error" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
            </div>
            <p className="text-body-md text-on-surface-variant mt-3 font-medium">{_("triage.error_title")}</p>
            <p className="text-caption text-on-surface-variant/60 mt-0.5">{_("triage.retry")}</p>
            <button onClick={reset} className="mt-4 h-10 px-5 rounded-full bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/15 active:scale-[0.97]">
              {_("triage.restart")}
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Contrôles */}
      <div className="flex-none border-t border-border-subtle pt-4 mt-3">
        {step === "welcome" && (
          <button onClick={() => { setStep("symptoms"); setMessages((prev) => [...prev, createMsg("bot", _("triage.symptom_ask"))]); }}
            className="w-full bg-primary text-white py-3.5 rounded-full text-sm font-bold shadow-sm hover:opacity-85 active:scale-[0.97] transition-all flex items-center justify-center gap-2">
            {_("triage.start")}
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        )}

        {step === "symptoms" && (
          <div className="space-y-3">
            {symptoms.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {symptoms.map((s, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-xs font-semibold text-primary border border-primary/10">
                    {s}
                    <button onClick={() => setSymptoms((prev) => prev.filter((_, j) => j !== i))} className="hover:text-primary/60 ml-0.5">&#10005;</button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2.5">
              <input value={symptomInput} onChange={(e) => setSymptomInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSymptom(); } }}
                placeholder={_("triage.symptom_placeholder")}
                className="flex-1 h-12 px-5 rounded-full border border-border-subtle text-body-md outline-none bg-surface-white focus:ring-2 focus:ring-surface-tint/20 transition-shadow" />
              <button onClick={addSymptom} disabled={!symptomInput.trim()}
                className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center disabled:opacity-40 hover:opacity-85 transition-all active:scale-95 shadow-sm">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
              </button>
            </div>
            {symptoms.length > 0 && (
              <button onClick={() => { setStep("duration"); setMessages((prev) => [...prev, createMsg("bot", _("triage.duration_title"))]); }}
                className="w-full py-3.5 bg-primary text-white font-bold rounded-full shadow-sm active:scale-[0.97] transition-all flex items-center justify-center gap-2 text-sm">
                {_("triage.next_count").replace("{count}", `${symptoms.length} ${symptoms.length > 1 ? _("triage.symptoms") : _("triage.symptom")}`)}
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </button>
            )}
          </div>
        )}

        {step === "duration" && (
          <div className="space-y-2">
            {durationOptions.map((opt) => (
              <button key={opt.label}
                onClick={() => { setDuration(opt.label); setMessages((prev) => [...prev, createMsg("user", opt.label)]); setStep("severity"); setTimeout(() => setMessages((prev) => [...prev, createMsg("bot", _("triage.severity_title"))]), 200); }}
                className="group w-full px-4 py-3.5 rounded-2xl bg-surface-container-low hover:bg-primary/[0.06] hover:border-primary/20 border border-transparent transition-all text-left flex items-center gap-3.5">
                <span className="w-5 h-5 rounded-full border-2 border-outline-variant/30 group-hover:border-primary/50 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-body-md font-semibold text-on-surface">{opt.label}</span>
                  <span className="text-caption text-on-surface-variant/70 block mt-0.5">{opt.desc}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === "severity" && (
          <div className="space-y-2">
            {severityOptions.map((opt) => (
              <button key={opt.value}
                onClick={() => { setSeverity(opt.value); setMessages((prev) => [...prev, createMsg("user", opt.label)]); setStep("confirmation"); setTimeout(() => setMessages((prev) => [...prev, createMsg("bot", _("triage.recap_title"))]), 200); }}
                className="w-full p-4 rounded-2xl border-2 text-left transition-all bg-surface-white border-border-subtle hover:border-primary/30 hover:shadow-sm active:scale-[0.98]">
                <span className="text-body-md font-bold">{opt.label}</span>
                <span className="text-caption text-on-surface-variant block mt-0.5">{opt.desc}</span>
              </button>
            ))}
          </div>
        )}

        {step === "confirmation" && (
          <div className="space-y-3.5">
            <div className="bg-surface-container-low rounded-2xl p-4 space-y-3 border border-border-subtle">
              <div className="flex items-start justify-between gap-3">
                <span className="text-caption text-on-surface-variant font-medium shrink-0">{_("triage.symptoms_label")}</span>
                <span className="text-body-md font-bold text-on-surface text-right">{symptoms.join(", ")}</span>
              </div>
              <div className="border-t border-border-subtle" />
              <div className="flex items-center justify-between">
                <span className="text-caption text-on-surface-variant font-medium">{_("triage.duration_label")}</span>
                <span className="text-body-md font-bold text-on-surface">{duration}</span>
              </div>
              <div className="border-t border-border-subtle" />
              <div className="flex items-center justify-between">
                <span className="text-caption text-on-surface-variant font-medium">{_("triage.severity_label")}</span>
                <span className="text-body-md font-bold text-on-surface">{severityOptions.find((o) => o.value === severity)?.label}</span>
              </div>
            </div>
            <button onClick={() => { setMessages((prev) => [...prev, createMsg("user", _("triage.confirm_send"))]); mutate(); }}
              disabled={isPending}
              className="w-full bg-primary text-white py-3.5 rounded-full text-sm font-bold shadow-sm hover:opacity-85 active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {isPending ? <><Spinner size="sm" /> {_("triage.analyzing")}</> : <>{_("triage.confirm_send")}<span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>send</span></>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
