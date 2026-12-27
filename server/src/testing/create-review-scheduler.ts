import { FixedIntervalStrategy } from '../core/scheduling/fixed-interval-strategy';
import { LoadBalancer } from '../core/scheduling/load-balancer';
import { ReviewScheduler } from '../core/scheduling/review-scheduler';
import { TargetDateLimiter } from '../core/scheduling/target-date-limiter';

export function createReviewScheduler(): ReviewScheduler {
  const targetDateLimiter = new TargetDateLimiter();
  return new ReviewScheduler(
    new FixedIntervalStrategy(),
    targetDateLimiter,
    new LoadBalancer(targetDateLimiter),
  );
}
