// Display helpers and the pre-upload check for project files. The server enforces the real rules
// (types, size, quotas, permissions) and validates every file after upload.
import type { FilesConfig, ProjectFileStatus } from "@/types/api";

const MB = 1024 * 1024;
const GB = 1024 * MB;

export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "0 MB";
  if (n >= GB) return `${+(n / GB).toFixed(2)} GB`;
  if (n >= MB) return `${+(n / MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

export function fileStatusLabel(status: ProjectFileStatus): { label: string; color: string } {
  switch (status) {
    case "pending":
      return { label: "Uploading", color: "blue" };
    case "uploaded":
    case "validating":
      return { label: "Checking", color: "gold" };
    case "clean":
      return { label: "Ready", color: "green" };
    case "rejected":
      return { label: "Rejected", color: "red" };
    case "failed":
      return { label: "Check failed", color: "orange" };
    default:
      return { label: "Removed", color: "default" };
  }
}

// A message to show, or null when the file may be uploaded.
export function checkLargeFile(file: { name: string; size: number }, config: FilesConfig): string | null {
  if (!config.enabled || !config.types.length) return "Large file uploads aren't available yet.";
  const i = file.name.lastIndexOf(".");
  const ext = i > 0 ? file.name.slice(i + 1).toLowerCase() : "";
  if (!config.types.includes(ext)) return `This file type can't be uploaded here. Allowed: ${config.types.map((t) => t.toUpperCase()).join(", ")}.`;
  if (file.size <= 0) return "The file is empty or its size is invalid.";
  if (file.size > config.maxFileBytes) return `The file is too large (maximum ${formatBytes(config.maxFileBytes)} per file).`;
  return null;
}
