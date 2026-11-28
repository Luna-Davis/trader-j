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
    winRate,
    wins,
    profitFactor,
  } from "$lib/data/trades";
  import { formatSignedCurrency, formatPercent, formatTradePnl, formatCurrency, formatNumber } from "$lib/utils/format";
  import { ui } from "$lib/state/ui.svelte";
  import type { Trade } from "$lib/types";

  let rangeKey = $state("1M");
  const ranges = ["1W", "1M", "3M", "All"];

  const filteredSeries = $derived.by(() => {
    const list = [...cumulativeSeries];
    if (rangeKey === "1W") return list.slice(-7);
    if (rangeKey === "1M") return list.slice(-30);
    if (rangeKey === "3M") return list.slice(-90);
    return list;
  });

  function sidePillClass(side: Trade["side"]): string {
    return side === "Long" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]";
  }

  function pnlColor(pnl: number): string {
    return pnl > 0 ? "text-[#16A34A]" : "text-[#DC2626]";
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
        <p class="mt-1 text-[22px] font-bold text-[#16A34A]">{formatSignedCurrency(netPnl)}</p>
        <p class="mt-1 text-[10px] text-gray-400">Across {totalTrades} trades</p>
      </div>
    </Card>
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Win rate</p>
        <p class="mt-1 text-[22px] font-bold text-[#111827]">{formatPercent(winRate)}</p>
        <p class="mt-1 text-[10px] text-gray-400">{wins.length} wins · {losses.length} losses</p>
      </div>
    </Card>
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Profit factor</p>
        <p class="mt-1 text-[22px] font-bold text-[#111827]">{formatNumber(profitFactor)}</p>
        <p class="mt-1 text-[10px] text-gray-400">Gross win / gross loss</p>
      </div>
    </Card>
    <Card>
      <div>
        <p class="text-[11px] font-medium text-gray-500">Total trades</p>
        <p class="mt-1 text-[22px] font-bold text-[#111827]">{totalTrades}</p>
        <p class="mt-1 text-[10px] text-gray-400">Closed · {formatNumber(closedTrades.reduce((s, t) => s + t.size, 0))} contracts</p>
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
              onclick={() => (rangeKey = r)}
              class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors {rangeKey === r ? 'bg-white text-[#111827] shadow-sm' : 'text-gray-500'}"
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
            { label: "Wins", value: wins.length, color: "#16A34A" },
            { label: "Losses", value: losses.length, color: "#DC2626" },
          ]}
          centerTop={`${winRate.toFixed(1)}%`}
          centerBottom="win rate"
        />
        <div class="w-full space-y-2">
          <div class="flex items-center justify-between text-[12px]">
            <span class="text-gray-600">Wins</span>
            <span class="font-semibold text-[#16A34A]">{wins.length} trades</span>
          </div>
          <div class="flex items-center justify-between text-[12px]">
            <span class="text-gray-600">Losses</span>
            <span class="font-semibold text-[#DC2626]">{losses.length} trades</span>
          </div>
          <div class="flex items-center justify-between border-t border-[#E5E7EB] pt-2 text-[12px]">
            <span class="text-gray-600">Net P&L</span>
            <span class="font-semibold text-[#111827]">{formatSignedCurrency(netPnl)}</span>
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
          {#each recentTrades(6) as t (t.id)}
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
