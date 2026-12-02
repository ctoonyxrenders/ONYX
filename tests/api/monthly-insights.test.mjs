// Monthly Insights (website): month parameters, month-over-month change (no division by zero),
// which months are plotted (no fake decline for months that haven't happened), per-currency
// revenue rows (never mixed), and the page/components wiring (Bklit charts inside OnyxChartTheme,
// distinct series colours, month links, admin-only route).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { activityRows, change, changeText, isAfter, monthHref, monthLabel, parseMonthParam, parseYearParam, plottedMonths, revenueRows, shiftMonth, yearCurrencies, currencyRows } from "@/lib/monthlyInsights";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const src = (p) => fs.readFileSync(path.join(ROOT, "src", p), "utf8");
const month = (y, m, over = {}) => ({ year: y, month: m, start: "", end: "", clients: 0, projects: { created: 0, createdThenDeleted: 0 }, invoices: { issued: 0, paid: 0, unpaid: 0, excluded: 0 }, payments: { count: 0, onDeleted: 0 }, currencies: [], ...over });
const overview = (year, months) => ({ year, timezone: "UTC", months, totals: { currencies: [{ currency: "USD" }, { currency: "GBP" }] }, availableYears: [year] });

test("URL parameters: strict year and month", () => {
  assert.equal(parseYearParam("2026"), 2026);
  for (const bad of ["26", "1999", "2101", "2026x", "", undefined, ["2026"]]) assert.equal(parseYearParam(bad), null, String(bad));
  assert.equal(parseMonthParam("10"), 10);
  assert.equal(parseMonthParam("03"), 3);
  for (const bad of ["0", "13", "1.5", "jan", "001", undefined]) assert.equal(parseMonthParam(bad), null, String(bad));
  assert.equal(monthHref(2026, 10), "/dashboard/admin/insights/2026/10");
  assert.equal(monthLabel(2026, 1), "January 2026");
});

test("months across year boundaries", () => {
  assert.deepEqual(shiftMonth(2026, 1, -1), { year: 2025, month: 12 });
  assert.deepEqual(shiftMonth(2025, 12, 1), { year: 2026, month: 1 });
  assert.equal(isAfter({ year: 2026, month: 11 }, { year: 2026, month: 10 }), true);
  assert.equal(isAfter({ year: 2025, month: 12 }, { year: 2026, month: 1 }), false);
});

test("month-over-month change never divides by zero and says what happened", () => {
  assert.deepEqual(change(0, 0), { kind: "none", pct: null });
  assert.deepEqual(change(3, 0), { kind: "new", pct: null });
  assert.deepEqual(change(5, 5), { kind: "same", pct: 0 });
  assert.deepEqual(change(15, 10), { kind: "up", pct: 50 });
  assert.deepEqual(change(5, 10), { kind: "down", pct: -50 });
  assert.equal(changeText(change(15, 10), "September"), "+50% vs September");
  assert.equal(changeText(change(5, 10), "September"), "-50% vs September");
  assert.equal(changeText(change(3, 0), "September"), "New — none in September");
  assert.equal(changeText(change(0, 0), "September"), "No activity (also none in September)");
});

