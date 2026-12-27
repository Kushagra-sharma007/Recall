import type { CalendarDate } from '../../common/utils/calendar-date';

export interface SubmitBrainDumpRequest {
  text: string;
  dontRemember: boolean;
}

export interface ChecklistItem {
  keyPoint: string;
  covered: boolean;
}

export interface CheckedKeyPoint extends ChecklistItem {
  /** When the question about this key point comes back. Missing when it has no question. */
  reviewDate?: CalendarDate;
}

export interface BrainDumpResult {
  text: string;
  covered: number;
  total: number;
  scorePercent: number;
  /** True when the AI could not check the text and only the words were compared. */
  isApproximate: boolean;
  checklist: CheckedKeyPoint[];
  questionsCreated: number;
}
