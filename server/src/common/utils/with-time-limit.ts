/** Throws the given error when the work takes longer than the limit; the work itself is not stopped. */
export async function withTimeLimit<TResult>(
  work: Promise<TResult>,
  limitMs: number,
  timeLimitError: Error,
): Promise<TResult> {
  let timer: NodeJS.Timeout | undefined;
  const timeLimit = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(timeLimitError);
    }, limitMs);
  });
  try {
    return await Promise.race([work, timeLimit]);
  } finally {
    clearTimeout(timer);
  }
}
