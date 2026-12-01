<script lang="ts">
  export interface BarDatum {
    label: string;
    value: number;
  }

  interface Props {
    data: BarDatum[];
  }

  let { data }: Props = $props();

  const W = 240;
  const H = 180;
  const PAD = { top: 18, right: 8, bottom: 24, left: 36 };

  const max = $derived(Math.max(...data.map((d) => Math.abs(d.value)), 1));
  const zeroY = $derived(H - PAD.bottom);
  const innerH = $derived(zeroY - PAD.top);
  const innerW = $derived(W - PAD.left - PAD.right);
  const slot = $derived(innerW / data.length);
  const barW = $derived(Math.min(28, slot * 0.55));

  function hFor(v: number): number {
    if (v === 0) return 0;
    const mag = Math.abs(v);
    const h = (mag / max) * innerH;
    return v >= 0 ? h : -h;
  }
</script>

<!-- Vertical bar chart with signed values (negative bars hang below the zero line). -->
<svg viewBox={`0 0 ${W} ${H}`} class="h-auto w-full" role="img" aria-label="Bar chart">
  <line x1={PAD.left} x2={W - PAD.right} y1={zeroY} y2={zeroY} stroke="#D1D5DB" stroke-width="1" />
  {#each data as d, i (d.label)}
    {@const h = hFor(d.value)}
    {@const y = d.value >= 0 ? zeroY - h : zeroY}
    <rect x={PAD.left + i * slot + (slot - barW) / 2} y={y} width={barW} height={Math.abs(h)} rx="3" fill={d.value >= 0 ? "var(--tj-accent)" : "#DC2626"} />
    <text x={PAD.left + i * slot + slot / 2} y={H - 6} text-anchor="middle" font-size="9" fill="#6B7280">{d.label}</text>
    <text x={PAD.left + i * slot + slot / 2} y={d.value >= 0 ? y - 4 : y + Math.abs(h) + 10} text-anchor="middle" font-size="9" font-weight="600" fill={d.value >= 0 ? "var(--tj-accent)" : "#DC2626"}>
      {d.value >= 0 ? "+" : "−"}${Math.abs(Math.round(d.value)).toLocaleString()}
    </text>
  {/each}
</svg>
