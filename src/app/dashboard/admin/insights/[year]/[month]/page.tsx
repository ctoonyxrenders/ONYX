"use client";
// One month of the admin Monthly Insights: key figures vs the previous month, money per currency,
// and the clients, projects, invoices and payments behind them. Calendar months are UTC.
// Data: GET /admin-only/analytics/month/:year/:month (admin only).
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Alert, Breadcrumb, Button, Card, Grid, Skeleton, Table, Tag } from "antd";
import { ArrowLeftOutlined, LeftOutlined, RightOutlined } from "@ant-design/icons";
import { getMonthDetailApi } from "@/app/api/backend/admin";
import type { MonthDetail } from "@/types/monthlyInsights";
import { formatMoney } from "@/lib/currency";
import { formatDay } from "@/lib/calendarDate";
import { MONTHS, change, changeText, currencyRows, isAfter, monthHref, monthLabel, parseMonthParam, parseYearParam, utcNow } from "@/lib/monthlyInsights";

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—");

function Compare({ label, current, previous, previousLabel }: { label: string; current: number; previous: number; previousLabel: string }) {
  const c = change(current, previous);
  const tone = c.kind === "up" || c.kind === "new" ? "text-emerald-700" : c.kind === "down" ? "text-red-600" : "text-gray-500";
  return (
    <Card className="h-full rounded-xl shadow-sm" styles={{ body: { padding: 16 } }}>
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-1 text-3xl font-semibold text-gray-900">{current}</div>
      <div className={`mt-1 text-xs font-medium ${tone}`}>{changeText(c, previousLabel)} ({previous})</div>
    </Card>
  );
}

