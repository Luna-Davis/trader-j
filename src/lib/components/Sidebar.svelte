<script lang="ts">
  import { ui } from "$lib/state/ui.svelte";
  import WorkspaceSwitcher from "./WorkspaceSwitcher.svelte";
  import { selectedWorkspace } from "$lib/state/workspaces.svelte";
  import type { ScreenId } from "$lib/types";

  let switcherOpen = $state(false);

  const navItems: { id: ScreenId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "journal", label: "Trade journal" },
    { id: "analytics", label: "Analytics" },
    { id: "calendar", label: "Calendar" },
  ];

  const menuLabel = "MENU";

  function isActive(id: ScreenId): boolean {
    return ui.screen === id;
  }
</script>

<aside
  class="fixed bottom-0 left-0 top-0 z-50 flex h-screen w-[190px] flex-col bg-[#0B1411] px-4 pb-4 text-gray-400 transition-transform duration-200 lg:z-40 lg:translate-x-0
    {ui.sidebarOpen ? 'translate-x-0' : '-translate-x-full'}"
  aria-label="Main navigation"
>
  <!-- Logo -->
  <div class="flex h-16 shrink-0 items-center gap-2.5 pt-1">
    <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--tj-accent)]">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M14 7h6v6" />
      </svg>
    </div>
    <span class="text-[11px] font-bold uppercase tracking-wider text-white">Trader Journal</span>
    <button
      type="button"
      aria-label="Close navigation"
      class="ml-auto rounded-md p-1 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
      onclick={() => (ui.sidebarOpen = false)}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  </div>

  <!-- Workspace switcher -->
  <div class="relative shrink-0 pt-5">
    <button
      type="button"
      class="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-left text-[12px] text-gray-300 transition-colors hover:bg-white/10"
      onclick={() => (switcherOpen = !switcherOpen)}
    >
      <span class="flex items-center gap-2">
        <span class="flex h-5 w-5 items-center justify-center rounded bg-[var(--tj-accent)] text-[9px] font-bold text-white">{(selectedWorkspace()?.name ?? "Personal workspace").charAt(0).toUpperCase()}</span>
        {selectedWorkspace()?.name ?? "Personal workspace"}
      </span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
    {#if switcherOpen}
      <div class="absolute left-0 right-0 top-full z-50 mt-1.5">
        <WorkspaceSwitcher
          onClose={() => (switcherOpen = false)}
          onSelect={(id) => {
            switcherOpen = false;
            // Selecting a workspace only changes the data scope; the
            // manage/create entries navigate to the Workspaces screen.
            if (id === "manage" || id === "create") {
              ui.screen = "workspaces";
              ui.sidebarOpen = false;
            }
          }}
        />
      </div>
    {/if}
  </div>

  <!-- Nav -->
  <nav class="shrink-0 pt-6">
    <p class="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">{menuLabel}</p>
    {#each navItems as item (item.id)}
      <button
        type="button"
        class="mb-0.5 flex w-full items-center gap-2.5 rounded-full px-2.5 py-2 text-left text-[13px] font-medium transition-colors hover:bg-white/5 {isActive(item.id) ? 'bg-[#DCFCE7] text-[#15803D]' : 'text-gray-400 hover:bg-white/5'}"
        onclick={() => {
          ui.screen = item.id;
          ui.sidebarOpen = false;
        }}
      >
        {#if item.id === "overview"}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8" /><path d="M14 7h6v6" /></svg>
        {:else if item.id === "journal"}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" /></svg>
        {:else if item.id === "analytics"}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-8" /><path d="M22 20H2" /></svg>
        {:else}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></svg>
        {/if}
        {item.label}
      </button>
    {/each}
  </nav>

  <div class="min-h-0 flex-1"></div>

  <!-- Promo -->
  <div class="mb-3 rounded-xl bg-white/5 p-3">
    <p class="text-[11px] leading-snug text-gray-300">A better trader, every day</p>
    <button type="button" class="mt-1.5 inline-block text-left text-[11px] font-semibold text-[#4ADE80] hover:underline" onclick={() => { ui.screen = "help"; ui.sidebarOpen = false; }}>See how it works</button>
  </div>

  <!-- Bottom nav -->
  <div>
    <button
      type="button"
      class="mb-1 flex w-full items-center gap-2.5 rounded-full px-2.5 py-2 text-left text-[13px] font-medium text-gray-400 transition-colors hover:bg-white/5"
      onclick={() => {
        ui.screen = "settings";
        ui.sidebarOpen = false;
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3" /></svg>
      Settings
    </button>
    <button
      type="button"
      class="flex w-full items-center gap-2.5 rounded-full px-2.5 py-2 text-left text-[13px] font-medium text-gray-400 transition-colors hover:bg-white/5"
      onclick={() => {
        ui.screen = "help";
        ui.sidebarOpen = false;
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>
      Help center
    </button>
  </div>
</aside>
