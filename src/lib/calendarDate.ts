// Invoice and project dates are calendar days. The server stores a chosen day as UTC midnight
// ("2026-11-21" → 2026-11-21T00:00:00.000Z), so the day is always read from the UTC date — never
// from the browser's time zone. Otherwise an admin in New York would see (and save back) the
// 20th: every save moved the due date one day earlier.
import dayjs, { type Dayjs } from "dayjs";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

// "YYYY-MM-DD" (the UTC calendar day), or null for a missing / invalid value.
export function calendarDay(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && DAY.test(value)) return value;
  if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

// A date-picker value showing that day in any time zone (local midnight of the same day).
export function toPickerDay(value: unknown): Dayjs | undefined {
  const day = calendarDay(value);
  return day ? dayjs(day) : undefined;
}

// The day picked, as "YYYY-MM-DD" (what the server stores as that day).
export function fromPickerDay(value: Dayjs | null | undefined): string | null {
  return value && value.isValid() ? value.format("YYYY-MM-DD") : null;
}

// The day as a local Date (midnight), for formatting with date-fns or toLocaleDateString.
export function localDayDate(value: unknown): Date | null {
  const day = calendarDay(value);
  if (!day) return null;
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Formats the day, e.g. formatDay(v) → "Nov 21, 2026", formatDay(v, "YYYY-MM-DD").
export function formatDay(value: unknown, pattern = "MMM D, YYYY", fallback = "—"): string {
  const day = calendarDay(value);
  return day ? dayjs(day).format(pattern) : fallback;
}
