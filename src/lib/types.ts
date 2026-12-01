export type Side = "Long" | "Short";

export type TradeStatus = "Open" | "Closed";

export interface Trade {
  id: string;
  /** Workspace this trade belongs to. */
  workspaceId: string;
  symbol: string;
  side: Side;
  setup: string;
  status: TradeStatus;
  /** ISO date, e.g. "2026-11-03" */
  date: string;
  /** ISO date the trade was closed; may be the next day for overnight trades. */
  exitDate?: string;
  /** 24h "HH:mm" */
  entryTime: string;
  /** 24h "HH:mm" */
  exitTime: string;
  entryPrice: number;
  exitPrice: number;
  /** Lots / contracts / shares. */
  size: number;
  /** Total costs entered in the UI (positive). Used when `commission` is unset. */
  fees: number;
  /**
   * Units per size unit. A standard FX lot is 100,000; Mini/Micro/Nano scale
   * by 0.1/0.01/0.001. Derived from the selected lot type in the UI.
   */
  contractSize?: number;
  /** Quote-currency to base-currency conversion at close. */
  fxRate?: number;
  /** Optional pair used to derive the conversion, e.g. "AUDUSD". */
  conversionPair?: string;
  /** Price of `conversionPair` at the close. */
  conversionPrice?: number;
  /** Signed swap in account currency (negative = cost). */
  swap?: number;
  /** Signed commission in account currency (negative = cost). */
  commission?: number;
  /** Stop loss recorded when the trade was opened. */
  initialStopLoss?: number;
  /** Broker ticket / order id, when imported. */
  ticket?: string;
  /** Session label, e.g. "London"; derived from entry time when unset. */
  session?: string;
  stopLoss?: number;
  takeProfit?: number;
  account: string;
  notes?: string;
}

export interface CumulativePoint {
  /** Short human label, e.g. "Nov 3" */
  label: string;
  /** Cumulative P&L in USD */
  value: number;
}

export interface Workspace {
  id: string;
  name: string;
}

export interface Account {
  id: string;
  /** Workspace this account belongs to. */
  workspaceId: string;
  name: string;
  broker: string;
  balance: number;
  status: "Active" | "Paused";
}

export type ScreenId =
  | "overview"
  | "journal"
  | "analytics"
  | "calendar"
  | "settings"
  | "help"
  | "workspaces";

export interface Profile {
  username: string;
  traderType: string;
}

export interface DateRange {
  preset: string;
  start: string;
  end: string;
}
