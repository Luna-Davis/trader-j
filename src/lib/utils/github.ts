import { openUrl } from "@tauri-apps/plugin-opener";

/** Repository that hosts the app's bug reports and feature requests. */
export const REPO_URL = "https://github.com/Luna-Davis/trader-j";
const NEW_ISSUE_URL = `${REPO_URL}/issues/new`;

export type IssueKind = "bug" | "feature";

const LABELS: Record<IssueKind, string> = {
  bug: "bug",
  feature: "enhancement",
};

// Keep the kind visible even when GitHub cannot apply labels for the reporter.
const TITLE_PREFIX: Record<IssueKind, string> = {
  bug: "[Bug] ",
  feature: "[Feature] ",
};

export interface IssueDraft {
  kind: IssueKind;
  title: string;
  body: string;
}

/** Build a prefilled "new issue" URL for the project repository. */
export function issueUrl(draft: IssueDraft): string {
  const prefix = TITLE_PREFIX[draft.kind];
  const title = draft.title.startsWith(prefix) ? draft.title : `${prefix}${draft.title}`;
  const params = new URLSearchParams({
    title,
    body: draft.body,
    labels: LABELS[draft.kind],
  });
  return `${NEW_ISSUE_URL}?${params.toString()}`;
}

/**
 * Open a prefilled GitHub issue for the user to review and submit.
 * Falls back to a normal navigation when the opener plugin is unavailable
 * (plain-browser mode).
 */
export async function openIssue(draft: IssueDraft): Promise<void> {
  const url = issueUrl(draft);
  try {
    await openUrl(url);
  } catch {
    window.location.href = url;
  }
}
