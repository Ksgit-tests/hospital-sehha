// ============================================
// TYPES TRIAGE IA
// POST /api/v1/triage, GET /api/v1/triage/queue
// Scores P1-P4, WebSocket triage.queue
// ============================================

// Score de priorité (badges colorés)
export type TriageScore = "P1" | "P2" | "P3" | "P4";

// Couleurs correspondantes (design system)
export const TRIAGE_COLORS: Record<TriageScore, string> = {
  P1: "#b90538", // Rouge — Immédiat
  P2: "#f97316", // Orange — Urgent
  P3: "#eab308", // Jaune — Semi-urgent
  P4: "#22c55e", // Vert — Non urgent
};

// Statut de validation du triage
export type TriageStatus =
  | "pending" // En attente de validation infirmier
  | "validated" // Validé par l'infirmier
  | "rejected"; // Score IA faible → rejeté

// ---- Résultat du triage IA ----
export interface TriageResult {
  uuid: string;
  patientUuid: string;
  score: TriageScore;
  confidence: number; // 0.0 → 1.0 (< 0.70 = validation requise)
  symptoms: string[];
  recommendation: string;
  status: TriageStatus;
  createdAt: string; // ISO 8601
  validatedBy?: string; // UUID infirmier
  validatedAt?: string;
}

// POST /api/v1/triage
export interface TriagePayload {
  patientUuid?: string;
  symptoms: string[];
  additionalInfo?: string;
}

// Réponse POST /api/v1/triage
export interface TriageResponse {
  success: true;
  data: TriageResult;
  // Si P1 → alerte immédiate déclenchée (WebSocket)
  alertTriggered?: boolean;
}

// GET /api/v1/triage/queue
export interface TriageQueueItem {
  uuid: string;
  patient: Pick<
    import("./user.types").Patient,
    "uuid" | "firstName" | "lastName"
  >;
  score: TriageScore;
  confidence: number;
  status: TriageStatus;
  createdAt: string;
  waitMinutes?: number;
}

// PUT /api/v1/triage/{uuid}/validate
export interface TriageValidatePayload {
  approved: boolean;
  score?: TriageScore; // Si l'infirmier corrige le score
  notes?: string;
}

// ---- Step du chatbot triage (5 étapes) ----
export type TriageChatStep =
  | "welcome"
  | "symptoms"
  | "duration"
  | "severity"
  | "confirmation"
  | "result";

export interface TriageChatMessage {
  id: string;
  role: "bot" | "user";
  content: string;
  timestamp: string;
  step?: TriageChatStep;
}
