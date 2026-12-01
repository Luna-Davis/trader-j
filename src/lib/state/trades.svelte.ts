import { invoke } from "@tauri-apps/api/core";
import type { Trade } from "../types";

const LS_KEY = "tj-trades";

/**
 * Source of truth for the trade list. Starts empty and is populated from
 * the SQLite backend (Tauri). In plain-browser mode (no Tauri backend) it
 * falls back to localStorage. No mock data.
 */
export const tradeState = $state<{ trades: Trade[] }>({ trades: [] });

function readLocal(): Trade[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "[]") as Trade[];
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

export async function loadTrades(): Promise<Trade[]> {
  try {
    const rows = (await invoke("list_trades")) as Trade[];
    tradeState.trades = rows;
    return rows;
  } catch {
    tradeState.trades = readLocal();
    return tradeState.trades;
  }
}

export async function saveTrade(t: Trade): Promise<void> {
  try {
    await invoke("save_trade", { trade: t });
    await loadTrades();
  } catch {
    // Not running inside Tauri (or backend unavailable): keep in-memory + localStorage.
    tradeState.trades = [...tradeState.trades, t];
    writeLocal(tradeState.trades);
  }
}
