import { useState, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { doctorApi } from "../services/api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import { useAuthStore } from "../../../stores/authStore";
import toast from "react-hot-toast";

export function SettingsPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const user = useAuthStore((s) => s.user);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [showSessionsModal, setShowSessionsModal] = useState(false);

  const [profileName, setProfileName] = useState("Dr. Sehha");
  const [profileSpecialty, setProfileSpecialty] = useState("Oncology Specialist");
  const [profilePhone, setProfilePhone] = useState("+216 50 123 456");
  const [profileEmail, setProfileEmail] = useState("dr.sehha@sehha.ai");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { mutate: updateProfile, isPending: isUpdatingProfile } = useMutation({
    mutationFn: () =>
      doctorApi.updateProfile({
        lastName: profileName,
        specialty: profileSpecialty,
        phone: profilePhone,
        email: profileEmail,
      }),
    onSuccess: () => {
      setShowEditProfile(false);
      toast.success(_("common.saved") + " ✓");
    },
    onError: () => toast.error(_("common.error")),
  });

  const { mutate: changePassword, isPending: isChangingPassword } = useMutation({
    mutationFn: () =>
      doctorApi.changePassword({
        oldPassword,
        newPassword,
        confirmPassword,
      }),
    onSuccess: () => {
      setShowPasswordModal(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(_("common.saved") + " ✓");
    },
    onError: () => toast.error(_("common.error")),
  });

  return (
    <div className="space-y-card-gap">
      <div>
        <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
          <span className="material-symbols-outlined">settings</span>
          {_("doctor.settings.title")}
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">{_("doctor.settings.subtitle")}</p>
      </div>

      {/* Profile Card */}
      <div className="bg-surface-white p-6 rounded-3xl shadow-sm border border-border-subtle">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-white text-3xl font-bold">
              {user?.firstName?.[0] || "D"}{user?.lastName?.[0] || "S"}
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 w-7 h-7 bg-surface-white rounded-full flex items-center justify-center border border-border-subtle shadow-sm hover:bg-surface-container transition-colors">
              <span className="material-symbols-outlined text-[16px] text-primary">edit</span>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" />
          </div>
          <div className="flex-1">
            <h2 className="text-headline-sm font-headline-sm text-primary">{user?.firstName ? `${user.firstName} ${user.lastName}` : "Dr. Sehha"}</h2>
            <p className="text-sm text-on-surface-variant">{user?.specialty || "Oncology Specialist"}</p>
            <p className="text-sm text-on-surface-variant">{user?.email || "dr.sehha@sehha.ai"}</p>
            <p className="text-sm text-on-surface-variant">{user?.phone || "+216 50 123 456"}</p>
          </div>
          <button onClick={() => setShowEditProfile(!showEditProfile)} className="px-6 py-3 rounded-full border border-primary text-primary font-bold hover:bg-primary/5 transition-colors">
            {_("doctor.settings.edit_profile")}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-card-gap">
        {/* Préférences */}
        <div className="bg-surface-white p-6 rounded-3xl shadow-sm border border-border-subtle space-y-4">
          <h2 className="text-label-md font-bold uppercase text-primary">{_("doctor.settings.preferences")}</h2>
          {[
            { labelKey: "doctor.settings.language", valueKey: "doctor.settings.lang_fr", icon: "language" },
            { labelKey: "doctor.settings.theme", valueKey: "doctor.settings.theme_light", icon: "light_mode" },
            { labelKey: "doctor.settings.notifications", valueKey: "doctor.settings.notif_on", icon: "notifications" },
            { labelKey: "doctor.settings.sound", valueKey: "doctor.settings.sound_off", icon: "volume_off" },
          ].map((pref) => (
            <div key={pref.labelKey} className="flex items-center justify-between py-3 border-b border-border-subtle last:border-0">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-outline text-[20px]">{pref.icon}</span>
                <span className="text-sm text-on-surface">{_(pref.labelKey)}</span>
              </div>
              <span className="text-sm font-medium text-on-surface-variant">{_(pref.valueKey)}</span>
            </div>
          ))}
        </div>

        {/* Sécurité */}
        <div className="bg-surface-white p-6 rounded-3xl shadow-sm border border-border-subtle space-y-4">
          <h2 className="text-label-md font-bold uppercase text-primary">{_("doctor.settings.security")}</h2>
          {[
            { labelKey: "doctor.settings.password", descKey: "doctor.settings.password_last", icon: "lock" },
            { labelKey: "doctor.settings.two_factor", descKey: "doctor.settings.2fa_email", icon: "security" },
            { labelKey: "doctor.settings.active_sessions", descKey: "doctor.settings.sessions", icon: "devices" },
          ].map((sec, idx) => (
            <div key={sec.labelKey} className="flex items-center justify-between py-3 border-b border-border-subtle last:border-0">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-outline text-[20px]">{sec.icon}</span>
                <div>
                  <span className="text-sm text-on-surface">{_(sec.labelKey)}</span>
                  <p className="text-xs text-on-surface-variant">{_(sec.descKey)}</p>
                </div>
              </div>
              <button onClick={() => { if (idx === 0) setShowPasswordModal(true); else if (idx === 1) setShow2FAModal(true); else setShowSessionsModal(true); }} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                {_("common.edit")}
              </button>
            </div>
          ))}
        </div>
      </div>

      {showEditProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowEditProfile(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.settings.edit_profile")}</h2>
              <button onClick={() => setShowEditProfile(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.name")}</label>
                <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.specialty")}</label>
                <input type="text" value={profileSpecialty} onChange={(e) => setProfileSpecialty(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.phone")}</label>
                <input type="tel" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.email")}</label>
                <input type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowEditProfile(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => updateProfile()} disabled={isUpdatingProfile}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">{isUpdatingProfile ? _("common.loading") : _("common.save")}</button>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPasswordModal(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.settings.password")}</h2>
              <button onClick={() => setShowPasswordModal(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.old_password")}</label>
                <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.new_password")}</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.confirm_password")}</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowPasswordModal(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => changePassword()} disabled={isChangingPassword}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">{isChangingPassword ? _("common.loading") : _("common.change")}</button>
            </div>
          </div>
        </div>
      )}

      {show2FAModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShow2FAModal(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.settings.two_factor")}</h2>
              <button onClick={() => setShow2FAModal(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-on-surface">{_("doctor.settings.2fa_status")}</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-on-surface-variant">{_("doctor.settings.disabled")}</span>
                  <div className="w-10 h-5 rounded-full bg-surface-container-high relative cursor-pointer transition-colors">
                    <div className="w-4 h-4 rounded-full bg-white shadow-sm absolute top-0.5 left-0.5 transition-transform" />
                  </div>
                  <span className="text-sm text-on-surface-variant">{_("doctor.settings.enabled")}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.2fa_method")}</label>
                <select className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors">
                  <option value="sms">SMS</option>
                  <option value="email">Email</option>
                  <option value="app">{_("doctor.settings.2fa_app")}</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.settings.2fa_contact")}</label>
                <input type="text" className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShow2FAModal(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("common.save")}</button>
            </div>
          </div>
        </div>
      )}

      {showSessionsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowSessionsModal(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.settings.active_sessions")}</h2>
              <button onClick={() => setShowSessionsModal(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              {[
                { device: "Windows — Chrome", location: "Paris", current: true },
                { device: "iPhone — Safari", location: "Paris", current: false },
              ].map((session, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-surface-container-low border border-border-subtle">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-on-surface-variant">{session.current ? "laptop" : "phone_iphone"}</span>
                    <div>
                      <p className="text-sm font-medium text-on-surface">{session.device}</p>
                      <p className="text-xs text-on-surface-variant">{session.location}{session.current ? ` — ${_("doctor.settings.current_session")}` : ""}</p>
                    </div>
                  </div>
                  {!session.current && (
                    <button className="px-3 py-1.5 rounded-full bg-tertiary/10 text-tertiary text-xs font-bold hover:bg-tertiary/20 transition-colors">{_("doctor.settings.revoke")}</button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowSessionsModal(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
