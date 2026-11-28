<script lang="ts">
  import Card from "$lib/components/ui/Card.svelte";

  const navItems = ["Profile", "Trading preferences", "Notifications", "Billing", "Security", "Integrations"];

  let activeNav = $state("Trading preferences");

  let baseCurrency = $state("USD");
  let timezone = $state("America/New_York");
  let defaultAccount = $state("Personal account");
  let riskPerTrade = $state("1%");

  let autoLog = $state(true);
  let requireStopLoss = $state(true);
  let confirmClose = $state(false);
</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Settings</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">Tune the journal to how you trade.</p>
  </div>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-4">
    <!-- Secondary nav -->
    <div class="rounded-xl border border-[#E5E7EB] bg-white p-2 lg:col-span-1">
      {#each navItems as item (item)}
        <button
          type="button"
          onclick={() => (activeNav = item)}
          class="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors {activeNav === item ? 'bg-gray-100 text-[#111827]' : 'text-gray-500 hover:bg-gray-50'}"
        >
          {item}
        </button>
      {/each}
    </div>

    <!-- Settings content -->
    <div class="flex flex-col gap-4 lg:col-span-3">
      <Card title="Trading preferences" subtitle="Display, region and default behaviour.">
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Base currency</span>
              <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20">
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Timezone</span>
              <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20">
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
                <option value="Asia/Singapore">Asia/Singapore</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Default account</span>
              <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20">
                <option>Personal account</option>
                <option>Strategy lab</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-[11px] font-medium text-gray-600">Risk per trade</span>
              <input type="text" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20" value={riskPerTrade} />
            </label>
          </div>
        </div>
      </Card>

      <Card title="Trade defaults">
        <div class="divide-y divide-[#F3F4F6]">
          <div class="flex items-center justify-between py-3">
            <div>
              <p class="text-[13px] font-medium text-[#111827]">Auto-log trades</p>
              <p class="mt-0.5 text-[11px] text-gray-500">Create journal entries from broker fills automatically.</p>
            </div>
            <button type="button" role="switch" aria-label="Auto-log trades" aria-checked={autoLog} class="relative h-5 w-9 rounded-full transition-colors {autoLog ? 'bg-[#16A34A]' : 'bg-[#D1D5DB]'}">
              <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all {autoLog ? 'left-[18px]' : 'left-0.5'}"></span>
            </button>
          </div>
          <div class="flex items-center justify-between py-3">
            <div>
              <p class="text-[13px] font-medium text-[#111827]">Require stop loss</p>
              <p class="mt-0.5 text-[11px] text-gray-500">Block saving a trade without a stop loss.</p>
            </div>
            <button type="button" role="switch" aria-label="Require stop loss" aria-checked={requireStopLoss} class="relative h-5 w-9 rounded-full transition-colors {requireStopLoss ? 'bg-[#16A34A]' : 'bg-[#D1D5DB]'}">
              <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all {requireStopLoss ? 'left-[18px]' : 'left-0.5'}"></span>
            </button>
          </div>
          <div class="flex items-center justify-between py-3">
            <div>
              <p class="text-[13px] font-medium text-[#111827]">Confirm before closing</p>
              <p class="mt-0.5 text-[11px] text-gray-500">Ask before marking a trade closed.</p>
            </div>
            <button type="button" role="switch" aria-label="Confirm before closing" aria-checked={confirmClose} class="relative h-5 w-9 rounded-full transition-colors {confirmClose ? 'bg-[#16A34A]' : 'bg-[#D1D5DB]'}">
              <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all {confirmClose ? 'left-[18px]' : 'left-0.5'}"></span>
            </button>
          </div>
        </div>
      </Card>

      <div class="flex justify-end">
        <button type="button" class="rounded-md bg-[#16A34A] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#15803D]">Save changes</button>
      </div>
    </div>
  </div>
</div>
