/**
 * App-wide settings: base currency, timezone, appearance (accent colour).
 * Module-level runes are allowed in `.svelte.ts` files, so this state is
 * shared reactively across the app. Changes are persisted to localStorage
 * by the layout effect (see `saveSettings`).
 */

export interface Settings {
  baseCurrency: string;
  timezone: string;
  accent: string;
}

const STORAGE_KEY = "tj-settings";

const DEFAULTS: Settings = {
  baseCurrency: "USD",
  timezone: "America/New_York",
  accent: "#16A34A",
};

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const saved = JSON.parse(raw) as Partial<Settings>;
    return {
      baseCurrency: typeof saved.baseCurrency === "string" ? saved.baseCurrency : DEFAULTS.baseCurrency,
      timezone: typeof saved.timezone === "string" ? saved.timezone : DEFAULTS.timezone,
      accent: typeof saved.accent === "string" ? saved.accent : DEFAULTS.accent,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export const settingsState = $state<Settings>(loadSettings());

/** Persist the current settings. Safe to call on every change. */
export function saveSettings(): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        baseCurrency: settingsState.baseCurrency,
        timezone: settingsState.timezone,
        accent: settingsState.accent,
      }),
    );
  } catch {
    // localStorage unavailable; keep in-memory only.
  }
}
