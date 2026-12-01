<script lang="ts">
  import { saveTrade } from "$lib/state/trades.svelte";
  import type { Trade } from "$lib/types";

  interface Props {
    onClose: () => void;
  }

  let { onClose }: Props = $props();

  let symbol = $state("EURUSD");
  let side = $state<"Long" | "Short">("Long");
  let entryDate = $state("2026-11-23");
  let exitDate = $state("2026-11-23");
  let entryTime = $state("09:30");
  let exitTime = $state("10:45");
  let entryPrice = $state(1.085);
  let exitPrice = $state(1.089);
  let size = $state(1);
  let fees = $state(1.2);
  let stopLoss = $state(1.081);
  let takeProfit = $state(1.095);
  let setup = $state("Breakout");
  let account = $state("Personal account");
  let notes = $state("");

  const setups = ["Breakout", "Trend pull", "Pullback", "Fade", "Reversal", "Gap and go"];

  let grossPnl = $derived((exitPrice - entryPrice) * size * (side === "Long" ? 1 : -1) - fees);
  let risk = $derived(Math.abs(entryPrice - stopLoss) * size);
  let rMultiple = $derived(risk > 0 ? ((exitPrice - entryPrice) * size * (side === "Long" ? 1 : -1)) / risk : 0);

  function save(): void {
    const trade: Trade = {
      id: `T-${Date.now()}`,
      symbol,
      side,
      setup,
      status: "Closed",
      date: entryDate,
      entryTime,
      exitTime,
      entryPrice,
      exitPrice,
      size,
      fees,
      stopLoss: stopLoss || undefined,
      takeProfit: takeProfit || undefined,
      account,
      notes: notes || undefined,
    };
    void saveTrade(trade).then(() => onClose());
  }
</script>

<!-- Log a trade modal -->
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
  <div class="max-h-[90vh] w-[720px] max-w-full overflow-y-auto rounded-2xl bg-white shadow-2xl">
    <!-- Header -->
    <div class="flex items-start justify-between border-b border-[#E5E7EB] px-6 pt-5 pb-4">
      <div>
        <h2 class="text-[16px] font-semibold text-[#111827]">Log a trade</h2>
        <p class="mt-0.5 text-[12px] text-gray-500">Record a new trade and see the result instantly.</p>
      </div>
      <button type="button" onclick={onClose} aria-label="Close log trade dialog" class="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-[#111827]">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>

    <!-- Body -->
    <div class="px-6 py-5">
      <div class="grid grid-cols-2 gap-x-4 gap-y-4">
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Symbol</span>
          <input type="text" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={symbol} />
        </label>

        <div class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Side</span>
          <div class="flex h-9 items-center rounded-md border border-[#E5E7EB] bg-gray-50 p-0.5">
            {#each ["Long", "Short"] as s (s)}
              <button
                type="button"
                onclick={() => (side = s as "Long" | "Short")}
                class="flex-1 rounded px-2 py-1 text-[12px] font-semibold transition-colors {side === s ? (s === "Long" ? 'bg-[var(--tj-accent)] text-white' : 'bg-[#DC2626] text-white') : 'text-gray-500'}"
              >
                {s}
              </button>
            {/each}
          </div>
        </div>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Entry date</span>
          <input type="date" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={entryDate} />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Exit date</span>
          <input type="date" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={exitDate} />
        </label>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Entry time</span>
          <input type="time" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={entryTime} />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Exit time</span>
          <input type="time" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={exitTime} />
        </label>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Entry price</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={entryPrice} />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Exit price</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={exitPrice} />
        </label>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Position size</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={size} />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Fees</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={fees} />
        </label>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Stop loss</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={stopLoss} />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Take profit</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={takeProfit} />
        </label>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Setup</span>
          <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={setup}>
            {#each setups as s (s)}
              <option value={s}>{s}</option>
            {/each}
          </select>
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Account</span>
          <select class="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={account}>
            <option>Personal account</option>
            <option>Strategy lab</option>
          </select>
        </label>
      </div>

      <!-- Notes + tags + upload -->
      <div class="mt-4">
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Notes</span>
          <textarea rows="2" class="w-full rounded-md border border-[#E5E7EB] px-2.5 py-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" placeholder="What was the thesis?" bind:value={notes}></textarea>
        </label>
        <div class="mt-3 flex items-center justify-between">
          <span class="text-[11px] font-medium text-gray-600">Tags</span>
          <div class="flex gap-1.5">
            {#each ["Breakout", "Trend", "Reversal"] as t (t)}
              <button type="button" class="rounded-full border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-50">{t}</button>
            {/each}
          </div>
        </div>
        <div class="mt-3">
          <div class="rounded-lg border border-dashed border-[#9CA3AF] p-4 text-center text-[11px] text-gray-500">Drag and drop a chart screenshot here</div>
        </div>
      </div>
    </div>

    <!-- Summary strip -->
    <div class="mx-6 mb-2 flex items-center justify-between rounded-lg bg-[#DCFCE7] px-4 py-3">
      <div>
        <p class="text-[10px] font-medium uppercase tracking-wide text-[#15803D]">Result</p>
        <p class="text-[11px] text-[#14532D]">Risk {risk.toFixed(2)} · R {rMultiple.toFixed(2)}</p>
      </div>
      <p class="text-[20px] font-bold text-[var(--tj-accent)]">{grossPnl >= 0 ? "+" : "−"}${Math.abs(Math.round(grossPnl * 100) / 100).toLocaleString()}</p>
    </div>

    <!-- Footer -->
    <div class="flex items-center justify-between border-t border-[#E5E7EB] px-6 py-4">
      <label class="flex items-center gap-2 text-[11px] text-gray-500">
        <input type="checkbox" class="h-3.5 w-3.5 accent-[var(--tj-accent)]" /> Add to journal automatically
      </label>
      <div class="flex items-center gap-2">
        <button type="button" onclick={onClose} class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">Cancel</button>
        <button type="button" onclick={save} class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">Save trade</button>
      </div>
    </div>
  </div>
</div>
