import { get, post, put, postForm } from "../../../lib/api.helpers";
import type {
  PatientDME,
  Vitals,
  CreateVitalsPayload,
  Consultation,
  Prescription,
  CreatePrescriptionPayload,
  MedicalDocument,
} from "../../../types";

export interface DoctorQueueItem {
  uuid: string;
  name: string;
  age: number;
  reason: string;
  waitMinutes: number;
  score: "P1" | "P2" | "P3" | "P4";
  initials: string;
}

export interface AgendaSlot {
  uuid: string;
  time: string;
  title: string;
  patient: string;
  type: string;
  color?: string;
}

export interface DoctorDashboardKPI {
  label: string;
  value: number | string;
  icon: string;
  color?: string;
}

export const doctorApi = {
  // DME — Dossier Médical
  getDme: (patientUuid: string) =>
    get<PatientDME>(`/api/v1/patients/${patientUuid}/dme`),

  // Signes vitaux
  getVitals: (patientUuid: string) =>
    get<Vitals[]>(`/api/v1/patients/${patientUuid}/vitals`),

  createVitals: (patientUuid: string, payload: CreateVitalsPayload) =>
    post<Vitals>(`/api/v1/patients/${patientUuid}/vitals`, payload),

  // Consultations
  getConsultations: (patientUuid: string) =>
    get<Consultation[]>(`/api/v1/patients/${patientUuid}/consultations`),

  createConsultation: (patientUuid: string, payload: { type: string; reason: string; notes: string }) =>
    post<Consultation>(`/api/v1/patients/${patientUuid}/consultations`, payload),

  // Prescriptions
  getPrescriptions: (patientUuid?: string) =>
    get<Prescription[]>(`/api/v1/prescriptions`, {
      params: patientUuid ? { patientUuid } : {},
    }),

  createPrescription: (payload: CreatePrescriptionPayload) =>
    post<Prescription>("/api/v1/prescriptions", payload),

  // Documents OCR
  getDocuments: (patientUuid: string) =>
    get<MedicalDocument[]>(`/api/v1/patients/${patientUuid}/documents`),

  scanOcr: (file: File, patientUuid?: string) => {
    const form = new FormData();
    form.append("file", file);
    if (patientUuid) form.append("patientUuid", patientUuid);
    return postForm<MedicalDocument>("/api/v1/ocr/scan", form);
  },

  // File d'attente médecin
  getQueue: () =>
    get<DoctorQueueItem[]>("/api/v1/doctor/queue"),

  takeCharge: (patientUuid: string) =>
    post<void>(`/api/v1/doctor/queue/${patientUuid}/take-charge`, {}),

  // Agenda
  getAgenda: (date?: string) =>
    get<AgendaSlot[]>(`/api/v1/doctor/agenda`, { params: date ? { date } : {} }),

  createAgendaSlot: (payload: { date: string; startTime: string; endTime: string; type: string }) =>
    post<void>("/api/v1/doctor/agenda", payload),

  // Dashboard KPIs
  getDashboardKpis: () =>
    get<DoctorDashboardKPI[]>("/api/v1/doctor/dashboard/kpi"),

  // Profil médecin
  updateProfile: (payload: { firstName?: string; lastName?: string; email?: string; phone?: string; specialty?: string }) =>
    put<void>("/api/v1/auth/me", payload),

  changePassword: (payload: { oldPassword: string; newPassword: string; confirmPassword: string }) =>
    post<void>("/api/v1/auth/password/change", payload),
};
