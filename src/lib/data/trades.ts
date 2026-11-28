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

interface RawTrade {
  id: string;
  symbol: string;
  side: Trade["side"];
  setup: string;
  status: Trade["status"];
  date: string;
  entryTime: string;
  exitTime: string;
  entryPrice: number;
  exitPrice: number;
  size: number;
  fees: number;
  stopLoss?: number;
  takeProfit?: number;
  account: string;
  notes?: string;
}

const raw: RawTrade[] = [
  { id: "T001", symbol: "NAS100", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-02", entryTime: "09:42", exitTime: "11:05", entryPrice: 21050, exitPrice: 21480, size: 0.5, fees: 2.5, stopLoss: 20800, takeProfit: 21800, account: "Personal account" },
  { id: "T002", symbol: "XAUUSD", side: "Long", setup: "Trend pull", status: "Closed", date: "2026-11-02", entryTime: "13:20", exitTime: "14:48", entryPrice: 2640, exitPrice: 2678, size: 1.0, fees: 3, stopLoss: 2610, takeProfit: 2710, account: "Personal account" },
  { id: "T003", symbol: "EURUSD", side: "Short", setup: "Reversal", status: "Closed", date: "2026-11-03", entryTime: "08:30", exitTime: "09:12", entryPrice: 1.092, exitPrice: 1.0885, size: 1.0, fees: 1.2, stopLoss: 1.095, takeProfit: 1.086, account: "Personal account" },
  { id: "T004", symbol: "SPX500", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-03", entryTime: "15:05", exitTime: "16:22", entryPrice: 5880, exitPrice: 5935, size: 2.0, fees: 5, stopLoss: 5800, takeProfit: 5990, account: "Personal account" },
  { id: "T005", symbol: "BTCUSD", side: "Short", setup: "Fade", status: "Closed", date: "2026-11-04", entryTime: "10:10", exitTime: "12:31", entryPrice: 97400, exitPrice: 96850, size: 0.05, fees: 0.4, stopLoss: 98500, takeProfit: 95800, account: "Personal account" },
  { id: "T006", symbol: "NQ100", side: "Long", setup: "Pullback", status: "Closed", date: "2026-11-04", entryTime: "15:44", exitTime: "17:02", entryPrice: 20120, exitPrice: 20440, size: 0.25, fees: 1.8, stopLoss: 19980, takeProfit: 20900, account: "Personal account" },
  { id: "T007", symbol: "XAUUSD", side: "Short", setup: "Trend pull", status: "Closed", date: "2026-11-05", entryTime: "11:15", exitTime: "12:40", entryPrice: 2690, exitPrice: 2662, size: 0.75, fees: 2.2, stopLoss: 2720, takeProfit: 2630, account: "Personal account" },
  { id: "T008", symbol: "EURUSD", side: "Long", setup: "Reversal", status: "Closed", date: "2026-11-05", entryTime: "14:25", exitTime: "15:58", entryPrice: 1.08, exitPrice: 1.0838, size: 1.0, fees: 1.2, stopLoss: 1.077, takeProfit: 1.086, account: "Personal account" },
  { id: "T009", symbol: "SPX500", side: "Short", setup: "Breakout", status: "Closed", date: "2026-11-06", entryTime: "09:05", exitTime: "10:30", entryPrice: 5810, exitPrice: 5788, size: 2.0, fees: 5, stopLoss: 5740, takeProfit: 5890, account: "Personal account" },
  { id: "T034", symbol: "SPX500", side: "Long", setup: "Fade", status: "Closed", date: "2026-11-06", entryTime: "14:00", exitTime: "15:30", entryPrice: 5760, exitPrice: 5792, size: 2.0, fees: 5, stopLoss: 5700, takeProfit: 5830, account: "Personal account" },
  { id: "T010", symbol: "NQ100", side: "Long", setup: "Gap and go", status: "Closed", date: "2026-11-09", entryTime: "08:55", exitTime: "10:18", entryPrice: 20340, exitPrice: 20660, size: 0.25, fees: 1.8, stopLoss: 20150, takeProfit: 21050, account: "Personal account" },
  { id: "T011", symbol: "XAUUSD", side: "Long", setup: "Trend pull", status: "Closed", date: "2026-11-09", entryTime: "13:05", exitTime: "14:44", entryPrice: 2620, exitPrice: 2655, size: 0.5, fees: 1.5, stopLoss: 2590, takeProfit: 2690, account: "Personal account" },
  { id: "T012", symbol: "EURUSD", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-10", entryTime: "09:12", exitTime: "10:40", entryPrice: 1.0745, exitPrice: 1.0789, size: 1.0, fees: 1.2, stopLoss: 1.071, takeProfit: 1.082, account: "Personal account" },
  { id: "T013", symbol: "BTCUSD", side: "Long", setup: "Fade", status: "Closed", date: "2026-11-10", entryTime: "16:20", exitTime: "17:55", entryPrice: 95100, exitPrice: 95540, size: 0.05, fees: 0.4, stopLoss: 94300, takeProfit: 96600, account: "Personal account" },
  { id: "T014", symbol: "SPX500", side: "Long", setup: "Pullback", status: "Closed", date: "2026-11-11", entryTime: "10:00", exitTime: "11:26", entryPrice: 5700, exitPrice: 5748, size: 2.0, fees: 5, stopLoss: 5650, takeProfit: 5810, account: "Personal account" },
  { id: "T015", symbol: "NQ100", side: "Short", setup: "Trend pull", status: "Closed", date: "2026-11-11", entryTime: "14:35", exitTime: "15:58", entryPrice: 20780, exitPrice: 20590, size: 0.25, fees: 1.8, stopLoss: 21000, takeProfit: 20300, account: "Personal account" },
  { id: "T016", symbol: "XAUUSD", side: "Short", setup: "Breakout", status: "Closed", date: "2026-11-12", entryTime: "11:40", exitTime: "12:55", entryPrice: 2710, exitPrice: 2688, size: 0.5, fees: 1.5, stopLoss: 2740, takeProfit: 2650, account: "Personal account" },
  { id: "T017", symbol: "EURUSD", side: "Short", setup: "Reversal", status: "Closed", date: "2026-11-12", entryTime: "15:15", exitTime: "16:44", entryPrice: 1.0855, exitPrice: 1.0812, size: 1.0, fees: 1.2, stopLoss: 1.089, takeProfit: 1.078, account: "Personal account" },
  { id: "T018", symbol: "SPX500", side: "Short", setup: "Fade", status: "Closed", date: "2026-11-13", entryTime: "09:30", exitTime: "11:47", entryPrice: 5790, exitPrice: 5762, size: 2.0, fees: 5, stopLoss: 5720, takeProfit: 5860, account: "Personal account" },
  { id: "T035", symbol: "BTCUSD", side: "Long", setup: "Trend pull", status: "Closed", date: "2026-11-13", entryTime: "10:00", exitTime: "11:40", entryPrice: 94300, exitPrice: 94780, size: 0.05, fees: 0.4, stopLoss: 93500, takeProfit: 95800, account: "Personal account" },
  { id: "T019", symbol: "NQ100", side: "Long", setup: "Gap and go", status: "Closed", date: "2026-11-16", entryTime: "08:50", exitTime: "10:12", entryPrice: 19980, exitPrice: 20330, size: 0.25, fees: 1.8, stopLoss: 19750, takeProfit: 20650, account: "Personal account" },
  { id: "T020", symbol: "XAUUSD", side: "Long", setup: "Trend pull", status: "Closed", date: "2026-11-16", entryTime: "13:30", exitTime: "15:02", entryPrice: 2570, exitPrice: 2608, size: 0.75, fees: 2.2, stopLoss: 2540, takeProfit: 2660, account: "Personal account" },
  { id: "T021", symbol: "BTCUSD", side: "Short", setup: "Trend pull", status: "Closed", date: "2026-11-17", entryTime: "11:25", exitTime: "12:48", entryPrice: 96200, exitPrice: 95890, size: 0.05, fees: 0.4, stopLoss: 97400, takeProfit: 94900, account: "Personal account" },
  { id: "T022", symbol: "EURUSD", side: "Long", setup: "Pullback", status: "Closed", date: "2026-11-17", entryTime: "14:50", exitTime: "16:20", entryPrice: 1.0755, exitPrice: 1.0798, size: 1.0, fees: 1.2, stopLoss: 1.072, takeProfit: 1.086, account: "Personal account" },
  { id: "T023", symbol: "SPX500", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-18", entryTime: "09:40", exitTime: "11:05", entryPrice: 5720, exitPrice: 5778, size: 2.0, fees: 5, stopLoss: 5650, takeProfit: 5830, account: "Personal account" },
  { id: "T024", symbol: "NQ100", side: "Long", setup: "Reversal", status: "Closed", date: "2026-11-18", entryTime: "15:10", exitTime: "16:38", entryPrice: 20490, exitPrice: 20830, size: 0.25, fees: 1.8, stopLoss: 20280, takeProfit: 21480, account: "Personal account" },
  { id: "T025", symbol: "XAUUSD", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-19", entryTime: "10:30", exitTime: "11:52", entryPrice: 2680, exitPrice: 2715, size: 0.5, fees: 1.5, stopLoss: 2640, takeProfit: 2740, account: "Personal account" },
  { id: "T026", symbol: "EURUSD", side: "Short", setup: "Trend pull", status: "Closed", date: "2026-11-19", entryTime: "13:45", exitTime: "15:11", entryPrice: 1.0902, exitPrice: 1.0868, size: 1.0, fees: 1.2, stopLoss: 1.094, takeProfit: 1.082, account: "Personal account" },
  { id: "T027", symbol: "SPX500", side: "Long", setup: "Fade", status: "Closed", date: "2026-11-20", entryTime: "08:45", exitTime: "10:08", entryPrice: 5640, exitPrice: 5686, size: 2.0, fees: 5, stopLoss: 5580, takeProfit: 5760, account: "Personal account" },
  { id: "T028", symbol: "NQ100", side: "Short", setup: "Pullback", status: "Closed", date: "2026-11-20", entryTime: "14:20", exitTime: "15:44", entryPrice: 20960, exitPrice: 20770, size: 0.25, fees: 1.8, stopLoss: 21200, takeProfit: 20150, account: "Personal account" },
  { id: "T037", symbol: "XAUUSD", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-20", entryTime: "13:00", exitTime: "14:20", entryPrice: 2610, exitPrice: 2646, size: 0.5, fees: 1.5, stopLoss: 2580, takeProfit: 2680, account: "Personal account" },
  { id: "T029", symbol: "BTCUSD", side: "Long", setup: "Breakout", status: "Closed", date: "2026-11-23", entryTime: "09:35", exitTime: "11:20", entryPrice: 94050, exitPrice: 94590, size: 0.05, fees: 0.4, stopLoss: 93200, takeProfit: 95500, account: "Personal account" },
  { id: "T030", symbol: "XAUUSD", side: "Long", setup: "Trend pull", status: "Closed", date: "2026-11-23", entryTime: "13:10", exitTime: "14:36", entryPrice: 2595, exitPrice: 2632, size: 0.5, fees: 1.5, stopLoss: 2565, takeProfit: 2680, account: "Personal account" },
  { id: "T031", symbol: "EURUSD", side: "Long", setup: "Reversal", status: "Closed", date: "2026-11-23", entryTime: "15:50", exitTime: "17:05", entryPrice: 1.079, exitPrice: 1.0824, size: 1.0, fees: 1.2, stopLoss: 1.076, takeProfit: 1.086, account: "Personal account" },
  { id: "T032", symbol: "SPX500", side: "Long", setup: "Pullback", status: "Closed", date: "2026-11-23", entryTime: "10:15", exitTime: "11:40", entryPrice: 5670, exitPrice: 5718, size: 2.0, fees: 5, stopLoss: 5610, takeProfit: 5770, account: "Personal account" },
  { id: "T033", symbol: "NQ100", side: "Short", setup: "Breakout", status: "Closed", date: "2026-11-23", entryTime: "16:25", exitTime: "17:49", entryPrice: 21210, exitPrice: 20980, size: 0.25, fees: 1.8, stopLoss: 21500, takeProfit: 20350, account: "Personal account" },
  { id: "T038", symbol: "NQ100", side: "Short", setup: "Fade", status: "Closed", date: "2026-11-23", entryTime: "15:00", exitTime: "16:10", entryPrice: 21100, exitPrice: 20960, size: 0.25, fees: 1.8, stopLoss: 21400, takeProfit: 20500, account: "Personal account" },
];

export const trades: Trade[] = raw.map((t) => ({ ...t }));

/* ------------------------------------------------------------------ */
/* Derived stats                                                       */
/* ------------------------------------------------------------------ */

export function pnlFor(t: Trade): number {
  const dir = t.side === "Long" ? 1 : -1;
  const gross = (t.exitPrice - t.entryPrice) * t.size * dir;
  return gross - t.fees;
}

export const closedTrades: Trade[] = trades.filter((t) => t.status === "Closed");

export const totalTrades = closedTrades.length;

export const wins: Trade[] = closedTrades.filter((t) => pnlFor(t) > 0);
export const losses: Trade[] = closedTrades.filter((t) => pnlFor(t) <= 0);

export const netPnl = closedTrades.reduce((sum, t) => sum + pnlFor(t), 0);

export const winRate = totalTrades === 0 ? 0 : (wins.length / totalTrades) * 100;

export const profitFactor = (() => {
  const grossWin = wins.reduce((s: number, t: Trade) => s + Math.abs(pnlFor(t)), 0);
  const grossLoss = losses.reduce((s: number, t: Trade) => s + Math.abs(pnlFor(t)), 0);
  return grossLoss === 0 ? 0 : grossWin / grossLoss;
})();

export const totalVolume = closedTrades.reduce((s: number, t: Trade) => s + t.size, 0);

/* ------------------------------------------------------------------ */
/* Cumulative P&L series                                               */
/* ------------------------------------------------------------------ */

const dailyPnl = new Map<string, number>();
for (const t of closedTrades) {
  dailyPnl.set(t.date, (dailyPnl.get(t.date) ?? 0) + pnlFor(t));
}

const sortedDates = [...dailyPnl.keys()].sort();

export const cumulativeSeries: CumulativePoint[] = (() => {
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
})();

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = new Date(y, m - 1, d).toLocaleString("en-US", { month: "short" });
  return `${month} ${d}`;
}

/* ------------------------------------------------------------------ */
/* Lookup helpers                                                      */
/* ------------------------------------------------------------------ */

export function tradesForDate(iso: string): Trade[] {
  return trades.filter((t) => t.date === iso);
}

export function tradesForRange(start: string, end: string): Trade[] {
  if (start > end) return [];
  return trades.filter((t) => t.date >= start && t.date <= end);
}

export function recentTrades(limit = 6): Trade[] {
  return [...closedTrades]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
}

/** Net P&L grouped by weekday (Mon–Fri) across all closed trades. */
export function pnlByWeekday(): { label: string; value: number }[] {
  const order = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const totals = new Map<string, number>();
  for (const t of closedTrades) {
    const d = new Date(`${t.date}T12:00:00`);
    const label = d.toLocaleString("en-US", { weekday: "short" });
    totals.set(label, (totals.get(label) ?? 0) + pnlFor(t));
  }
  return order.map((label) => ({ label, value: totals.get(label) ?? 0 }));
}

/** Net P&L grouped by setup tag. */
export function pnlBySetup(): { label: string; value: number }[] {
  const totals = new Map<string, number>();
  for (const t of closedTrades) {
    totals.set(t.setup, (totals.get(t.setup) ?? 0) + pnlFor(t));
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}
