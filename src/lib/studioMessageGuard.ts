// Studio message guard (Phase 5C-4) — presentation only. The SERVER decides (and enforces) whether a
// Studio message needs confirmation or can't be sent; this file only validates its small reply:
//   { kind: "payment_details", topics, token }  → confirm dialog ("Edit message" / "Send anyway")
//   { kind: "risky_link", topics, token }       → confirm dialog for a link that may not be safe (5C-4.1)
//   { kind: "credential_request" }              → blocked dialog ("Edit message" only, no bypass)
// Anything unexpected is ignored (the send simply shows as "not sent", as before).

export type StudioGuard =
  | { kind: "payment_details"; topics: Array<"external_payment" | "payment_details" | "fee_or_refund">; token: string }
  | { kind: "risky_link"; topics: Array<"unsafe_link">; token: string }
  | { kind: "credential_request" };

const PAY_TOPICS = new Set(["external_payment", "payment_details", "fee_or_refund"]);

export function parseStudioGuard(raw: unknown): StudioGuard | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as { kind?: unknown; topics?: unknown; token?: unknown };
  if (g.kind === "credential_request") return { kind: "credential_request" };
  if (g.kind === "risky_link") return typeof g.token === "string" && /^\d{13}\.[a-f0-9]{64}$/.test(g.token) ? { kind: "risky_link", topics: ["unsafe_link"], token: g.token } : null;
  if (g.kind !== "payment_details" || typeof g.token !== "string" || !/^\d{13}\.[a-f0-9]{64}$/.test(g.token)) return null;
  const topics = Array.isArray(g.topics) ? [...new Set(g.topics.filter((t): t is "external_payment" | "payment_details" | "fee_or_refund" => typeof t === "string" && PAY_TOPICS.has(t)))] : [];
  return { kind: "payment_details", topics: topics.length ? topics : ["payment_details"], token: g.token };
}

const TOPIC_TEXT = {
  external_payment: "asks the client to pay outside the invoice",
  payment_details: "contains bank, card or payment details",
  fee_or_refund: "asks for a fee or a refund of a difference",
} as const;

export const GUARD_TEXT = {
  payment: {
    title: "Payment details in this message",
    lead: "Clients are told to pay only with the Pay button on their Onyx Renders invoices.",
    why: (topics: Array<keyof typeof TOPIC_TEXT>) => `This message ${topics.map((t) => TOPIC_TEXT[t]).join(" and ")}.`,
    after: "If you send it, the client will see a \"Payment details\" warning on it, and the send is recorded.",
    compromised: "If you didn't write this, someone may be using the studio account: don't send it, and change the password.",
    edit: "Edit message",
    send: "Send anyway",
  },
  link: {
    title: "Check the link in this message",
    lead: "This message contains a link that may not lead where it seems (for example a look-alike of a known website, or a login page next to an account warning).",
    after: "If you send it, the client will see a \"Be careful\" warning on it, and the send is recorded.",
    compromised: "If you didn't write this, someone may be using the studio account: don't send it, and change the password.",
    edit: "Edit message",
    send: "Send anyway",
  },
  credential: {
    title: "This message can't be sent",
    lead: "Onyx Renders never asks clients for passwords, one-time codes or verification codes, or for card details in chat.",
    after: "Nothing was sent. The attempt was recorded for review.",
    compromised: "If you didn't write this, someone may be using the studio account: change the password now.",
    edit: "Edit message",
  },
} as const;
