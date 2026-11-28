<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";
  import AreaChart from "$lib/components/charts/AreaChart.svelte";
  import BarChart from "$lib/components/charts/BarChart.svelte";
  import { cumulativeSeries, pnlBySetup, pnlByWeekday } from "$lib/data/trades";
  import { formatSignedCurrency } from "$lib/utils/format";

  const weekdayData = $derived(pnlByWeekday());
</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Analytics</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">Deep dive into your trading performance.</p>
  </div>

  <Card title="Cumulative P&L">
    <AreaChart data={cumulativeSeries} height={280} />
  </Card>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <Card title="Performance by setup">
      <div class="flex flex-col gap-3">
        {#each pnlBySetup() as row (row.label)}
          <div>
            <div class="mb-1 flex items-center justify-between text-[12px]">
              <span class="font-medium text-[#374151]">{row.label}</span>
              <span class="font-semibold text-[#111827]">{formatSignedCurrency(row.value)}</span>
            </div>
            <div class="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div class="h-full rounded-full bg-[#16A34A]" style="width: {Math.min(100, Math.max(4, (Math.abs(row.value) / Math.max(...pnlBySetup().map((p) => Math.abs(p.value)), 1)) * 100))}%"></div>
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
          <span class="font-semibold text-[#111827]">68.4%</span>
        </div>
        <div class="flex items-center justify-between text-[12px]">
          <span class="text-gray-600">Gross win</span>
          <span class="font-semibold text-[#111827]">{formatSignedCurrency(4120)}</span>
        </div>
        <div class="flex items-center justify-between text-[12px]">
          <span class="text-gray-600">Gross loss</span>
          <span class="font-semibold text-[#111827]">{formatSignedCurrency(-835)}</span>
        </div>
        <div class="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[12px]">
          <span class="font-medium text-gray-600">Expectancy</span>
          <span class="font-semibold text-[#16A34A]">+${(4120 - 835).toFixed(2)}</span>
        </div>
      </div>
    </Card>
  </div>
</div>
