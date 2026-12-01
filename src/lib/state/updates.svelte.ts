import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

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

/** Download and install an available update, then restart the app. */
export async function installUpdate(update: Update): Promise<void> {
  await update.downloadAndInstall((event) => {
    if (event.event === "Finished") {
      // Install completed; relaunch to move onto the new version.
    }
  });
  await relaunch();
}
