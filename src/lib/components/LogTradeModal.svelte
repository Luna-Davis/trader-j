<script lang="ts">
  import { saveTrade, updateTrade } from "$lib/state/trades.svelte";
  import { settingsState } from "$lib/state/settings.svelte";
  import { accountsForWorkspace, workspaceState } from "$lib/state/workspaces.svelte";
  import { todayIso } from "$lib/utils/date";
  import { formatCurrency } from "$lib/utils/format";
  import { inferContractSize, instrumentPair, quoteToAccountRate } from "$lib/utils/instruments";
  import type { Side, Trade } from "$lib/types";

  interface Props {
    onClose: () => void;
    editing?: Trade | null;
  }

  let { onClose, editing = null }: Props = $props();

  const today = todayIso();

  let symbol = $state("EURUSD");
  let side = $state<Side>("Long");
  let entryDate = $state(today);
  let exitDate = $state(today);
  let entryTime = $state("09:30");
  let exitTime = $state("10:45");
  let entryPrice = $state(1.085);
  let exitPrice = $state(1.089);
  let size = $state(1);
  let fees = $state(1.2);
  let stopLoss = $state(1.081);
  let takeProfit = $state(1.095);
  // Optional overrides. 0 means "use the inferred value for this symbol".
  let contractSizeOverride = $state(0);
  let fxRateOverride = $state(0);
  let setup = $state("Breakout");
  let account = $state("");
  let notes = $state("");

  const pair = $derived(instrumentPair(symbol));
  const inferredContractSize = $derived(inferContractSize(symbol));

  /** Quote -> account rate at a price, using the edited trade's conversion. */
  function conversionRate(price: number): number {
    return quoteToAccountRate({
      symbol,
      accountCurrency: settingsState.baseCurrency,
      price,
      fxRate: editing?.fxRate,
      conversionPair: editing?.conversionPair,
      conversionPrice: editing?.conversionPrice,
    });
  }

  const inferredFxRate = $derived(conversionRate(exitPrice));
  const contractSize = $derived(contractSizeOverride > 0 ? contractSizeOverride : inferredContractSize);
  const fxRate = $derived(fxRateOverride > 0 ? fxRateOverride : inferredFxRate);
  const dir = $derived(side === "Long" ? 1 : -1);

  let targetWorkspaceId = $derived(editing?.workspaceId ?? workspaceState.selectedId);

  // Populate the form when editing an existing trade.
  $effect(() => {
    const trade = editing;
    if (!trade) return;
    symbol = trade.symbol;
    side = trade.side;
    entryDate = trade.date;
    exitDate = trade.exitDate ?? trade.date;
    entryTime = trade.entryTime;
    exitTime = trade.exitTime;
    entryPrice = trade.entryPrice;
    exitPrice = trade.exitPrice;
    size = trade.size;
    fees = trade.fees;
    stopLoss = trade.stopLoss ?? 0;
    takeProfit = trade.takeProfit ?? 0;
    // Only keep an override when it differs from the inferred value, so the
    // form continues to follow the symbol/price for normal trades.
    contractSizeOverride =
      trade.contractSize && Math.abs(trade.contractSize - inferContractSize(trade.symbol)) > 1e-9
        ? trade.contractSize
        : 0;
    const derivedRate = quoteToAccountRate({
      symbol: trade.symbol,
      accountCurrency: settingsState.baseCurrency,
      price: trade.exitPrice,
      conversionPair: trade.conversionPair,
      conversionPrice: trade.conversionPrice,
    });
    fxRateOverride =
      trade.fxRate && Math.abs(trade.fxRate - derivedRate) > 1e-9 ? trade.fxRate : 0;
    setup = trade.setup;
    account = trade.account;
    notes = trade.notes ?? "";
  });

  // Default a new trade to the active workspace's first account.
  $effect(() => {
    if (editing) return;
    account = accountsForWorkspace(targetWorkspaceId)[0]?.name ?? "Unassigned";
  });

  const setups = ["Breakout", "Trend pull", "Pullback", "Fade", "Reversal", "Gap and go"];

  // Net = gross + swap + commission. The UI only exposes `fees`, so it acts
  // as the commission unless an imported trade carries a signed commission.
  const swap = $derived(editing?.swap ?? 0);
  const commission = $derived(editing?.commission ?? -fees);
  let netPnl = $derived(
    (exitPrice - entryPrice) * size * contractSize * fxRate * dir + swap + commission,
  );
  // Risk always uses the stop recorded at entry, not a later moved stop, and
  // is converted at the entry price.
  const riskStop = $derived(editing?.initialStopLoss ?? stopLoss);
  const riskFxRate = $derived(
    fxRateOverride > 0 ? fxRateOverride : conversionRate(entryPrice),
  );
  let risk = $derived(
    riskStop > 0 ? Math.abs(entryPrice - riskStop) * size * contractSize * riskFxRate : 0,
  );
  let rMultiple = $derived(risk > 0 ? netPnl / risk : 0);
  let currencyNote = $derived.by(() => {
    const base = settingsState.baseCurrency;
    if (!pair || pair.quote === base) return `Price P&L is already in ${base}.`;
    if (pair.base === base || fxRate !== 1) {
      return `Price P&L is in ${pair.quote}; converted to ${base} at ${fxRate.toPrecision(6)}.`;
    }
    return `Cross pair (${pair.pair}): set the FX rate to convert ${pair.quote} to ${base}.`;
  });

  let accountOptions = $derived.by(() => {
    const names = accountsForWorkspace(targetWorkspaceId).map((a) => a.name);
    if (account && !names.includes(account)) names.unshift(account);
    if (names.length === 0) names.push("Unassigned");
    return names;
  });

  function save(): void {
    const trade: Trade = {
      id: editing?.id ?? `T-${Date.now()}`,
      workspaceId: targetWorkspaceId,
      symbol,
      side,
      setup,
      status: editing?.status ?? "Closed",
      date: entryDate,
      exitDate: exitDate || entryDate,
      entryTime,
      exitTime,
      entryPrice,
      exitPrice,
      size,
      fees,
      // Persist only explicit overrides; P&L derives the rest from the symbol.
      contractSize: contractSizeOverride > 0 ? contractSizeOverride : undefined,
      fxRate: fxRateOverride > 0 ? fxRateOverride : undefined,
      // Carry internal fields through an edit; they have no form controls yet.
      swap: editing?.swap,
      commission: editing?.commission,
      initialStopLoss: editing?.initialStopLoss ?? (stopLoss > 0 ? stopLoss : undefined),
      ticket: editing?.ticket,
      session: editing?.session,
      conversionPair: editing?.conversionPair,
      conversionPrice: editing?.conversionPrice,
      stopLoss: stopLoss > 0 ? stopLoss : undefined,
      takeProfit: takeProfit > 0 ? takeProfit : undefined,
      account: account || "Unassigned",
      notes: notes || undefined,
    };
    const action = editing ? updateTrade(trade) : saveTrade(trade);
    void action.then(() => onClose());
  }
