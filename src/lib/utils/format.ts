/** Format a number of USD as currency, e.g. +$4,285.50 */
export function formatCurrency(value: number, signed = false): string {
  const sign = signed && value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}$${formatted.slice(1)}`;
}

/** Format a USD value that should always carry a sign, e.g. +$4,285.50 / -$120.00 */
export function formatSignedCurrency(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}$${formatted.slice(1)}`;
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

/** Signed USD for table cells: +$120.00 / -$85.00 */
export function formatTradePnl(value: number): string {
  const sign = value > 0 ? "+" : "-";
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}$${formatted.slice(1)}`;
}
