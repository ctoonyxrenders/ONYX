// src/lib/escapeHtml.ts
//
// Escapes visitor-supplied text before it is placed inside an HTML email, so
// form input is shown as text and cannot inject markup or links.

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
