export const DAYS_PER_WEEK = 7;

/** The Today page shows only the first topics. The Topics page has all of them. */
export const DASHBOARD_TOPIC_COUNT = 5;

/** The same as on the server: the activity calendar ends today. */
export const ACTIVITY_CALENDAR_DAYS = 365;

/** From how many reviews and lessons a day gets the next stronger colour. */
export const ACTIVITY_LEVEL_MIN_COUNTS = [1, 4, 8, 12] as const;

/** The rows of the activity calendar that have a name. Sunday is row 1. */
export const WEEKDAY_LABELS = [
  { name: 'Mon', row: 2 },
  { name: 'Wed', row: 4 },
  { name: 'Fri', row: 6 },
] as const;

/** From which hour of the day the greeting changes. */
export const GREETING_START_HOUR = { AFTERNOON: 12, EVENING: 17 } as const;
