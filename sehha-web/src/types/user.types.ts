// ============================================
// TYPES UTILISATEURS & AUTHENTIFICATION
// Basés sur les specs Auth + Rôles de Sehha
// ============================================

// Rôles du système Sehha
export type UserRole = "patient" | "medecin" | "infirmier" | "admin";

// Statut du compte (soignant en attente de validation)
export type AccountStatus = "pending" | "active" | "rejected" | "inactive";

// Groupes sanguins (inscription patient étape 2)
export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-"
  | "AS";

// ---- Utilisateur de base ----
export interface User {
  uuid: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

// ---- Patient (hérite de User) ----
export interface Patient extends User {
  role: "patient";
  cin: string; // Chiffré côté backend (AES-256)
  weight?: number; // kg
  height?: number; // cm
  bloodGroup?: BloodGroup;
  allergies?: string[];
  medicalHistory?: string;
}

// ---- Soignant (médecin / infirmier) = Caregiver----
export interface Caregiver extends User {
  role: "medecin" | "infirmier";
  specialty?: string;
  yearsExperience?: number;
  hospital?: string;
  diplomaFileUrl?: string;
  cin?: string;
}

// ---- Admin ----
export interface Admin extends User {
  role: "admin";
  service?: string;
}

// ============================================
// PAYLOADS D'AUTHENTIFICATION
// POST /api/v1/auth/*
// ============================================

// POST /api/v1/auth/login
export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

// Réponse login patient (succès direct)
export interface LoginPatientResponse {
  success: true;
  token?: string; // Absent si cookie HttpOnly
  user: Patient;
  otp_required: false;
}

// Réponse login soignant (2FA requis)
export interface LoginCaregiverOtpRequired {
  success: true;
  otp_required: true;
  message: string; // "OTP envoyé à votre email"
  email: string;
}

// Union des réponses possibles à la connexion (2FA ou pas)
export type LoginResponse = LoginPatientResponse | LoginCaregiverOtpRequired;

// POST /api/v1/auth/otp/verify
export interface OtpVerifyPayload {
  email: string;
  otp: string; // 6 chiffres
}

export interface OtpVerifyResponse {
  success: true;
  token?: string;
  user: User;
}

// POST /api/v1/auth/register (patient)
export interface RegisterPatientPayload {
  firstName: string;
  lastName: string;
  cin: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  weight?: number;
  height?: number;
  bloodGroup?: BloodGroup;
  allergies?: string[];
  medicalHistory?: string;
}

// POST /api/v1/auth/register/professional (soignant)
export interface RegisterProfessionalPayload {
  firstName: string;
  lastName: string;
  cin: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  role: "medecin" | "infirmier";
  specialty: string;
  yearsExperience: number;
  hospital?: string;
  diplomaFile?: File; // multipart/form-data
}

// Réponse POST /api/v1/auth/register
export interface RegisterResponse {
  success: true;
  message: string; // "OTP envoyé à l'email"
  email: string;
}

// GET /api/v1/auth/me
export type MeResponse = Patient | Caregiver | Admin;

// POST /api/v1/auth/password/reset
export interface PasswordResetPayload {
  email: string;
}
