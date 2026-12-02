import { describe, expect, it } from "vitest";
import { issueUrl, REPO_URL } from "./github";

function parse(url: string): URL {
  return new URL(url);
}

describe("issueUrl", () => {
  it("builds a prefilled bug report for the project repository", () => {
    const url = parse(
      issueUrl({
        kind: "bug",
        title: "Crash when saving",
        body: "Steps:\n1. Open the log-trade modal\n2. Save",
      }),
    );

    expect(`${url.origin}${url.pathname}`).toBe(`${REPO_URL}/issues/new`);
    expect(url.searchParams.get("title")).toBe("[Bug] Crash when saving");
    expect(url.searchParams.get("body")).toBe("Steps:\n1. Open the log-trade modal\n2. Save");
    expect(url.searchParams.get("labels")).toBe("bug");
  });

  it("builds a prefilled feature request", () => {
    const url = parse(issueUrl({ kind: "feature", title: "Dark mode", body: "Please add it." }));

    expect(url.searchParams.get("title")).toBe("[Feature] Dark mode");
    expect(url.searchParams.get("labels")).toBe("enhancement");
  });

  it("does not double-prefix a title the user already tagged", () => {
    const url = parse(issueUrl({ kind: "bug", title: "[Bug] Already tagged", body: "Details" }));

    expect(url.searchParams.get("title")).toBe("[Bug] Already tagged");
  });
});
