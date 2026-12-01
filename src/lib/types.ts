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
  size: number;
  fees: number;
  /** Units per size unit (1 lot = 100,000 for FX, 100 for gold). */
  contractSize?: number;
  /** Quote-currency to base-currency conversion at close. */
  fxRate?: number;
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
