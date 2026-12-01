import type { Account, Workspace } from "../types";
import { DEFAULT_WORKSPACE_ID, DEFAULT_WORKSPACE_NAME } from "../constants";
import { tradeState } from "./trades.svelte";

/**
 * Workspace + account state. Workspaces scope both trades and accounts;
 * the selection, workspace list and account list are persisted to
 * localStorage so they survive restarts.
 */

const STORAGE_KEY = "tj-workspaces";

interface Persisted {
  workspaces: Workspace[];
  accounts: Account[];
  selectedId: string;
}

function fresh(): Persisted {
  return {
    workspaces: [{ id: DEFAULT_WORKSPACE_ID, name: DEFAULT_WORKSPACE_NAME }],
    accounts: [],
    selectedId: DEFAULT_WORKSPACE_ID,
  };
}

function isWorkspace(value: unknown): value is Workspace {
  const w = value as Partial<Workspace> | null;
  return !!w && typeof w.id === "string" && typeof w.name === "string";
}

function isAccount(value: unknown): value is Account {
  const a = value as Partial<Account> | null;
  return (
    !!a &&
    typeof a.id === "string" &&
    typeof a.name === "string" &&
    typeof a.broker === "string" &&
    typeof a.balance === "number" &&
    (a.status === "Active" || a.status === "Paused")
  );
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh();
    const saved = JSON.parse(raw) as Partial<Persisted>;
    const workspaces = Array.isArray(saved.workspaces) ? saved.workspaces.filter(isWorkspace) : [];
    if (workspaces.length === 0) return fresh();
    const accounts = (Array.isArray(saved.accounts) ? saved.accounts.filter(isAccount) : []).map((a) => ({
      ...a,
      workspaceId: a.workspaceId || DEFAULT_WORKSPACE_ID,
    }));
    const selectedId =
      typeof saved.selectedId === "string" && workspaces.some((w) => w.id === saved.selectedId)
        ? saved.selectedId
        : workspaces[0].id;
    return { workspaces, accounts, selectedId };
  } catch {
    return fresh();
  }
}

const initial = load();

export const workspaceState = $state<Persisted>({
  workspaces: initial.workspaces,
  accounts: initial.accounts,
  selectedId: initial.selectedId,
});

function persist(): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        workspaces: workspaceState.workspaces,
        accounts: workspaceState.accounts,
        selectedId: workspaceState.selectedId,
      }),
    );
  } catch {
    // localStorage unavailable; keep in-memory only.
  }
}

export function selectWorkspace(id: string): void {
  if (!workspaceState.workspaces.some((w) => w.id === id)) return;
  workspaceState.selectedId = id;
  persist();
}

export function createWorkspace(name: string): Workspace {
  const ws: Workspace = {
    id: `ws-${Date.now().toString(36)}`,
    name: name.trim() || "New workspace",
  };
  workspaceState.workspaces.push(ws);
  workspaceState.selectedId = ws.id;
  persist();
  return ws;
}

export function addAccount(input: { name: string; broker: string; balance?: number }): void {
  const account: Account = {
    id: `acc-${Date.now().toString(36)}`,
    workspaceId: workspaceState.selectedId,
    name: input.name.trim() || "New account",
    broker: input.broker.trim() || "Manual",
    balance: input.balance ?? 0,
    status: "Active",
  };
  workspaceState.accounts.push(account);
  persist();
}

export function removeAccount(id: string): void {
  workspaceState.accounts = workspaceState.accounts.filter((a) => a.id !== id);
  persist();
}

export function selectedWorkspace(): Workspace | undefined {
  return workspaceState.workspaces.find((w) => w.id === workspaceState.selectedId);
}

/** Accounts belonging to one workspace. */
export function accountsForWorkspace(workspaceId: string): Account[] {
  return workspaceState.accounts.filter((a) => a.workspaceId === workspaceId);
}

/** Number of trades recorded in a workspace. */
export function workspaceTradeCount(workspaceId: string): number {
  return tradeState.trades.filter((t) => t.workspaceId === workspaceId).length;
}

/** Number of accounts configured in a workspace. */
export function workspaceAccountCount(workspaceId: string): number {
  return accountsForWorkspace(workspaceId).length;
}
