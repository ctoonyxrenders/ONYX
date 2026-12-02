"use client";
// Monthly Insights on the admin dashboard: this month's key figures, then a chosen year's monthly
// activity and revenue (per currency). Data: GET /admin-only/analytics/summary and /monthly.
import { useEffect, useState } from "react";
import { Alert, Card, Empty, Select, Skeleton } from "antd";
import { getMonthlyOverviewApi, getMonthlySummaryApi } from "@/app/api/backend/admin";
import type { MonthlyOverview, MonthlySummary } from "@/types/monthlyInsights";
import { currencySelectOptions, formatMoney } from "@/lib/currency";
import { activityRows, plottedMonths, revenueRows, utcNow, yearCurrencies } from "@/lib/monthlyInsights";
import MonthlyKpiCards from "./MonthlyKpiCards";
import MonthlyLineChart, { type Series } from "./MonthlyLineChart";

const count = (n: number) => n.toLocaleString("en-US");

export default function MonthlyInsights() {
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [overview, setOverview] = useState<MonthlyOverview | null>(null);
  const [year, setYear] = useState(utcNow().year);
  const [currency, setCurrency] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMonthlySummaryApi().then((r) => (r.success && r.data ? setSummary(r.data) : setError(r.message || "Could not load the monthly summary.")));
  }, []);
  useEffect(() => {
    let live = true;
    setLoading(true);
    getMonthlyOverviewApi(year).then((r) => {
      if (!live) return;
      if (r.success && r.data) {
        setOverview(r.data);
        setError(null);
      } else setError(r.message || "Could not load the monthly insights.");
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [year]);

  const months = overview ? plottedMonths(overview) : [];
  const currencies = overview ? yearCurrencies(overview) : [];
  const selected = currency && currencies.includes(currency) ? currency : currencies[0] ?? null;
  const fmt = (code: string) => (n: number) => formatMoney(n, code);
  const totals = overview?.totals;
  const activity: Series[] = [
    { key: "clients", label: "New clients", color: "var(--chart-1)", format: count, total: totals ? `${totals.clients} in ${year}` : undefined },
    { key: "projects", label: "New projects", color: "var(--chart-2)", format: count, total: totals ? `${totals.projectsCreated} in ${year}` : undefined },
    { key: "invoices", label: "Invoices issued", color: "var(--chart-3)", format: count, total: totals ? `${totals.invoicesIssued} in ${year}` : undefined },
  ];
  const yearTotal = (code: string) => totals?.currencies.find((c) => c.currency === code);
  const selectedTotal = selected ? yearTotal(selected) : undefined;
  const selectedEmpty = !selectedTotal || (!selectedTotal.issuedCount && !selectedTotal.receivedCount);

  return (
    <section className="mb-8 space-y-6" aria-label="Monthly insights">
      {error && <Alert type="error" showIcon message="Monthly insights unavailable" description={error} />}
      {summary ? <MonthlyKpiCards summary={summary} /> : !error && <Skeleton active paragraph={{ rows: 3 }} />}

      <Card className="rounded-xl shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-800">Monthly trends</h2>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Year
            <Select
              aria-label="Year"
              value={year}
              onChange={setYear}
              options={(overview?.availableYears ?? [year]).map((y) => ({ value: y, label: String(y) }))}
              style={{ width: 110 }}
            />
          </label>
        </div>
        {loading ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : !overview ? (
          // a failed load is not "no data": say so (the reason is in the alert above)
          <Empty description="Monthly trends could not be loaded right now." />
        ) : months.length === 0 ? (
          <Empty description={`No months of ${year} have started yet.`} />
        ) : (
          <div className="space-y-10">
            <MonthlyLineChart title={`New clients, projects and invoices — ${year}`} year={year} rows={activityRows(months)} series={activity} />
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-gray-500">Revenue is shown one currency at a time — currencies are never added together.</span>
                {/* All 9 currencies (USD first, the default), then any other code in the data */}
                <label className="flex w-full items-center gap-2 text-sm text-gray-600 sm:w-auto">
                  Currency
                  <Select
                    className="min-w-0 flex-1 sm:flex-none"
                    aria-label="Currency"
                    value={selected ?? undefined}
                    onChange={(v: string) => setCurrency(v)}
                    options={currencySelectOptions(currencies)}
                    popupMatchSelectWidth={false}
                    style={{ width: 210, maxWidth: "100%" }}
                  />
                </label>
              </div>
              {selected && selectedEmpty && (
                <p className="mb-2 text-sm text-gray-500" role="status">
                  No invoices or payments in {selected} in {year} — every month is {formatMoney(0, selected)}.
                </p>
              )}
              {selected ? (
                <MonthlyLineChart
                  title={`Revenue in ${selected} — ${year}`}
                  year={year}
                  rows={revenueRows(months, selected)}
                  series={[
                    { key: "received", label: "Payments received (by payment date)", shortLabel: "Received", color: "var(--chart-1)", format: fmt(selected), total: formatMoney(selectedTotal?.received ?? 0, selected) },
                    { key: "issued", label: "Invoiced (by issue date)", shortLabel: "Invoiced", color: "var(--chart-3)", format: fmt(selected), total: formatMoney(selectedTotal?.issued ?? 0, selected) },
                  ]}
                />
              ) : (
                <Empty description={`No invoices or payments in ${year}.`} />
              )}
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
