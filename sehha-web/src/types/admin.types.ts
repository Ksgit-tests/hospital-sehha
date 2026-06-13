// ============================================
// TYPES ADMIN & INFIRMIER
// GET /api/v1/admin/users, /api/v1/admin/equipment
// GET /api/v1/nurse/triage-queue
// ============================================

import type { UserRole, AccountStatus } from "./user.types";

// GET /api/v1/admin/users
export interface AdminUserListParams {
  search?: string;
  role?: UserRole;
  status?: AccountStatus;
  cursor?: string;
  limit?: number;
}

// POST /api/v1/admin/users (admin crée un soignant)
export interface AdminCreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  role: "medecin" | "infirmier" | "admin";
  service?: string;
}

// PUT /api/v1/admin/users/{uuid}
export interface AdminUpdateUserPayload {
  role?: UserRole;
  service?: string;
  status?: AccountStatus;
}

// PUT /api/v1/admin/users/{uuid}/validate (soignant auto-inscrit)
export interface AdminValidateUserPayload {
  approved: boolean;
  reason?: string; // Motif de rejet (facultatif)
}

// ---- Équipement ----
export type EquipmentStatus = "available" | "in_use" | "maintenance" | "broken";

export interface Equipment {
  id: number;
  name: string;
  type: string;
  service: string;
  status: EquipmentStatus;
  lastMaintenance?: string; // ISO 8601
  notes?: string;
}

// ---- Capacité des lits (infirmier) ----
export interface BedCapacity {
  service: string;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  occupancyRate: number; // 0.0 → 1.0
}

// ---- KPIs Dashboard ----
export interface DashboardKPI {
  label: string;
  value: number;
  unit?: string;
  trend?: "up" | "down" | "stable";
  color?: string;
}
