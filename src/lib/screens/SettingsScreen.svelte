<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";
  import { settingsState } from "$lib/state/settings.svelte";
  import { profileState, updateProfile } from "$lib/state/profile.svelte";

  const navItems = ["Profile", "Notifications", "Integrations", "Appearance"];

  let activeNav = $state("Profile");

  // Profile form (local drafts; applied on save)
  let username = $state(profileState.username);
  let traderType = $state(profileState.traderType);

  // Notifications
  let emailAlerts = $state(true);
  let tradeReminders = $state(true);
  let weeklySummary = $state(false);

  const currencies = [
    { code: "USD", label: "USD" },
    { code: "EUR", label: "EUR" },
    { code: "GBP", label: "GBP" },
  ];

  const timezones = ["America/New_York", "Europe/London", "Asia/Singapore", "UTC"];

  const traderTypes = [
    { id: "Swing", label: "Swing trader" },
    { id: "Day", label: "Day trader" },
    { id: "Investor", label: "Investor" },
    { id: "Position", label: "Position trader" },
  ];

  // Appearance
  const accents = [
    { name: "Green", color: "#16A34A" },
    { name: "Blue", color: "#2563EB" },
    { name: "Purple", color: "#7C3AED" },
    { name: "Amber", color: "#D97706" },
  ];

  function saveProfile(): void {
    updateProfile(username, traderType);
  }

</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Settings</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">Tune the journal to how you trade.</p>
  </div>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-4">
    <!-- Secondary nav -->
    <div class="flex gap-1 overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white p-2 lg:col-span-1 lg:flex lg:flex-col">
      {#each navItems as item (item)}
        <button
          type="button"
          onclick={() => (activeNav = item)}
          class="block w-auto shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors lg:block lg:w-full {activeNav === item ? 'bg-gray-100 text-[#111827]' : 'text-gray-500 hover:bg-gray-50'}"
        >
          {item}
        </button>
      {/each}
    </div>

    <!-- Settings content -->
    <div class="flex flex-col gap-4 lg:col-span-3">
      {#if activeNav === "Profile"}
        <Card title="Profile" subtitle="Your identity in the journal.">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Username</span>
              <input
                type="text"
                class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
                bind:value={username}
              />
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Trader type</span>
              <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={traderType}>
                {#each traderTypes as t (t.id)}
                  <option value={t.id}>{t.label}</option>
                {/each}
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Base currency</span>
              <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={settingsState.baseCurrency}>
                {#each currencies as c (c.code)}
                  <option value={c.code}>{c.label}</option>
                {/each}
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Timezone</span>
              <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={settingsState.timezone}>
                {#each timezones as tz (tz)}
                  <option value={tz}>{tz}</option>
                {/each}
              </select>
            </label>
          </div>
          <p class="mt-2 text-[11px] text-gray-400">Base currency re-formats every amount systemwide.</p>
        </Card>

        <div class="flex justify-end">
          <button type="button" onclick={saveProfile} class="rounded-md bg-[var(--tj-accent)] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#15803D]">Save changes</button>
        </div>
      {:else if activeNav === "Notifications"}
        <Card title="Notifications" subtitle="What you want to hear about.">
          <div class="divide-y divide-[#F3F4F6]">
            <div class="flex items-center justify-between py-3">
              <div>
                <p class="text-[13px] font-medium text-[#111827]">Email alerts</p>
                <p class="mt-0.5 text-[11px] text-gray-500">Trade and risk summaries by email.</p>
              </div>
              <button type="button" role="switch" aria-label="Email alerts" aria-checked={emailAlerts} onclick={() => (emailAlerts = !emailAlerts)} class="relative h-5 w-9 rounded-full transition-colors {emailAlerts ? 'bg-[var(--tj-accent)]' : 'bg-[#D1D5DB]'}">
                <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all {emailAlerts ? 'left-[18px]' : 'left-0.5'}"></span>
              </button>
            </div>
            <div class="flex items-center justify-between py-3">
              <div>
                <p class="text-[13px] font-medium text-[#111827]">Trade reminders</p>
                <p class="mt-0.5 text-[11px] text-gray-500">Prompt to journal after each session.</p>
              </div>
              <button type="button" role="switch" aria-label="Trade reminders" aria-checked={tradeReminders} onclick={() => (tradeReminders = !tradeReminders)} class="relative h-5 w-9 rounded-full transition-colors {tradeReminders ? 'bg-[var(--tj-accent)]' : 'bg-[#D1D5DB]'}">
                <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all {tradeReminders ? 'left-[18px]' : 'left-0.5'}"></span>
              </button>
            </div>
            <div class="flex items-center justify-between py-3">
              <div>
                <p class="text-[13px] font-medium text-[#111827]">Weekly summary</p>
                <p class="mt-0.5 text-[11px] text-gray-500">A digest of your weekly P&amp;L.</p>
              </div>
              <button type="button" role="switch" aria-label="Weekly summary" aria-checked={weeklySummary} onclick={() => (weeklySummary = !weeklySummary)} class="relative h-5 w-9 rounded-full transition-colors {weeklySummary ? 'bg-[var(--tj-accent)]' : 'bg-[#D1D5DB]'}">
                <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all {weeklySummary ? 'left-[18px]' : 'left-0.5'}"></span>
              </button>
            </div>
          </div>
        </Card>
      {:else if activeNav === "Integrations"}
        <Card title="Integrations" subtitle="Connect your brokers and tools.">
          <div class="flex items-center justify-center rounded-xl border border-dashed border-[#E5E7EB] p-10 text-center">
            <p class="text-[13px] font-medium text-[#111827]">Coming soon</p>
          </div>
        </Card>
      {:else if activeNav === "Appearance"}
        <Card title="Appearance" subtitle="Accent colour applied systemwide. Changes take effect immediately.">
          <div class="flex flex-col gap-5">
            <div>
              <p class="mb-2 text-[11px] font-medium text-gray-600">Accent colour</p>
              <div class="flex gap-3">
                {#each accents as a (a.color)}
                  <button
                    type="button"
                    title={a.name}
                    aria-label={`Accent ${a.name}`}
                    onclick={() => (settingsState.accent = a.color)}
                    class="flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors {settingsState.accent === a.color ? 'border-[#111827]' : 'border-transparent'}"
                    style="background-color: {a.color};"
                  ></button>
                {/each}
              </div>
            </div>

            <div class="flex items-center justify-between rounded-xl border border-[#E5E7EB] p-3">
              <span class="text-[12px] font-medium text-[#111827]">Preview</span>
              <span class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white">Accent button</span>
            </div>
          </div>
        </Card>
      {/if}
    </div>
  </div>
</div>
