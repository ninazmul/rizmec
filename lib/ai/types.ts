// ==============================================================================
// RIZMEC // AI Copilot shared types
// Kept outside of "use server" modules because those may only export async fns.
// ==============================================================================

export interface AiSource {
  title: string;
  uri: string;
}

export interface AiStatus {
  configured: boolean;
  model: string;
}

/* ----------------------------- Daily Briefing ----------------------------- */

export interface BriefingPriority {
  title: string;
  detail: string;
  impact?: string;
}

export interface DailyBriefing {
  headline: string;
  summary: string;
  priorities: BriefingPriority[];
  risks: { title: string; detail: string }[];
  opportunities: { title: string; detail: string }[];
  focusMetric: string;
}

export interface BriefingResult {
  success: boolean;
  configured?: boolean;
  briefing?: DailyBriefing;
  error?: string;
}

/* ------------------------------- Prospects -------------------------------- */

export interface Prospect {
  company: string;
  website?: string;
  country?: string;
  industry?: string;
  size?: string;
  contactName?: string;
  contactRole?: string;
  contactEmail?: string;
  whyFit: string;
  signals?: string;
  score?: number;
  sourceUrl?: string;
}

export interface ProspectSearchCriteria {
  industry: string;
  region: string;
  companySize?: string;
  service: string;
  keywords?: string;
  count?: number;
}

export interface ProspectSearchResult {
  success: boolean;
  configured?: boolean;
  prospects?: Prospect[];
  sources?: AiSource[];
  /** True when live search was unavailable on the current plan, so results are
   *  based on the model's knowledge rather than fresh web results. */
  groundingBlocked?: boolean;
  error?: string;
}

export interface ImportProspectsResult {
  success: boolean;
  insertedCount?: number;
  skippedCount?: number;
  error?: string;
}

/* ------------------------------ Advisor chat ------------------------------ */

export interface AdvisorMessage {
  _id?: string;
  role: "user" | "assistant";
  content: string;
  sources?: AiSource[];
  createdAt?: string;
}

export interface AdvisorReply {
  success: boolean;
  configured?: boolean;
  question?: AdvisorMessage;
  answer?: AdvisorMessage;
  /** True when live search was unavailable on the current plan. */
  groundingBlocked?: boolean;
  error?: string;
}

/* -------------------------------- Outreach -------------------------------- */

export interface OutreachDraft {
  _id: string;
  leadId?: string;
  leadName: string;
  company?: string;
  to: string;
  subject: string;
  body: string;
  status: string;
  tone?: string;
  goal?: string;
  error?: string;
  sentAt?: string;
  createdAt?: string;
}

export interface DraftOutreachResult {
  success: boolean;
  configured?: boolean;
  created?: number;
  drafts?: OutreachDraft[];
  error?: string;
}

export interface SendOutreachResult {
  success: boolean;
  sent?: number;
  failed?: number;
  error?: string;
}

export interface DraftOutreachOptions {
  tone?: string;
  goal?: string;
}
