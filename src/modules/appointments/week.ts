/**
 * The current calendar week as an inclusive [from, to] instant range, for the dashboard's
 * "citas de la semana". The week runs Monday 00:00 → Sunday 23:59:59.999, computed in UTC to
 * match the API's UTC handling of `scheduled_at` (the dashboard counter is an approximate figure,
 * so a UTC — not America/Bogota — week boundary is acceptable and keeps this pure and testable).
 */
export function currentWeekRange(now: Date = new Date()): { from: string; to: string } {
  const daysSinceMonday = (now.getUTCDay() + 6) % 7; // getUTCDay: 0=Sun … 6=Sat → 0=Mon … 6=Sun
  const monday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysSinceMonday),
  );
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 7);
  sunday.setUTCMilliseconds(-1); // last instant of Sunday

  return { from: monday.toISOString(), to: sunday.toISOString() };
}
