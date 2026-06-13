// ============================================
// TYPES RENDEZ-VOUS
// GET /api/v1/appointments, POST /api/v1/appointments
// ============================================

// Statut d'un RDV
export type AppointmentStatus =
  | "upcoming"
  | "completed"
  | "cancelled"
  | "no_show";

export interface Appointment {
  uuid: string;
  patientUuid: string;
  doctorUuid: string;
  doctorName: string;
  specialty: string;
  datetime: string; // ISO 8601
  location: string;
  status: AppointmentStatus;
  waitMinutes?: number; // Utilisé pour le badge "Live: X mins"
  notes?: string;
  createdAt: string;
}

// GET /api/v1/appointments/slots
export interface AppointmentSlot {
  datetime: string; // ISO 8601
  doctorUuid: string;
  doctorName: string;
  specialty: string;
  available: boolean;
}

// GET /api/v1/appointments?status=upcoming&limit=1
export interface AppointmentQueryParams {
  status?: AppointmentStatus;
  limit?: number;
  cursor?: string;
}

// POST /api/v1/appointments
export interface CreateAppointmentPayload {
  doctorUuid: string;
  datetime: string; // ISO 8601
  notes?: string;
}
