/**
 * App-wide settings: base currency, timezone, appearance (accent colour).
 * Module-level runes are allowed in `.svelte.ts` files, so this state is
 * shared reactively across the app and changes (e.g. base currency) are
 * picked up systemwide via the format helpers and appearance effect.
 */
export const settingsState = $state<{
  baseCurrency: string;
  timezone: string;
  accent: string;
}>({
  baseCurrency: "USD",
  timezone: "America/New_York",
  accent: "#16A34A",
});
