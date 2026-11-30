import { Question, QuestionStatus } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';

export function getEffectiveStatus(
  q: Question,
  record?: QuestionProgress
): QuestionStatus {
  if (!record?.rating) return q.status;
  if (record.rating === 'got_it') return 'right';
  if (record.rating === 'shaky') return 'partial';
  return 'wrong';
}

export function isDueForReview(record?: QuestionProgress, now = new Date()): boolean {
  if (!record?.nextReviewAt) return false;
  return new Date(record.nextReviewAt).getTime() <= now.getTime();
}
