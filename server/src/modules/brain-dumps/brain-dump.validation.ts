import { z } from 'zod';

import { BRAIN_DUMP_MAX_LENGTH } from '../../common/constants/lessons';
import type { SubmitBrainDumpRequest } from './brain-dump.types';

export const submitBrainDumpRequestSchema = z
  .object({
    text: z.string().trim().max(BRAIN_DUMP_MAX_LENGTH),
    dontRemember: z.boolean(),
  })
  .refine(({ text, dontRemember }) => dontRemember || text !== '', {
    path: ['text'],
    message: 'Write what you remember, or say that you do not remember anything',
  }) satisfies z.ZodType<SubmitBrainDumpRequest>;
