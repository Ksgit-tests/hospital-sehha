import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import { nurseApi } from "../services/api";
import toast from "react-hot-toast";

export function TriageQueuePage() {
  const qc = useQueryClient();
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedLevels, setSelectedLevels] = useState({ P1: true, P2: true, P3: true, P4: true });
  const [selectedStatuses, setSelectedStatuses] = useState({ en_attente: true, en_cours: true, termine: true });
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);

  const { data: queue } = useQuery({
    queryKey: ["nurse-triage-queue"],
    queryFn: () => nurseApi.getTriageQueue(),
    staleTime: 10000,
    retry: false,
  });

  const { mutate: validateTriage } = useMutation({
    mutationFn: (uuid: string) => nurseApi.validateTriage(uuid, { approved: true }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["nurse-triage-queue"] }); toast.success(_("nurse.valider") + " ✓"); },
  });

  const { mutate: reassignTriage } = useMutation({
    mutationFn: (uuid: string) => nurseApi.validateTriage(uuid, { approved: false, notes: "Réorientation demandée" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["nurse-triage-queue"] }); toast.success(_("nurse.reassign") + " ✓"); },
  });

  const QUEUE = queue && queue.length > 0 ? queue.map(t => ({
    uuid: t.uuid,
    initials: `${t.patient.firstName[0]}${t.patient.lastName[0]}`,
    name: `${t.patient.firstName} ${t.patient.lastName}`,
    age: 0,
    gender: "",
    reason: t.symptoms?.join(", ") || "",
    time: t.waitMinutes ? `${t.waitMinutes} min` : "",
    score: t.score,
    scoreClass: t.score === "P1" ? "bg-p1/10 text-p1 border-p1/20" : t.score === "P2" ? "bg-p2/10 text-p2 border-p2/20" : t.score === "P3" ? "bg-p3/10 text-p3 border-p3/20" : "bg-p4/10 text-p4 border-p4/20",
    priority: t.score === "P1" ? "rouge" : t.score === "P2" ? "orange" : t.score === "P3" ? "jaune" : "vert",
    confidence: t.confidence * 100,
  })) : [
    { initials: "PB", name: "Pierre Bertrand", age: 72, gender: "H", reason: "Essoufflement soudain — suspicion OAP", time: "08 min", score: "P1", scoreClass: "bg-p1/10 text-p1 border-p1/20", priority: "rouge" },
    { initials: "JD", name: "Jean Dupont", age: 65, gender: "H", reason: "Douleur thoracique atypique", time: "12 min", score: "P2", scoreClass: "bg-p2/10 text-p2 border-p2/20", priority: "orange" },
    { initials: "ML", name: "Marie Lefebvre", age: 28, gender: "F", reason: "Fièvre persistante 39.5°C", time: "25 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20", priority: "jaune" },
    { initials: "SR", name: "Sophie Robert", age: 45, gender: "F", reason: "Renouvellement pansement", time: "42 min", score: "P4", scoreClass: "bg-p4/10 text-p4 border-p4/20", priority: "vert" },
    { initials: "LG", name: "Luc Gagnon", age: 34, gender: "H", reason: "Migraine persistante", time: "15 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20", priority: "jaune" },
    { initials: "CB", name: "Claire Bernard", age: 58, gender: "F", reason: "Vertiges et nausées", time: "33 min", score: "P3", scoreClass: "bg-p3/10 text-p3 border-p3/20", priority: "jaune" },
    { initials: "AM", name: "Ahmed Mansour", age: 50, gender: "H", reason: "Douleur abdominale aiguë", time: "06 min", score: "P2", scoreClass: "bg-p2/10 text-p2 border-p2/20", priority: "orange" },
    { initials: "ED", name: "Élodie Dubois", age: 30, gender: "F", reason: "Réaction allergique légère", time: "38 min", score: "P4", scoreClass: "bg-p4/10 text-p4 border-p4/20", priority: "vert" },
  ];

  return (
    <div className="space-y-card-gap">
      {/* Header with filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">assignment_late</span>
            {_("nurse.triage.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("nurse.triage.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters((prev) => !prev)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            {_("nurse.triage.filters")}
          </button>
          <button onClick={() => qc.invalidateQueries({ queryKey: ["nurse-triage-queue"] })} className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            {_("nurse.triage.refresh")}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-surface-white rounded-xl p-4 border border-border-subtle shadow-sm">
          <div className="mb-4">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={_("nurse.triage.search")} className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-container border border-border-subtle text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">{_("nurse.triage.level")}</p>
              <div className="flex flex-wrap gap-3">
                {["P1", "P2", "P3", "P4"].map((level) => (
                  <label key={level} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={selectedLevels[level]} onChange={() => setSelectedLevels((prev) => ({ ...prev, [level]: !prev[level] }))} className="w-4 h-4 rounded border-border-subtle text-primary focus:ring-primary/30" />
                    <span className={`text-sm font-bold px-3 py-1 rounded-full border ${
                      level === "P1" ? "bg-p1/10 text-p1 border-p1/20" : level === "P2" ? "bg-p2/10 text-p2 border-p2/20" : level === "P3" ? "bg-p3/10 text-p3 border-p3/20" : "bg-p4/10 text-p4 border-p4/20"
                    }`}>{level}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">{_("nurse.triage.status")}</p>
              <div className="flex flex-wrap gap-3">
                {[
                  { key: "en_attente", label: _("nurse.triage.en_attente") },
                  { key: "en_cours", label: _("nurse.triage.en_cours") },
                  { key: "termine", label: _("nurse.triage.termine") },
                ].map((st) => (
                  <label key={st.key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={selectedStatuses[st.key]} onChange={() => setSelectedStatuses((prev) => ({ ...prev, [st.key]: !prev[st.key] }))} className="w-4 h-4 rounded border-border-subtle text-primary focus:ring-primary/30" />
                    <span className="text-sm text-on-surface">{st.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Priority summary chips */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: "P1 - Rouge", count: 1, color: "bg-p1/10 text-p1 border-p1/20" },
          { label: "P2 - Orange", count: 2, color: "bg-p2/10 text-p2 border-p2/20" },
          { label: "P3 - Jaune", count: 3, color: "bg-p3/10 text-p3 border-p3/20" },
          { label: "P4 - Vert", count: 2, color: "bg-p4/10 text-p4 border-p4/20" },
        ].map((chip) => (
          <span key={chip.label} className={`px-4 py-2 rounded-full text-sm font-bold border ${chip.color}`}>
            {chip.label} — {chip.count}
          </span>
        ))}
      </div>

      {/* Triage Queue Table */}
      <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-border-subtle">
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.patient")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.reason")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.wait_time")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.home.score")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("nurse.triage.confidence")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider text-right">{_("nurse.home.action")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {QUEUE.map((p) => {
              const confidence = p.priority === "rouge" ? 95 : p.priority === "orange" ? 88 : p.priority === "jaune" ? 72 : 65;
              return (
                <tr key={p.name} className={`hover:bg-surface-container-lowest transition-colors ${p.priority === "rouge" ? "bg-p1/5" : ""}`}>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                        p.priority === "rouge" ? "bg-p1/10 text-p1" : p.priority === "orange" ? "bg-p2/10 text-p2" : p.priority === "jaune" ? "bg-p3/10 text-p3" : "bg-p4/10 text-p4"
                      }`}>{p.initials}</div>
                      <div>
                        <p className="font-bold text-on-surface">{p.name}</p>
                        <p className="text-xs text-on-surface-variant">{p.age} ans • {p.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-on-surface-variant max-w-xs truncate">{p.reason}</td>
                  <td className="px-6 py-5">
                    <span className={`font-bold ${p.priority === "rouge" ? "text-tertiary" : "text-on-surface-variant"}`}>{p.time}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${p.scoreClass}`}>{p.score}</span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-surface-container h-2 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${
                          confidence >= 90 ? "bg-primary" : confidence >= 75 ? "bg-secondary" : "bg-tertiary"
                        }`} style={{ width: `${confidence}%` }} />
                      </div>
                      <span className="text-xs text-on-surface-variant">{confidence}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => validateTriage(p.uuid)} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all">
                        {_("nurse.valider")}
                      </button>
                      <button onClick={() => reassignTriage(p.uuid)} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                        {_("nurse.reassign")}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
