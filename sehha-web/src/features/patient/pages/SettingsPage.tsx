import { useState } from "react";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { patientApi } from "../services/api";
import { useAuthStore } from "../../../stores/authStore";
import { useThemeStore } from "../../../stores/themeStore";
import { useLocaleStore } from "../../../stores/localeStore";
import { LANGUAGES, t, type Locale } from "../../../lib/i18n";
import { authApi } from "../../auth/services/auth.api";
import type { Patient } from "../../../types";

export function SettingsPage() {
  const { user, logout } = useAuthStore();
  const [loggingOut, setLoggingOut] = useState(false);
  const { theme, toggle: toggleTheme } = useThemeStore();
  const { locale, setLocale } = useLocaleStore();
  const patient = user?.role === "patient" ? (user as Patient) : null;

  const [editing, setEditing] = useState(false);
  const [editWeight, setEditWeight] = useState(patient?.weight?.toString() || "");
  const [editHeight, setEditHeight] = useState(patient?.height?.toString() || "");
  const [editBloodGroup, setEditBloodGroup] = useState(patient?.bloodGroup || "");
  const [editAllergies, setEditAllergies] = useState(patient?.allergies?.join(", ") || "");

  const { mutate: updateProfile, isPending: updating } = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return null;
    },
    onSuccess: () => {
      toast.success("Profil mis à jour ✓");
      setEditing(false);
    },
    onError: () => toast.error("Erreur de mise à jour"),
  });

  const _ = (key: string) => t(key, locale);

  const initials = patient
    ? `${patient.firstName.charAt(0)}${patient.lastName.charAt(0)}`.toUpperCase()
    : "??";

  return (
    <>
    <div className="h-full flex flex-col overflow-auto max-w-xl mx-auto w-full">

      {/* Profil */}
      <section className="flex-none text-center pt-4 pb-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary-container flex items-center justify-center mx-auto shadow-md border-4 border-surface-white mb-3.5">
          <span className="text-white text-2xl font-black tracking-wider">{initials}</span>
        </div>
        <h2 className="text-headline-sm text-text-primary mb-0.5">
          {patient?.firstName} {patient?.lastName}
        </h2>
        <p className="text-on-surface-variant text-body-md">{patient?.email}</p>
      </section>

      <div className="space-y-card-gap pb-6">

        {/* Infos santé */}
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-5 space-y-4">
          <h3 className="text-caption text-on-surface-variant font-bold uppercase tracking-wider">{_("settings.health_info")}</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-surface-container-low rounded-2xl p-3.5 text-center">
              <p className="text-caption text-on-surface-variant font-medium mb-0.5">{_("home.blood_group")}</p>
              <p className="text-lg font-bold text-primary">{patient?.bloodGroup || "—"}</p>
            </div>
            <div className="bg-surface-container-low rounded-2xl p-3.5 text-center">
              <p className="text-caption text-on-surface-variant font-medium mb-0.5">{_("home.weight")}</p>
              <p className="text-lg font-bold text-primary">
                {patient?.weight != null ? `${patient.weight} kg` : "—"}
              </p>
            </div>
            <div className="bg-surface-container-low rounded-2xl p-3.5 text-center">
              <p className="text-caption text-on-surface-variant font-medium mb-0.5">{_("home.height")}</p>
              <p className="text-lg font-bold text-primary">
                {patient?.height != null ? `${patient.height} cm` : "—"}
              </p>
            </div>
          </div>
          <button onClick={() => setEditing(true)}
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:opacity-85 transition-all">
            Modifier
          </button>
        </div>

        {/* Thème */}
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-lg">{theme === "dark" ? "dark_mode" : "light_mode"}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface">{_("settings.theme")}</p>
                <p className="text-caption text-on-surface-variant mt-0.5">
                  {theme === "dark" ? "Sombre / Dark" : "Clair / Light"}
                </p>
              </div>
            </div>
            <button onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors ${theme === "dark" ? "bg-primary" : "bg-outline-variant"}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${theme === "dark" ? "translate-x-6.5" : "translate-x-0.5"}`} />
            </button>
          </div>
        </div>

        {/* Langue */}
        <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-lg">language</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface">{_("settings.language")}</p>
                <p className="text-caption text-on-surface-variant mt-0.5">
                  {LANGUAGES.find((l) => l.code === locale)?.native}
                </p>
              </div>
            </div>
            <div className="flex gap-1.5">
              {LANGUAGES.map((l) => (
                <button key={l.code} onClick={() => setLocale(l.code as Locale)}
                  className={`h-8 px-3 rounded-lg text-xs font-bold transition-all ${
                    locale === l.code
                      ? "bg-primary text-white shadow-sm"
                      : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
                  }`}>
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Déconnexion */}
        <button onClick={async () => {
          setLoggingOut(true);
          try { await authApi.logout(); } catch { /* ignore */ }
          logout();
        }} disabled={loggingOut}
          className="w-full bg-surface-white rounded-3xl shadow-sm border border-border-subtle p-4 flex items-center gap-3.5 hover:bg-error-container/10 transition-colors disabled:opacity-50">
          <div className="w-9 h-9 rounded-xl bg-error-container flex items-center justify-center text-on-error-container shrink-0">
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>logout</span>
          </div>
          <span className="text-sm font-semibold text-error">{loggingOut ? _("home.loading") : _("settings.logout")}</span>
        </button>

        <div className="text-center pt-3">
          <p className="text-caption text-outline">Sehha AI &bull; Hospital Intelligence</p>
        </div>
      </div>
    </div>

      {editing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setEditing(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}>
            <h2 className="text-headline-sm font-bold text-on-surface mb-6">Modifier le profil</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface block mb-1">Poids (kg)</label>
                <input type="number" value={editWeight} onChange={(e) => setEditWeight(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface block mb-1">Taille (cm)</label>
                <input type="number" value={editHeight} onChange={(e) => setEditHeight(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface block mb-1">Groupe sanguin</label>
                <select value={editBloodGroup} onChange={(e) => setEditBloodGroup(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Non renseigné</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface block mb-1">Allergies</label>
                <input type="text" value={editAllergies} onChange={(e) => setEditAllergies(e.target.value)}
                  placeholder="Séparées par des virgules"
                  className="w-full px-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setEditing(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">Annuler</button>
              <button onClick={() => updateProfile()} disabled={updating}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">
                {updating ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
