import { describe, expect, it } from "vitest";
import {
  firstOfMonthIso,
  lastOfMonthIso,
  monthParts,
  shiftDays,
  shiftMonth,
  toIsoDate,
  todayIso,
} from "./date";

describe("date helpers", () => {
  it("formats a local date as ISO", () => {
    expect(toIsoDate(new Date(2026, 10, 3))).toBe("2026-11-03");
  });

  it("shifts days across month and year boundaries", () => {
    expect(shiftDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(shiftDays("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("returns the first and last day of a month", () => {
    expect(firstOfMonthIso(2026, 2)).toBe("2026-02-01");
    expect(lastOfMonthIso(2026, 2)).toBe("2026-02-28");
    expect(lastOfMonthIso(2024, 2)).toBe("2024-02-29");
    expect(lastOfMonthIso(2026, 12)).toBe("2026-12-31");
  });

  it("splits an ISO date into year and month", () => {
    expect(monthParts("2026-11-03")).toEqual({ year: 2026, month: 11 });
  });

  it("shifts months and normalises the year", () => {
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2026, 6, 0)).toEqual({ year: 2026, month: 6 });
    expect(shiftMonth(2026, 6, -18)).toEqual({ year: 2024, month: 12 });
  });

  it("returns the local current date", () => {
    expect(todayIso()).toBe(toIsoDate(new Date()));
  });
});
