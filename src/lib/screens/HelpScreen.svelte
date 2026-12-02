<script lang="ts">
  import { openIssue } from "$lib/utils/github";

  interface Article {
    id: string;
    title: string;
    category: string;
    body: string;
  }

  const categories = [
    { icon: "rocket", title: "Getting started", description: "Set up your first workspace and journal your first trade." },
    { icon: "book", title: "Trade journaling", description: "How to tag setups, add notes and review your tape." },
    { icon: "chart", title: "Analytics & reports", description: "Understand win rate, expectancy and equity curves." },
    { icon: "user", title: "Account & settings", description: "Manage profiles, appearance and integrations." },
  ];

  const articles: Article[] = [
    {
      id: "tag-setup",
      title: "How do I tag a trade setup?",
      category: "Trade journaling",
      body: "When logging a trade, pick a setup type (Breakout, Trend pull, Pullback, Fade, Reversal, Gap and go). Analytics groups your P&L by setup so you can see which setups perform best.",
    },
    {
      id: "profit-factor",
      title: "Where do I find my profit factor?",
      category: "Analytics & reports",
      body: "Profit factor appears on the Trading overview KPI card. It is gross wins divided by gross losses across your closed trades in the selected range.",
    },
    {
      id: "export-journal",
      title: "Can I export my journal?",
      category: "Trade journaling",
      body: "Open the Trade journal and use Export to download the currently filtered trades as a CSV file. Your trades are stored locally in your SQLite database.",
    },
    {
      id: "win-rate",
      title: "How is the win rate calculated?",
      category: "Analytics & reports",
      body: "Win rate is the number of winning closed trades divided by total closed trades in the selected date range. Open trades are excluded.",
    },
    {
      id: "connect-broker",
      title: "Connecting a broker account",
      category: "Account & settings",
      body: "Broker integrations are not available yet. For now you add trades manually with the Log trade button.",
    },
    {
      id: "calendar-heatmap",
      title: "Interpreting the calendar heatmap",
      category: "Analytics & reports",
      body: "On the Calendar, each day is shaded by realised P&L. Green days are profitable, red days are losing. Select a day to see its trades.",
    },
    {
      id: "first-trade",
      title: "Log your first trade",
      category: "Getting started",
      body: "Click \"Log trade\" in the top bar. Fill in symbol, side, prices, size and fees; we compute risk, R-multiple and P&L. Saved trades appear in your journal, overview, analytics and calendar.",
    },
    {
      id: "workspaces",
      title: "How do workspaces work?",
      category: "Getting started",
      body: "A workspace keeps a separate set of trades. Use the workspace switcher in the sidebar; manage workspaces on the Workspaces screen.",
    },
  ];

  let query = $state("");
  let activeCategory = $state<string | null>(null);
  let openArticleId = $state<string | null>(null);

  let contactOpen = $state(false);
  let contactSent = $state(false);
  let contactTitle = $state("");
  let contactMessage = $state("");
  let feedbackOpen = $state(false);
  let feedbackSent = $state(false);
  let feedbackTitle = $state("");
  let feedbackText = $state("");

  let shownArticles = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat = activeCategory === null || a.category === activeCategory;
      const matchesQuery = q === "" || a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  });

  function toggleCategory(title: string): void {
    activeCategory = activeCategory === title ? null : title;
  }

  /** Contact support opens a prefilled bug report on GitHub. */
  function submitBug(): void {
    void openIssue({
      kind: "bug",
      title: contactTitle.trim() || "Something went wrong",
      body: contactMessage.trim(),
    });
    contactSent = true;
  }

  /** Feedback opens a prefilled feature request on GitHub. */
  function submitFeature(): void {
    void openIssue({
      kind: "feature",
      title: feedbackTitle.trim() || "New feature idea",
      body: feedbackText.trim(),
    });
    feedbackSent = true;
  }
</script>

