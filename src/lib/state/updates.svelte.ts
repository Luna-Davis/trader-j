import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

/**
 * Available-update banner state. The app never installs an update without the
 * user asking for it: startup only checks, then exposes the result here.
 */
export const updateState = $state<{
  version: string | null;
  installing: boolean;
  error: string | null;
}>({
  version: null,
  installing: false,
  error: null,
});

let pendingUpdate: Update | null = null;

/**
 * Check the app against the configured updater endpoint (the GitHub release
 * for this repository). Returns the available update, or null when none is
 * found / the check fails (e.g. offline or dev mode).
 */
export async function checkForUpdates(): Promise<Update | null> {
  try {
    const update = await check();
    return update ?? null;
  } catch {
    // No update available, backend unreachable, or dev mode: treat as none.
    return null;
  }
}

/** Show the update banner for an available update. */
export function promptUpdate(update: Update): void {
  pendingUpdate = update;
  updateState.version = update.version;
  updateState.error = null;
}

/** Hide the banner without installing; it is offered again on next launch. */
export function dismissUpdate(): void {
  pendingUpdate = null;
  updateState.version = null;
  updateState.error = null;
}

/** Download and install an available update, then restart the app. */
export async function installUpdate(update: Update): Promise<void> {
  await update.downloadAndInstall((event) => {
    if (event.event === "Finished") {
      // Install completed; relaunch to move onto the new version.
    }
  });
  await relaunch();
}

/** Install the update behind the banner, reporting failures in place. */
export async function installPendingUpdate(): Promise<void> {
  if (!pendingUpdate || updateState.installing) return;
  updateState.installing = true;
  updateState.error = null;
  try {
    await installUpdate(pendingUpdate);
  } catch (error) {
    updateState.error = error instanceof Error ? error.message : String(error);
    updateState.installing = false;
  }
}
