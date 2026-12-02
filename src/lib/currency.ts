// Invoice currencies and money display for the dashboards.
// The list, symbols and names come straight from the Project Brief form (request-a-proposal),
// so a client sees the same currency on their proposal, their invoice and the payment page.
// The backend enforces the same 9 codes (src/utils/currency.js) — keep the two in step.
import { CUR } from "@/app/request-a-proposal/_lib/data";

export const CURRENCIES = Object.keys(CUR); // USD, GBP, EUR, CAD, AUD, CHF, AED, SAR, SGD
export const MIN_AMOUNT = 0.01;
export const MAX_AMOUNT = 9999999.99;

// Every supported currency in the form's order, then any other code found in the data (legacy or
// "UNSPECIFIED"), so admin views list all 9 even without transactions and never hide a code.
export const withAllCurrencies = (codes: string[]) => [...CURRENCIES, ...[...new Set(codes)].filter((c) => !CURRENCIES.includes(c))];

export const isSupportedCurrency = (code: unknown): code is string => typeof code === "string" && CURRENCIES.includes(code);

export const hasAtMost2Decimals = (n: number) => Number.isFinite(n) && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

const normalise = (currency: unknown) => (typeof currency === "string" && currency.trim() ? currency.trim().toUpperCase() : "");

// "CA$ 12,000.00", or with { withCode: true } "CA$ 12,000.00 (CAD)". Unknown / legacy codes are
// shown as the code itself ("XYZ 12,000.00") — never as "$".
export function formatMoney(amount: number | null | undefined, currency: unknown, { withCode = false } = {}) {
  const code = normalise(currency);
  const symbol = CUR[code]?.sym || code || "—";
  const text = `${symbol} ${Number(amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return withCode && CUR[code] && symbol !== code ? `${text} (${code})` : text;
}

// Options for a currency <Select> over `codes` (e.g. from withAllCurrencies): "USD — US dollar", …;
// a code outside the 9 is listed as itself.
export const currencySelectOptions = (codes: string[]) => codes.map((code) => ({ value: code, label: CUR[code] ? `${code} — ${CUR[code].name}` : code }));

// Options for a currency <Select>: "USD — US dollar", …
export const currencyOptions = CURRENCIES.map((code) => ({ value: code, label: `${code} — ${CUR[code].name}` }));
