import { z } from 'zod';

export const calendarDateSchema = z.iso.date('Must be a real date, for example 2026-12-31');
