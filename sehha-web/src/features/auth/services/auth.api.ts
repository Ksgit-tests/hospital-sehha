// src/features/auth/services/auth.api.ts
import { get, post, postForm } from "../../../lib/api.helpers";
import type {
  LoginPayload,
  LoginResponse,
  RegisterPatientPayload,
  RegisterProfessionalPayload,
  Patient,
  Caregiver,
} from "../../../types";

export const authApi = {
  login: (payload: LoginPayload) =>
    post<LoginResponse>("/api/v1/auth/login", payload),

  verifyOtp: (code: string, email?: string) =>
    post<LoginResponse>("/api/v1/auth/otp/verify", { otp: code, ...(email ? { email } : {}) }),

  requestOtp: () => post<void>("/api/v1/auth/otp/request", {}),

  me: () => get<Patient | Caregiver>("/api/v1/auth/me"),

  logout: () => post<void>("/api/v1/auth/logout", {}),

  registerPatient: (payload: RegisterPatientPayload) =>
    post<{ message: string }>("/api/v1/auth/register", payload),

  registerProfessional: (
    payload: RegisterProfessionalPayload,
    diplomaFile: File,
  ) => {
    const form = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v !== undefined && v !== null) form.append(k, String(v));
    });
    form.append("diploma", diplomaFile);
    return postForm<{ message: string }>(
      "/api/v1/auth/register/professional",
      form,
    );
  },

  verifyEmailOtp: (code: string) =>
    post<{ message: string }>("/api/v1/auth/otp/verify", { code }),

  resetPassword: (email: string) =>
    post<{ message: string }>("/api/v1/auth/password/reset", { email }),
};
