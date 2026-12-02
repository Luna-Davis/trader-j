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
  import { ui } from "$lib/state/ui.svelte";
  import { loadTrades } from "$lib/state/trades.svelte";
  import { loadNotifications } from "$lib/state/notifications.svelte";
  import { checkForUpdates, installUpdate } from "$lib/state/updates.svelte";
  import { profileSet, initProfile } from "$lib/state/profile.svelte";
  import ProfileSetupModal from "$lib/components/ProfileSetupModal.svelte";
  import OnboardingModal from "$lib/components/OnboardingModal.svelte";

  // Persist the onboarding dismissal.
  $effect(() => {
    ui.onboardingDone;
    localStorage.setItem("tj-onboarding", JSON.stringify({ done: ui.onboardingDone }));
  });

  onMount(() => {
    initProfile();
    void loadTrades();
    void loadNotifications();
    void checkForUpdates().then(async (update) => {
      if (!update) return;
      await installUpdate(update);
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
