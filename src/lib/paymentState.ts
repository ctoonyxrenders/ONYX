// Stripe refunds / disputes — the label shown NEXT TO the existing "Paid" badge. The server sends
// only { state, refundedMinor, amountMinor, currency } (never Stripe ids or history). The invoice
// status stays "paid": money was received; this explains what happened after.
import { formatMoney } from "./currency";

export type InvoicePaymentState = { state?: string; refundedMinor?: number; amountMinor?: number; currency?: string };
const LABELS = {
  partially_refunded: { label: "Partially refunded", color: "gold" },
  refunded: { label: "Refunded", color: "purple" },
  disputed: { label: "Disputed", color: "volcano" },
  chargeback_lost: { label: "Chargeback lost", color: "red" },
} as const;
type Key = keyof typeof LABELS;

const major = (minor: unknown) => (Number.isFinite(Number(minor)) ? Number(minor) / 100 : 0); // all supported currencies are two-decimal

export function paymentStateOf(invoice: unknown): { key: Key; label: string; detail?: string; color: string } | null {
  if (!invoice || typeof invoice !== "object") return null;
  const inv = invoice as { status?: unknown; payment?: InvoicePaymentState | null };
  if (inv.status !== "paid" || !inv.payment || typeof inv.payment !== "object") return null;
  const key = inv.payment.state as Key;
  if (!Object.prototype.hasOwnProperty.call(LABELS, key)) return null; // "paid" or anything unexpected → nothing extra
  const { label, color } = LABELS[key];
  const cur = inv.payment.currency;
  const refunded = formatMoney(major(inv.payment.refundedMinor), cur);
  const detail = key === "refunded" ? `${refunded} refunded` : key === "partially_refunded" ? `${refunded} of ${formatMoney(major(inv.payment.amountMinor), cur)} refunded` : undefined;
  return detail ? { key, label, detail, color } : { key, label, color };
}