export default function MonthInsightsPage() {
  const params = useParams<{ year: string; month: string }>();
  const year = parseYearParam(params?.year);
  const month = parseMonthParam(params?.month);
  const screens = Grid.useBreakpoint();
  const compact = screens.md === false;
  const stackMoney = screens.lg === false; // six money columns need a wide screen
  const [data, setData] = useState<MonthDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (year === null || month === null) return;
    let live = true;
    setData(null);
    setError(null);
    getMonthDetailApi(year, month).then((r) => {
      if (!live) return;
      if (r.success && r.data) setData(r.data);
      else setError(r.message || "Could not load this month.");
    });
    return () => {
      live = false;
    };
  }, [year, month]);

  if (year === null || month === null) {
    return (
      <div className="p-6">
        <Alert type="warning" showIcon message="This is not a valid month" description="Use a year (2000–2100) and a month from 1 to 12." />
        <Link href="/dashboard/admin/" className="mt-4 inline-block text-[#114046]">← Back to Insights</Link>
      </div>
    );
  }

  const prev = data?.previousMonth;
  const next = data?.nextMonth;
  const nextIsFuture = next ? isAfter(next, utcNow()) : true;
  const prevLabel = prev ? MONTHS[prev.month - 1] : "";
  const s = data?.stats, p = data?.previous;

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <Breadcrumb items={[{ title: <Link href="/dashboard/admin/">Insights</Link> }, { title: monthLabel(year, month) }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* h2: the dashboard shell already has the page's h1 */}
        <h2 className="text-2xl font-semibold text-gray-900">{monthLabel(year, month)}</h2>
        <nav aria-label="Months" className="flex items-center gap-2">
          {prev ? (
            <Link href={monthHref(prev.year, prev.month)} aria-label={`Previous month: ${monthLabel(prev.year, prev.month)}`}>
              <Button icon={<LeftOutlined />}>{compact ? "" : monthLabel(prev.year, prev.month)}</Button>
            </Link>
          ) : null}
          {next && !nextIsFuture ? (
            <Link href={monthHref(next.year, next.month)} aria-label={`Next month: ${monthLabel(next.year, next.month)}`}>
              <Button icon={<RightOutlined />} iconPosition="end">{compact ? "" : monthLabel(next.year, next.month)}</Button>
            </Link>
          ) : (
            <Button icon={<RightOutlined />} iconPosition="end" disabled aria-label="Next month (not started yet)">{compact ? "" : "Next month"}</Button>
          )}
        </nav>
      </div>
      <p className="-mt-3 text-xs text-gray-500">Calendar month in UTC · compared with {prev ? monthLabel(prev.year, prev.month) : "the previous month"}</p>

      {error && <Alert type="error" showIcon message="Month unavailable" description={error} />}
      {!data && !error && <Skeleton active paragraph={{ rows: 8 }} />}

      {data && s && p && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Compare label="New clients" current={s.clients} previous={p.clients} previousLabel={prevLabel} />
            <Compare label="New projects" current={s.projects.created} previous={p.projects.created} previousLabel={prevLabel} />
            <Compare label="Invoices issued" current={s.invoices.issued} previous={p.invoices.issued} previousLabel={prevLabel} />
            <Compare label="Payments received" current={s.payments.count} previous={p.payments.count} previousLabel={prevLabel} />
          </div>

          <Card className="rounded-xl shadow-sm" title="Money by currency (never combined)">
            {s.currencies.length === 0 && <p className="mb-3 text-sm text-gray-500">No invoices issued or payments received this month — every currency is at zero.</p>}
            {stackMoney ? (
              // Phones and tablets: one block per currency (six columns don't fit without sideways scrolling)
              <ul className="m-0 list-none divide-y divide-gray-100 p-0 text-sm" aria-label="Money by currency">
                {currencyRows(s, p).map((r) => {
                  const before = p.currencies.find((c) => c.currency === r.currency)?.received ?? 0;
                  const active = r.issuedCount > 0 || r.receivedCount > 0 || before !== 0;
                  return (
                    <li key={r.currency} className={`py-2${active ? "" : " text-gray-500"}`}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold">{r.currency}</span>
                        <span className="whitespace-nowrap">Received {formatMoney(r.received, r.currency)}</span>
                      </div>
                      <div className="flex flex-wrap justify-end gap-x-3 text-xs">
                        <span className="whitespace-nowrap">Invoiced {formatMoney(r.issued, r.currency)}</span>
                        <span className="whitespace-nowrap">Paid now {formatMoney(r.issuedPaid, r.currency)}</span>
                        <span className="whitespace-nowrap">Unpaid now {formatMoney(r.issuedUnpaid, r.currency)}</span>
                      </div>
                      <div className="text-right text-xs text-gray-500">{changeText(change(r.received, before), prevLabel)}</div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Table
                rowKey="currency"
                size={compact ? "small" : "middle"}
                pagination={false}
                dataSource={currencyRows(s, p)}
                columns={[
                  { title: "Currency", dataIndex: "currency" },
                  { title: "Invoiced (issue date)", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.issued, r.currency)}</span> },
                  { title: "… paid now", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.issuedPaid, r.currency)}</span> },
                  { title: "… unpaid now", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.issuedUnpaid, r.currency)}</span> },
                  { title: "Payments received (payment date)", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.received, r.currency)}</span> },
                  {
                    title: `vs ${prevLabel}`,
                    render: (_, r) => {
                      const before = p.currencies.find((c) => c.currency === r.currency)?.received ?? 0;
                      return changeText(change(r.received, before), prevLabel);
                    },
                  },
                ]}
              />
            )}
            {(s.payments.onDeleted > 0 || s.invoices.excluded > 0 || s.projects.createdThenDeleted > 0) && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-gray-500">
                {s.payments.onDeleted > 0 && <li>{s.payments.onDeleted} payment(s) were received on invoices or projects deleted since — still counted as money received.</li>}
                {s.invoices.excluded > 0 && <li>{s.invoices.excluded} invoice(s) issued this month were deleted since (or their project was) and are not counted as issued.</li>}
                {s.projects.createdThenDeleted > 0 && <li>{s.projects.createdThenDeleted} project(s) created this month were deleted since and are not counted.</li>}
              </ul>
            )}
          </Card>

          <Card className="rounded-xl shadow-sm" title={`Payments received (${data.lists.payments.total})`}>
            <Table
              rowKey="_id"
              size={compact ? "small" : "middle"}
              pagination={false}
              scroll={{ x: "max-content" }}
              locale={{ emptyText: "No payments received this month." }}
              dataSource={data.lists.payments.rows}
              columns={[
                { title: "Invoice", render: (_, r) => r.invoiceNumber || "—" },
                { title: "Amount", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.amount, r.currency)} <span className="text-xs text-gray-500">{r.currency}</span></span> },
                { title: "Paid on", render: (_, r) => when(r.paidAt) },
                { title: "How", render: (_, r) => (r.paidVia === "stripe" ? "Online (Stripe)" : r.paidVia === "admin" ? "Marked paid" : "—") },
                { title: "Project", render: (_, r) => <span>{r.project?.title || "—"} {(r.project?.isDeleted || r.invoiceDeleted) && <Tag className="ml-1">deleted since</Tag>}</span> },
                { title: "Client", render: (_, r) => r.project?.client?.name || "—" },
              ]}
            />
          </Card>

          <Card className="rounded-xl shadow-sm" title={`Invoices issued (${data.lists.invoices.total})`}>
            <Table
              rowKey="_id"
              size={compact ? "small" : "middle"}
              pagination={false}
              scroll={{ x: "max-content" }}
              locale={{ emptyText: "No invoices issued this month." }}
              dataSource={data.lists.invoices.rows}
              columns={[
                { title: "Invoice", render: (_, r) => r.invoiceNumber || "—" },
                { title: "Amount", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.amount, r.currency)} <span className="text-xs text-gray-500">{r.currency}</span></span> },
                { title: "Status", render: (_, r) => (r.status === "paid" ? <Tag color="green">Paid</Tag> : <Tag color="orange">Unpaid</Tag>) },
                { title: "Issued", render: (_, r) => formatDay(r.issueDate) },
                { title: "Due", render: (_, r) => formatDay(r.dueDate) },
                { title: "Project", render: (_, r) => r.project?.title || "—" },
                { title: "Client", render: (_, r) => r.project?.client?.name || "—" },
              ]}
            />
          </Card>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card className="rounded-xl shadow-sm" title={`New projects (${data.lists.projects.total})`}>
              <Table
                rowKey="_id"
                size="small"
                pagination={data.lists.projects.rows.length > 10 ? { pageSize: 10, size: "small" } : false}
                scroll={{ x: "max-content" }}
                locale={{ emptyText: "No new projects this month." }}
                dataSource={data.lists.projects.rows}
                columns={[
                  { title: "Project", render: (_, r) => <span>{r.title} {r.isDeleted && <Tag className="ml-1">deleted since</Tag>}</span> },
                  { title: "Client", render: (_, r) => r.client?.name || "—" },
                  { title: "Budget", render: (_, r) => <span className="whitespace-nowrap">{formatMoney(r.budget, r.currency)}</span> },
                  { title: "Created", render: (_, r) => when(r.createdAt) },
                ]}
              />
            </Card>
            <Card className="rounded-xl shadow-sm" title={`New clients (${data.lists.clients.total})`}>
              <Table
                rowKey="_id"
                size="small"
                pagination={data.lists.clients.rows.length > 10 ? { pageSize: 10, size: "small" } : false}
                scroll={{ x: "max-content" }}
                locale={{ emptyText: "No new clients this month." }}
                dataSource={data.lists.clients.rows}
                columns={[
                  { title: "Client", dataIndex: "name" },
                  { title: "Company", render: (_, r) => r.companyName || "—" },
                  { title: "Email", dataIndex: "email" },
                  { title: "Joined", render: (_, r) => when(r.createdAt) },
                ]}
              />
            </Card>
          </div>
          {Object.values(data.lists).some((l) => l.truncated) && <p className="text-xs text-gray-500">Long lists show the first 500 rows.</p>}
          <Link href="/dashboard/admin/" className="inline-flex items-center gap-1 text-[#114046]"><ArrowLeftOutlined /> Back to Insights</Link>
        </>
      )}
    </div>
  );
}
