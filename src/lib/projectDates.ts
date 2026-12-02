// Project dates for the dashboards. A missing end date (null/undefined/"") is common — it must
// never hide the start date, and must never be shown as "Jan 1, 1970" (what new Date(null) gives).
import { format } from "date-fns";
import { localDayDate } from "./calendarDate";

// The project's calendar day (stored as UTC midnight) as a local date — the same day in every time
// zone — or null when the value is missing or not a valid date.
export function projectDate(value: unknown): Date | null {
  return localDayDate(value);
}

export const formatProjectDate = (value: unknown, fallback = "Not set") => {
  const d = projectDate(value);
  return d ? format(d, "MMM d, yyyy") : fallback;
};

// "Nov 1, 2026 – Jan 31, 2027", "From Nov 20, 2026", "Until Jan 31, 2027", or null (no dates).
export function projectDateRange(start: unknown, end: unknown): string | null {
  const s = projectDate(start);
  const e = projectDate(end);
  if (s && e) return `${format(s, "MMM d, yyyy")} – ${format(e, "MMM d, yyyy")}`;
  if (s) return `From ${format(s, "MMM d, yyyy")}`;
  if (e) return `Until ${format(e, "MMM d, yyyy")}`;
  return null;
}
