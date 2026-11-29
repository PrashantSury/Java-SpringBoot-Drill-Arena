import React, { useState } from 'react';
import { ChevronRight, Lock, Play, Unlock } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { hasAttempted } from '../utils/gating';
import { getEffectiveStatus } from '../utils/queue';
import {
  countStatuses,
  flattenTreeQuestions,
  StatusCounts,
  CoverageGroupNode,
  CoverageLeafNode,
  CoverageTrackNode,
} from '../utils/coverage';
import { InlineMarkdown } from './Markdown';
import { STATUS_META } from './ui';

/** Temporary design exploration: four alternative renderings of the same coverage tree. */
export type CoverageVariant = 'current' | 'A' | 'B' | 'C' | 'D';

export const VARIANT_INFO: Record<CoverageVariant, string> = {
  current: 'Current',
  A: 'A · Compact list',
  B: 'B · Track cards',
  C: 'C · Segmented bars',
  D: 'D · Heat tiles',
};

export interface OptionProps {
  visible: CoverageTrackNode[];
  records: Record<string, QuestionProgress>;
  open: Set<string>;
  toggle: (id: string) => void;
  onSelectQuestion: (key: string) => void;
  startFor: (track: CoverageTrackNode, group?: CoverageGroupNode, leaf?: CoverageLeafNode) => void;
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
export function QuestionList({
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

/* ───────────────────────── Option A: compact list ───────────────────────── */

function ARow({
  id,
  level,
  label,
  c,
  expanded,
  onToggle,
  onDrill,
}: {
  id: string;
  level: 0 | 1 | 2;
  label: React.ReactNode;
  c: StatusCounts;
  expanded: boolean;
  onToggle: () => void;
  onDrill: () => void;
}) {
  const pad = ['pl-2', 'pl-7', 'pl-12'][level];
  const text = ['text-sm font-semibold', 'text-sm font-medium', 'text-sm text-muted'][level];
  const p = pct(c);
  return (
    <div className={`group flex items-center gap-2 pr-2 ${pad} ${level === 0 ? 'bg-surface' : ''}`}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={`a-${id}`}
        onClick={onToggle}
        className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left"
      >
        <ChevronRight className={`h-4 w-4 shrink-0 text-subtle transition-transform ${expanded ? 'rotate-90' : ''}`} aria-hidden />
        <span className={`min-w-0 flex-1 truncate ${text}`}>{label}</span>
        <span className="hidden w-28 sm:block" role="img" aria-label={ariaFor(String(label), c)}>
          <MiniBar c={c} />
        </span>
        <span className="w-16 text-right text-xs tabular-nums text-muted">
          <span className="font-semibold text-ink">{c.answered}</span>/{c.total}
        </span>
        <span className={`w-10 text-right text-xs font-semibold tabular-nums ${p === 100 ? 'text-good' : p === 0 ? 'text-subtle' : 'text-ink'}`}>
          {p}%
        </span>
      </button>
      <PlayBtn label={String(label)} onClick={onDrill} className="opacity-60 group-hover:opacity-100" />
    </div>
  );
}

export function OptionA({ visible, records, open, toggle, onSelectQuestion, startFor }: OptionProps) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-subtle">
        <span className="flex-1">Area</span>
        <span className="hidden w-28 sm:block">Progress</span>
        <span className="w-16 text-right">Answered</span>
        <span className="w-10 text-right">%</span>
        <span className="w-9" />
      </div>
      <div className="divide-y divide-line">
        {visible.map((t) => {
          const tc = countStatuses(flattenTreeQuestions(t), records);
          const to = open.has(t.id);
          return (
            <div key={t.id}>
              <ARow id={t.id} level={0} label={`${t.emoji} ${t.label}`} c={tc} expanded={to} onToggle={() => toggle(t.id)} onDrill={() => startFor(t)} />
              {to && (
                <div id={`a-${t.id}`} className="border-t border-line bg-raised/20 pb-1">
                  <div className="py-2 pl-9 pr-4"><Mix c={tc} /></div>
                  {t.groups.map((g) => {
                    const gc = countStatuses(flattenTreeQuestions(t, g), records);
                    const go = open.has(g.id);
                    const leaves = g.leaves;
                    const single = t.topicOnly;
                    return (
                      <div key={g.id}>
                        <ARow
                          id={g.id}
                          level={1}
                          label={g.label}
                          c={gc}
                          expanded={go}
                          onToggle={() => toggle(g.id)}
                          onDrill={() => startFor(t, g, single ? leaves[0] : undefined)}
                        />
                        {go && single && (
                          <QuestionList questions={leaves[0].questions} records={records} onSelectQuestion={onSelectQuestion} indentClass="pl-14" />
                        )}
                        {go && !single &&
                          leaves.map((l) => {
                            const lc = countStatuses(l.questions, records);
                            const lo = open.has(l.id);
                            return (
                              <div key={l.id}>
                                <ARow id={l.id} level={2} label={shortLeaf(l.label)} c={lc} expanded={lo} onToggle={() => toggle(l.id)} onDrill={() => startFor(t, g, l)} />
                                {lo && (
                                  <QuestionList questions={l.questions} records={records} onSelectQuestion={onSelectQuestion} indentClass="pl-16" />
                                )}
                              </div>
                            );
                          })}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────── Option B: track cards + breadcrumb ───────────────────── */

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

export function OptionB({ visible, records, onSelectQuestion, startFor }: OptionProps) {
  const [path, setPath] = useState<{ track?: string; group?: string; leaf?: string }>({});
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

  if (!track) {
    return (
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
                </div>
                <PlayBtn label={t.label} onClick={() => startFor(t)} />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {t.groups.map((g) => {
                  const gc = countStatuses(flattenTreeQuestions(t, g), records);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setPath({ track: t.id, group: g.id })}
                      className="flex min-h-[44px] flex-col justify-center gap-1.5 rounded-xl border border-line bg-raised/40 px-3 py-2 text-left transition hover:border-brand/50"
                    >
                      <span className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium leading-tight text-ink">{g.label}</span>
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
    );
  }

  if (leaf) {
    const lc = countStatuses(leaf.questions, records);
    return (
      <div className="space-y-3">
        {Breadcrumb}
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
  return (
    <div className="space-y-3">
      {Breadcrumb}
      {groups.map((g) => (
        <div key={g.id} className="space-y-2">
          {!group && <div className="eyebrow pt-1">{g.label}</div>}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.leaves.map((l) => {
              const lc = countStatuses(l.questions, records);
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setPath({ track: track.id, group: g.id, leaf: l.id })}
                  className="card flex items-center gap-3 p-3 text-left transition hover:border-brand/50"
                >
                  <Ring value={pct(lc)} size={44} stroke={5} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-medium leading-snug">{shortLeaf(l.label)}</span>
                    <span className="text-xs text-muted">{lc.answered}/{lc.total} answered</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── Option C: segmented bars ───────────────────────── */

const SEG_CLASS: Record<(typeof KINDS)[number], string> = {
  right: 'bg-good text-white dark:text-canvas',
  partial: 'bg-warn text-white dark:text-canvas',
  wrong: 'bg-bad text-white dark:text-canvas',
  unanswered: 'bg-raised text-muted',
};

function SegBar({ c, tall }: { c: StatusCounts; tall?: boolean }) {
  const n = c.total || 1;
  return (
    <div className={`flex w-full overflow-hidden rounded-md ${tall ? 'h-6' : 'h-5'}`} aria-hidden>
      {KINDS.map((k) => {
        if (!c[k]) return null;
        const w = (c[k] / n) * 100;
        return (
          <div
            key={k}
            className={`flex items-center justify-center text-[11px] font-semibold tabular-nums ${SEG_CLASS[k]}`}
            style={{ width: `${w}%`, minWidth: '1.25rem' }}
          >
            {c[k]}
          </div>
        );
      })}
    </div>
  );
}

function CRow({
  id,
  level,
  label,
  c,
  expanded,
  onToggle,
  onDrill,
}: {
  id: string;
  level: 0 | 1 | 2;
  label: string;
  c: StatusCounts;
  expanded: boolean;
  onToggle: () => void;
  onDrill: () => void;
}) {
  const pad = ['pl-0', 'pl-5', 'pl-9'][level];
  return (
    <div className="flex items-center gap-2 py-1.5 pl-3 pr-2">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={`c-${id}`}
        onClick={onToggle}
        className="grid min-h-[44px] min-w-0 flex-1 grid-cols-[minmax(0,9.5rem)_1fr_2.5rem] items-center gap-3 text-left sm:grid-cols-[minmax(0,18rem)_1fr_3.5rem]"
      >
        <span className={`flex min-w-0 items-center gap-2 ${pad}`}>
          <ChevronRight className={`h-4 w-4 shrink-0 text-subtle transition-transform ${expanded ? 'rotate-90' : ''}`} aria-hidden />
          <span className={`truncate text-sm ${level === 0 ? 'font-semibold' : level === 1 ? 'font-medium' : 'text-muted'}`}>{label}</span>
        </span>
        <span role="img" aria-label={ariaFor(label, c)}>
          <SegBar c={c} tall={level === 0} />
        </span>
        <span className="text-right text-xs tabular-nums text-muted">{c.total}</span>
      </button>
      <PlayBtn label={label} onClick={onDrill} />
    </div>
  );
}

export function OptionC({ visible, records, open, toggle, onSelectQuestion, startFor }: OptionProps) {
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-2.5 text-xs text-muted">
        <span className="font-medium text-ink">Legend</span>
        {KINDS.map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-sm ${k === 'unanswered' ? 'bg-raised ring-1 ring-line' : STATUS_META[k].dot}`} aria-hidden />
            {STATUS_META[k].label}
          </span>
        ))}
        <span className="ml-auto">numbers = questions · right column = total</span>
      </div>
      <div className="divide-y divide-line">
        {visible.map((t) => {
          const tc = countStatuses(flattenTreeQuestions(t), records);
          const to = open.has(t.id);
          return (
            <div key={t.id}>
              <CRow id={t.id} level={0} label={`${t.emoji} ${t.label}`} c={tc} expanded={to} onToggle={() => toggle(t.id)} onDrill={() => startFor(t)} />
              {to && (
                <div id={`c-${t.id}`} className="bg-raised/20 pb-1">
                  {t.groups.map((g) => {
                    const gc = countStatuses(flattenTreeQuestions(t, g), records);
                    const go = open.has(g.id);
                    return (
                      <div key={g.id}>
                        <CRow
                          id={g.id}
                          level={1}
                          label={g.label}
                          c={gc}
                          expanded={go}
                          onToggle={() => toggle(g.id)}
                          onDrill={() => startFor(t, g, t.topicOnly ? g.leaves[0] : undefined)}
                        />
                        {go && t.topicOnly && (
                          <QuestionList questions={g.leaves[0].questions} records={records} onSelectQuestion={onSelectQuestion} indentClass="pl-14" />
                        )}
                        {go && !t.topicOnly &&
                          g.leaves.map((l) => {
                            const lc = countStatuses(l.questions, records);
                            const lo = open.has(l.id);
                            return (
                              <div key={l.id}>
                                <CRow id={l.id} level={2} label={shortLeaf(l.label)} c={lc} expanded={lo} onToggle={() => toggle(l.id)} onDrill={() => startFor(t, g, l)} />
                                {lo && <QuestionList questions={l.questions} records={records} onSelectQuestion={onSelectQuestion} indentClass="pl-16" />}
                              </div>
                            );
                          })}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── Option D: heat tiles ───────────────────────── */

function heatClass(c: StatusCounts): string {
  if (c.wrong > 0) return 'border-bad/60 bg-bad-soft text-bad-ink';
  const p = pct(c);
  if (p === 0) return 'border-line bg-raised/50 text-muted';
  if (p < 34) return 'border-good/20 bg-good/10 text-ink';
  if (p < 67) return 'border-good/30 bg-good/25 text-ink';
  if (p < 100) return 'border-good/40 bg-good/45 text-ink';
  return 'border-good bg-good text-white dark:text-canvas';
}

export function OptionD({ visible, records, open, toggle, onSelectQuestion, startFor }: OptionProps) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="font-medium text-ink">Answered</span>
        {[
          ['0%', 'border-line bg-raised/50'],
          ['1–33%', 'border-good/20 bg-good/10'],
          ['34–66%', 'border-good/30 bg-good/25'],
          ['67–99%', 'border-good/40 bg-good/45'],
          ['100%', 'border-good bg-good'],
          ['has a wrong', 'border-bad/60 bg-bad-soft'],
        ].map(([l, cls]) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className={`h-3.5 w-3.5 rounded border ${cls}`} aria-hidden />
            {l}
          </span>
        ))}
      </div>
      {visible.map((t) => {
        const tc = countStatuses(flattenTreeQuestions(t), records);
        const to = open.has(t.id);
        return (
          <section key={t.id} className="card overflow-hidden">
            <div className="flex items-center gap-2 pr-2">
              <button
                type="button"
                aria-expanded={to}
                aria-controls={`d-${t.id}`}
                onClick={() => toggle(t.id)}
                className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 px-4 text-left"
              >
                <ChevronRight className={`h-4 w-4 text-subtle transition-transform ${to ? 'rotate-90' : ''}`} aria-hidden />
                <span className="flex-1 font-semibold">{t.emoji} {t.label}</span>
                <span className="text-xs tabular-nums text-muted">
                  <span className="font-semibold text-ink">{tc.answered}</span>/{tc.total} · {pct(tc)}%
                </span>
              </button>
              <PlayBtn label={t.label} onClick={() => startFor(t)} />
            </div>
            {to && (
              <div id={`d-${t.id}`} className="space-y-4 border-t border-line p-4">
                {t.groups.map((g) => {
                  const gc = countStatuses(flattenTreeQuestions(t, g), records);
                  const sel = g.leaves.find((l) => l.id === selected);
                  return (
                    <div key={g.id} className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{g.label}</span>
                        <span className="text-xs tabular-nums text-muted">{gc.answered}/{gc.total}</span>
                      </div>
                      <div className={`grid gap-1.5 ${g.leaves.length > 12 ? 'grid-cols-4 sm:grid-cols-7 lg:grid-cols-9' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'}`}>
                        {g.leaves.map((l) => {
                          const lc = countStatuses(l.questions, records);
                          const many = g.leaves.length > 12;
                          const ch = l.label.match(/^Chapter (\d+)/);
                          const isSel = selected === l.id;
                          return (
                            <button
                              key={l.id}
                              type="button"
                              aria-pressed={isSel}
                              onClick={() => setSelected(isSel ? null : l.id)}
                              title={`${l.label}: ${lc.answered}/${lc.total} answered`}
                              aria-label={ariaFor(l.label, lc)}
                              className={`flex min-h-[48px] flex-col justify-between rounded-lg border p-2 text-left transition hover:brightness-110 ${heatClass(lc)} ${isSel ? 'ring-2 ring-brand ring-offset-1 ring-offset-surface' : ''}`}
                            >
                              <span className={`font-medium leading-tight ${many ? 'text-xs' : 'line-clamp-2 text-xs sm:text-sm'}`}>
                                {many && ch ? `Ch ${ch[1]}` : t.topicOnly ? g.label : l.label}
                              </span>
                              <span className="text-[11px] tabular-nums opacity-80">{lc.answered}/{lc.total}</span>
                            </button>
                          );
                        })}
                      </div>
                      {sel && (
                        <div className="rounded-xl border border-line bg-raised/30">
                          <div className="flex items-center gap-2 border-b border-line py-1 pl-4 pr-2">
                            <span className="flex-1 text-sm font-semibold">{sel.label}</span>
                            <PlayBtn label={sel.label} onClick={() => startFor(t, g, sel)} />
                          </div>
                          <QuestionList questions={sel.questions} records={records} onSelectQuestion={onSelectQuestion} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function renderOption(variant: Exclude<CoverageVariant, 'current'>, props: OptionProps) {
  if (variant === 'A') return <OptionA {...props} />;
  if (variant === 'B') return <OptionB {...props} />;
  if (variant === 'C') return <OptionC {...props} />;
  return <OptionD {...props} />;
}
