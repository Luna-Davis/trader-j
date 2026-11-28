<script lang="ts">
  const categories = [
    { icon: "rocket", title: "Getting started", description: "Set up your first workspace and journal your first trade." },
    { icon: "book", title: "Trade journaling", description: "How to tag setups, add notes and review your tape." },
    { icon: "chart", title: "Analytics & reports", description: "Understand win rate, expectancy and equity curves." },
    { icon: "user", title: "Account & settings", description: "Manage profiles, billing and integrations." },
  ];

  const articles = [
    "How do I tag a trade setup?",
    "Where do I find my profit factor?",
    "Can I export my journal?",
    "How is the win rate calculated?",
    "Connecting a broker account",
    "Interpreting the calendar heatmap",
  ];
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
      <input type="text" placeholder="Search help articles" class="w-full bg-transparent text-[13px] outline-none placeholder:text-gray-400" />
    </div>
  </div>

  <!-- Categories -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {#each categories as c (c.title)}
      <div class="rounded-xl border border-[#E5E7EB] bg-white p-4">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#16A34A]">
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
      </div>
    {/each}
  </div>

  <!-- Popular articles + support -->
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
      <h3 class="text-[13px] font-semibold text-[#111827]">Popular articles</h3>
      <div class="mt-3 divide-y divide-[#F3F4F6]">
        {#each articles as a (a)}
          <button type="button" class="flex w-full items-center justify-between py-2.5 text-left text-[12px] font-medium text-[#374151] hover:text-[#111827]">
            {a}
            <svg class="h-3.5 w-3.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        {/each}
      </div>
    </div>

    <div class="flex flex-col gap-4">
      <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h3 class="text-[13px] font-semibold text-[#111827]">Need a hand?</h3>
        <p class="mt-1 text-[11px] text-gray-500">We reply within a day.</p>
        <button type="button" class="mt-3 rounded-md bg-[#16A34A] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#15803D]">Contact support</button>
      </div>
      <div class="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h3 class="text-[13px] font-semibold text-[#111827]">Share your feedback</h3>
        <p class="mt-1 text-[11px] text-gray-500">Tell us what to build next.</p>
        <button type="button" class="mt-3 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#374151] hover:bg-gray-50">Send feedback</button>
      </div>
    </div>
  </div>
</div>
