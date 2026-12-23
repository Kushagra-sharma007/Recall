import { MAX_BALANCING_SHIFT_DAYS } from '../../common/constants/scheduling';
import { addDays, type CalendarDate } from '../../common/utils/calendar-date';
import type { TargetDateLimit, TargetDateLimiter } from './target-date-limiter';

export interface BalanceRequest extends TargetDateLimit {
  readonly questionMinutes: number;
  readonly dailyMinutes: number;
  /** Minutes already planned on each date. A date that is not in the map is empty. */
  readonly plannedMinutes: ReadonlyMap<CalendarDate, number>;
}

export class LoadBalancer {
  constructor(private readonly targetDateLimiter: TargetDateLimiter) {}

  balance(request: BalanceRequest): CalendarDate {
    if (hasRoom(request.reviewDate, request)) {
      return request.reviewDate;
    }
    return this.findNearestDateWithRoom(request);
  }

  private findNearestDateWithRoom(request: BalanceRequest): CalendarDate {
    for (let shift = 1; shift <= MAX_BALANCING_SHIFT_DAYS; shift += 1) {
      const earlierDate = addDays(request.reviewDate, -shift);
      if (this.canMoveTo(earlierDate, request)) {
        return earlierDate;
      }
      const laterDate = addDays(request.reviewDate, shift);
      if (this.canMoveTo(laterDate, request)) {
        return laterDate;
      }
    }
    return request.reviewDate;
  }

  private canMoveTo(date: CalendarDate, request: BalanceRequest): boolean {
    return date > request.today && this.isWithinTargetDate(date, request) && hasRoom(date, request);
  }

  private isWithinTargetDate(date: CalendarDate, { today, targetDate }: BalanceRequest): boolean {
    return this.targetDateLimiter.limit({ reviewDate: date, today, targetDate }) === date;
  }
}

function hasRoom(date: CalendarDate, request: BalanceRequest): boolean {
  const alreadyPlanned = request.plannedMinutes.get(date) ?? 0;
  return alreadyPlanned + request.questionMinutes <= request.dailyMinutes;
}
