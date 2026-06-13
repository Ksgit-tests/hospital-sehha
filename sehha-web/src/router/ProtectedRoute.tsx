// ============================================
// PROTECTED ROUTE — Bypass temporaire (désactivé)
// ← Réactiver en restaurant le code commenté ci-dessous
// ============================================

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[];
}

export function ProtectedRoute({
  children,
}: ProtectedRouteProps) {
  return <>{children}</>;
}

/* ---- Code original (à réactiver) ----
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import type { UserRole } from "../types";
import { ROUTES } from "./routes";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
}

export function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (requiredRole && user) {
    const allowedRoles = Array.isArray(requiredRole)
      ? requiredRole
      : [requiredRole];

    if (!allowedRoles.includes(user.role)) {
      switch (user.role) {
        case "patient":
          return <Navigate to={ROUTES.PATIENT_HOME} replace />;
        case "medecin":
          return <Navigate to={ROUTES.DOCTOR_HOME} replace />;
        case "infirmier":
          return <Navigate to={ROUTES.NURSE_HOME} replace />;
        case "admin":
          return <Navigate to={ROUTES.ADMIN_HOME} replace />;
        default:
          return <Navigate to={ROUTES.LOGIN} replace />;
      }
    }
  }

  return <>{children}</>;
}
*/
