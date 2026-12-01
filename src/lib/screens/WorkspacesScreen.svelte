<script lang="ts">
  import { formatCurrency } from "$lib/utils/format";
  import { ui } from "$lib/state/ui.svelte";
  import {
    accountsForWorkspace,
    addAccount,
    createWorkspace,
    removeAccount,
    selectWorkspace,
    selectedWorkspace,
    workspaceAccountCount,
    workspaceState,
    workspaceTradeCount,
  } from "$lib/state/workspaces.svelte";

  let selected = $derived(workspaceState.selectedId);
  let accounts = $derived(accountsForWorkspace(workspaceState.selectedId));

  let newWorkspaceName = $state("");
  let addAccountOpen = $state(false);
  let accountName = $state("");
  let accountBroker = $state("");

  function makeWorkspace(): void {
    createWorkspace(newWorkspaceName || "New workspace");
    newWorkspaceName = "";
  }

  function makeAccount(): void {
    addAccount({
      name: accountName.trim() || "New account",
      broker: accountBroker.trim() || "Manual",
    });
    accountName = "";
    accountBroker = "";
    addAccountOpen = false;
  }
</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Workspaces</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">Separate strategies, separate journals.</p>
  </div>

  <!-- Your workspaces -->
  <div>
    <h2 class="text-[13px] font-semibold text-[#111827]">Your workspaces</h2>
    <div class="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
      {#each workspaceState.workspaces as w (w.id)}
        <button
          type="button"
          onclick={() => selectWorkspace(w.id)}
          class="relative rounded-xl border bg-white p-4 text-left transition-colors {selected === w.id ? 'border-[var(--tj-accent)] ring-2 ring-[var(--tj-accent)]/30' : 'border-[#E5E7EB] hover:border-[#9CA3AF]'}"
        >
          {#if selected === w.id}
            <span class="absolute right-3 top-3 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">Active</span>
          {/if}
          <p class="text-[14px] font-semibold text-[#111827]">{w.name}</p>
          <p class="mt-1 text-[11px] text-gray-500">{workspaceAccountCount(w.id)} accounts · {workspaceTradeCount(w.id)} trades</p>
        </button>
      {/each}
      <div class="rounded-xl border border-dashed border-[#9CA3AF] bg-[#F9FAFB] p-4">
        <p class="text-[14px] font-semibold text-[#111827]">New workspace</p>
        <p class="mt-1 text-[11px] text-gray-500">Spin up a clean space for a new strategy.</p>
        <input type="text" placeholder="Workspace name" class="mt-3 w-full rounded-md border border-[#E5E7EB] px-2.5 py-1.5 text-[12px] outline-none focus:border-[var(--tj-accent)]" bind:value={newWorkspaceName} />
        <button type="button" onclick={makeWorkspace} class="mt-2 rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">Create workspace</button>
      </div>
    </div>
  </div>

  <!-- Accounts -->
  <div>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-[13px] font-semibold text-[#111827]">Accounts in {selectedWorkspace()?.name ?? "workspace"}</h2>
      <button type="button" onclick={() => (addAccountOpen = !addAccountOpen)} class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">
        <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14" /></svg>
        Add account
      </button>
    </div>

    {#if addAccountOpen}
      <div class="mt-3 flex flex-wrap items-end gap-2 rounded-xl border border-[#E5E7EB] bg-white p-3">
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Account name</span>
          <input type="text" class="h-9 rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)]" bind:value={accountName} />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Broker/Type</span>
          <input type="text" class="h-9 rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)]" bind:value={accountBroker} />
        </label>
        <button type="button" onclick={makeAccount} class="h-9 rounded-md bg-[var(--tj-accent)] px-3 text-[12px] font-semibold text-white hover:bg-[#15803D]">Add</button>
      </div>
    {/if}

    <div class="mt-3 overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
      <table class="w-full text-left text-[12px]">
        <thead>
          <tr class="bg-gray-50">
            <th class="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Account name</th>
            <th class="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Broker/Type</th>
            <th class="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Balance</th>
            <th class="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Status</th>
            <th class="w-16 px-4 py-2.5"></th>
          </tr>
        </thead>
        <tbody>
          {#each accounts as a (a.id)}
            <tr class="border-t border-[#F3F4F6]">
              <td class="px-4 py-2.5 font-medium text-[#111827]">{a.name}</td>
              <td class="px-4 py-2.5 text-gray-500">{a.broker}</td>
              <td class="px-4 py-2.5 text-gray-500">{formatCurrency(a.balance)}</td>
              <td class="px-4 py-2.5">
                <span class="inline-block rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">{a.status}</span>
              </td>
              <td class="px-4 py-2.5 text-right">
                <button type="button" aria-label="Remove account" onclick={() => removeAccount(a.id)} class="text-gray-400 hover:text-[#DC2626]">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6M14 11v6" /></svg>
                </button>
              </td>
            </tr>
          {:else}
            <tr class="border-t border-[#F3F4F6]">
              <td colspan="5" class="px-4 py-10 text-center text-[12px] text-gray-500">
                No accounts in this workspace yet. Add one to assign trades to it.
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <!-- Callout -->
  <div class="rounded-xl border border-[#E5E7EB] bg-white p-4">
    <p class="text-[12px] text-gray-600">Trial workspaces: a clean slate, never live.</p>
    <button type="button" class="ml-2 text-left text-[12px] font-semibold text-[var(--tj-accent)] hover:underline" onclick={() => (ui.screen = "help")}>Read more</button>
  </div>
</div>
