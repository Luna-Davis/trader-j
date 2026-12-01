<script lang="ts">
  import MonthCalendar from "./MonthCalendar.svelte";

  interface Props {
    draft: { start: string; end: string };
    onChange: (value: { start: string; end: string }) => void;
    onClose: () => void;
    onApply: (start: string, end: string) => void;
  }

  let { draft, onChange, onClose, onApply }: Props = $props();

  const DEFAULT_START = "2026-11-01";
  const DEFAULT_END = "2026-11-23";
  const TODAY = DEFAULT_END;

  interface Preset {
    id: string;
    label: string;
    start: string;
    end: string;
  }

  function shiftDays(iso: string, days: number): string {
    const d = new Date(`${iso}T12:00:00`);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  const presets: Preset[] = [
    { id: "today", label: "Today", start: TODAY, end: TODAY },
    { id: "yesterday", label: "Yesterday", start: shiftDays(TODAY, -1), end: TODAY },
    { id: "7d", label: "Last 7 days", start: shiftDays(TODAY, -6), end: TODAY },
    { id: "30d", label: "Last 30 days", start: shiftDays(TODAY, -29), end: TODAY },
    { id: "month", label: "This month", start: "2026-11-01", end: "2026-11-30" },
    { id: "last-month", label: "Last month", start: "2026-10-01", end: "2026-10-31" },
  ];

  let presetId = $state<string | null>("month");

  let octYear = $state(2026);
  let octMonth = $state(10);
  let novYear = $state(2026);
  let novMonth = $state(11);

  function applyPreset(p: Preset): void {
    presetId = p.id;
    onChange({ start: p.start, end: p.end });
  }

  function formatShort(iso: string): string {
    const [y, m, d] = iso.split("-").map(Number);
    const month = new Date(y, m - 1, d).toLocaleString("en-US", { month: "short" });
    return `${month} ${d}`;
  }
</script>

<div class="w-[520px] rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xl">
  <div class="flex items-center justify-between">
    <h3 class="text-[13px] font-semibold text-[#111827]">Select date range</h3>
    <button type="button" onclick={onClose} aria-label="Close date range picker" class="text-gray-400 hover:text-[#111827]">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  </div>

  <div class="mt-3 flex gap-5">
    <!-- Presets -->
    <div class="w-24 shrink-0">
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
    <div class="grid flex-1 grid-cols-2 gap-4">
      <div class="rounded-xl border border-[#E5E7EB] p-3">
        <div class="flex items-center justify-between">
          <p class="text-[12px] font-semibold text-[#111827]">{new Date(octYear, octMonth - 1, 1).toLocaleString("en-US", { month: "long" })} {octYear}</p>
          <button type="button" onclick={() => { octYear = octMonth === 1 ? 2027 : octYear; octMonth = octMonth === 1 ? 12 : octMonth - 1; }} aria-label="Previous month" class="text-gray-400 hover:text-[#111827]">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6" /></svg>
          </button>
        </div>
        <MonthCalendar year={octYear} month={octMonth} rangeStart={draft.start} rangeEnd={draft.end} onSelect={(d) => onChange({ start: d, end: draft.end })} />
      </div>
      <div class="rounded-xl border border-[#E5E7EB] p-3">
        <div class="flex items-center justify-between">
          <p class="text-[12px] font-semibold text-[#111827]">{new Date(novYear, novMonth - 1, 1).toLocaleString("en-US", { month: "long" })} {novYear}</p>
          <button type="button" onclick={() => { novYear = novMonth === 12 ? 2027 : novYear; novMonth = novMonth === 12 ? 1 : novMonth + 1; }} aria-label="Next month" class="text-gray-400 hover:text-[#111827]">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
        <MonthCalendar year={novYear} month={novMonth} rangeStart={draft.start} rangeEnd={draft.end} onSelect={(d) => onChange({ start: draft.start, end: d })} />
      </div>
    </div>
  </div>

  <div class="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
    <p class="text-[12px] font-medium text-[#111827]">{formatShort(draft.start)} – {formatShort(draft.end)}</p>
    <div class="flex items-center gap-2">
      <button type="button" onclick={onClose} class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">Cancel</button>
      <button type="button" onclick={() => onApply(draft.start, draft.end)} class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">Apply</button>
    </div>
  </div>
</div>
