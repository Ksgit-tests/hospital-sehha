// ============================================
// TYPES DME (5 onglets)
// GET /api/v1/patients/{uuid}/dme
// GET /api/v1/patients/{uuid}/vitals
// POST /api/v1/patients/{uuid}/vitals
// ============================================

// Signes vitaux
export interface Vitals {
  uuid: string;
  patientUuid: string;
  measuredAt: string; // ISO 8601
  bloodPressure?: string; // Ex: "120/80"
  heartRate?: number; // bpm
  temperature?: number; // °C
  oxygenSat?: number; // % SpO2
  weight?: number; // kg
  height?: number; // cm
  recordedBy?: string; // UUID soignant
}

// Consultation médicale
export interface Consultation {
  uuid: string;
  patientUuid: string;
  doctorUuid: string;
  doctorName: string;
  specialty: string;
  consultedAt: string; // ISO 8601
  diagnosis?: string;
  notes?: string;
  prescriptionUuid?: string;
}

// Ordonnance
export interface Prescription {
  uuid: string;
  patientUuid: string;
  doctorUuid: string;
  doctorName: string;
  issuedAt: string; // ISO 8601
  expiresAt: string; // ISO 8601 (+ 3 mois)
  medications: Medication[];
  qrCodeHash: string; // HMAC-SHA256
  pdfUrl?: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

// Document OCR
export type DocumentStatus = "en_attente_validation" | "validé" | "rejeté";

export interface MedicalDocument {
  uuid: string;
  patientUuid: string;
  title: string;
  type: string;
  fileUrl: string;
  status: DocumentStatus;
  uploadedAt: string;
  validatedBy?: string;
  validatedAt?: string;
}

// GET /api/v1/patients/{uuid}/dme (vue complète)
export interface PatientDME {
  patient: import("./user.types").Patient;
  vitals: Vitals[];
  consultations: Consultation[];
  prescriptions: Prescription[];
  documents: MedicalDocument[];
  allergies: string[];
  medicalHistory: string;
}

// POST /api/v1/patients/{uuid}/vitals
export interface CreateVitalsPayload {
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  oxygenSat?: number;
  weight?: number;
  height?: number;
}

// POST /api/v1/ocr/scan
export interface OcrScanPayload {
  file: File; // multipart/form-data
  patientUuid?: string;
}

// POST /api/v1/prescriptions (vocal → ordonnance)
export interface CreatePrescriptionPayload {
  patientUuid: string;
  transcriptionText: string; // Texte issu du vocal
  medications: Omit<Medication, "notes">[];
}
