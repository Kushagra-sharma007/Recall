import { useLocation } from 'react-router';
import { z } from 'zod';

const expiredLoginSchema = z.object({ returnTo: z.string().startsWith('/') });

/** What the login page needs to know when a login ended while the learner was using the app. */
export type ExpiredLogin = z.infer<typeof expiredLoginSchema>;

/** Missing when the learner opened the login page themselves. */
export function useExpiredLogin(): ExpiredLogin | undefined {
  const location = useLocation();
  return expiredLoginSchema.safeParse(location.state).data;
}
