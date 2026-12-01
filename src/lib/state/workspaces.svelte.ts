import type { Account, Workspace } from "../types";
import { accounts as seedAccounts, workspaces as seedWorkspaces } from "../data/trades";

/**
 * Workspace + account state. Workspaces can be selected and created;
 * accounts can be added and removed. Shared reactively across the
 * workspace switcher and Workspaces screen.
 */
export const workspaceState = $state<{
  list: Workspace[];
  accounts: Account[];
  selectedId: string;
}>({
  list: seedWorkspaces.map((w) => ({ ...w })),
  accounts: seedAccounts.map((a) => ({ ...a })),
  selectedId: seedWorkspaces.find((w) => w.active)?.id ?? seedWorkspaces[0]?.id ?? "ws-personal",
});

export function selectWorkspace(id: string): void {
  workspaceState.selectedId = id;
}

export function createWorkspace(name: string): Workspace {
  const ws: Workspace = {
    id: `ws-${Date.now()}`,
    name: name.trim() || "New workspace",
    accounts: 0,
    trades: 0,
  };
  workspaceState.list.push(ws);
  workspaceState.selectedId = ws.id;
  return ws;
}

export function addAccount(account: Account): void {
  workspaceState.accounts.push({ ...account });
}

export function removeAccount(id: string): void {
  workspaceState.accounts = workspaceState.accounts.filter((a) => a.id !== id);
}

export function selectedWorkspace(): Workspace | undefined {
  return workspaceState.list.find((w) => w.id === workspaceState.selectedId);
}
