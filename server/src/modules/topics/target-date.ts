import { ValidationError } from '../../common/errors/http-errors';
import type { CalendarDate } from '../../common/utils/calendar-date';

export function ensureTargetDateIsAfter(today: CalendarDate, targetDate?: CalendarDate): void {
  if (targetDate !== undefined && targetDate <= today) {
    const message = 'The target date must be after today';
    throw new ValidationError(message, [{ field: 'targetDate', message }]);
  }
}
