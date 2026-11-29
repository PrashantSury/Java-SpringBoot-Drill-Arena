import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Lock, Play, Search, Unlock } from 'lucide-react';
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
import { CoverageVariant, renderOption, VARIANT_INFO } from './CoverageOptions';

function readVariant(): CoverageVariant {
  try {
    const v = new URLSearchParams(window.location.search).get('coverage')?.toUpperCase();
    if (v === 'A' || v === 'B' || v === 'C' || v === 'D') return v;
  } catch {
    /* ignore */
  }
  return 'current';
}

const CONFIG = coverageConfig as CoverageConfig;
const OPEN_KEY = 'drill_arena_coverage_open';
const DEFAULT_OPEN = ['DSA'];

export type CoverageDrillFilter = {
  track?: string;
  topic?: string;
  concept?: string;
  todaysTen?: boolean;
  coverageGroup?: string;
  coverageLeaf?: string;
};

interface Props {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  onSelectQuestion: (key: string) => void;
  onStartDrill: (filter?: CoverageDrillFilter) => void;
}

function readOpen(): Set<string> {
  try {
    const raw = localStorage.getItem(OPEN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.filter((x) => typeof x === 'string'));
    }
  } catch {
    /* ignore */
  }
  return new Set(DEFAULT_OPEN);
}

const STATUS_EMOJI: Record<keyof Omit<StatusCounts, 'total' | 'answered'>, string> = {
  right: '✅',
  partial: '🔶',
  wrong: '❌',
  unanswered: '⬜',
};

function StatusMix({ counts }: { counts: StatusCounts }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted">
      {(['right', 'partial', 'wrong', 'unanswered'] as const).map((k) => (
        <span key={k} className="inline-flex items-center gap-1 tabular-nums" title={STATUS_META[k].label}>
          <span aria-hidden>{STATUS_EMOJI[k]}</span>
          <span className="font-medium text-ink">{counts[k]}</span>
          <span className="sr-only">{STATUS_META[k].label}</span>
        </span>
      ))}
    </span>
  );
}

function StackedBar({ counts, label }: { counts: StatusCounts; label: string }) {
  const n = counts.total || 1;
  return (
    <div
      className="flex h-1.5 w-full overflow-hidden rounded-full bg-raised"
      role="img"
      aria-label={`${label}: ${counts.answered} answered of ${counts.total}. ${counts.right} right, ${counts.partial} partial, ${counts.wrong} wrong, ${counts.unanswered} not answered`}
    >
      {(['right', 'partial', 'wrong'] as const).map((k) =>
        counts[k] > 0 ? (
          <div key={k} className={`h-full ${STATUS_META[k].dot}`} style={{ width: `${(counts[k] / n) * 100}%` }} />
        ) : null
      )}
    </div>
  );
}

