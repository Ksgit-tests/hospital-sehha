import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../services/api";
import type { AdminUpdateUserPayload } from "../../../types";
import type { User } from "../../../types/user.types";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

export function UsersPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();
  const [showFilters, setShowFilters] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [confirmingUser, setConfirmingUser] = useState<{ uuid: string; name: string } | null>(null);
  const [rejectingUser, setRejectingUser] = useState<{ uuid: string; name: string } | null>(null);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [actionMenuUser, setActionMenuUser] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editService, setEditService] = useState("");

  const { data: users } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi.getUsers(),
    staleTime: 15000,
    retry: false,
  });

  const { mutate: validateUser } = useMutation({
    mutationFn: (uuid: string) => adminApi.validateUser(uuid, { approved: true }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success(_("admin.users.validate") + " ✓"); setConfirmingUser(null); },
  });

  const { mutate: rejectUser } = useMutation({
    mutationFn: ({ uuid, reason }: { uuid: string; reason: string }) => adminApi.validateUser(uuid, { approved: false, reason }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success(_("admin.users.rejected") + " ✓"); setRejectingUser(null); setRejectReason(""); },
  });

  const { mutate: deleteUser } = useMutation({
    mutationFn: (uuid: string) => adminApi.deleteUser(uuid),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success(_("common.saved") + " ✓"); },
  });

  const { mutate: updateUser } = useMutation({
    mutationFn: ({ uuid, payload }: { uuid: string; payload: AdminUpdateUserPayload }) =>
      adminApi.updateUser(uuid, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-users"] }); toast.success(_("common.saved") + " ✓"); setEditingUser(null); },
  });

  const USERS = users && users.length > 0 ? users.map(u => ({
    uuid: u.uuid,
    initials: `${u.firstName[0]}${u.lastName[0]}`,
    name: `${u.firstName} ${u.lastName}`,
    email: u.email,
    roleKey: u.role === "medecin" || u.role === "doctor" ? "admin.users.doctor" : u.role === "infirmier" || u.role === "nurse" ? "admin.users.nurse" : "admin.users.admin",
    service: (u as User & Record<string, string>).service || (u as User & Record<string, string>).specialty || "",
    statusKey: u.status === "active" ? "admin.users.status_active" : u.status === "pending" ? "admin.users.status_pending" : u.status === "rejected" ? "admin.users.status_rejected" : "admin.users.status_inactive",
    statusClass: u.status === "active" ? "bg-p4/10 text-p4 border-p4/20" : u.status === "pending" ? "bg-p3/10 text-p3 border-p3/20" : u.status === "rejected" ? "bg-p1/10 text-p1 border-p1/20" : "bg-surface-container text-on-surface-variant border-border-subtle",
  })) : [
    { initials: "SM", name: "Dr. Sarah Martin", email: "sarah.martin@sehha.ai", roleKey: "admin.users.col_role", service: "Cardiologie", statusKey: "admin.users.status_pending", statusClass: "bg-p3/10 text-p3 border-p3/20" },
    { initials: "MD", name: "Inf. Marc Dupont", email: "marc.dupont@sehha.ai", roleKey: "admin.users.col_role", service: "Urgences", statusKey: "admin.users.status_active", statusClass: "bg-p4/10 text-p4 border-p4/20" },
    { initials: "LP", name: "Dr. Léa Petit", email: "lea.petit@sehha.ai", roleKey: "admin.users.col_role", service: "Pédiatrie", statusKey: "admin.users.status_active", statusClass: "bg-p4/10 text-p4 border-p4/20" },
    { initials: "SR", name: "Inf. Sophie Robert", email: "sophie.robert@sehha.ai", roleKey: "admin.users.col_role", service: "Réanimation", statusKey: "admin.users.status_rejected", statusClass: "bg-p1/10 text-p1 border-p1/20" },
    { initials: "JL", name: "Dr. Jean Lefebvre", email: "jean.lefebvre@sehha.ai", roleKey: "admin.users.col_role", service: "Neurologie", statusKey: "admin.users.status_active", statusClass: "bg-p4/10 text-p4 border-p4/20" },
    { initials: "CB", name: "Inf. Claire Bernard", email: "claire.bernard@sehha.ai", roleKey: "admin.users.col_role", service: "Pédiatrie", statusKey: "admin.users.status_active", statusClass: "bg-p4/10 text-p4 border-p4/20" },
    { initials: "AM", name: "Dr. Ahmed Mansour", email: "ahmed.mansour@sehha.ai", roleKey: "admin.users.col_role", service: "Chirurgie", statusKey: "admin.users.status_pending", statusClass: "bg-p3/10 text-p3 border-p3/20" },
    { initials: "ED", name: "Inf. Élodie Dubois", email: "elodie.dubois@sehha.ai", roleKey: "admin.users.col_role", service: "Cardiologie", statusKey: "admin.users.status_inactive", statusClass: "bg-surface-container text-on-surface-variant border-border-subtle" },
  ];

  return (
    <div className="space-y-card-gap">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">people</span>
            {_("admin.users.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("admin.users.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters((v) => !v)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            {_("admin.users.filters")}
          </button>
          <button onClick={() => setShowAddUser((v) => !v)} className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            {_("admin.users.add")}
          </button>
        </div>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        {[
          { labelKey: "admin.users.total", count: 284, color: "bg-primary/10 text-primary" },
          { labelKey: "admin.users.doctors", count: 124, color: "bg-secondary-container/30 text-secondary" },
          { labelKey: "admin.users.nurses", count: 142, color: "bg-secondary-container/30 text-secondary" },
          { labelKey: "admin.users.pending", count: 12, color: "bg-p3/10 text-p3" },
          { labelKey: "admin.users.active", count: 248, color: "bg-p4/10 text-p4" },
        ].map((chip) => (
          <span key={chip.labelKey} className={`px-4 py-2 rounded-full text-sm font-bold ${chip.color}`}>
            {_(chip.labelKey)} — {chip.count}
          </span>
        ))}
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.search")}</label>
              <input type="text" placeholder={_("admin.users.search_placeholder")} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.role")}</label>
              <select className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option>{_("admin.users.all")}</option>
                <option>{_("admin.users.doctor")}</option>
                <option>{_("admin.users.nurse")}</option>
                <option>{_("admin.users.admin")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.status")}</label>
              <select className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option>{_("admin.users.all")}</option>
                <option>{_("admin.users.status_active")}</option>
                <option>{_("admin.users.status_pending")}</option>
                <option>{_("admin.users.status_inactive")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.service")}</label>
              <input type="text" placeholder={_("admin.users.service_placeholder")} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowFilters(false)} className="px-4 py-2 rounded-full text-sm font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors">{_("admin.users.clear")}</button>
            <button className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:opacity-85 transition-all">{_("admin.users.apply")}</button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[650px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-border-subtle">
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.users.col_user")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.users.col_role")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.users.col_service")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.users.col_status")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider text-right">{_("admin.users.col_actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {USERS.map((u) => (
              <tr key={u.name} className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-sm font-bold text-primary">{u.initials}</div>
                    <div>
                      <p className="font-bold text-on-surface">{u.name}</p>
                      <p className="text-xs text-on-surface-variant">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="text-sm text-on-surface-variant">{_(u.roleKey)}</span>
                </td>
                <td className="px-6 py-5 text-sm text-on-surface-variant">{u.service}</td>
                <td className="px-6 py-5">
                  <span className={`text-xs px-3 py-1 rounded-full font-bold border ${u.statusClass}`}>{_(u.statusKey)}</span>
                </td>
                <td className="px-6 py-5 text-right relative">
                  <div className="flex gap-2 justify-end">
                    {u.statusKey === "admin.users.status_pending" && (
                      <>
                        <button onClick={() => setConfirmingUser({ uuid: u.uuid, name: u.name })} className="px-3 py-2 rounded-xl bg-p4/10 text-p4 text-xs font-bold hover:bg-p4/20 transition-colors">{_("admin.users.validate")}</button>
                        <button onClick={() => setRejectingUser({ uuid: u.uuid, name: u.name })} className="px-3 py-2 rounded-xl bg-p1/10 text-p1 text-xs font-bold hover:bg-p1/20 transition-colors">{_("admin.users.reject")}</button>
                      </>
                    )}
                    <button onClick={() => { setEditingUser(u.name); setEditName(u.name); setEditEmail(u.email); setEditService(u.service); }} className="px-3 py-2 rounded-xl bg-surface-container text-xs font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                      {_("admin.users.edit")}
                    </button>
                    <div className="relative">
                      <button onClick={() => setActionMenuUser(actionMenuUser === u.name ? null : u.name)} className="px-3 py-2 rounded-xl bg-surface-container text-xs font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                        <span className="material-symbols-outlined text-[16px]">more_vert</span>
                      </button>
                      {actionMenuUser === u.name && (
                        <div className="absolute right-0 mt-1 bg-surface-white rounded-xl shadow-xl border border-outline-variant/30 py-1 w-56 z-50" onClick={(e) => e.stopPropagation()}>
                          <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-on-surface hover:bg-surface-container-low transition-colors">
                            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">visibility</span>
                            Voir le profil
                          </button>
                          <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-on-surface hover:bg-surface-container-low transition-colors">
                            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">lock_reset</span>
                            Réinitialiser mot de passe
                          </button>
                          <div className="border-t border-border-subtle my-1"></div>
                          <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-p1 hover:bg-p1/5 transition-colors">
                            <span className="material-symbols-outlined text-[18px] text-p1">block</span>
                            Bloquer
                          </button>
                          <button onClick={() => {
                            const target = USERS.find(ux => ux.name === actionMenuUser);
                            if (target) deleteUser(target.uuid);
                            setActionMenuUser(null);
                          }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-p1 hover:bg-p1/5 transition-colors">
                            <span className="material-symbols-outlined text-[18px] text-p1">delete</span>
                            Supprimer
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddUser(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.users.add_title")}</h2>
              <button onClick={() => setShowAddUser(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.last_name")}</label>
                  <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.first_name")}</label>
                  <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.email")}</label>
                <input type="email" className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.role")}</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option>{_("admin.users.doctor")}</option>
                  <option>{_("admin.users.nurse")}</option>
                  <option>{_("admin.users.admin")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.service")}</label>
                <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.phone")}</label>
                <input type="tel" className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowAddUser(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("admin.users.cancel")}</button>
              <button className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("admin.users.add")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm User Modal */}
      {confirmingUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmingUser(null); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.users.confirm_title")}</h2>
              <button onClick={() => setConfirmingUser(null)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <span className="material-symbols-outlined text-5xl text-p3">how_to_reg</span>
              <p className="text-on-surface font-medium">{_("admin.users.confirm_message")}</p>
              <p className="text-lg font-bold text-primary">{confirmingUser}</p>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setConfirmingUser(null)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("admin.users.cancel")}</button>
              <button onClick={() => validateUser(confirmingUser.uuid)}
                className="px-5 py-2.5 rounded-full bg-p4 text-white font-medium hover:opacity-85 transition-all">{_("admin.users.validate")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Reject User Modal */}
      {rejectingUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setRejectingUser(null); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.users.reject_title")}</h2>
              <button onClick={() => setRejectingUser(null)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <p className="text-on-surface font-medium">{_("admin.users.reject_message")} <span className="font-bold text-primary">{rejectingUser.name}</span></p>
              <div>
                <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.reject_reason")}</label>
                <textarea rows={4} value={rejectReason} onChange={e => setRejectReason(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" placeholder={_("admin.users.reject_reason_placeholder")}></textarea>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setRejectingUser(null)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("admin.users.cancel")}</button>
              <button onClick={() => rejectUser({ uuid: rejectingUser.uuid, reason: rejectReason })} className="px-5 py-2.5 rounded-full bg-p1 text-white font-medium hover:opacity-85 transition-all">{_("admin.users.reject")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (() => {
        const editUser = USERS.find(u => u.name === editingUser);
        if (!editUser) return null;
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
            onClick={(e) => { if (e.target === e.currentTarget) setEditingUser(null); }}>
            <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.users.edit_title")}</h2>
                <button onClick={() => setEditingUser(null)}
                  className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.name")}</label>
                  <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.email")}</label>
                  <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.role")}</label>
                  <select className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                    <option>{_("admin.users.doctor")}</option>
                    <option>{_("admin.users.nurse")}</option>
                    <option>{_("admin.users.admin")}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.service")}</label>
                  <input type="text" value={editService} onChange={e => setEditService(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-on-surface-variant mb-1">{_("admin.users.phone")}</label>
                  <input type="tel" className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>
              <div className="flex gap-3 justify-end mt-6">
                <button onClick={() => setEditingUser(null)}
                  className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("admin.users.cancel")}</button>
                <button onClick={() => {
                  const payload: AdminUpdateUserPayload = {};
                  if (editName) { payload.firstName = editName.split(" ")[0]; payload.lastName = editName.split(" ").slice(1).join(" "); }
                  if (editEmail) payload.email = editEmail;
                  if (editService) payload.service = editService;
                  updateUser({ uuid: editUser.uuid, payload });
                }} className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("admin.users.save")}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Action Menu Backdrop */}
      {actionMenuUser && (
        <div className="fixed inset-0 z-40" onClick={() => setActionMenuUser(null)} />
      )}
    </div>
  );
}
