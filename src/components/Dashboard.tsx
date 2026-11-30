import React from 'react';
import { AlarmClock, ArrowRight, BookOpen, Flame, KeyRound, Play, Target, Trophy, Zap } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { getEffectiveStatus, isDueForReview } from '../utils/queue';
import { hasAttempted, MIN_ATTEMPT_LENGTH } from '../utils/gating';
import { frontierOf, leafLabel, PathIndex, PathPlan, PathState } from '../utils/path';
import { leafSteps, LeafSteps, StepId } from '../utils/steps';
import type { ArcadeSave } from '../arcade/state';
import { PracticeIcon, StepRow } from './Steps';
import { InlineMarkdown } from './Markdown';
import { CoverageTree, CoverageDrillFilter } from './CoverageTree';
import { EmptyState, SectionHeader, STATUS_META, TRACK_EMOJI, trackDisplayName } from './ui';

interface Props {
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
  /** Read / Practice for a leaf (Answer is handled by the caller's own button). */
  onStep: (steps: LeafSteps, id: StepId) => void;
  /** Continue on a track (also makes it the current track). */
  onContinue: (track: string) => void;
}

export const Dashboard: React.FC<Props> = ({
  questions,
  records,
  streakDays,
  onStartDrill,
  onSelectQuestion,
  onReadIdea,
  coverageFocus,
  path,
  pathState,
  plan,
  arcade,
  onStep,
  onContinue,
}) => {
  const statuses = questions.map((q) => ({ question: q, status: getEffectiveStatus(q, records[q.key]) }));
  const total = questions.length;
  const right = statuses.filter((s) => s.status === 'right').length;
  const pct = total ? Math.round((right / total) * 100) : 0;
  const unlocked = questions.filter((q) => hasAttempted(records[q.key])).length;
  const due = Object.values(records).filter((r) => isDueForReview(r)).length;
  const tracks = Array.from(new Set(questions.map((q) => q.track)));
  const started = questions.some((q) => hasAttempted(records[q.key]));
  const here = plan.track;
  const chosen = started || Boolean(pathState.track);
  const ordered = started ? [here, ...path.tracks.filter((t) => t !== here)] : path.tracks;
  const stepsFor = (track: string) => {
    const leaf = track === plan.track && plan.frontier ? plan.frontier : frontierOf(path, records, track);
    return leaf ? leafSteps(leaf, records, pathState, arcade) : undefined;
  };
  const heroSteps = stepsFor(here);
  const todayLabel = plan.frontier ? leafLabel(plan.frontier) : trackDisplayName(here);
  const readFirst = Boolean(heroSteps?.card) && (!started || Boolean(heroSteps?.missedBeforeRead));
  const weakSpots = statuses.filter((s) => s.status === 'wrong' || s.status === 'partial');

  const r = 42;
  const circ = 2 * Math.PI * r;

  const stats = [
    { icon: KeyRound, label: 'Answers unlocked', value: `${unlocked}/${total}`, tone: 'text-brand-ink bg-brand-soft' },
    { icon: AlarmClock, label: 'Due for review', value: String(due), tone: 'text-warn-ink bg-warn-soft' },
    { icon: Flame, label: 'Day streak', value: String(streakDays), tone: 'text-bad-ink bg-bad-soft' },
    { icon: Target, label: 'Weak spots', value: String(weakSpots.length), tone: 'text-muted bg-raised' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand/20 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 max-w-xl space-y-3">
            <div className="eyebrow">{started ? `You are here · ${trackDisplayName(here)}` : 'Start here'}</div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {!started
                ? 'Read the idea. Practice it. Then answer.'
                : heroSteps?.wrong.length
                ? `Back to ${heroSteps.leaf.leaf.replace(/ — .*$/, '')}: read, practice, then re-answer.`
                : `Continue ${heroSteps?.leaf.leaf ?? trackDisplayName(here)}.`}
            </h1>
            <p className="text-sm text-muted">
              Every topic runs in three steps. Read the 2-minute card, practice it (an Arcade trace for DSA, the worked picture
              everywhere else), then answer that topic's questions. Answers still unlock only after you write an attempt of{' '}
              {MIN_ATTEMPT_LENGTH}+ characters and rate yourself.
            </p>
            {heroSteps && (
              <>
                <p className="text-xs text-muted">
                  {started ? 'Current topic' : 'First topic'}: <span className="font-semibold text-ink">{leafLabel(heroSteps.leaf)}</span>
                  {plan.fellThrough && <> · {trackDisplayName(plan.current)} is clear, so this is the next track with work</>}
                </p>
                <StepRow
                  steps={heroSteps}
                  answerHint={`Today's 10 · ${trackDisplayName(here)}`}
                  onStep={(id) => (id === 'answer' ? onStartDrill({ todaysTen: true }) : onStep(heroSteps, id))}
                />
              </>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {readFirst && heroSteps ? (
                <button type="button" className="btn-primary" onClick={() => onStep(heroSteps, 'read')}>
                  <BookOpen className="h-4 w-4" /> Read the idea <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={() => onContinue(here)}>
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              )}
              {started && !readFirst && heroSteps?.card && (
                <button type="button" className="btn-outline" onClick={() => onStep(heroSteps, 'read')}>
                  <BookOpen className="h-4 w-4" /> Read the idea
                </button>
              )}
              <button type="button" className="btn-outline flex-col items-start gap-0 py-1.5 leading-tight" onClick={() => onStartDrill({ todaysTen: true })}>
                <span className="inline-flex items-center gap-2">
                  <Zap className="h-4 w-4" /> Today's 10
                </span>
                <span className="max-w-[300px] truncate text-[11px] font-normal text-muted">{todayLabel}</span>
              </button>
              <button type="button" className="btn-ghost" onClick={() => onStartDrill()}>
                Full priority queue
              </button>
            </div>
            <p className="text-xs text-subtle">
              Today's 10 is the Answer step: your current track only, wrong and due first, then the next questions in path order.
              It is open any time; reading and practice never unlock an answer.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start md:self-center">
            <div className="relative h-32 w-32">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r={r} strokeWidth="9" className="fill-none stroke-raised" />
                <circle
                  cx="50"
                  cy="50"
                  r={r}
                  strokeWidth="9"
                  strokeDasharray={circ}
                  strokeDashoffset={circ - (pct / 100) * circ}
                  strokeLinecap="round"
                  className="fill-none stroke-good transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold tabular-nums">{pct}%</span>
                <span className="text-[11px] text-muted">mastery</span>
              </div>
            </div>
            <div className="space-y-0.5 text-sm">
              <div className="flex items-center gap-1.5 font-semibold">
                <Trophy className="h-4 w-4 text-good" aria-hidden /> {right} of {total} right
              </div>
              <div className="text-xs text-muted">across {tracks.length} tracks</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat tiles */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Stats">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-3 p-4">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.tone}`}>
              <s.icon className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <div className="text-lg font-semibold tabular-nums">{s.value}</div>
              <div className="text-xs leading-tight text-muted">{s.label}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Tracks: each card is a door. */}
      <section className="space-y-3">
        <SectionHeader
          eyebrow="Progress"
          title="By track"
          description="Each track is a door. Each topic runs Read, Practice, Answer, then the next topic in path order."
        />
        <div className="grid gap-3 md:grid-cols-2">
          {ordered.filter((t) => tracks.includes(t)).map((track) => {
            const items = statuses.filter((s) => s.question.track === track);
            const n = items.length || 1;
            const c = {
              right: items.filter((i) => i.status === 'right').length,
              partial: items.filter((i) => i.status === 'partial').length,
              wrong: items.filter((i) => i.status === 'wrong').length,
              unanswered: items.filter((i) => i.status === 'unanswered').length,
            };
            const steps = stepsFor(track);
            const isHere = track === here && chosen;
            const isDefault = !chosen && track === path.tracks[0];
            const lead = isHere || isDefault;
            const toFix = c.wrong + c.partial;
            return (
              <div
                key={track}
                className={`card space-y-3 p-4 transition ${lead ? 'border-brand/60 ring-1 ring-brand/30' : 'hover:border-brand/40'}`}
              >
                <button type="button" onClick={() => onContinue(track)} className="group flex w-full items-center justify-between text-left" aria-label={`Continue ${trackDisplayName(track)}`}>
                  <span className="flex items-center gap-2 font-semibold">
                    <span aria-hidden>{TRACK_EMOJI[track] ?? '•'}</span> {trackDisplayName(track)}
                    <span className="text-xs font-normal text-muted">{items.length} questions</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                </button>
                <div
                  className="flex h-2.5 w-full overflow-hidden rounded-full bg-raised"
                  role="img"
                  aria-label={`${track}: ${c.right} right, ${c.partial} partial, ${c.wrong} wrong, ${c.unanswered} not answered`}
                >
                  {(['right', 'partial', 'wrong'] as const).map((k) =>
                    c[k] > 0 ? <div key={k} className={STATUS_META[k].dot} style={{ width: `${(c[k] / n) * 100}%` }} /> : null
                  )}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  {(['right', 'partial', 'wrong', 'unanswered'] as const).map((k) => (
                    <span key={k} className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${STATUS_META[k].dot}`} aria-hidden />
                      {STATUS_META[k].label} <span className="font-semibold tabular-nums text-ink">{c[k]}</span>
                    </span>
                  ))}
                </div>
                {steps && (
                  <>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                      <span className={`chip ${lead ? 'bg-brand-soft text-brand-ink' : 'border border-line bg-surface text-muted'}`}>
                        {isHere ? 'You are here' : isDefault ? 'Default start' : 'Start here'}
                      </span>
                      <span>
                        Next topic: <span className="font-semibold text-ink">{steps.leaf.leaf}</span>
                      </span>
                      {toFix > 0 && <span className="text-warn-ink">{toFix} to fix in Weak spots</span>}
                    </div>
                    <StepRow
                      steps={steps}
                      onStep={(id) => (id === 'answer' ? onContinue(track) : onStep(steps, id))}
                    />
                    <div className="flex flex-wrap gap-2">
                      {lead ? (
                        <>
                          {(!started || steps.missedBeforeRead) && steps.card ? (
                            <button type="button" className="btn-primary min-h-[40px] px-3 text-sm" onClick={() => onStep(steps, 'read')}>
                              <BookOpen className="h-4 w-4" /> Read the idea
                            </button>
                          ) : (
                            <button type="button" className="btn-primary min-h-[40px] px-3 text-sm" onClick={() => onContinue(track)}>
                              <Play className="h-4 w-4" /> Continue
                            </button>
                          )}
                          {started && !steps.missedBeforeRead && steps.card && (
                            <button type="button" className="btn-outline min-h-[40px] px-3 text-sm" onClick={() => onStep(steps, 'read')}>
                              <BookOpen className="h-4 w-4" /> Read the idea
                            </button>
                          )}
                          {steps.practiceKind !== 'none' && (
                            <button type="button" className="btn-outline min-h-[40px] px-3 text-sm" onClick={() => onStep(steps, 'practice')}>
                              <PracticeIcon steps={steps} /> {steps.practiceKind === 'arcade' ? 'Practice · Arcade' : 'Walk the picture'}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-outline min-h-[40px] px-3 text-sm"
                            onClick={() => (started ? onStartDrill({ todaysTen: true }) : onContinue(track))}
                          >
                            {started ? <Zap className="h-4 w-4" /> : <Target className="h-4 w-4" />} {started ? "Today's 10" : 'Start drill'}
                          </button>
                        </>
                      ) : steps.card ? (
                        <button type="button" className="btn-outline min-h-[40px] px-3 text-sm" onClick={() => onStep(steps, 'read')}>
                          <BookOpen className="h-4 w-4" /> Read the idea
                        </button>
                      ) : (
                        <button type="button" className="btn-outline min-h-[40px] px-3 text-sm" onClick={() => onContinue(track)}>
                          <Target className="h-4 w-4" /> Start drill
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-subtle">
          Practice is an Arcade trace where the DSA pattern has a playable level. Elsewhere (Buggy, Spring Boot, PostgreSQL, or an
          Arcade pattern still marked Coming soon) it is walking the worked picture on the concept card. General Fundamentals has no
          card: drill only.
        </p>
      </section>

      {/* Weak spots */}
      <section className="space-y-3">
        <SectionHeader
          eyebrow="Fix these first"
          title={`Weak spots and open re-answers (${weakSpots.length})`}
        />
        {weakSpots.length === 0 ? (
          <EmptyState
            icon={<Trophy className="h-6 w-6" />}
            title="No weak spots right now"
            body="Nothing is marked wrong or partial. Keep the streak going with today's 10."
          />
        ) : (
          <ul className="card divide-y divide-line overflow-hidden">
            {weakSpots.map(({ question, status }) => {
              const meta = STATUS_META[status];
              return (
                <li key={question.key}>
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(question.key)}
                    className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-raised/60"
                  >
                    <meta.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${status === 'wrong' ? 'text-bad' : 'text-warn'}`} aria-label={meta.label} />
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs text-muted">
                        {trackDisplayName(question.track)} · {question.topic} · <span className="font-mono">{question.id}</span>
                      </div>
                      <div className="line-clamp-2 text-sm font-medium">
                        <InlineMarkdown text={question.text} />
                      </div>
                      {question.statusNote && <div className="text-xs text-warn-ink">{question.statusNote}</div>}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <CoverageTree
        key={coverageFocus?.nonce ?? 0}
        questions={questions}
        records={records}
        onSelectQuestion={onSelectQuestion}
        onStartDrill={onStartDrill}
        onReadIdea={onReadIdea}
        initialPath={coverageFocus}
        path={path}
        pathState={pathState}
        arcade={arcade}
        onStep={onStep}
      />
    </div>
  );
};
