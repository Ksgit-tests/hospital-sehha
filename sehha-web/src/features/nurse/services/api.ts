import { get, put } from "../../../lib/api.helpers";
import type {
  TriageQueueItem,
  TriageValidatePayload,
  TriageResult,
  BedCapacity,
} from "../../../types";

export interface NurseDashboardKPI {
  label: string;
  value: number | string;
  icon: string;
  color?: string;
}

export const nurseApi = {
  // File de triage
  getTriageQueue: () =>
    get<TriageQueueItem[]>("/api/v1/triage/queue"),

  getTriageDetail: (uuid: string) =>
    get<TriageResult>(`/api/v1/triage/${uuid}`),

  validateTriage: (uuid: string, payload: TriageValidatePayload) =>
    put<TriageResult>(`/api/v1/triage/${uuid}/validate`, payload),

  // Capacité des lits
  getBedsCapacity: () =>
    get<BedCapacity[]>("/api/v1/beds/capacity"),

  // Dashboard KPIs
  getDashboardKpis: () =>
    get<NurseDashboardKPI[]>("/api/v1/nurse/dashboard/kpi"),
};
