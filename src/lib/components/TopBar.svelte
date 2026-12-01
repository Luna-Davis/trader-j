<script lang="ts">
  import { ui } from "$lib/state/ui.svelte";
  import type { ScreenId } from "$lib/types";
  import { profileState } from "$lib/state/profile.svelte";
  import { shiftDays, todayIso } from "$lib/utils/date";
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
  let profileOpen = $state(false);
  const today = todayIso();
  let draft = $state<{ start: string; end: string }>({ start: shiftDays(today, -29), end: today });

  function rangeLabel(): string {
    const range = ui.range;
    if (!range) return "All time";
    const startLabel = new Date(`${range.start}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const endLabel = new Date(`${range.end}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${startLabel} – ${endLabel}`;
  }

  function openRangePicker(): void {
    draft = { start: ui.range?.start ?? shiftDays(todayIso(), -29), end: ui.range?.end ?? todayIso() };
    rangeOpen = true;
  }
</script>

<header class="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white">
  <div class="flex h-14 items-center gap-2 px-3 sm:px-6">
    <button
      type="button"
      aria-label="Open navigation"
      class="rounded-md border border-[#E5E7EB] bg-white p-1.5 text-[#374151] hover:bg-gray-50 lg:hidden"
      onclick={() => (ui.sidebarOpen = true)}
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
    </button>
    <p class="min-w-0 flex-1 truncate text-[13px] font-medium text-gray-500">
      <span class="hidden sm:inline">Workspace / </span><span class="font-semibold text-[#111827]">{pageTitles[ui.screen]}</span>
    </p>

    <div class="flex shrink-0 items-center gap-2 sm:gap-3">
      <!-- Search (desktop) -->
      <div class="relative hidden md:block">
        <svg class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
        <input
          type="text"
          placeholder="Search trades"
          class="w-56 rounded-md border border-[#E5E7EB] bg-gray-50 py-1.5 pl-8 pr-2 text-[12px] text-[#111827] outline-none placeholder:text-gray-400 focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
          bind:value={ui.search}
          oninput={() => {
            if (ui.screen !== "journal") ui.screen = "journal";
          }}
        />
      </div>

      <!-- Date range (desktop) -->
      <div class="relative hidden md:block">
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-gray-50"
          onclick={openRangePicker}
        >
          <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
          {rangeLabel()}
        </button>
        {#if rangeOpen}
          <div class="absolute right-0 top-full z-50 mt-2">
            <DateRangePicker
              draft={draft}
              onChange={(v) => (draft = v)}
              onClose={() => (rangeOpen = false)}
              onApply={(start, end) => {
                ui.range = { start, end };
                rangeOpen = false;
              }}
            />
          </div>
        {/if}
      </div>

      <!-- Log trade -->
      <button
        type="button"
        class="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#15803D]"
        onclick={() => {
          ui.editingTrade = null;
          ui.logTradeOpen = true;
        }}
      >
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14" /></svg>
        <span class="hidden sm:inline">Log trade</span>
      </button>

      <!-- Profile -->
      <div class="relative">
        <button
          type="button"
          class="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--tj-accent)] text-[10px] font-bold text-white hover:opacity-90"
          title={profileState.username || "My account"}
          aria-label="Show username"
          onclick={() => (profileOpen = !profileOpen)}
        >
          {profileState.username ? profileState.username.slice(0, 2).toUpperCase() : "MJ"}
        </button>
        {#if profileOpen}
          <div class="absolute right-0 top-full z-50 mt-1.5 w-[180px] rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-2xl">
            <p class="px-2 py-1.5 text-[12px] font-semibold text-[#111827]">{profileState.username || "My account"}</p>
          </div>
        {/if}
      </div>
    </div>
  </div>

  <!-- Mobile: search + range controls -->
  <div class="border-t border-[#F3F4F6] px-3 py-2 md:hidden">
    <div class="relative">
      <svg class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      <input
        type="text"
        placeholder="Search trades"
        class="h-9 w-full rounded-md border border-[#E5E7EB] bg-gray-50 pl-8 pr-2 text-[12px] text-[#111827] outline-none placeholder:text-gray-400 focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
        bind:value={ui.search}
        oninput={() => {
          if (ui.screen !== "journal") ui.screen = "journal";
        }}
      />
    </div>
    <button
      type="button"
      class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#111827] hover:bg-gray-50"
      onclick={openRangePicker}
    >
      <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
      <span class="truncate">{rangeLabel()}</span>
    </button>
  </div>
</header>
