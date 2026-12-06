import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, BookOpen, Check, RotateCcw, Trophy, Zap } from 'lucide-react';
import { InlineMarkdown } from '../Markdown';
import { CoverageTree } from '../CoverageTree';
import { EmptyState, STATUS_META, trackDisplayName } from '../ui';
import { leafSteps, LeafSteps } from '../../utils/steps';
import { PathLeaf } from '../../utils/path';
import type { HomeModel, HomeProps, StatusCounts, TrackModel } from './model';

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


type RoadState = 'done' | 'redo' | 'now' | 'todo';
const NODE: Record<RoadState, string> = {
  done: 'border-good text-good',
  redo: 'border-bad text-bad',
  now: 'border-brand bg-brand text-canvas',
  todo: 'border-line text-muted',
};

/**
 * A compact, horizontally scrolling road of topic stops for one track.
 * Stops show topic progress only; tapping a stop never unlocks an answer.
 */
export const TrackRoad: React.FC<{ t: TrackModel; p: HomeProps }> = ({ t, p }) => {
  const leaves = p.path.byTrack.get(t.track) ?? [];
  const frontierId = t.steps?.leaf.id;
  const nodes: { leaf: PathLeaf; steps: LeafSteps; state: RoadState }[] = leaves.map((leaf) => {
    const steps = leafSteps(leaf, p.records, p.pathState, p.arcade);
    const state: RoadState = leaf.id === frontierId ? 'now' : steps.answer === 'redo' ? 'redo' : steps.answer === 'done' ? 'done' : 'todo';
    return { leaf, steps, state };
  });
  const cleared = nodes.filter((n) => n.state === 'done').length;
  const rail = useRef<HTMLOListElement>(null);
  const nowRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const r = rail.current;
    const n = nowRef.current;
    if (!r || !n) return;
    // Use the rail as the frame of reference: offsetLeft can be relative to a
    // positioned ancestor (the layout column), which over-scrolls on desktop.
    const rBox = r.getBoundingClientRect();
    const nBox = n.getBoundingClientRect();
    r.scrollLeft += nBox.left - rBox.left - r.clientWidth / 2 + nBox.width / 2;
  }, [frontierId]);
  if (nodes.length === 0) return null;

  return (
    <section className="space-y-2" aria-label={`${t.name} path`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="eyebrow">{t.name} path</h2>
        <p className="text-xs tabular-nums text-muted">
          {cleared} of {nodes.length} topics cleared
        </p>
      </div>
      <ol ref={rail} className="-mx-1 flex snap-x items-start overflow-x-auto px-2 pb-1 pt-5 [scrollbar-width:thin]">
        {nodes.map((n, i) => {
          const firstOfGroup = i === 0 || nodes[i - 1].leaf.group !== n.leaf.group;
          const status =
            n.state === 'now' ? 'you are here' : n.state === 'done' ? 'cleared' : n.state === 'redo' ? 'needs a redo' : 'not started';
          return (
            <li key={n.leaf.id} ref={n.state === 'now' ? nowRef : undefined} className="relative flex shrink-0 snap-center items-center">
              {firstOfGroup && (
                <span className="absolute -top-5 left-0 max-w-[9rem] truncate text-[10px] font-medium uppercase tracking-wide text-subtle">
                  {n.leaf.group}
                </span>
              )}
              {i > 0 && <span className={`h-0.5 w-2 sm:w-3 ${nodes[i - 1].state === 'done' ? 'bg-good/60' : 'bg-line'}`} aria-hidden />}
              <button
                type="button"
                aria-label={`${n.leaf.group}: ${n.leaf.leaf}, ${status}`}
                title={`${n.leaf.group} · ${n.leaf.leaf}`}
                aria-current={n.state === 'now' ? 'step' : undefined}
                onClick={() => p.onStep(n.steps, n.steps.card ? 'read' : 'answer')}
                className="grid h-11 w-11 place-items-center"
              >
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full border-2 text-[11px] font-bold ${NODE[n.state]} ${n.state === 'now' ? 'ring-4 ring-brand/20' : ''}`}
                >
                  {n.state === 'done' ? <Check className="h-4 w-4" /> : n.state === 'redo' ? <RotateCcw className="h-3.5 w-3.5" /> : i + 1}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-subtle">
        Stops show topic progress only. Reading, practice and Arcade never unlock an answer.
      </p>
    </section>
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
