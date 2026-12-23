import { addDays, type CalendarDate } from '../../common/utils/calendar-date';

export interface TargetDateLimit {
  readonly reviewDate: CalendarDate;
  readonly today: CalendarDate;
  readonly targetDate?: CalendarDate;
}

export class TargetDateLimiter {
  limit({ reviewDate, today, targetDate }: TargetDateLimit): CalendarDate {
    if (targetDate === undefined || targetDate <= today) {
      return reviewDate;
    }
    if (reviewDate <= targetDate) {
      return reviewDate;
    }
    const tomorrow = addDays(today, 1);
    const dayBeforeTarget = addDays(targetDate, -1);
    return dayBeforeTarget < tomorrow ? tomorrow : dayBeforeTarget;
  }

  isAllowed(request: TargetDateLimit): boolean {
    return request.reviewDate > request.today && this.limit(request) === request.reviewDate;
  }
}
