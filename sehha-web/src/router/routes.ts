// ============================================
// CONSTANTES DES ROUTES
// Centralisé pour éviter les typos
// ============================================

export const ROUTES = {
  // Redirection racine
  HOME: "/",

  // Public
  LOGIN: "/login",
  OTP: "/auth/otp",
  FORGOT_PASSWORD: "/auth/forgot-password",
  REGISTER_PATIENT: "/register/patient",
  REGISTER_PROFESSIONAL: "/register/professional",

  // Patient
  PATIENT_HOME: "/patient",
  PATIENT_TRIAGE: "/patient/triage",
  PATIENT_APPOINTMENTS: "/patient/appointments",
  PATIENT_DOCUMENTS: "/patient/documents",
  PATIENT_SETTINGS: "/patient/settings",

  // Médecin
  DOCTOR_HOME: "/doctor",
  DOCTOR_QUEUE: "/doctor/queue",
  DOCTOR_AGENDA: "/doctor/agenda",
  DOCTOR_DME: "/doctor/dme/:patientUuid",
  DOCTOR_SETTINGS: "/doctor/settings",

  // Infirmier
  NURSE_HOME: "/nurse",
  NURSE_TRIAGE_QUEUE: "/nurse/triage-queue",
  NURSE_BEDS: "/nurse/beds",

  // Admin
  ADMIN_HOME: "/admin",
  ADMIN_USERS: "/admin/users",
  ADMIN_EQUIPMENT: "/admin/equipment",
  ADMIN_PATIENTS: "/admin/patients",
  ADMIN_DME: "/admin/dme/:patientUuid",

  // CRM
  CRM_HOME: "/admin/crm",
  CRM_LEADS: "/admin/crm/leads",
  CRM_CAMPAIGNS: "/admin/crm/campaigns",

  // Fallback
  NOT_FOUND: "*",
} as const;

// Type-safe navigation
export type RouteKey = keyof typeof ROUTES;
