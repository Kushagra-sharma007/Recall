import mongoose from 'mongoose';

import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { getCalendarDate } from '../../common/utils/calendar-date';
import { env } from '../../config/env';
import { connectToDatabase } from '../connection';
import { readDemoData } from './demo-data';
import { createDemoTopic } from './demo-topic';
import { DEMO_ACCOUNT, replaceDemoUser } from './demo-user';
import { ensureDemoSeedIsAllowed } from './ensure-demo-seed-is-allowed';

/**
 * Run it from the server folder with: npx tsx src/database/seed/seed-demo.ts
 * It needs ALLOW_DEMO_SEED=true.
 */
async function seedDemo(): Promise<void> {
  ensureDemoSeedIsAllowed(env);
  const { reviewsPerDay, topics } = readDemoData();
  const today = getCalendarDate(new Date(), DEFAULT_SETTINGS.timeZone);

  await connectToDatabase(env.MONGODB_URI);
  const userId = await replaceDemoUser(reviewsPerDay, today);
  for (const topic of topics) {
    await createDemoTopic(userId, topic, today);
  }
  console.info(`The demo account ${DEMO_ACCOUNT.email} is ready`);
}

seedDemo()
  .catch((error: unknown) => {
    console.error('The demo data could not be created', error);
    process.exitCode = 1;
  })
  .finally(() => void mongoose.disconnect());
