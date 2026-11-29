/** Civil dates for the Monday–Sunday money week, always in Asia/Jakarta. */

export const JAKARTA = "Asia/Jakarta";

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

/** Monday of the week that contains `dateStr` (YYYY-MM-DD). */
export function mondayOnOrBefore(dateStr: string): string {
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const day = utc.getUTCDay();
  const delta = day === 0 ? -6 : 1 - day;
  utc.setUTCDate(utc.getUTCDate() + delta);
  return utc.toISOString().slice(0, 10);
}

export function jakartaToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function currentMonday(now = new Date()): string {
  return mondayOnOrBefore(jakartaToday(now));
}

/** `YYYY-MM-DDTHH:mm` in Jakarta, suitable for datetime-local. */
export function jakartaNowLocalInput(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export function formatIdDate(isoDate: string): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  return `${d}-${m}-${y}`;
}

/** `2026-11-09 19:41` → `09-11-2026 19:41`. */
export function formatIdDateTime(occurredAt: string): string {
  const [date, time] = occurredAt.trim().split(/\s+/);
  return time ? `${formatIdDate(date)} ${time.slice(0, 5)}` : formatIdDate(date);
}

export function datePart(occurredAt: string): string {
  return occurredAt.slice(0, 10);
}

export function inWeek(occurredAt: string, weekStart: string, weekEnd: string): boolean {
  const d = datePart(occurredAt);
  return d >= weekStart && d <= weekEnd;
}

/** Interpret a datetime-local value as Jakarta wall time. */
export function localInputToTimestamp(input: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/.exec(input);
  if (!match) return null;
  const [, date, hh, mm] = match;
  const hour = Number(hh);
  const minute = Number(mm);
  if (hour > 23 || minute > 59) return null;
  return `${date} ${hh}:${mm}:00+07`;
}

export function localInputFromOccurred(occurredAt: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/.exec(occurredAt);
  if (!match) return `${occurredAt.slice(0, 10)}T12:00`;
  return `${match[1]}T${match[2]}:${match[3]}`;
}

export function defaultWhenForWeek(
  weekStart: string,
  weekEnd: string,
  today: string,
  now = new Date(),
): string {
  if (today >= weekStart && today <= weekEnd) return jakartaNowLocalInput(now);
  return `${weekEnd}T12:00`;
}

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1] ?? key} ${y}`;
}

export function endOfMonth(key: string): string {
  const [y, m] = key.split("-").map(Number);
  const day = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${key}-${String(day).padStart(2, "0")}`;
}

export function eachMonth(startKey: string, endKey: string): string[] {
  const out: string[] = [];
  let [y, m] = startKey.split("-").map(Number);
  const [ey, em] = endKey.split("-").map(Number);
  while (y < ey || (y === ey && m <= em)) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m === 13) {
      m = 1;
      y += 1;
    }
    if (out.length > 48) break;
  }
  return out;
}
