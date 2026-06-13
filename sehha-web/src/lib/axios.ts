// ============================================
// SERVICE AXIOS — Sehha
// Instance unique + intercepteurs auth/erreurs
// ============================================

import axios from "axios";
import type {
  AxiosInstance,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
// ---- Configuration de base ----
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Instance Axios principale
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Cookies HttpOnly (web)
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000, // 15s
});

// ============================================
// INTERCEPTEUR — REQUÊTES SORTANTES
// Injecte le token Bearer si présent (mobile)
// ============================================
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Sur mobile : token stocké dans SecureStore
    // Sur web : cookie HttpOnly géré automatiquement
    const token = getStoredToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ============================================
// INTERCEPTEUR — RÉPONSES ENTRANTES
// Gestion centralisée de TOUS les codes HTTP
// ============================================
apiClient.interceptors.response.use(
  // ✅ Succès (2xx)
  (response: AxiosResponse) => response,

  // ❌ Erreur
  async (error: AxiosError) => {
    const status = error.response?.status;
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    switch (status) {
      // 401 — Non authentifié → redirection login
      case 401:
        clearStoredToken();
        // Évite la boucle infinie si on est déjà sur /login
        if (!originalRequest._retry) {
          window.dispatchEvent(new CustomEvent("auth:logout"));
        }
        break;

      // 403 — Compte en attente de validation (soignant)
      case 403:
        window.dispatchEvent(
          new CustomEvent("auth:forbidden", {
            detail: error.response?.data,
          }),
        );
        break;

      // 422 — Erreurs de validation champs
      // Géré directement dans les composants via error.response.data.errors
      case 422:
        break;

      // 429 — Trop de tentatives
      case 429:
        window.dispatchEvent(new CustomEvent("api:ratelimit"));
        break;

      // 503 — Service indisponible
      case 503:
        window.dispatchEvent(new CustomEvent("api:unavailable"));
        break;

      default:
        break;
    }

    return Promise.reject(error);
  },
);

// ============================================
// HELPERS — Gestion du token (web/mobile)
// ============================================

/**
 * Web   → token dans mémoire (cookie HttpOnly géré auto)
 * Mobile → SecureStore Expo (implémenté dans sehha-mobile)
 */
let _memoryToken: string | null = null;

export function setStoredToken(token: string): void {
  _memoryToken = token;
}

export function getStoredToken(): string | null {
  return _memoryToken;
}

export function clearStoredToken(): void {
  _memoryToken = null;
}

// ============================================
// EXPORT
// ============================================
export default apiClient;
