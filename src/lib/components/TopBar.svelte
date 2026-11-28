<script lang="ts">
  import { ui } from "$lib/state/ui.svelte";
  import type { ScreenId } from "$lib/types";
  import { formatDate } from "$lib/utils/format";
  import DateRangePicker from "./DateRangePicker.svelte";

  const pageTitles: Record<ScreenId, string> = {
    overview: "Trading overview",
    journal: "Trade journal",
    analytics: "Analytics",
    calendar: "Calendar",
    settings: "Settings",
    help: "Help center",
    workspaces: "Workspaces",
  };

  let rangeOpen = $state(false);
  let range = $state<{ start: string; end: string } | null>(null);

  function rangeLabel(): string {
    if (!range) return "Nov 1 – 23, 2026";
    return `${formatDate(range.start)} – ${formatDate(range.end)}`;
  }
</script>

<header class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-6">
  <p class="text-[13px] font-medium text-gray-500">
    Workspace / <span class="font-semibold text-[#111827]">{pageTitles[ui.screen]}</span>
  </p>

  <div class="flex items-center gap-3">
    <!-- Search -->
    <div class="relative">
      <svg class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      <input
        type="text"
        placeholder="Search trades"
        class="w-56 rounded-md border border-[#E5E7EB] bg-gray-50 py-1.5 pl-8 pr-2 text-[12px] text-[#111827] outline-none placeholder:text-gray-400 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20"
      />
    </div>

    <!-- Date range -->
    <div class="relative">
      <button
        type="button"
        class="flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-gray-50"
        onclick={() => (rangeOpen = !rangeOpen)}
      >
        <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></svg>
        {rangeLabel()}
      </button>
      {#if rangeOpen}
        <div class="absolute right-0 top-full z-50 mt-2">
          <DateRangePicker
            onClose={() => (rangeOpen = false)}
            onApply={(start, end) => {
              range = { start, end };
              rangeOpen = false;
            }}
          />
        </div>
      {/if}
    </div>

    <!-- Log trade -->
    <button
      type="button"
      class="inline-flex items-center gap-1.5 rounded-md bg-[#16A34A] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#15803D]"
      onclick={() => (ui.logTradeOpen = true)}
    >
      <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14" /></svg>
      Log trade
    </button>

    <!-- Avatar -->
    <button type="button" class="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-gray-100">
      <span class="flex h-7 w-7 items-center justify-center rounded-full bg-[#111827] text-[10px] font-bold text-white">MJ</span>
      <span class="text-[12px] font-medium text-[#111827]">My account</span>
    </button>
  </div>
</header>
