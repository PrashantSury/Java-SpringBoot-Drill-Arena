export type Rating = 'missed' | 'shaky' | 'got_it';

export interface QuestionProgress {
  key: string;
  /** Self-rating after the answer was revealed. Absent until the user rates. */
  rating?: Rating;
  /** Number of submitted attempts. */
  attempts: number;
  /** The user's most recent attempt text (or the chosen MCQ option). */
  lastAnswer: string;
  /** When the user first submitted an attempt. Unlocks the model answer. */
  attemptedAt?: string;
  lastReviewedAt?: string;
  nextReviewAt?: string;
}

export interface UserProgressState {
  records: Record<string, QuestionProgress>;
  streakDays: number;
  lastActiveDate: string | null;
}

export interface ProgressStorage {
  load(): Promise<UserProgressState>;
  /** Records an attempt. This is the only thing that unlocks a model answer. */
  saveAttempt(key: string, answerText: string): Promise<UserProgressState>;
  saveRating(key: string, rating: Rating, answerText: string): Promise<UserProgressState>;
  importState(json: string): Promise<UserProgressState>;
  exportState(): Promise<string>;
}

export const EMPTY_STATE: UserProgressState = {
  records: {},
  streakDays: 0,
  lastActiveDate: null,
};
