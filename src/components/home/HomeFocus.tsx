import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { StepRow } from '../Steps';
import { TRACK_EMOJI } from '../ui';
import { buildHomeModel, HomeProps } from './model';
import { PrimaryAction, StackBar, TodaysTenButton, TopicTree, TrackRoad, WeakList } from './parts';

/** Focus home: one calm column, one next topic, and a small path road for the current track. */
export const HomeFocus: React.FC<HomeProps> = (p) => {
  const m = buildHomeModel(p);
  const hs = m.heroSteps;
  const hereTrack = m.tracks.find((t) => t.track === m.here);
  const facts = [
    { label: 'right', value: `${m.right} of ${m.total}` },
    { label: 'due', value: String(m.due) },
    { label: 'day streak', value: String(p.streakDays) },
    { label: 'to fix', value: String(m.weakSpots.length) },
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <section className="space-y-6 pt-4 sm:pt-10">
        <div className="eyebrow">{m.started ? `Next up · ${m.hereName}` : 'Start here'}</div>
        <h1 className="font-display text-[32px] font-medium leading-[1.1] tracking-tight sm:text-5xl">{m.headline}</h1>
        {hs && (
          <p className="text-base text-muted sm:text-lg">
            Topic: <span className="highlight">{hs.leaf.group} · {hs.leaf.leaf.replace(/ — .*$/, '')}</span>
          </p>
        )}
        {hs && (
          <StepRow
            steps={hs}
            answerHint={`Today's 10 · ${m.hereName}`}
            onStep={(id) => (id === 'answer' ? p.onStartDrill({ todaysTen: true }) : p.onStep(hs, id))}
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <PrimaryAction m={m} p={p} />
          <TodaysTenButton m={m} p={p} />
          <button type="button" className="btn-ghost" onClick={() => p.onStartDrill()}>
            Full priority queue
          </button>
        </div>
        {hereTrack && <TrackRoad t={hereTrack} p={p} />}
      </section>

      <section aria-label="Stats">
        <dl className="grid grid-cols-2 gap-y-4 border-y border-line py-5 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="px-1 sm:border-l sm:border-line sm:px-5 sm:first:border-l-0 sm:first:pl-1">
              <dd className="font-display text-2xl font-medium tabular-nums">{f.value}</dd>
              <dt className="text-xs text-muted">{f.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3" aria-labelledby="tracks-h">
        <h2 id="tracks-h" className="eyebrow">
          Your tracks
        </h2>
        <ul className="divide-y divide-line border-y border-line">
          {m.tracks.map((t) => (
            <li key={t.track}>
              <button
                type="button"
                onClick={() => p.onContinue(t.track)}
                aria-label={`Continue ${t.name}`}
                className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-4 text-left"
              >
                <span className="row-span-2 text-2xl" aria-hidden>
                  {TRACK_EMOJI[t.track] ?? '•'}
                </span>
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display font-medium">{t.name}</span>
                  {t.lead && <span className="chip text-brand-ink">{t.isHere ? 'You are here' : 'Default start'}</span>}
                </span>
                <ArrowRight className="row-span-2 h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-chai" aria-hidden />
                <span className="min-w-0 space-y-1.5">
                  <StackBar counts={t.counts} total={t.total} label={t.name} className="h-1.5" />
                  <span className="block truncate text-xs text-muted">
                    {t.counts.right} of {t.total} right{t.steps ? ` · next: ${t.steps.leaf.leaf.replace(/ — .*$/, '')}` : ''}
                    {t.toFix > 0 && <span className="text-warn-ink"> · {t.toFix} to fix</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <details className="group card" open={m.weakSpots.length > 0 && m.weakSpots.length <= 3}>
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
          <span className="font-display font-medium">
            Fix these first <span className="text-muted">({m.weakSpots.length})</span>
          </span>
          <ChevronDown className="h-4 w-4 text-subtle transition group-open:rotate-180" aria-hidden />
        </summary>
        <div className="px-4 pb-4">
          <WeakList m={m} p={p} />
        </div>
      </details>

      <details className="group card" open={Boolean(p.coverageFocus?.nonce)}>
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
          <span className="font-display font-medium">Browse every topic</span>
          <ChevronDown className="h-4 w-4 text-subtle transition group-open:rotate-180" aria-hidden />
        </summary>
        <div className="px-4 pb-4">
          <TopicTree p={p} />
        </div>
      </details>
    </div>
  );
};
