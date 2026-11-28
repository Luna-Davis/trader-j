<script lang="ts">
  interface Props {
    onClose: () => void;
  }

  let { onClose }: Props = $props();

  const options = [
    { id: "ws-personal", name: "Personal workspace", active: true },
    { id: "ws-lab", name: "Strategy lab", active: false },
  ];
</script>

<div class="w-[220px] rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-2xl">
  <p class="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Switch workspace</p>

  {#each options as o (o.id)}
    <button type="button" class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-[13px] font-medium text-[#374151] hover:bg-gray-50">
      <span class="flex h-6 w-6 items-center justify-center rounded bg-[#16A34A] text-[9px] font-bold text-white">P</span>
      {o.name}
      {#if o.active}
        <svg class="ml-auto h-3.5 w-3.5 text-[#16A34A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5" /></svg>
      {/if}
    </button>
  {/each}

  <div class="my-1 border-t border-[#E5E7EB]"></div>

  <button type="button" class="block w-full rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#374151] hover:bg-gray-50">Manage workspaces</button>
  <button type="button" class="block w-full rounded-lg px-2 py-2 text-left text-[13px] font-medium text-[#374151] hover:bg-gray-50">Create workspace</button>
</div>
