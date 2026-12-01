<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";
  import AreaChart from "$lib/components/charts/AreaChart.svelte";
  import BarChart from "$lib/components/charts/BarChart.svelte";
  import { cumulativeSeries, losses, netPnl, pnlBySetup, pnlByWeekday, pnlFor, totalTrades, tradesForRange, winRate, wins } from "$lib/data/trades";
  import { tradesForWorkspace } from "$lib/state/trades.svelte";
  import { workspaceState } from "$lib/state/workspaces.svelte";
  import { ui } from "$lib/state/ui.svelte";
  import { formatPercent, formatSignedCurrency } from "$lib/utils/format";

  let list = $derived.by(() => {
    const range = ui.range;
    const all = tradesForWorkspace(workspaceState.selectedId);
    if (!range) return all;
    return tradesForRange(all, range.start, range.end);
  });
  const weekdayData = $derived(pnlByWeekday(list));

  let closedCount = $derived(totalTrades(list));
  let winRatePct = $derived(winRate(list));
  let grossWin = $derived(wins(list).reduce((s, t) => s + Math.abs(pnlFor(t)), 0));
  let grossLoss = $derived(losses(list).reduce((s, t) => s + Math.abs(pnlFor(t)), 0));
  let expectancy = $derived(closedCount > 0 ? netPnl(list) / closedCount : 0);
</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Analytics</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">Deep dive into your trading performance.</p>
  </div>

  <Card title="Cumulative P&L">
    <AreaChart data={cumulativeSeries(list)} height={280} />
  </Card>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <Card title="Performance by setup">
      <div class="flex flex-col gap-3">
        {#each pnlBySetup(list) as row (row.label)}
          <div>
            <div class="mb-1 flex items-center justify-between text-[12px]">
              <span class="font-medium text-[#374151]">{row.label}</span>
              <span class="font-semibold text-[#111827]">{formatSignedCurrency(row.value)}</span>
            </div>
            <div class="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div class="h-full rounded-full bg-[var(--tj-accent)]" style="width: {Math.min(100, Math.max(4, (Math.abs(row.value) / Math.max(...pnlBySetup(list).map((p) => Math.abs(p.value)), 1)) * 100))}%"></div>
            </div>
          </div>
        {/each}
      </div>
    </Card>

    <Card title="Net P&L by weekday">
      <BarChart data={weekdayData} />
    </Card>

    <Card title="Expectancy">
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between text-[12px]">
          <span class="text-gray-600">Win rate</span>
          <span class="font-semibold text-[#111827]">{formatPercent(winRatePct)}</span>
        </div>
        <div class="flex items-center justify-between text-[12px]">
          <span class="text-gray-600">Gross win</span>
          <span class="font-semibold text-[#111827]">{formatSignedCurrency(grossWin)}</span>
        </div>
        <div class="flex items-center justify-between text-[12px]">
          <span class="text-gray-600">Gross loss</span>
          <span class="font-semibold text-[#111827]">{formatSignedCurrency(-grossLoss)}</span>
        </div>
        <div class="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[12px]">
          <span class="font-medium text-gray-600">Expectancy</span>
          <span class="font-semibold text-[var(--tj-accent)]">{formatSignedCurrency(expectancy)}</span>
        </div>
      </div>
    </Card>
  </div>
</div>
