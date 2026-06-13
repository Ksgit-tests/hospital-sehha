import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "../../../router/routes";
import { adminApi } from "../services/api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

export function HomePage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const navigate = useNavigate();

  const { data: kpis } = useQuery({
    queryKey: ["admin-kpis"],
    queryFn: () => adminApi.getDashboardKpis(),
    staleTime: 30000,
    retry: false,
  });

  const KPI_CARDS = kpis && kpis.length > 0 ? kpis.map(k => ({
    labelKey: k.label,
    value: String(k.value),
    icon: k.color === "tertiary" ? "warning" : k.color === "secondary" ? "personal_injury" : "people",
    change: k.trend ? (k.trend === "up" ? "+" : "-") + k.value + "%" : "",
    color: k.color || "primary",
  })) : [
    { labelKey: "admin.home.kpi_users", value: "1,284", icon: "people", change: "+12 cette semaine", color: "primary" },
    { labelKey: "admin.home.kpi_active_patients", value: "892", icon: "personal_injury", change: "+8% vs mois dernier", color: "secondary" },
    { labelKey: "admin.home.kpi_caregivers", value: "284", icon: "stethoscope", change: "12 " + _("admin.home.status_pending").toLowerCase(), color: "secondary" },
    { labelKey: "admin.home.kpi_equipment", value: "156", icon: "precision_manufacturing", change: "3 " + _("admin.home.status_maintenance").toLowerCase(), color: "tertiary" },
  ];

  const { data: users } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi.getUsers({ status: "pending" }),
    staleTime: 30000,
    retry: false,
  });

  const { data: equipment } = useQuery({
    queryKey: ["admin-equipment"],
    queryFn: () => adminApi.getEquipment(),
    staleTime: 30000,
    retry: false,
  });

  const recentUsers = users && users.length > 0
    ? users.slice(0, 4).map(u => ({
        name: `${u.firstName} ${u.lastName}`,
        role: u.role === "medecin" ? _("auth.register.role_doctor") : u.role === "infirmier" ? _("auth.register.role_nurse") : _("admin.users.admin"),
        specialty: "specialty" in u ? u.specialty || "-" : "-",
        statusKey: u.status === "pending" ? "admin.home.status_pending" : u.status === "active" ? "admin.home.status_validated" : "admin.home.status_rejected",
        statusClass: u.status === "pending" ? "bg-p3/10 text-p3" : u.status === "active" ? "bg-p4/10 text-p4" : "bg-p1/10 text-p1",
        date: new Date(u.createdAt).toLocaleDateString("fr-FR"),
      }))
    : RECENT_USERS;

  const equipmentStatus = equipment && equipment.length > 0
    ? equipment.slice(0, 4).map(eq => ({
        name: eq.name,
        service: eq.service || "-",
        statusKey: eq.status === "available" ? "admin.home.status_available" : eq.status === "maintenance" ? "admin.home.status_maintenance" : "admin.home.status_out_of_service",
        statusClass: eq.status === "available" ? "bg-p4/10 text-p4" : eq.status === "maintenance" ? "bg-p3/10 text-p3" : "bg-p1/10 text-p1",
      }))
    : EQUIPMENT_STATUS;

  const RECENT_USERS = [
    { name: "Dr. Sarah Martin", role: "Médecin", specialty: "Cardiologie", statusKey: "admin.home.status_pending", statusClass: "bg-p3/10 text-p3", date: "Aujourd'hui" },
    { name: "Inf. Marc Dupont", role: "Infirmier", specialty: "Urgences", statusKey: "admin.home.status_validated", statusClass: "bg-p4/10 text-p4", date: "Hier" },
    { name: "Dr. Léa Petit", role: "Médecin", specialty: "Pédiatrie", statusKey: "admin.home.status_validated", statusClass: "bg-p4/10 text-p4", date: "Hier" },
    { name: "Inf. Sophie Robert", role: "Infirmier", specialty: "Réanimation", statusKey: "admin.home.status_rejected", statusClass: "bg-p1/10 text-p1", date: "Il y a 3 jours" },
  ];

  const EQUIPMENT_STATUS = [
    { name: "Scanner IRM", service: "Radiologie", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4" },
    { name: "Rayons X", service: "Radiologie", statusKey: "admin.home.status_maintenance", statusClass: "bg-p3/10 text-p3" },
    { name: "Échographe", service: "Cardiologie", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4" },
    { name: "Ventilateur #4", service: "Réanimation", statusKey: "admin.home.status_out_of_service", statusClass: "bg-p1/10 text-p1" },
  ];

  return (
    <div className="space-y-card-gap">
      {/* Header */}
      <div>
        <h1 className="text-headline-sm font-headline-sm font-bold text-primary">{_("admin.home.title")}</h1>
        <p className="text-sm text-on-surface-variant">{_("admin.home.subtitle")}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-card-gap">
        {KPI_CARDS.map((kpi) => (
          <div key={kpi.labelKey} className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-caption font-medium uppercase tracking-wider text-on-surface-variant">{_(kpi.labelKey)}</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                kpi.color === "primary" ? "bg-primary/10 text-primary" : kpi.color === "secondary" ? "bg-secondary-container/30 text-secondary" : "bg-tertiary/10 text-tertiary"
              }`}>
                <span className="material-symbols-outlined text-[20px]">{kpi.icon}</span>
              </div>
            </div>
            <p className="text-headline-sm font-headline-sm text-on-surface">{kpi.value}</p>
            <p className="text-xs text-on-surface-variant mt-1">{kpi.change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-card-gap">
        {/* Recent Users */}
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-hidden">
          <div className="p-6 border-b border-border-subtle flex justify-between items-center">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("admin.home.recent_registrations")}</h2>
            <button onClick={() => navigate(ROUTES.ADMIN_USERS)} className="text-sm text-primary font-bold hover:underline">{_("admin.view_all")}</button>
          </div>
          <div className="divide-y divide-border-subtle">
            {recentUsers.map((u) => (
              <div key={u.name} className="p-4 flex items-center justify-between hover:bg-surface-container-lowest transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-surface-variant flex items-center justify-center text-sm font-bold text-primary">
                    {u.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{u.name}</p>
                    <p className="text-xs text-on-surface-variant">{u.role} — {u.specialty}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-bold ${u.statusClass}`}>{_(u.statusKey)}</span>
                  <span className="text-xs text-on-surface-variant">{u.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Equipment Status */}
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-hidden">
          <div className="p-6 border-b border-border-subtle flex justify-between items-center">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("admin.home.equipment_status")}</h2>
            <button onClick={() => navigate(ROUTES.ADMIN_PATIENTS)} className="text-sm text-primary font-bold hover:underline">{_("admin.view_all")}</button>
          </div>
          <div className="divide-y divide-border-subtle">
            {equipmentStatus.map((eq) => (
              <div key={eq.name} className="p-4 flex items-center justify-between hover:bg-surface-container-lowest transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-surface-variant-1 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[20px]">precision_manufacturing</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{eq.name}</p>
                    <p className="text-xs text-on-surface-variant">{eq.service}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-bold ${eq.statusClass}`}>{_(eq.statusKey)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
