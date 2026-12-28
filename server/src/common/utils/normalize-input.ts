/** "How HTTPS works" and "  how  https works " become the same text. */
export function normalizeInput(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}
