// ============================================
// TYPES WEBSOCKET (Laravel Reverb / Echo)
// Canaux privés et publics
// ============================================

import type {
  TriageResult,
  TriageQueueItem,
  TriageScore,
} from "./triage.types";
import type { Appointment } from "./appointment.types";
import type { Equipment } from "./admin.types";

// ---- Canaux WebSocket ----
// private-patient.{uuid}    → notifications patient
// triage.queue               → file de triage temps réel
// triage.p1.alert            → alertes P1 (priorité absolue)
// private-doctor.{uuid}.agenda → agenda médecin
// beds.capacity              → capacité lits
// equipment.alert            → alertes équipement

// Événement sur private-patient.{uuid}
export interface PatientNotificationEvent {
  type: "triage_result" | "appointment_reminder" | "prescription_ready";
  data: TriageResult | Appointment | { prescriptionUuid: string };
  timestamp: string;
}

// Événement sur triage.queue
export interface TriageQueueEvent {
  type: "new_patient" | "patient_validated" | "patient_removed";
  item: TriageQueueItem;
  timestamp: string;
}

// Événement sur triage.p1.alert (URGENT)
export interface TriageP1AlertEvent {
  patientUuid: string;
  patientName: string;
  score: TriageScore; // Toujours 'P1'
  location?: string;
  timestamp: string;
}

// Événement sur private-doctor.{uuid}.agenda
export interface DoctorAgendaEvent {
  type: "new_appointment" | "appointment_cancelled" | "appointment_updated";
  appointment: Appointment;
  timestamp: string;
}

// Événement sur beds.capacity
export interface BedsCapacityEvent {
  service: string;
  totalBeds: number;
  occupiedBeds: number;
  updatedAt: string;
}

// Événement sur equipment.alert
export interface EquipmentAlertEvent {
  equipment: Equipment;
  alertType: "maintenance_due" | "broken" | "status_change";
  timestamp: string;
}

// Type union pour tous les événements
export type WebSocketEvent =
  | PatientNotificationEvent
  | TriageQueueEvent
  | TriageP1AlertEvent
  | DoctorAgendaEvent
  | BedsCapacityEvent
  | EquipmentAlertEvent;

export interface ConfirmationEvent {
  type: "appointment_confirmed" | "appointment_declined";
  appointmentId: string;
  timestamp: string;
}
