// Chat safety notices and recipient warnings (Phase 5C-1) — presentation only.
// The server decides whether a warning exists and who may see it; this file only turns its small,
// allowlisted shape { severity, topics } into plain sentences. Anything unexpected is ignored, so a
// malformed or spoofed value can never render. No scores, rules or evidence ever reach the browser.

export type SafetyTopic = "credential_request" | "external_payment" | "payment_details" | "fee_or_refund" | "impersonation" | "unsafe_link" | "general";
// notice "payment_details" (5C-4): a Studio message the Studio confirmed as containing payment details.
export type SafetyWarning = { severity: "caution" | "warning"; topics: SafetyTopic[]; notice?: "payment_details" };

export const SAFETY_WARNING_EVENT = "message_safety_warning";

// The standing notice (shown when the server enables it). Deliberately does NOT claim that messages
// or files are checked or verified.
export const SAFETY_NOTICE =
  "Stay safe: Onyx Renders will never ask for your password or a one-time code, and payments are only made through the invoices in your dashboard.";

const TOPIC_TEXT: Record<SafetyTopic, string> = {
  credential_request: "It asks for a password, a one-time code or login details.",
  external_payment: "It asks for payment outside Onyx Renders invoices.",
  payment_details: "It mentions bank, card or payment details.",
  fee_or_refund: "It asks for an unusual fee or refund.",
  impersonation: "It claims to be from Onyx Renders or a payment provider's support team.",
  unsafe_link: "It contains a link that may not lead where it seems.",
  general: "It contains wording that is often used in scams.",
};
const TOPICS = new Set(Object.keys(TOPIC_TEXT));

export function sanitizeSafetyWarning(raw: unknown): SafetyWarning | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { severity?: unknown; topics?: unknown };
  if (r.severity !== "caution" && r.severity !== "warning") return null;
  if (!Array.isArray(r.topics)) return null;
  const topics = [...new Set(r.topics.filter((t): t is SafetyTopic => typeof t === "string" && TOPICS.has(t)))].slice(0, 4);
  if (!topics.length) return null;
  const notice = (raw as { notice?: unknown }).notice === "payment_details" ? ("payment_details" as const) : undefined;
  return notice ? { severity: r.severity, topics, notice } : { severity: r.severity, topics };
}

// 5C-4: the fixed notice on Studio messages with payment details (always shown to the client).
export const PAYMENT_NOTICE_POINTS = [
  "This message contains payment or bank details. Onyx Renders asks you to pay only with the Pay button on your invoices.",
  "Don't pay to an account sent in chat. If in doubt, ask us to reissue the invoice.",
];

// label: the short always-visible flag ("Possible scam" / "Be careful"); points + note: shown when
// the reader opens "Why?".
export function safetyWarningCopy(raw: unknown): { label: string; points: string[]; note: string } | null {
  const w = sanitizeSafetyWarning(raw);
  if (!w) return null;
  if (w.notice === "payment_details") {
    return {
      label: w.severity === "warning" ? "Possible scam" : "Payment details",
      points: [...PAYMENT_NOTICE_POINTS, ...w.topics.filter((t) => t !== "payment_details").map((t) => TOPIC_TEXT[t])],
      note: "Official Onyx Renders payments are only made through your invoices.",
    };
  }
  return {
    label: w.severity === "warning" ? "Possible scam" : "Be careful",
    points: w.topics.map((t) => TOPIC_TEXT[t]),
    note: "This is an automatic check and it can be wrong. Never share passwords or codes, and only pay through your Onyx Renders invoices.",
  };
}

// The live event the server sends ONLY to the recipient side: { conversationId, messageId, safetyWarning }.
export function parseSafetyWarningEvent(raw: unknown): { conversationId: string; messageId: string; safetyWarning: SafetyWarning } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { conversationId?: unknown; messageId?: unknown; safetyWarning?: unknown };
  const safetyWarning = sanitizeSafetyWarning(r.safetyWarning);
  if (!safetyWarning || typeof r.conversationId !== "string" || typeof r.messageId !== "string" || !/^[a-f0-9]{24}$/.test(r.messageId)) return null;
  return { conversationId: r.conversationId, messageId: r.messageId, safetyWarning };
}

// Applies a live warning to the matching message already on screen (others unchanged; never adds).
export function applySafetyWarning<T extends { _id: string; safetyWarning?: SafetyWarning }>(list: T[], messageId: string, safetyWarning: SafetyWarning): T[] {
  return list.some((m) => m._id === messageId) ? list.map((m) => (m._id === messageId ? { ...m, safetyWarning } : m)) : list;
}
