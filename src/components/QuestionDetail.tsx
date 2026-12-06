import React from 'react';
import { ArrowLeft, CalendarClock, Info, Repeat, Trophy, Unlock } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress, Rating } from '../storage/ProgressStorage';
import { getEffectiveStatus } from '../utils/queue';
import { hasAttempted } from '../utils/gating';
import { AttemptPanel } from './AttemptPanel';
import { InlineMarkdown, Markdown } from './Markdown';
import { StatusBadge, TrackChip } from './ui';
import { RecoveryPanel } from './Steps';
import type { LeafSteps, StepId } from '../utils/steps';

interface Props {
  question: Question;
  record?: QuestionProgress;
  onBack: () => void;
  onAttempt: (key: string, answerText: string) => Promise<void>;
  onRate: (key: string, rating: Rating, answerText: string) => Promise<void>;
  onReadIdea?: (cardId: string) => void;
  steps?: LeafSteps;
  onStep?: (steps: LeafSteps, id: StepId) => void;
}

const fmt = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : null;

export const QuestionDetail: React.FC<Props> = ({ question, record, onBack, onAttempt, onRate, steps, onStep }) => {
  const [retryNonce, setRetryNonce] = React.useState(0);
  const status = getEffectiveStatus(question, record);
  const meta = [
    { icon: CalendarClock, label: 'First asked', value: question.firstAsked || 'n/a' },
    { icon: Repeat, label: 'Repeated', value: question.repeated || 'None' },
    { icon: Trophy, label: 'Recorded score', value: question.score || 'n/a' },
    {
      icon: Unlock,
      label: 'Your attempts',
      value: hasAttempted(record)
        ? `${record?.attempts ?? 1} · next review ${fmt(record?.nextReviewAt) ?? 'after you rate'}`
        : 'None yet',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <button type="button" onClick={onBack} className="btn-ghost -ml-2 px-2">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <article className="card animate-fade-up space-y-6 p-5 sm:p-7">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <TrackChip track={question.track} />
            <span className="text-xs text-muted">{question.topic}</span>
            <span className="font-mono text-xs text-subtle">{question.id}</span>
            <span className="ml-auto">
              <StatusBadge status={status} />
            </span>
          </div>
          <h1 className="font-display text-xl font-semibold leading-relaxed tracking-tight">
            <InlineMarkdown text={question.text} />
          </h1>
          {question.snippet && <Markdown source={question.snippet} className="text-sm" />}
        </header>

        <dl className="grid grid-cols-2 gap-2">
          {meta.map((m) => (
            <div key={m.label} className="flex items-start gap-2.5 rounded-xl border border-line px-3 py-2.5">
              <m.icon className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
              <div className="min-w-0">
                <dt className="eyebrow">{m.label}</dt>
                <dd className="text-sm font-medium">{m.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {question.statusNote && (
          <div className="flex gap-2.5 rounded-xl border border-line p-3.5 text-sm text-warn-ink">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>
              <span className="font-semibold">Grader note: </span>
              {question.statusNote}
            </p>
          </div>
        )}

        <AttemptPanel
          key={question.key}
          question={question}
          record={record}
          onAttempt={onAttempt}
          onRate={onRate}
          retryNonce={retryNonce}
        />
      </article>
      {steps?.card && onStep && (record?.rating === 'missed' || record?.rating === 'shaky') && (
        <RecoveryPanel
          question={question}
          rating={record.rating}
          steps={steps}
          onStep={(id) => onStep(steps, id)}
          onReanswer={() => {
            setRetryNonce((n) => n + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
};
