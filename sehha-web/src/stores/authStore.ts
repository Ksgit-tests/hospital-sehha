// ============================================
// STORE AUTH — Zustand
// Gère l'état global de l'utilisateur connecté
// ============================================

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User, UserRole } from "../types";
import { setStoredToken, clearStoredToken } from "../lib/axios";

// ---- Shape du store ----
interface AuthState {
  // State
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  login: (user: User, token?: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;

  // Helpers
  hasRole: (role: UserRole) => boolean;
  isRole: (role: UserRole) => boolean;
}

// ============================================
// CRÉATION DU STORE
// ============================================
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // ---- State initial ----
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      // ---- Actions ----

      // Appelé après login réussi
      login: (user: User, token?: string) => {
        if (token) {
          setStoredToken(token); // Sync avec Axios
        }
        set({
          user,
          token: token ?? null,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      // Déconnexion (appelé par intercepteur 401 ou bouton logout)
      logout: () => {
        clearStoredToken(); // Sync avec Axios
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      // Met à jour le profil sans toucher au token
      setUser: (user: User) => set({ user }),

      // Met à jour le token (ex: refresh)
      setToken: (token: string) => {
        setStoredToken(token);
        set({ token });
      },

      // Gère le spinner de chargement global
      setLoading: (loading: boolean) => set({ isLoading: loading }),

      // ---- Helpers de rôle ----

      // Vérifie si l'utilisateur a un rôle donné
      hasRole: (role: UserRole) => get().user?.role === role,

      // Alias plus lisible
      isRole: (role: UserRole) => get().user?.role === role,
    }),

    // ---- Config persistence ----
    {
      name: "sehha-auth", // Clé dans localStorage
      storage: createJSONStorage(() => localStorage),
      // On ne persiste QUE ces champs (pas isLoading)
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
