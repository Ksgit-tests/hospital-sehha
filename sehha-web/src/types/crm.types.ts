export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "lost";

export type LeadSource =
  | "website"
  | "referral"
  | "social_media"
  | "campaign_email"
  | "campaign_sms"
  | "walk_in"
  | "partner"
  | "other";

export type CampaignStatus = "draft" | "active" | "paused" | "completed";
export type CampaignType = "email" | "sms" | "social" | "event" | "other";

export interface Lead {
  uuid: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  notes?: string;
  assignedTo?: string;
  convertedPatientUuid?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadInteraction {
  uuid: string;
  leadUuid: string;
  type: "call" | "email" | "sms" | "meeting" | "note";
  description: string;
  createdBy: string;
  createdAt: string;
}

export interface Campaign {
  uuid: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  description?: string;
  targetAudience?: string;
  sentCount: number;
  openedCount: number;
  clickCount: number;
  conversionCount: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmDashboardKpi {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  conversionRate: number;
  activeCampaigns: number;
}
