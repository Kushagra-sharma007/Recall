export interface SubmitBrainDumpRequest {
  text: string;
  dontRemember: boolean;
}

export interface ChecklistItem {
  keyPoint: string;
  covered: boolean;
}

export interface BrainDumpResult {
  text: string;
  covered: number;
  total: number;
  scorePercent: number;
  /** True when the AI could not check the text and only the words were compared. */
  isApproximate: boolean;
  checklist: ChecklistItem[];
}
