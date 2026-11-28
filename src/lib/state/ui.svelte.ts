import type { ScreenId } from "../types";

/**
 * Cross-screen UI state for the SPA shell. Module-level runes are allowed
 * in `.svelte.ts` files, so this state is shared between +page.svelte and
 * the components that render it.
 */
export const ui = $state({
  screen: "overview" as ScreenId,
  logTradeOpen: false,
});
