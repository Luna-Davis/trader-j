import type { Profile } from "../types";

const STORAGE_KEY = "tj-profile";

/**
 * User profile. Populated on first load via the setup modal and used
 * throughout the app (top bar identity, trade attribution, etc.).
 */
export const profileState = $state<Profile>({
  username: "",
  traderType: "Day",
});

export const profileSet = $state<{ value: boolean }>({ value: false });

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ username: profileState.username, traderType: profileState.traderType }));
  } catch {
    // localStorage unavailable; keep in-memory only.
  }
}

/** Restore a previously saved profile on startup. */
export function initProfile(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Profile>;
      profileState.username = saved.username ?? "";
      profileState.traderType = saved.traderType ?? "Day";
      if (saved.username) profileSet.value = true;
    }
  } catch {
    // ignore corrupt storage
  }
}

export function completeProfile(username: string, traderType: string): void {
  profileState.username = username;
  profileState.traderType = traderType;
  profileSet.value = true;
  persist();
}

export function updateProfile(username: string, traderType: string): void {
  profileState.username = username;
  profileState.traderType = traderType;
  persist();
}
