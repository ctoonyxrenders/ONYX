// Chat attachments: the same allowlist, limits and messages the server enforces
// (backend src/services/chatAttachments.js). This is only a convenience check before uploading;
// the server checks every file's real content and has the final say.
const MB = 1024 * 1024;
const MAX_BYTES = 10 * MB; // Cloudinary per-file limit and the server's upload cap

type Kind = "image" | "file";
const TYPES: { label: string; exts: string[]; kind: Kind; limit: number }[] = [
  { label: "JPG", exts: ["jpg", "jpeg"], kind: "image", limit: MAX_BYTES },
  { label: "PNG", exts: ["png"], kind: "image", limit: MAX_BYTES },
  { label: "WEBP", exts: ["webp"], kind: "image", limit: MAX_BYTES },
  { label: "PDF", exts: ["pdf"], kind: "file", limit: MAX_BYTES },
  { label: "DOCX", exts: ["docx"], kind: "file", limit: MAX_BYTES },
  { label: "XLSX", exts: ["xlsx"], kind: "file", limit: MAX_BYTES },
  { label: "DWG", exts: ["dwg"], kind: "file", limit: MAX_BYTES },
  { label: "ZIP", exts: ["zip"], kind: "file", limit: MAX_BYTES },
];

export const CHAT_ATTACHMENT_LABELS = TYPES.map((t) => t.label).join(", ");
// For <input type="file" accept=…>: extensions only (MIME wildcards like image/* would offer SVG/GIF).
export const CHAT_ATTACHMENT_ACCEPT = TYPES.flatMap((t) => t.exts.map((e) => `.${e}`)).join(",");

const extOf = (name: string) => {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toLowerCase() : "";
};
const typeOf = (name: string) => TYPES.find((t) => t.exts.includes(extOf(name)));

// "image" (shown as a preview) or "file" (download link), by the same rule as the server.
export const chatAttachmentKind = (file: File): Kind => typeOf(file.name)?.kind ?? "file";

// An error message to show, or null when the file may be uploaded.
export function checkChatAttachment(file: File): string | null {
  const type = typeOf(file.name);
  if (!type) return `This file type isn't allowed. You can send: ${CHAT_ATTACHMENT_LABELS}.`;
  if (file.size === 0) return "The file is empty.";
  if (file.size > type.limit) {
    const limitMb = type.limit / MB;
    const label = type.label;
    return `The file is too large (maximum ${limitMb} MB for ${label} files).`;
  }
  return null;
}
