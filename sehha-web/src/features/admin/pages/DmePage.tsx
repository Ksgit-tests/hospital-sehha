import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { ROUTES } from "../../../router/routes";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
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
  documents: [
    { name: "Ordonnance Ventoline.pdf", date: "10/06/2026", size: "245 Ko" },
    { name: "Compte-rendu IRM.pdf", date: "02/06/2026", size: "1.2 Mo" },
    { name: "Analyse sanguine.pdf", date: "25/05/2026", size: "890 Ko" },
    { name: "Compte-rendu consultation.pdf", date: "15/05/2026", size: "510 Ko" },
  ],
};

function GaugeBar({ label, value, unit, min, max, normalLow, normalHigh, _ }: {
  label: string; value: number; unit: string; min: number; max: number; normalLow: number; normalHigh: number; _: (k: string) => string;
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
        <div className="absolute h-full bg-primary/10" style={{ left: `${safeLeft}%`, width: `${safeWidth}%` }} />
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
  const { patientUuid } = useParams<{ patientUuid: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("vitals");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailConsultation, setDetailConsultation] = useState<{ date: string; doctor: string; specialty: string; diagnosis: string; notes: string } | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  const { data: patients, isLoading } = useQuery({
    queryKey: ["admin-patients"],
    queryFn: () => adminApi.getPatients({ search: patientUuid }),
    retry: false,
    staleTime: 30000,
  });
  const patientInfo = patients?.find(p => p.uuid === patientUuid);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2.5 py-20">
        <Spinner size="sm" />
        <span className="text-body-md text-on-surface-variant">Chargement...</span>
      </div>
    );
  }

  return (
    <div>
      {/* Back button + UUID */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(ROUTES.ADMIN_PATIENTS)}
          className="flex items-center gap-1 text-sm text-primary font-bold hover:underline"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          {_("admin.dme.back")}
        </button>
        <span className="text-xs text-outline font-mono">UUID : {patientUuid}</span>
      </div>

      {/* Identity Header Card */}
      <section className="mb-card-gap">
        <div className="bg-surface-white p-6 md:p-8 rounded-xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] border border-border-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-headline-sm font-bold border-4 border-primary/10">
                SL
              </div>
              <span className="absolute bottom-1 right-1 bg-green-500 w-5 h-5 rounded-full border-4 border-white" />
            </div>
            <div>
              <h1 className="text-headline-sm font-headline-sm text-primary">{patientInfo ? `${patientInfo.firstName} ${patientInfo.lastName}` : PATIENT_DATA.name}</h1>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2">
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">calendar_today</span> {patientInfo?.age ?? PATIENT_DATA.age} ans
                </span>
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">bloodtype</span> {PATIENT_DATA.bloodType}
                </span>
                <span className="flex items-center gap-1 text-label-md text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">verified_user</span> {PATIENT_DATA.insurance}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-6 py-3 rounded-full border border-primary text-primary font-bold hover:bg-primary/5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              {_("admin.dme.print")}
            </button>
            <button onClick={() => setShowDownloadModal(true)} className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-ai-gradient-start to-ai-gradient-end text-white font-bold shadow-lg hover:shadow-primary/20 transition-all active:scale-95">
              <span className="material-symbols-outlined text-[18px]">download</span>
              {_("admin.dme.download_pdf")}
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
              {PATIENT_DATA.chronicConditions.map((c) => <li key={c}>{c}</li>)}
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
                activeTab === tab.id ? "bg-surface-white text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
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
          <section className="grid grid-cols-1 md:grid-cols-4 gap-card-gap">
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
            <div className="bg-surface-white p-6 rounded-xl border border-border-subtle shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <span className="material-symbols-outlined">monitoring</span>
                <h2 className="text-label-md font-bold uppercase">{_("doctor.dme.section_latest_vitals")}</h2>
              </div>
              <div className="grid grid-cols-2 gap-4 flex-1">
                {PATIENT_DATA.vitals.map((v) => (
                  <div key={v.label} className="text-center p-2">
                    <p className="text-caption text-outline">{v.label}</p>
                    <p className="text-headline-sm font-bold text-primary">{v.value}<span className="text-body-md font-normal ml-1">{v.unit}</span></p>
                  </div>
                ))}
              </div>
            </div>
          </section>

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
                <button onClick={() => { setDetailConsultation(c); setShowDetailsModal(true); }} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">{_("doctor.view_details")}</button>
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
                    <span className={`px-2 py-0.5 text-caption font-bold rounded-full ${p.status === "active" ? "bg-p4/10 text-p4" : "bg-surface-container text-on-surface-variant"}`}>
                      {p.status === "active" ? _("doctor.dme.status_active") : _("doctor.dme.status_expired")}
                    </span>
                  </div>
                  <p className="font-bold text-on-surface">{p.doctor}</p>
                  <p className="text-sm text-on-surface-variant">{p.medications.join(", ")}</p>
                </div>
                <button onClick={() => setShowDownloadModal(true)} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:shadow-lg transition-all active:scale-95 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  {_("doctor.dme.pdf")}
                </button>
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
          </div>
        </div>
      )}

      {/* Documents Section (admin-specific) */}
      <div className="mt-card-gap">
        <div className="bg-surface-white rounded-xl border border-border-subtle shadow-sm">
          <div className="p-6 border-b border-outline-variant/10">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("admin.dme.documents_title")}</h2>
            <p className="text-sm text-on-surface-variant mt-1">{_("admin.dme.documents_subtitle")}</p>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {PATIENT_DATA.documents.map((doc) => (
              <div key={doc.name} className="p-4 flex items-center justify-between hover:bg-surface-container-low transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-variant-1 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">description</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface">{doc.name}</p>
                    <p className="text-xs text-on-surface-variant">{doc.date} — {doc.size}</p>
                  </div>
                </div>
                <button onClick={() => setShowDownloadModal(true)} className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:shadow-lg active:scale-95 transition-all flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">download</span>
                  {_("admin.dme.download")}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showDetailsModal && detailConsultation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowDetailsModal(false); setDetailConsultation(null); } }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.dme.consultation_details")}</h2>
              <button onClick={() => { setShowDetailsModal(false); setDetailConsultation(null); }}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">calendar_today</span>
                <span className="text-sm text-on-surface-variant">{_("doctor.dme.consultation_date")}</span>
                <span className="text-sm font-bold text-on-surface ml-auto">{detailConsultation.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">stethoscope</span>
                <span className="text-sm text-on-surface-variant">{_("doctor.dme.consultation_doctor")}</span>
                <span className="text-sm font-bold text-on-surface ml-auto">{detailConsultation.doctor}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">local_hospital</span>
                <span className="text-sm text-on-surface-variant">{_("doctor.dme.consultation_specialty")}</span>
                <span className="text-sm font-bold text-on-surface ml-auto">{detailConsultation.specialty}</span>
              </div>
              <div className="h-px bg-outline/20 my-2" />
              <div>
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1 block">{_("doctor.dme.diagnosis")}</label>
                <p className="text-sm font-medium text-on-surface bg-surface-container-low p-3 rounded-xl">{detailConsultation.diagnosis}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1 block">{_("doctor.dme.notes")}</label>
                <p className="text-sm text-on-surface-variant bg-surface-container-low p-3 rounded-xl">{detailConsultation.notes}</p>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => { setShowDetailsModal(false); setDetailConsultation(null); }}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.close")}</button>
            </div>
          </div>
        </div>
      )}

      {showDownloadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowDownloadModal(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.dme.download_document")}</h2>
              <button onClick={() => setShowDownloadModal(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <p className="text-sm text-on-surface-variant mb-4">{_("admin.dme.download_format_question")}</p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                <input type="radio" name="format" defaultChecked className="accent-primary" />
                <span className="text-sm font-medium text-on-surface">{_("admin.dme.format_pdf")}</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                <input type="radio" name="format" className="accent-primary" />
                <span className="text-sm font-medium text-on-surface">{_("admin.dme.format_excel")}</span>
              </label>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowDownloadModal(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => { setShowDownloadModal(false); toast.success(_("admin.dme.download_pdf") + " ✓"); }} className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("common.confirm")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
