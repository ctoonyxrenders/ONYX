// Large project files (SKP, RVT, DWG, ZIP up to 1 GB). Errors are thrown as UploadHttpError so
// the upload manager can decide what to retry; the UI shows err.message (the server's text).
import api from "./axios";
import { apiErrorMessage } from "./wrapper-api";
import { UploadHttpError, type UploadApi } from "@/lib/largeUpload";
import type { AttachableProjectFile, FilesConfig, ProjectFile, ProjectFilesList } from "@/types/api";

async function call<T>(fn: () => Promise<{ data: { data: T } }>): Promise<T> {
  try {
    return (await fn()).data.data;
  } catch (error: unknown) {
    const e = error as { response?: { status?: number; data?: { data?: { missing?: number[]; bad?: number[] } | null } } };
    const status = e.response?.status ?? 0;
    const extra = e.response?.data?.data || undefined;
    const code = extra && (extra.missing || extra.bad) ? "incomplete" : undefined;
    throw new UploadHttpError(status, apiErrorMessage(error), code, extra || undefined);
  }
}

export const getFilesConfig = () => call<FilesConfig>(() => api.get("/files/config"));
export const listProjectFiles = (projectId: string) => call<ProjectFilesList>(() => api.get(`/files/project/${projectId}`));
// Checked files of this conversation's client that can be shared in it.
export const getAttachableFiles = (conversationId: string) => call<AttachableProjectFile[]>(() => api.get("/files/attachable", { params: { conversationId } }));
export const getDownloadLink = (fileId: string) => call<{ url: string; expiresAt: string }>(() => api.get(`/files/${fileId}/download`));
export const deleteProjectFile = (fileId: string) => call<{ id: string; status: string }>(() => api.delete(`/files/${fileId}`));
export const retryFileCheck = (fileId: string) => call<ProjectFile>(() => api.post(`/files/${fileId}/retry`));
export const setProjectFileQuota = (projectId: string, quotaBytes: number | null) => call(() => api.put(`/files/project/${projectId}/quota`, { quotaBytes }));

export const largeUploadApi: UploadApi = {
  start: (projectId, fileName, size) => call(() => api.post("/files/uploads", { projectId, fileName, size })),
  partLinks: (fileId, partNumbers) => call(() => api.post(`/files/uploads/${fileId}/parts`, { partNumbers })),
  status: (fileId) => call(() => api.get(`/files/uploads/${fileId}`)),
  complete: (fileId) => call(() => api.post(`/files/uploads/${fileId}/complete`)),
  cancel: (fileId) => call(() => api.delete(`/files/uploads/${fileId}`)),
};
