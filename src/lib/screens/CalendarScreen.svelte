<script lang="ts">
  import { closedTrades, tradesForDate, pnlFor } from "$lib/data/trades";
  import { tradesForWorkspace } from "$lib/state/trades.svelte";
  import { workspaceState } from "$lib/state/workspaces.svelte";
  import { ui } from "$lib/state/ui.svelte";
  import { formatSignedCurrency } from "$lib/utils/format";
  import { monthParts, todayIso } from "$lib/utils/date";

  // Only realised (closed) trades contribute to daily P&L, matching Overview
  // and Analytics; open trades have no result yet.
  let list = $derived(closedTrades(tradesForWorkspace(workspaceState.selectedId)));

  const initialMonth = monthParts(todayIso());
  let viewYear = $state(initialMonth.year);
  let viewMonth = $state(initialMonth.month);
  let selectedIso = $state(todayIso());

  let monthName = $derived(new Date(viewYear, viewMonth - 1, 1).toLocaleString("en-US", { month: "long" }));
  let monthKey = $derived(String(viewMonth).padStart(2, "0"));

  let cells = $derived.by(() => {
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();
    const arr: (string | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(`${viewYear}-${monthKey}-${String(d).padStart(2, "0")}`);
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  });

  const selectedTrades = $derived(tradesForDate(list, selectedIso));
  const selectedPnl = $derived(selectedTrades.reduce((sum, t) => sum + pnlFor(t), 0));
  const selectedWins = $derived(selectedTrades.filter((t) => pnlFor(t) > 0).length);

  function pnlColor(pnl: number): string {
    return pnl > 0 ? "text-[var(--tj-accent)]" : "text-[#DC2626]";
  }

  function prevMonth(): void {
    if (viewMonth === 1) {
      viewMonth = 12;
      viewYear -= 1;
    } else {
      viewMonth -= 1;
    }
    selectedIso = `${viewYear}-${String(viewMonth).padStart(2, "0")}-01`;
  }

  function nextMonth(): void {
    if (viewMonth === 12) {
      viewMonth = 1;
      viewYear += 1;
    } else {
      viewMonth += 1;
    }
    selectedIso = `${viewYear}-${String(viewMonth).padStart(2, "0")}-01`;
  }
</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Calendar</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">See how each trading day contributed to your P&L.</p>
  </div>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <!-- Month grid -->
    <div class="rounded-xl border border-[#E5E7EB] bg-white p-4 lg:col-span-2">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-[14px] font-semibold text-[#111827]">{monthName} {viewYear}</h2>
        <div class="flex items-center gap-1">
          <button type="button" aria-label="Previous month" onclick={prevMonth} class="rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-[12px] font-medium text-[#374151] hover:bg-gray-50">‹</button>
          <button type="button" aria-label="Next month" onclick={nextMonth} class="rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-[12px] font-medium text-[#374151] hover:bg-gray-50">›</button>
        </div>
      </div>
      <div class="grid grid-cols-7 gap-y-0.5">
        {#each ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as d (d)}
          <div class="py-1 text-center text-[10px] font-semibold text-gray-400">{d}</div>
        {/each}
        {#each cells as cell, i (i)}
          {#if cell}
            {@const t = tradesForDate(list, cell)}
            {@const dayPnl = t.reduce((s, x) => s + pnlFor(x), 0)}
            <button
              type="button"
              onclick={() => (selectedIso = cell)}
              class="flex h-12 flex-col items-center justify-center rounded-md border text-[11px] font-medium transition-colors hover:bg-gray-50
                {cell === selectedIso
                  ? 'border-[var(--tj-accent)] bg-white text-[#111827]'
                  : t.length > 0
                    ? dayPnl > 0
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FEE2E2] text-[#B91C1C]'
                    : 'border border-transparent bg-white text-[#374151]'}"
            >
              <span>{cell.split("-")[2]}</span>
              {#if t.length > 0}
                <span class="max-w-full truncate text-[8px] font-semibold sm:text-[9px] {pnlColor(dayPnl)}">{formatSignedCurrency(dayPnl)}</span>
              {/if}
            </button>
          {:else}
            <div class="h-12"></div>
          {/if}
        {/each}
      </div>
    </div>

    <!-- Day detail -->
    <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <h2 class="text-[14px] font-semibold text-[#111827]">{new Date(selectedIso + "T12:00:00").toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric" })}</h2>
      <p class="mt-1 text-[20px] font-bold text-[var(--tj-accent)]">{formatSignedCurrency(selectedPnl)}</p>
      <div class="mt-4 space-y-2 border-t border-[#E5E7EB] pt-3 text-[12px]">
        <div class="flex items-center justify-between">
          <span class="text-gray-500">Trades</span>
          <span class="font-semibold text-[#111827]">{selectedTrades.length}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-gray-500">Wins</span>
          <span class="font-semibold text-[var(--tj-accent)]">{selectedWins}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-gray-500">Net P&amp;L</span>
          <span class="font-semibold text-[#111827]">{formatSignedCurrency(selectedPnl)}</span>
        </div>
      </div>

      <div class="mt-4">
        <p class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400">Trades on this day</p>
        <div class="space-y-2">
          {#each selectedTrades as t (t.id)}
            <div class="flex items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] px-3 py-2 text-[12px]">
              <span class="min-w-0 truncate font-semibold text-[#111827]">{t.symbol}</span>
              <span class={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${t.side === "Long" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}>{t.side}</span>
              <span class={`font-semibold ${pnlColor(pnlFor(t))}`}>{formatSignedCurrency(pnlFor(t))}</span>
            </div>
          {/each}
        </div>
        <button type="button" class="mt-3 inline-block text-left text-[12px] font-semibold text-[var(--tj-accent)] hover:underline" onclick={() => { ui.screen = "journal"; ui.search = ""; }}>View in journal</button>
      </div>
    </div>
  </div>
</div>
