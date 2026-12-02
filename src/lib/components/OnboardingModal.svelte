<script lang="ts">
  import { ui } from "$lib/state/ui.svelte";

  interface Step {
    id: string;
    title: string;
    body: string;
    cta: string;
    /** Primary action performed by the final step. */
    action?: () => void;
    /** Optional shortcut offered alongside "Next". */
    jump?: { label: string; run: () => void };
  }

  const steps: Step[] = [
    {
      id: "welcome",
      title: "Welcome to Trader Journal",
      body: "A pocket notebook for your trading: log the trade, see the result, learn from it.",
      cta: "Get started",
    },
    {
      id: "log",
      title: "Log your first trade",
      body: "Use Log trade to record symbol, side, entry/exit prices, size and fees. Risk and the R-multiple come from the stop loss you set at entry, so moving the stop later never rewrites your original risk.",
      cta: "Next",
      jump: { label: "Open log trade", run: openLogTrade },
    },
    {
      id: "review",
      title: "Read the result",
      body: "Overview, journal, analytics and calendar all compute net P&L from the same formula: gross + swap + commission, converted into your account currency.",
      cta: "Next",
      jump: { label: "See overview", run: openOverview },
    },
    {
      id: "export",
      title: "Review & export",
      body: "Filter and search your journal, then export the filtered trades to CSV from the journal toolbar.",
      cta: "Open journal",
      action: openJournal,
    },
  ];

  let stepIndex = $state(0);
  const step = $derived(steps[Math.min(stepIndex, steps.length - 1)]);

  function finish(): void {
    ui.onboardingDone = true;
  }

  /** Advance through the tour; the last step runs its feature action. */
  function primaryAction(): void {
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
      return;
    }
    if (step.action) step.action();
    else finish();
  }

  function openLogTrade(): void {
    ui.onboardingDone = true;
    ui.logTradeOpen = true;
  }

  function openOverview(): void {
    ui.onboardingDone = true;
    ui.screen = "overview";
  }

  function openJournal(): void {
    ui.onboardingDone = true;
    ui.screen = "journal";
  }
</script>

<!-- First-run tutorial -->
<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6">
  <div class="max-h-[90vh] w-[560px] max-w-full overflow-y-auto rounded-2xl bg-white shadow-2xl">
    <!-- Header -->
    <div class="flex items-start justify-between border-b border-[#E5E7EB] px-4 pt-5 pb-4 sm:px-6">
      <div>
        <h2 class="text-[16px] font-semibold text-[#111827]">{step.title}</h2>
        <p class="mt-0.5 text-[12px] text-gray-500">Step {stepIndex + 1} of {steps.length}</p>
      </div>
      <button
        type="button"
        aria-label="Close onboarding"
        class="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-[#111827]"
        onclick={() => finish()}
      >
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
    </div>

    <!-- Body -->
    <div class="px-4 py-5 sm:px-6">
      <p class="text-[13px] leading-relaxed text-gray-600">{step.body}</p>
    </div>

    <!-- Footer -->
    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] px-4 py-4 sm:px-6">
      <button
        type="button"
        onclick={() => finish()}
        class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
      >
        Skip
      </button>
      <div class="flex flex-wrap items-center gap-2">
        {#if stepIndex > 0}
          <button
            type="button"
            onclick={() => (stepIndex -= 1)}
            class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
          >
            Back
          </button>
        {/if}
        {#if step.jump}
          <button
            type="button"
            onclick={step.jump.run}
            class="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-gray-50"
          >
            {step.jump.label}
          </button>
        {/if}
        <button
          type="button"
          onclick={primaryAction}
          class="rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]"
        >
          {step.cta}
        </button>
      </div>
    </div>
  </div>
</div>
