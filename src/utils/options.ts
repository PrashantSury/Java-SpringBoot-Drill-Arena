/**
 * Reads the correct MCQ letter from a model answer that starts with it,
 * e.g. "**B.** ..." or "**(b)** ..." -> "B". Returns null when it can't tell.
 */
export function extractCorrectOption(answer?: string): string | null {
  if (!answer) return null;
  const m = answer.trim().match(/^\*\*\(?([A-Da-d])\)?[.)]?(?:\s[^*]*)?\*\*/);
  return m ? m[1].toUpperCase() : null;
}
