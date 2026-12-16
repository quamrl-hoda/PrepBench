export type ActivityKind = "lesson" | "roadmap-stage" | "roadmap-project";

export type ActivityEvent = {
  kind: ActivityKind;
  ref: string;
  title: string;
  href: string;
  at: string;
};

const kinds = new Set<ActivityKind>(["lesson", "roadmap-stage", "roadmap-project"]);

export function parseActivity(raw: string | null): ActivityEvent[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    const events = Array.isArray(parsed)
      ? parsed
      : isRecord(parsed) && Array.isArray(parsed.events)
        ? parsed.events
        : [];
    return events.flatMap((item) => {
      if (!isRecord(item)) return [];
      if (!kinds.has(item.kind as ActivityKind)) return [];
      if (
        typeof item.ref !== "string" ||
        typeof item.title !== "string" ||
        typeof item.href !== "string"
      )
        return [];
      if (typeof item.at !== "string" || Number.isNaN(Date.parse(item.at))) return [];
      if (!item.href.startsWith("/")) return [];
      return [
        {
          kind: item.kind as ActivityKind,
          ref: item.ref,
          title: item.title,
          href: item.href,
          at: item.at,
        },
      ];
    });
  } catch {
    return [];
  }
}

export function appendActivity(
  events: ActivityEvent[],
  event: ActivityEvent,
): ActivityEvent[] {
  if (events.some((item) => item.kind === event.kind && item.ref === event.ref))
    return events;
  return [event, ...events].slice(0, 400);
}

export function dayKey(iso: string, timeZone: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, date));
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function studyStreaks(
  days: string[],
  today: string,
): { current: number; longest: number; activeDays: number } {
  const unique = [...new Set(days.filter(Boolean))].sort();
  let longest = 0;
  let run = 0;
  let previous = "";
  for (const day of unique) {
    run = previous && shiftDay(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  const anchor = unique.includes(today)
    ? today
    : unique.includes(shiftDay(today, -1))
      ? shiftDay(today, -1)
      : "";
  let current = 0;
  if (anchor) {
    const set = new Set(unique);
    let cursor = anchor;
    while (set.has(cursor)) {
      current += 1;
      cursor = shiftDay(cursor, -1);
    }
  }
  return { current, longest, activeDays: unique.length };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
