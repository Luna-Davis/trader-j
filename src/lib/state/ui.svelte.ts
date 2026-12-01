import type { ScreenId } from "../types";

/**
 * Cross-screen UI state for the SPA shell. Module-level runes are allowed
 * in `.svelte.ts` files, so this state is shared between +page.svelte and
 * the components that render it.
 */
export const ui = $state<{
  screen: ScreenId;
  logTradeOpen: boolean;
  range: { start: string; end: string } | null;
  search: string;
}>({
  screen: "overview",
  logTradeOpen: false,
  range: null,
  search: "",
});
