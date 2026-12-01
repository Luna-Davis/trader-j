<script lang="ts">
  import type { Snippet } from "svelte";
  import { settingsState } from "$lib/state/settings.svelte";
  import "../app.css";

  let { children }: { children: Snippet } = $props();

  // Apply appearance settings systemwide on <html>.
  $effect(() => {
    document.documentElement.style.setProperty("--tj-accent", settingsState.accent);
  });
</script>

{@render children()}
