"use client";

// Admin → Proposals: every saved project brief, newest first. The backend record is the source of
// truth; email and Google Sheet delivery are shown per proposal and can be retried here.
// The list refreshes itself every 30 s while the tab is visible (and when you return to it), so
// new briefs appear as "New" without any manual step.
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import dayjs from "dayjs";
import {
  Button, Card, Descriptions, Drawer, Empty, Input, List, Popconfirm, Select, Space, Spin, Table, Tag, Tooltip, Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { ReloadOutlined, MailOutlined, TableOutlined } from "@ant-design/icons";
import {
  listProposals, getProposal, updateProposalStatus, addProposalNote, resendProposalEmail, retryProposalSheet,
  PROPOSAL_STATUSES, STATUS_LABELS,
  type ProposalListItem, type ProposalDetail, type ProposalStatus, type EmailDelivery, type SheetDelivery,
} from "@/app/api/backend/proposals";
import { errorSummary } from "@/lib/safeLog";

const { Text, Title, Paragraph } = Typography;
const PAGE_SIZE = 20;
const REFRESH_MS = 30_000;

const STATUS_COLORS: Record<ProposalStatus, string> = {
  new: "blue", contacted: "cyan", proposal_sent: "geekblue", won: "green", lost: "default", spam: "red",
};

// One look for every delivery state (emails and the sheet).
const DELIVERY: Record<EmailDelivery | SheetDelivery, { color: string; label: string }> = {
  pending: { color: "processing", label: "Pending" },
  sending: { color: "processing", label: "Sending" },
  syncing: { color: "processing", label: "Adding" },
  sent: { color: "success", label: "Sent" },
  synced: { color: "success", label: "In sheet" },
  failed: { color: "warning", label: "Retrying" },
  unknown: { color: "warning", label: "Unknown" },
  gave_up: { color: "error", label: "Failed" },
  disabled: { color: "default", label: "Off" },
};
const Delivery = ({ state, icon, what }: { state?: EmailDelivery | SheetDelivery; icon: React.ReactNode; what: string }) => {
  const d = DELIVERY[state ?? "pending"] ?? DELIVERY.pending;
  return (
    <Tooltip title={`${what}: ${d.label}`}>
      <Tag color={d.color} icon={icon} className="!mr-1">{d.label}</Tag>
    </Tooltip>
  );
};

const when = (d?: string | null) => (d ? dayjs(d).format("D MMM YYYY, HH:mm") : "—");
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function ProposalsPage() {
  const searchParams = useSearchParams();
  const linkedRef = searchParams.get("ref") || "";

  const [items, setItems] = useState<ProposalListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState(linkedRef);
  const [query, setQuery] = useState(linkedRef);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const inFlight = useRef(false);

  const [openId, setOpenId] = useState<string | null>(null);
  const linkedOpened = useRef(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Search waits for a pause in typing.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (inFlight.current) return;
      inFlight.current = true;
      if (!quiet) setLoading(true);
      try {
        const res = await listProposals({ page, limit: PAGE_SIZE, status, q: query });
        if (res.success && res.data) {
          setItems(res.data);
          setTotal((res.meta as { total?: number } | null | undefined)?.total ?? res.data.length);
          setLoadError(false);
          setUpdatedAt(new Date());
        } else {
          setLoadError(true);
        }
      } catch (err) {
        console.error("Failed to load proposals:", errorSummary(err));
        setLoadError(true);
      } finally {
        inFlight.current = false;
        setLoading(false);
      }
    },
    [page, status, query]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Safe auto-refresh: only while the tab is visible, never overlapping, keeps filters and page.
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && load({ quiet: true });
    const timer = setInterval(tick, REFRESH_MS);
    const onVisible = () => document.visibilityState === "visible" && load({ quiet: true });
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  // A link from the Google Sheet (?ref=ONX-…) opens that proposal once it is in the list.
  useEffect(() => {
    if (!linkedRef || linkedOpened.current) return;
    const match = items.find((p) => p.ref === linkedRef || p.fallbackRef === linkedRef);
    if (match) {
      linkedOpened.current = true;
      setOpenId(match._id);
    }
  }, [items, linkedRef]);

  // Keep the list row in step with changes made in the drawer.
  const onDetailChange = useCallback((d: ProposalDetail) => {
    setItems((prev) => prev.map((p) => (p._id === d._id ? { ...p, status: d.status, email: { studio: { status: d.email.studio.status }, confirm: { status: d.email.confirm.status } }, sheet: { status: d.sheet.status } } : p)));
  }, []);

  const columns: ColumnsType<ProposalListItem> = useMemo(
    () => [
      {
        title: "Ref",
        dataIndex: "ref",
        width: 120,
        render: (ref: string, p) => (
          <Space direction="vertical" size={0}>
            <Text strong>{ref}</Text>
            {p.fallbackRef && <Text type="secondary" className="text-xs">{p.fallbackRef}</Text>}
          </Space>
        ),
      },
      { title: "Received", dataIndex: "createdAt", width: 150, render: (d: string) => when(d) },
      {
        title: "Client",
        key: "client",
        render: (_, p) => (
          <Space direction="vertical" size={0} className="min-w-0">
            <Text>{p.brief?.name || "—"}</Text>
            <Text type="secondary" className="text-xs">{p.brief?.company || p.brief?.email || ""}</Text>
          </Space>
        ),
      },
      { title: "Project", key: "project", render: (_, p) => p.brief?.project || "—" },
      { title: "Budget", key: "budget", width: 130, render: (_, p) => p.summary?.budget || "—" },
      {
        title: "Status",
        dataIndex: "status",
        width: 130,
        render: (s: ProposalStatus) => <Tag color={STATUS_COLORS[s]}>{STATUS_LABELS[s] ?? s}</Tag>,
      },
      {
        title: "Delivery",
        key: "delivery",
        width: 210,
        render: (_, p) => (
          <>
            <Delivery state={p.email?.studio?.status} icon={<MailOutlined />} what="Studio email" />
            <Delivery state={p.sheet?.status} icon={<TableOutlined />} what="Google Sheet" />
          </>
        ),
      },
    ],
    []
  );

  return (
    <div className="p-2 sm:p-4">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Title level={3} className="!mb-1" style={{ color: "#114046" }}>Proposals</Title>
          <Text type="secondary">Project briefs from the website. New ones appear here automatically.</Text>
        </div>
        <Space wrap>
          <Text type="secondary" className="text-xs" aria-live="polite">
            {updatedAt ? `Updated ${dayjs(updatedAt).format("HH:mm:ss")}` : ""}
          </Text>
          <Button icon={<ReloadOutlined />} onClick={() => load()} aria-label="Refresh proposals">Refresh</Button>
        </Space>
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <Input.Search
          allowClear
          placeholder="Search name, email, company or ONX reference"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          maxLength={100}
          aria-label="Search proposals"
          className="sm:max-w-md"
        />
        <Select
          allowClear
          placeholder="All statuses"
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          options={PROPOSAL_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
          className="sm:w-48"
          aria-label="Filter by status"
        />
      </div>

      {loadError && !loading && (
        <Card size="small" className="!mb-4 !border-orange-300">
          <Text type="warning">Could not refresh the list. It will try again automatically.</Text>
        </Card>
      )}

      {isMobile ? (
        <List
          loading={loading}
          dataSource={items}
          locale={{ emptyText: <Empty description="No proposals yet" /> }}
          pagination={{ current: page, pageSize: PAGE_SIZE, total, onChange: setPage, size: "small", showSizeChanger: false }}
          renderItem={(p) => (
            <Card size="small" className="!mb-2 cursor-pointer" onClick={() => setOpenId(p._id)} role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpenId(p._id)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Text strong>{p.ref}</Text>
                  <div className="truncate">{p.brief?.name || "—"}{p.brief?.company ? ` · ${p.brief.company}` : ""}</div>
                  <Text type="secondary" className="text-xs">{when(p.createdAt)} · {p.summary?.budget || "—"}</Text>
                </div>
                <Tag color={STATUS_COLORS[p.status]} className="!mr-0 shrink-0">{STATUS_LABELS[p.status] ?? p.status}</Tag>
              </div>
              <div className="mt-2">
                <Delivery state={p.email?.studio?.status} icon={<MailOutlined />} what="Studio email" />
                <Delivery state={p.sheet?.status} icon={<TableOutlined />} what="Google Sheet" />
              </div>
            </Card>
          )}
        />
      ) : (
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={items}
          loading={loading}
          scroll={{ x: 960 }}
          locale={{ emptyText: <Empty description="No proposals yet" /> }}
          onRow={(p) => ({ onClick: () => setOpenId(p._id), className: "cursor-pointer" })}
          pagination={{ current: page, pageSize: PAGE_SIZE, total, onChange: setPage, showSizeChanger: false }}
        />
      )}

      <ProposalDrawer id={openId} onClose={() => setOpenId(null)} onChange={onDetailChange} isMobile={isMobile} />
    </div>
  );
}

function ProposalDrawer({
  id, onClose, onChange, isMobile,
}: {
  id: string | null;
  onClose: () => void;
  onChange: (d: ProposalDetail) => void;
  isMobile: boolean;
}) {
  const [doc, setDoc] = useState<ProposalDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!id) {
      setDoc(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getProposal(id)
      .then((res) => !cancelled && res.success && res.data && setDoc(res.data))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Runs one admin action; on success refreshes the drawer and the list row.
  const act = async (key: string, fn: () => Promise<{ success: boolean; data: ProposalDetail | null }>) => {
    setBusy(key);
    try {
      const res = await fn();
      if (res.success && res.data) {
        setDoc(res.data);
        onChange(res.data);
        return true;
      }
    } finally {
      setBusy(null);
    }
    return false;
  };

  const b = doc?.brief;
  const sheet = doc?.sheet;
  const canRetrySheet = sheet && ["failed", "gave_up", "disabled"].includes(sheet.status);

  return (
    <Drawer
      open={!!id}
      onClose={onClose}
      width={isMobile ? "100%" : 680}
      title={doc ? `${doc.ref}${b?.name ? ` — ${b.name}` : ""}` : "Proposal"}
      destroyOnClose
    >
      {loading || !doc ? (
        <div className="flex justify-center p-10"><Spin /></div>
      ) : (
        <Space direction="vertical" size="large" className="w-full">
          <div className="flex flex-wrap items-center gap-3">
            <Text type="secondary">Received {when(doc.createdAt)}</Text>
            <Select
              value={doc.status}
              onChange={(v: ProposalStatus) => act("status", () => updateProposalStatus(doc._id, v))}
              loading={busy === "status"}
              options={PROPOSAL_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
              className="w-44"
              aria-label="Proposal status"
            />
          </div>

          <Descriptions title="Contact" size="small" column={1} bordered>
            <Descriptions.Item label="Name">{b?.name || "—"}</Descriptions.Item>
            <Descriptions.Item label="Email">{b?.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : "—"}</Descriptions.Item>
            <Descriptions.Item label="Phone">{b?.phone ? <a href={`tel:${(b.dial || "") + b.phone}`}>{[b.dial, b.phone].filter(Boolean).join(" ")}</a> : "—"}</Descriptions.Item>
            <Descriptions.Item label="Company">{b?.company || "—"}</Descriptions.Item>
            <Descriptions.Item label="Location">{b?.loc || "—"}</Descriptions.Item>
          </Descriptions>

          <Descriptions title="Project" size="small" column={1} bordered>
            <Descriptions.Item label="Role">{b?.role || "—"}</Descriptions.Item>
            <Descriptions.Item label="Project">{b?.project || "—"}</Descriptions.Item>
            <Descriptions.Item label="Services">{b?.svc?.length ? b.svc.join(", ") : "—"}</Descriptions.Item>
            <Descriptions.Item label="Scope">
              {doc.summary?.scope?.length ? doc.summary.scope.map((s) => <div key={s.key}>{s.name}{s.qty ? ` × ${s.qty}` : ""}</div>) : "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Budget">{doc.summary?.budget || "—"}</Descriptions.Item>
            <Descriptions.Item label="Timing">{b?.when || "—"}{doc.summary?.rush ? " (rush)" : ""}</Descriptions.Item>
            <Descriptions.Item label="Stage">{b?.stage || "—"}</Descriptions.Item>
            <Descriptions.Item label="Goal">{b?.goal || "—"}</Descriptions.Item>
          </Descriptions>

          <div>
            <Title level={5}>Client&apos;s notes</Title>
            {b?.notes ? <Paragraph className="whitespace-pre-wrap break-words">{b.notes}</Paragraph> : <Text type="secondary">None</Text>}
          </div>

          <div>
            <Title level={5}>Attachments</Title>
            {doc.attachments?.length ? (
              <>
                <ul className="m-0 list-disc pl-5">
                  {doc.attachments.map((a, i) => <li key={i} className="break-all">{a.filename} <Text type="secondary">({size(a.size)})</Text></li>)}
                </ul>
                <Text type="secondary" className="text-xs">The files themselves are attached to the studio notification email.</Text>
              </>
            ) : <Text type="secondary">None</Text>}
          </div>

          <div>
            <Title level={5}>Delivery</Title>
            <Space direction="vertical" className="w-full">
              <DeliveryRow
                label="Studio email (inquiries@)"
                state={doc.email.studio.status}
                detail={doc.email.studio.sentAt ? `sent ${when(doc.email.studio.sentAt)}` : doc.email.studio.lastError}
                action={
                  <Popconfirm title="Send the studio email again?" description="Use only if it did not arrive." onConfirm={() => act("studio", () => resendProposalEmail(doc._id, "studio"))}>
                    <Button size="small" loading={busy === "studio"}>Resend</Button>
                  </Popconfirm>
                }
              />
              <DeliveryRow
                label="Client confirmation"
                state={doc.email.confirm.status}
                detail={doc.email.confirm.sentAt ? `sent ${when(doc.email.confirm.sentAt)}` : doc.email.confirm.lastError}
                action={
                  <Popconfirm title="Send the client's confirmation again?" description="The client will receive another email." onConfirm={() => act("confirm", () => resendProposalEmail(doc._id, "confirmation"))}>
                    <Button size="small" loading={busy === "confirm"}>Resend</Button>
                  </Popconfirm>
                }
              />
              <DeliveryRow
                label="Google Sheet"
                state={sheet?.status}
                detail={
                  sheet?.status === "synced" ? `row ${sheet.rowNumber ?? "?"}${sheet.syncedAt ? `, ${when(sheet.syncedAt)}` : ""}`
                    : sheet?.status === "failed" ? `${sheet.lastError || "error"} — next try ${when(sheet.nextAttemptAt)}`
                      : sheet?.lastError || (sheet?.status === "disabled" ? "sync was off when this was saved" : "")
                }
                action={canRetrySheet ? (
                  <Button size="small" loading={busy === "sheet"} onClick={() => act("sheet", () => retryProposalSheet(doc._id))}>
                    {sheet?.status === "disabled" ? "Add to sheet" : "Retry"}
                  </Button>
                ) : null}
              />
            </Space>
          </div>

          <div>
            <Title level={5}>Admin notes</Title>
            {doc.notes?.length ? (
              <ul className="m-0 mb-3 list-none p-0">
                {doc.notes.map((n, i) => (
                  <li key={i} className="mb-2 rounded-lg bg-gray-50 p-2">
                    <div className="whitespace-pre-wrap break-words">{n.text}</div>
                    <Text type="secondary" className="text-xs">{when(n.at)}</Text>
                  </li>
                ))}
              </ul>
            ) : <Text type="secondary" className="mb-2 block">No notes yet.</Text>}
            <Input.TextArea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={2000}
              showCount
              autoSize={{ minRows: 2, maxRows: 6 }}
              placeholder="Add an internal note (not sent to the client)"
              aria-label="New admin note"
            />
            <Button
              className="!mt-2"
              type="primary"
              disabled={!note.trim()}
              loading={busy === "note"}
              onClick={async () => {
                if (await act("note", () => addProposalNote(doc._id, note.trim()))) setNote("");
              }}
            >
              Add note
            </Button>
          </div>

          {doc.statusHistory?.length ? (
            <div>
              <Title level={5}>Status history</Title>
              <ul className="m-0 pl-5">
                {doc.statusHistory.map((h, i) => (
                  <li key={i}>
                    {STATUS_LABELS[h.from as ProposalStatus] ?? h.from} → {STATUS_LABELS[h.to as ProposalStatus] ?? h.to}{" "}
                    <Text type="secondary">({when(h.at)})</Text>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Space>
      )}
    </Drawer>
  );
}

function DeliveryRow({ label, state, detail, action }: { label: string; state?: EmailDelivery | SheetDelivery; detail?: string; action: React.ReactNode }) {
  const d = DELIVERY[state ?? "pending"] ?? DELIVERY.pending;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 p-2">
      <div className="min-w-0">
        <div className="font-medium">{label}</div>
        <Tag color={d.color} className="!mt-1">{d.label}</Tag>
        {detail ? <Text type="secondary" className="text-xs break-words">{detail}</Text> : null}
      </div>
      {action}
    </div>
  );
}

export default function ProposalsRoute() {
  return (
    <Suspense fallback={<div className="flex justify-center p-10"><Spin /></div>}>
      <ProposalsPage />
    </Suspense>
  );
}
