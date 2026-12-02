"use client";
// This month vs last month (UTC calendar months), with all-time context. Money is shown per
// currency, never combined.
import Link from "next/link";
import { Card, Select, Tooltip } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined, MinusOutlined, TeamOutlined, ProjectOutlined, FileTextOutlined, DollarOutlined, RightOutlined } from "@ant-design/icons";
import { useState, type ReactNode } from "react";
import type { MonthlySummary } from "@/types/monthlyInsights";
import { CURRENCIES, currencySelectOptions, formatMoney } from "@/lib/currency";
import { MONTHS, MONTHS_SHORT, amountIn, change, changeText, currencyRows, monthHref, monthLabel } from "@/lib/monthlyInsights";

function ChangeBadge({ current, previous, previousLabel }: { current: number; previous: number; previousLabel: string }) {
  const c = change(current, previous);
  const tone = c.kind === "up" || c.kind === "new" ? "text-emerald-700 bg-emerald-50" : c.kind === "down" ? "text-red-600 bg-red-50" : "text-gray-500 bg-gray-100";
  const icon = c.kind === "up" || c.kind === "new" ? <ArrowUpOutlined /> : c.kind === "down" ? <ArrowDownOutlined /> : <MinusOutlined />;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
      {icon}
      {changeText(c, previousLabel)}
    </span>
  );
}

function Kpi({ icon, title, value, sub, current, previous, previousLabel, href }: { icon: ReactNode; title: string; value: ReactNode; sub?: ReactNode; current: number; previous: number; previousLabel: string; href: string }) {
  return (
    <Card className="h-full rounded-xl shadow-sm" styles={{ body: { padding: 16 } }}>
      <Link href={href} className="block text-inherit hover:text-inherit" aria-label={`${title}: open this month`}>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="text-[#114046]">{icon}</span>
          {title}
        </div>
        <div className="mt-2 text-3xl font-semibold text-gray-900">{value}</div>
        <div className="mt-2">
          <ChangeBadge current={current} previous={previous} previousLabel={previousLabel} />
        </div>
        {sub && <div className="mt-2 text-xs text-gray-500">{sub}</div>}
      </Link>
    </Card>
  );
}

export default function MonthlyKpiCards({ summary }: { summary: MonthlySummary }) {
  const { current: cur, previous: prev, now, allTime } = summary;
  const prevLabel = MONTHS[prev.month - 1];
  const href = monthHref(now.year, now.month);
  // Payments spotlight: one currency at a time (own selector, independent of the revenue chart).
  // Opens on the first currency with payments this month, else last month, else USD.
  const rows = currencyRows(cur, prev);
  const [picked, setPicked] = useState<string | null>(null);
  const firstWith = (m: typeof cur) => rows.find((r) => amountIn(m, r.currency, "received") !== 0)?.currency;
  const code = picked && rows.some((r) => r.currency === picked) ? picked : firstWith(cur) ?? firstWith(prev) ?? "USD";
  const received = amountIn(cur, code, "received");
  const others = rows.length - CURRENCIES.length;
  return (
    <section aria-label={`Key figures for ${monthLabel(now.year, now.month)}`}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-gray-800">{monthLabel(now.year, now.month)} so far</h2>
        <span className="text-xs text-gray-500">Compared with {monthLabel(prev.year, prev.month)} · calendar months in UTC</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<TeamOutlined />} title="New clients" value={cur.clients} current={cur.clients} previous={prev.clients} previousLabel={prevLabel} href={href} sub={`${allTime.clients} clients in total`} />
        <Kpi
          icon={<ProjectOutlined />}
          title="New projects"
          value={cur.projects.created}
          current={cur.projects.created}
          previous={prev.projects.created}
          previousLabel={prevLabel}
          href={href}
          sub={cur.projects.createdThenDeleted ? `${cur.projects.createdThenDeleted} more created this month ${cur.projects.createdThenDeleted === 1 ? "was" : "were"} deleted since` : undefined}
        />
        <Kpi
          icon={<FileTextOutlined />}
          title="Invoices issued"
          value={cur.invoices.issued}
          current={cur.invoices.issued}
          previous={prev.invoices.issued}
          previousLabel={prevLabel}
          href={href}
          sub={`${cur.invoices.paid} paid · ${cur.invoices.unpaid} unpaid (by issue date)`}
        />
        <Card className="h-full rounded-xl shadow-sm" styles={{ body: { padding: 16 } }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 whitespace-nowrap text-sm text-gray-500">
              <span className="text-[#114046]"><DollarOutlined /></span>
              Payments received
            </div>
            <Select
              size="small"
              aria-label="Payments received: currency"
              value={code}
              onChange={(v: string) => setPicked(v)}
              options={currencySelectOptions(rows.map((r) => r.currency))}
              labelRender={({ value }) => String(value)}
              popupMatchSelectWidth={false}
              style={{ width: 76 }}
            />
          </div>
          <div className="mt-2 break-words text-3xl font-semibold leading-tight text-gray-900" aria-live="polite">{formatMoney(received, code)}</div>
          <div className="mt-2">
            <ChangeBadge current={received} previous={amountIn(prev, code, "received")} previousLabel={prevLabel} />
          </div>
          <div className="mt-2 text-xs text-gray-500">
            By payment date{cur.payments.onDeleted ? ` · incl. ${cur.payments.onDeleted} on since-deleted projects` : ""}
          </div>
          {allTime.paidDateNotRecorded.length > 0 && (
            <Tooltip title="These invoices were marked paid before payment dates were recorded, so they are not placed in any month.">
              <div className="mt-1 text-xs text-amber-700">
                Paid, date not recorded: {allTime.paidDateNotRecorded.map((r) => formatMoney(r.amount, r.currency)).join(", ")}
              </div>
            </Tooltip>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-gray-100 pt-2 text-xs">
            <span className="whitespace-nowrap text-gray-500">
              {CURRENCIES.length} currencies supported{others > 0 ? ` · ${others} other ${others === 1 ? "code" : "codes"}` : ""}
            </span>
            <Link href={href} aria-label={`Open the ${monthLabel(now.year, now.month)} report`} className="whitespace-nowrap font-medium text-[#114046] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#114046]">
              {MONTHS_SHORT[now.month - 1]} report <RightOutlined className="text-[10px]" />
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
