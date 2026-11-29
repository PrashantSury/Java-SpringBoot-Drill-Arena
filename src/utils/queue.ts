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

export function buildPriorityQueue(
  questions: Question[],
  records: Record<string, QuestionProgress>
): Question[] {
  const now = new Date();

  const priorityRank = (q: Question): number => {
    const rec = records[q.key];
    const status = getEffectiveStatus(q, rec);

    if (status === 'wrong') return 0;
    if (rec && isDueForReview(rec, now)) return 1;
    if (status === 'partial') return 2;
    if (status === 'unanswered') return 3;
    return 4;
  };

  return [...questions].sort((a, b) => {
    const rankDiff = priorityRank(a) - priorityRank(b);
    if (rankDiff !== 0) return rankDiff;
    const topicCompare = `${a.track}|${a.topic}`.localeCompare(`${b.track}|${b.topic}`);
    if (topicCompare !== 0) return topicCompare;
    return a.id.localeCompare(b.id);
  });
}

export function buildExplainPrompt(question: Question, userAnswer: string): string {
  return [
    `I am preparing for a Java / Spring Boot backend engineering interview.`,
    ``,
    `**Track & Topic:** ${question.track} — ${question.topic} (${question.id})`,
    `**Question:** ${question.text}`,
    question.options
      ? `**Options:**\n${question.options.map((o) => `${o.label}. ${o.text}`).join('\n')}`
      : '',
    `**My Answer:** ${userAnswer.trim() || '(No answer written yet)'}`,
    ``,
    `Please grade me 0–10, show what I missed or any subtle edge cases, and then give the concise model answer.`,
  ]
    .filter(Boolean)
    .join('\n');
}