</script>

<!-- Log / edit a trade modal -->
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
  <div class="max-h-[90vh] w-[720px] max-w-full overflow-y-auto rounded-2xl bg-white shadow-2xl">
    <!-- Header -->
    <div class="flex items-start justify-between border-b border-[#E5E7EB] px-6 pt-5 pb-4">
      <div>
        <h2 class="text-[16px] font-semibold text-[#111827]">{editing ? "Edit trade" : "Log a trade"}</h2>
        <p class="mt-0.5 text-[12px] text-gray-500">{editing ? "Update this trade and see the result instantly." : "Record a new trade and see the result instantly."}</p>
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
                class="flex-1 rounded px-2 py-1 text-[12px] font-semibold transition-colors {side === s ? (s === 'Long' ? 'bg-[var(--tj-accent)] text-white' : 'bg-[#DC2626] text-white') : 'text-gray-500'}"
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
          <span class="mb-1 block text-[11px] font-medium text-gray-600">Fees ({settingsState.baseCurrency})</span>
          <input type="number" step="any" class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20" bind:value={fees} />
        </label>

        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">
            Contract size <span class="font-normal text-gray-400">(units per lot)</span>
          </span>
          <input
            type="number"
            step="any"
            class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
            placeholder={String(inferredContractSize)}
            value={contractSizeOverride > 0 ? contractSizeOverride : ""}
            oninput={(e) => (contractSizeOverride = Number(e.currentTarget.value) || 0)}
          />
        </label>
        <label class="block">
          <span class="mb-1 block text-[11px] font-medium text-gray-600">
            FX rate <span class="font-normal text-gray-400">(quote → {settingsState.baseCurrency})</span>
          </span>
          <input
            type="number"
            step="any"
            class="h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
            placeholder={inferredFxRate.toPrecision(6)}
            value={fxRateOverride > 0 ? fxRateOverride : ""}
            oninput={(e) => (fxRateOverride = Number(e.currentTarget.value) || 0)}
          />
        </label>
        <p class="col-span-2 -mt-2 text-[10px] text-gray-400">{currencyNote}</p>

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
            {#each accountOptions as option (option)}
              <option value={option}>{option}</option>
            {/each}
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
        <p class="text-[11px] text-[#14532D]">Risk {formatCurrency(risk)} · R {rMultiple.toFixed(2)}</p>
      </div>
      <p class="text-[20px] font-bold text-[var(--tj-accent)]">
        {netPnl >= 0 ? "+" : "−"}{formatCurrency(Math.abs(netPnl))}
      </p>
    </div>

    <!-- Footer -->
    <div class="flex items-center justify-between border-t border-[#E5E7EB] px-6 py-4">
      <label class="flex items-center gap-2 text-[11px] text-gray-500">
        <input type="checkbox" class="h-3.5 w-3.5 accent-[var(--tj-accent)]" /> Add to journal automatically
      </label>
      <div class="flex items-center gap-2">
        <button type="button" onclick={onClose} class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50">Cancel</button>
        <button type="button" onclick={save} class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">{editing ? "Save changes" : "Save trade"}</button>
      </div>
    </div>
  </div>
</div>
