<script lang="ts">
  interface Props {
    year: number;
    month: number; // 1-12
    rangeStart?: string;
    rangeEnd?: string;
    onSelect?: (date: string) => void;
  }

  let { year, month, rangeStart = "", rangeEnd = "", onSelect = () => {} }: Props = $props();

  let monthName = $derived(new Date(year, month - 1, 1).toLocaleString("en-US", { month: "long" }));
  let daysInMonth = $derived(new Date(year, month, 0).getDate());
  let firstWeekday = $derived(new Date(year, month - 1, 1).getDay()); // 0 = Sunday
  let monthKey = $derived(String(month).padStart(2, "0"));
  let cells = $derived.by(() => {
    const arr: (string | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(`${year}-${monthKey}-${String(d).padStart(2, "0")}`);
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  });

  function inRange(iso: string): boolean {
    return !!iso && iso >= rangeStart && iso <= rangeEnd;
  }

  function isStart(iso: string): boolean {
    return !!iso && iso === rangeStart;
  }

  function isEnd(iso: string): boolean {
    return !!iso && iso === rangeEnd;
  }
</script>

<div>
  <p class="mb-2 text-center text-[12px] font-semibold text-[#111827]">{monthName} {year}</p>
  <div class="grid grid-cols-7 gap-y-0.5 text-center text-[10px] font-semibold text-gray-400">
    {#each ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as d (d)}
      <div class="py-1">{d}</div>
    {/each}
  </div>
  <div class="mt-1 grid grid-cols-7 gap-y-0.5">
    {#each cells as cell, i (i)}
      {#if cell}
        <button
          type="button"
          onclick={() => onSelect(cell)}
          class="flex h-8 items-center justify-center rounded-md text-[11px] font-medium transition-colors hover:bg-gray-100
            {inRange(cell) ? 'bg-[#DCFCE7] text-[#15803D]' : 'text-[#374151]'}"
        >
          {#if isStart(cell) || isEnd(cell)}
            <span class="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--tj-accent)] text-[10px] font-bold text-white">{cell.split("-")[2]}</span>
          {:else}
            {cell.split("-")[2]}
          {/if}
        </button>
      {:else}
        <div class="h-8"></div>
      {/if}
    {/each}
  </div>
</div>
