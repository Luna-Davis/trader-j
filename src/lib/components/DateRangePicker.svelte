<script lang="ts">
  import MonthCalendar from "./MonthCalendar.svelte";
  import {
    firstOfMonthIso,
    lastOfMonthIso,
    monthParts,
    shiftDays,
    shiftMonth,
    todayIso,
  } from "$lib/utils/date";

  interface Props {
    draft: { start: string; end: string };
    onChange: (value: { start: string; end: string }) => void;
    onClose: () => void;
    onApply: (start: string, end: string) => void;
  }

  let { draft, onChange, onClose, onApply }: Props = $props();

  const TODAY = todayIso();
  const current = monthParts(TODAY);

  interface Preset {
    id: string;
    label: string;
    start: string;
    end: string;
  }

  const thisMonthStart = firstOfMonthIso(current.year, current.month);
  const lastMonth = shiftMonth(current.year, current.month, -1);

  const presets: Preset[] = [
    { id: "today", label: "Today", start: TODAY, end: TODAY },
    { id: "yesterday", label: "Yesterday", start: shiftDays(TODAY, -1), end: shiftDays(TODAY, -1) },
    { id: "7d", label: "Last 7 days", start: shiftDays(TODAY, -6), end: TODAY },
    { id: "30d", label: "Last 30 days", start: shiftDays(TODAY, -29), end: TODAY },
    { id: "month", label: "This month", start: thisMonthStart, end: TODAY },
    {
      id: "last-month",
      label: "Last month",
      start: firstOfMonthIso(lastMonth.year, lastMonth.month),
      end: lastOfMonthIso(lastMonth.year, lastMonth.month),
    },
  ];

  let presetId = $state<string | null>(null);

  // Right calendar shows this month; left calendar is always the month before.
  let cursor = $state({ year: current.year, month: current.month });
  let left = $derived(shiftMonth(cursor.year, cursor.month, -1));
  let right = $derived(shiftMonth(cursor.year, cursor.month, 0));

  function moveMonths(delta: number): void {
    cursor = shiftMonth(cursor.year, cursor.month, delta);
  }

  function applyPreset(p: Preset): void {
    presetId = p.id;
    onChange({ start: p.start, end: p.end });
  }

  function selectDate(iso: string): void {
    presetId = null;
    if (iso < draft.start) {
      onChange({ start: iso, end: draft.end < iso ? iso : draft.end });
    } else {
      onChange({ start: draft.start, end: iso });
    }
  }

  function formatShort(iso: string): string {
    const [y, m, d] = iso.split("-").map(Number);
    const month = new Date(y, m - 1, d).toLocaleString("en-US", { month: "short" });
    return `${month} ${d}`;
  }
</script>

<div class="max-h-[calc(100vh-7rem)] w-[520px] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xl">
  <div class="flex items-center justify-between">
    <h3 class="text-[13px] font-semibold text-[#111827]">Select date range</h3>
    <button type="button" onclick={onClose} aria-label="Close date range picker" class="text-gray-400 hover:text-[#111827]">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  </div>

  <div class="mt-3 flex flex-col gap-4 sm:flex-row sm:gap-5">
    <!-- Presets -->
    <div class="flex flex-col gap-1 sm:w-24 sm:shrink-0">
      <p class="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Presets</p>
      {#each presets as p (p.id)}
        <button
          type="button"
          onclick={() => applyPreset(p)}
          class="block w-full rounded-md px-2 py-1.5 text-left text-[12px] font-medium transition-colors {presetId === p.id ? 'bg-[#DCFCE7] text-[#15803D]' : 'text-gray-600 hover:bg-gray-50'}"
        >
          {p.label}
        </button>
      {/each}
    </div>

    <!-- Calendars -->
    <div class="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="rounded-xl border border-[#E5E7EB] p-3">
        <div class="flex items-center justify-between">
          <p class="text-[12px] font-semibold text-[#111827]">{new Date(left.year, left.month - 1, 1).toLocaleString("en-US", { month: "long" })} {left.year}</p>
          <button type="button" onclick={() => moveMonths(-1)} aria-label="Previous month" class="text-gray-400 hover:text-[#111827]">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6" /></svg>
          </button>
        </div>
        <MonthCalendar year={left.year} month={left.month} rangeStart={draft.start} rangeEnd={draft.end} onSelect={selectDate} />
      </div>
      <div class="rounded-xl border border-[#E5E7EB] p-3">
        <div class="flex items-center justify-between">
          <p class="text-[12px] font-semibold text-[#111827]">{new Date(right.year, right.month - 1, 1).toLocaleString("en-US", { month: "long" })} {right.year}</p>
          <button type="button" onclick={() => moveMonths(1)} aria-label="Next month" class="text-gray-400 hover:text-[#111827]">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
        <MonthCalendar year={right.year} month={right.month} rangeStart={draft.start} rangeEnd={draft.end} onSelect={selectDate} />
      </div>
    </div>
  </div>

  <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
    <p class="text-[12px] font-medium text-[#111827]">{formatShort(draft.start)} – {formatShort(draft.end)}</p>
    <div class="flex items-center gap-2">
      <button type="button" onclick={onClose} class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">Cancel</button>
      <button type="button" onclick={() => onApply(draft.start, draft.end)} class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">Apply</button>
    </div>
  </div>
</div>
