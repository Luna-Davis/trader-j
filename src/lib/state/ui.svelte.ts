import type { ScreenId, Trade } from "../types";

/**
 * Cross-screen UI state for the SPA shell. Module-level runes are allowed
 * in `.svelte.ts` files, so this state is shared between +page.svelte and
 * the components that render it.
 */
export const ui = $state<{
  screen: ScreenId;
  logTradeOpen: boolean;
  /** Trade being edited in the log-trade modal; null means "create". */
  editingTrade: Trade | null;
  range: { start: string; end: string } | null;
  search: string;
  /** Off-canvas navigation drawer, used below the `lg` breakpoint. */
  sidebarOpen: boolean;
  /** Whether the first-run tutorial has been dismissed. */
  onboardingDone: boolean;
}>({
  screen: "overview",
  logTradeOpen: false,
  editingTrade: null,
  range: null,
  search: "",
  sidebarOpen: false,
  onboardingDone: false,
});
