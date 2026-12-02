// Admin-only proposal API (backend: /admin-only/proposals, guarded by isLoggedIn + isAdmin).
import type { ApiResponse } from "@/types/api";
import { apiWrapper } from "./wrapper-api";
import api from "./axios";

const BASE = "/admin-only/proposals";

export const PROPOSAL_STATUSES = ["new", "contacted", "proposal_sent", "won", "lost", "spam"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];
export const STATUS_LABELS: Record<ProposalStatus, string> = {
  new: "New",
  contacted: "Contacted",
  proposal_sent: "Proposal sent",
  won: "Won",
  lost: "Lost",
  spam: "Spam",
};

export type EmailDelivery = "pending" | "sending" | "sent" | "failed" | "unknown" | "gave_up";
export type SheetDelivery = "pending" | "syncing" | "synced" | "failed" | "gave_up" | "disabled";

export interface ProposalListItem {
  _id: string;
  ref: string;
  fallbackRef?: string;
  status: ProposalStatus;
  createdAt: string;
  brief?: { name?: string; email?: string; company?: string; role?: string; project?: string; when?: string };
  summary?: { budget?: string };
  email?: { studio?: { status: EmailDelivery }; confirm?: { status: EmailDelivery } };
  sheet?: { status: SheetDelivery };
}

export interface ProposalDetail extends Omit<ProposalListItem, "brief" | "summary" | "email" | "sheet"> {
  brief: {
    role?: string; project?: string; svc?: string[]; goal?: string; stage?: string; when?: string;
    cur?: string; band?: number; name?: string; email?: string; company?: string; loc?: string;
    dial?: string; phone?: string; notes?: string;
  };
  summary?: { scope?: { key: string; name: string; qty: string }[]; budget?: string; fit?: string; rush?: boolean; student?: boolean };
  attachments?: { filename: string; size: number; mime: string }[];
  source?: { userAgent?: string; startedAt?: string; submittedAt?: string };
  email: Record<"studio" | "confirm", { status: EmailDelivery; attempts?: number; sentAt?: string | null; lastError?: string }>;
  sheet: { status: SheetDelivery; attempts?: number; rowNumber?: number | null; syncedAt?: string | null; nextAttemptAt?: string | null; lastError?: string };
  notes?: { text: string; at: string }[];
  statusHistory?: { from: string; to: string; at: string }[];
  updatedAt?: string;
}

export interface ProposalListMeta { page: number; limit: number; total: number; pages: number }

export async function listProposals(params: { page: number; limit: number; status?: string; q?: string }) {
  const query = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.status) query.set("status", params.status);
  if (params.q && params.q.trim()) query.set("q", params.q.trim());
  // No toast here: the list refreshes in the background and shows its own error state.
  return apiWrapper<ProposalListItem[]>(async () => (await api.get<ApiResponse<ProposalListItem[]>>(`${BASE}?${query}`)).data);
}

export async function getProposal(id: string) {
  return apiWrapper<ProposalDetail>(async () => (await api.get<ApiResponse<ProposalDetail>>(`${BASE}/${id}`)).data);
}

export async function updateProposalStatus(id: string, status: ProposalStatus) {
  return apiWrapper<ProposalDetail>(async () => (await api.patch<ApiResponse<ProposalDetail>>(`${BASE}/${id}/status`, { status })).data, { showToast: true });
}

export async function addProposalNote(id: string, text: string) {
  return apiWrapper<ProposalDetail>(async () => (await api.post<ApiResponse<ProposalDetail>>(`${BASE}/${id}/notes`, { text })).data, { showToast: true });
}

export async function resendProposalEmail(id: string, kind: "studio" | "confirmation") {
  return apiWrapper<ProposalDetail>(async () => (await api.post<ApiResponse<ProposalDetail>>(`${BASE}/${id}/resend-${kind}`)).data, { showToast: true });
}

export async function retryProposalSheet(id: string) {
  return apiWrapper<ProposalDetail>(async () => (await api.post<ApiResponse<ProposalDetail>>(`${BASE}/${id}/retry-sheet`)).data, { showToast: true });
}
