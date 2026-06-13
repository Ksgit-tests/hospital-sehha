import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { crmApi, type CreateLeadPayload, type UpdateLeadPayload } from "../services/api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

const STATUS_OPTIONS = ["new", "contacted", "qualified", "converted", "lost"] as const;
const SOURCE_OPTIONS = ["website", "referral", "social_media", "campaign_email", "campaign_sms", "walk_in", "partner", "other"] as const;

export function LeadsPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();

  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formSource, setFormSource] = useState("website");
  const [formNotes, setFormNotes] = useState("");

  const [interactionText, setInteractionText] = useState("");

  const { data: leads } = useQuery({
    queryKey: ["crm-leads", statusFilter, sourceFilter, searchQuery],
    queryFn: () => crmApi.getLeads({ status: statusFilter || undefined, source: sourceFilter || undefined, search: searchQuery || undefined }),
    staleTime: 15000,
    retry: false,
  });

  const { data: interactions } = useQuery({
    queryKey: ["crm-interactions", showDetailModal],
    queryFn: () => (showDetailModal ? crmApi.getInteractions(showDetailModal) : Promise.resolve([])),
    enabled: !!showDetailModal,
    staleTime: 10000,
    retry: false,
  });

  const { mutate: createLead } = useMutation({
    mutationFn: (payload: CreateLeadPayload) => crmApi.createLead(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["crm-leads"] });
      qc.invalidateQueries({ queryKey: ["crm-kpis"] });
      toast.success(_("common.saved") + " ✓");
      setShowAddModal(false);
      resetForm();
    },
  });

  const { mutate: updateLead } = useMutation({
    mutationFn: ({ uuid, payload }: { uuid: string; payload: UpdateLeadPayload }) => crmApi.updateLead(uuid, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["crm-leads"] });
      toast.success(_("common.saved") + " ✓");
      setEditingLead(null);
    },
  });

  const { mutate: deleteLead } = useMutation({
    mutationFn: (uuid: string) => crmApi.deleteLead(uuid),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["crm-leads"] });
      qc.invalidateQueries({ queryKey: ["crm-kpis"] });
      toast.success(_("common.delete") + " ✓");
    },
  });

  const { mutate: addInteraction } = useMutation({
    mutationFn: () =>
      crmApi.createInteraction({ leadUuid: showDetailModal!, type: "note", description: interactionText }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["crm-interactions", showDetailModal] });
      toast.success(_("common.saved") + " ✓");
      setInteractionText("");
    },
  });

  function resetForm() {
    setFormFirstName("");
    setFormLastName("");
    setFormEmail("");
    setFormPhone("");
    setFormSource("website");
    setFormNotes("");
  }

  function handleCreate() {
    createLead({
      firstName: formFirstName,
      lastName: formLastName,
      email: formEmail,
      phone: formPhone,
      source: formSource,
      notes: formNotes || undefined,
    });
  }

  const LEADS = leads && leads.length > 0
    ? leads.map((l) => ({
        uuid: l.uuid,
        initials: `${l.firstName[0]}${l.lastName[0]}`,
        name: `${l.firstName} ${l.lastName}`,
        email: l.email,
        phone: l.phone,
        sourceKey: `crm.source.${l.source}` as const,
        statusKey: `crm.status.${l.status}` as const,
        statusClass: l.status === "new" ? "bg-info/10 text-info"
          : l.status === "contacted" ? "bg-p3/10 text-p3"
          : l.status === "qualified" ? "bg-secondary-container/30 text-secondary"
          : l.status === "converted" ? "bg-p4/10 text-p4"
          : "bg-p1/10 text-p1",
        notes: l.notes,
        date: new Date(l.createdAt).toLocaleDateString("fr-FR"),
      }))
    : MOCK_LEADS;

  return (
    <div className="space-y-card-gap">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">person_search</span>
            {_("crm.leads.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("crm.leads.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters((v) => !v)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            {_("common.filters")}
          </button>
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            {_("crm.leads.add")}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("common.search")}</label>
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={_("crm.leads.search_placeholder")} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.status")}</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">{_("crm.leads.all_statuses")}</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{_(`crm.status.${s}`)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.source")}</label>
              <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">{_("crm.leads.all_sources")}</option>
                {SOURCE_OPTIONS.map((s) => (
                  <option key={s} value={s}>{_(`crm.source.${s}`)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-border-subtle">
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("crm.leads.col_lead")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("crm.leads.col_source")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("crm.leads.col_status")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("crm.leads.col_date")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider text-right">{_("crm.leads.col_actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {LEADS.map((l) => (
              <tr key={l.uuid} className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-sm font-bold text-primary">{l.initials}</div>
                    <div>
                      <p className="font-bold text-on-surface">{l.name}</p>
                      <p className="text-xs text-on-surface-variant">{l.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="text-sm text-on-surface-variant">{_(l.sourceKey)}</span>
                </td>
                <td className="px-6 py-5">
                  <span className={`text-xs px-3 py-1 rounded-full font-bold ${l.statusClass}`}>{_(l.statusKey)}</span>
                </td>
                <td className="px-6 py-5 text-sm text-on-surface-variant">{l.date}</td>
                <td className="px-6 py-5 text-right">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setShowDetailModal(l.uuid)} className="px-3 py-2 rounded-xl bg-surface-container text-xs font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                      {_("doctor.view_details")}
                    </button>
                    <button onClick={() => {
                      setEditingLead(l.uuid);
                      setFormFirstName(l.name.split(" ")[0]);
                      setFormLastName(l.name.split(" ").slice(1).join(" "));
                      setFormEmail(l.email);
                      setFormPhone(l.phone);
                      setFormSource(l.sourceKey.replace("crm.source.", ""));
                      setFormNotes(l.notes || "");
                    }} className="px-3 py-2 rounded-xl bg-surface-container text-xs font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                      {_("common.edit")}
                    </button>
                    <button onClick={() => { if (confirm("Supprimer ce lead ?")) deleteLead(l.uuid); }} className="px-3 py-2 rounded-xl bg-p1/10 text-p1 text-xs font-bold hover:bg-p1/20 transition-colors">
                      {_("common.delete")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <LeadFormModal
          title={_("crm.leads.add_title")}
          firstName={formFirstName} onFirstNameChange={setFormFirstName}
          lastName={formLastName} onLastNameChange={setFormLastName}
          email={formEmail} onEmailChange={setFormEmail}
          phone={formPhone} onPhoneChange={setFormPhone}
          source={formSource} onSourceChange={setFormSource}
          notes={formNotes} onNotesChange={setFormNotes}
          onSave={handleCreate}
          onClose={() => { setShowAddModal(false); resetForm(); }}
          _={_}
        />
      )}

      {editingLead && (
        <LeadFormModal
          title={_("crm.leads.edit_title")}
          firstName={formFirstName} onFirstNameChange={setFormFirstName}
          lastName={formLastName} onLastNameChange={setFormLastName}
          email={formEmail} onEmailChange={setFormEmail}
          phone={formPhone} onPhoneChange={setFormPhone}
          source={formSource} onSourceChange={setFormSource}
          notes={formNotes} onNotesChange={setFormNotes}
          onSave={() => updateLead({
            uuid: editingLead,
            payload: { firstName: formFirstName, lastName: formLastName, email: formEmail, phone: formPhone, source: formSource, notes: formNotes || undefined },
          })}
          onClose={() => { setEditingLead(null); resetForm(); }}
          _={_}
        />
      )}

      {showDetailModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowDetailModal(null); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("crm.leads.detail_title")}</h2>
              <button onClick={() => setShowDetailModal(null)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-2xl">
                <div className="w-12 h-12 rounded-full bg-surface-variant flex items-center justify-center text-lg font-bold text-primary">
                  {LEADS.find((l) => l.uuid === showDetailModal)?.initials}
                </div>
                <div>
                  <p className="font-bold text-on-surface">{LEADS.find((l) => l.uuid === showDetailModal)?.name}</p>
                  <p className="text-sm text-on-surface-variant">{LEADS.find((l) => l.uuid === showDetailModal)?.email}</p>
                </div>
              </div>
            </div>

            <h3 className="font-bold text-on-surface mb-3">{_("crm.leads.interactions")}</h3>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {interactions && interactions.length > 0 ? interactions.map((ix) => (
                <div key={ix.uuid} className="p-3 bg-surface-container-low rounded-xl text-sm">
                  <p className="text-on-surface">{ix.description}</p>
                  <p className="text-xs text-on-surface-variant mt-1">{new Date(ix.createdAt).toLocaleString("fr-FR")}</p>
                </div>
              )) : (
                <p className="text-sm text-on-surface-variant text-center py-4">{_("crm.leads.no_interactions")}</p>
              )}
            </div>

            <div className="flex gap-2">
              <input type="text" value={interactionText} onChange={(e) => setInteractionText(e.target.value)}
                placeholder={_("crm.leads.interaction_placeholder")}
                className="flex-1 px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <button onClick={() => addInteraction()} disabled={!interactionText.trim()}
                className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold disabled:opacity-50 transition-all">{_("common.save")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LeadFormModal({
  title, firstName, onFirstNameChange, lastName, onLastNameChange,
  email, onEmailChange, phone, onPhoneChange,
  source, onSourceChange, notes, onNotesChange,
  onSave, onClose, _,
}: {
  title: string;
  firstName: string; onFirstNameChange: (v: string) => void;
  lastName: string; onLastNameChange: (v: string) => void;
  email: string; onEmailChange: (v: string) => void;
  phone: string; onPhoneChange: (v: string) => void;
  source: string; onSourceChange: (v: string) => void;
  notes: string; onNotesChange: (v: string) => void;
  onSave: () => void;
  onClose: () => void;
  _: (key: string) => string;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-headline-sm font-bold text-on-surface">{title}</h2>
          <button onClick={onClose}
            className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.first_name")}</label>
              <input type="text" value={firstName} onChange={(e) => onFirstNameChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.last_name")}</label>
              <input type="text" value={lastName} onChange={(e) => onLastNameChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.email")}</label>
            <input type="email" value={email} onChange={(e) => onEmailChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.phone")}</label>
            <input type="tel" value={phone} onChange={(e) => onPhoneChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.source")}</label>
            <select value={source} onChange={(e) => onSourceChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {SOURCE_OPTIONS.map((s) => (
                <option key={s} value={s}>{_(`crm.source.${s}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("crm.leads.notes")}</label>
            <textarea rows={3} value={notes} onChange={(e) => onNotesChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6">
          <button onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
          <button onClick={onSave}
            className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("common.save")}</button>
        </div>
      </div>
    </div>
  );
}

const MOCK_LEADS = [
  { uuid: "1", initials: "AB", name: "Amine Benali", email: "amine.benali@email.ma", phone: "0612345678", sourceKey: "crm.source.website" as const, statusKey: "crm.status.new" as const, statusClass: "bg-info/10 text-info", notes: "Venue via formulaire site web", date: "13/06/2026" },
  { uuid: "2", initials: "SO", name: "Salma Ouazzani", email: "salma.ouazzani@email.ma", phone: "0623456789", sourceKey: "crm.source.referral" as const, statusKey: "crm.status.contacted" as const, statusClass: "bg-p3/10 text-p3", notes: "Recommandée par Dr. Benali", date: "12/06/2026" },
  { uuid: "3", initials: "OE", name: "Omar El Fassi", email: "omar.elfassi@email.ma", phone: "0634567890", sourceKey: "crm.source.social_media" as const, statusKey: "crm.status.qualified" as const, statusClass: "bg-secondary-container/30 text-secondary", notes: "Intéressé par la cardiologie", date: "11/06/2026" },
  { uuid: "4", initials: "IC", name: "Imane Chraibi", email: "imane.chraibi@email.ma", phone: "0645678901", sourceKey: "crm.source.campaign_email" as const, statusKey: "crm.status.converted" as const, statusClass: "bg-p4/10 text-p4", notes: "Convertie → patient", date: "10/06/2026" },
  { uuid: "5", initials: "YE", name: "Youssef El Amrani", email: "youssef.elamrani@email.ma", phone: "0656789012", sourceKey: "crm.source.walk_in" as const, statusKey: "crm.status.lost" as const, statusClass: "bg-p1/10 text-p1", notes: "Non intéressé", date: "08/06/2026" },
  { uuid: "6", initials: "NZ", name: "Nadia Zouiten", email: "nadia.zouiten@email.ma", phone: "0667890123", sourceKey: "crm.source.partner" as const, statusKey: "crm.status.new" as const, statusClass: "bg-info/10 text-info", notes: "Venue via partenaire mutuelle", date: "07/06/2026" },
  { uuid: "7", initials: "HB", name: "Hassan Bouazza", email: "hassan.bouazza@email.ma", phone: "0678901234", sourceKey: "crm.source.website" as const, statusKey: "crm.status.contacted" as const, statusClass: "bg-p3/10 text-p3", notes: "A rempli le formulaire de contact", date: "06/06/2026" },
  { uuid: "8", initials: "LK", name: "Leila Kabbaj", email: "leila.kabbaj@email.ma", phone: "0689012345", sourceKey: "crm.source.campaign_sms" as const, statusKey: "crm.status.qualified" as const, statusClass: "bg-secondary-container/30 text-secondary", notes: "A répondu à la campagne SMS", date: "05/06/2026" },
];
