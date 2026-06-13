// ============================================
// HOOK — Écoute les événements globaux Auth
// À monter une seule fois dans App.tsx
// ============================================

import { useEffect } from "react";
import { useAuthStore } from "../stores/authStore";

export function useAuthListener() {
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    // Intercepteur Axios dispatch cet event sur 401
    const handleLogout = () => logout();

    // Compte soignant non validé (403)
    const handleForbidden = () => {
      logout();
      // On pourra rediriger vers une page "En attente de validation"
    };

    window.addEventListener("auth:logout", handleLogout);
    window.addEventListener("auth:forbidden", handleForbidden);

    return () => {
      window.removeEventListener("auth:logout", handleLogout);
      window.removeEventListener("auth:forbidden", handleForbidden);
    };
  }, [logout]);
}
