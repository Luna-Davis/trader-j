import { settingsState } from "$lib/state/settings.svelte";

/**
 * Format a number of base-currency units as currency, e.g. +$4,285.50.
 * The base currency comes from app-wide settings (Settings -> Profile),
 * so changing it re-formats every amount systemwide.
 */
export function formatCurrency(value: number, signed = false, currency: string = settingsState.baseCurrency): string {
  const sign = signed && value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${formatted}`;
}

/** Format a value that should always carry a sign, e.g. +$4,285.50 / -$120.00 */
export function formatSignedCurrency(value: number, currency: string = settingsState.baseCurrency): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${formatted}`;
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function formatNumber(value: number, digits = 0): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** "2026-11-03" -> "Nov 3, 2026" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = new Date(y, m - 1, d).toLocaleString("en-US", { month: "short" });
  return `${month} ${d}, ${y}`;
}

/** "2026-11-03" + "HH:mm" -> "Nov 3, 2026 · 09:32" */
export function formatDateTime(date: string, time: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const month = new Date(y, m - 1, d).toLocaleString("en-US", { month: "short" });
  return `${month} ${d}, ${y} · ${time}`;
}

/** Signed currency for table cells: +$120.00 / -$85.00 */
export function formatTradePnl(value: number, currency: string = settingsState.baseCurrency): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${formatted}`;
}
