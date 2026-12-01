<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";
  import { pnlFor, tradesForRange } from "$lib/data/trades";
  import { deleteTrade, tradesForWorkspace } from "$lib/state/trades.svelte";
  import { workspaceState } from "$lib/state/workspaces.svelte";
  import { formatDateTime, formatTradePnl, formatCurrency } from "$lib/utils/format";
  import { todayIso } from "$lib/utils/date";
  import { ui } from "$lib/state/ui.svelte";
  import type { Trade } from "$lib/types";

  const PAGE_SIZE = 10;

  let list = $derived.by(() => {
    const range = ui.range;
    const all = tradesForWorkspace(workspaceState.selectedId);
    if (!range) return all;
    return tradesForRange(all, range.start, range.end);
  });

  let statusFilter = $state<"All" | "Open" | "Closed">("All");
  let query = $derived(ui.search.trim().toLowerCase());

  // Advanced filters
  let filterOpen = $state(false);
  let columnsOpen = $state(false);
  let sideFilter = $state<"All" | "Long" | "Short">("All");
  let setupFilter = $state("All");
  let accountFilter = $state("All");

  let setupOptions = $derived(["All", ...new Set(list.map((t) => t.setup))]);
  let accountOptions = $derived(["All", ...new Set(list.map((t) => t.account))]);
  let hasAdvancedFilters = $derived(sideFilter !== "All" || setupFilter !== "All" || accountFilter !== "All");

  // Column visibility
  let visible = $state({
    date: true,
    side: true,
    size: true,
    entry: true,
    exit: true,
    setup: true,
    duration: true,
    fees: true,
    pnl: true,
  });

  // Pagination
  let page = $state(1);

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
    list
      .filter((t) => statusFilter === "All" || t.status === statusFilter)
      .filter((t) => sideFilter === "All" || t.side === sideFilter)
      .filter((t) => setupFilter === "All" || t.setup === setupFilter)
      .filter((t) => accountFilter === "All" || t.account === accountFilter)
      .filter((t) => matchesQuery(t, query)),
  );

  let pageCount = $derived(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  let currentPage = $derived(Math.min(page, pageCount));
  let paged = $derived(filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE));

  // Return to the first page whenever the result set changes.
  $effect(() => {
    void query;
    void statusFilter;
    void sideFilter;
    void setupFilter;
    void accountFilter;
    page = 1;
  });

  function resetFilters(): void {
    sideFilter = "All";
    setupFilter = "All";
    accountFilter = "All";
  }

  function sidePillClass(side: Trade["side"]): string {
    return side === "Long" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]";
  }

  function pnlColor(pnl: number): string {
    return pnl > 0 ? "text-[var(--tj-accent)]" : "text-[#DC2626]";
  }

  function duration(t: Trade): string {
    const [ey, em, ed] = t.date.split("-").map(Number);
    const [xy, xm, xd] = (t.exitDate ?? t.date).split("-").map(Number);
    const [eh, emin] = t.entryTime.split(":").map(Number);
    const [xh, xmin] = t.exitTime.split(":").map(Number);
    const start = Date.UTC(ey, em - 1, ed, eh, emin);
    const end = Date.UTC(xy, xm - 1, xd, xh, xmin);
    const mins = Math.round((end - start) / 60_000);
    if (mins < 0) return "—";
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    return mins % 60 === 0 ? `${h}h` : `${h}h ${mins % 60}m`;
  }

  function editTrade(t: Trade): void {
    ui.editingTrade = t;
    ui.logTradeOpen = true;
  }

  async function removeTrade(t: Trade): Promise<void> {
    if (!confirm(`Delete the ${t.symbol} trade from ${t.date}? This cannot be undone.`)) return;
    await deleteTrade(t.id);
  }

  function csvCell(value: unknown): string {
    const text = String(value ?? "");
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function exportCsv(): void {
    const headers = [
      "id",
      "symbol",
      "date",
      "exitDate",
      "side",
      "status",
      "size",
      "entryTime",
      "exitTime",
      "entryPrice",
      "exitPrice",
      "fees",
      "setup",
      "account",
      "pnl",
      "notes",
    ];
    const rows = filtered.map((t) => [
      t.id,
      t.symbol,
      t.date,
      t.exitDate ?? t.date,
      t.side,
      t.status,
      t.size,
      t.entryTime,
      t.exitTime,
      t.entryPrice,
      t.exitPrice,
      t.fees,
      t.setup,
      t.account,
      pnlFor(t).toFixed(2),
      t.notes ?? "",
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `trades-${todayIso()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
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
      <!-- Filter -->
      <div class="relative">
        <button
          type="button"
          onclick={() => {
            filterOpen = !filterOpen;
            columnsOpen = false;
          }}
          class="inline-flex items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5 text-[12px] font-medium hover:bg-gray-50 {hasAdvancedFilters ? 'border-[var(--tj-accent)] text-[var(--tj-accent)]' : 'border-[#E5E7EB] text-[#374151]'}"
        >
          <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 3H2l8 9.46a2 2 0 0 0 1.08.1h1.84a2 2 0 0 0 1.08-.1L22 3z" /><path d="M2 3v2a2 2 0 0 0 .59 1.42L8 11.83V21l4-2v-7.17l5.41-5.41A2 2 0 0 0 18 5V3" /></svg>
          Filter
        </button>
        {#if filterOpen}
          <div class="absolute left-0 top-full z-40 mt-2 w-56 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-2xl">
            <label class="block">
              <span class="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-400">Side</span>
              <select class="h-8 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px]" bind:value={sideFilter}>
                <option value="All">All sides</option>
                <option value="Long">Long</option>
                <option value="Short">Short</option>
              </select>
            </label>
            <label class="mt-2 block">
              <span class="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-400">Setup</span>
              <select class="h-8 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px]" bind:value={setupFilter}>
                {#each setupOptions as option (option)}
                  <option value={option}>{option === "All" ? "All setups" : option}</option>
                {/each}
              </select>
            </label>
            <label class="mt-2 block">
              <span class="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-400">Account</span>
              <select class="h-8 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px]" bind:value={accountFilter}>
                {#each accountOptions as option (option)}
                  <option value={option}>{option === "All" ? "All accounts" : option}</option>
                {/each}
              </select>
            </label>
            <button type="button" onclick={resetFilters} class="mt-3 w-full rounded-md border border-[#E5E7EB] px-2.5 py-1.5 text-[11px] font-medium text-gray-600 hover:bg-gray-50">Clear filters</button>
          </div>
        {/if}
      </div>

      <!-- Columns -->
      <div class="relative">
        <button
          type="button"
          onclick={() => {
            columnsOpen = !columnsOpen;
            filterOpen = false;
          }}
          class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
        >
          <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 3v18" /><path d="M3 9h18" /></svg>
          Columns
        </button>
        {#if columnsOpen}
          <div class="absolute right-0 top-full z-40 mt-2 w-44 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-2xl">
            <p class="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Visible columns</p>
            {#each [
              ["date", "Date/Time"],
              ["side", "Side"],
              ["size", "Size"],
              ["entry", "Entry"],
              ["exit", "Exit"],
              ["setup", "Setup"],
              ["duration", "Duration"],
              ["fees", "Fees"],
              ["pnl", "P&L"],
            ] as [key, label] (key)}
              <label class="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[12px] text-gray-600 hover:bg-gray-50">
                <input type="checkbox" class="h-3.5 w-3.5 accent-[var(--tj-accent)]" bind:checked={visible[key as keyof typeof visible]} />
                {label}
              </label>
            {/each}
          </div>
        {/if}
      </div>

      <button type="button" onclick={exportCsv} class="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">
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
            {#if visible.date}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Date/Time</th>{/if}
            {#if visible.side}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Side</th>{/if}
            {#if visible.size}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Size</th>{/if}
            {#if visible.entry}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Entry</th>{/if}
            {#if visible.exit}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Exit</th>{/if}
            {#if visible.setup}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Setup</th>{/if}
            {#if visible.duration}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Duration</th>{/if}
            {#if visible.fees}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">Fees</th>{/if}
            {#if visible.pnl}<th class="px-3 py-2.5 border-b border-[#E5E7EB] text-[10px] font-semibold uppercase tracking-wide text-gray-400">P&amp;L</th>{/if}
            <th class="w-16 px-3 py-2.5 border-b border-[#E5E7EB]"></th>
          </tr>
        </thead>
        <tbody>
          {#each paged as t (t.id)}
            <tr class="bg-white hover:bg-gray-50">
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <input type="checkbox" class="h-3.5 w-3.5 accent-[var(--tj-accent)]" aria-label="Select trade" />
              </td>
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <span class="inline-block rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600">{t.symbol}</span>
              </td>
              {#if visible.date}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{formatDateTime(t.date, t.entryTime)}</td>{/if}
              {#if visible.side}
                <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                  <span class={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${sidePillClass(t.side)}`}>{t.side}</span>
                </td>
              {/if}
              {#if visible.size}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.size}</td>{/if}
              {#if visible.entry}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.entryPrice}</td>{/if}
              {#if visible.exit}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.exitPrice}</td>{/if}
              {#if visible.setup}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{t.setup}</td>{/if}
              {#if visible.duration}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{duration(t)}</td>{/if}
              {#if visible.fees}<td class="border-b border-[#F3F4F6] px-3 py-2.5 text-gray-500">{formatCurrency(t.fees)}</td>{/if}
              {#if visible.pnl}<td class="border-b border-[#F3F4F6] px-3 py-2.5 font-semibold {pnlColor(pnlFor(t))}">{formatTradePnl(pnlFor(t))}</td>{/if}
              <td class="border-b border-[#F3F4F6] px-3 py-2.5">
                <div class="flex items-center justify-end gap-2">
                  <button type="button" aria-label="Edit trade" title="Edit trade" onclick={() => editTrade(t)} class="text-gray-400 hover:text-[var(--tj-accent)]">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
                  </button>
                  <button type="button" aria-label="Delete trade" title="Delete trade" onclick={() => void removeTrade(t)} class="text-gray-400 hover:text-[#DC2626]">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6M14 11v6" /></svg>
                  </button>
                </div>
              </td>
            </tr>
          {:else}
            <tr>
              <td colspan="12" class="px-3 py-10 text-center text-[12px] text-gray-500">
                No trades match the current filters. Use “Log trade” to add your first one.
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3">
      <p class="text-[11px] text-gray-500">
        {filtered.length} trades
        {#if filtered.length > 0}· showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)}{/if}
      </p>
      <div class="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onclick={() => (page = currentPage - 1)}
          class="flex h-6 w-6 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[10px] text-gray-500 disabled:cursor-not-allowed disabled:opacity-40"
        >‹</button>
        {#each Array.from({ length: pageCount }, (_, i) => i + 1) as p (p)}
          <button
            type="button"
            onclick={() => (page = p)}
            class="flex h-6 w-6 items-center justify-center rounded border bg-white text-[10px] {p === currentPage ? 'border-[var(--tj-accent)] font-semibold text-[var(--tj-accent)]' : 'border-[#E5E7EB] text-gray-500'}"
          >{p}</button>
        {/each}
        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage === pageCount}
          onclick={() => (page = currentPage + 1)}
          class="flex h-6 w-6 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[10px] text-gray-500 disabled:cursor-not-allowed disabled:opacity-40"
        >›</button>
      </div>
    </div>
  </Card>
</div>
