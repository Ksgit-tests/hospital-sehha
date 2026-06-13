import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ROUTES } from "../../router/routes";
import { useAuthStore } from "../../stores/authStore";
import { useLocaleStore } from "../../stores/localeStore";
import { useT } from "../../lib/i18n";

const NAV_ITEMS = [
  { key: "nav.home", path: ROUTES.PATIENT_HOME, icon: "home" },
  { key: "nav.triage", path: ROUTES.PATIENT_TRIAGE, icon: "monitor_heart" },
  { key: "nav.appointments", path: ROUTES.PATIENT_APPOINTMENTS, icon: "calendar_month" },
  { key: "nav.documents", path: ROUTES.PATIENT_DOCUMENTS, icon: "description" },
  { key: "nav.settings", path: ROUTES.PATIENT_SETTINGS, icon: "settings" },
];

export function PatientLayout() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);

  return (
    <div className="flex min-h-screen bg-surface-container-low">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-surface border-r border-outline-variant/20 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-outline-variant/10">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
          </div>
          <span className="text-primary text-lg font-bold">Sehha</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === ROUTES.PATIENT_HOME}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary-container text-primary shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                }`
              }
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              {_(item.key)}
            </NavLink>
          ))}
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

      {/* Contenu principal */}
      <main className="flex-1 flex flex-col min-h-screen">
        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-5xl mx-auto w-full pb-16 md:pb-0">
          <Outlet />
        </div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant/20 flex justify-around items-center h-16 safe-area-bottom z-50">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === ROUTES.PATIENT_HOME}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 text-xs font-medium transition-colors ${
                isActive ? "text-primary" : "text-on-surface-variant"
              }`
            }
          >
            <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
            {_(item.key)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
