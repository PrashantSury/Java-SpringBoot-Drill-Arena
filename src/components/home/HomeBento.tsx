import React from 'react';
import { AlarmClock, ArrowUpRight, Flame, Gamepad2, Network, Search, Target } from 'lucide-react';
import { StepRow } from '../Steps';
import { TRACK_EMOJI } from '../ui';
import { buildHomeModel, HomeProps } from './model';
import { PrimaryAction, Ring, StackBar, TodaysTenButton, TopicTree, WeakList } from './parts';

const TILE = 'card p-4 sm:p-5';
const TILE_BTN = `${TILE} group flex w-full flex-col text-left transition hover:bg-raised/40 focus-visible:ring-offset-0`;

/** Option D · Bento: every number and every door is a tile in one asymmetric grid. */
export const HomeBento: React.FC<HomeProps> = (p) => {
  const m = buildHomeModel(p);
  const hs = m.heroSteps;
  const go = p.onGoTab;
  const top = m.weakSpots.slice(0, 2);
  return (
    <div className="space-y-8">
      <div className="grid auto-rows-[minmax(112px,auto)] grid-cols-2 gap-3 lg:grid-cols-4">
        <section className={`${TILE} col-span-2 flex flex-col justify-between gap-4 lg:row-span-2 lg:p-6`} aria-labelledby="bento-h">
          <div className="space-y-3">
            <div className="eyebrow">{m.started ? `Up next · ${m.hereName}` : 'Start here'}</div>
            <h1 id="bento-h" className="font-display text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
              {m.headline}
            </h1>
          </div>
          <div className="space-y-4">
            {hs && (
              <StepRow
                steps={hs}
                answerHint={`Today's 10 · ${m.hereName}`}
                onStep={(id) => (id === 'answer' ? p.onStartDrill({ todaysTen: true }) : p.onStep(hs, id))}
              />
            )}
            <div className="flex flex-wrap gap-2">
              <PrimaryAction m={m} p={p} />
              <TodaysTenButton m={m} p={p} />
            </div>
          </div>
        </section>

        <div className={`${TILE} col-span-1 flex flex-col items-center justify-center gap-1 text-center`}>
          <Ring pct={m.pct} size={104} stroke={10} />
          <div className="text-xs text-muted">
            {m.right} of {m.total} right
          </div>
        </div>

        <div className={`${TILE} flex flex-col justify-between`}>
          <Flame className="h-5 w-5 text-bad" aria-hidden />
          <div>
            <div className="font-display text-4xl font-medium tabular-nums leading-none">{p.streakDays}</div>
            <div className="mt-1 text-xs text-muted">day streak</div>
          </div>
        </div>

        <button type="button" onClick={() => p.onStartDrill()} className={`${TILE_BTN} justify-between`}>
          <AlarmClock className="h-5 w-5 text-warn-ink" aria-hidden />
          <div>
            <div className="font-display text-4xl font-medium tabular-nums leading-none">{m.due}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted">
              due for review <ArrowUpRight className="h-3 w-3 transition group-hover:text-chai" aria-hidden />
            </div>
          </div>
        </button>

        <div className={`${TILE} flex flex-col justify-between gap-2`}>
          <div className="flex items-center gap-2 text-xs text-muted">
            <Target className="h-4 w-4" aria-hidden /> Weak spots
            <span className="ml-auto font-display text-lg font-semibold tabular-nums text-ink">{m.weakSpots.length}</span>
          </div>
          <ul className="space-y-1 text-xs">
            {top.length === 0 && <li className="text-muted">Nothing to fix. Nice.</li>}
            {top.map(({ question }) => (
              <li key={question.key}>
                <button type="button" onClick={() => p.onSelectQuestion(question.key)} className="w-full truncate text-left text-muted underline-offset-2 hover:text-ink hover:underline">
                  <span className="font-mono">{question.id}</span> {question.topic}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {m.tracks.map((t) => (
          <button
            key={t.track}
            type="button"
            onClick={() => p.onContinue(t.track)}
            aria-label={`Continue ${t.name}`}
            className={`${TILE_BTN} justify-between gap-3 ${t.lead ? 'col-span-2 !border-brand/50' : 'col-span-1'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-3xl" aria-hidden>
                {TRACK_EMOJI[t.track] ?? '•'}
              </span>
              <ArrowUpRight className="h-4 w-4 text-subtle transition group-hover:text-chai" aria-hidden />
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display font-semibold">{t.name}</span>
                <span className="text-xs tabular-nums text-muted">
                  {t.counts.right}/{t.total}
                </span>
              </div>
              <StackBar counts={t.counts} total={t.total} label={t.name} className="h-1.5" />
              {t.steps && <div className="truncate text-xs text-muted">{t.lead && 'Next: '}{t.steps.leaf.leaf.replace(/ — .*$/, '')}</div>}
            </div>
          </button>
        ))}

        {go && (
          <>
            <button type="button" onClick={() => go('arcade')} className={`${TILE_BTN} justify-between gap-3`}>
              <div className="flex items-center justify-between">
                <Gamepad2 className="h-5 w-5 text-brand-ink" aria-hidden />
                <ArrowUpRight className="h-4 w-4 text-subtle transition group-hover:text-chai" aria-hidden />
              </div>
              <div>
                <div className="font-display text-lg font-semibold">Arcade</div>
                <div className="text-xs text-muted">
                  {p.arcade.xp} XP · {m.arcadeRounds} round{m.arcadeRounds === 1 ? '' : 's'} played
                </div>
              </div>
            </button>
            <button type="button" onClick={() => go('topics')} className={`${TILE_BTN} justify-between gap-3`}>
              <Network className="h-5 w-5 text-subtle" aria-hidden />
              <div className="font-display font-semibold">Concept map</div>
            </button>
            <button type="button" onClick={() => go('search')} className={`${TILE_BTN} justify-between gap-3`}>
              <Search className="h-5 w-5 text-subtle" aria-hidden />
              <div>
                <div className="font-display font-semibold">Browse</div>
                <div className="text-xs text-muted">{m.total} questions</div>
              </div>
            </button>
          </>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium sm:text-2xl">Fix these first ({m.weakSpots.length})</h2>
        <WeakList m={m} p={p} limit={5} />
      </section>
      <TopicTree p={p} />
    </div>
  );
};
