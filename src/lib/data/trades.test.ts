import { beforeEach, describe, expect, it } from "vitest";
import type { Trade } from "../types";
import { settingsState } from "../state/settings.svelte";
import {
  averageLoss,
  averageWin,
  closedTrades,
  cumulativeSeries,
  expectancy,
  grossPnl,
  grossPnlQuote,
  holdMinutes,
  holdTimeLabel,
  initialStopLoss,
  losses,
  maxDrawdown,
  netPnl,
  netPnlFor,
  pipsFor,
  pnlFor,
  profitFactor,
  rMultiple,
  recentTrades,
  riskAmount,
  riskPercent,
  sessionFor,
  totalTrades,
  tradesForDate,
  tradesForRange,
  winRate,
  wins,
} from "./trades";

function trade(overrides: Partial<Trade> = {}): Trade {
  return {
    id: "T-1",
    workspaceId: "ws-personal",
    symbol: "EURUSD",
    side: "Long",
    setup: "Breakout",
    status: "Closed",
    date: "2026-11-03",
    exitDate: "2026-11-03",
    entryTime: "09:30",
    exitTime: "10:30",
    entryPrice: 1.085,
    exitPrice: 1.089,
    size: 1,
    fees: 0,
    account: "Test",
    ...overrides,
  };
}

function sampleList(): Trade[] {
  return [
    trade({ id: "a", date: "2026-11-03" }), // +400
    trade({ id: "b", date: "2026-11-04", entryPrice: 1.1, exitPrice: 1.09 }), // -1000
    trade({ id: "c", date: "2026-11-05", entryPrice: 1.1, exitPrice: 1.105 }), // +500
    trade({ id: "open", date: "2026-11-06", status: "Open", exitPrice: 2 }),
  ];
}

beforeEach(() => {
  settingsState.baseCurrency = "USD";
});

describe("P&L math", () => {
  it("computes gross and net P&L for a long FX trade", () => {
    const t = trade({ fees: 1.2 });
    expect(grossPnlQuote(t)).toBeCloseTo(400);
    expect(grossPnl(t)).toBeCloseTo(400);
    expect(netPnlFor(t)).toBeCloseTo(398.8);
    expect(pnlFor(t)).toBeCloseTo(398.8);
  });

  it("respects direction for short trades", () => {
    expect(grossPnl(trade({ side: "Short", entryPrice: 1.1, exitPrice: 1.09 }))).toBeCloseTo(1000);
  });

  it("converts JPY quote P&L into a USD account", () => {
    const t = trade({ symbol: "USDJPY", entryPrice: 150, exitPrice: 150.25 });
    expect(grossPnlQuote(t)).toBeCloseTo(25_000);
    expect(grossPnl(t)).toBeCloseTo(25_000 / 150.25);
  });

  it("uses metal contract sizes", () => {
    expect(grossPnl(trade({ symbol: "XAUUSD", entryPrice: 2000, exitPrice: 2010 }))).toBeCloseTo(1000);
  });

  it("uses a signed commission instead of the UI fee total when present", () => {
    expect(netPnlFor(trade({ fees: 5, commission: -2, swap: -1 }))).toBeCloseTo(397);
  });

  it("converts through an explicit FX rate", () => {
    const t = trade({ symbol: "EURJPY", entryPrice: 160, exitPrice: 161, fxRate: 0.0067 });
    expect(grossPnlQuote(t)).toBeCloseTo(100_000);
    expect(grossPnl(t)).toBeCloseTo(670);
  });

  it("converts through a conversion pair", () => {
    settingsState.baseCurrency = "GBP";
    const t = trade({
      symbol: "EURUSD",
      entryPrice: 1.085,
      exitPrice: 1.089,
      conversionPair: "GBPUSD",
      conversionPrice: 1.25,
    });
    expect(grossPnl(t)).toBeCloseTo(400 / 1.25);
  });
});

