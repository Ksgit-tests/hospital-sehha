import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import { nurseApi } from "../services/api";
import toast from "react-hot-toast";

export function BedsPage() {
  const [showExport, setShowExport] = useState(false);
  const [format, setFormat] = useState("pdf");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [sections, setSections] = useState({ occupancy: true, disponibilite: true, statistiques: false });
  const [refreshing, setRefreshing] = useState(false);

  const { mutate: exportBeds, isPending: exporting } = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      return null;
    },
    onSuccess: () => {
      toast.success("Export démarré ✓");
      setShowExport(false);
    },
    onError: () => toast.error("Erreur d'export"),
  });
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();

  const { data: bedsData } = useQuery({
    queryKey: ["nurse-beds"],
    queryFn: () => nurseApi.getBedsCapacity(),
    staleTime: 30000,
    retry: false,
  });

  const SERVICES = bedsData && bedsData.length > 0 ? bedsData.map(b => ({
    name: b.service,
    icon: "hotel",
    total: b.totalBeds,
    occupied: b.occupiedBeds,
    available: b.availableBeds,
    badge: b.occupancyRate >= 0.9 ? "Saturé" : b.occupancyRate >= 0.7 ? "Optimal" : "Disponible",
    badgeClass: b.occupancyRate >= 0.9 ? "bg-error-container text-on-error-container" : b.occupancyRate >= 0.7 ? "bg-primary-fixed text-on-primary-fixed-variant" : "bg-secondary-container text-on-secondary-container",
    barColor: b.occupancyRate >= 0.9 ? "bg-tertiary-container" : b.occupancyRate >= 0.7 ? "bg-primary" : "bg-secondary",
    rooms: [],
  })) : [
    {
      name: "Urgences",
      icon: "emergency",
      total: 25,
      occupied: 22,
      available: 3,
      badge: "Saturé",
      badgeClass: "bg-error-container text-on-error-container",
      barColor: "bg-tertiary-container",
      rooms: [
        { room: "101", beds: 4, occupied: 4, status: "Complet" },
        { room: "102", beds: 4, occupied: 4, status: "Complet" },
        { room: "103", beds: 4, occupied: 3, status: "1 libre" },
        { room: "Réa 1", beds: 6, occupied: 5, status: "1 libre" },
        { room: "Soins Int.", beds: 7, occupied: 6, status: "1 libre" },
      ],
    },
    {
      name: "Cardiologie",
      icon: "monitor_heart",
      total: 20,
      occupied: 14,
      available: 6,
      badge: "Stable",
      badgeClass: "bg-primary-fixed text-on-primary-fixed-variant",
      barColor: "bg-primary",
      rooms: [
        { room: "201", beds: 4, occupied: 3, status: "1 libre" },
        { room: "202", beds: 4, occupied: 4, status: "Complet" },
        { room: "203", beds: 4, occupied: 2, status: "2 libres" },
        { room: "USIC", beds: 8, occupied: 5, status: "3 libres" },
      ],
    },
    {
      name: "Réanimation",
      icon: "vital_signs",
      total: 12,
      occupied: 11,
      available: 1,
      badge: "Critique",
      badgeClass: "bg-error-container text-on-error-container",
      barColor: "bg-error",
      rooms: [
        { room: "301", beds: 4, occupied: 4, status: "Complet" },
        { room: "302", beds: 4, occupied: 3, status: "1 libre" },
        { room: "303", beds: 4, occupied: 4, status: "Complet" },
      ],
    },
    {
      name: "Chirurgie",
      icon: "content_cut",
      total: 40,
      occupied: 24,
      available: 16,
      badge: "Disponible",
      badgeClass: "bg-secondary-container text-on-secondary-container",
      barColor: "bg-secondary",
      rooms: [
        { room: "401", beds: 4, occupied: 2, status: "2 libres" },
        { room: "402", beds: 4, occupied: 1, status: "3 libres" },
        { room: "403", beds: 4, occupied: 4, status: "Complet" },
        { room: "404", beds: 4, occupied: 3, status: "1 libre" },
        { room: "405", beds: 4, occupied: 4, status: "Complet" },
        { room: "SSPI", beds: 10, occupied: 4, status: "6 libres" },
      ],
    },
    {
      name: "Pédiatrie",
      icon: "pediatrics",
      total: 15,
      occupied: 9,
      available: 6,
      badge: "Disponible",
      badgeClass: "bg-secondary-container text-on-secondary-container",
      barColor: "bg-primary",
      rooms: [
        { room: "501", beds: 3, occupied: 2, status: "1 libre" },
        { room: "502", beds: 3, occupied: 1, status: "2 libres" },
        { room: "503", beds: 3, occupied: 3, status: "Complet" },
        { room: "Néonat", beds: 6, occupied: 3, status: "3 libres" },
      ],
    },
  ];

  return (
    <div className="space-y-card-gap">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">hotel</span>
            {_("nurse.beds.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("nurse.beds.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowExport(true)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">download</span>
            {_("nurse.beds.export")}
          </button>
          <button onClick={() => { setRefreshing(true); qc.invalidateQueries({ queryKey: ["nurse-beds"] }); setTimeout(() => setRefreshing(false), 1000); }} className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors flex items-center gap-2">
            <span className={`material-symbols-outlined text-[18px] ${refreshing ? "animate-spin" : ""}`}>refresh</span>
            {_("nurse.beds.refresh")}
          </button>
        </div>
      </div>

      {/* Export modal */}
      {showExport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6" onClick={() => setShowExport(false)}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-on-surface">{_("nurse.beds.export")}</h2>
              <button onClick={() => setShowExport(false)} className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-container-high transition-colors">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">{_("nurse.export.format")}</label>
                <select value={format} onChange={(e) => setFormat(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-surface-container border border-border-subtle text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="csv">CSV</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-on-surface mb-2">{_("nurse.export.date_debut")}</label>
                  <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-surface-container border border-border-subtle text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-on-surface mb-2">{_("nurse.export.date_fin")}</label>
                  <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-surface-container border border-border-subtle text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-on-surface mb-3">{_("nurse.export.sections")}</label>
                <div className="space-y-3">
                  {[
                    { key: "occupancy", label: _("nurse.export.occupancy") },
                    { key: "disponibilite", label: _("nurse.export.disponibilite") },
                    { key: "statistiques", label: _("nurse.export.statistiques") },
                  ].map((sec) => (
                    <label key={sec.key} className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={sections[sec.key]} onChange={() => setSections((prev) => ({ ...prev, [sec.key]: !prev[sec.key] }))} className="w-5 h-5 rounded-lg border-border-subtle text-primary focus:ring-primary/30" />
                      <span className="text-sm text-on-surface">{sec.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowExport(false)} className="flex-1 px-4 py-3 rounded-xl border border-border-subtle text-sm font-bold text-on-surface-variant hover:bg-surface-container transition-colors">{_("nurse.cancel")}</button>
              <button onClick={() => exportBeds()} disabled={exporting} className="flex-1 px-4 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all disabled:opacity-50">{exporting ? "Export..." : _("nurse.beds.export")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-card-gap">
        {[
          { labelKey: "nurse.beds.total_beds", value: "112", icon: "hotel", color: "bg-primary/10 text-primary" },
          { labelKey: "nurse.beds.occupied", value: "80", icon: "bed", color: "bg-tertiary/10 text-tertiary" },
          { labelKey: "nurse.beds.available", value: "32", icon: "check_circle", color: "bg-p4/10 text-p4" },
          { labelKey: "nurse.beds.occupancy_rate", value: "71%", icon: "monitoring", color: "bg-secondary-container/30 text-secondary" },
        ].map((stat) => (
          <div key={stat.labelKey} className="bg-surface-white p-5 rounded-2xl shadow-sm border border-border-subtle flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stat.color}`}>
              <span className="material-symbols-outlined">{stat.icon}</span>
            </div>
            <div>
              <p className="text-caption text-on-surface-variant">{_(stat.labelKey)}</p>
              <p className="text-headline-sm font-bold text-on-surface">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Service cards with room details */}
      <div className="space-y-card-gap">
        {SERVICES.map((svc) => {
          const pct = Math.round((svc.occupied / svc.total) * 100);
          return (
            <div key={svc.name} className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-hidden">
              {/* Service header */}
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-variant-1 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">{svc.icon}</span>
                  </div>
                  <div>
                    <h2 className="text-headline-sm font-headline-sm text-primary">{svc.name}</h2>
                    <p className="text-sm text-on-surface-variant">
                      {svc.occupied} {_("nurse.beds.occupied").toLowerCase()} · {svc.available} {_("nurse.beds.available").toLowerCase()} · {svc.total} {_("nurse.beds.total_beds").toLowerCase().slice(0, -1)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-2xl font-bold text-primary">{pct}%</span>
                    <span className="text-caption text-on-surface-variant ml-1">{_("nurse.beds.occupation")}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${svc.badgeClass}`}>{svc.badge}</span>
                </div>
              </div>

              {/* Occupancy bar */}
              <div className="px-6 py-3 bg-surface-container-low">
                <div className="w-full bg-surface-container h-3 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${svc.barColor}`} style={{ width: `${pct}%` }} />
                </div>
              </div>

              {/* Room grid */}
              <div className="p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {svc.rooms.map((room) => {
                  const roomPct = Math.round((room.occupied / room.beds) * 100);
                  return (
                    <div
                      key={room.room}
                      className={`p-3 rounded-xl border text-center transition-all hover:shadow-sm ${
                        roomPct === 100
                          ? "bg-error-container/20 border-error/30"
                          : roomPct >= 75
                            ? "bg-p3/10 border-p3/20"
                            : "bg-surface-container-low border-border-subtle"
                      }`}
                    >
                      <p className="text-xs font-bold text-on-surface">{room.room}</p>
                      <p className="text-lg font-bold text-primary mt-1">
                        {room.occupied}<span className="text-sm text-on-surface-variant">/{room.beds}</span>
                      </p>
                      <p className={`text-[10px] font-medium mt-0.5 ${
                        roomPct === 100 ? "text-error" : room.status === "Complet" ? "text-error" : "text-p4"
                      }`}>{room.status}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
