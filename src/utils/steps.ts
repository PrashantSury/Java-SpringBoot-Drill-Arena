/**
 * Read → Practice → Answer for one coverage leaf. Everything here is a hint for the UI:
 * reading a card, walking its picture or playing Arcade never unlocks an answer or counts as an attempt.
 */
import type { CardIndexEntry } from '../content/types';
import type { Problem } from '../arcade/types';
import type { ArcadeSave } from '../arcade/state';
import { problemGrade } from '../arcade/state';
import { arcadeForLeaf } from '../arcade/startHere';
import { QuestionProgress } from '../storage/ProgressStorage';
import { Question } from '../types';
import { cardForLeaf } from './cards';
import { framesWalkedAll, PathLeaf, PathState } from './path';
import { getEffectiveStatus } from './status';

export type StepState = 'done' | 'now' | 'todo' | 'redo';
export type StepId = 'read' | 'practice' | 'answer';

export interface LeafSteps {
  leaf: PathLeaf;
  card?: CardIndexEntry;
  /** Practice: an Arcade problem for DSA patterns that have one, else walking the card's picture. */
  arcade?: Problem;
  practiceKind: 'arcade' | 'walk' | 'none';
  read: StepState;
  practice: StepState;
  answer: StepState;
  primary: StepId;
  opened: boolean;
  /** A miss or shaky rating on this leaf newer than the last time the card was opened. */
  missedBeforeRead: boolean;
  frames?: { walked: number; total: number };
  arcadeTried: boolean;
  total: number;
  answered: number;
  wrong: Question[];
}

export function leafSteps(
  leaf: PathLeaf,
  records: Record<string, QuestionProgress>,
  state: PathState,
  arcade?: ArcadeSave
): LeafSteps {
  const card = cardForLeaf(leaf.track, leaf.group, leaf.leaf);
  const problem = card || leaf.track === 'DSA' ? arcadeForLeaf(leaf.track, leaf.group, leaf.leaf, arcade) : undefined;
  const practiceKind: LeafSteps['practiceKind'] = problem ? 'arcade' : card ? 'walk' : 'none';

  let missAt = 0;
  let answered = 0;
  const wrong: Question[] = [];
  for (const q of leaf.questions) {
    const rec = records[q.key];
    const status = getEffectiveStatus(q, rec);
    if (status !== 'unanswered') answered++;
    if (status === 'wrong') wrong.push(q);
    if (rec?.rating && rec.rating !== 'got_it' && rec.lastReviewedAt) missAt = Math.max(missAt, Date.parse(rec.lastReviewedAt) || 0);
  }
  const openedAt = card ? state.opened[card.id] : undefined;
  const opened = Boolean(openedAt);
  const missedBeforeRead = missAt > 0 && (!openedAt || Date.parse(openedAt) < missAt);
  const readDone = Boolean(card) && opened && !missedBeforeRead;
  const f = card ? state.frames[card.id] : undefined;
  const arcadeTried = Boolean(problem && arcade && problemGrade(arcade, problem.id));
  const practiceDone = practiceKind === 'arcade' ? arcadeTried : practiceKind === 'walk' ? Boolean(card && framesWalkedAll(state, card.id)) : true;
  const answerDone = answered === leaf.questions.length && wrong.length === 0;

  const order: { id: StepId; done: boolean; applies: boolean }[] = [
    { id: 'read', done: readDone, applies: Boolean(card) },
    { id: 'practice', done: practiceDone, applies: practiceKind !== 'none' },
    { id: 'answer', done: answerDone, applies: true },
  ];
  const primary = order.find((s) => s.applies && !s.done)?.id ?? 'answer';
  const stateOf = (id: StepId, done: boolean): StepState => {
    if (id === 'answer' && wrong.length > 0) return 'redo';
    if (done) return 'done';
    return id === primary ? 'now' : 'todo';
  };
  return {
    leaf,
    card,
    arcade: problem,
    practiceKind,
    read: card ? stateOf('read', readDone) : 'todo',
    practice: practiceKind === 'none' ? 'todo' : stateOf('practice', practiceDone),
    answer: stateOf('answer', answerDone),
    primary,
    opened,
    missedBeforeRead,
    frames: f ? { walked: f.walked.length, total: f.total } : undefined,
    arcadeTried,
    total: leaf.questions.length,
    answered,
    wrong,
  };
}
