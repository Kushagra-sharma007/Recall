const DRAFT_KEY_PREFIX = 'recall.draft.';

/**
 * What the learner wrote for a lesson or a question but did not send yet. It stays in this
 * browser until it is sent.
 */
export function getDraft(id: string): string {
  return readDraft(id) ?? '';
}

/** An empty draft counts too: the learner started to write and stopped. */
export function hasDraft(id: string): boolean {
  return readDraft(id) !== null;
}

export function saveDraft(id: string, text: string): void {
  try {
    localStorage.setItem(DRAFT_KEY_PREFIX + id, text);
  } catch (error) {
    logStorageProblem(error);
  }
}

export function clearDraft(id: string): void {
  try {
    localStorage.removeItem(DRAFT_KEY_PREFIX + id);
  } catch (error) {
    logStorageProblem(error);
  }
}

function readDraft(id: string): string | null {
  try {
    return localStorage.getItem(DRAFT_KEY_PREFIX + id);
  } catch (error) {
    logStorageProblem(error);
    return null;
  }
}

/** The storage can be full or blocked. The learner can still write, only without a draft. */
function logStorageProblem(error: unknown): void {
  console.error('The draft could not be saved or read', error);
}
