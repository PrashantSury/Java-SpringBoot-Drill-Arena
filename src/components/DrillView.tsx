import React, { useEffect, useState } from 'react';
import { ArrowRight, History, PartyPopper, SkipForward, Target } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress, Rating } from '../storage/ProgressStorage';
import { getEffectiveStatus } from '../utils/queue';
import { AttemptPanel } from './AttemptPanel';
import { InlineMarkdown, Markdown } from './Markdown';
import { EmptyState, StatusBadge, TrackChip } from './ui';
import { RecoveryPanel } from './Steps';
import type { LeafSteps, StepId } from '../utils/steps';

interface Props {
  queue: Question[];
  /** Changes whenever the filters change; a new value starts a new session. */
  sessionKey: string;
  records: Record<string, QuestionProgress>;
  onAttempt: (key: string, answerText: string) => Promise<void>;
  onRate: (key: string, rating: Rating, answerText: string) => Promise<void>;
  onSelectQuestion: (key: string) => void;
  onReadIdea?: (cardId: string) => void;
  /** Read → Practice → Answer for a question's topic (for the recovery panel after a miss). */
  stepsFor?: (q: Question) => LeafSteps | undefined;
  onStep?: (steps: LeafSteps, id: StepId) => void;
}

/**
 * The drill takes a snapshot of the queue when a session starts. The live priority queue
 * re-sorts after every rating (and "Today's 10" re-slices), which used to move cards under
 * the cursor and skip some.
 */
export const DrillView: React.FC<Props> = ({
  queue,
  sessionKey,
  records,
  onAttempt,
  onRate,
  onSelectQuestion,
  stepsFor,
  onStep,
}) => {
  const [cards, setCards] = useState<Question[]>(() => queue);
  /** After a Missed/Shaky rating: stay on the card and offer the loop back (read, practice, re-answer). */
  const [recovery, setRecovery] = useState<{ key: string; rating: Rating } | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<Record<string, Rating>>({});

  useEffect(() => {
    setCards(queue);
    setIndex(0);
    setDone({});
    setRecovery(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  const finished = cards.length > 0 && index >= cards.length;
  const current = finished ? undefined : cards[index];

  if (cards.length === 0) {
    return (
      <EmptyState
        icon={<Target className="h-6 w-6" />}
        title="No questions match these filters"
        body="Clear a filter or pick another track to start a drill."
      />
    );
  }

  if (finished || !current) {
    const tally = Object.values(done).reduce<Record<Rating, number>>(
      (acc, r) => ({ ...acc, [r]: acc[r] + 1 }),
      { missed: 0, shaky: 0, got_it: 0 }
    );
    return (
      <EmptyState
        icon={<PartyPopper className="h-6 w-6" />}
        title="Session complete"
        body={
          <>
            You went through {cards.length} card{cards.length === 1 ? '' : 's'}: {tally.got_it} got it, {tally.shaky}{' '}
            shaky, {tally.missed} missed. Missed cards come back tomorrow.
          </>
        }
        action={
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setCards(queue);
              setIndex(0);
              setDone({});
            }}
          >
            Start another round <ArrowRight className="h-4 w-4" />
          </button>
        }
      />
    );
  }

  const progress = Math.round((index / cards.length) * 100);
  const status = getEffectiveStatus(current, records[current.key]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-muted">
          <span>
            Card <span className="tabular-nums text-ink">{index + 1}</span> of{' '}
            <span className="tabular-nums">{cards.length}</span>
          </span>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => onSelectQuestion(current.key)} className="btn-ghost min-h-[36px] px-2.5 text-xs">
              <History className="h-3.5 w-3.5" /> Details
            </button>
            <button
              type="button"
              onClick={() => {
                setRecovery(null);
                setIndex((i) => i + 1);
              }}
              className="btn-ghost min-h-[36px] px-2.5 text-xs"
            >
              {recovery ? 'Next' : 'Skip'} <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-raised"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Session progress"
        >
          <div className="h-full rounded-full bg-brand transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <article key={current.key} className="card animate-fade-up space-y-5 p-5 sm:p-7">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <TrackChip track={current.track} />
            <span className="text-xs text-muted">{current.topic}</span>
            <span className="font-mono text-xs text-subtle">{current.id}</span>
            <span className="ml-auto">
              <StatusBadge status={status} />
            </span>
          </div>
          <h2 className="text-lg font-semibold leading-relaxed tracking-tight sm:text-xl">
            <InlineMarkdown text={current.text} />
          </h2>
          {current.snippet && <Markdown source={current.snippet} className="text-sm" />}
          {current.concepts.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {current.concepts.map((c) => (
                <span key={c} className="chip bg-brand-soft text-brand-ink">
                  {c}
                </span>
              ))}
            </div>
          )}
        </header>

        <AttemptPanel
          key={current.key}
          question={current}
          record={records[current.key]}
          onAttempt={onAttempt}
          onRate={onRate}
          timed
          retryNonce={recovery?.key === current.key ? retryNonce : 0}
          onRated={(rating) => {
            setDone((d) => ({ ...d, [current.key]: rating }));
            const steps = rating === 'got_it' ? undefined : stepsFor?.(current);
            if (steps?.card && onStep) {
              setRecovery({ key: current.key, rating });
              return;
            }
            setRecovery(null);
            setIndex((i) => i + 1);
          }}
        />
      </article>

      {recovery?.key === current.key && onStep && (() => {
        const steps = stepsFor?.(current);
        if (!steps) return null;
        return (
          <RecoveryPanel
            question={current}
            rating={recovery.rating}
            steps={steps}
            onStep={(id) => onStep(steps, id)}
            onReanswer={() => {
              setRetryNonce((n) => n + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNext={() => {
              setRecovery(null);
              setIndex((i) => i + 1);
            }}
          />
        );
      })()}
    </div>
  );
};
