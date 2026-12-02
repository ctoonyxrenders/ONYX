// Safe error summaries for console logs (dashboard and server routes).
// Raw error objects can carry sensitive data: axios errors include the request (config.data
// holds passwords and tokens), antd form-validation errors include every form value, mail
// errors include addresses and server replies. Log this summary instead.
//
// Only values that cannot hold user input are included: the error class (if it looks like one),
// a short library code, an HTTP status number, or the names of invalid form fields. Error message
// text is never included, except a few fixed phrasings rewritten without any names or values.
// Keep in step with the backend's src/utils/safeLog.js.

type Loggable = {
  name?: unknown;
  message?: unknown;
  code?: unknown;
  isAxiosError?: unknown;
  constructor?: { name?: unknown };
  response?: { status?: unknown };
  errorFields?: Array<{ name?: unknown }>;
};

const ERROR_CLASS = /^[A-Z][A-Za-z0-9]{0,60}(Error|Exception)$/;

const SAFE_MESSAGES: Array<[RegExp, string]> = [
  [/^Cannot read propert(y|ies) of undefined\b/, "Cannot read properties of undefined"],
  [/^Cannot read propert(y|ies) of null\b/, "Cannot read properties of null"],
  [/^Cannot set propert(y|ies) of undefined\b/, "Cannot set properties of undefined"],
  [/^Cannot set propert(y|ies) of null\b/, "Cannot set properties of null"],
  [/ is not a function$/, "value is not a function"],
  [/ is not iterable$/, "value is not iterable"],
  [/ is not a constructor$/, "value is not a constructor"],
  [/ is not defined$/, "identifier is not defined"],
  [/^Failed to fetch$|^Load failed$|^NetworkError when attempting to fetch resource\.$/, "network request failed"],
];

function safeName(e: Loggable, err: object): string {
  if (typeof e.name === "string" && (ERROR_CLASS.test(e.name) || e.name === "Error")) return e.name;
  const ctor = e.constructor?.name;
  if (typeof ctor === "string" && ERROR_CLASS.test(ctor)) return ctor;
  return err instanceof Error ? "Error" : "non-error object";
}

function safeCode(code: unknown): string | null {
  if (typeof code === "number" && Number.isInteger(code) && Math.abs(code) < 1e7) return String(code);
  if (typeof code !== "string") return null;
  // Library codes look like ERR_NETWORK, ECONNABORTED or card_declined; mixed-case or free text
  // (which could be user input or a token) is dropped.
  if (!/^(?:[A-Z][A-Z0-9_]{1,39}|[a-z]+(?:_[a-z]+){1,5})$/.test(code)) return null;
  if ((code.match(/\d/g) || []).length > 4) return null; // looks like an id or token
  return code;
}

function safeMessage(e: Loggable, err: object): string | null {
  if (!(err instanceof TypeError || err instanceof ReferenceError)) return null;
  if (e.code !== undefined || typeof e.message !== "string") return null;
  for (const [re, text] of SAFE_MESSAGES) if (re.test(e.message)) return text;
  return null;
}

const SAFE_FIELD = /^[A-Za-z0-9_.-]{1,40}$/;

export function errorSummary(err: unknown): string {
  if (err === null || err === undefined) return "unknown error";
  if (typeof err !== "object") return `non-error value (${typeof err})`;
  const e = err as Loggable;

  // antd Form.validateFields() rejection: field names only, never the values.
  if (Array.isArray(e.errorFields)) {
    const fields = e.errorFields.slice(0, 10).map((f) => {
      const name = Array.isArray(f.name) ? f.name.map(String).join(".") : String(f.name ?? "");
      return SAFE_FIELD.test(name) ? name : "?";
    });
    const more = e.errorFields.length > 10 ? ", …" : "";
    return `validation failed (${fields.join(", ") || "no fields"}${more})`;
  }

  let head = safeName(e, err);
  const msg = safeMessage(e, err);
  if (msg) head += `: ${msg}`;
  const parts = [head];
  const code = err instanceof Error ? safeCode(e.code) : null; // only real errors carry library codes
  if (code) parts.push(`code=${code}`);
  const status = e.response?.status;
  if (e.isAxiosError && typeof status === "number" && Number.isInteger(status) && status >= 100 && status < 1000) {
    parts.push(`status=${status}`);
  }
  return parts.join(" ");
}
