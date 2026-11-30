import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Lock, Play, Search, Unlock } from 'lucide-react';
import coverageConfig from '../../config/coverage.json';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { hasAttempted } from '../utils/gating';
import { getEffectiveStatus } from '../utils/queue';
import {
  buildCoverageTree,
  countStatuses,
  flattenTreeQuestions,
  matchesCoverageQuery,
  StatusCounts,
  CoverageConfig,
  CoverageGroupNode,
  CoverageLeafNode,
  CoverageTrackNode,
} from '../utils/coverage';
import { InlineMarkdown } from './Markdown';
import { EmptyState, SectionHeader, STATUS_META } from './ui';
import { cardForGroup, cardForLeaf } from '../utils/cards';
import type { CardIndexEntry } from '../content/types';
import type { ArcadeSave } from '../arcade/state';
import { frontierOf, PathIndex, PathLeaf, pathPositionLabel, PathState } from '../utils/path';
import { leafSteps, LeafSteps, StepId } from '../utils/steps';
import { StepLine, StepPanel } from './Steps';

const CONFIG = coverageConfig as CoverageConfig;

export type CoverageDrillFilter = {
  track?: string;
  topic?: string;
  concept?: string;
  todaysTen?: boolean;
  /** Continue on the current track's path (same rules as Today's 10, without the limit). */
  continuePath?: boolean;
  coverageGroup?: string;
  coverageLeaf?: string;
};

interface Props {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  onSelectQuestion: (key: string) => void;
  onStartDrill: (filter?: CoverageDrillFilter) => void;
  /** Opens a concept card ("Read the idea"). */
  onReadIdea?: (cardId: string) => void;
  /** Where the drill-down starts (track key, group label, leaf label), e.g. when coming back from a card. */
  initialPath?: { track?: string; group?: string; leaf?: string };
  path?: PathIndex;
  pathState?: PathState;
  arcade?: ArcadeSave;
  onStep?: (steps: LeafSteps, id: StepId) => void;
}

interface PathProps {
  path?: PathIndex;
  pathState?: PathState;
  arcade?: ArcadeSave;
  onStep?: (steps: LeafSteps, id: StepId) => void;
}

interface CardsProps extends PathProps {
  visible: CoverageTrackNode[];
  records: Record<string, QuestionProgress>;
  onSelectQuestion: (key: string) => void;
  startFor: (track: CoverageTrackNode, group?: CoverageGroupNode, leaf?: CoverageLeafNode) => void;
  onReadIdea?: (cardId: string) => void;
  initialPath?: { track?: string; group?: string; leaf?: string };
}

