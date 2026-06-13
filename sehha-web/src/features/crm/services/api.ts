import { get, post, put, del } from "../../../lib/api.helpers";
import type { Lead, LeadInteraction, Campaign, CrmDashboardKpi } from "../../../types/crm.types";

export interface LeadListParams {
  search?: string;
  status?: string;
  source?: string;
  cursor?: string;
  limit?: number;
}

export interface CreateLeadPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  source: string;
  notes?: string;
}

export interface UpdateLeadPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: string;
  source?: string;
  notes?: string;
  assignedTo?: string;
}

export interface CreateInteractionPayload {
  leadUuid: string;
  type: "call" | "email" | "sms" | "meeting" | "note";
  description: string;
}

export interface CreateCampaignPayload {
  name: string;
  type: string;
  description?: string;
  targetAudience?: string;
  startDate?: string;
  endDate?: string;
}

export interface UpdateCampaignPayload {
  name?: string;
  status?: string;
  description?: string;
  targetAudience?: string;
  startDate?: string;
  endDate?: string;
}

export const crmApi = {
  // Dashboard
  getDashboardKpis: () => get<CrmDashboardKpi>("/api/v1/admin/crm/kpis"),

  // Leads
  getLeads: (params?: LeadListParams) =>
    get<Lead[]>("/api/v1/admin/crm/leads", { params }),

  getLead: (uuid: string) =>
    get<Lead>(`/api/v1/admin/crm/leads/${uuid}`),

  createLead: (payload: CreateLeadPayload) =>
    post<Lead>("/api/v1/admin/crm/leads", payload),

  updateLead: (uuid: string, payload: UpdateLeadPayload) =>
    put<Lead>(`/api/v1/admin/crm/leads/${uuid}`, payload),

  deleteLead: (uuid: string) =>
    del<void>(`/api/v1/admin/crm/leads/${uuid}`),

  // Lead Interactions
  getInteractions: (leadUuid: string) =>
    get<LeadInteraction[]>(`/api/v1/admin/crm/leads/${leadUuid}/interactions`),

  createInteraction: (payload: CreateInteractionPayload) =>
    post<LeadInteraction>(`/api/v1/admin/crm/leads/${payload.leadUuid}/interactions`, payload),

  // Campaigns
  getCampaigns: (params?: { status?: string }) =>
    get<Campaign[]>("/api/v1/admin/crm/campaigns", { params }),

  getCampaign: (uuid: string) =>
    get<Campaign>(`/api/v1/admin/crm/campaigns/${uuid}`),

  createCampaign: (payload: CreateCampaignPayload) =>
    post<Campaign>("/api/v1/admin/crm/campaigns", payload),

  updateCampaign: (uuid: string, payload: UpdateCampaignPayload) =>
    put<Campaign>(`/api/v1/admin/crm/campaigns/${uuid}`, payload),
};
