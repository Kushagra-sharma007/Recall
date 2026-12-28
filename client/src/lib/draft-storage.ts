const DRAFT_KEY_PREFIX = 'recall.draft.';

/**
 * What the learner wrote for a lesson or a question but did not send yet. It stays in this
 * browser until it is sent.
 */
export function getDraft(id: string): string {
  return localStorage.getItem(DRAFT_KEY_PREFIX + id) ?? '';
}

/** An empty draft counts too: the learner started to write and stopped. */
export function hasDraft(id: string): boolean {
  return localStorage.getItem(DRAFT_KEY_PREFIX + id) !== null;
}

export function saveDraft(id: string, text: string): void {
  localStorage.setItem(DRAFT_KEY_PREFIX + id, text);
}

export function clearDraft(id: string): void {
  localStorage.removeItem(DRAFT_KEY_PREFIX + id);
}
