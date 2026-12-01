<script lang="ts">
  import { workspaceState, selectWorkspace } from "$lib/state/workspaces.svelte";

  interface Props {
    onClose: () => void;
    onSelect: (id: string) => void;
  }

  let { onClose, onSelect }: Props = $props();
</script>

<div class="w-[220px] rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-2xl">
  <p class="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Switch workspace</p>

  {#each workspaceState.workspaces as o (o.id)}
    <button type="button" class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#374151] hover:bg-gray-50" onclick={() => { selectWorkspace(o.id); onSelect(o.id); }}>
      <span class="flex h-6 w-6 items-center justify-center rounded bg-[var(--tj-accent)] text-[9px] font-bold text-white">{o.name.charAt(0).toUpperCase()}</span>
      {o.name}
      {#if o.id === workspaceState.selectedId}
        <svg class="ml-auto h-3.5 w-3.5 text-[var(--tj-accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5" /></svg>
      {/if}
    </button>
  {/each}

  <div class="my-1 border-t border-[#E5E7EB]"></div>
  <button type="button" class="block w-full rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#374151] hover:bg-gray-50" onclick={() => onSelect("manage")}>Manage workspaces</button>
  <button type="button" class="block w-full rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#374151] hover:bg-gray-50" onclick={() => onSelect("create")}>Create workspace</button>
</div>
