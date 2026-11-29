import React from 'react';
import { AlarmClock, ArrowRight, Flame, KeyRound, Target, Trophy } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { getEffectiveStatus, isDueForReview } from '../utils/queue';
import { hasAttempted } from '../utils/gating';
import { InlineMarkdown } from './Markdown';
<<<<<<< HEAD
import { EmptyState, SectionHeader, STATUS_META, TRACK_EMOJI } from './ui';
=======
import { CoverageTree, CoverageDrillFilter } from './CoverageTree';
import { EmptyState, SectionHeader, STATUS_META, TRACK_EMOJI, trackDisplayName } from './ui';
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f

interface Props {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  streakDays: number;
<<<<<<< HEAD
  onStartDrill: (filter?: { track?: string; topic?: string; concept?: string; todaysTen?: boolean }) => void;
=======
  onStartDrill: (filter?: CoverageDrillFilter) => void;
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
  onSelectQuestion: (key: string) => void;
}

export const Dashboard: React.FC<Props> = ({ questions, records, streakDays, onStartDrill, onSelectQuestion }) => {
  const statuses = questions.map((q) => ({ question: q, status: getEffectiveStatus(q, records[q.key]) }));
  const total = questions.length;
  const right = statuses.filter((s) => s.status === 'right').length;
  const pct = total ? Math.round((right / total) * 100) : 0;
  const unlocked = questions.filter((q) => hasAttempted(records[q.key])).length;
  const due = Object.values(records).filter((r) => isDueForReview(r)).length;
  const tracks = Array.from(new Set(questions.map((q) => q.track)));
  const weakSpots = statuses.filter((s) => s.status === 'wrong' || s.status === 'partial');

<<<<<<< HEAD
  const topicStats = new Map<string, { track: string; topic: string; total: number; open: number }>();
  for (const { question, status } of statuses) {
    const id = `${question.track}|${question.topic}`;
    const e = topicStats.get(id) ?? { track: question.track, topic: question.topic, total: 0, open: 0 };
    e.total++;
    if (status === 'unanswered') e.open++;
    topicStats.set(id, e);
  }
  const topics = Array.from(topicStats.values()).sort((a, b) => b.open / b.total - a.open / a.total);

=======
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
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
          <div className="max-w-xl space-y-3">
            <div className="eyebrow">Today</div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Ten focused questions. Answers unlock after you try.
            </h1>
            <p className="text-sm text-muted">
              Wrong and shaky questions come first, then anything due, then new ones. Rate yourself honestly:
              that's what schedules the next review.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" className="btn-primary" onClick={() => onStartDrill({ todaysTen: true })}>
                Start today's 10 <ArrowRight className="h-4 w-4" />
              </button>
              <button type="button" className="btn-outline" onClick={() => onStartDrill()}>
                Full priority queue
              </button>
            </div>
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
              <div className="truncate text-xs text-muted">{s.label}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Tracks */}
      <section className="space-y-3">
        <SectionHeader eyebrow="Progress" title="By track" />
        <div className="grid gap-3 md:grid-cols-2">
          {tracks.map((track) => {
            const items = statuses.filter((s) => s.question.track === track);
            const n = items.length || 1;
            const c = {
              right: items.filter((i) => i.status === 'right').length,
              partial: items.filter((i) => i.status === 'partial').length,
              wrong: items.filter((i) => i.status === 'wrong').length,
              unanswered: items.filter((i) => i.status === 'unanswered').length,
            };
            return (
              <button
                key={track}
                type="button"
                onClick={() => onStartDrill({ track })}
                className="card group space-y-3 p-4 text-left transition hover:border-brand/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold">
<<<<<<< HEAD
                    <span aria-hidden>{TRACK_EMOJI[track] ?? '•'}</span> {track}
=======
                    <span aria-hidden>{TRACK_EMOJI[track] ?? '•'}</span> {trackDisplayName(track)}
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
                    <span className="text-xs font-normal text-muted">{items.length} questions</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                </div>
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
              </button>
            );
          })}
        </div>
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
<<<<<<< HEAD
                        {question.track} · {question.topic} · <span className="font-mono">{question.id}</span>
=======
                        {trackDisplayName(question.track)} · {question.topic} · <span className="font-mono">{question.id}</span>
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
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

<<<<<<< HEAD
      {/* Topic heatmap */}
      <section className="space-y-3">
        <SectionHeader eyebrow="Coverage" title="Topics by share still unanswered" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => {
            const p = Math.round((t.open / t.total) * 100);
            const bar = p >= 80 ? 'bg-bad' : p >= 40 ? 'bg-warn' : 'bg-good';
            return (
              <button
                key={`${t.track}|${t.topic}`}
                type="button"
                onClick={() => onStartDrill({ track: t.track, topic: t.topic })}
                className="card flex flex-col gap-2 p-4 text-left transition hover:border-brand/50"
              >
                <span className="eyebrow">{t.track}</span>
                <span className="text-sm font-medium leading-snug">{t.topic}</span>
                <div className="mt-auto space-y-1.5 pt-1">
                  <div className="h-1.5 overflow-hidden rounded-full bg-raised">
                    <div className={`h-full rounded-full ${bar}`} style={{ width: `${p}%` }} />
                  </div>
                  <div className="text-xs text-muted">
                    <span className="font-semibold tabular-nums text-ink">{t.open}</span>/{t.total} not answered ({p}%)
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
=======
      <CoverageTree questions={questions} records={records} onSelectQuestion={onSelectQuestion} onStartDrill={onStartDrill} />
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
    </div>
  );
};
