import { get, post } from "../../../lib/api.helpers";
import type {
  TriagePayload,
  TriageResponse,
  TriageResult,
  Appointment,
  AppointmentSlot,
  CreateAppointmentPayload,
  AppointmentQueryParams,
  MedicalDocument,
  OcrScanPayload,
} from "../../../types";
import type { Caregiver } from "../../../types/user.types";

export const patientApi = {
  // Triage
  triage: (payload: TriagePayload) =>
    post<TriageResponse>("/api/v1/triage", payload),

  getTriageResult: (uuid: string) =>
    get<TriageResult>(`/api/v1/triage/${uuid}`),

  // Rendez-vous
  getAppointments: (params?: AppointmentQueryParams) =>
    get<Appointment[]>("/api/v1/appointments", { params }),

  getAppointmentSlots: (params?: { doctorUuid?: string; date?: string }) =>
    get<AppointmentSlot[]>("/api/v1/appointments/slots", { params }),

  createAppointment: (payload: CreateAppointmentPayload) =>
    post<Appointment>("/api/v1/appointments", payload),

  cancelAppointment: (uuid: string) =>
    post<void>(`/api/v1/appointments/${uuid}/cancel`, {}),

  // Médecins disponibles
  getDoctors: () =>
    get<Caregiver[]>("/api/v1/doctors"),

  // Documents
  getDocuments: () =>
    get<MedicalDocument[]>("/api/v1/documents"),

  uploadDocument: (payload: OcrScanPayload) => {
    const form = new FormData();
    form.append("file", payload.file);
    if (payload.patientUuid) form.append("patientUuid", payload.patientUuid);
    return post<MedicalDocument>("/api/v1/ocr/scan", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
