// Helpers for the admin Monthly Insights (pure; unit-tested). Months are UTC calendar months
// (1–12), matching the backend.
import type { CurrencyMonth, MonthStats, MonthlyOverview } from "@/types/monthlyInsights";
import { withAllCurrencies } from "@/lib/currency";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
export const MIN_YEAR = 2000;
export const MAX_YEAR = 2100;

export const monthLabel = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`;
export const monthHref = (year: number, month: number) => `/dashboard/admin/insights/${year}/${month}`;

// "2026" / "10" from the URL → numbers, or null (same rules as the backend).
export function parseYearParam(value: unknown): number | null {
  const s = typeof value === "string" ? value : "";
  if (!/^\d{4}$/.test(s)) return null;
  const y = Number(s);
  return y >= MIN_YEAR && y <= MAX_YEAR ? y : null;
}
export function parseMonthParam(value: unknown): number | null {
  const s = typeof value === "string" ? value : "";
  return /^(0?[1-9]|1[0-2])$/.test(s) ? Number(s) : null;
}

export function shiftMonth(year: number, month: number, by: number) {
  const d = new Date(Date.UTC(year, month - 1 + by, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}
export const isAfter = (a: { year: number; month: number }, b: { year: number; month: number }) => a.year > b.year || (a.year === b.year && a.month > b.month);
export const utcNow = (now = new Date()) => ({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 });

export type Change = { kind: "up" | "down" | "same" | "new" | "none"; pct: number | null };
// Month-over-month change; never divides by zero.
export function change(current: number, previous: number): Change {
  if (current === 0 && previous === 0) return { kind: "none", pct: null };
  if (previous === 0) return { kind: "new", pct: null };
  if (current === previous) return { kind: "same", pct: 0 };
  const pct = Math.round(((current - previous) / previous) * 100);
  return { kind: current > previous ? "up" : "down", pct };
}
export function changeText(c: Change, previousLabel: string): string {
  switch (c.kind) {
    case "none":
      return `No activity (also none in ${previousLabel})`;
    case "new":
      return `New — none in ${previousLabel}`;
    case "same":
      return `Same as ${previousLabel}`;
    default:
      return `${c.pct! > 0 ? "+" : ""}${c.pct}% vs ${previousLabel}`;
  }
}

// The months to plot: a past year in full; the current year up to this month (at least two
// points, so a line can be drawn in January); a future year is not plotted.
export function plottedMonths(overview: MonthlyOverview, now = utcNow()): MonthStats[] {
  if (overview.year < now.year) return overview.months;
  if (overview.year > now.year) return [];
  return overview.months.slice(0, Math.max(2, now.month));
}

// Rows for the activity chart (x = first day of each month, local time, for display only).
export function activityRows(months: MonthStats[]) {
  return months.map((m) => ({ date: new Date(m.year, m.month - 1, 1), month: m.month, clients: m.clients, projects: m.projects.created, invoices: m.invoices.issued }));
}

// All 9 supported currencies (zero when unused), then any other code that has money in the year.
export const yearCurrencies = (overview: MonthlyOverview) => withAllCurrencies(overview.totals.currencies.map((c) => c.currency));

// Rows for the revenue chart of ONE currency (never mixed).
export function revenueRows(months: MonthStats[], currency: string) {
  return months.map((m) => {
    const c = m.currencies.find((x) => x.currency === currency);
    return { date: new Date(m.year, m.month - 1, 1), month: m.month, received: c?.received ?? 0, issued: c?.issued ?? 0 };
  });
}

// A month's money, one row per currency: all 9 supported (zeros when unused), then any other code
// found in this month or the comparison month(s). Rows are never added together.
export function currencyRows(m: MonthStats, ...compared: MonthStats[]): CurrencyMonth[] {
  const codes = withAllCurrencies([m, ...compared].flatMap((x) => x.currencies.map((c) => c.currency)));
  return codes.map((currency) => m.currencies.find((c) => c.currency === currency) ?? { currency, issued: 0, issuedPaid: 0, issuedUnpaid: 0, received: 0, receivedOnDeleted: 0, issuedCount: 0, receivedCount: 0 });
}

// Amount for one currency in a month's figures (0 when none).
export const amountIn = (m: MonthStats, currency: string, key: "received" | "issued") => m.currencies.find((c) => c.currency === currency)?.[key] ?? 0;
