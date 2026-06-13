import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ROUTES } from "../../../router/routes";
import { doctorApi } from "../services/api";
import { useSearchStore } from "../../../stores/searchStore";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

export function QueuePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const { query } = useSearchStore();

  const { data: queue } = useQuery({
    queryKey: ["doctor-queue"],
    queryFn: () => doctorApi.getQueue(),
    staleTime: 10000,
    retry: false,
  });

  const { mutate: takeCharge } = useMutation({
    mutationFn: (uuid: string) => doctorApi.takeCharge(uuid),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["doctor-queue"] }); toast.success(_("doctor.take_charge") + " ✓"); },
  });

  const QUEUE = queue || [
    { uuid: "a1b2c3d4", initials: "JD", name: "Jean Dupont", age: 65, reason: "Douleurs thoraciques aiguës", time: "04 min", score: "P1", scoreClass: "bg-p1/10 text-p1 border-p1/20" },
    { uuid: "e5f6g7h8", initials: "ML", name: "Marie Lefebvre", age: 28, reason: "Fièvre persistante (39.5°)", time: "15 min", score: "P2", scoreClass: "bg-p2/10 text-p2 border-p2/20" },
    { uuid: "i9j0k1l2", initials: "PB", name: "Pierre Bertrand", age: 72, reason: "Renouvellement ordonnance", time: "45 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20" },
    { uuid: "m3n4o5p6", initials: "SR", name: "Sophie Robert", age: 45, reason: "Contrôle post-opératoire", time: "58 min", score: "P4", scoreClass: "bg-p4/10 text-p4 border-p4/20" },
    { uuid: "q7r8s9t0", initials: "PB", name: "Paul Bernard", age: 55, reason: "Migraine persistante", time: "22 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20" },
    { uuid: "u1v2w3x4", initials: "CD", name: "Claire Dubois", age: 35, reason: "Douleur abdominale", time: "31 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20" },
    { uuid: "y5z6a7b8", initials: "AM", name: "Ahmed Mansour", age: 50, reason: "Vertiges et nausées", time: "08 min", score: "P2", scoreClass: "bg-p2/10 text-p2 border-p2/20" },
    { uuid: "c9d0e1f2", initials: "ED", name: "Élodie Dubois", age: 30, reason: "Réaction allergique légère", time: "42 min", score: "P4", scoreClass: "bg-p4/10 text-p4 border-p4/20" },
  ];

  const filtered = query
    ? QUEUE.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.reason.toLowerCase().includes(query.toLowerCase()),
      )
    : QUEUE;

  return (
    <div className="space-y-card-gap">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">group</span>
            {_("nav.queue")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("doctor.patients_waiting")} — {filtered.length} {_("doctor.patient_name").toLowerCase()}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-p1" />
            {QUEUE.filter((p) => p.score === "P1").length} P1
          </span>
          <span className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-p2" />
            {QUEUE.filter((p) => p.score === "P2").length} P2
          </span>
          <span className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-p3" />
            {QUEUE.filter((p) => p.score === "P3").length} P3
          </span>
          <span className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-p4" />
            {QUEUE.filter((p) => p.score === "P4").length} P4
          </span>
        </div>
      </div>

      <div className="bg-surface-white rounded-3xl shadow-sm border border-outline-variant/10 overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-surface-container-low text-on-surface-variant text-label-md">
            <tr>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider">{_("doctor.patient_name")}</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider">{_("doctor.reason")}</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider">{_("doctor.wait_time")}</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider">{_("doctor.score")}</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-right">{_("doctor.action")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/10">
              {filtered.map((p) => (
              <tr key={p.uuid} className="hover:bg-surface-container-low transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      p.score === "P1" ? "bg-p1/10 text-p1" : p.score === "P2" ? "bg-p2/10 text-p2" : p.score === "P3" ? "bg-p3/10 text-p3" : "bg-p4/10 text-p4"
                    }`}>{p.initials}</div>
                    <div>
                      <p className="font-bold text-on-surface">{p.name}</p>
                      <p className="text-xs text-on-surface-variant">{p.age} ans</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 text-on-surface-variant">{p.reason}</td>
                <td className="px-6 py-5">
                  <span className={`font-bold ${p.score === "P1" ? "text-tertiary" : "text-on-surface-variant"}`}>{p.time}</span>
                </td>
                <td className="px-6 py-5">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${p.scoreClass}`}>{p.score}</span>
                </td>
                <td className="px-6 py-5 text-right">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => takeCharge(p.uuid)} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all">
                      {_("doctor.take_charge")}
                    </button>
                    <button onClick={() => navigate(ROUTES.DOCTOR_DME.replace(":patientUuid", p.uuid))} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                      {_("doctor.view_dme")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
