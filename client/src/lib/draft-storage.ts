const DRAFT_KEY_PREFIX = 'recall.draft.';

/** What the learner wrote for a lesson but did not send yet. It is kept until the tab is closed. */
export function getDraft(lessonId: string): string {
  return sessionStorage.getItem(DRAFT_KEY_PREFIX + lessonId) ?? '';
}

export function saveDraft(lessonId: string, text: string): void {
  sessionStorage.setItem(DRAFT_KEY_PREFIX + lessonId, text);
}

export function clearDraft(lessonId: string): void {
  sessionStorage.removeItem(DRAFT_KEY_PREFIX + lessonId);
}
