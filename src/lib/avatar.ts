// Image helpers for avatars and profile pictures.
// An empty src makes the browser re-request the page and React warns about it; antd's Avatar
// falls back to its children (initials) only when src is undefined.

// A usable image URL, or undefined for missing/blank values.
export function imageSrc(url: string | null | undefined): string | undefined {
  return typeof url === "string" && url.trim() !== "" ? url : undefined;
}

// "Jane Client Doe" → "JD"; empty → "?".
export function initials(name: string | null | undefined): string {
  const letters = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => Array.from(word)[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return letters || "?";
}

// The name to show for an account. Accounts created without a name were stored as "Client"
// (the old default), including the admin; for an admin that reads wrong, so it shows as "Admin".
// Only the display changes — stored data is left as it is.
export function displayName(name: string | null | undefined, role: string | null | undefined): string {
  const n = typeof name === "string" ? name.trim() : "";
  if (role === "admin" && (n === "" || n === "Client")) return "Admin";
  return n || (role === "admin" ? "Admin" : "Client");
}