<div class="flex flex-col gap-4">
  <div>
    <h1 class="text-[18px] font-semibold text-[#111827]">Help center</h1>
    <p class="mt-0.5 text-[12px] text-gray-500">Answers for every part of the trading journal.</p>
  </div>

  <!-- Hero -->
  <div class="rounded-2xl bg-[#DCFCE7] p-6">
    <h2 class="text-[20px] font-bold text-[#14532D]">How can I help?</h2>
    <p class="mt-1 text-[12px] text-[#166534]">Search for guides, answers and workarounds.</p>
    <div class="mt-4 flex items-center gap-2 rounded-lg bg-white px-3 py-2.5">
      <svg class="h-4 w-4 shrink-0 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      <input type="text" placeholder="Search help articles" class="w-full bg-transparent text-[13px] outline-none placeholder:text-gray-400" bind:value={query} />
    </div>
  </div>

  <!-- Categories -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {#each categories as c (c.title)}
      <button
        type="button"
        onclick={() => toggleCategory(c.title)}
        class="rounded-xl border bg-white p-4 text-left transition-colors {activeCategory === c.title ? 'border-[var(--tj-accent)] ring-2 ring-[var(--tj-accent)]/30' : 'border-[#E5E7EB] hover:border-[#9CA3AF]'}"
      >
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCFCE7] text-[var(--tj-accent)]">
          {#if c.icon === "rocket"}
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /></svg>
          {:else if c.icon === "book"}
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
          {:else if c.icon === "chart"}
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /></svg>
          {:else}
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></svg>
          {/if}
        </div>
        <p class="mt-2 text-[13px] font-semibold text-[#111827]">{c.title}</p>
        <p class="mt-1 text-[11px] leading-snug text-gray-500">{c.description}</p>
      </button>
    {/each}
  </div>

  <!-- Popular articles + support -->
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <h3 class="text-[13px] font-semibold text-[#111827]">Popular articles</h3>
      <div class="mt-3 divide-y divide-[#F3F4F6]">
        {#each shownArticles as a (a.id)}
          <div class="py-2.5">
            <button type="button" class="flex w-full items-center justify-between text-left text-[12px] font-medium text-[#374151] hover:text-[#111827]" onclick={() => (openArticleId = openArticleId === a.id ? null : a.id)}>
              {a.title}
              <svg class="h-3.5 w-3.5 shrink-0 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
            </button>
            {#if openArticleId === a.id}
              <p class="mt-1.5 text-[11px] leading-snug text-gray-500">{a.body}</p>
            {/if}
          </div>
        {/each}
        {#if shownArticles.length === 0}
          <p class="py-2.5 text-[11px] text-gray-400">No articles match your search.</p>
        {/if}
      </div>
      <button type="button" class="mt-3 text-left text-[12px] font-semibold text-[var(--tj-accent)] hover:underline" onclick={() => (activeCategory = null)}>Clear filters</button>
    </div>

    <div class="flex flex-col gap-4">
      <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h3 class="text-[13px] font-semibold text-[#111827]">Need a hand?</h3>
        <p class="mt-1 text-[11px] text-gray-500">Report a bug on GitHub and we'll take it from there.</p>
        {#if contactOpen}
          {#if contactSent}
            <p class="mt-3 text-[12px] font-medium text-[var(--tj-accent)]">Opening GitHub in your browser…</p>
          {:else}
            <input
              type="text"
              class="mt-3 h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
              placeholder="Short summary"
              bind:value={contactTitle}
            />
            <textarea
              class="mt-2 w-full rounded-md border border-[#E5E7EB] p-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
              rows="3"
              placeholder="What went wrong? Steps to reproduce help."
              bind:value={contactMessage}
            ></textarea>
            <button
              type="button"
              class="mt-2 rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!contactMessage.trim()}
              onclick={submitBug}
            >
              Report a bug
            </button>
          {/if}
        {:else}
          <button type="button" class="mt-3 rounded-md bg-[var(--tj-accent)] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]" onclick={() => (contactOpen = true)}>Contact support</button>
        {/if}
      </div>
      <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h3 class="text-[13px] font-semibold text-[#111827]">Share your feedback</h3>
        <p class="mt-1 text-[11px] text-gray-500">Send a feature request to the GitHub repo.</p>
        {#if feedbackOpen}
          {#if feedbackSent}
            <p class="mt-3 text-[12px] font-medium text-[var(--tj-accent)]">Opening GitHub in your browser…</p>
          {:else}
            <input
              type="text"
              class="mt-3 h-9 w-full rounded-md border border-[#E5E7EB] px-2.5 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
              placeholder="Feature name or short summary"
              bind:value={feedbackTitle}
            />
            <textarea
              class="mt-2 w-full rounded-md border border-[#E5E7EB] p-2 text-[12px] outline-none focus:border-[var(--tj-accent)] focus:ring-2 focus:ring-[var(--tj-accent)]/20"
              rows="3"
              placeholder="What should we build, and why?"
              bind:value={feedbackText}
            ></textarea>
            <button
              type="button"
              class="mt-2 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#374151] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!feedbackText.trim()}
              onclick={submitFeature}
            >
              Request a feature
            </button>
          {/if}
        {:else}
          <button type="button" class="mt-3 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#374151] hover:bg-gray-50" onclick={() => (feedbackOpen = true)}>Send feedback</button>
        {/if}
      </div>
    </div>
  </div>
</div>
