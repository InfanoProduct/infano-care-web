import { apiClient } from '@/lib/api-client';

export interface SurveyBandProb {
  topic: string;
  label: string;
  icon: string;
}

export interface SurveyBandBoxItem {
  kind: string;
  src: string;
  label: string;
}

export interface SurveyBandTier {
  id: string;
  name: string;
  price: string;
  priceNum: number;
  month: string;
  kind: string;
  inc: string;
}

export interface SurveyBand {
  id: string;
  chip: string;
  name: string;
  age: string;
  color: string;
  tint: string;
  img: string;
  face: string;
  buddy: string;
  topic: string;
  probs: SurveyBandProb[];
  box: SurveyBandBoxItem[];
  tiers: SurveyBandTier[];
  per: string;
  payMin: number;
  payMax: number;
}

export interface SurveyConfig {
  noticeVersion?: string;
  channels?: { code: string; label: string; description?: string }[];
  bands?: SurveyBand[];
  questions?: { id: string; step: number; label: string; type: string }[];
  [key: string]: any;
}

export interface PublicSurvey {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  noticeVersion: string;
  config: SurveyConfig;
}

export interface StartSurveyResponse {
  responseId: string;
  responseCode: string;
  resumeToken: string;
  resumed: boolean;
  lastStep: number;
  ageBand: string | null;
  completedAt: string | null;
  answers: { questionId: string; value: any }[];
  consents: { type: string; granted: boolean }[];
}

export interface AdminSurveyItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  noticeVersion: string;
  isActive: boolean;
  config: SurveyConfig;
  createdAt: string;
  updatedAt: string;
  _count?: { responses: number };
}

export interface SurveyAnalytics {
  survey: { id: string; slug: string; title: string; noticeVersion: string };
  kpis: {
    started: number;
    completed: number;
    completionRate: number;
    callOptIns: number;
    medianTimeMin: number;
  };
  funnel: { step: number; label: string; count: number; lost: number; widthPct: number }[];
  channels: { code: string; label: string; started: number; done: number; rate: number }[];
  segments: {
    id: string;
    name: string;
    age: string;
    color: string;
    n: number;
    topProb: string;
    topPct: string;
    ready: string;
    maxPay: string;
    tiers: { label: string; pct: string; color: string }[];
    feels: { label: string; pct: string; color: string }[];
  }[];
  latestResponses: {
    id: string;
    responseCode: string;
    channel: string;
    ageBand: string;
    tier: string;
    feel: string;
    maxPay: string;
    status: string;
    isCompleted: boolean;
    callOptIn: boolean;
    startedAt: string;
    completedAt: string | null;
    answers: { questionId: string; value: any }[];
    consents: { type: string; granted: boolean; noticeVersion: string; grantedAt: string }[];
    noticeVersion: string;
  }[];
}

export const surveyService = {
  getPublicSurvey: (slug: string) => apiClient.get<PublicSurvey>(`/surveys/${encodeURIComponent(slug)}`),

  startOrResume: (
    slug: string,
    body: { resumeToken?: string; channel?: string; linkCode?: string; deviceType?: string }
  ) => apiClient.post<StartSurveyResponse>(`/surveys/${encodeURIComponent(slug)}/start`, body),

  saveStep: (
    responseId: string,
    resumeToken: string,
    body: {
      step: number;
      ageBand?: string | null;
      completed?: boolean;
      answers?: { questionId: string; value: any; screenMs?: number }[];
      consents?: { type: 'adult' | 'research' | 'call' | 'updates'; granted: boolean }[];
      contact?: { firstName: string; whatsapp: string } | null;
    }
  ) =>
    apiClient.post<{ saved: boolean; responseCode: string }>(`/surveys/responses/${responseId}/step`, body, {
      headers: { 'x-survey-token': resumeToken },
    }),

  recordEvent: (responseId: string, resumeToken: string, body: { event: string; step?: number }) =>
    apiClient.post<{ ok: boolean }>(`/surveys/responses/${responseId}/events`, body, {
      headers: { 'x-survey-token': resumeToken },
    }),

  withdrawResponse: (responseId: string, resumeToken: string) =>
    apiClient.delete<{ deleted: boolean }>(`/surveys/responses/${responseId}`, {
      headers: { 'x-survey-token': resumeToken },
    }),

  // Admin
  adminList: () => apiClient.get<AdminSurveyItem[]>('/surveys/admin'),
  adminGet: (id: string) => apiClient.get<AdminSurveyItem>(`/surveys/admin/${id}`),
  adminCreate: (body: Partial<AdminSurveyItem>) => apiClient.post<AdminSurveyItem>('/surveys/admin', body),
  adminUpdate: (id: string, body: Partial<AdminSurveyItem>) =>
    apiClient.patch<AdminSurveyItem>(`/surveys/admin/${id}`, body),
  adminDelete: (id: string) => apiClient.delete<{ deleted: boolean }>(`/surveys/admin/${id}`),
  adminAnalytics: (id: string, params?: { band?: string; channel?: string }) =>
    apiClient.get<SurveyAnalytics>(`/surveys/admin/${id}/analytics`, { params }),
  adminDeleteResponse: (responseId: string) =>
    apiClient.delete<{ deleted: boolean }>(`/surveys/admin/responses/${responseId}`),
};