export const CoverageTree: React.FC<Props> = ({ questions, records, onSelectQuestion, onStartDrill }) => {
  const [filter, setFilter] = useState<'all' | 'unanswered'>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(() => readOpen());
  const [variant, setVariant] = useState<CoverageVariant>(() => readVariant());
  const chooseVariant = (v: CoverageVariant) => {
    setVariant(v);
    const url = new URL(window.location.href);
    if (v === 'current') url.searchParams.delete('coverage');
    else url.searchParams.set('coverage', v);
    window.history.replaceState(null, '', url);
  };

  useEffect(() => {
    try {
      localStorage.setItem(OPEN_KEY, JSON.stringify([...open]));
    } catch {
      /* ignore */
    }
  }, [open]);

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

  const toggle = (id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const ensureOpen = (ids: string[]) => {
    setOpen((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
  };

  // When searching, reveal matching branches so results aren't hidden inside a collapsed row.
  useEffect(() => {
    if (!term) return;
    const ids: string[] = [];
    for (const track of visible) {
      ids.push(track.id);
      for (const group of track.groups) {
        if (!track.topicOnly) ids.push(group.id);
        for (const leaf of group.leaves) ids.push(leaf.id);
      }
    }
    if (ids.length) ensureOpen(ids);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only expand when the query itself changes
  }, [term]);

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
        description="DSA and Buggy: pattern → problem → questions. Spring Boot: lab chapters, course practice, or the bank project. PostgreSQL: by topic. Answers stay locked until you attempt the question."
      />

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-brand/40 bg-brand-soft/40 p-2" role="group" aria-label="Design option (temporary)">
        <span className="px-1 text-xs font-semibold text-brand-ink">Try a design:</span>
        {(Object.keys(VARIANT_INFO) as CoverageVariant[]).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={variant === v}
            onClick={() => chooseVariant(v)}
            className={`min-h-[32px] rounded-lg px-2.5 text-xs font-medium transition ${
              variant === v ? 'bg-brand text-white dark:text-canvas' : 'text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {VARIANT_INFO[v]}
          </button>
        ))}
      </div>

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
      ) : variant !== 'current' ? (
        renderOption(variant, { visible, records, open, toggle, onSelectQuestion, startFor })
      ) : (
        <div className="card divide-y divide-line overflow-hidden">
          {visible.map((track) => {
            const trackQuestions = flattenTreeQuestions(track);
            const trackCounts = countStatuses(trackQuestions, records);
            const trackOpen = open.has(track.id);
            const panelId = `coverage-${track.id}`;
            return (
              <div key={track.id}>
                <Row
                  id={`toggle-${panelId}`}
                  expanded={trackOpen}
                  controls={panelId}
                  level={1}
                  label={`${track.emoji} ${track.label}`}
                  counts={trackCounts}
                  onToggle={() => toggle(track.id)}
                  onDrill={() => startFor(track)}
                  drillLabel={`Drill ${track.label}`}
                />
                {trackOpen && (
                  <div id={panelId} role="region" aria-labelledby={`toggle-${panelId}`} className="bg-raised/30">
                    {track.groups.map((group) => {
                      if (track.topicOnly) {
                        const leaf = group.leaves[0];
                        if (!leaf) return null;
                        return (
                          <LeafBlock
                            key={group.id}
                            leaf={leaf}
                            records={records}
                            open={open}
                            indent={1}
                            onToggle={toggle}
                            onSelectQuestion={onSelectQuestion}
                            onDrill={() => startFor(track, group, leaf)}
                          />
                        );
                      }
                      const groupQuestions = flattenTreeQuestions(track, group);
                      const groupCounts = countStatuses(groupQuestions, records);
                      const groupOpen = open.has(group.id);
                      const groupPanel = `coverage-${group.id}`;
                      return (
                        <div key={group.id}>
                          <Row
                            id={`toggle-${groupPanel}`}
                            expanded={groupOpen}
                            controls={groupPanel}
                            level={2}
                            label={group.label}
                            counts={groupCounts}
                            onToggle={() => toggle(group.id)}
                            onDrill={() => startFor(track, group)}
                            drillLabel={`Drill ${group.label}`}
                          />
                          {groupOpen && (
                            <div id={groupPanel} role="region" aria-labelledby={`toggle-${groupPanel}`}>
                              {group.leaves.map((leaf) => (
                                <LeafBlock
                                  key={leaf.id}
                                  leaf={leaf}
                                  records={records}
                                  open={open}
                                  indent={2}
                                  onToggle={toggle}
                                  onSelectQuestion={onSelectQuestion}
                                  onDrill={() => startFor(track, group, leaf)}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

const Row: React.FC<{
  id: string;
  expanded: boolean;
  controls: string;
  level: 1 | 2 | 3;
  label: string;
  counts: StatusCounts;
  onToggle: () => void;
  onDrill: () => void;
  drillLabel: string;
}> = ({ id, expanded, controls, level, label, counts, onToggle, onDrill, drillLabel }) => {
  const pad = level === 1 ? 'px-3 sm:px-4' : level === 2 ? 'pl-6 pr-3 sm:pl-8 sm:pr-4' : 'pl-9 pr-3 sm:pl-12 sm:pr-4';
  const titleClass = level === 1 ? 'text-sm font-semibold' : level === 2 ? 'text-sm font-medium' : 'text-sm';
  return (
    <div className={`flex items-stretch gap-1 ${pad}`}>
      <button
        type="button"
        id={id}
        aria-expanded={expanded}
        aria-controls={controls}
        onClick={onToggle}
        className="flex min-h-[48px] min-w-0 flex-1 items-center gap-2 py-2 text-left"
      >
        <ChevronRight
          className={`h-4 w-4 shrink-0 text-subtle transition-transform ${expanded ? 'rotate-90' : ''}`}
          aria-hidden
        />
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <span className={`${titleClass} leading-snug`}>{label}</span>
            <span className="text-xs tabular-nums text-muted">
              <span className="font-semibold text-ink">{counts.answered}</span>/{counts.total} answered
            </span>
          </span>
          <StackedBar counts={counts} label={label} />
          <StatusMix counts={counts} />
        </span>
      </button>
      <button
        type="button"
        onClick={onDrill}
        className="btn-ghost my-auto h-10 w-10 shrink-0 px-0"
        aria-label={drillLabel}
        title={drillLabel}
      >
        <Play className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
};

const LeafBlock: React.FC<{
  leaf: CoverageLeafNode;
  records: Record<string, QuestionProgress>;
  open: Set<string>;
  indent: 1 | 2;
  onToggle: (id: string) => void;
  onSelectQuestion: (key: string) => void;
  onDrill: () => void;
}> = ({ leaf, records, open, indent, onToggle, onSelectQuestion, onDrill }) => {
  const counts = countStatuses(leaf.questions, records);
  const isOpen = open.has(leaf.id);
  const panelId = `coverage-${leaf.id}`;
  return (
    <div>
      <Row
        id={`toggle-${panelId}`}
        expanded={isOpen}
        controls={panelId}
        level={indent === 1 ? 2 : 3}
        label={leaf.label}
        counts={counts}
        onToggle={() => onToggle(leaf.id)}
        onDrill={onDrill}
        drillLabel={`Drill ${leaf.label}`}
      />
      {isOpen && (
        <ul id={panelId} role="list" aria-labelledby={`toggle-${panelId}`} className="pb-2">
          {leaf.questions.map((q) => {
            const rec = records[q.key];
            const unlocked = hasAttempted(rec);
            const status = getEffectiveStatus(q, rec);
            const meta = STATUS_META[status];
            return (
              <li key={q.key}>
                <button
                  type="button"
                  onClick={() => onSelectQuestion(q.key)}
                  className={`flex min-h-[44px] w-full items-start gap-2 py-2 pr-4 text-left transition hover:bg-raised/70 ${
                    indent === 1 ? 'pl-9 sm:pl-12' : 'pl-12 sm:pl-16'
                  }`}
                >
                  <span className="mt-0.5 shrink-0 text-subtle" title={unlocked ? 'Answer unlocked' : 'Answer locked until you attempt'}>
                    {unlocked ? <Unlock className="h-3.5 w-3.5 text-good" /> : <Lock className="h-3.5 w-3.5" />}
                    <span className="sr-only">{unlocked ? 'Answer unlocked' : 'Answer locked'}</span>
                  </span>
                  <span className="mt-0.5 w-14 shrink-0 font-mono text-[11px] text-subtle">{q.id}</span>
                  <span className="min-w-0 flex-1 text-sm leading-snug">
                    <InlineMarkdown text={q.text} />
                  </span>
                  <meta.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${status === 'right' ? 'text-good' : status === 'partial' ? 'text-warn' : status === 'wrong' ? 'text-bad' : 'text-subtle'}`} aria-label={meta.label} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
