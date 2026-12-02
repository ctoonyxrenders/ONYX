"use client";
// Project files (SKP, RVT, DWG, ZIP up to 1 GB) for BOTH dashboards: upload with progress,
// cancel, retry and resume; file list with status (uploading → checking → ready / rejected);
// downloads through short-lived links. What each person may do is decided by the server; this
// only shows the buttons that make sense.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, App, Button, Popconfirm, Progress, Space, Table, Tag, Tooltip, Typography } from "antd";
import { CloseOutlined, CloudUploadOutlined, DeleteOutlined, DownloadOutlined, ReloadOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { LargeUpload, localResumeStore, sameFile, xhrPutPart, type ResumeRecord, type UploadState } from "@/lib/largeUpload";
import { deleteProjectFile, getDownloadLink, getFilesConfig, largeUploadApi, listProjectFiles, retryFileCheck } from "@/app/api/backend/files";
import { checkLargeFile, fileStatusLabel, formatBytes } from "@/lib/projectFiles";
import type { FilesConfig, ProjectFile, ProjectFilesList } from "@/types/api";

type Active = { key: string; file: File; upload: LargeUpload; state: UploadState };

const errorText = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

export default function ProjectFiles({ projectId }: { projectId: string }) {
  const { message } = App.useApp();
  const [config, setConfig] = useState<FilesConfig | null>(null);
  const [data, setData] = useState<ProjectFilesList | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [active, setActive] = useState<Active[]>([]);
  const [resumable, setResumable] = useState<ResumeRecord[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const resumeTarget = useRef<ResumeRecord | null>(null);
  const store = useMemo(() => localResumeStore(), []);

  const refresh = useCallback(async () => {
    try {
      setData(await listProjectFiles(projectId));
      setLoadError(null);
    } catch (e) {
      setLoadError(errorText(e, "Couldn't load the project's files."));
    }
  }, [projectId]);

  useEffect(() => {
    let alive = true;
    getFilesConfig()
      .then((c) => alive && setConfig(c))
      .catch(() => alive && setConfig(null));
    refresh();
    setResumable(store.list(projectId));
    return () => {
      alive = false;
    };
  }, [projectId, refresh, store]);

  // Keep statuses fresh while files are uploading or being checked.
  const busy = Boolean(data?.files.some((f) => ["pending", "uploaded", "validating"].includes(f.status)));
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(refresh, 10000);
    return () => clearInterval(t);
  }, [busy, refresh]);

  const startUpload = (file: File, resumeId?: string) => {
    const problem = config ? checkLargeFile(file, config) : "Large file uploads aren't available yet.";
    if (problem) {
      message.error(problem);
      return;
    }
    const upload = new LargeUpload(largeUploadApi, xhrPutPart, projectId, file, { resumeStore: store }, resumeId);
    const key = `${Date.now()}-${Math.random()}`;
    setActive((a) => [...a, { key, file, upload, state: upload.state }]);
    upload.onChange((state) => setActive((a) => a.map((x) => (x.key === key ? { ...x, state } : x))));
    upload.run().then((final) => {
      if (final.phase === "done") {
        message.success(`${file.name} uploaded. It's being checked now.`);
        setActive((a) => a.filter((x) => x.key !== key));
      } else if (final.phase === "failed") {
        message.error(final.error || "The upload failed.");
      } else if (final.phase === "cancelled") {
        setActive((a) => a.filter((x) => x.key !== key));
      }
      setResumable(store.list(projectId));
      refresh();
    });
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const rec = resumeTarget.current;
    resumeTarget.current = null;
    if (rec) {
      if (!sameFile(rec, file)) {
        message.error("That isn't the same file. Choose the original file to continue its upload.");
        return;
      }
      setResumable((r) => r.filter((x) => x.fileId !== rec.fileId));
      startUpload(file, rec.fileId);
      return;
    }
    startUpload(file);
  };
  const pick = (rec: ResumeRecord | null = null) => {
    resumeTarget.current = rec;
    inputRef.current?.click();
  };
  const discard = async (rec: ResumeRecord) => {
    try {
      await largeUploadApi.cancel(rec.fileId);
    } catch {
      // already gone; the server expires abandoned uploads anyway
    }
    store.remove(projectId, rec.fileId);
    setResumable(store.list(projectId));
    refresh();
  };

  const download = async (f: ProjectFile) => {
    try {
      const { url } = await getDownloadLink(f.id);
      window.location.assign(url); // short-lived link; the file is sent as a download
    } catch (e) {
      message.error(errorText(e, "Couldn't start the download."));
    }
  };
  const remove = async (f: ProjectFile) => {
    try {
      await deleteProjectFile(f.id);
      message.success(`${f.name} deleted.`);
      refresh();
    } catch (e) {
      message.error(errorText(e, "Couldn't delete the file."));
    }
  };
  const retryCheck = async (f: ProjectFile) => {
    try {
      await retryFileCheck(f.id);
      refresh();
    } catch (e) {
      message.error(errorText(e, "Couldn't retry the check."));
    }
  };

  const canDelete = (f: ProjectFile) => Boolean(config?.isAdmin || (config?.clientsCanDelete && f.mine));
  const columns: ColumnsType<ProjectFile> = [
    {
      title: "File",
      dataIndex: "name",
      render: (name: string, f) => (
        <div className="min-w-0">
          <span className="block max-w-[220px] truncate font-medium" title={name}>
            {name}
          </span>
          {f.format && <span className="text-xs text-gray-500">{f.format}</span>}
        </div>
      ),
    },
    { title: "Size", dataIndex: "size", render: (n: number) => <span className="whitespace-nowrap">{formatBytes(n)}</span> },
    {
      title: "Status",
      dataIndex: "status",
      render: (_: string, f) => {
        const s = fileStatusLabel(f.status);
        const tag = <Tag color={s.color}>{s.label}</Tag>;
        return f.message ? <Tooltip title={f.message}>{tag}</Tooltip> : tag;
      },
    },
    { title: "Uploaded by", dataIndex: "uploadedBy", render: (who: string, f) => <span className="whitespace-nowrap">{f.mine ? "You" : who === "admin" ? "Onyx Renders" : "Client"}</span> },
    { title: "Date", dataIndex: "createdAt", render: (d: string) => <span className="whitespace-nowrap">{new Date(d).toLocaleDateString()}</span> },
    {
      title: "Actions",
      dataIndex: "id",
      fixed: "right",
      render: (_: string, f) => (
        <Space size={4}>
          {f.status === "clean" && <Button size="small" icon={<DownloadOutlined />} onClick={() => download(f)} aria-label={`Download ${f.name}`} />}
          {f.status === "failed" && config?.isAdmin && <Button size="small" icon={<ReloadOutlined />} onClick={() => retryCheck(f)} aria-label="Check again" />}
          {canDelete(f) && (
            <Popconfirm title="Delete this file?" description="It will be removed for everyone." okText="Delete" okButtonProps={{ danger: true }} onConfirm={() => remove(f)}>
              <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Delete ${f.name}`} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const enabled = Boolean(config?.enabled && config.types.length);
  const accept = (config?.types || []).map((t) => `.${t}`).join(",");
  const typesLabel = (config?.types || []).map((t) => t.toUpperCase()).join(", ");

  return (
    <section className="mt-4" aria-label="Project files">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <Typography.Title level={5} style={{ margin: 0 }}>
            Project files
          </Typography.Title>
          <span className="text-xs text-gray-500">
            {enabled ? `${typesLabel} files up to ${formatBytes(config?.maxFileBytes || 0)} each` : "SketchUp, Revit, DWG and ZIP files"}
            {data && ` · ${formatBytes(data.usage.bytes)} used${data.quotaBytes !== null ? ` of ${formatBytes(data.quotaBytes)}` : ""}`}
          </span>
        </div>
        <Button type="primary" icon={<CloudUploadOutlined />} disabled={!enabled} onClick={() => pick()}>
          Upload file
        </Button>
        <input ref={inputRef} type="file" accept={accept} style={{ display: "none" }} onChange={onPick} />
      </div>

      {config && !enabled && <Alert type="info" showIcon className="mb-2" message="Large file uploads aren't available yet." />}
      {loadError && <Alert type="error" showIcon className="mb-2" message={loadError} />}

      {resumable.map((r) => (
        <Alert
          key={r.fileId}
          type="warning"
          showIcon
          className="mb-2"
          message={`The upload of ${r.name} was interrupted.`}
          action={
            <Space wrap>
              <Button size="small" disabled={!enabled} onClick={() => pick(r)}>
                Continue (choose the file again)
              </Button>
              <Button size="small" onClick={() => discard(r)}>
                Discard
              </Button>
            </Space>
          }
        />
      ))}

      {active.map(({ key, file, upload, state }) => (
        <div key={key} className="mb-2 rounded border border-gray-200 p-2">
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-sm font-medium" title={file.name}>
              {file.name}
            </span>
            <Space size={4}>
              {state.phase === "failed" && (
                <Button size="small" icon={<ReloadOutlined />} onClick={() => { setActive((a) => a.filter((x) => x.key !== key)); startUpload(file, state.fileId); }}>
                  Retry
                </Button>
              )}
              {["starting", "uploading", "completing", "failed"].includes(state.phase) && (
                <Button size="small" icon={<CloseOutlined />} onClick={() => upload.cancel()} aria-label={`Cancel upload of ${file.name}`}>
                  Cancel
                </Button>
              )}
            </Space>
          </div>
          <Progress percent={state.total ? Math.floor((state.loaded / state.total) * 100) : 0} status={state.phase === "failed" ? "exception" : "active"} size="small" />
          <span className="text-xs text-gray-500">
            {state.phase === "failed" ? state.error : state.phase === "completing" ? "Finishing…" : `${formatBytes(state.loaded)} of ${formatBytes(state.total)}`}
          </span>
        </div>
      ))}

      <Table<ProjectFile>
        rowKey="id"
        size="small"
        columns={columns}
        dataSource={data?.files || []}
        loading={!data && !loadError}
        scroll={{ x: "max-content" }}
        pagination={{ pageSize: 10, hideOnSinglePage: true, responsive: true }}
        locale={{ emptyText: "No files yet" }}
      />
    </section>
  );
}
