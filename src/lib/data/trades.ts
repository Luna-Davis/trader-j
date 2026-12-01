import type { Account, CumulativePoint, Trade, Workspace } from "../types";

/* ------------------------------------------------------------------ */
/* Mock data                                                           */
/* ------------------------------------------------------------------ */

export const workspaces: Workspace[] = [
  { id: "ws-personal", name: "Personal workspace", active: true, accounts: 2, trades: 38 },
  { id: "ws-lab", name: "Strategy lab", active: false, accounts: 1, trades: 12 },
];

export const accounts: Account[] = [
  { id: "acc-1", name: "Live · Interactive Brokers", broker: "Interactive Brokers", balance: 28450.5, status: "Active" },
  { id: "acc-2", name: "Paper · Thinkorswim", broker: "Thinkorswim", balance: 12000, status: "Active" },
];

/* ------------------------------------------------------------------ */
/* Derived stats (operate on a given trade list)                       */
/* ------------------------------------------------------------------ */

export function pnlFor(t: Trade): number {
  const dir = t.side === "Long" ? 1 : -1;
  const gross = (t.exitPrice - t.entryPrice) * t.size * dir;
  return gross - t.fees;
}

export function closedTrades(list: Trade[] = []): Trade[] {
  return list.filter((t) => t.status === "Closed");
}

export function wins(list: Trade[] = []): Trade[] {
  return closedTrades(list).filter((t) => pnlFor(t) > 0);
}

export function losses(list: Trade[] = []): Trade[] {
  return closedTrades(list).filter((t) => pnlFor(t) <= 0);
}

export function netPnl(list: Trade[] = []): number {
  return closedTrades(list).reduce((sum, t) => sum + pnlFor(t), 0);
}

export function winRate(list: Trade[] = []): number {
  const closed = closedTrades(list);
  if (closed.length === 0) return 0;
  return (wins(list).length / closed.length) * 100;
}

export function profitFactor(list: Trade[] = []): number {
  const grossWin = wins(list).reduce((s, t) => s + Math.abs(pnlFor(t)), 0);
  const grossLoss = losses(list).reduce((s, t) => s + Math.abs(pnlFor(t)), 0);
  return grossLoss === 0 ? 0 : grossWin / grossLoss;
}

export function totalTrades(list: Trade[] = []): number {
  return closedTrades(list).length;
}

export function totalVolume(list: Trade[] = []): number {
  return closedTrades(list).reduce((s, t) => s + t.size, 0);
}

export function cumulativeSeries(list: Trade[] = []): CumulativePoint[] {
  const dailyPnl = new Map<string, number>();
  for (const t of closedTrades(list)) {
    dailyPnl.set(t.date, (dailyPnl.get(t.date) ?? 0) + pnlFor(t));
  }
  const sortedDates = [...dailyPnl.keys()].sort();
  let running = 0;
  let previous = "";
  const points: CumulativePoint[] = [];
  for (const date of sortedDates) {
    if (previous) points.push({ label: formatShortDate(previous), value: running });
    running += dailyPnl.get(date) ?? 0;
    points.push({ label: formatShortDate(date), value: running });
    previous = date;
  }
  return points;
}

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = new Date(y, m - 1, d).toLocaleString("en-US", { month: "short" });
  return `${month} ${d}`;
}

export function tradesForDate(list: Trade[] = [], iso: string): Trade[] {
  return list.filter((t) => t.date === iso);
}

export function tradesForRange(list: Trade[] = [], start: string, end: string): Trade[] {
  if (start > end) return [];
  return list.filter((t) => t.date >= start && t.date <= end);
}

export function recentTrades(list: Trade[] = [], limit = 6): Trade[] {
  return [...closedTrades(list)]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
}

export function pnlByWeekday(list: Trade[] = []): { label: string; value: number }[] {
  const order = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const totals = new Map<string, number>();
  for (const t of closedTrades(list)) {
    const d = new Date(`${t.date}T12:00:00`);
    const label = d.toLocaleString("en-US", { weekday: "short" });
    totals.set(label, (totals.get(label) ?? 0) + pnlFor(t));
  }
  return order.map((label) => ({ label, value: totals.get(label) ?? 0 }));
}

export function pnlBySetup(list: Trade[] = []): { label: string; value: number }[] {
  const totals = new Map<string, number>();
  for (const t of closedTrades(list)) {
    totals.set(t.setup, (totals.get(t.setup) ?? 0) + pnlFor(t));
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}
