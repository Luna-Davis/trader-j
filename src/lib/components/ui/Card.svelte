<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title?: string;
    subtitle?: string;
    actionLabel?: string;
    onAction?: () => void;
    children: Snippet;
    class?: string;
  }

  let { title, subtitle, actionLabel, onAction, children, class: className = "" }: Props = $props();
</script>

<section class={`rounded-xl border border-[#E5E7EB] bg-white ${className}`}>
  {#if title}
    <header class="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
      <div>
        <h3 class="text-[13px] font-semibold text-[#111827]">{title}</h3>
        {#if subtitle}
          <p class="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>
        {/if}
      </div>
      {#if actionLabel}
        <button type="button" onclick={onAction} class="text-[12px] font-semibold text-[var(--tj-accent)] hover:underline">
          {actionLabel}
        </button>
      {/if}
    </header>
  {/if}
  <div class="p-5">{@render children()}</div>
</section>
