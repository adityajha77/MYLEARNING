// Dates are plain YYYY-MM-DD strings, read and shown in UTC so they never slip a day.

const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" });
const SHORT = fmt({ day: "numeric", month: "short" });
const LONG = fmt({ weekday: "long", day: "numeric", month: "long" });
const MONTH = fmt({ month: "long" });

export const shortDate = (iso: string) => SHORT.format(at(iso));
export const longDate = (iso: string) => LONG.format(at(iso)).replace(",", "");
export const dayOf = (iso: string) => at(iso).getUTCDate();
export const monthKey = (iso: string) => iso.slice(0, 7);
export const monthName = (key: string) => MONTH.format(at(`${key}-01`));

/** Weeks of a month, Monday first, padded with null. */
export function monthGrid(key: string): (number | null)[] {
  const [y, m] = key.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return cells;
}
