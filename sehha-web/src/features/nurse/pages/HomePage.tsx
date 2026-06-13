import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import { ROUTES } from "../../../router/routes";
import { nurseApi } from "../services/api";
import toast from "react-hot-toast";

export function HomePage() {
  const navigate = useNavigate();
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();

  const { mutate: validateTriage } = useMutation({
    mutationFn: (uuid: string) => nurseApi.validateTriage(uuid, { approved: true }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["nurse-triage-queue"] }); toast.success(_("nurse.valider") + " ✓"); },
  });

  const { data: kpis } = useQuery({
    queryKey: ["nurse-kpis"],
    queryFn: () => nurseApi.getDashboardKpis(),
    staleTime: 30000,
    retry: false,
  });

  const { data: beds } = useQuery({
    queryKey: ["nurse-beds"],
    queryFn: () => nurseApi.getBedsCapacity(),
    staleTime: 30000,
    retry: false,
  });

  const { data: triageQueue } = useQuery({
    queryKey: ["nurse-triage-queue"],
    queryFn: () => nurseApi.getTriageQueue(),
    staleTime: 15000,
    retry: false,
  });

  const KPI_CARDS = (kpis && kpis.length > 0 ? kpis : [
    { labelKey: "nurse.home.kpi_waiting", value: "8", icon: "group", color: "primary" },
    { labelKey: "nurse.home.kpi_beds", value: "23", icon: "hotel", color: "secondary" },
    { labelKey: "nurse.home.kpi_emergencies", value: "3", icon: "warning", color: "tertiary" },
  ]) as Array<{ labelKey: string; value: string; icon: string; color: string }>;

  const BED_SERVICES = beds && beds.length > 0 ? beds.map(b => ({
    name: b.service,
    total: b.totalBeds,
    occupied: b.occupiedBeds,
    badge: b.occupancyRate >= 0.9 ? "Saturé" : b.occupancyRate >= 0.7 ? "Optimal" : "Disponible",
    badgeClass: b.occupancyRate >= 0.9 ? "bg-error-container text-on-error-container" : b.occupancyRate >= 0.7 ? "bg-primary-fixed text-on-primary-fixed-variant" : "bg-secondary-container text-on-secondary-container",
    barColor: b.occupancyRate >= 0.9 ? "bg-tertiary-container" : b.occupancyRate >= 0.7 ? "bg-primary" : "bg-secondary",
    badgeKey: "",
  })) : [
    { name: "Urgences", total: 20, occupied: 18, badgeKey: "nurse.home.kpi_emergencies", badgeClass: "bg-error-container text-on-error-container", barColor: "bg-tertiary-container" },
    { name: "Cardiologie", total: 15, occupied: 12, badge: "Optimal", badgeClass: "bg-primary-fixed text-on-primary-fixed-variant", barColor: "bg-primary" },
    { name: "Réanimation", total: 10, occupied: 10, badge: "Saturé", badgeClass: "bg-error-container text-on-error-container", barColor: "bg-error" },
    { name: "Chirurgie", total: 40, occupied: 24, badge: "Disponible", badgeClass: "bg-secondary-container text-on-secondary-container", barColor: "bg-secondary" },
  ];

  const TRIAGE_PATIENTS = triageQueue && triageQueue.length > 0
    ? triageQueue.slice(0, 5).map(t => ({
        initials: `${t.patient.firstName[0]}${t.patient.lastName[0]}`,
        name: `${t.patient.firstName} ${t.patient.lastName}`,
        age: 0,
        gender: "",
        reason: t.symptoms?.join(", ") || "",
        time: t.waitMinutes ? `${t.waitMinutes} min` : "",
        score: t.score,
        scoreClass: t.score === "P1" ? "bg-p1/10 text-p1 border-p1/20" : t.score === "P2" ? "bg-p2/10 text-p2 border-p2/20" : t.score === "P3" ? "bg-p3/10 text-p3 border-p3/20" : "bg-p4/10 text-p4 border-p4/20",
        uuid: t.uuid,
      }))
    : [
    { initials: "JD", name: "Jean Dupont", age: 65, gender: "H", reason: "Douleur thoracique atypique", time: "12 min", score: "P2", scoreClass: "bg-p2/10 text-p2 border-p2/20" },
    { initials: "ML", name: "Marie Lefebvre", age: 28, gender: "F", reason: "Fièvre persistante 39.5°C", time: "25 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20" },
    { initials: "PB", name: "Pierre Bertrand", age: 72, gender: "H", reason: "Essoufflement soudain", time: "08 min", score: "P1", scoreClass: "bg-p1/10 text-p1 border-p1/20" },
  ];

  return (
    <div className="space-y-card-gap">
      {/* Header */}
      <div>
        <h1 className="text-headline-sm font-headline-sm font-bold text-primary">{_("nurse.home.title")} — {_("nurse.home.ward")}</h1>
        <p className="text-sm text-on-surface-variant break-words">Lundi 14 Octobre, 08:45 AM</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-card-gap">
        {KPI_CARDS.map((kpi) => (
          <div
            key={kpi.labelKey}
            className="bg-surface-white p-6 rounded-3xl shadow-sm border border-border-subtle flex items-center justify-between hover:shadow-md transition-all"
          >
            <div>
              <p className="text-caption font-medium uppercase tracking-wider text-on-surface-variant">{_(kpi.labelKey)}</p>
              <h3 className={`text-headline-md font-headline-md mt-1 ${kpi.color === "tertiary" ? "text-tertiary" : "text-on-surface"}`}>{kpi.value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              kpi.color === "primary" ? "bg-primary/10 text-primary" : kpi.color === "secondary" ? "bg-secondary-container/30 text-secondary" : "bg-tertiary/10 text-tertiary"
            }`}>
              <span className="material-symbols-outlined">{kpi.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Bed Capacity Section */}
      <section>
        <div className="flex items-center justify-between mb-card-gap">
          <h2 className="text-headline-sm font-headline-sm text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">hotel</span>
            {_("nurse.home.bed_capacity")}
          </h2>
          <button onClick={() => navigate(ROUTES.NURSE_BEDS)} className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
            {_("nurse.home.room_details")}
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-card-gap">
          {BED_SERVICES.map((svc) => {
            const pct = Math.round((svc.occupied / svc.total) * 100);
            return (
              <div key={svc.name} className="bg-surface-white p-6 rounded-3xl shadow-sm border border-border-subtle hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-on-surface-variant font-bold text-sm">{svc.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-bold ${svc.badgeClass}`}>{svc.badge}</span>
                </div>
                <div className="flex items-end justify-between mb-2">
                  <span className="text-4xl font-bold text-primary">
                    {svc.occupied}<span className="text-lg text-on-surface-variant font-medium">/{svc.total}</span>
                  </span>
                  <span className="text-on-surface-variant text-sm mb-1">{pct}% {_("nurse.home.occupied")}</span>
                </div>
                <div className="w-full bg-surface-container h-3 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${svc.barColor}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Triage Queue Preview */}
      <section>
        <div className="flex items-center justify-between mb-card-gap">
          <h2 className="text-headline-sm font-headline-sm text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">assignment_late</span>
            {_("nurse.home.triage_queue")}
          </h2>
          <span className="bg-white/50 border border-border-subtle px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" /> {TRIAGE_PATIENTS.length} {_("nurse.home.waiting")}
          </span>
        </div>
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-surface-container-low border-b border-border-subtle">
                <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.patient")}</th>
                <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.reason")}</th>
                <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.wait_time")}</th>
                <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.score")}</th>
                <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.action")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {TRIAGE_PATIENTS.map((p) => (
                <tr key={p.name} className="hover:bg-surface-container-lowest transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center font-bold text-primary">{p.initials}</div>
                      <div>
                        <p className="font-bold text-on-surface">{p.name}</p>
                        <p className="text-xs text-on-surface-variant">{p.age} ans • {p.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-on-surface-variant">{p.reason}</td>
                  <td className="px-6 py-5">
                    <span className="font-bold text-tertiary">{p.time}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${p.scoreClass}`}>{p.score}</span>
                  </td>
                  <td className="px-6 py-5">
                    <button onClick={() => p.uuid ? validateTriage(p.uuid) : toast.success(_("nurse.valider") + " ✓")} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all">
                      {_("nurse.valider")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
