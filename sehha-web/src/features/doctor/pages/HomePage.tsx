import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ROUTES } from "../../../router/routes";
import { doctorApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

export function HomePage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [isRecording, setIsRecording] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [slotDate, setSlotDate] = useState("");
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [slotType, setSlotType] = useState("consultation");
  const waveformRef = useRef<HTMLDivElement>(null);
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: kpis, isLoading: loadingKpis } = useQuery({
    queryKey: ["doctor-kpis"],
    queryFn: () => doctorApi.getDashboardKpis(),
    staleTime: 30000,
    retry: false,
  });

  const { data: queueData } = useQuery({
    queryKey: ["doctor-queue"],
    queryFn: () => doctorApi.getQueue(),
    staleTime: 15000,
    retry: false,
  });

  const { mutate: addSlot, isPending: addingSlot } = useMutation({
    mutationFn: () => doctorApi.createAgendaSlot({ date: slotDate, startTime: slotStart, endTime: slotEnd, type: slotType }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["doctor-agenda"] }); setShowAddSlot(false); toast.success(_("common.saved")); },
    onError: () => toast.error(_("common.error")),
  });

  useEffect(() => {
    const bars = document.querySelectorAll(".waveform-bar");
    bars.forEach((bar) => {
      (bar as HTMLElement).style.height = Math.random() * 20 + 5 + "px";
      (bar as HTMLElement).style.animationDuration =
        Math.random() * 0.5 + 0.8 + "s";
    });

    const interval = setInterval(() => {
      const table = document.querySelector("table");
      if (table) {
        table.classList.add("opacity-50");
        setTimeout(() => {
          table.classList.remove("opacity-50");
        }, 300);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      autoRefreshRef.current = setInterval(() => {
        const table = document.querySelector("table");
        if (table) {
          table.classList.add("opacity-50");
          setTimeout(() => table.classList.remove("opacity-50"), 300);
        }
      }, 10000);
    } else {
      if (autoRefreshRef.current) {
        clearInterval(autoRefreshRef.current);
        autoRefreshRef.current = null;
      }
    }
    return () => {
      if (autoRefreshRef.current) {
        clearInterval(autoRefreshRef.current);
        autoRefreshRef.current = null;
      }
    };
  }, [autoRefresh]);

  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startListening = () => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      toast.error("La reconnaissance vocale n'est pas supportée par ce navigateur.");
      return;
    }
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = locale === "fr" ? "fr-FR" : "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript + " ";
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      if (final) setTranscript((prev) => prev + final);
      setInterimTranscript(interim);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      toast.error("Erreur de reconnaissance vocale.");
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
    setInterimTranscript("");
  };

  const handleMicClick = () => {
    if (isRecording) {
      stopListening();
    } else {
      startListening();
    }
  };

  const clearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
  };

  return (
    <div className="grid grid-cols-12 gap-card-gap">
      {/* KPI Section */}
      <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-card-gap">
        {loadingKpis ? (
          <div className="col-span-3 flex items-center justify-center gap-2.5 py-14">
            <Spinner size="sm" />
            <span className="text-body-md text-on-surface-variant">{_("home.loading")}</span>
          </div>
        ) : (kpis || [
          { label: _("doctor.home.kpi_today"), value: "12", icon: "event_note", color: "primary" },
          { label: _("doctor.home.kpi_waiting"), value: "8", icon: "hourglass_empty", color: "secondary" },
          { label: _("doctor.home.kpi_emergencies"), value: "3", icon: "warning", color: "tertiary" },
        ]).map((kpi, idx) => (
          <div
            key={idx}
            className={`fade-in p-6 rounded-3xl shadow-sm border flex items-center justify-between hover:shadow-md transition-all active:scale-[0.98] cursor-default ${
              kpi.color === "tertiary"
                ? "bg-tertiary/5 border-tertiary/20"
                : "bg-surface-white border-outline-variant/10"
            }`}
            style={{ animationDelay: `${0.1 * (idx + 1)}s` }}
          >
            <div>
              <p className={`text-caption font-medium uppercase tracking-wider ${
                kpi.color === "tertiary" ? "text-tertiary font-bold" : "text-on-surface-variant"
              }`}>{kpi.label}</p>
              <h3 className={`text-headline-md font-headline-md mt-1 ${
                kpi.color === "tertiary" ? "text-tertiary" : "text-on-surface"
              }`}>{kpi.value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              kpi.color === "primary"
                ? "bg-primary/10 text-primary"
                : kpi.color === "secondary"
                  ? "bg-secondary-container/30 text-secondary"
                  : "bg-tertiary/10 text-tertiary"
            }`}>
              <span className="material-symbols-outlined">{kpi.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Table Section */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-card-gap">
        <div className="fade-in bg-surface-white rounded-3xl shadow-sm border border-outline-variant/10 overflow-hidden" style={{ animationDelay: "0.4s" }}>
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-outline-variant/10">
            <h2 className="text-headline-sm font-headline-sm text-on-surface">{_("doctor.home.title")}</h2>
            <div className="flex gap-2 items-center flex-wrap">
              <span onClick={() => setShowFilters(!showFilters)} className="px-3 py-1 bg-surface-container rounded-full text-caption font-bold text-on-surface-variant cursor-pointer hover:bg-surface-container-high transition-colors">{_("doctor.filters")}</span>
              <span onClick={() => setAutoRefresh(!autoRefresh)} className="px-3 py-1 bg-primary/10 rounded-full text-caption font-bold text-primary cursor-pointer hover:bg-primary/20 transition-colors">{_("doctor.auto_refresh")}</span>
              {autoRefresh && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-success/10 text-success text-caption font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  Auto-refresh ON
                </span>
              )}
            </div>
          </div>
          {showFilters && (
            <div className="bg-surface-white rounded-2xl p-4 border border-border-subtle shadow-sm mx-6 my-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input type="text" placeholder={_("doctor.search_patient")} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:border-primary transition-colors" />
                <select className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors">
                  <option value="">{_("doctor.status_all")}</option>
                  <option value="waiting">{_("doctor.status_waiting")}</option>
                  <option value="consultation">{_("doctor.status_consultation")}</option>
                  <option value="done">{_("doctor.status_done")}</option>
                </select>
                <div className="flex items-center gap-3 flex-wrap">
                  {["P1", "P2", "P3", "P4"].map((p) => (
                    <label key={p} className="flex items-center gap-1.5 text-sm text-on-surface cursor-pointer">
                      <input type="checkbox" className="accent-primary w-4 h-4" />
                      {p}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[650px]">
              <thead className="bg-surface-container-low text-on-surface-variant text-label-md">
                <tr>
                  <th className="px-6 py-4 font-semibold">{_("doctor.patient_name")}</th>
                  <th className="px-6 py-4 font-semibold">{_("doctor.score")}</th>
                  <th className="px-6 py-4 font-semibold">{_("doctor.reason")}</th>
                  <th className="px-6 py-4 font-semibold">{_("doctor.wait_time")}</th>
                  <th className="px-6 py-4 font-semibold text-right">{_("doctor.action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {(queueData || [
                  { uuid: "a1b2c3d4", name: "Jean Dupont", initials: "JD", score: "P1", reason: "Douleurs thoraciques aiguës", time: "04 min", priority: "error" },
                  { uuid: "e5f6g7h8", name: "Marie Lefebvre", initials: "ML", score: "P2", reason: "Fièvre persistante (39.5°)", time: "15 min", priority: "orange" },
                  { uuid: "i9j0k1l2", name: "Pierre Bertrand", initials: "PB", score: "P3", reason: "Renouvellement ordonnance", time: "45 min", priority: "yellow" },
                  { uuid: "m3n4o5p6", name: "Sophie Robert", initials: "SR", score: "P4", reason: "Contrôle post-opératoire", time: "58 min", priority: "green" },
                ]).map((patient, idx) => (
                  <tr key={idx} className={`hover:bg-surface-container-low transition-all group cursor-default ${
                    idx === 0 ? "animate-pulse-coral border-l-4 border-tertiary" : "border-l-4 border-transparent"
                  }`}>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-caption font-bold transition-transform group-hover:scale-110 ${
                          idx === 0 ? "bg-p1/10 text-p1" : idx === 1 ? "bg-p2/10 text-p2" : idx === 2 ? "bg-p3/10 text-p3" : "bg-p4/10 text-p4"
                        }`}>{patient.initials}</div>
                        <span className="font-bold text-on-surface">{patient.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-caption font-bold text-white ${
                        idx === 0 ? "bg-p1" : idx === 1 ? "bg-p2" : idx === 2 ? "bg-p3" : "bg-p4"
                      }`}>{patient.score}</span>
                    </td>
                    <td className="px-6 py-5 text-on-surface-variant text-body-md">{patient.reason}</td>
                    <td className="px-6 py-5">
                      <span className={`flex items-center gap-1 ${idx === 0 ? "text-tertiary font-bold" : "text-on-surface-variant"}`}>
                        <span className="material-symbols-outlined text-sm">schedule</span>
                        {patient.time}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => navigate(ROUTES.DOCTOR_DME.replace(":patientUuid", patient.uuid))}
                        className={`px-4 py-2 rounded-xl text-label-md font-bold hover:shadow-lg active:scale-95 transition-all ${
                        idx === 0 ? "bg-primary text-on-primary" : "bg-surface-container-highest text-on-surface hover:bg-outline-variant"
                      }`}>{_("doctor.view_dme")}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-card-gap">
        {/* AI Voice Assistant Widget */}
        <div className="fade-in bg-white/40 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-lg relative overflow-hidden group" style={{ animationDelay: "0.5s" }}>
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all"></div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary-container rounded-full flex items-center justify-center text-on-primary-container">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <h3 className="font-headline-sm text-on-surface text-lg">{_("doctor.home.assistant_title")}</h3>
          </div>
          <div className="bg-surface-white/60 rounded-2xl p-4 mb-6 border border-white/80 min-h-[100px]">
            {transcript || interimTranscript ? (
              <div className="max-h-32 overflow-y-auto">
                <p className="text-label-md text-on-surface whitespace-pre-wrap">
                  {transcript}
                  {interimTranscript && (
                    <span className="text-on-surface-variant/60">{interimTranscript}</span>
                  )}
                </p>
              </div>
            ) : (
              <>
                <p className="text-label-md text-on-surface-variant mb-4 italic">
                  {isRecording
                    ? _( "doctor.home.assistant_listening" )
                    : _( "doctor.home.assistant_idle" )}
                </p>
                <div ref={waveformRef} className="flex items-end justify-center gap-1 h-10 mb-2">
                  {[0.1, 0.3, 0.2, 0.5, 0.4, 0.1, 0.6, 0.2].map((delay, i) => (
                    <div key={i} className={`waveform-bar w-1 bg-primary rounded-full ${isRecording ? "recording" : ""}`} style={{ animationDelay: `${delay}s` }}></div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={handleMicClick} className={`flex-1 py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-md hover:scale-[1.02] active:scale-95 transition-all ${isRecording ? "bg-tertiary animate-pulse-coral" : "bg-primary"}`}>
              <span className="material-symbols-outlined text-sm">{isRecording ? "stop" : "mic"}</span>
              {isRecording ? _( "doctor.home.assistant_stop" ) : _( "doctor.home.assistant_speak" )}
            </button>
            {transcript && (
              <button onClick={clearTranscript} className="px-4 py-3 rounded-xl bg-surface-white/80 text-on-surface border border-outline-variant/30 hover:bg-white active:scale-95 transition-all" title={_("common.cancel")}>
                <span className="material-symbols-outlined">close</span>
              </button>
            )}
          </div>
          {transcript && (
            <button className="w-full mt-3 py-2.5 rounded-xl bg-primary/10 text-primary font-bold text-label-md hover:bg-primary/20 active:scale-95 transition-all flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">edit_note</span>
              {"Créer une note clinique"}
            </button>
          )}
        </div>

        {/* Mini Agenda */}
        <div className="fade-in bg-surface-white p-6 rounded-3xl shadow-sm border border-outline-variant/10" style={{ animationDelay: "0.6s" }}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline-sm text-on-surface text-lg">{_("doctor.home.agenda_today")}</h3>
            <button onClick={() => navigate(ROUTES.DOCTOR_AGENDA)} className="text-primary font-bold text-caption hover:underline transition-all">{_("common.view_all")}</button>
          </div>
          <div className="space-y-4">
            {[
              { time: "14:30", title: "Consultation Video", patient: "Léa Durand - Suivi", color: "bg-primary" },
              { time: "15:15", title: "Examen Clinique", patient: "Marc Ouellet - Nouveau", color: "bg-secondary", highlighted: true },
              { time: "16:00", title: "Réunion Staff", patient: "Bloc Opératoire B", color: "bg-tertiary" },
            ].map((agenda, idx) => (
              <div key={idx} onClick={() => navigate(ROUTES.DOCTOR_AGENDA)} className={`flex gap-4 p-3 rounded-2xl transition-all group cursor-pointer active:scale-[0.98] ${
                agenda.highlighted
                  ? "bg-surface-container-low border border-outline-variant/10 hover:shadow-sm"
                  : "hover:bg-surface-container-low border border-transparent hover:border-outline-variant/20"
              }`}>
                <div className="text-center min-w-[50px]">
                  <p className="text-label-md font-black text-on-surface">{agenda.time}</p>
                </div>
                <div className="flex-1">
                  <p className="text-label-md font-bold text-on-surface group-hover:text-primary transition-colors">{agenda.title}</p>
                  <p className="text-caption text-on-surface-variant">{agenda.patient}</p>
                </div>
                <div className="flex items-center">
                  <span className={`w-2 h-2 rounded-full ${agenda.color}`}></span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setShowAddSlot(!showAddSlot)} className="w-full mt-6 py-3 border-2 border-dashed border-outline-variant/50 rounded-2xl text-on-surface-variant font-bold text-label-md hover:bg-surface-container hover:border-primary/50 transition-all active:scale-95 flex items-center justify-center gap-2">
            <span className="material-symbols-outlined">add</span>
            {_("doctor.home.add_slot")}
          </button>
        </div>
      </div>

      {showAddSlot && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddSlot(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.home.add_slot")}</h2>
              <button onClick={() => setShowAddSlot(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.date")}</label>
                <input type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.start_time")}</label>
                  <input type="time" value={slotStart} onChange={(e) => setSlotStart(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.end_time")}</label>
                  <input type="time" value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.type")}</label>
                <select value={slotType} onChange={(e) => setSlotType(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors">
                  <option value="consultation">{_("doctor.agenda.type_presentiel")}</option>
                  <option value="teleconsultation">{_("doctor.agenda.type_video")}</option>
                  <option value="urgence">{_("doctor.emergency")}</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowAddSlot(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => addSlot()} disabled={addingSlot || !slotDate || !slotStart}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">{addingSlot ? _("home.loading") : _("common.submit")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
