<script lang="ts">
  import { onMount } from "svelte";
  import Sidebar from "$lib/components/Sidebar.svelte";
  import TopBar from "$lib/components/TopBar.svelte";
  import LogTradeModal from "$lib/components/LogTradeModal.svelte";
  import OverviewScreen from "$lib/screens/OverviewScreen.svelte";
  import JournalScreen from "$lib/screens/JournalScreen.svelte";
  import AnalyticsScreen from "$lib/screens/AnalyticsScreen.svelte";
  import CalendarScreen from "$lib/screens/CalendarScreen.svelte";
  import SettingsScreen from "$lib/screens/SettingsScreen.svelte";
  import HelpScreen from "$lib/screens/HelpScreen.svelte";
  import WorkspacesScreen from "$lib/screens/WorkspacesScreen.svelte";
  import { ui, saveOnboardingDone } from "$lib/state/ui.svelte";
  import { loadTrades, tradeState } from "$lib/state/trades.svelte";
  import { loadNotifications } from "$lib/state/notifications.svelte";
  import {
    checkForUpdates,
    dismissUpdate,
    installPendingUpdate,
    promptUpdate,
    updateState,
  } from "$lib/state/updates.svelte";
  import { profileSet, initProfile } from "$lib/state/profile.svelte";
  import ProfileSetupModal from "$lib/components/ProfileSetupModal.svelte";
  import OnboardingModal from "$lib/components/OnboardingModal.svelte";

  // Persist the onboarding dismissal (restored by ui.svelte.ts on startup).
  $effect(() => {
    ui.onboardingDone;
    saveOnboardingDone();
  });

  onMount(() => {
    initProfile();
    void loadTrades();
    void loadNotifications();
    // Check for updates, but let the user decide when to install.
    void checkForUpdates().then((update) => {
      if (update) promptUpdate(update);
    });
  });
</script>

<div class="min-h-screen bg-[#F5F6F8]">
  <Sidebar />

  {#if ui.sidebarOpen}
    <button
      type="button"
      aria-label="Close navigation"
      class="fixed inset-0 z-40 bg-black/40 lg:hidden"
      onclick={() => (ui.sidebarOpen = false)}
    ></button>
  {/if}

  <div class="flex min-h-screen flex-col lg:ml-[190px]">
    <TopBar />

    <main class="flex-1 p-4 sm:p-6">
      {#if tradeState.error}
        <div
          role="alert"
          class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-[12px] text-[#991B1B]"
        >
          <p>{tradeState.error}</p>
          <button type="button" class="font-semibold hover:underline" onclick={() => (tradeState.error = null)}>
            Dismiss
          </button>
        </div>
      {/if}

      {#if ui.screen === "overview"}
        <OverviewScreen />
      {:else if ui.screen === "journal"}
        <JournalScreen />
      {:else if ui.screen === "analytics"}
        <AnalyticsScreen />
      {:else if ui.screen === "calendar"}
        <CalendarScreen />
      {:else if ui.screen === "settings"}
        <SettingsScreen />
      {:else if ui.screen === "help"}
        <HelpScreen />
      {:else if ui.screen === "workspaces"}
        <WorkspacesScreen />
      {/if}
    </main>
  </div>
</div>

{#if !profileSet.value}
  <ProfileSetupModal onDone={() => {}} />
{/if}

{#if profileSet.value && !ui.onboardingDone}
  <OnboardingModal />
{/if}

{#if ui.logTradeOpen}
  <LogTradeModal
    editing={ui.editingTrade}
    onClose={() => {
      ui.logTradeOpen = false;
      ui.editingTrade = null;
    }}
  />
{/if}

{#if updateState.version}
  <div class="fixed bottom-4 right-4 z-50 w-[300px] max-w-[calc(100vw-2rem)] rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xl">
    <p class="text-[13px] font-semibold text-[#111827]">Update available</p>
    <p class="mt-1 text-[11px] text-gray-500">Version {updateState.version} is ready to install.</p>
    {#if updateState.error}
      <p class="mt-1 text-[11px] text-[#DC2626]">{updateState.error}</p>
    {/if}
    <div class="mt-3 flex items-center justify-end gap-2">
      <button
        type="button"
        class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
        onclick={dismissUpdate}
      >
        Later
      </button>
      <button
        type="button"
        class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D] disabled:opacity-60"
        disabled={updateState.installing}
        onclick={() => void installPendingUpdate()}
      >
        {updateState.installing ? "Installing…" : "Install & restart"}
      </button>
    </div>
  </div>
{/if}
