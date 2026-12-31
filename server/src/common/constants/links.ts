export const LINK_MAX_LENGTH = 2_000;
export const LINK_TIMEOUT_MS = 10_000;
export const LINK_MAX_REDIRECTS = 5;
export const LINK_MAX_BYTES = 3_000_000;
/** A page with less text is usually a login wall or a cookie notice. */
export const LINK_MIN_CHARACTERS = 500;

/** Longer content gets longer sections, never more of them. */
export const LINK_SECTION_MAX_COUNT = 30;
export const LINK_SECTION_CHARACTERS = { MIN: 2_500, MAX: 8_000 } as const;
/** About half the normal reading speed, because studying takes longer than reading. */
export const LINK_CHARACTERS_PER_MINUTE = 500;
/** How much of every section the AI reads to name it. */
export const LINK_EXCERPT_CHARACTERS = 500;
/** How much of the linked content one lesson is written from. */
export const LINK_LESSON_CHARACTERS = 24_000;

/** The spoken text of a video is joined into paragraphs of about this length. */
export const TRANSCRIPT_PARAGRAPH_CHARACTERS = 800;
/** YouTube itself shows chapters only when there are at least three. */
export const MIN_VIDEO_CHAPTERS = 3;
