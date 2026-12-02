// Invitation validity, as the server checks it (backend invite_client): a whole number of days,
// 1–365. Reported in the form — never silently clamped to another value.
export const MAX_INVITE_DAYS = 365;

export function inviteDaysProblem(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null; // "required" reports it
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(n)) return "Validity must be a whole number of days.";
  if (n < 1) return "Validity period must be at least 1 day";
  if (n > MAX_INVITE_DAYS) return `Validity period cannot exceed ${MAX_INVITE_DAYS} days`;
  return null;
}
