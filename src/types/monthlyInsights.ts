// Monthly Insights (admin) — the shapes returned by the backend analytics endpoints
// (backend src/services/monthlyAnalytics.js). Months are UTC calendar months; amounts are per
// currency and never combined.
export interface CurrencyMonth {
  currency: string;
  issued: number; // invoices issued this month (by issue date), active only
  issuedPaid: number; // … of which paid now
  issuedUnpaid: number; // … of which unpaid now
  received: number; // payments received this month (by paidAt), including deleted projects
  receivedOnDeleted: number; // … of which on invoices/projects deleted since
  issuedCount: number;
  receivedCount: number;
}
export interface MonthStats {
  year: number;
  month: number; // 1–12
  start: string;
  end: string;
  clients: number;
  projects: { created: number; createdThenDeleted: number };
  invoices: { issued: number; paid: number; unpaid: number; excluded: number };
  payments: { count: number; onDeleted: number };
  currencies: CurrencyMonth[];
}
export interface MonthlyOverview {
  year: number;
  timezone: "UTC";
  months: MonthStats[];
  totals: {
    clients: number;
    projectsCreated: number;
    projectsCreatedThenDeleted: number;
    invoicesIssued: number;
    invoicesPaid: number;
    invoicesUnpaid: number;
    payments: number;
    currencies: { currency: string; issued: number; received: number; issuedCount: number; receivedCount: number }[];
  };
  availableYears: number[];
}
export interface CurrencyCount {
  currency: string;
  count: number;
  amount: number;
}
export interface MonthlySummary {
  now: { year: number; month: number };
  current: MonthStats;
  previous: MonthStats;
  allTime: { clients: number; paymentsReceived: CurrencyCount[]; paidDateNotRecorded: CurrencyCount[] };
}
interface ListOf<T> {
  rows: T[];
  total: number;
  truncated: boolean;
}
export interface InsightsClient {
  _id: string;
  name: string;
  email: string;
  companyName: string;
}
export interface MonthDetail {
  year: number;
  month: number;
  timezone: "UTC";
  previousMonth: { year: number; month: number };
  nextMonth: { year: number; month: number };
  stats: MonthStats;
  previous: MonthStats;
  lists: {
    clients: ListOf<InsightsClient & { createdAt: string }>;
    projects: ListOf<{ _id: string; title: string; status: string; budget: number; currency: string; createdAt: string; isDeleted: boolean; client: InsightsClient | null }>;
    invoices: ListOf<{ _id: string; invoiceNumber: string | null; amount: number; currency: string; status: string; issueDate: string; dueDate: string; paidAt: string | null; project: { _id: string; title: string; isDeleted: boolean; client: InsightsClient | null } | null }>;
    payments: ListOf<{ _id: string; invoiceNumber: string | null; amount: number; currency: string; paidAt: string; paidVia: string | null; invoiceDeleted: boolean; project: { _id: string; title: string; isDeleted: boolean; client: InsightsClient | null } | null }>;
  };
}
