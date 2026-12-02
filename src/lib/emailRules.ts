// Email checks for the dashboard forms (sign in, forgot password, create client, send invite).
// Mirrors the backend rule (src/validations/email.js) so the browser never refuses an address the
// server accepts, or the other way round — keep the two in step:
// - surrounding whitespace ignored, case ignored (the server trims + lowercases);
// - syntax only: one "@", a valid local part and at least two valid domain labels; the top-level
//   domain is not checked against a list (newer and reserved TLDs such as .invalid are fine);
// - at most 254 characters, local part ≤ 64, each domain label ≤ 63.
import type { Rule } from "antd/es/form";

export const MAX_EMAIL_LENGTH = 254;

const LOCAL_ATOM = /^[\p{L}\p{N}!#$%&'*+/=?^_`{|}~-]+$/u;
const DOMAIN_LABEL = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u;

export const normaliseEmail = (value: unknown) => (typeof value === "string" ? value.trim().toLowerCase() : "");

// null when the address is acceptable, otherwise the message to show.
export function emailProblem(value: unknown): string | null {
  const email = typeof value === "string" ? value.trim() : "";
  if (!email) return "Email is required.";
  if (email.length > MAX_EMAIL_LENGTH) return "Email is too long.";
  const at = email.lastIndexOf("@");
  if (at < 1 || email.indexOf("@") !== at) return "Invalid email.";
  const local = email.slice(0, at);
  const labels = email.slice(at + 1).split(".");
  if (local.length > 64 || !local.split(".").every((atom) => LOCAL_ATOM.test(atom))) return "Invalid email.";
  if (labels.length < 2 || !labels.every((l) => [...l].length <= 63 && DOMAIN_LABEL.test(l))) return "Invalid email.";
  if (/^\p{N}+$/u.test(labels[labels.length - 1])) return "Invalid email."; // e.g. a@1.2.3.4
  return null;
}

// antd Form rules for an email field.
export const emailRules = (requiredMessage = "Please enter an email address"): Rule[] => [
  { required: true, whitespace: true, message: requiredMessage },
  {
    validator: (_, value) => {
      if (typeof value !== "string" || !value.trim()) return Promise.resolve(); // "required" reports it
      const problem = emailProblem(value);
      return problem ? Promise.reject(new Error(problem === "Invalid email." ? "Please enter a valid email address" : problem)) : Promise.resolve();
    },
  },
];
