import { useEffect, useRef } from "react";
import { authApi } from "../features/auth/services/auth.api";
import { useAuthStore } from "../stores/authStore";

export function useAuthSession() {
  const hydrated = useRef(false);
  const { isAuthenticated, login } = useAuthStore();

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    if (!isAuthenticated) return;

    let cancelled = false;

    authApi.me().then((res) => {
      if (cancelled) return;
      login(res);
    }).catch(() => {
      // Token invalide ou expiré — le store reste non authentifié
    });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, login]);
}
