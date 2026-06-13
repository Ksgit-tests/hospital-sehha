import { get, post, put, del } from "../../../lib/api.helpers";
import type {
  AdminUserListParams,
  AdminCreateUserPayload,
  AdminUpdateUserPayload,
  AdminValidateUserPayload,
  Equipment,
  DashboardKPI,
} from "../../../types";
import type { User } from "../../../types/user.types";
import type { Patient } from "../../../types/user.types";

export const adminApi = {
  // Utilisateurs
  getUsers: (params?: AdminUserListParams) =>
    get<User[]>("/api/v1/admin/users", { params }),

  getUser: (uuid: string) =>
    get<User>(`/api/v1/admin/users/${uuid}`),

  createUser: (payload: AdminCreateUserPayload) =>
    post<User>("/api/v1/admin/users", payload),

  updateUser: (uuid: string, payload: AdminUpdateUserPayload) =>
    put<User>(`/api/v1/admin/users/${uuid}`, payload),

  validateUser: (uuid: string, payload: AdminValidateUserPayload) =>
    put<User>(`/api/v1/admin/users/${uuid}/validate`, payload),

  deleteUser: (uuid: string) =>
    del<void>(`/api/v1/admin/users/${uuid}`),

  // Dashboard KPIs
  getDashboardKpis: () =>
    get<DashboardKPI[]>("/api/v1/admin/dashboard/kpi"),

  // Patients
  getPatients: (params?: { search?: string }) =>
    get<Patient[]>("/api/v1/admin/patients", { params }),

  // Équipement
  getEquipment: () =>
    get<Equipment[]>("/api/v1/admin/equipment"),

  updateEquipment: (id: number, payload: Partial<Equipment>) =>
    put<Equipment>(`/api/v1/admin/equipment/${id}`, payload),
};