/** "Read the idea" banner shown above a pattern's or chapter's questions. */
export function IdeaBanner({ card, onRead }: { card: CardIndexEntry; onRead: () => void }) {
  return (
    <div className="card overflow-hidden border-brand/40">
      <div className="flex items-start gap-3 bg-brand-soft/50 p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white dark:text-canvas">
          <BookOpen className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Read the idea first</div>
          <p className="mt-0.5 text-sm text-muted">
            {card.title} in about 2 minutes: why it matters, the idea, one picture, the gotcha, {card.checkKeys.length} locked checks.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-subtle">Reading never unlocks an answer.</span>
        <button type="button" onClick={onRead} className="btn-primary">
          Read the idea <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

const KINDS = ['right', 'partial', 'wrong', 'unanswered'] as const;
const pct = (c: StatusCounts) => (c.total ? Math.round((c.answered / c.total) * 100) : 0);

function shortLeaf(label: string): string {
  const ch = label.match(/^Chapter (\d+) — (.+)$/);
  return ch ? `Ch ${ch[1]} · ${ch[2]}` : label;
}

/** Thin answered-only bar (right/partial/wrong), used by A and B. */
function MiniBar({ c, className = 'h-1.5' }: { c: StatusCounts; className?: string }) {
  const n = c.total || 1;
  return (
    <div className={`flex overflow-hidden rounded-full bg-raised ${className}`} aria-hidden>
      {(['right', 'partial', 'wrong'] as const).map((k) =>
        c[k] ? <div key={k} className={STATUS_META[k].dot} style={{ width: `${(c[k] / n) * 100}%` }} /> : null
      )}
    </div>
  );
}

function Mix({ c }: { c: StatusCounts }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
      {KINDS.map((k) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${STATUS_META[k].dot}`} aria-hidden />
          {STATUS_META[k].label} <span className="font-semibold tabular-nums text-ink">{c[k]}</span>
        </span>
      ))}
    </span>
  );
}

function ariaFor(label: string, c: StatusCounts) {
  return `${label}: ${c.answered} of ${c.total} answered. ${c.right} right, ${c.partial} partial, ${c.wrong} wrong, ${c.unanswered} not answered`;
}

/** Question rows (level 4), shared by every option. */
function QuestionList({
  questions,
  records,
  onSelectQuestion,
  indentClass = 'pl-4',
}: {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  onSelectQuestion: (key: string) => void;
  indentClass?: string;
}) {
  return (
    <ul className="pb-1">
      {questions.map((q) => {
        const rec = records[q.key];
        const unlocked = hasAttempted(rec);
        const status = getEffectiveStatus(q, rec);
        const meta = STATUS_META[status];
        return (
          <li key={q.key}>
            <button
              type="button"
              onClick={() => onSelectQuestion(q.key)}
              className={`flex min-h-[44px] w-full items-start gap-2 py-2 pr-4 text-left transition hover:bg-raised/70 ${indentClass}`}
            >
              <span className="mt-0.5 shrink-0" title={unlocked ? 'Answer unlocked' : 'Answer locked until you attempt'}>
                {unlocked ? <Unlock className="h-3.5 w-3.5 text-good" /> : <Lock className="h-3.5 w-3.5 text-subtle" />}
                <span className="sr-only">{unlocked ? 'Answer unlocked' : 'Answer locked'}</span>
              </span>
              <span className="mt-0.5 w-12 shrink-0 font-mono text-[11px] text-subtle">{q.id}</span>
              <span className="min-w-0 flex-1 text-sm leading-snug">
                <InlineMarkdown text={q.text} />
              </span>
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${meta.dot}`} aria-label={meta.label} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function PlayBtn({ label, onClick, className = '' }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Drill ${label}`}
      title={`Drill ${label}`}
      className={`btn-ghost h-9 w-9 shrink-0 px-0 ${className}`}
    >
      <Play className="h-4 w-4" aria-hidden />
    </button>
  );
}

function Ring({ value, size = 64, stroke = 7 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-raised" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={circ - (value / 100) * circ}
          strokeLinecap="round"
          className="fill-none stroke-good"
        />
      </svg>
      <span className={`absolute inset-0 flex items-center justify-center font-semibold tabular-nums ${size < 56 ? 'text-[10px]' : 'text-sm'}`}>{value}%</span>
    </div>
  );
}

function NextPanel({
  steps,
  onStep,
  onAnswer,
}: {
  steps: LeafSteps;
  onStep: (steps: LeafSteps, id: StepId) => void;
  onAnswer: () => void;
}) {
  const n = steps.total;
  const missed = steps.wrong[0];
  return (
    <StepPanel
      steps={steps}
      title={`Next: ${steps.leaf.leaf}`}
      badge="Next"
      subtitle="Read, practice, then answer. Reading never unlocks an answer, and neither does practice."
      answerLabel={`Answer: ${n} question${n === 1 ? '' : 's'}`}
      answerSub={`${steps.answered} of ${n} answered${missed ? ` · ${missed.id} missed, it comes back first.` : '.'}`}
      onStep={(id) => (id === 'answer' ? onAnswer() : onStep(steps, id))}
    />
  );
}

function CoverageCards({ visible, records, onSelectQuestion, startFor, onReadIdea, initialPath, path: pathIdx, pathState, arcade, onStep }: CardsProps) {
  const pathOn = Boolean(pathIdx && pathState && onStep);
  const frontierFor = (trackId: string): PathLeaf | undefined => (pathIdx ? frontierOf(pathIdx, records, trackId) : undefined);
  const pathLeaf = (id: string) => pathIdx?.leaves.find((l) => l.id === id);
  const stepsOf = (l?: PathLeaf) => (l && pathState ? leafSteps(l, records, pathState, arcade) : undefined);
  const [path, setPath] = useState<{ track?: string; group?: string; leaf?: string }>(() => {
    const t = initialPath?.track;
    if (!t) return {};
    const g = initialPath?.group ? `${t}|${initialPath.group}` : undefined;
    const l = g && initialPath?.leaf ? `${g}|${initialPath.leaf}` : undefined;
    return { track: t, group: g, leaf: l };
  });
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  // After drilling in or out, bring the breadcrumb back into view if it scrolled off the top.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      // Coming back from a concept card: show the drill-down the user came from.
      if (initialPath?.track) topRef.current?.scrollIntoView({ block: 'start' });
      return;
    }
    const el = topRef.current;
    if (el && el.getBoundingClientRect().top < 64) el.scrollIntoView({ block: 'start' });
  }, [path]);
  const track = visible.find((t) => t.id === path.track);
  const group = track?.groups.find((g) => g.id === path.group);
  const leaf = group?.leaves.find((l) => l.id === path.leaf) ?? (track?.topicOnly ? group?.leaves[0] : undefined);

  const crumbs: { label: string; go: () => void }[] = [{ label: 'All tracks', go: () => setPath({}) }];
  if (track) crumbs.push({ label: `${track.emoji} ${track.label}`, go: () => setPath({ track: track.id }) });
  if (group) crumbs.push({ label: group.label, go: () => setPath({ track: track!.id, group: group.id }) });
  if (leaf && !track?.topicOnly) crumbs.push({ label: shortLeaf(leaf.label), go: () => undefined });

  const Breadcrumb = (
    <nav aria-label="Coverage breadcrumb" className="flex flex-wrap items-center gap-1 text-sm">
      {crumbs.map((c, i) => (
        <React.Fragment key={c.label}>
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-subtle" aria-hidden />}
          {i === crumbs.length - 1 ? (
            <span className="font-semibold" aria-current="page">{c.label}</span>
          ) : (
            <button type="button" onClick={c.go} className="rounded px-1 text-muted hover:text-ink">
              {c.label}
            </button>
          )}
        </React.Fragment>
      ))}
    </nav>
  );

  const anchor = <div ref={topRef} className="scroll-mt-20" aria-hidden />;

  if (!track) {
    return (
      <>
        {anchor}
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((t) => {
            const tc = countStatuses(flattenTreeQuestions(t), records);
            return (
              <div key={t.id} className="card flex flex-col gap-4 p-4">
                <div className="flex items-center gap-4">
                  <Ring value={pct(tc)} />
                  <div className="min-w-0 flex-1">
                    <button type="button" onClick={() => setPath({ track: t.id })} className="text-left text-base font-semibold hover:text-brand">
                      {t.emoji} {t.label}
                    </button>
                    <div className="text-xs text-muted">
                      <span className="font-semibold text-ink">{tc.answered}</span> of {tc.total} answered
                      {tc.wrong + tc.partial > 0 && <span className="text-warn-ink"> · {tc.wrong + tc.partial} to fix</span>}
                    </div>
                    {pathIdx && <div className="text-[11px] text-subtle">{pathPositionLabel(pathIdx, frontierFor(t.id))}</div>}
                  </div>
                  <PlayBtn label={t.label} onClick={() => startFor(t)} />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {t.groups.map((g) => {
                    const gc = countStatuses(flattenTreeQuestions(t, g), records);
                    const isNext = frontierFor(t.id)?.group === g.label;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setPath({ track: t.id, group: g.id })}
                        aria-label={ariaFor(`${t.label} › ${g.label}`, gc)}
                        className={`flex min-h-[44px] flex-col justify-center gap-1.5 rounded-xl border bg-raised/40 px-3 py-2 text-left transition hover:border-brand/50 ${
                          isNext ? 'border-brand/60' : 'border-line'
                        }`}
                      >
                        <span className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-medium leading-tight text-ink">
                            {g.label}
                            {isNext && <span className="ml-1.5 rounded-full bg-brand-soft px-1.5 py-px text-[10px] font-semibold text-brand-ink">Next</span>}
                          </span>
                          <span className="tabular-nums text-muted">{gc.answered}/{gc.total}</span>
                        </span>
                        <MiniBar c={gc} className="h-1" />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  if (leaf) {
    const lc = countStatuses(leaf.questions, records);
    const leafCard = cardForLeaf(track.id, leaf.group, leaf.label);
    const frontier = frontierFor(track.id);
    const isNext = pathOn && frontier?.id === leaf.id;
    const pl = pathLeaf(leaf.id);
    return (
      <div className="space-y-3">
        {anchor}
        {Breadcrumb}
        {pathIdx && pl && <p className="text-sm text-muted">{pathPositionLabel(pathIdx, pl)}</p>}
        {isNext && pl ? (
          <NextPanel steps={stepsOf(pl)!} onStep={onStep!} onAnswer={() => startFor(track, group, leaf)} />
        ) : (
          leafCard && onReadIdea && <IdeaBanner card={leafCard} onRead={() => onReadIdea(leafCard.id)} />
        )}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 border-b border-line p-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="font-semibold">{shortLeaf(leaf.label)}</div>
              <Mix c={lc} />
            </div>
            <PlayBtn label={leaf.label} onClick={() => startFor(track, group, leaf)} />
          </div>
          <QuestionList questions={leaf.questions} records={records} onSelectQuestion={onSelectQuestion} />
        </div>
      </div>
    );
  }

  const groups = group ? [group] : track.groups;
  const frontier = frontierFor(track.id);
  const showNext = pathOn && frontier && (!group || group.label === frontier.group);
  return (
    <div className="space-y-3">
      {anchor}
      {Breadcrumb}
      {pathIdx && frontier && <p className="text-sm text-muted">{pathPositionLabel(pathIdx, frontier)}</p>}
      {showNext && frontier && (
        <NextPanel
          steps={stepsOf(frontier)!}
          onStep={onStep!}
          onAnswer={() => {
            const g = track.groups.find((x) => x.label === frontier.group);
            const l = g?.leaves.find((x) => x.id === frontier.id);
            startFor(track, g, l);
          }}
        />
      )}
      {group && <div className="eyebrow pt-1">{track.id === 'SQL' || /^Chapter/.test(group.leaves[0]?.label ?? '') ? 'Chapters in path order' : 'In path order'}</div>}
      {groups.map((g) => {
        const groupCard = cardForGroup(track.id, g.label);
        return (
        <div key={g.id} className="space-y-2">
          {!group && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="eyebrow">{g.label}</div>
              {groupCard && onReadIdea && (
                <button type="button" onClick={() => onReadIdea(groupCard.id)} className="btn-ghost min-h-[36px] px-2 text-xs text-brand-ink">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden /> Read the idea
                </button>
              )}
            </div>
          )}
          {group && groupCard && onReadIdea && !showNext && <IdeaBanner card={groupCard} onRead={() => onReadIdea(groupCard.id)} />}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.leaves.map((l) => {
              const lc = countStatuses(l.questions, records);
              const chapterCard = groupCard ? undefined : cardForLeaf(track.id, g.label, l.label);
              const isNext = pathOn && frontier?.id === l.id;
              const ls = pathOn ? stepsOf(pathLeaf(l.id)) : undefined;
              return (
                <div key={l.id} className={`card flex items-center transition hover:border-brand/50 ${isNext ? 'border-brand/60 ring-1 ring-brand/30' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setPath({ track: track.id, group: g.id, leaf: l.id })}
                    className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left"
                  >
                    <Ring value={pct(lc)} size={44} stroke={5} />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm font-medium leading-snug">{shortLeaf(l.label)}</span>
                      <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        {isNext && <span className="chip bg-brand-soft px-1.5 py-0 text-[10px] text-brand-ink">Next</span>}
                        {lc.answered}/{lc.total} answered
                      </span>
                      {ls && (
                        <span className="mt-0.5 block">
                          <StepLine steps={ls} />
                        </span>
                      )}
                    </span>
                  </button>
                  {chapterCard && onReadIdea && (
                    <button
                      type="button"
                      onClick={() => onReadIdea(chapterCard.id)}
                      aria-label={`Read the idea: ${chapterCard.title}`}
                      title="Read the idea"
                      className="btn-ghost mr-2 h-10 w-10 shrink-0 px-0 text-brand-ink"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        );
      })}
    </div>
  );
}


/**
 * Coverage map: one card per track (progress ring + group chips). Tapping a chip drills down
 * with breadcrumbs: track › group › problem/chapter/topic › questions.
 */
export const CoverageTree: React.FC<Props> = ({ questions, records, onSelectQuestion, onStartDrill, onReadIdea, initialPath, path, pathState, arcade, onStep }) => {
  const [filter, setFilter] = useState<'all' | 'unanswered'>('all');
  const [query, setQuery] = useState('');

  const tree = useMemo(() => buildCoverageTree(questions, CONFIG), [questions]);
  const term = query.trim().toLowerCase();

  const visible = useMemo(() => {
    const keepQuestion = (q: Question) => {
      if (filter === 'unanswered' && getEffectiveStatus(q, records[q.key]) !== 'unanswered') return false;
      return matchesCoverageQuery(q, term);
    };
    return tree
      .map((track) => ({
        ...track,
        groups: track.groups
          .map((group) => ({
            ...group,
            leaves: group.leaves
              .map((leaf) => ({ ...leaf, questions: leaf.questions.filter(keepQuestion) }))
              .filter((leaf) => leaf.questions.length > 0),
          }))
          .filter((group) => group.leaves.length > 0),
      }))
      .filter((track) => track.groups.length > 0);
  }, [tree, filter, term, records]);

  const matches = useMemo(() => (term ? visible.flatMap((t) => flattenTreeQuestions(t)) : []), [visible, term]);

  const startFor = (track: CoverageTrackNode, group?: CoverageGroupNode, leaf?: CoverageLeafNode) => {
    onStartDrill({
      track: track.id,
      coverageGroup: group?.label,
      coverageLeaf: leaf?.label,
    });
  };

  return (
    <section className="space-y-3">
      <SectionHeader
        eyebrow="Coverage"
        title="Your question map"
        description="DSA and Buggy: pattern → problem → questions. Spring Boot: lab chapters, course practice, or the bank project. PostgreSQL: level → chapter. Tap a chip to drill down. Answers stay locked until you attempt the question."
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex rounded-xl border border-line bg-surface p-1" role="group" aria-label="Filter coverage">
          {([
            ['all', 'All'],
            ['unanswered', 'Unanswered'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`min-h-[36px] flex-1 rounded-lg px-3 text-sm font-medium transition sm:flex-none ${
                filter === id ? 'bg-brand-soft text-brand-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Search coverage</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patterns, chapters or questions"
            className="field pl-9"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title={filter === 'unanswered' ? 'Nothing left unanswered' : 'Nothing matches'}
          body={
            filter === 'unanswered' && !term
              ? 'Every question in the bank has an attempt on record.'
              : 'Try a shorter keyword, or switch back to All.'
          }
        />
      ) : (
        <>
          <CoverageCards
            visible={visible}
            records={records}
            onSelectQuestion={onSelectQuestion}
            startFor={startFor}
            onReadIdea={onReadIdea}
            initialPath={initialPath}
            path={path}
            pathState={pathState}
            arcade={arcade}
            onStep={onStep}
          />
          {term && (
            <div className="card overflow-hidden">
              <div className="border-b border-line px-4 py-2.5 text-sm font-semibold">
                {matches.length} matching question{matches.length === 1 ? '' : 's'}
              </div>
              <QuestionList questions={matches} records={records} onSelectQuestion={onSelectQuestion} />
            </div>
          )}
        </>
      )}
    </section>
  );
};