describe("risk and R-multiple", () => {
  it("keeps the stop recorded at entry", () => {
    const t = trade({ initialStopLoss: 1.08, stopLoss: 1.09 });
    expect(initialStopLoss(t)).toBe(1.08);
    expect(riskAmount(t)).toBeCloseTo(500);
    expect(rMultiple(t)).toBeCloseTo(400 / 500);
    expect(riskPercent(t, 10_000)).toBeCloseTo(5);
  });

  it("converts risk at the entry price", () => {
    const t = trade({
      symbol: "USDJPY",
      entryPrice: 150,
      exitPrice: 150.25,
      initialStopLoss: 149.75,
    });
    expect(riskAmount(t)).toBeCloseTo(25_000 / 150);
  });

  it("returns zero risk when no stop was recorded", () => {
    const t = trade();
    expect(riskAmount(t)).toBe(0);
    expect(rMultiple(t)).toBe(0);
    expect(riskPercent(t, 10_000)).toBe(0);
  });
});

describe("trade measurements", () => {
  it("computes pips for FX and JPY pairs", () => {
    expect(pipsFor(trade())).toBeCloseTo(40);
    expect(pipsFor(trade({ symbol: "USDJPY", entryPrice: 150, exitPrice: 150.25 }))).toBeCloseTo(25);
  });

  it("measures hold time across midnight", () => {
    const t = trade({ entryTime: "23:30", exitTime: "01:15", exitDate: "2026-11-04" });
    expect(holdMinutes(t)).toBe(105);
    expect(holdTimeLabel(t)).toBe("1h 45m");
  });

  it("formats short and whole-hour holds", () => {
    expect(holdTimeLabel(trade({ entryTime: "09:00", exitTime: "09:45" }))).toBe("45m");
    expect(holdTimeLabel(trade({ entryTime: "09:00", exitTime: "11:00" }))).toBe("2h");
    expect(holdTimeLabel(trade({ entryTime: "11:00", exitTime: "09:00" }))).toBe("—");
  });

  it("derives the session from the entry hour and prefers an explicit session", () => {
    expect(sessionFor(trade({ entryTime: "06:00" }))).toBe("Asian");
    expect(sessionFor(trade({ entryTime: "08:00" }))).toBe("London");
    expect(sessionFor(trade({ entryTime: "13:00" }))).toBe("New York");
    expect(sessionFor(trade({ entryTime: "22:00" }))).toBe("Overnight");
    expect(sessionFor(trade({ entryTime: "08:00", session: "Sydney" }))).toBe("Sydney");
  });
});

describe("derived statistics", () => {
  it("only counts closed trades", () => {
    const list = sampleList();
    expect(closedTrades(list).map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(totalTrades(list)).toBe(3);
    expect(wins(list).map((t) => t.id)).toEqual(["a", "c"]);
    expect(losses(list).map((t) => t.id)).toEqual(["b"]);
    expect(netPnl(list)).toBeCloseTo(-100);
    expect(winRate(list)).toBeCloseTo((2 / 3) * 100);
    expect(profitFactor(list)).toBeCloseTo(900 / 1000);
    expect(averageWin(list)).toBeCloseTo(450);
    expect(averageLoss(list)).toBeCloseTo(-1000);
    expect(expectancy(list)).toBeCloseTo(-100 / 3);
  });

  it("computes max drawdown from the running equity peak", () => {
    expect(maxDrawdown(sampleList())).toBeCloseTo(1000);
  });

  it("builds a cumulative series that ends at net P&L", () => {
    const series = cumulativeSeries(sampleList());
    expect(series.at(-1)?.value).toBeCloseTo(-100);
    expect(series.length).toBe(5);
  });

  it("returns recent closed trades newest first", () => {
    expect(recentTrades(sampleList(), 2).map((t) => t.id)).toEqual(["c", "b"]);
  });

  it("filters by date and range", () => {
    const list = sampleList();
    expect(tradesForDate(list, "2026-11-03").map((t) => t.id)).toEqual(["a"]);
    expect(tradesForRange(list, "2026-11-04", "2026-11-05").map((t) => t.id)).toEqual(["b", "c"]);
    expect(tradesForRange(list, "2026-11-05", "2026-11-04")).toEqual([]);
  });
});
