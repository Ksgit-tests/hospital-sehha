import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ROUTES } from "../../router/routes";
import { useSearchStore } from "../../stores/searchStore";
import { useAuthStore } from "../../stores/authStore";
import { useNotificationStore } from "../../stores/notificationStore";
import { useLocaleStore } from "../../stores/localeStore";
import { useT } from "../../lib/i18n";

const PATIENTS_FOR_DME = [
  { name: "Sophie Laurent", uuid: "sophie-laurent-001", initials: "SL" },
  { name: "Karim Benali", uuid: "karim-benali-002", initials: "KB" },
  { name: "Marie Dubois", uuid: "marie-dubois-003", initials: "MD" },
];

const NAV_ITEMS = [
  { key: "nav.dashboard", path: ROUTES.DOCTOR_HOME, icon: "dashboard" },
  { key: "nav.queue", path: ROUTES.DOCTOR_QUEUE, icon: "group" },
  { key: "nav.agenda", path: ROUTES.DOCTOR_AGENDA, icon: "event" },
  { key: "nav.dme", path: "#", icon: "clinical_notes", dynamic: true },
  { key: "nav.settings", path: ROUTES.DOCTOR_SETTINGS, icon: "settings" },
];

export function DoctorLayout() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDMEPatientModal, setShowDMEPatientModal] = useState(false);
  const { query, setQuery } = useSearchStore();

  const { notifications, markAsRead, markAllAsRead } = useNotificationStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex min-h-screen bg-surface-container-low">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-surface border-r border-outline-variant/20 sticky top-0 h-screen z-50">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-outline-variant/10">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
          </div>
          <span className="text-primary text-lg font-bold">Sehha</span>
        </div>

        <div className="flex items-center gap-3 px-4 py-4 mx-3 mt-3 rounded-2xl bg-surface-container">
          <img alt="Dr. Sehha" className="w-10 h-10 rounded-full object-cover border-2 border-primary-fixed"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDZxsXAPCaNgaOM6pNX3y3kJrlnFsM4Fd649i3ZV4vNg3SjDDtvkHQD0DhWuBPfr-O5ci52FBL4aVzb4_2Fq5DGDvrSoe5AuXuDDWX9lkZZNwYUKMi9bg6GAdjg0cs1eNTR0EXkiIAUI1ziGQEANJcnNOkL6wg6bE07Ifwcn1sUHwiuMxVP2nzW4JRJivFY0hogLpElCDkYuRITr2TiNsUIIW-8t30cCSIstv57WRrYA5dZENVnwa7aF_JcAzqqIarR6TcIOI4A16_y" />
          <div>
            <p className="text-sm font-bold text-on-surface">Dr. Sehha</p>
            <p className="text-xs text-on-surface-variant">Oncology Specialist</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) =>
            item.dynamic ? (
              <button key={item.key} onClick={() => setShowDMEPatientModal(true)}
                className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-left"
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                {_(item.key)}
              </button>
            ) : (
              <NavLink key={item.path} to={item.path} end={item.path === ROUTES.DOCTOR_HOME}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive ? "bg-primary-container text-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                {_(item.key)}
              </NavLink>
            )
          )}
        </nav>

        <div className="px-3 pb-6 space-y-3">
          <button onClick={() => { logout(); navigate(ROUTES.LOGIN); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container rounded-xl transition-colors text-sm"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            {_("nav.logout")}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-40 bg-surface/70 backdrop-blur-md border-b border-outline-variant/10">
          <div className="flex items-center justify-between px-4 md:px-6 lg:px-8 h-16">
            <div className="hidden md:flex items-center gap-2 bg-surface-container-low rounded-full px-4 py-2 w-72">
              <span className="material-symbols-outlined text-outline text-[20px]">search</span>
              <input className="bg-transparent border-none focus:ring-0 text-sm w-full outline-none"
                placeholder={_("nav.search_patient")} type="text" value={query}
                onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="md:hidden flex items-center gap-2">
              <span className="text-primary text-lg font-bold">Sehha</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <button onClick={() => setShowNotifications((prev) => !prev)}
                  className="relative p-2 rounded-full hover:bg-surface-container transition-colors active:scale-90">
                  <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-tertiary rounded-full flex items-center justify-center text-white text-[10px] font-bold border-2 border-surface">{unreadCount}</span>
                  )}
                </button>
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-surface-white rounded-2xl shadow-xl border border-outline-variant/30 z-50 overflow-hidden">
                    <div className="p-4 border-b border-outline-variant/10 flex items-center justify-between">
                      <span className="font-bold text-on-surface">{_("nav.notifications")}</span>
                      <span className="text-xs text-on-surface-variant">{unreadCount} {_("nav.unread")}</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-sm text-on-surface-variant">{_("nav.no_notifications")}</div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} onClick={() => markAsRead(n.id)}
                            className={`p-4 hover:bg-surface-container-low transition-colors cursor-pointer border-b border-outline-variant/10 ${!n.read ? "bg-surface-container-low/50" : ""}`}>
                            <p className={`text-sm ${!n.read ? "font-bold text-primary" : "font-medium text-on-surface"}`}>{n.title}</p>
                            <p className="text-xs text-on-surface-variant mt-0.5">{n.description}</p>
                          </div>
                        ))
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div onClick={markAllAsRead} className="p-3 text-center text-xs text-primary font-bold hover:bg-surface-container-low transition-colors cursor-pointer">
                        {_("nav.mark_all_read")}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 cursor-pointer hover:bg-surface-container p-1 pr-3 rounded-full transition-colors active:scale-95">
                <img alt="Profile" className="w-8 h-8 rounded-full border border-outline-variant"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDZxsXAPCaNgaOM6pNX3y3kJrlnFsM4Fd649i3ZV4vNg3SjDDtvkHQD0DhWuBPfr-O5ci52FBL4aVzb4_2Fq5DGDvrSoe5AuXuDDWX9lkZZNwYUKMi9bg6GAdjg0cs1eNTR0EXkiIAUI1ziGQEANJcnNOkL6wg6bE07Ifwcn1sUHwiuMxVP2nzW4JRJivFY0hogLpElCDkYuRITr2TiNsUIIW-8t30cCSIstv57WRrYA5dZENVnwa7aF_JcAzqqIarR6TcIOI4A16_y" />
                <span className="hidden md:block text-sm font-medium text-on-surface">Dr. Sehha</span>
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">expand_more</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-5xl mx-auto w-full pb-16 md:pb-0">
          <Outlet />
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant/20 flex justify-around items-center h-16 safe-area-bottom z-50">
        {NAV_ITEMS.map((item) =>
          item.dynamic ? (
            <button key={item.key} onClick={() => setShowDMEPatientModal(true)}
              className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium transition-colors text-on-surface-variant"
            >
              <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
              {_(item.key)}
            </button>
          ) : (
            <NavLink key={item.path} to={item.path} end={item.path === ROUTES.DOCTOR_HOME}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium transition-colors ${isActive ? "text-primary" : "text-on-surface-variant"}`
              }
            >
              <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
              {_(item.key)}
            </NavLink>
          )
        )}
      </nav>

      {showDMEPatientModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6" onClick={() => setShowDMEPatientModal(false)}>
          <div className="bg-surface-white w-full max-w-sm rounded-3xl p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("nav.dme")}</h2>
              <button onClick={() => setShowDMEPatientModal(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">
                close
              </button>
            </div>
            <p className="text-body-md text-on-surface-variant mb-4">{_("doctor.dme.select_patient")}</p>
            <div className="space-y-2">
              {PATIENTS_FOR_DME.map((p) => (
                <button key={p.uuid} onClick={() => { setShowDMEPatientModal(false); navigate(ROUTES.DOCTOR_DME.replace(":patientUuid", p.uuid)); }}
                  className="flex items-center gap-3 w-full p-3 rounded-2xl hover:bg-surface-container-low transition-all active:scale-[0.98] text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">{p.initials}</div>
                  <span className="font-medium text-on-surface">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
