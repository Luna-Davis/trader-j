import { invoke } from "@tauri-apps/api/core";
import type { Trade } from "../types";
import { DEFAULT_WORKSPACE_ID } from "../constants";

const LS_KEY = "tj-trades";

/**
 * Source of truth for the trade list. Populated from the SQLite backend
 * (Tauri). In plain-browser mode (no Tauri backend) it falls back to
 * localStorage. No mock data.
 */
export const tradeState = $state<{ trades: Trade[] }>({ trades: [] });

/** Trades created before workspace scoping existed belong to the default workspace. */
function normalize(t: Trade): Trade {
  return { ...t, workspaceId: t.workspaceId || DEFAULT_WORKSPACE_ID };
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
  } catch {
    tradeState.trades = readLocal();
  }
  return tradeState.trades;
}

export async function saveTrade(trade: Trade): Promise<void> {
  const next = normalize(trade);
  try {
    await invoke("save_trade", { trade: next });
    await loadTrades();
  } catch {
    // Not running inside Tauri (or backend unavailable): keep in-memory + localStorage.
    tradeState.trades = localUpsert(tradeState.trades, next);
    writeLocal(tradeState.trades);
  }
}

export async function updateTrade(trade: Trade): Promise<void> {
  const next = normalize(trade);
  try {
    await invoke("update_trade", { trade: next });
    await loadTrades();
  } catch {
    tradeState.trades = localUpsert(tradeState.trades, next);
    writeLocal(tradeState.trades);
  }
}

export async function deleteTrade(id: string): Promise<void> {
  try {
    await invoke("delete_trade", { id });
    await loadTrades();
  } catch {
    tradeState.trades = tradeState.trades.filter((t) => t.id !== id);
    writeLocal(tradeState.trades);
  }
}

/** Trades belonging to one workspace (reactive when read inside a $derived). */
export function tradesForWorkspace(workspaceId: string, list: Trade[] = tradeState.trades): Trade[] {
  return list.filter((t) => t.workspaceId === workspaceId);
}
