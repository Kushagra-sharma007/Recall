const DRAFT_KEY_PREFIX = 'recall.draft.';

/**
 * What the learner wrote for a lesson or a question but did not send yet. It is kept until the
 * tab is closed.
 */
export function getDraft(id: string): string {
  return sessionStorage.getItem(DRAFT_KEY_PREFIX + id) ?? '';
}

export function saveDraft(id: string, text: string): void {
  sessionStorage.setItem(DRAFT_KEY_PREFIX + id, text);
}

export function clearDraft(id: string): void {
  sessionStorage.removeItem(DRAFT_KEY_PREFIX + id);
}
