<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";
  import AreaChart from "$lib/components/charts/AreaChart.svelte";
  import DonutChart from "$lib/components/charts/DonutChart.svelte";
  import {
    closedTrades,
    cumulativeSeries,
    losses,
    netPnl,
    pnlFor,
    recentTrades,
    totalTrades,
    tradesForRange,
    winRate,
    wins,
    profitFactor,
  } from "$lib/data/trades";
  import { tradeState } from "$lib/state/trades.svelte";
  import { formatSignedCurrency, formatPercent, formatTradePnl, formatCurrency, formatNumber } from "$lib/utils/format";
  import { ui } from "$lib/state/ui.svelte";
  import type { Trade } from "$lib/types";

  let list = $derived(tradeState.trades);

  let scopedList = $derived.by(() => {
    const range = ui.range;
    if (!range) return list;
    return tradesForRange(list, range.start, range.end);
  });

  let closed = $derived(closedTrades(scopedList));
  let winsList = $derived(wins(scopedList));
  let lossesList = $derived(losses(scopedList));
  let net = $derived(netPnl(scopedList));
  let winRatePct = $derived(winRate(scopedList));
  let profitFactorValue = $derived(profitFactor(scopedList));
  let totalTradesCount = $derived(totalTrades(scopedList));
  const ranges = ["1W", "1M", "3M", "All"];

  let latestTradeDate = $derived.by(() => {
    let latest = "2026-11-23";
    for (const t of list) {
      if (t.date > latest) latest = t.date;
    }
    return latest;
  });

  function shiftDays(iso: string, days: number): string {
    const d = new Date(`${iso}T12:00:00`);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function applyChip(r: string): void {
    if (r === "All") {
      ui.range = null;
      return;
    }
    const end = latestTradeDate;
    const start = r === "1W" ? shiftDays(end, -6) : r === "1M" ? shiftDays(end, -29) : shiftDays(end, -89);
    ui.range = { start, end };
  }

  function chipIsActive(r: string): boolean {
    if (r === "All") return ui.range === null;
    const end = latestTradeDate;
    const start = r === "1W" ? shiftDays(end, -6) : r === "1M" ? shiftDays(end, -29) : shiftDays(end, -89);
    const range = ui.range;
    return !!range && range.start === start && range.end === end;
  }

  const filteredSeries = $derived([...cumulativeSeries(scopedList)]);

  function sidePillClass(side: Trade["side"]): string {
    return side === "Long" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]";
  }

  function pnlColor(pnl: number): string {
    return pnl > 0 ? "text-[var(--tj-accent)]" : "text-[#DC2626]";
  }
</script>

<div class="flex flex-col gap-4">
  <!-- Header -->
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Trading overview</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">A snapshot of your performance</p>
  </div>

  <!-- Row 1: KPIs -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Net P&L</p>
        <p class="mt-1 text-[22px] font-bold text-[var(--tj-accent)]">{formatSignedCurrency(net)}</p>
        <p class="mt-1 text-[10px] text-gray-400">Across {totalTradesCount} trades</p>
      </div>
    </Card>
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Win rate</p>
        <p class="mt-1 text-[22px] font-bold text-[#111827]">{formatPercent(winRatePct)}</p>
        <p class="mt-1 text-[10px] text-gray-400">{winsList.length} wins · {lossesList.length} losses</p>
      </div>
    </Card>
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Profit factor</p>
        <p class="mt-1 text-[22px] font-bold text-[#111827]">{formatNumber(profitFactorValue)}</p>
        <p class="mt-1 text-[10px] text-gray-400">Gross win / gross loss</p>
      </div>
    </Card>
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Total trades</p>
        <p class="mt-1 text-[22px] font-bold text-[#111827]">{totalTradesCount}</p>
        <p class="mt-1 text-[10px] text-gray-400">Closed · {formatNumber(closed.reduce((s, t) => s + t.size, 0))} contracts</p>
      </div>
    </Card>
  </div>

  <!-- Row 2: chart + outcomes -->
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <Card title="Cumulative P&L" class="lg:col-span-2">
      <div class="flex items-center justify-between pb-2">
        <p class="text-[11px] text-gray-400">Account equity curve</p>
        <div class="flex rounded-full bg-gray-100 p-0.5">
          {#each ranges as r (r)}
            <button
              type="button"
              onclick={() => applyChip(r)}
              class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors {chipIsActive(r) ? 'bg-white text-[#111827] shadow-sm' : 'text-gray-500'}"
            >
              {r}
            </button>
          {/each}
        </div>
      </div>
      <AreaChart data={filteredSeries} />
    </Card>

    <Card title="Trade outcomes">
      <div class="flex flex-col items-center gap-4">
        <DonutChart
          segments={[
            { label: "Wins", value: winsList.length, color: "var(--tj-accent)" },
            { label: "Losses", value: lossesList.length, color: "#DC2626" },
          ]}
          centerTop={`${winRatePct.toFixed(1)}%`}
          centerBottom="win rate"
        />
        <div class="w-full space-y-2">
          <div class="flex items-center justify-between text-[12px]">
            <span class="text-gray-600">Wins</span>
            <span class="font-semibold text-[var(--tj-accent)]">{winsList.length} trades</span>
          </div>
          <div class="flex items-center justify-between text-[12px]">
            <span class="text-gray-600">Losses</span>
            <span class="font-semibold text-[#DC2626]">{lossesList.length} trades</span>
          </div>
          <div class="flex items-center justify-between border-t border-[#E5E7EB] pt-2 text-[12px]">
            <span class="text-gray-600">Net P&L</span>
            <span class="font-semibold text-[#111827]">{formatSignedCurrency(net)}</span>
          </div>
        </div>
      </div>
    </Card>
  </div>

  <!-- Row 3: Recent trades -->
  <Card title="Recent trades" actionLabel="View all" onAction={() => (ui.screen = "journal")}>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-[12px]">
        <thead>
          <tr class="border-b border-[#E5E7EB] text-[10px] uppercase tracking-wide text-gray-400">
            <th class="py-2 pr-4 font-medium">Symbol</th>
            <th class="py-2 pr-4 font-medium">Date</th>
            <th class="py-2 pr-4 font-medium">Side</th>
            <th class="py-2 pr-4 font-medium">Size</th>
            <th class="py-2 pr-4 font-medium">Entry</th>
            <th class="py-2 pr-4 font-medium">Exit</th>
            <th class="py-2 pr-4 font-medium">P&amp;L</th>
            <th class="py-2 font-medium">Setup</th>
          </tr>
        </thead>
        <tbody>
          {#each recentTrades(list, 6) as t (t.id)}
            <tr class="border-b border-[#F3F4F6] last:border-0">
              <td class="py-2.5 pr-4">
                <span class="inline-block rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600">{t.symbol}</span>
              </td>
              <td class="py-2.5 pr-4 text-gray-500">{t.date}</td>
              <td class="py-2.5 pr-4">
                <span class={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${sidePillClass(t.side)}`}>{t.side}</span>
              </td>
              <td class="py-2.5 pr-4 text-gray-500">{t.size}</td>
              <td class="py-2.5 pr-4 text-gray-500">{t.entryPrice}</td>
              <td class="py-2.5 pr-4 text-gray-500">{t.exitPrice}</td>
              <td class={`py-2.5 pr-4 font-semibold ${pnlColor(pnlFor(t))}`}>{formatTradePnl(pnlFor(t))}</td>
              <td class="py-2.5 text-gray-500">{t.setup}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </Card>
</div>
