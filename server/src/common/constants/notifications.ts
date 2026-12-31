/** Every quarter of an hour. */
export const EMAIL_JOB_SCHEDULE = '*/15 * * * *';
/** The last run of a day. A later reminder time is sent with this run, or it would never be sent. */
export const LAST_EMAIL_RUN_TIME = '23:45';
/** An email that could not be sent in this time is left out for the day. */
export const EMAIL_WINDOW_MINUTES = 120;

export const DEFAULT_SMTP_PORT = 587;
/** On this port the connection is encrypted from the start; on others the server upgrades it. */
export const SMTP_TLS_PORT = 465;
export const SMTP_TIMEOUT_MS = 10_000;

export const WEEKLY_REPORT_DAYS = 7;
export const WEEKLY_REPORT_MAX_PLANS = 5;
