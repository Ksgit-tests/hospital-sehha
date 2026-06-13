// ============================================
// ROUTER — Configuration des routes
// Lazy loading + guards RBAC
// ============================================

import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { NotFound } from "../components/shared/NotFound";
import { PatientLayout } from "../components/layouts/PatientLayout";
import { DoctorLayout } from "../components/layouts/DoctorLayout";
import { NurseLayout } from "../components/layouts/NurseLayout";
import { AdminLayout } from "../components/layouts/AdminLayout";
import { ROUTES } from "./routes";
import { useLocaleStore } from "../stores/localeStore";
import { useT } from "../lib/i18n";

// Redirection racine (bypass auth — redirige vers login)
function HomeRedirect() {
  return <Navigate to={ROUTES.LOGIN} replace />;
}

// ---- Pages publiques ----
const LoginPage = lazy(() =>
  import("@/features/auth/pages/LoginPage").then((m) => ({
    default: m.LoginPage,
  })),
);
const OtpPage = lazy(() =>
  import("@/features/auth/pages/OtpPage").then((m) => ({
    default: m.OtpPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import("@/features/auth/pages/ForgotPasswordPage").then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const RegisterPatientPage = lazy(() =>
  import("@/features/auth/pages/RegisterPatientPage").then((m) => ({
    default: m.RegisterPatientPage,
  })),
);
const RegisterProfessionalPage = lazy(() =>
  import("@/features/auth/pages/RegisterProfessionalPage").then((m) => ({
    default: m.RegisterProfessionalPage,
  })),
);

// ---- Pages Patient ----
const PatientHomePage = lazy(() =>
  import("@/features/patient/pages/HomePage").then((m) => ({
    default: m.HomePage,
  })),
);
const PatientTriagePage = lazy(() =>
  import("@/features/patient/pages/TriagePage").then((m) => ({
    default: m.TriagePage,
  })),
);
const PatientAppointmentsPage = lazy(() =>
  import("@/features/patient/pages/AppointmentsPage").then((m) => ({
    default: m.AppointmentsPage,
  })),
);
const PatientDocumentsPage = lazy(() =>
  import("@/features/patient/pages/DocumentsPage").then((m) => ({
    default: m.DocumentsPage,
  })),
);
const PatientSettingsPage = lazy(() =>
  import("@/features/patient/pages/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

// ---- Pages Médecin ----
const DoctorHomePage = lazy(() =>
  import("@/features/doctor/pages/HomePage").then((m) => ({
    default: m.HomePage,
  })),
);
const DoctorQueuePage = lazy(() =>
  import("@/features/doctor/pages/QueuePage").then((m) => ({
    default: m.QueuePage,
  })),
);
const DoctorAgendaPage = lazy(() =>
  import("@/features/doctor/pages/AgendaPage").then((m) => ({
    default: m.AgendaPage,
  })),
);
const DoctorDmePage = lazy(() =>
  import("@/features/doctor/pages/DmePage").then((m) => ({
    default: m.DmePage,
  })),
);
const DoctorSettingsPage = lazy(() =>
  import("@/features/doctor/pages/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

// ---- Pages Infirmier ----
const NurseHomePage = lazy(() =>
  import("@/features/nurse/pages/HomePage").then((m) => ({
    default: m.HomePage,
  })),
);
const NurseTriageQueuePage = lazy(() =>
  import("@/features/nurse/pages/TriageQueuePage").then((m) => ({
    default: m.TriageQueuePage,
  })),
);
const NurseBedsPage = lazy(() =>
  import("@/features/nurse/pages/BedsPage").then((m) => ({
    default: m.BedsPage,
  })),
);

// ---- Pages Admin ----
const AdminHomePage = lazy(() =>
  import("@/features/admin/pages/HomePage").then((m) => ({
    default: m.HomePage,
  })),
);
const AdminUsersPage = lazy(() =>
  import("@/features/admin/pages/UsersPage").then((m) => ({
    default: m.UsersPage,
  })),
);
const AdminEquipmentPage = lazy(() =>
  import("@/features/admin/pages/EquipmentPage").then((m) => ({
    default: m.EquipmentPage,
  })),
);
const AdminPatientsPage = lazy(() =>
  import("@/features/admin/pages/PatientsPage").then((m) => ({
    default: m.PatientsPage,
  })),
);
const AdminDmePage = lazy(() =>
  import("@/features/admin/pages/DmePage").then((m) => ({
    default: m.DmePage,
  })),
);

// ---- Pages CRM ----
const CrmDashboard = lazy(() =>
  import("@/features/crm/pages/CrmDashboard").then((m) => ({
    default: m.CrmDashboard,
  })),
);
const CrmLeadsPage = lazy(() =>
  import("@/features/crm/pages/LeadsPage").then((m) => ({
    default: m.LeadsPage,
  })),
);
const CrmCampaignsPage = lazy(() =>
  import("@/features/crm/pages/CampaignsPage").then((m) => ({
    default: m.CampaignsPage,
  })),
);

// ---- Fallback pendant lazy loading ----
function LoadingFallback() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-text-secondary text-sm">{_("common.loading")}</p>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* ============ REDIRECTION RACINE ============ */}
        <Route path={ROUTES.HOME} element={<HomeRedirect />} />

        {/* ============ PUBLIC (pas protégé) ============ */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.OTP} element={<OtpPage />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route
          path={ROUTES.REGISTER_PATIENT}
          element={<RegisterPatientPage />}
        />
        <Route
          path={ROUTES.REGISTER_PROFESSIONAL}
          element={<RegisterProfessionalPage />}
        />

        {/* ============ PATIENT ============ */}
        <Route
          element={
            <ProtectedRoute requiredRole="patient">
              <PatientLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.PATIENT_HOME} element={<PatientHomePage />} />
          <Route path={ROUTES.PATIENT_TRIAGE} element={<PatientTriagePage />} />
          <Route
            path={ROUTES.PATIENT_APPOINTMENTS}
            element={<PatientAppointmentsPage />}
          />
          <Route
            path={ROUTES.PATIENT_DOCUMENTS}
            element={<PatientDocumentsPage />}
          />
          <Route
            path={ROUTES.PATIENT_SETTINGS}
            element={<PatientSettingsPage />}
          />
        </Route>

        {/* ============ MÉDECIN ============ */}
        <Route
          element={
            <ProtectedRoute requiredRole="medecin">
              <DoctorLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.DOCTOR_HOME} element={<DoctorHomePage />} />
          <Route path={ROUTES.DOCTOR_QUEUE} element={<DoctorQueuePage />} />
          <Route path={ROUTES.DOCTOR_AGENDA} element={<DoctorAgendaPage />} />
          <Route path={ROUTES.DOCTOR_DME} element={<DoctorDmePage />} />
          <Route path={ROUTES.DOCTOR_SETTINGS} element={<DoctorSettingsPage />} />
        </Route>

        {/* ============ INFIRMIER ============ */}
        <Route
          element={
            <ProtectedRoute requiredRole="infirmier">
              <NurseLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.NURSE_HOME} element={<NurseHomePage />} />
          <Route
            path={ROUTES.NURSE_TRIAGE_QUEUE}
            element={<NurseTriageQueuePage />}
          />
          <Route path={ROUTES.NURSE_BEDS} element={<NurseBedsPage />} />
        </Route>

        {/* ============ ADMIN ============ */}
        <Route
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.ADMIN_HOME} element={<AdminHomePage />} />
          <Route path={ROUTES.ADMIN_USERS} element={<AdminUsersPage />} />
          <Route path={ROUTES.ADMIN_PATIENTS} element={<AdminPatientsPage />} />
          <Route path={ROUTES.ADMIN_DME} element={<AdminDmePage />} />
          <Route path={ROUTES.ADMIN_EQUIPMENT} element={<AdminEquipmentPage />} />
          <Route path={ROUTES.CRM_HOME} element={<CrmDashboard />} />
          <Route path={ROUTES.CRM_LEADS} element={<CrmLeadsPage />} />
          <Route path={ROUTES.CRM_CAMPAIGNS} element={<CrmCampaignsPage />} />
        </Route>

        {/* ============ 404 ============ */}
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
