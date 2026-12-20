export type DayPeriod = 'AM' | 'PM';

interface ClockTime {
  clockTime: string;
  period: DayPeriod;
}

const HOURS_PER_HALF_DAY = 12;
const TIME_PART_LENGTH = 2;
const CLOCK_TIME_PATTERN = /^(1[0-2]|0?[1-9])(:[0-5]\d)?$/;

export function getBrowserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function formatTimeZoneOffset(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longOffset',
  }).formatToParts(new Date());
  const offset = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';
  return offset.replace('GMT', 'UTC');
}

export function formatTimeOfDay(time: string): string {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function listWholeHours(): string[] {
  const hours: string[] = [];
  for (let hour = 1; hour <= HOURS_PER_HALF_DAY; hour++) {
    hours.push(`${hour}:00`);
  }
  return hours;
}

export function isValidClockTime(text: string): boolean {
  return CLOCK_TIME_PATTERN.test(text);
}

export function splitTimeOfDay(time: string): ClockTime {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const hourInHalfDay = hours % HOURS_PER_HALF_DAY;
  const clockHour = hourInHalfDay === 0 ? HOURS_PER_HALF_DAY : hourInHalfDay;
  return {
    clockTime: `${clockHour}:${padTimePart(minutes)}`,
    period: hours < HOURS_PER_HALF_DAY ? 'AM' : 'PM',
  };
}

export function joinTimeOfDay(clockTime: string, period: DayPeriod): string {
  const [clockHour = 0, minutes = 0] = clockTime.split(':').map(Number);
  const hours = (clockHour % HOURS_PER_HALF_DAY) + (period === 'PM' ? HOURS_PER_HALF_DAY : 0);
  return `${padTimePart(hours)}:${padTimePart(minutes)}`;
}

function padTimePart(value: number): string {
  return String(value).padStart(TIME_PART_LENGTH, '0');
}
