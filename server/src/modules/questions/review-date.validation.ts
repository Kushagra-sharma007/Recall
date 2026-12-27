import { z } from 'zod';

import { REVISIT_OPTION } from '../../common/constants/scheduling';
import { calendarDateSchema } from '../../common/utils/calendar-date-schema';
import type { ChangeReviewDateRequest } from './review-date.types';

const { CUSTOM_DATE, RECOMMENDED, TOMORROW, THREE_DAYS, ONE_WEEK } = REVISIT_OPTION;

export const changeReviewDateRequestSchema = z.discriminatedUnion('option', [
  z.object({ option: z.literal(CUSTOM_DATE), date: calendarDateSchema }),
  z.object({ option: z.enum([RECOMMENDED, TOMORROW, THREE_DAYS, ONE_WEEK]) }),
]) satisfies z.ZodType<ChangeReviewDateRequest>;
