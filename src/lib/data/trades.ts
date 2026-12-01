import type { CumulativePoint, Trade } from "../types";
import { settingsState } from "../state/settings.svelte";
import { inferContractSize, pipSize, quoteToAccountRate } from "../utils/instruments";

/* ------------------------------------------------------------------ */
/* P&L math                                                            */
/* ------------------------------------------------------------------ */

/** Gross P&L in the pair's quote currency, before costs. */
export function grossPnlQuote(t: Trade): number {
  const dir = t.side === "Long" ? 1 : -1;
  const contractSize = t.contractSize ?? inferContractSize(t.symbol);
  return (t.exitPrice - t.entryPrice) * t.size * contractSize * dir;
}

/** Quote -> account-currency conversion rate at a given price. */
export function accountRateAt(t: Trade, price: number): number {
  return quoteToAccountRate({
    symbol: t.symbol,
    accountCurrency: settingsState.baseCurrency,
    price,
    fxRate: t.fxRate,
    conversionPair: t.conversionPair,
    conversionPrice: t.conversionPrice,
  });
}

/** Quote -> account-currency conversion rate at the close. */
export function accountRate(t: Trade): number {
  return accountRateAt(t, t.exitPrice);
}

/** Gross P&L converted into the account currency, before costs. */
export function grossPnl(t: Trade): number {
  return grossPnlQuote(t) * accountRate(t);
}

/**
 * Net P&L: `gross + swap + commission`. `commission` is signed (negative =
 * cost); when absent, the UI's positive `fees` total is treated as commission.
 */
export function netPnlFor(t: Trade): number {
  const swap = t.swap ?? 0;
  const commission = t.commission ?? -t.fees;
  return grossPnl(t) + swap + commission;
}

/** Backwards-compatible name used throughout the screens. */
export function pnlFor(t: Trade): number {
  return netPnlFor(t);
}

/** Pips moved, signed by direction. */
export function pipsFor(t: Trade): number {
  const size = pipSize(t.symbol);
  if (!size) return 0;
  const dir = t.side === "Long" ? 1 : -1;
  return ((t.exitPrice - t.entryPrice) / size) * dir;
}

/** The stop loss that was active when the trade was opened. */
export function initialStopLoss(t: Trade): number | undefined {
  const sl = t.initialStopLoss ?? t.stopLoss;
  return sl && sl > 0 ? sl : undefined;
}

/** Risk in account currency, using the initial stop loss. */
export function riskAmount(t: Trade): number {
  const sl = initialStopLoss(t);
  if (!sl) return 0;
  const contractSize = t.contractSize ?? inferContractSize(t.symbol);
  // Convert at entry: risk is fixed when the position is opened.
  return Math.abs(t.entryPrice - sl) * t.size * contractSize * accountRateAt(t, t.entryPrice);
}

/** Net P&L divided by the initial risk. */
export function rMultiple(t: Trade): number {
  const risk = riskAmount(t);
  return risk > 0 ? netPnlFor(t) / risk : 0;
}

/** Risk as a percentage of account balance. */
export function riskPercent(t: Trade, balance: number): number {
  return balance > 0 ? (riskAmount(t) / balance) * 100 : 0;
}

/** Minutes between entry and exit (can span midnight). */
export function holdMinutes(t: Trade): number {
  const [ey, em, ed] = t.date.split("-").map(Number);
  const [xy, xm, xd] = (t.exitDate ?? t.date).split("-").map(Number);
  const [eh, emin] = t.entryTime.split(":").map(Number);
  const [xh, xmin] = t.exitTime.split(":").map(Number);
  const start = Date.UTC(ey, em - 1, ed, eh, emin);
  const end = Date.UTC(xy, xm - 1, xd, xh, xmin);
  return Math.round((end - start) / 60_000);
}

/** "45m", "2h", "2h 15m" or "—" for invalid ranges. */
export function holdTimeLabel(t: Trade): string {
  const mins = holdMinutes(t);
  if (mins < 0) return "—";
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  return mins % 60 === 0 ? `${h}h` : `${h}h ${mins % 60}m`;
}

/* ------------------------------------------------------------------ */
/* Derived stats (operate on a given trade list)                       */
/* ------------------------------------------------------------------ */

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

/** Average net P&L of winning trades (positive). */
export function averageWin(list: Trade[] = []): number {
  const items = wins(list);
  return items.length ? items.reduce((s, t) => s + netPnlFor(t), 0) / items.length : 0;
}

/** Average net P&L of losing trades (negative). */
export function averageLoss(list: Trade[] = []): number {
  const items = losses(list);
  return items.length ? items.reduce((s, t) => s + netPnlFor(t), 0) / items.length : 0;
}

/** Net P&L per closed trade. */
export function expectancy(list: Trade[] = []): number {
  const closed = closedTrades(list);
  return closed.length ? netPnl(list) / closed.length : 0;
}

function tradeTime(t: Trade): string {
  return `${t.date}T${t.entryTime}`;
}

function compareTrades(a: Trade, b: Trade): number {
  return tradeTime(a).localeCompare(tradeTime(b));
}

/** Largest peak-to-trough drop of the cumulative net P&L. */
export function maxDrawdown(list: Trade[] = []): number {
  let equity = 0;
  let peak = 0;
  let worst = 0;
  for (const t of [...closedTrades(list)].sort(compareTrades)) {
    equity += netPnlFor(t);
    if (equity > peak) peak = equity;
    worst = Math.max(worst, peak - equity);
  }
  return worst;
}

export interface BalancePoint {
  trade: Trade;
  before: number;
  after: number;
}

/** Running account balance through the closed trades, oldest first. */
export function runningBalance(list: Trade[] = [], startingBalance: number): BalancePoint[] {
  let balance = startingBalance;
  return [...closedTrades(list)].sort(compareTrades).map((trade) => {
    const before = balance;
    balance += netPnlFor(trade);
    return { trade, before, after: balance };
  });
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

/** Session label from the trade, or derived from the entry hour. */
export function sessionFor(t: Trade): string {
  if (t.session) return t.session;
  const hour = Number(t.entryTime.split(":")[0]);
  if (!Number.isFinite(hour)) return "Unspecified";
  if (hour < 7) return "Asian";
  if (hour < 12) return "London";
  if (hour < 21) return "New York";
  return "Overnight";
}

function groupPnl(
  list: Trade[],
  key: (t: Trade) => string,
): { label: string; value: number }[] {
  const totals = new Map<string, number>();
  for (const t of closedTrades(list)) {
    const label = key(t);
    totals.set(label, (totals.get(label) ?? 0) + netPnlFor(t));
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export function pnlBySetup(list: Trade[] = []): { label: string; value: number }[] {
  return groupPnl(list, (t) => t.setup);
}

export function pnlByPair(list: Trade[] = []): { label: string; value: number }[] {
  return groupPnl(list, (t) => t.symbol);
}

export function pnlBySession(list: Trade[] = []): { label: string; value: number }[] {
  return groupPnl(list, sessionFor);
}
