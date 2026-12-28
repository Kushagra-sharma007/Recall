import { z } from 'zod';

/** The client opens source links, so only http(s) addresses are allowed. */
export const sourceUrlSchema = z.url({ protocol: /^https?$/ });

/** What the AI answers when a topic is not for learning. */
export const refusedTopicSchema = z.object({ isLearningTopic: z.literal(false) });
