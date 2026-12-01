<script lang="ts">
  import type { Snippet } from "svelte";
  import { settingsState, saveSettings } from "$lib/state/settings.svelte";
  import "../app.css";

  let { children }: { children: Snippet } = $props();

  // Apply appearance settings systemwide on <html> and persist every change.
  $effect(() => {
    document.documentElement.style.setProperty("--tj-accent", settingsState.accent);
    saveSettings();
  });
</script>

{@render children()}
