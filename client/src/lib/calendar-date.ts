/** Turns "2026-12-23" into "23 Dec". */
export function formatDayAndMonth(calendarDate: string): string {
  // A date without a time is read as UTC, so it must be written as UTC too.
  return new Date(calendarDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}
