import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { getEffectiveStatus, isDueForReview } from './status';
import { pathIndexFor, PathIndex } from './path';

export { getEffectiveStatus, isDueForReview };

/**
 * The full priority queue, all tracks: wrong, due, partial, unanswered, then the rest.
 * Inside a rank, questions follow the learning path (track order, group order, leaf order, id),
 * so an empty save starts at DSA · Arrays & Hashing · Contains Duplicate. Today's 10 is built
 * separately (see buildTodaysTen in ./path).
 */
export function buildPriorityQueue(
  questions: Question[],
  records: Record<string, QuestionProgress>,
  path: PathIndex = pathIndexFor(questions),
  now: Date = new Date()
): Question[] {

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
    return path.compare(a, b);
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
