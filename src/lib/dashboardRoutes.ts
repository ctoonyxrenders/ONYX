// Where a dashboard visitor belongs, decided only from the role the SERVER verified (the user
// returned by /auth/user or the login response) — never from the URL. These redirects are for
// navigation only: every protected API also checks the session and role on the server.

export type DashboardRole = "admin" | "client";

export const LOGIN_PATH: Record<DashboardRole, string> = {
  client: "/dashboard/login?role=client",
  admin: "/dashboard/login?role=admin",
};

// The home page for a verified role; anything else goes to the client sign-in.
export function homeFor(role: unknown): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "client") return "/dashboard/client";
  return LOGIN_PATH.client;
}

// Where to send someone who opened a page in `area`, or null if they may stay.
export function redirectFor(area: DashboardRole, isAuthenticated: boolean, role: unknown): string | null {
  if (!isAuthenticated) return LOGIN_PATH[area];
  if (role !== area) return homeFor(role);
  return null;
}

// "Let's Talk": where the discussion happens for each verified role.
export const CHAT_PATH: Record<DashboardRole, string> = {
  client: "/dashboard/client/chat",
  admin: "/dashboard/admin/chat",
};
export const START_PATH = "/dashboard/start";

// A return path from the URL (?next=…) is used only if it is a client dashboard page on this site
// (no other origin, protocol-relative "//host", backslashes or encoded tricks) — otherwise null.
export function safeClientNext(next: unknown): string | null {
  if (typeof next !== "string" || next.length > 200) return null;
  if (!/^\/dashboard\/client(\/[A-Za-z0-9_\-\/]*)?$/.test(next) || next.includes("//")) return null;
  return next;
}