test("plotted months: past year in full; this year up to now (at least 2 points); future year none", () => {
  const months = (y) => Array.from({ length: 12 }, (_, i) => month(y, i + 1));
  assert.equal(plottedMonths(overview(2025, months(2025)), { year: 2026, month: 10 }).length, 12);
  assert.deepEqual(plottedMonths(overview(2026, months(2026)), { year: 2026, month: 10 }).map((m) => m.month), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(plottedMonths(overview(2026, months(2026)), { year: 2026, month: 1 }).length, 2, "January still draws a line");
  assert.equal(plottedMonths(overview(2027, months(2027)), { year: 2026, month: 10 }).length, 0);
});

test("chart rows: activity counts; revenue for ONE currency at a time", () => {
  const oct = month(2026, 10, { clients: 3, projects: { created: 18, createdThenDeleted: 1 }, invoices: { issued: 4, paid: 0, unpaid: 4, excluded: 3 }, currencies: [
    { currency: "GBP", issued: 1300.75, issuedPaid: 0, issuedUnpaid: 1300.75, received: 100, receivedOnDeleted: 100, issuedCount: 1, receivedCount: 1 },
    { currency: "USD", issued: 150.5, issuedPaid: 0, issuedUnpaid: 150.5, received: 0, receivedOnDeleted: 0, issuedCount: 1, receivedCount: 0 },
  ] });
  const sep = month(2026, 9);
  const a = activityRows([sep, oct]);
  assert.deepEqual(a.map((r) => [r.month, r.clients, r.projects, r.invoices]), [[9, 0, 0, 0], [10, 3, 18, 4]]);
  assert.equal(a[1].date.getMonth(), 9, "October");
  assert.deepEqual(revenueRows([sep, oct], "GBP").map((r) => [r.received, r.issued]), [[0, 0], [100, 1300.75]]);
  assert.deepEqual(revenueRows([sep, oct], "USD").map((r) => [r.received, r.issued]), [[0, 0], [0, 150.5]]);
  // all 9 Project Brief currencies, in the form's order, even without transactions
  assert.deepEqual(yearCurrencies(overview(2026, [])), ["USD", "GBP", "EUR", "CAD", "AUD", "CHF", "AED", "SAR", "SGD"]);
  assert.deepEqual(revenueRows([sep, oct], "EUR").map((r) => [r.received, r.issued]), [[0, 0], [0, 0]], "unused currency: zeros");
});

test("all 9 currencies: revenue selector and Payments summary (zeros included, other codes kept, never combined)", () => {
  const withOther = { ...overview(2026, []), totals: { currencies: [{ currency: "GBP" }, { currency: "UNSPECIFIED" }] } };
  assert.deepEqual(yearCurrencies(withOther), ["USD", "GBP", "EUR", "CAD", "AUD", "CHF", "AED", "SAR", "SGD", "UNSPECIFIED"]);
  const m = src("components/dashboard/admin/insights/MonthlyInsights.tsx");
  assert.ok(!/Segmented/.test(m), "no currency tabs in the revenue section");
  assert.match(m, /<Select\s+className="[^"]*"\s+aria-label="Currency"[\s\S]*?options=\{currencySelectOptions\(currencies\)\}/, "one dropdown on every screen");
  assert.match(m, /currencies\[0\] \?\? null/, "default: the first, USD");
  assert.match(m, /No invoices or payments in \{selected\} in \{year\}/, "empty-state note for an unused currency");
  assert.match(m, /formatMoney\(selectedTotal\?\.received \?\? 0, selected\)/, "zero totals shown");
  const p = src("app/dashboard/admin/page.tsx");
  assert.match(p, /withAllCurrencies\(data\.paymentsByCurrency\.map\(\(p\) => p\.currency\)\)/);
  assert.match(p, /\{ currency: code, count: 0, total: 0, paid: 0, unpaid: 0, paidOnDeleted: 0 \}/);
  assert.match(p, /paymentRows\.map\(/);
  assert.match(p, /<ul className="[^"]*sm:hidden" aria-label="Payments by currency">/, "phones: stacked list (no clipped columns)");
  assert.match(p, /<table className="hidden w-full text-left text-sm sm:table">/);
});

test("charts: Bklit LineChart inside OnyxChartTheme, distinct colours, month tooltips, click + month links", () => {
  const c = src("components/dashboard/admin/insights/MonthlyLineChart.tsx");
  assert.match(c, /<OnyxChartTheme className="w-full">/);
  assert.match(c, /import \{ LineChart, Line \} from "@\/components\/charts\/line-chart";/);
  assert.match(c, /<Line key=\{s\.key\} dataKey=\{s\.key\} stroke=\{s\.color\} curve=\{curveMonotoneX\} \/>/, "every series has its own colour");
  assert.match(c, /import \{ curveMonotoneX \} from "@visx\/curve";/, "monotone: counts and money never drawn below zero (Bklit's default curveNatural overshoots)");
  assert.match(c, /title=\{monthLabel\(year, Number\(point\.month\)\)\}/);
  assert.match(c, /router\.push\(monthHref\(year, row\.month\)\)/);
  assert.match(c, /aria-label=\{`Open \$\{monthLabel\(year, i \+ 1\)\}`\}/);
  assert.match(c, /<ChartLegendHoverProvider/);
  // live finding: switching currency kept the previous currency's values — the chart remounts on any data change
  assert.match(c, /<LineChart key=\{dataKey\} data=\{rows\}/);
  assert.match(c, /const dataKey = `\$\{year\}:/);
  const s = src("components/dashboard/admin/insights/MonthlyInsights.tsx");
  for (const v of ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]) assert.ok(s.includes(`color: "${v}"`), v);
  assert.match(s, /revenueRows\(months, selected\)/, "one currency at a time");
  assert.match(s, /currencies are never added together/);
  assert.match(s, /!overview \? \(/, "a failed load is not shown as an empty year");
  assert.match(s, /Monthly trends could not be loaded right now\./);
  assert.match(src("app/dashboard/admin/page.tsx"), /<MonthlyInsights \/>/);
});

test("currency dropdown options: the 9 with names, other codes as themselves; heading has no emoji", async () => {
  const { currencySelectOptions, withAllCurrencies } = await import("@/lib/currency");
  const o = currencySelectOptions(withAllCurrencies(["XYZ"]));
  assert.equal(o.length, 10);
  assert.deepEqual(o[0], { value: "USD", label: "USD — US dollar" });
  assert.deepEqual(o[9], { value: "XYZ", label: "XYZ" });
  const page = src("app/dashboard/admin/page.tsx");
  assert.match(page, /<Title level=\{3\} className="mb-6 text-center">\s*Dashboard Overview\s*<\/Title>/);
});

test("final UI fixes: tooltip clamped inside the chart, phone legend rows, compact KPI footer link", () => {
  assert.match(src("components/charts/tooltip/tooltip-box.tsx"), /left: Math\.max\(0, Math\.min\(flipped \? x - offset - width : x \+ offset, containerWidth - width\)\)/);
  const c = src("components/dashboard/admin/insights/MonthlyLineChart.tsx");
  assert.match(c, /flex flex-col gap-y-1\.5 sm:flex-row sm:flex-wrap/);
  assert.match(c, /<span className="flex shrink-0 items-center gap-2 whitespace-nowrap">/, "total + trend kept together");
  assert.match(c, /label: phone \? \(s\.shortLabel \?\? s\.label\) : s\.label/, "short tooltip labels on phones");
  assert.match(src("components/dashboard/admin/insights/MonthlyInsights.tsx"), /shortLabel: "Received"[\s\S]*shortLabel: "Invoiced"/);
  const k = src("components/dashboard/admin/insights/MonthlyKpiCards.tsx");
  assert.match(k, /aria-label=\{`Open the \$\{monthLabel\(now\.year, now\.month\)\} report`\}/);
  assert.match(k, /\{MONTHS_SHORT\[now\.month - 1\]\} report/);
});

test("all 9 currencies: KPI 'Payments received' and the month report (zeros, comparison month and other codes kept, never combined)", () => {
  const gbp = { currency: "GBP", issued: 1300.75, issuedPaid: 0, issuedUnpaid: 1300.75, received: 100, receivedOnDeleted: 100, issuedCount: 1, receivedCount: 1 };
  const oct = month(2026, 10, { currencies: [gbp] });
  const sep = month(2026, 9, { currencies: [{ ...gbp, currency: "XYZ", received: 5 }] });
  const rows = currencyRows(oct, sep);
  assert.deepEqual(rows.map((r) => r.currency), ["USD", "GBP", "EUR", "CAD", "AUD", "CHF", "AED", "SAR", "SGD", "XYZ"]);
  assert.deepEqual(rows[1], gbp, "real figures untouched (incl. the payment on a deleted project)");
  assert.deepEqual([rows[0].received, rows[0].issued, rows[9].received], [0, 0, 0], "zeros for this month; legacy code from the comparison month kept");
  assert.equal(currencyRows(oct).length, 9);
  const k = src("components/dashboard/admin/insights/MonthlyKpiCards.tsx");
  assert.match(k, /const rows = currencyRows\(cur, prev\);/);
  assert.match(k, /aria-label="Payments received: currency"[\s\S]*?options=\{currencySelectOptions\(rows\.map\(\(r\) => r\.currency\)\)\}/, "spotlight dropdown: all 9 + other codes");
  assert.match(k, /<ChangeBadge current=\{received\} previous=\{amountIn\(prev, code, "received"\)\}/, "month comparison for the chosen currency");
  assert.match(k, /\{CURRENCIES\.length\} currencies supported/);
  assert.ok(!/setCurrency/.test(k), "separate from the revenue chart's selector");
  const p = src("app/dashboard/admin/insights/[year]/[month]/page.tsx");
  assert.match(p, /dataSource=\{currencyRows\(s, p\)\}/);
  assert.match(p, /\{currencyRows\(s, p\)\.map\(\(r\) => \{/, "phones: stacked list");
  assert.match(p, /<ul className="[^"]*" aria-label="Money by currency">/);
  assert.match(p, /const stackMoney = screens\.lg === false;/, "stacked below 1024px; the table only where it fits");
  assert.ok(!/scroll=\{\{ x: "max-content" \}\}\s+dataSource=\{currencyRows/.test(p), "money table is not forced wider than the card");
});

test("month page: strict params (no request for an invalid month), previous/next, future disabled; Insights stays highlighted", () => {
  const p = src("app/dashboard/admin/insights/[year]/[month]/page.tsx");
  assert.match(p, /if \(year === null \|\| month === null\) return;/);
  assert.match(p, /This is not a valid month/);
  assert.match(p, /aria-label=\{`Previous month: \$\{monthLabel\(prev\.year, prev\.month\)\}`\}/);
  assert.match(p, /Next month \(not started yet\)/);
  assert.match(src("components/dashboard/DashboardShell.tsx"), /if \(parts\[1\] === "admin" && parts\[2\] === "insights"\) return "\/dashboard\/admin\/";/);
  assert.match(src("app/api/backend/admin.ts"), /\/analytics\/month\/\$\{year\}\/\$\{month\}/);
});
