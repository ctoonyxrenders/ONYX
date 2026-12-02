"use client";
// A Bklit line chart of monthly series (see planning/bklit-line-chart-integration.md): brand theme
// via <OnyxChartTheme>, a legend that highlights a series, month tooltips, a click on the chart opens
// the hovered month, and a row of month links (keyboard / screen-reader access to the same pages).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Grid as AntGrid } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined, MinusOutlined } from "@ant-design/icons";
import { curveMonotoneX } from "@visx/curve";
import { LineChart, Line } from "@/components/charts/line-chart";
import { Grid } from "@/components/charts/grid";
import { XAxis } from "@/components/charts/x-axis";
import { ChartTooltip, TooltipContent } from "@/components/charts/tooltip";
import { ChartLegendHoverProvider } from "@/components/charts/chart-legend-hover";
import { OnyxChartTheme } from "@/components/charts/onyx-chart-theme";
import { MONTHS_SHORT, change, isAfter, monthHref, monthLabel, utcNow } from "@/lib/monthlyInsights";

export interface Series {
  key: string;
  label: string;
  shortLabel?: string; // tooltip label on phones, where the full label would make it wider than the chart
  color: string; // a chart theme variable, e.g. "var(--chart-1)"
  format: (value: number) => string;
  total?: string; // shown in the legend (e.g. the year's total)
}
type Row = { date: Date; month: number } & Record<string, unknown>;

// Reports the hovered data row. Rendered inside the tooltip (which LineChart always renders while a
// month is hovered): set while shown, cleared when it hides.
function ReportHovered({ index, onChange }: { index: number; onChange: (index: number | null) => void }) {
  useEffect(() => {
    onChange(index);
    return () => onChange(null);
  }, [index, onChange]);
  return null;
}

function Trend({ current, previous }: { current: number; previous: number }) {
  const c = change(current, previous);
  if (c.kind === "up" || c.kind === "new") return <ArrowUpOutlined className="text-emerald-600" aria-label="up" />;
  if (c.kind === "down") return <ArrowDownOutlined className="text-red-500" aria-label="down" />;
  return <MinusOutlined className="text-gray-400" aria-label="no change" />;
}

export default function MonthlyLineChart({ year, rows, series, title, footer }: { year: number; rows: Row[]; series: Series[]; title: string; footer?: ReactNode }) {
  const router = useRouter();
  const screens = AntGrid.useBreakpoint();
  const phone = screens.sm === false;
  const [legendHover, setLegendHover] = useState<number | null>(null);
  const hovered = useRef<number | null>(null);
  const onHover = useCallback((i: number | null) => { hovered.current = i; }, []);
  const now = utcNow();
  const last = rows.at(-1), beforeLast = rows.at(-2);
  const labels = rows.map((r) => MONTHS_SHORT[r.month - 1]);
  // Bklit's LineChart does not fully refresh when `data` changes in place (switching currency kept
  // the previous currency's values in the lines and tooltip), so it is remounted whenever the
  // plotted values change.
  const dataKey = `${year}:${series.map((s) => s.key).join(",")}:${rows.map((r) => series.map((s) => Number(r[s.key]) || 0).join(",")).join("|")}`;

  const openHovered = () => {
    const row = hovered.current === null ? undefined : rows[hovered.current];
    if (row) router.push(monthHref(year, row.month));
  };

  return (
    <OnyxChartTheme className="w-full">
      <h3 className="mb-3 text-base font-semibold text-gray-800">{title}</h3>
      {/* Legend: hover/focus highlights a series; arrow = last month vs the month before */}
      {/* Phones: one row per series (label left, total + trend right); wider screens: inline */}
      <ul className="mb-2 flex flex-col gap-y-1.5 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-2" aria-label={`${title}: series`}>
        {series.map((s, i) => (
          <li key={s.key} className="w-full sm:w-auto">
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-1 text-left text-sm text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#114046] sm:w-auto"
              onMouseEnter={() => setLegendHover(i)}
              onMouseLeave={() => setLegendHover(null)}
              onFocus={() => setLegendHover(i)}
              onBlur={() => setLegendHover(null)}
            >
              <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
              <span className="min-w-0 flex-1 sm:flex-none">{s.label}</span>
              <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                {s.total && <span className="text-gray-500">· {s.total}</span>}
                {last && beforeLast && <Trend current={Number(last[s.key]) || 0} previous={Number(beforeLast[s.key]) || 0} />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <ChartLegendHoverProvider hoveredIndex={legendHover} onHoverChange={setLegendHover}>
        {/* Pointer shortcut only; the month links below are the keyboard / screen-reader path. */}
        <div className="cursor-pointer" onClick={openHovered} title="Click a point to open that month">
          <LineChart key={dataKey} data={rows} aspectRatio={phone ? "4 / 3" : "3 / 1"}>
            <Grid horizontal />
            {series.map((s) => (
              // Monotone: the curve never overshoots below zero or above a month's real value.
              <Line key={s.key} dataKey={s.key} stroke={s.color} curve={curveMonotoneX} />
            ))}
            <XAxis labels={labels} numTicks={{ base: 4, sm: 6, md: 12 }} />
            <ChartTooltip
              dateLabels={labels}
              content={({ point, index }) => (
                <>
                  <TooltipContent
                    title={monthLabel(year, Number(point.month))}
                    rows={series.map((s) => ({ color: s.color, label: phone ? (s.shortLabel ?? s.label) : s.label, value: s.format(Number(point[s.key]) || 0) }))}
                  />
                  <ReportHovered index={index} onChange={onHover} />
                </>
              )}
            />
          </LineChart>
        </div>
      </ChartLegendHoverProvider>
      {/* Month links: the same pages, reachable by keyboard and screen readers */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-xs font-medium text-gray-500">Open a month:</span>
        <nav aria-label={`Open a month of ${year}`} className="flex flex-wrap gap-1.5">
          {MONTHS_SHORT.map((m, i) => {
            const future = isAfter({ year, month: i + 1 }, now);
            return future ? (
              <span key={m} className="rounded-full border border-gray-100 px-2.5 py-0.5 text-xs text-gray-300" aria-disabled title="Not yet">
                {m}
              </span>
            ) : (
              <Link key={m} href={monthHref(year, i + 1)} className="rounded-full border border-[#114046]/20 px-2.5 py-0.5 text-xs text-[#114046] hover:bg-[#114046]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#114046]" aria-label={`Open ${monthLabel(year, i + 1)}`}>
                {m}
              </Link>
            );
          })}
        </nav>
      </div>
      {phone ? null : <p className="mt-2 text-xs text-gray-400">Tip: click a point on the chart to open that month.</p>}
      {footer}
    </OnyxChartTheme>
  );
}
