<script lang="ts">
  import type { CumulativePoint } from "$lib/types";
  import { formatCurrency } from "$lib/utils/format";

  interface Props {
    data: CumulativePoint[];
    height?: number;
  }

  let { data, height = 220 }: Props = $props();

  const W = 640;
  let H = $derived(height);
  const PAD = { top: 14, right: 12, bottom: 26, left: 48 };

  const gid = "cumulativeArea";

  let values = $derived(data.map((d) => d.value));
  let max = $derived(Math.max(0, ...values));
  let min = $derived(Math.min(0, ...values));
  let top = $derived(max * 1.2 || 1);
  let bottom = $derived(min);
  let range = $derived(top - bottom || 1);
  let innerH = $derived(H - PAD.top - PAD.bottom);
  let innerW = $derived(W - PAD.left - PAD.right);

  let points = $derived(
    data.map((d, i) => ({
      x: PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW),
      y: PAD.top + innerH - ((d.value - bottom) / range) * innerH,
      ...d,
    })),
  );

  let linePath = $derived(
    points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" "),
  );

  let last = $derived(points[points.length - 1]);
  let first = $derived(points[0]);

  let areaPath = $derived(
    `${linePath} L${last?.x ?? 0},${H - PAD.bottom} L${first?.x ?? 0},${H - PAD.bottom} Z`,
  );

  let positive = $derived((last?.value ?? 0) >= 0);

  let lineColor = $derived(positive ? "var(--tj-accent)" : "#DC2626");

  let yTicks = $derived([
    { y: PAD.top, v: top },
    { y: PAD.top + innerH / 2, v: (top + bottom) / 2 },
    { y: PAD.top + innerH, v: bottom },
  ]);

  let xTicks = $derived.by(() => {
    if (data.length === 0) return [];
    const count = Math.min(4, data.length);
    const step = Math.max(1, Math.floor((data.length - 1) / (count - 1 || 1)));
    const idx: number[] = [];
    for (let i = 0; i < data.length; i += step) idx.push(i);
    if (idx[idx.length - 1] !== data.length - 1) idx.push(data.length - 1);
    return idx.map((i) => ({ i, label: data[i].label }));
  });
</script>

<svg viewBox={`0 0 ${W} ${H}`} class="h-auto w-full" role="img" aria-label="Cumulative P&L chart">
  <defs>
    <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--tj-accent)" stop-opacity="0.18" />
      <stop offset="100%" stop-color="var(--tj-accent)" stop-opacity="0.01" />
    </linearGradient>
  </defs>

  {#each yTicks as tick (tick.y)}
    <g>
      <line x1={PAD.left} x2={W - PAD.right} y1={tick.y} y2={tick.y} stroke="#E5E7EB" stroke-width="1" />
      <text x={PAD.left - 8} y={tick.y + 3} text-anchor="end" font-size="10" fill="#6B7280">
        {formatCurrency(tick.v)}
      </text>
    </g>
  {/each}

  <path d={areaPath} fill={`url(#${gid})`} />
  <path d={linePath} fill="none" stroke={lineColor} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

  {#each xTicks as tick (tick.i)}
    <text x={points[tick.i]?.x ?? 0} y={H - 6} text-anchor="middle" font-size="10" fill="#6B7280">{tick.label}</text>
  {/each}

  {#if last}
    <circle cx={last.x} cy={last.y} r="3.5" fill={lineColor} />
  {/if}

  {#if data.length === 0}
    <text x={W / 2} y={H / 2} text-anchor="middle" font-size="12" fill="#9CA3AF">No closed trades in this range</text>
  {/if}
</svg>
