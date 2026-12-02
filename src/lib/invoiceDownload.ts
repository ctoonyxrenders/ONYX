// Invoice PDF download for both dashboards. The PDF is made by the server from the stored invoice
// (ownership checked there); the browser only saves it. Errors show the server's reason.
import api from "@/app/api/backend/axios";
import { NETWORK_ERROR_MESSAGE } from "@/app/api/backend/wrapper-api";

export type DownloadResult = { ok: true; fileName: string } | { ok: false; message: string };

// "INV-10001.pdf" from a Content-Disposition header; only safe characters are kept.
export function fileNameFromDisposition(header: string | null | undefined): string | null {
  const m = /filename="?([^";]+)"?/i.exec(header || "");
  if (!m) return null;
  const name = m[1].replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80);
  return /\.pdf$/i.test(name) ? name : null;
}

export const fallbackFileName = (invoiceNumber: string | undefined, id: string) =>
  `${String(invoiceNumber || `invoice-${id}`).replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 60)}.pdf`;

export const invoicePdfPath = (role: "admin" | "client", id: string) =>
  role === "admin" ? `/admin-only/invoice/${encodeURIComponent(id)}/pdf` : `/client/invoice/${encodeURIComponent(id)}/pdf`;

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function downloadInvoicePdf(role: "admin" | "client", invoice: { _id: string; invoiceNumber?: string }): Promise<DownloadResult> {
  try {
    const res = await api.get(invoicePdfPath(role, invoice._id), { responseType: "blob" });
    const blob = res.data as Blob;
    if (!blob || blob.type !== "application/pdf") return { ok: false, message: "The invoice could not be downloaded. Please try again." };
    const fileName = fileNameFromDisposition(res.headers?.["content-disposition"]) || fallbackFileName(invoice.invoiceNumber, invoice._id);
    saveBlob(blob, fileName);
    return { ok: true, fileName };
  } catch (error) {
    const e = error as { response?: { data?: unknown } };
    if (!e.response) return { ok: false, message: NETWORK_ERROR_MESSAGE };
    const data = e.response.data;
    if (data instanceof Blob) {
      try {
        const j = JSON.parse(await data.text());
        if (typeof j?.message === "string" && j.message) return { ok: false, message: j.message };
      } catch {
        /* not JSON */
      }
    }
    return { ok: false, message: "The invoice could not be downloaded. Please try again." };
  }
}
