import { invoke } from "@tauri-apps/api/core";

const LS_KEY = "tj-notifications";

/**
 * Notification preferences. Mirrors the Settings -> Notifications tab.
 * Module-level runes are allowed in `.svelte.ts` files, so this state is
 * shared between the settings screen and any future consumers.
 */
export interface NotificationSettings {
  emailAlerts: boolean;
  tradeReminders: boolean;
  weeklySummary: boolean;
}

const DEFAULTS: NotificationSettings = {
  emailAlerts: true,
  tradeReminders: true,
  weeklySummary: false,
};

function loadLocal(): NotificationSettings {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return { ...DEFAULTS };
    const saved = JSON.parse(raw) as Partial<NotificationSettings>;
    return {
      emailAlerts: typeof saved.emailAlerts === "boolean" ? saved.emailAlerts : DEFAULTS.emailAlerts,
      tradeReminders: typeof saved.tradeReminders === "boolean" ? saved.tradeReminders : DEFAULTS.tradeReminders,
      weeklySummary: typeof saved.weeklySummary === "boolean" ? saved.weeklySummary : DEFAULTS.weeklySummary,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function writeLocal(settings: NotificationSettings): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(settings));
  } catch {
    // localStorage unavailable
  }
}

export const notificationsState = $state<NotificationSettings>(loadLocal());

/** Persist the current notification preferences. Safe to call on every change. */
export function saveNotifications(): void {
  writeLocal(notificationsState);
}

/** Keys accepted by the backend, mapped to their setting name. */
const KEY_TO_SETTING: Record<string, keyof NotificationSettings> = {
  email_alerts: "emailAlerts",
  trade_reminders: "tradeReminders",
  weekly_summary: "weeklySummary",
};

export async function loadNotifications(): Promise<void> {
  try {
    const rows = (await invoke("list_notifications")) as Array<{
      id: string;
      key: string;
      enabled: boolean;
      updatedAt: string;
    }>;
    const next: NotificationSettings = { ...DEFAULTS };
    for (const row of rows) {
      const setting = KEY_TO_SETTING[row.key];
      if (setting) next[setting] = row.enabled;
    }
    notificationsState.emailAlerts = next.emailAlerts;
    notificationsState.tradeReminders = next.tradeReminders;
    notificationsState.weeklySummary = next.weeklySummary;
  } catch {
    notificationsState.emailAlerts = loadLocal().emailAlerts;
    notificationsState.tradeReminders = loadLocal().tradeReminders;
    notificationsState.weeklySummary = loadLocal().weeklySummary;
  }
}

/**
 * Upsert one notification preference and mirror it into local state.
 * Falls back to local-only when the Tauri backend is unavailable.
 */
export async function updateNotification(key: string, enabled: boolean): Promise<void> {
  const notification = {
    id: key,
    key,
    enabled,
    updatedAt: new Date().toISOString(),
  };
  try {
    await invoke("update_notification", { notification });
  } catch {
    // Not running inside Tauri (or backend unavailable): keep local-only.
  }
  if (key === "email_alerts") notificationsState.emailAlerts = enabled;
  else if (key === "trade_reminders") notificationsState.tradeReminders = enabled;
  else if (key === "weekly_summary") notificationsState.weeklySummary = enabled;
  saveNotifications();
}
