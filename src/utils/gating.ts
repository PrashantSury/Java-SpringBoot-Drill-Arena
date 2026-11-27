import { QuestionProgress } from '../storage/ProgressStorage';

/** Minimum characters for a written attempt to count. "idk" is fine; an empty box is not. */
export const MIN_ATTEMPT_LENGTH = 3;

export function isValidAttempt(text: string | null | undefined): boolean {
  return (text ?? '').trim().length >= MIN_ATTEMPT_LENGTH;
}

/**
 * A question counts as attempted once an attempt was submitted. Records written by the
 * pre-gating version of the app only had a rating, and rating always happened after an
 * attempt, so those count too.
 */
export function hasAttempted(record?: QuestionProgress | null): boolean {
  if (!record) return false;
  return Boolean(record.attemptedAt) || Boolean(record.rating);
}

/** The model answer is shown only for questions the user has attempted. */
export function canRevealAnswer(record?: QuestionProgress | null): boolean {
  return hasAttempted(record);
}
