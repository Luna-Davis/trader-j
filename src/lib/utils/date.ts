/** Local-date helpers. Dates are stored as ISO `YYYY-MM-DD` strings. */

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Today in the user's local timezone. */
export function todayIso(): string {
  return toIsoDate(new Date());
}

/** Shift an ISO date by a number of days (negative goes backwards). */
export function shiftDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** First day of a month (month is 1-12). */
export function firstOfMonthIso(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}-01`;
}

/** Last day of a month (month is 1-12). */
export function lastOfMonthIso(year: number, month: number): string {
  const day = new Date(year, month, 0).getDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Split an ISO date into numeric year and 1-12 month. */
export function monthParts(iso: string): { year: number; month: number } {
  const [year, month] = iso.split("-").map(Number);
  return { year, month };
}

/** Move the (year, month) pair by `delta` months, normalising the year. */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}
