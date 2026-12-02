// Password rules for the forms where a password is set (registration, reset, change, admin-created
// clients). They mirror the backend policy (src/validations/passwordPolicy.js) so users get
// immediate feedback; the server re-checks everything and also rejects common passwords and
// passwords containing the account's name or email, and its message is shown when it does.
import type { FormRule as Rule } from "antd";

export const PASSWORD_MIN_CHARS = 12;
export const PASSWORD_MAX_CHARS = 64;
export const PASSWORD_MAX_BYTES = 72;

export const PASSWORD_HELP =
  "Use 12–64 characters. Passphrases with spaces are welcome; avoid common passwords and your name or email.";

// Returns null when the format is acceptable, otherwise a message. Never trims the password.
export function passwordFormatProblem(password: string): string | null {
  if (!password) return "Please enter a password.";
  if (password.trim() === "") return "Password cannot be only spaces.";
  const chars = Array.from(password);
  if (chars.length < PASSWORD_MIN_CHARS) return `Password must be at least ${PASSWORD_MIN_CHARS} characters.`;
  if (chars.length > PASSWORD_MAX_CHARS) return `Password must be ${PASSWORD_MAX_CHARS} characters or fewer.`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    return "Password is too long. Please use fewer special or non-Latin characters.";
  }
  if (new Set(chars).size === 1) return "Password cannot be a single repeated character.";
  return null;
}

// antd Form rules for the new-password field.
export const newPasswordRules: Rule[] = [
  {
    validator: (_, value: string | undefined) => {
      const problem = passwordFormatProblem(value ?? "");
      return problem ? Promise.reject(new Error(problem)) : Promise.resolve();
    },
  },
];

// antd Form rules for the confirmation field; `field` is the name of the new-password field.
export const confirmPasswordRules = (field: string): Rule[] => [
  { required: true, message: "Please confirm your password." },
  ({ getFieldValue }) => ({
    validator(_, value: string | undefined) {
      if (!value || getFieldValue(field) === value) return Promise.resolve();
      return Promise.reject(new Error("Passwords do not match."));
    },
  }),
];
