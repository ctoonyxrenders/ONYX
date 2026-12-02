"use client";
// Sharing checked project files in chat — the same pieces in Admin and Client chat:
//   ProjectFilePicker   choose one of this client's checked project files
//   PendingProjectFile  the chosen file shown above the message box, removable
//   ProjectFileMessage  the file inside a message, with Download
// A message stores only the file's ID and display details. Download asks the server for a
// short-lived link at the moment of the click (the server re-checks access and that the file is
// still available), so nothing in the chat history ever works as a link on its own.
import React, { useEffect, useState } from "react";
import { App, Button, Empty, List, Modal, Spin, Tag } from "antd";
import { CloseOutlined, DownloadOutlined, FileZipOutlined } from "@ant-design/icons";
import { getAttachableFiles, getDownloadLink } from "@/app/api/backend/files";
import { formatBytes } from "@/lib/projectFiles";
import type { AttachableProjectFile, ProjectFileRef } from "@/types/api";

export const toFileRef = (f: AttachableProjectFile): ProjectFileRef => ({
  id: f.id,
  name: f.name,
  size: f.size,
  ext: f.ext,
  format: f.format,
  projectId: f.projectId,
  projectTitle: f.projectTitle,
});

export function ProjectFilePicker({ conversationId, open, onClose, onPick }: { conversationId: string | null; open: boolean; onClose: () => void; onPick: (f: AttachableProjectFile) => void }) {
  const [files, setFiles] = useState<AttachableProjectFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!open || !conversationId) return;
    let alive = true;
    setFiles(null);
    setError(null);
    getAttachableFiles(conversationId)
      .then((list) => alive && setFiles(list))
      .catch((e) => alive && setError(e instanceof Error ? e.message : "Couldn't load project files."));
    return () => {
      alive = false;
    };
  }, [open, conversationId]);

  return (
    <Modal title="Share a project file" open={open} onCancel={onClose} footer={null} width={560}>
      {error ? (
        <p className="text-red-600">{error}</p>
      ) : !files ? (
        <div className="flex justify-center p-6">
          <Spin />
        </div>
      ) : files.length === 0 ? (
        <Empty description="No checked project files yet. Upload them in the project's Files section first." />
      ) : (
        <List
          dataSource={files}
          renderItem={(f) => (
            <List.Item
              actions={[
                <Button key="pick" type="primary" size="small" onClick={() => onPick(f)}>
                  Share
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={<FileZipOutlined style={{ fontSize: 22 }} />}
                title={<span className="block max-w-[260px] truncate" title={f.name}>{f.name}</span>}
                description={`${f.projectTitle} · ${formatBytes(f.size)}`}
              />
            </List.Item>
          )}
        />
      )}
    </Modal>
  );
}

export function PendingProjectFile({ file, onRemove }: { file: ProjectFileRef; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2 border-t border-gray-200 bg-gray-50 px-3 py-2 text-sm">
      <FileZipOutlined />
      <span className="min-w-0 flex-1 truncate" title={file.name}>
        {file.name} <span className="text-gray-500">· {file.projectTitle} · {formatBytes(file.size)}</span>
      </span>
      <Button size="small" type="text" icon={<CloseOutlined />} onClick={onRemove} aria-label="Remove the shared file" />
    </div>
  );
}

export function ProjectFileMessage({ file, text }: { file: ProjectFileRef; text?: string }) {
  const { message } = App.useApp();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const { url } = await getDownloadLink(file.id);
      window.location.assign(url); // short-lived link, sent as a download
    } catch (e) {
      // e.g. deleted since it was shared, or no longer accessible
      message.error(e instanceof Error && e.message ? e.message : "This file isn't available.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <div className="flex items-center gap-2" style={{ maxWidth: 280 }}>
        <FileZipOutlined style={{ fontSize: 22 }} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium" title={file.name}>
            {file.name}
          </div>
          <div className="text-xs opacity-75">
            <Tag style={{ marginInlineEnd: 4 }}>{file.ext.toUpperCase()}</Tag>
            {formatBytes(file.size)} · {file.projectTitle}
          </div>
        </div>
        <Button size="small" icon={<DownloadOutlined />} loading={busy} onClick={download} aria-label={`Download ${file.name}`} />
      </div>
      {text && text !== file.name && <div style={{ marginTop: 8 }}>{text}</div>}
    </div>
  );
}
