import { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { doctorApi } from "../services/api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import { Spinner } from "../../../components/ui/Spinner";
import toast from "react-hot-toast";

const TABS = [
  { id: "vitals", labelKey: "doctor.dme.tab_vitals", icon: "monitoring" },
  { id: "consultations", labelKey: "doctor.dme.tab_consultations", icon: "stethoscope" },
  { id: "prescriptions", labelKey: "doctor.dme.tab_prescriptions", icon: "description" },
  { id: "allergies", labelKey: "doctor.dme.tab_allergies", icon: "warning" },
  { id: "history", labelKey: "doctor.dme.tab_history", icon: "history" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const PATIENT_DATA = {
  name: "Sophie Laurent",
  age: 34,
  bloodType: "A+",
  insurance: "CNAM - Couverture Totale",
  allergies: ["Pénicilline", "Arachides (Sévère)"],
  chronicConditions: ["Asthme modéré (traitement de fond)", "Hyperthyroïdie diagnostiquée en 2021"],
  medicalHistory: [
    { date: "Octobre 2023", label: "Bronchite aiguë" },
    { date: "Mai 2023", label: "Bilan annuel complet" },
    { date: "Janvier 2022", label: "Fracture radius gauche" },
  ],
  treatments: [
    { name: "Ventoline 100µg", dosage: "2 bouffées si besoin" },
    { name: "Levothyrox 50µg", dosage: "1 comprimé à jeun" },
  ],
  surgeries: [
    { name: "Appendicectomie", detail: "Hôpital Central, 2015" },
    { name: "Extraction dents de sagesse", detail: "Clinique du Parc, 2012" },
  ],
  vitals: [
    { label: "Poids", value: "62", unit: "kg" },
    { label: "Taille", value: "168", unit: "cm" },
    { label: "IMC", value: "21.9", unit: "" },
    { label: "Temp.", value: "36.7", unit: "°C" },
  ],
};

function GaugeBar({
  label,
  value,
  unit,
  min,
  max,
  normalLow,
  normalHigh,
  _,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  normalLow: number;
  normalHigh: number;
  _: (k: string) => string;
}) {
  const percent = ((value - min) / (max - min)) * 100;
  const safeLeft = ((normalLow - min) / (max - min)) * 100;
  const safeWidth = ((normalHigh - normalLow) / (max - min)) * 100;
  const isOutOfRange = value < normalLow || value > normalHigh;
  const barColor = isOutOfRange ? "bg-tertiary" : "bg-primary";

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <label className="text-label-md font-bold text-on-surface-variant uppercase tracking-wide">{label}</label>
        <div className="flex items-baseline gap-1">
          <span className={`text-headline-sm font-bold ${isOutOfRange ? "text-tertiary" : "text-primary"}`}>{value}</span>
          {unit && <span className="text-caption text-outline">{unit}</span>}
        </div>
      </div>
      <div className="relative h-2 bg-surface-variant-1 rounded-full overflow-hidden">
        <div className="absolute h-full bg-primary/10" style={{ left: `${safeLeft}%`, width: `${safeWidth}%`, borderLeft: "1px dashed rgba(0,78,71,0.3)", borderRight: "1px dashed rgba(0,78,71,0.3)" }} />
        <div className={`h-full rounded-full transition-all duration-1000 ${barColor}`} style={{ width: `${percent}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-outline px-1">
        <span>{_("doctor.dme.low")}</span>
        <span className="font-bold text-primary">Normal ({normalLow}-{normalHigh})</span>
        <span>{_("doctor.dme.high")}</span>
      </div>
    </div>
  );
}

export function DmePage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();

  const { patientUuid } = useParams<{ patientUuid: string }>();
  const [activeTab, setActiveTab] = useState<TabId>("vitals");
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showPrescribe, setShowPrescribe] = useState(false);
  const [showNewConsult, setShowNewConsult] = useState(false);

  const [prescriptionMedication, setPrescriptionMedication] = useState("");
  const [prescriptionDosage, setPrescriptionDosage] = useState("");
  const [prescriptionDuration, setPrescriptionDuration] = useState("");
  const [prescriptionInstructions, setPrescriptionInstructions] = useState("");
  const [medicationListening, setMedicationListening] = useState(false);
  const medicationRecRef = useRef<SpeechRecognition | null>(null);

  const { mutate: createPrescription, isPending: creatingPrescription } = useMutation({
    mutationFn: () => doctorApi.createPrescription({
      patientUuid: patientUuid!,
      medication: prescriptionMedication,
      dosage: prescriptionDosage,
      duration: prescriptionDuration,
      instructions: prescriptionInstructions,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dme", patientUuid] });
      setShowPrescribe(false);
      toast.success(_("doctor.dme.prescribe") + " ✓");
    },
    onError: () => toast.error(_("common.error")),
  });

  const handleMedicationSpeech = () => {
    if (medicationListening) {
      if (medicationRecRef.current) {
        medicationRecRef.current.stop();
        medicationRecRef.current = null;
      }
      setMedicationListening(false);
      return;
    }
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      toast.error("La reconnaissance vocale n'est pas supportée par ce navigateur.");
      return;
    }
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = locale === "fr" ? "fr-FR" : "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript.trim();
      setPrescriptionMedication((prev) => (prev ? prev + "; " + transcript : transcript));
    };

    recognition.onerror = () => {
      setMedicationListening(false);
      toast.error("Erreur de reconnaissance vocale.");
    };

    recognition.onend = () => {
      setMedicationListening(false);
    };

    medicationRecRef.current = recognition;
    recognition.start();
    setMedicationListening(true);
  };

  const [consultType, setConsultType] = useState("general");
  const [consultReason, setConsultReason] = useState("");
  const [consultNotes, setConsultNotes] = useState("");

  const { mutate: createConsultation, isPending: creatingConsultation } = useMutation({
    mutationFn: () => doctorApi.createConsultation(patientUuid!, {
      type: consultType,
      reason: consultReason,
      notes: consultNotes,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dme", patientUuid] });
      setShowNewConsult(false);
      toast.success(_("doctor.dme.new_consultation") + " ✓");
    },
    onError: () => toast.error(_("common.error")),
  });

  const { data: dme, isLoading } = useQuery({
    queryKey: ["dme", patientUuid],
    queryFn: () => doctorApi.getDme(patientUuid!),
    enabled: !!patientUuid,
    staleTime: 30000,
    retry: false,
  });

  const patient = dme?.patient || PATIENT_DATA;

  if (isLoading) {
    return (
      <div>
        <div className="mb-2 text-xs text-outline font-mono">
          {_("doctor.dme.patient_uuid")} <span className="text-primary font-bold">{patientUuid}</span>
        </div>
        <div className="flex items-center justify-center gap-2.5 py-20">
          <Spinner size="sm" />
          <span className="text-body-md text-on-surface-variant">{_("home.loading")}</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Patient UUID debug */}
      <div className="mb-2 text-xs text-outline font-mono">
        {_("doctor.dme.patient_uuid")} <span className="text-primary font-bold">{patientUuid}</span>
      </div>

      {/* Identity Header Card */}
      <section className="mb-card-gap">
        <div className="bg-surface-white p-6 md:p-8 rounded-xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] border border-border-subtle flex flex-col md:flex-row md:items-center justify-between gap-6 transition-transform hover:-translate-y-1">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-headline-sm font-bold border-4 border-primary/10">
                SL
              </div>
              <span className="absolute bottom-1 right-1 bg-green-500 w-5 h-5 rounded-full border-4 border-white" />
            </div>
            <div>
              <h1 className="text-headline-sm font-headline-sm text-primary">{patient?.firstName ? `${patient.firstName} ${patient.lastName}` : PATIENT_DATA.name}</h1>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2">
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">calendar_today</span> {patient?.firstName ? `${PATIENT_DATA.age} ans` : `${PATIENT_DATA.age} ans`}
                </span>
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">bloodtype</span> {PATIENT_DATA.bloodType} (Positif)
                </span>
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">verified_user</span> {PATIENT_DATA.insurance}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowEditProfile(!showEditProfile)} className="flex-1 md:flex-none px-6 py-3 rounded-full border border-primary text-primary font-bold hover:bg-primary/5 transition-colors">{_("doctor.dme.edit_profile")}</button>
            <button onClick={() => setShowAiAssistant(!showAiAssistant)} className="flex-1 md:flex-none px-6 py-3 rounded-full bg-gradient-to-r from-ai-gradient-start to-ai-gradient-end text-white font-bold shadow-lg hover:shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span> {_("doctor.dme.ai_assistant")}
            </button>
          </div>
        </div>
      </section>

      {/* Critical Alerts */}
      <section className="mb-card-gap">
        <div className="bg-error-container border-l-8 border-error p-6 rounded-xl flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-error font-bold mb-3">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
              <span className="text-label-md uppercase tracking-wider">{_("doctor.dme.critical_allergies")}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PATIENT_DATA.allergies.map((a) => (
                <span key={a} className="bg-white/60 text-error px-3 py-1 rounded-full text-label-md font-bold">{a}</span>
              ))}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-error font-bold mb-3">
              <span className="material-symbols-outlined">vital_signs</span>
              <span className="text-label-md uppercase tracking-wider">{_("doctor.dme.chronic_conditions")}</span>
            </div>
            <ul className="text-body-md text-on-error-container list-disc list-inside space-y-1">
              {PATIENT_DATA.chronicConditions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5 Tabs */}
      <div className="mb-card-gap">
        <div className="flex gap-1 bg-surface-container rounded-xl p-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-surface-white text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              {_(tab.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "vitals" && (
        <div className="space-y-card-gap">
          {/* Medical Summary Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-card-gap">
            {/* Historique */}
            <div className="bg-surface-white p-6 rounded-xl border border-border-subtle shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <span className="material-symbols-outlined">history</span>
                <h2 className="text-label-md font-bold uppercase">{_("doctor.dme.section_history")}</h2>
              </div>
              <div className="space-y-4 flex-1">
                {PATIENT_DATA.medicalHistory.map((h) => (
                  <div key={h.date} className="border-l-2 border-outline-variant pl-3">
                    <p className="text-caption text-outline">{h.date}</p>
                    <p className="text-body-md font-medium">{h.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Traitements */}
            <div className="bg-surface-white p-6 rounded-xl border border-border-subtle shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <span className="material-symbols-outlined">pill</span>
                <h2 className="text-label-md font-bold uppercase">{_("doctor.dme.section_treatments")}</h2>
              </div>
              <div className="space-y-3 flex-1">
                {PATIENT_DATA.treatments.map((t) => (
                  <div key={t.name} className="p-3 bg-surface-variant-1 rounded-lg">
                    <p className="text-body-md font-bold text-primary">{t.name}</p>
                    <p className="text-caption">{t.dosage}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Chirurgies */}
            <div className="bg-surface-white p-6 rounded-xl border border-border-subtle shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <span className="material-symbols-outlined">content_cut</span>
                <h2 className="text-label-md font-bold uppercase">{_("doctor.dme.section_surgeries")}</h2>
              </div>
              <div className="space-y-4 flex-1">
                {PATIENT_DATA.surgeries.map((s) => (
                  <div key={s.name}>
                    <p className="text-body-md font-medium">{s.name}</p>
                    <p className="text-caption text-outline">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Dernières Constantes */}
            <div className="bg-surface-white p-6 rounded-xl border border-border-subtle shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <span className="material-symbols-outlined">monitoring</span>
                <h2 className="text-label-md font-bold uppercase">{_("doctor.dme.section_latest_vitals")}</h2>
              </div>
              <div className="grid grid-cols-2 gap-4 flex-1">
                {PATIENT_DATA.vitals.map((v) => (
                  <div key={v.label} className="text-center p-2">
                    <p className="text-caption text-outline">{v.label}</p>
                    <p className="text-headline-sm font-bold text-primary">
                      {v.value}<span className="text-body-md font-normal ml-1">{v.unit}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Biometric Gauges */}
          <section className="bg-surface-white p-8 rounded-xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] border border-border-subtle">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-headline-sm font-headline-sm text-primary">{_("doctor.dme.section_biometric")}</h2>
              <span className="text-caption text-outline italic">{_("doctor.dme.last_update")}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              <GaugeBar label="Pression Systolique" value={118} unit="mmHg" min={60} max={200} normalLow={90} normalHigh={140} _={_} />
              <GaugeBar label="Fréquence Cardiaque" value={72} unit="bpm" min={40} max={160} normalLow={60} normalHigh={100} _={_} />
              <GaugeBar label="Saturation SpO2" value={98} unit="%" min={50} max={100} normalLow={95} normalHigh={100} _={_} />
              <GaugeBar label="Glucose (à jeun)" value={1.12} unit="g/L" min={0.3} max={2.5} normalLow={0.7} normalHigh={1.1} _={_} />
            </div>
          </section>
        </div>
      )}

      {activeTab === "consultations" && (
        <div className="bg-surface-white rounded-xl border border-border-subtle shadow-sm">
          <div className="p-6 border-b border-outline-variant/10">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("doctor.dme.consultation_history")}</h2>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {[
              { date: "15 Mars 2024", doctor: "Dr. Martin", specialty: "Cardiologie", diagnosis: "Hypertension légère", notes: "Suivi annuel recommandé" },
              { date: "02 Janvier 2024", doctor: "Dr. Petit", specialty: "Pneumologie", diagnosis: "Asthme stable", notes: "Poursuite traitement de fond" },
            ].map((c, i) => (
              <div key={i} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-caption text-outline">{c.date}</span>
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-caption font-bold rounded-full">{c.specialty}</span>
                  </div>
                  <p className="font-bold text-on-surface">{c.diagnosis}</p>
                  <p className="text-sm text-on-surface-variant">{c.doctor} — {c.notes}</p>
                </div>
                <button onClick={() => setShowDetails(!showDetails)} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                  {_("doctor.view_details")}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "prescriptions" && (
        <div className="bg-surface-white rounded-xl border border-border-subtle shadow-sm">
          <div className="p-6 border-b border-outline-variant/10">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("doctor.dme.active_prescriptions")}</h2>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {[
              { date: "10 Mars 2024", doctor: "Dr. Sehha", medications: ["Ventoline 100µg", "Levothyrox 50µg"], status: "active" },
              { date: "15 Décembre 2023", doctor: "Dr. Bernard", medications: ["Amoxicilline 500mg"], status: "expired" },
            ].map((p, i) => (
              <div key={i} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-caption text-outline">{p.date}</span>
                    <span className={`px-2 py-0.5 text-caption font-bold rounded-full ${
                      p.status === "active" ? "bg-p4/10 text-p4" : "bg-surface-container text-on-surface-variant"
                    }`}>
                      {p.status === "active" ? _( "doctor.dme.status_active" ) : _( "doctor.dme.status_expired" )}
                    </span>
                  </div>
                  <p className="font-bold text-on-surface">{p.doctor}</p>
                  <p className="text-sm text-on-surface-variant">{p.medications.join(", ")}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => alert("download")} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                    {_("doctor.dme.pdf")}
                  </button>
                  <button onClick={() => console.log("renew")} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:shadow-lg transition-all active:scale-95">
                    {_("doctor.dme.renew")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "allergies" && (
        <div className="bg-surface-white rounded-xl border border-border-subtle shadow-sm">
          <div className="p-6 border-b border-outline-variant/10">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("doctor.dme.allergies_intolerances")}</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-wrap gap-3 mb-6">
              {PATIENT_DATA.allergies.map((a) => (
                <span key={a} className="px-4 py-2 bg-error-container text-error rounded-full text-label-md font-bold">{a}</span>
              ))}
              <span className="px-4 py-2 bg-surface-variant-1 text-on-surface-variant rounded-full text-label-md">Lactose (Intolérance légère)</span>
            </div>
            <div className="bg-surface-container rounded-xl p-4">
              <p className="text-sm text-on-surface-variant">
                <span className="font-bold text-error">{_("doctor.dme.important_note")}</span> {_("doctor.dme.allergy_severe")}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="bg-surface-white rounded-xl border border-border-subtle shadow-sm">
          <div className="p-6 border-b border-outline-variant/10">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("doctor.dme.medical_history")}</h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-label-md font-bold uppercase text-primary mb-3">{_("doctor.dme.family_history")}</h3>
              <ul className="space-y-2 text-body-md text-on-surface-variant list-disc list-inside">
                <li>Père : Hypertension artérielle, diabète de type 2</li>
                <li>Mère : Cancer du sein (diagnostiqué à 55 ans)</li>
                <li>Frère : Asthme allergique</li>
              </ul>
            </div>
            <div>
              <h3 className="text-label-md font-bold uppercase text-primary mb-3">{_("doctor.dme.vaccinations")}</h3>
              <ul className="space-y-2 text-body-md text-on-surface-variant list-disc list-inside">
                <li>COVID-19 (Moderna) — 3 doses (2021-2022)</li>
                <li>Grippe saisonnière — 2023</li>
                <li>DTP — À jour</li>
              </ul>
            </div>
            <div>
              <h3 className="text-label-md font-bold uppercase text-primary mb-3">{_("doctor.dme.lifestyle")}</h3>
              <ul className="space-y-2 text-body-md text-on-surface-variant list-disc list-inside">
                <li>Non-fumeuse</li>
                <li>Activité physique modérée (marche 30 min/jour)</li>
                <li>Régime alimentaire équilibré</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 md:bottom-8 left-0 right-0 z-40 px-gutter-mobile md:px-0 md:ml-64 pointer-events-none">
        <div className="max-w-4xl mx-auto bg-surface/90 backdrop-blur-xl border border-outline-variant/30 md:rounded-full shadow-2xl p-2 sm:p-3 flex flex-wrap items-center justify-center sm:justify-between gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 pl-4">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
            <span className="text-label-md font-bold text-primary hidden sm:block">{_("doctor.dme.action_bar")}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { window.print(); }} className="hidden md:flex items-center gap-2 px-5 py-3 text-on-surface-variant hover:bg-surface-container rounded-full transition-all text-label-md font-bold">
              <span className="material-symbols-outlined">print</span> {_("doctor.dme.print")}
            </button>
            <button onClick={() => setShowPrescribe(!showPrescribe)} className="flex items-center gap-2 px-6 py-3 bg-surface-white border border-primary text-primary hover:bg-primary/5 rounded-full transition-all text-label-md font-bold">
              <span className="material-symbols-outlined">description</span> {_("doctor.dme.prescribe")}
            </button>
            <button onClick={() => setShowNewConsult(!showNewConsult)} className="flex items-center gap-2 px-6 py-3 bg-primary text-white hover:shadow-xl rounded-full transition-all text-label-md font-bold whitespace-nowrap">
              <span className="material-symbols-outlined">add_circle</span> {_("doctor.dme.new_consultation")}
            </button>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowEditProfile(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.dme.edit_profile")}</h2>
              <button onClick={() => setShowEditProfile(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.name")}</label>
                <input type="text" defaultValue={PATIENT_DATA.name} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{"Groupe sanguin"}</label>
                <input type="text" defaultValue={PATIENT_DATA.bloodType} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.insurance")}</label>
                <input type="text" defaultValue={PATIENT_DATA.insurance} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowEditProfile(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("doctor.dme.cancel")}</button>
              <button onClick={() => { setShowEditProfile(false); toast.success(_("common.saved")); }}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("doctor.dme.save")}</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Modal */}
      {showAiAssistant && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAiAssistant(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.dme.ai_assistant")}</h2>
              </div>
              <button onClick={() => setShowAiAssistant(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto min-h-[200px] p-3 bg-surface-container-low rounded-2xl mb-4">
              <div className="bg-primary/10 rounded-2xl p-3 max-w-[80%]">
                <p className="text-sm text-on-surface">{_("doctor.dme.ai_welcome")}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <input type="text" placeholder={_("doctor.dme.ai_placeholder")}
                className="flex-1 px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              <button className="px-5 py-2.5 rounded-xl bg-primary text-white font-medium hover:opacity-85 transition-all">
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Consultation Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowDetails(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.view_details")}</h2>
              <button onClick={() => setShowDetails(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-surface-container-low rounded-2xl">
                <p className="text-caption text-on-surface-variant">{_("doctor.dme.date")}</p>
                <p className="font-bold text-on-surface">15 Mars 2024</p>
              </div>
              <div className="p-4 bg-surface-container-low rounded-2xl">
                <p className="text-caption text-on-surface-variant">{_("doctor.dme.doctor")}</p>
                <p className="font-bold text-on-surface">Dr. Martin — Cardiologie</p>
              </div>
              <div className="p-4 bg-surface-container-low rounded-2xl">
                <p className="text-caption text-on-surface-variant">{_("doctor.dme.diagnosis")}</p>
                <p className="font-bold text-on-surface">Hypertension légère</p>
              </div>
              <div className="p-4 bg-surface-container-low rounded-2xl">
                <p className="text-caption text-on-surface-variant">{_("doctor.dme.notes")}</p>
                <p className="text-body-md text-on-surface-variant">Suivi annuel recommandé. Patient stable sous traitement.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prescribe Modal */}
      {showPrescribe && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPrescribe(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.dme.new_prescription")}</h2>
              <button onClick={() => setShowPrescribe(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.medication")}</label>
                <div className="flex gap-2">
                  <input type="text" value={prescriptionMedication} onChange={(e) => setPrescriptionMedication(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  <button type="button" onClick={handleMedicationSpeech}
                    className={`px-3 py-2.5 rounded-xl border transition-all flex items-center gap-1.5 ${medicationListening ? "bg-tertiary text-white border-tertiary" : "bg-surface text-on-surface-variant border-border-subtle hover:bg-surface-container-low"}`}>
                    <span className="material-symbols-outlined text-sm">{medicationListening ? "stop" : "mic"}</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.dosage")}</label>
                <input type="text" value={prescriptionDosage} onChange={(e) => setPrescriptionDosage(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.duration")}</label>
                <input type="text" value={prescriptionDuration} onChange={(e) => setPrescriptionDuration(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.instructions")}</label>
                <textarea rows={3} value={prescriptionInstructions} onChange={(e) => setPrescriptionInstructions(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
              </div>
              <div className="pt-2 border-t border-border-subtle">
                <p className="text-label-md font-bold text-on-surface-variant mb-2">{_("doctor.dme.current_treatments")}</p>
                {PATIENT_DATA.treatments.map((t) => (
                  <div key={t.name} className="flex items-center gap-2 py-1.5">
                    <span className="material-symbols-outlined text-sm text-primary">pill</span>
                    <span className="text-sm text-on-surface">{t.name}</span>
                    <span className="text-xs text-on-surface-variant">— {t.dosage}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowPrescribe(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("doctor.dme.cancel")}</button>
              <button onClick={() => createPrescription()} disabled={creatingPrescription || !prescriptionMedication}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">{creatingPrescription ? _("home.loading") : _("doctor.dme.prescribe")}</button>
            </div>
          </div>
        </div>
      )}

      {/* New Consultation Modal */}
      {showNewConsult && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowNewConsult(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.dme.new_consultation")}</h2>
              <button onClick={() => setShowNewConsult(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.consult_type")}</label>
                <select value={consultType} onChange={(e) => setConsultType(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="general">{_("doctor.dme.consult_general")}</option>
                  <option value="specialist">{_("doctor.dme.consult_specialist")}</option>
                  <option value="emergency">{_("doctor.dme.consult_emergency")}</option>
                </select>
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.reason")}</label>
                <textarea rows={3} value={consultReason} onChange={(e) => setConsultReason(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
              </div>
              <div>
                <label className="text-label-md font-bold text-on-surface-variant block mb-1">{_("doctor.dme.notes")}</label>
                <textarea rows={3} value={consultNotes} onChange={(e) => setConsultNotes(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowNewConsult(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("doctor.dme.cancel")}</button>
              <button onClick={() => createConsultation()} disabled={creatingConsultation || !consultReason}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">{creatingConsultation ? _("home.loading") : _("doctor.dme.create")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
