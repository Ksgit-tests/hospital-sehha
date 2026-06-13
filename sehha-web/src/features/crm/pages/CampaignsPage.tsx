import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { crmApi, type CreateCampaignPayload, type UpdateCampaignPayload } from "../services/api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

const CAMPAIGN_TYPES = ["email", "sms", "social", "event", "other"] as const;
const CAMPAIGN_STATUSES = ["draft", "active", "paused", "completed"] as const;

export function CampaignsPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();

  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");

  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("email");
  const [formDesc, setFormDesc] = useState("");
  const [formAudience, setFormAudience] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");

  const { data: campaigns } = useQuery({
    queryKey: ["crm-campaigns", statusFilter],
    queryFn: () => crmApi.getCampaigns({ status: statusFilter || undefined }),
    staleTime: 15000,
    retry: false,
  });

  const { mutate: createCampaign } = useMutation({
    mutationFn: (payload: CreateCampaignPayload) => crmApi.createCampaign(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["crm-campaigns"] });
      qc.invalidateQueries({ queryKey: ["crm-kpis"] });
      toast.success(_("common.saved") + " ✓");
      setShowCreate(false);
      resetForm();
    },
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ uuid, status }: { uuid: string; status: string }) =>
      crmApi.updateCampaign(uuid, { status } as UpdateCampaignPayload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["crm-campaigns"] });
      toast.success(_("common.saved") + " ✓");
    },
  });

  function resetForm() {
    setFormName("");
    setFormType("email");
    setFormDesc("");
    setFormAudience("");
    setFormStart("");
    setFormEnd("");
  }

  function handleCreate() {
    createCampaign({
      name: formName,
      type: formType,
      description: formDesc || undefined,
      targetAudience: formAudience || undefined,
      startDate: formStart || undefined,
      endDate: formEnd || undefined,
    });
  }

  const CAMPAIGNS = campaigns && campaigns.length > 0
    ? campaigns.map((c) => ({
        uuid: c.uuid,
        name: c.name,
        typeKey: `crm.campaign_type.${c.type}` as const,
        statusKey: `crm.campaign_status.${c.status}` as const,
        statusClass: c.status === "active" ? "bg-p4/10 text-p4"
          : c.status === "draft" ? "bg-surface-container text-on-surface-variant"
          : c.status === "paused" ? "bg-p3/10 text-p3"
          : "bg-info/10 text-info",
        sent: c.sentCount,
        opened: c.openedCount,
        clicks: c.clickCount,
        converted: c.conversionCount,
        conversionRate: c.sentCount > 0 ? Math.round((c.conversionCount / c.sentCount) * 100) : 0,
      }))
    : MOCK_CAMPAIGNS;

  return (
    <div className="space-y-card-gap">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">campaign</span>
            {_("crm.campaigns.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("crm.campaigns.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant border border-outline/20 focus:outline-none">
            <option value="">{_("crm.campaigns.all_statuses")}</option>
            {CAMPAIGN_STATUSES.map((s) => (
              <option key={s} value={s}>{_(`crm.campaign_status.${s}`)}</option>
            ))}
          </select>
          <button onClick={() => setShowCreate(true)} className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">add</span>
            {_("crm.campaigns.create")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-card-gap">
        {CAMPAIGNS.map((c) => {
          const nextStatus = c.statusKey === "crm.campaign_status.draft" ? "active"
            : c.statusKey === "crm.campaign_status.active" ? "paused"
            : c.statusKey === "crm.campaign_status.paused" ? "active"
            : null;

          return (
            <div key={c.uuid} className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-6 hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-surface-variant-1 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[24px]">campaign</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-on-surface">{c.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-on-surface-variant">{_(c.typeKey)}</span>
                      <span className="text-on-surface-variant">·</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${c.statusClass}`}>{_(c.statusKey)}</span>
                    </div>
                  </div>
                </div>
                {nextStatus && (
                  <button onClick={() => updateStatus({ uuid: c.uuid, status: nextStatus })}
                    className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                    {nextStatus === "active" ? _("crm.campaigns.activate") : nextStatus === "paused" ? _("crm.campaigns.pause") : _("crm.campaigns.resume")}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
                {[
                  { label: _("crm.sent"), value: c.sent.toLocaleString(), color: "text-on-surface" },
                  { label: _("crm.opened"), value: c.opened.toLocaleString(), color: "text-info" },
                  { label: _("crm.clicked"), value: c.clicks.toLocaleString(), color: "text-secondary" },
                  { label: _("crm.kpi.converted"), value: c.converted.toLocaleString(), color: "text-p4" },
                  { label: _("crm.conversion_rate"), value: `${c.conversionRate}%`, color: "text-primary" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center p-3 bg-surface-container-low rounded-2xl">
                    <p className="text-xs text-on-surface-variant mb-1">{stat.label}</p>
                    <p className={`text-headline-sm font-headline-sm font-bold ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowCreate(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("crm.campaigns.create_title")}</h2>
              <button onClick={() => setShowCreate(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.campaigns.name")}</label>
                <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.campaigns.type")}</label>
                <select value={formType} onChange={(e) => setFormType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                  {CAMPAIGN_TYPES.map((t) => (
                    <option key={t} value={t}>{_(`crm.campaign_type.${t}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.campaigns.description")}</label>
                <textarea rows={3} value={formDesc} onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.campaigns.target_audience")}</label>
                <input type="text" value={formAudience} onChange={(e) => setFormAudience(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.campaigns.start_date")}</label>
                  <input type="date" value={formStart} onChange={(e) => setFormStart(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.campaigns.end_date")}</label>
                  <input type="date" value={formEnd} onChange={(e) => setFormEnd(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowCreate(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={handleCreate} disabled={!formName.trim()}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium disabled:opacity-50 hover:opacity-85 transition-all">{_("crm.campaigns.create")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const MOCK_CAMPAIGNS = [
  { uuid: "1", name: "Campagne Vaccination 2026", typeKey: "crm.campaign_type.email" as const, statusKey: "crm.campaign_status.active" as const, statusClass: "bg-p4/10 text-p4", sent: 1200, opened: 845, clicks: 412, converted: 234, conversionRate: 20 },
  { uuid: "2", name: "Journée Portes Ouvertes", typeKey: "crm.campaign_type.social" as const, statusKey: "crm.campaign_status.active" as const, statusClass: "bg-p4/10 text-p4", sent: 3400, opened: 2100, clicks: 980, converted: 156, conversionRate: 5 },
  { uuid: "3", name: "Rappel Dépistage Diabète", typeKey: "crm.campaign_type.sms" as const, statusKey: "crm.campaign_status.paused" as const, statusClass: "bg-p3/10 text-p3", sent: 890, opened: 567, clicks: 234, converted: 89, conversionRate: 10 },
  { uuid: "4", name: "Newsletter Juin 2026", typeKey: "crm.campaign_type.email" as const, statusKey: "crm.campaign_status.draft" as const, statusClass: "bg-surface-container text-on-surface-variant", sent: 0, opened: 0, clicks: 0, converted: 0, conversionRate: 0 },
  { uuid: "5", name: "Semaine de la Santé Cardiaque", typeKey: "crm.campaign_type.event" as const, statusKey: "crm.campaign_status.completed" as const, statusClass: "bg-info/10 text-info", sent: 2500, opened: 1800, clicks: 890, converted: 312, conversionRate: 12 },
];
