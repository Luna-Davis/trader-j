<script lang="ts">
  export interface DonutSegment {
    label: string;
    value: number;
    color: string;
  }

  interface Props {
    segments: DonutSegment[];
    centerTop: string;
    centerBottom: string;
  }

  let { segments, centerTop, centerBottom }: Props = $props();

  let total = $derived(segments.reduce((sum, s) => sum + s.value, 0));

  const R = 15.9155; // circumference = 100
  const C = 2 * Math.PI * R;

  let arcs = $derived.by(() => {
    let start = 0;
    return segments.map((s) => {
      const pct = total > 0 ? (s.value / total) * 100 : 0;
      const offset = 25 - start;
      start += pct;
      return { ...s, pct, offset };
    });
  });
</script>

<div class="flex items-center gap-6">
  <svg viewBox="0 0 42 42" class="h-32 w-32 shrink-0" role="img" aria-label="Trade outcome donut chart">
    <circle cx="21" cy="21" r={R} fill="none" stroke="#FEE2E2" stroke-width="6" />
    {#each arcs as arc (arc.label)}
      <circle
        cx="21"
        cy="21"
        r={R}
        fill="none"
        stroke={arc.color}
        stroke-width="6"
        stroke-dasharray={`${arc.pct} ${100 - arc.pct}`}
        stroke-dashoffset={arc.offset}
        stroke-linecap="butt"
      />
    {/each}
    <text x="21" y="20" text-anchor="middle" font-size="6" font-weight="700" fill="#111827">{centerTop}</text>
    <text x="21" y="26" text-anchor="middle" font-size="3.4" fill="#6B7280">{centerBottom}</text>
  </svg>

  <div class="flex flex-col gap-2">
    {#each arcs as arc (arc.label)}
      <div class="flex items-center gap-2 text-[12px]">
        <span class="h-2.5 w-2.5 rounded-full" style:background-color={arc.color}></span>
        <span class="text-gray-600">{arc.label}</span>
        <span class="font-semibold text-[#111827]">{arc.pct.toFixed(1)}%</span>
      </div>
    {/each}
  </div>
</div>
