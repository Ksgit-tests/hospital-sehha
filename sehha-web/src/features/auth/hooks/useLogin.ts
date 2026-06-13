import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../stores/authStore";
import { authApi } from "../services/auth.api";
import type { LoginPayload, LoginCaregiverOtpRequired } from "../../../types";

export type LoginErrorCode =
  | "invalid_credentials"
  | "account_inactive"
  | "validation_error"
  | "too_many_attempts"
  | "service_unavailable"
  | "unknown";

const STATUS_TO_CODE: Record<number, LoginErrorCode> = {
  401: "invalid_credentials",
  403: "account_inactive",
  422: "validation_error",
  429: "too_many_attempts",
  503: "service_unavailable",
};

export const LOGIN_ERROR_MESSAGES: Record<LoginErrorCode, string> = {
  invalid_credentials: "E-mail ou mot de passe incorrect.",
  account_inactive: "Votre compte n'est pas encore activé.",
  validation_error: "Données invalides. Vérifiez vos informations.",
  too_many_attempts: "Trop de tentatives. Réessayez dans quelques minutes.",
  service_unavailable: "Service temporairement indisponible.",
  unknown: "Une erreur est survenue. Réessayez.",
};

const ROLE_DASHBOARD: Record<string, string> = {
  patient: "/patient",
  medecin: "/doctor",
  infirmier: "/nurse",
  admin: "/admin",
};

interface UseLoginReturn {
  isLoading: boolean;
  errorCode: LoginErrorCode | null;
  errorMessage: string | null;
  submit: (payload: LoginPayload & { role: string }) => Promise<void>;
  clearError: () => void;
}

export function useLogin(): UseLoginReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [errorCode, setErrorCode] = useState<LoginErrorCode | null>(null);

  const storeLogin = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const submit = async (payload: LoginPayload & { role: string }) => {
    setIsLoading(true);
    setErrorCode(null);

    try {
      const result = await authApi.login({
        email: payload.email,
        password: payload.password,
      });

      const otpRequired = result as unknown as LoginCaregiverOtpRequired;
      if (otpRequired.otp_required) {
        navigate("/auth/otp", {
          replace: true,
          state: { email: payload.email },
        });
        return;
      }

      const loginData = result as unknown as {
        token?: string;
        user: import("../../../types").User;
      };
      const token = loginData.token ?? null;
      storeLogin(loginData.user, token ?? undefined);

      const role = loginData.user.role;
      const dest = ROLE_DASHBOARD[role] ?? "/login";
      navigate(dest, { replace: true });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      const code: LoginErrorCode = status
        ? (STATUS_TO_CODE[status] ?? "unknown")
        : "unknown";
      setErrorCode(code);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    errorCode,
    errorMessage: errorCode ? LOGIN_ERROR_MESSAGES[errorCode] : null,
    submit,
    clearError: () => setErrorCode(null),
  };
}
