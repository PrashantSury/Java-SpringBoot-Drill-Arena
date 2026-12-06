/**
 * Shared, read-only view model for the Home page options. It only derives numbers from the same
 * inputs the current Dashboard uses; nothing here writes progress, gating, path or Arcade state.
 */
import { Question, QuestionStatus } from '../../types';
import { QuestionProgress } from '../../storage/ProgressStorage';
import { getEffectiveStatus, isDueForReview } from '../../utils/queue';
import { hasAttempted } from '../../utils/gating';
import { frontierOf, leafLabel, PathIndex, PathPlan, PathState } from '../../utils/path';
import { leafSteps, LeafSteps, StepId } from '../../utils/steps';
import type { ArcadeSave } from '../../arcade/state';
import { trackDisplayName } from '../ui';
import type { CoverageDrillFilter } from '../CoverageTree';

export type HomeTab = 'drill' | 'topics' | 'arcade' | 'search';

export interface HomeProps {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  streakDays: number;
  onStartDrill: (filter?: CoverageDrillFilter) => void;
  onSelectQuestion: (key: string) => void;
  onReadIdea?: (cardId: string) => void;
  coverageFocus?: { track?: string; group?: string; leaf?: string; nonce?: number };
  path: PathIndex;
  pathState: PathState;
  plan: PathPlan;
  arcade: ArcadeSave;
  onStep: (steps: LeafSteps, id: StepId) => void;
  onContinue: (track: string) => void;
  /** Open another tab (Arcade, Concepts, Browse). */
  onGoTab?: (tab: HomeTab) => void;
}

export type StatusCounts = Record<QuestionStatus, number>;

export interface TrackModel {
  track: string;
  name: string;
  total: number;
  counts: StatusCounts;
  steps?: LeafSteps;
  isHere: boolean;
  lead: boolean;
  toFix: number;
}

export interface HomeModel {
  total: number;
  right: number;
  pct: number;
  unlocked: number;
  due: number;
  started: boolean;
  here: string;
  hereName: string;
  heroSteps?: LeafSteps;
  todayLabel: string;
  readFirst: boolean;
  headline: string;
  weakSpots: { question: Question; status: QuestionStatus }[];
  tracks: TrackModel[];
  arcadeRounds: number;
}

export function buildHomeModel(p: HomeProps): HomeModel {
  const { questions, records, path, pathState, plan, arcade } = p;
  const statuses = questions.map((q) => ({ question: q, status: getEffectiveStatus(q, records[q.key]) }));
  const total = questions.length;
  const right = statuses.filter((s) => s.status === 'right').length;
  const started = questions.some((q) => hasAttempted(records[q.key]));
  const here = plan.track;
  const chosen = started || Boolean(pathState.track);
  const trackSet = new Set(questions.map((q) => q.track));
  const ordered = (started ? [here, ...path.tracks.filter((t) => t !== here)] : path.tracks).filter((t) => trackSet.has(t));
  const stepsFor = (track: string) => {
    const leaf = track === plan.track && plan.frontier ? plan.frontier : frontierOf(path, records, track);
    return leaf ? leafSteps(leaf, records, pathState, arcade) : undefined;
  };
  const heroSteps = stepsFor(here);
  const readFirst = Boolean(heroSteps?.card) && (!started || Boolean(heroSteps?.missedBeforeRead));
  const headline = !started
    ? 'Read the idea. Practice it. Then answer.'
    : heroSteps?.wrong.length
    ? `Back to ${heroSteps.leaf.leaf.replace(/ — .*$/, '')}: read, practice, then re-answer.`
    : `Continue ${heroSteps?.leaf.leaf ?? trackDisplayName(here)}.`;

  const tracks: TrackModel[] = ordered.map((track) => {
    const items = statuses.filter((s) => s.question.track === track);
    const counts: StatusCounts = { right: 0, partial: 0, wrong: 0, unanswered: 0 };
    items.forEach((i) => counts[i.status]++);
    const isHere = track === here && chosen;
    const isDefault = !chosen && track === path.tracks[0];
    return {
      track,
      name: trackDisplayName(track),
      total: items.length,
      counts,
      steps: stepsFor(track),
      isHere,
      lead: isHere || isDefault,
      toFix: counts.wrong + counts.partial,
    };
  });

  return {
    total,
    right,
    pct: total ? Math.round((right / total) * 100) : 0,
    unlocked: questions.filter((q) => hasAttempted(records[q.key])).length,
    due: Object.values(records).filter((r) => isDueForReview(r)).length,
    started,
    here,
    hereName: trackDisplayName(here),
    heroSteps,
    todayLabel: plan.frontier ? leafLabel(plan.frontier) : trackDisplayName(here),
    readFirst,
    headline,
    weakSpots: statuses.filter((s) => s.status === 'wrong' || s.status === 'partial'),
    tracks,
    arcadeRounds: Object.keys(arcade.grades).length,
  };
}
