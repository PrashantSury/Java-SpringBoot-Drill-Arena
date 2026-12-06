import React from 'react';
import { AlarmClock, ArrowRight, Flame, Gamepad2, KeyRound, Network, Search, Target } from 'lucide-react';
import { StepLine, StepRow } from '../Steps';
import { SectionHeader, STATUS_META, TRACK_EMOJI } from '../ui';
import { buildHomeModel, HomeProps } from './model';
import { PrimaryAction, Ring, StackBar, TodaysTenButton, TopicTree, WeakList } from './parts';

/** Option B · Command Center: a working area on the left, a sticky stats rail on the right. */
export const HomeCommand: React.FC<HomeProps> = (p) => {
  const m = buildHomeModel(p);
  const hs = m.heroSteps;
  const stats = [
    { icon: KeyRound, label: 'Answers unlocked', value: `${m.unlocked}/${m.total}` },
    { icon: AlarmClock, label: 'Due for review', value: String(m.due) },
    { icon: Flame, label: 'Day streak', value: String(p.streakDays) },
    { icon: Target, label: 'Weak spots', value: String(m.weakSpots.length) },
  ];
  const go = p.onGoTab;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
      <div className="min-w-0 space-y-8 lg:order-1">
        <section className="card space-y-4 p-5 sm:p-6" aria-labelledby="upnext-h">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="eyebrow">{m.started ? `Up next · ${m.hereName}` : 'Start here'}</div>
            {hs && (
              <span className="chip text-muted">
                {hs.leaf.group} · {hs.total} question{hs.total === 1 ? '' : 's'}
              </span>
            )}
          </div>
          <h1 id="upnext-h" className="font-display text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
            {m.headline}
          </h1>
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
        </section>

        <section className="space-y-3">
          <SectionHeader eyebrow="Fix these first" title={`Weak spots (${m.weakSpots.length})`} />
          <WeakList m={m} p={p} limit={6} />
          {m.weakSpots.length > 6 && <p className="text-xs text-subtle">Showing 6 of {m.weakSpots.length}. The rest are in the full priority queue.</p>}
        </section>

        <section className="space-y-3">
          <SectionHeader eyebrow="Progress" title="By track" />
          <div className="grid gap-3 md:grid-cols-2">
            {m.tracks.map((t) => (
              <div key={t.track} className={`card space-y-3 p-4 ${t.lead ? '!border-brand/50' : ''}`}>
                <button
                  type="button"
                  onClick={() => p.onContinue(t.track)}
                  aria-label={`Continue ${t.name}`}
                  className="group flex w-full items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2 font-display font-semibold">
                    <span aria-hidden>{TRACK_EMOJI[t.track] ?? '•'}</span> {t.name}
                  </span>
                  <span className="flex items-center gap-2 text-xs text-muted">
                    <span className="tabular-nums">
                      {t.counts.right}/{t.total}
                    </span>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:text-chai" aria-hidden />
                  </span>
                </button>
                <StackBar counts={t.counts} total={t.total} label={t.name} />
                {t.steps && (
                  <div className="space-y-1 text-xs text-muted">
                    <div className="truncate">
                      Next: <span className="font-semibold text-ink">{t.steps.leaf.leaf}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <StepLine steps={t.steps} />
                      {t.toFix > 0 && <span className="text-warn-ink">{t.toFix} to fix</span>}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <TopicTree p={p} />
      </div>

      <aside className="order-first space-y-4 lg:sticky lg:top-20 lg:order-2 lg:self-start" aria-label="Your numbers">
        <div className="card flex items-center gap-4 p-4">
          <Ring pct={m.pct} size={96} stroke={10} />
          <div className="space-y-0.5 text-sm">
            <div className="font-display text-lg font-semibold tabular-nums">
              {m.right} <span className="text-sm font-normal text-muted">of {m.total}</span>
            </div>
            <div className="text-xs text-muted">answers marked right</div>
            <div className="flex flex-wrap gap-x-3 pt-1 text-xs text-muted">
              {(['partial', 'wrong'] as const).map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${STATUS_META[k].dot}`} aria-hidden />
                  {m.weakSpots.filter((w) => w.status === k).length} {STATUS_META[k].label.toLowerCase()}
                </span>
              ))}
            </div>
          </div>
        </div>
        <dl className="card grid grid-cols-2 divide-x divide-y divide-line overflow-hidden lg:grid-cols-1 lg:divide-x-0">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-3 p-3">
              <s.icon className="h-4 w-4 shrink-0 text-subtle" aria-hidden />
              <dt className="min-w-0 flex-1 text-xs text-muted">{s.label}</dt>
              <dd className="font-display font-semibold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
        {go && (
          <nav className="card hidden divide-y divide-line overflow-hidden lg:block" aria-label="Shortcuts">
            {[
              { id: 'arcade' as const, label: 'Arcade', sub: `${p.arcade.xp} XP`, Icon: Gamepad2 },
              { id: 'topics' as const, label: 'Concept map', sub: 'by idea', Icon: Network },
              { id: 'search' as const, label: 'Browse questions', sub: String(m.total), Icon: Search },
            ].map(({ id, label, sub, Icon }) => (
              <button key={id} type="button" onClick={() => go(id)} className="flex min-h-[48px] w-full items-center gap-3 px-3 text-left text-sm transition hover:bg-raised/60">
                <Icon className="h-4 w-4 text-subtle" aria-hidden />
                <span className="flex-1 font-medium">{label}</span>
                <span className="text-xs tabular-nums text-muted">{sub}</span>
              </button>
            ))}
          </nav>
        )}
      </aside>
    </div>
  );
};
