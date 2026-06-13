import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { crmApi } from "../services/api";
import { ROUTES } from "../../../router/routes";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

export function CrmDashboard() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const navigate = useNavigate();

  const { data: kpis } = useQuery({
    queryKey: ["crm-kpis"],
    queryFn: () => crmApi.getDashboardKpis(),
    staleTime: 30000,
    retry: false,
  });

  const { data: recentLeads } = useQuery({
    queryKey: ["crm-leads-recent"],
    queryFn: () => crmApi.getLeads({ limit: 5 }),
    staleTime: 15000,
    retry: false,
  });

  const { data: activeCampaigns } = useQuery({
    queryKey: ["crm-campaigns-active"],
    queryFn: () => crmApi.getCampaigns({ status: "active" }),
    staleTime: 15000,
    retry: false,
  });

  const KPI_CARDS = kpis ? [
    { labelKey: "crm.kpi.total_leads", value: String(kpis.totalLeads), icon: "people", color: "primary" },
    { labelKey: "crm.kpi.new_leads", value: String(kpis.newLeads), icon: "person_add", color: "secondary" },
    { labelKey: "crm.kpi.converted", value: String(kpis.convertedLeads), icon: "how_to_reg", color: "success" },
    { labelKey: "crm.kpi.conversion_rate", value: `${kpis.conversionRate}%`, icon: "trending_up", color: "info" },
    { labelKey: "crm.kpi.active_campaigns", value: String(kpis.activeCampaigns), icon: "campaign", color: "tertiary" },
  ] : [
    { labelKey: "crm.kpi.total_leads", value: "0", icon: "people", color: "primary" },
    { labelKey: "crm.kpi.new_leads", value: "0", icon: "person_add", color: "secondary" },
    { labelKey: "crm.kpi.converted", value: "0", icon: "how_to_reg", color: "success" },
    { labelKey: "crm.kpi.conversion_rate", value: "0%", icon: "trending_up", color: "info" },
    { labelKey: "crm.kpi.active_campaigns", value: "0", icon: "campaign", color: "tertiary" },
  ];

  const leads = recentLeads && recentLeads.length > 0
    ? recentLeads.slice(0, 5).map((l) => ({
        uuid: l.uuid,
        name: `${l.firstName} ${l.lastName}`,
        email: l.email,
        statusKey: `crm.status.${l.status}` as const,
        sourceKey: `crm.source.${l.source}` as const,
        date: new Date(l.createdAt).toLocaleDateString("fr-FR"),
      }))
    : MOCK_LEADS;

  const campaigns = activeCampaigns && activeCampaigns.length > 0
    ? activeCampaigns.slice(0, 3).map((c) => ({
        name: c.name,
        typeKey: `crm.campaign_type.${c.type}` as const,
        sent: c.sentCount,
        opened: c.openedCount,
        converted: c.conversionCount,
      }))
    : MOCK_CAMPAIGNS;

  return (
    <div className="space-y-card-gap">
      <div>
        <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
          <span className="material-symbols-outlined">rocket_launch</span>
          {_("crm.dashboard.title")}
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">{_("crm.dashboard.subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-card-gap">
        {KPI_CARDS.map((kpi) => (
          <div key={kpi.labelKey} className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-caption font-medium uppercase tracking-wider text-on-surface-variant">{_(kpi.labelKey)}</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                kpi.color === "primary" ? "bg-primary/10 text-primary"
                  : kpi.color === "secondary" ? "bg-secondary-container/30 text-secondary"
                  : kpi.color === "success" ? "bg-p4/10 text-p4"
                  : kpi.color === "info" ? "bg-info/10 text-info"
                  : "bg-tertiary/10 text-tertiary"
              }`}>
                <span className="material-symbols-outlined text-[20px]">{kpi.icon}</span>
              </div>
            </div>
            <p className="text-headline-sm font-headline-sm text-on-surface">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-card-gap">
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-hidden">
          <div className="p-6 border-b border-border-subtle flex justify-between items-center">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("crm.dashboard.recent_leads")}</h2>
            <button onClick={() => navigate(ROUTES.CRM_LEADS)} className="text-sm text-primary font-bold hover:underline">{_("common.view_all")}</button>
          </div>
          <div className="divide-y divide-border-subtle">
            {leads.map((l) => (
              <div key={l.uuid} className="p-4 flex items-center justify-between hover:bg-surface-container-lowest transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-surface-variant flex items-center justify-center text-sm font-bold text-primary">
                    {l.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{l.name}</p>
                    <p className="text-xs text-on-surface-variant">{l.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-1 rounded-full bg-surface-container text-on-surface-variant">{_(l.sourceKey)}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                    l.statusKey === "crm.status.new" ? "bg-info/10 text-info"
                      : l.statusKey === "crm.status.contacted" ? "bg-p3/10 text-p3"
                      : l.statusKey === "crm.status.qualified" ? "bg-secondary-container/30 text-secondary"
                      : l.statusKey === "crm.status.converted" ? "bg-p4/10 text-p4"
                      : "bg-p1/10 text-p1"
                  }`}>{_(l.statusKey)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-hidden">
          <div className="p-6 border-b border-border-subtle flex justify-between items-center">
            <h2 className="text-headline-sm font-headline-sm text-primary">{_("crm.dashboard.active_campaigns")}</h2>
            <button onClick={() => navigate(ROUTES.CRM_CAMPAIGNS)} className="text-sm text-primary font-bold hover:underline">{_("common.view_all")}</button>
          </div>
          <div className="divide-y divide-border-subtle">
            {campaigns.map((c) => (
              <div key={c.name} className="p-4 hover:bg-surface-container-lowest transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-surface-variant-1 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[20px]">campaign</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{c.name}</p>
                    <p className="text-xs text-on-surface-variant">{_(c.typeKey)}</p>
                  </div>
                </div>
                <div className="flex gap-4 text-xs text-on-surface-variant ml-12">
                  <span>{_("crm.sent")}: {c.sent}</span>
                  <span>{_("crm.opened")}: {c.opened}</span>
                  <span>{_("crm.kpi.converted")}: {c.converted}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const MOCK_LEADS = [
  { uuid: "1", name: "Amine Benali", email: "amine.benali@email.ma", statusKey: "crm.status.new" as const, sourceKey: "crm.source.website" as const, date: "Aujourd'hui" },
  { uuid: "2", name: "Salma Ouazzani", email: "salma.ouazzani@email.ma", statusKey: "crm.status.contacted" as const, sourceKey: "crm.source.referral" as const, date: "Hier" },
  { uuid: "3", name: "Omar El Fassi", email: "omar.elfassi@email.ma", statusKey: "crm.status.qualified" as const, sourceKey: "crm.source.social_media" as const, date: "Il y a 2 jours" },
  { uuid: "4", name: "Imane Chraibi", email: "imane.chraibi@email.ma", statusKey: "crm.status.converted" as const, sourceKey: "crm.source.campaign_email" as const, date: "Il y a 3 jours" },
  { uuid: "5", name: "Youssef El Amrani", email: "youssef.elamrani@email.ma", statusKey: "crm.status.lost" as const, sourceKey: "crm.source.walk_in" as const, date: "Il y a 5 jours" },
];

const MOCK_CAMPAIGNS = [
  { name: "Campagne Vaccination 2026", typeKey: "crm.campaign_type.email" as const, sent: 1200, opened: 845, converted: 234 },
  { name: "Journée Portes Ouvertes", typeKey: "crm.campaign_type.social" as const, sent: 3400, opened: 2100, converted: 156 },
  { name: "Rappel Dépistage", typeKey: "crm.campaign_type.sms" as const, sent: 890, opened: 567, converted: 89 },
];
