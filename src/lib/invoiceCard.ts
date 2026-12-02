// What a chat invoice card shows before it is opened: number, amount, currency and status. The
// card fetches the invoice once (the chat message only stores its id, number and project), so the
// status is the current one — an invoice paid after the card was sent shows "Paid".
import { formatMoney } from "./currency";
import { paymentStateOf } from "./paymentState";

export type InvoiceCardSummary =
  | { kind: "loading"; number: string | null }
  | { kind: "ready"; number: string | null; amount: string; currency: string; status: "paid" | "unpaid" | "deleted"; projectDeleted: boolean; paymentState: ReturnType<typeof paymentStateOf> }
  | { kind: "gone"; number: string | null } // deleted / not found (404): nothing to show
  | { kind: "unavailable"; number: string | null }; // not allowed, or the lookup failed

type Details = {
  invoiceNumber?: string;
  amount?: number;
  currency?: string;
  status?: string;
  isDeleted?: boolean | string;
  projectId?: unknown; // populated project (with isDeleted for the admin), or an id
  payment?: unknown; // refunds / disputes (state only)
};

export function invoiceCardSummary(
  res: { success: boolean; statusCode?: number; data?: Details | null },
  fallbackNumber?: string | null
): InvoiceCardSummary {
  const number = fallbackNumber || null;
  if (!res.success || !res.data) return { kind: res.statusCode === 404 ? "gone" : "unavailable", number };
  const d = res.data;
  const currency = typeof d.currency === "string" ? d.currency.toUpperCase() : "";
  // Only the admin ever receives a deleted invoice, or one of a deleted project, from the server.
  // A paid invoice of a deleted project keeps "Paid" (money received) with a separate flag.
  const deleted = d.isDeleted === true || d.isDeleted === "true";
  const projectDeleted = (d.projectId as { isDeleted?: boolean } | null | undefined)?.isDeleted === true;
  return {
    kind: "ready",
    number: d.invoiceNumber || number,
    amount: formatMoney(d.amount, currency),
    currency,
    status: deleted ? "deleted" : d.status === "paid" ? "paid" : "unpaid",
    projectDeleted,
    paymentState: deleted ? null : paymentStateOf(d),
  };
}

export const CARD_STATUS = {
  paid: { label: "Paid", color: "green" },
  unpaid: { label: "Unpaid", color: "orange" },
  deleted: { label: "Deleted", color: "default" },
} as const;
