<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";
  import { pnlFor, tradesForRange } from "$lib/data/trades";
  import { tradeState } from "$lib/state/trades.svelte";
  import { formatDateTime, formatTradePnl, formatCurrency } from "$lib/utils/format";
  import { ui } from "$lib/state/ui.svelte";
  import type { Trade } from "$lib/types";

  let list = $derived.by(() => {
    const range = ui.range;
    const all = tradeState.trades;
    if (!range) return all;
    return tradesForRange(all, range.start, range.end);
  });
  let statusFilter = $state<"All" | "Open" | "Closed">("All");

  let query = $derived(ui.search.trim().toLowerCase());

  function matchesQuery(t: Trade, q: string): boolean {
    if (!q) return true;
    return (
      t.symbol.toLowerCase().includes(q) ||
      t.setup.toLowerCase().includes(q) ||
      t.side.toLowerCase().includes(q) ||
      t.account.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      (t.notes?.toLowerCase().includes(q) ?? false) ||
      String(t.entryPrice).includes(q) ||
      String(t.exitPrice).includes(q)
    );
  }

  const filtered = $derived(
    (statusFilter === "All" ? list : list.filter((t) => t.status === statusFilter)).filter((t) => matchesQuery(t, query)),
  );

  function sidePillClass(side: Trade["side"]): string {
    return side === "Long" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]";
  }

  function pnlColor(pnl: number): string {
    return pnl > 0 ? "text-[var(--tj-accent)]" : "text-[#DC2626]";
  }

  function duration(t: Trade): string {
    const [eh, em] = t.entryTime.split(":").map(Number);
    const [xh, xm] = t.exitTime.split(":").map(Number);
    const mins = xh * 60 + xm - (eh * 60 + em);
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    return mins % 60 === 0 ? `${h}h` : `${h}h ${mins % 60}m`;
  }
</script>

<div class="flex flex-col gap-4">
  <!-- Header -->
  <div class="flex items-end justify-between">
    <div>
      <h1 class="text-[18px] font-semibold text-[#111827]">Trade journal</h1>
      <p class="mt-0.5 text-[12px] text-gray-500">Every trade you took, searchable and filterable.</p>
    </div>
  </div>

  <!-- Toolbar -->
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-1 rounded-full bg-gray-100 p-0.5">
      {#each ["All", "Open", "Closed"] as s (s)}
        <button
          type="button"
          onclick={() => (statusFilter = s as "All" | "Open" | "Closed")}
          class="rounded-full px-3 py-1 text-[12px] font-semibold transition-colors {statusFilter === s ? 'bg-white text-[#111827] shadow-sm' : 'text-gray-500'}"
        >
          {s}
        </button>
      {/each}
    </div>
    <div class="flex items-center gap-2">
      <button type="button" class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">
        <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 3H2l8 9.46a2 2 0 0 0 1.08.1h8a2 2 0 0 0 2 1.64l8 9.46V19a2 2 0 0 1-2 2z" /></svg>
        Filter
      </button>
      <button type="button" class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">
        <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 3v18" /><path d="M3 9h18" /></svg>
        Columns
      </button>
      <button type="button" class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">
        <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
        Export
      </button>
    </div>
  </div>

  <!-- Table card -->
  <Card>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-[12px]">
        <thead>
          <tr class="bg-gray-50">
            <th class="w-8 px-3 py-2.5 border-b border-[#E5E7EB]"></th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Symbol</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Date/Time</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Side</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Size</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Entry</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Exit</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Setup</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Duration</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Fees</th>
            <th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">P&amp;L</th>
            <th class="w-10 px-3 py-2.5 border-b border-[#E5E7EB]"></th>
          </tr>
        </thead>
        <tbody>
          {#each filtered as t (t.id)}
            <tr class="bg-white hover:bg-gray-50">
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <input type="checkbox" class="h-3.5 w-3.5 accent-[var(--tj-accent)]" />
              </td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <span class="inline-block rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600">{t.symbol}</span>
              </td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{formatDateTime(t.date, t.entryTime)}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <span class={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${sidePillClass(t.side)}`}>{t.side}</span>
              </td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.size}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.entryPrice}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.exitPrice}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.setup}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{duration(t)}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{formatCurrency(t.fees)}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5 font-semibold {pnlColor(pnlFor(t))}">{formatTradePnl(pnlFor(t))}</td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <button type="button" aria-label="Delete trade" class="text-gray-400 hover:text-[#111827]">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
                </button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3">
      <p class="text-[11px] text-gray-500">{filtered.length} trades</p>
      <div class="flex items-center gap-1">
        <button type="button" class="flex h-6 w-6 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[10px] text-gray-500">1</button>
        <button type="button" class="flex h-6 w-6 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[10px] text-gray-500">2</button>
        <button type="button" class="flex h-6 w-6 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[10px] text-gray-500">3</button>
      </div>
    </div>
  </Card>
</div>
