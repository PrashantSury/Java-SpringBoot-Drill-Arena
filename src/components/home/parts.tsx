import React from 'react';
import { ArrowUpRight, BookOpen, Trophy, Zap } from 'lucide-react';
import { InlineMarkdown } from '../Markdown';
import { CoverageTree } from '../CoverageTree';
import { EmptyState, STATUS_META, trackDisplayName } from '../ui';
import type { HomeModel, HomeProps, StatusCounts } from './model';

/** Mastery ring: right / total. */
export const Ring: React.FC<{ pct: number; size?: number; stroke?: number; label?: string; className?: string }> = ({
  pct,
  size = 120,
  stroke = 9,
  label = 'mastery',
  className = '',
}) => {
  const r = 50 - stroke / 2 - 1;
  const circ = 2 * Math.PI * r;
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }} role="img" aria-label={`${pct}% ${label}`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} strokeWidth={stroke} className="fill-none stroke-line" />
        <circle
          cx="50"
          cy="50"
          r={r}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={circ - (pct / 100) * circ}
          strokeLinecap="round"
          className="fill-none stroke-brand transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-semibold tabular-nums">{pct}%</span>
        <span className="text-[11px] text-muted">{label}</span>
      </div>
    </div>
  );
};

/** Stacked right / partial / wrong bar. */
export const StackBar: React.FC<{ counts: StatusCounts; total: number; label: string; className?: string }> = ({
  counts,
  total,
  label,
  className = 'h-2',
}) => (
  <div
    className={`flex w-full overflow-hidden rounded-full bg-raised ${className}`}
    role="img"
    aria-label={`${label}: ${counts.right} right, ${counts.partial} partial, ${counts.wrong} wrong, ${counts.unanswered} not answered`}
  >
    {(['right', 'partial', 'wrong'] as const).map((k) =>
      counts[k] > 0 ? <div key={k} className={STATUS_META[k].dot} style={{ width: `${(counts[k] / (total || 1)) * 100}%` }} /> : null
    )}
  </div>
);

/** The one primary action of the hero: read first on a new topic, otherwise continue. */
export const PrimaryAction: React.FC<{ m: HomeModel; p: HomeProps; className?: string }> = ({ m, p, className = 'btn-solid' }) =>
  m.readFirst && m.heroSteps ? (
    <button type="button" className={className} onClick={() => p.onStep(m.heroSteps!, 'read')}>
      <BookOpen className="h-4 w-4" aria-hidden /> Read the idea <ArrowUpRight className="-ml-1 h-4 w-4" aria-hidden />
    </button>
  ) : (
    <button type="button" className={className} onClick={() => p.onContinue(m.here)}>
      Continue <ArrowUpRight className="-ml-1 h-4 w-4" aria-hidden />
    </button>
  );

export const TodaysTenButton: React.FC<{ m: HomeModel; p: HomeProps; className?: string }> = ({ m, p, className = 'btn-outline-asym' }) => (
  <button type="button" className={className} onClick={() => p.onStartDrill({ todaysTen: true })}>
    <Zap className="h-4 w-4" aria-hidden /> Today's 10
    <span className="sr-only"> for {m.todayLabel}</span>
  </button>
);

/** Wrong and partial questions, each one opens the question. */
export const WeakList: React.FC<{ m: HomeModel; p: HomeProps; limit?: number }> = ({ m, p, limit }) => {
  if (m.weakSpots.length === 0)
    return (
      <EmptyState
        icon={<Trophy className="h-6 w-6" />}
        title="No weak spots right now"
        body="Nothing is marked wrong or partial. Keep the streak going with today's 10."
      />
    );
  const rows = limit ? m.weakSpots.slice(0, limit) : m.weakSpots;
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {rows.map(({ question, status }) => {
        const meta = STATUS_META[status];
        return (
          <li key={question.key}>
            <button
              type="button"
              onClick={() => p.onSelectQuestion(question.key)}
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
  );
};

/** The existing topic tree, unchanged, so every option keeps the full browse-by-topic door. */
export const TopicTree: React.FC<{ p: HomeProps }> = ({ p }) => (
  <CoverageTree
    key={p.coverageFocus?.nonce ?? 0}
    questions={p.questions}
    records={p.records}
    onSelectQuestion={p.onSelectQuestion}
    onStartDrill={p.onStartDrill}
    onReadIdea={p.onReadIdea}
    initialPath={p.coverageFocus}
    path={p.path}
    pathState={p.pathState}
    arcade={p.arcade}
    onStep={p.onStep}
  />
);
