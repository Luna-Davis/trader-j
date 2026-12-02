import { invoke, isTauri } from "@tauri-apps/api/core";
import type { Trade } from "../types";
import { DEFAULT_WORKSPACE_ID } from "../constants";
import { shiftDays } from "../utils/date";
import { inferContractSize } from "../utils/instruments";

const LS_KEY = "tj-trades";

/**
 * Source of truth for the trade list. Populated from the SQLite backend
 * (Tauri). In plain-browser mode (no Tauri backend) it falls back to
 * localStorage. No mock data.
 */
export const tradeState = $state<{ trades: Trade[]; error: string | null }>({
  trades: [],
  error: null,
});

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Trades created before workspace scoping existed belong to the default workspace. */
function positive(value: number | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

/**
 * Fill in fields introduced after a trade was saved: workspace scoping, the
 * close date (legacy rows only had one date) and the instrument multiplier
 * that turns a price move into account-currency P&L.
 */
function normalize(t: Trade): Trade {
  // Contract size is a property of the symbol. FX rate is left unset unless
  // explicitly overridden, so P&L re-derives it from the current base currency.
  const contractSize = positive(t.contractSize) ?? inferContractSize(t.symbol);
  const fxRate = positive(t.fxRate);

  // The key R-multiple rule: preserve the stop recorded at entry. Older rows
  // only have `stopLoss`, so use it as the initial value.
  const initialStopLoss = positive(t.initialStopLoss) ?? positive(t.stopLoss);

  // A close time earlier than the open time means the trade ran overnight.
  // Roll the close date forward, even if a same-day exit date was supplied.
  let exitDate = t.exitDate || t.date;
  if (t.exitTime < t.entryTime && exitDate === t.date) {
    exitDate = shiftDays(t.date, 1);
  }

  return {
    ...t,
    workspaceId: t.workspaceId || DEFAULT_WORKSPACE_ID,
    exitDate,
    contractSize,
    fxRate,
    initialStopLoss,
  };
}

function readLocal(): Trade[] {
  try {
    return (JSON.parse(localStorage.getItem(LS_KEY) ?? "[]") as Trade[]).map(normalize);
  } catch {
    return [];
  }
}

function writeLocal(list: Trade[]): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {
    // localStorage unavailable
  }
}

/** Upsert by id so re-saving a locally-stored trade never duplicates it. */
function localUpsert(list: Trade[], trade: Trade): Trade[] {
  const index = list.findIndex((t) => t.id === trade.id);
  if (index === -1) return [...list, trade];
  const next = [...list];
  next[index] = trade;
  return next;
}

export async function loadTrades(): Promise<Trade[]> {
  try {
    const rows = (await invoke("list_trades")) as Trade[];
    tradeState.trades = rows.map(normalize);
    tradeState.error = null;
  } catch (error) {
    if (isTauri()) {
      // A live backend failed: keep the current list instead of silently
      // substituting localStorage (which would hide the failure and desync).
      tradeState.error = `Could not load trades: ${errorMessage(error)}`;
    } else {
      // Plain-browser mode: no Tauri backend, so use localStorage.
      tradeState.trades = readLocal();
    }
  }
  return tradeState.trades;
}

export async function saveTrade(trade: Trade): Promise<void> {
  const next = normalize(trade);
  try {
    await invoke("save_trade", { trade: next });
    await loadTrades();
  } catch (error) {
    if (isTauri()) {
      tradeState.error = `Could not save the trade: ${errorMessage(error)}`;
      throw error;
    }
    // Plain-browser mode: keep in-memory + localStorage.
    tradeState.trades = localUpsert(tradeState.trades, next);
    writeLocal(tradeState.trades);
  }
}

export async function updateTrade(trade: Trade): Promise<void> {
  const next = normalize(trade);
  try {
    await invoke("update_trade", { trade: next });
    await loadTrades();
  } catch (error) {
    if (isTauri()) {
      tradeState.error = `Could not save the trade: ${errorMessage(error)}`;
      throw error;
    }
    tradeState.trades = localUpsert(tradeState.trades, next);
    writeLocal(tradeState.trades);
  }
}

export async function deleteTrade(id: string): Promise<void> {
  try {
    await invoke("delete_trade", { id });
    await loadTrades();
  } catch (error) {
    if (isTauri()) {
      tradeState.error = `Could not delete the trade: ${errorMessage(error)}`;
      throw error;
    }
    tradeState.trades = tradeState.trades.filter((t) => t.id !== id);
    writeLocal(tradeState.trades);
  }
}

/** Trades belonging to one workspace (reactive when read inside a $derived). */
export function tradesForWorkspace(workspaceId: string, list: Trade[] = tradeState.trades): Trade[] {
  return list.filter((t) => t.workspaceId === workspaceId);
}
