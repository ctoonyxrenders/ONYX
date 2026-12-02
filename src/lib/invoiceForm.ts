// Invoice form rules shared by the admin's create/edit form. They mirror the server's checks
// (backend models/invoice.js), which stay authoritative; here they only give the admin clear
// messages before anything is sent.
import { MAX_AMOUNT, MIN_AMOUNT, hasAtMost2Decimals } from "./currency";
import { calendarDay } from "./calendarDate";
import type { EditInvoiceBody } from "../types/api";

// What's wrong with an amount, or null. Out-of-range or too-precise amounts are reported — never
// silently rounded or clamped to a different amount.
export function amountProblem(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return "Please enter amount";
  if (typeof value !== "number" || !Number.isFinite(value)) return "Amount must be a number.";
  if (value < MIN_AMOUNT) return `Amount must be at least ${MIN_AMOUNT}.`;
  if (value > MAX_AMOUNT) return `Amount must be at most ${MAX_AMOUNT.toLocaleString("en-US")}.`;
  if (!hasAtMost2Decimals(value)) return "Amount can have at most 2 decimal places.";
  return null;
}

// Project budgets: zero or more (server: Joi number min 0). Reported, never clamped.
export function budgetProblem(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null; // "required" reports it
  if (typeof value !== "number" || !Number.isFinite(value)) return "Budget must be a number.";
  return value < 0 ? "Budget can't be negative." : null;
}

const MAX_TERM_DAYS = 5 * 365; // as on the server: due at most ~5 years after issue
const dayMs = (day: string) => Date.parse(`${day}T00:00:00Z`);

// Due date after the issue date and within ~5 years of it (calendar days), or null when fine.
export function termProblem(issueDay: string | null, dueDay: string | null): string | null {
  if (!issueDay || !dueDay) return null; // "required" is reported by the field itself
  const days = (dayMs(dueDay) - dayMs(issueDay)) / 86400000;
  return days > 0 && days <= MAX_TERM_DAYS ? null : "Due date must be after the issue date and within 5 years of it.";
}

type StoredInvoice = {
  amount?: number;
  currency?: string;
  status?: "unpaid" | "paid";
  issueDate?: string;
  dueDate?: string;
  description?: string;
};
export type InvoiceEditValues = {
  amount?: number | null;
  currency?: string;
  status?: "unpaid" | "paid";
  issueDate?: string | null; // "YYYY-MM-DD"
  dueDate?: string | null; // "YYYY-MM-DD"
  description?: string | null;
};

// Only what the admin actually changed. A description-only edit therefore never touches the
// dates, and a paid invoice's amount/currency are never sent. Empty → nothing to save.
export function invoiceEditPayload(original: StoredInvoice, values: InvoiceEditValues): EditInvoiceBody {
  const body: EditInvoiceBody = {};
  const locked = original.status === "paid";
  if (!locked && typeof values.amount === "number" && values.amount !== original.amount) body.amount = values.amount;
  if (!locked && values.currency && values.currency.toUpperCase() !== String(original.currency || "").toUpperCase()) body.currency = values.currency;
  if (values.status && values.status !== original.status) body.status = values.status;
  if (values.issueDate && values.issueDate !== calendarDay(original.issueDate)) body.issueDate = values.issueDate;
  if (values.dueDate && values.dueDate !== calendarDay(original.dueDate)) body.dueDate = values.dueDate;
  const description = values.description ?? "";
  if (description.trim() !== String(original.description ?? "").trim()) body.description = description;
  return body;
}
