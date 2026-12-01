<script lang="ts">
  import { completeProfile } from "$lib/state/profile.svelte";

  interface Props {
    onDone: () => void;
  }

  let { onDone }: Props = $props();

  let username = $state("");
  let traderType = $state("Day");

  function finish(): void {
    completeProfile(username, traderType);
    onDone();
  }
</script>

<!-- First-load profile setup -->
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
  <div class="w-[440px] max-w-full rounded-2xl bg-white shadow-2xl">
    <div class="border-b border-[#E5E7EB] px-6 pt-5 pb-4">
      <h2 class="text-[16px] font-semibold text-[#111827]">Welcome to Trader Journal</h2>
      <p class="mt-0.5 text-[12px] text-gray-500">Tell us who you are to personalise your journal.</p>
    </div>
    <div class="px-6 py-5">
      <label class="block">
        <span class="mb-1 block text-[11px] font-medium text-gray-600">Username</span>
        <input
          type="text"
          class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
          placeholder="e.g. luna"
          bind:value={username}
        />
      </label>
      <label class="mt-4 block">
        <span class="mb-1 block text-[11px] font-medium text-gray-600">Trader type</span>
        <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={traderType}>
          <option value="Day">Day trader</option>
          <option value="Swing">Swing trader</option>
          <option value="Position">Position trader</option>
          <option value="Investor">Investor</option>
        </select>
      </label>
    </div>
    <div class="flex justify-end border-t border-[#E5E7EB] px-6 py-4">
      <button type="button" onclick={finish} class="rounded-md bg-[var(--tj-accent)] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#15803D]">Start journaling</button>
    </div>
  </div>
</div>
