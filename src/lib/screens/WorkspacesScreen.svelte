<script lang="ts">
  import { accounts, workspaces } from "$lib/data/trades";
  import { formatCurrency } from "$lib/utils/format";

  let selectedWorkspace = $state("ws-personal");

  function select(id: string): void {
    selectedWorkspace = id;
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
      {#each workspaces as w (w.id)}
        <button
          type="button"
          onclick={() => select(w.id)}
          class="relative rounded-xl border bg-white p-4 text-left transition-colors {selectedWorkspace === w.id ? 'border-[#16A34A] ring-2 ring-[#16A34A]/30' : 'border-[#E5E7EB] hover:border-[#9CA3AF]'}"
        >
          {#if w.active}
            <span class="absolute right-3 top-3 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">Active</span>
          {/if}
          <p class="text-[14px] font-semibold text-[#111827]">{w.name}</p>
          <p class="mt-1 text-[11px] text-gray-500">{w.accounts} accounts · {w.trades} trades</p>
        </button>
      {/each}
      <div class="rounded-xl border border-dashed border-[#9CA3AF] bg-[#F9FAFB] p-4">
        <p class="text-[14px] font-semibold text-[#111827]">New workspace</p>
        <p class="mt-1 text-[11px] text-gray-500">Spin up a clean space for a new strategy.</p>
        <button type="button" class="mt-3 rounded-md bg-[#16A34A] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">Create workspace</button>
      </div>
    </div>
  </div>

  <!-- Accounts -->
  <div>
    <div class="flex items-center justify-between">
      <h2 class="text-[13px] font-semibold text-[#111827]">Accounts in Personal workspace</h2>
      <button type="button" class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">
        <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14" /></svg>
        Add account
      </button>
    </div>
    <div class="mt-3 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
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
                <button type="button" aria-label="Remove account" class="text-gray-400 hover:text-[#111827]">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
                </button>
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
    <button type="button" class="ml-2 text-left text-[12px] font-semibold text-[#16A34A] hover:underline">Read more</button>
  </div>
</div>
