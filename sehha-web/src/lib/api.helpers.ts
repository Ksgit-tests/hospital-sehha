// ============================================
// HELPERS API — Wrappers typés
// Simplifient les appels dans les services
// ============================================

import apiClient from "./axios";
import type { AxiosRequestConfig, AxiosResponse } from "axios";
import type { ApiResponse } from "../types";

// Wrapper GET
export async function get<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res: AxiosResponse<ApiResponse<T>> = await apiClient.get(url, config);
  return res.data as T;
}

// Wrapper POST
export async function post<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res: AxiosResponse<ApiResponse<T>> = await apiClient.post(
    url,
    data,
    config,
  );
  return res.data as T;
}

// Wrapper PUT
export async function put<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res: AxiosResponse<ApiResponse<T>> = await apiClient.put(
    url,
    data,
    config,
  );
  return res.data as T;
}

// Wrapper DELETE
export async function del<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res: AxiosResponse<ApiResponse<T>> = await apiClient.delete(
    url,
    config,
  );
  return res.data as T;
}

// Wrapper FormData (upload fichiers — OCR, diplôme)
export async function postForm<T>(
  url: string,
  formData: FormData,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res: AxiosResponse<ApiResponse<T>> = await apiClient.post(
    url,
    formData,
    {
      ...config,
      headers: {
        ...config?.headers,
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return res.data as T;
}

// ---- Extrait les erreurs de validation (422) ----
export function extractValidationErrors(
  error: unknown,
): Record<string, string> {
  if (!error || typeof error !== "object") return {};
  const axiosError = error as {
    response?: { data?: { errors?: Record<string, string[]> } };
  };
  const errors = axiosError.response?.data?.errors;
  if (!errors) return {};

  // Prend le premier message de chaque champ
  return Object.entries(errors).reduce(
    (acc, [field, messages]) => {
      acc[field] = messages[0];
      return acc;
    },
    {} as Record<string, string>,
  );
}
