import React, { useEffect, useRef } from 'react';
import { Check, Flame, Gamepad2, RotateCcw } from 'lucide-react';
import { leafSteps, LeafSteps } from '../../utils/steps';
import { leafLabel, PathLeaf } from '../../utils/path';
import { TRACK_EMOJI } from '../ui';
import { buildHomeModel, HomeProps, TrackModel } from './model';
import { PrimaryAction, TodaysTenButton, TopicTree, WeakList } from './parts';

type Node = { leaf: PathLeaf; steps: LeafSteps; state: 'done' | 'redo' | 'now' | 'todo' };

const NODE: Record<Node['state'], string> = {
  done: 'border-good text-good',
  redo: 'border-bad text-bad',
  now: 'border-brand bg-brand text-canvas',
  todo: 'border-line text-muted',
};

/** One track as a road of topic nodes (one per topic, in path order). Tap a node to open that topic. */
const Road: React.FC<{ t: TrackModel; p: HomeProps }> = ({ t, p }) => {
  const leaves = p.path.byTrack.get(t.track) ?? [];
  const frontierId = t.steps?.leaf.id;
  const nodes: Node[] = leaves.map((leaf) => {
    const steps = leafSteps(leaf, p.records, p.pathState, p.arcade);
    const state: Node['state'] = leaf.id === frontierId ? 'now' : steps.answer === 'redo' ? 'redo' : steps.answer === 'done' ? 'done' : 'todo';
    return { leaf, steps, state };
  });
  const cleared = nodes.filter((n) => n.state === 'done').length;
  const rail = useRef<HTMLOListElement>(null);
  const nowRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const r = rail.current;
    const n = nowRef.current;
    if (r && n) r.scrollLeft = Math.max(0, n.offsetLeft - r.clientWidth / 2 + n.clientWidth / 2);
  }, [frontierId]);

  return (
    <section className={`card space-y-3 p-4 ${t.lead ? '!border-brand/50' : ''}`} aria-label={`${t.name} road`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => p.onContinue(t.track)} className="flex items-center gap-2 font-display font-semibold" aria-label={`Continue ${t.name}`}>
          <span aria-hidden className="text-xl">
            {TRACK_EMOJI[t.track] ?? '•'}
          </span>
          {t.name}
          {t.isHere && <span className="chip font-normal text-brand-ink">You are here</span>}
        </button>
        <span className="text-xs text-muted tabular-nums">
          {cleared} of {nodes.length} topics cleared · {t.counts.right}/{t.total} right
        </span>
      </div>
      <ol ref={rail} className="-mx-1 flex snap-x items-start gap-0 overflow-x-auto px-1 pb-2 pt-5 [scrollbar-width:thin]">
        {nodes.map((n, i) => {
          const firstOfGroup = i === 0 || nodes[i - 1].leaf.group !== n.leaf.group;
          const label = `${n.leaf.group}: ${n.leaf.leaf}, ${n.state === 'now' ? 'you are here' : n.state === 'done' ? 'cleared' : n.state === 'redo' ? 'needs a redo' : 'not started'}`;
          return (
            <li key={n.leaf.id} ref={n.state === 'now' ? nowRef : undefined} className="relative flex shrink-0 snap-center items-center">
              {firstOfGroup && (
                <span className="absolute -top-5 left-0 whitespace-nowrap text-[10px] font-medium uppercase tracking-wide text-subtle">{n.leaf.group}</span>
              )}
              {i > 0 && <span className={`h-0.5 w-3 sm:w-4 ${nodes[i - 1].state === 'done' ? 'bg-good/60' : 'bg-line'}`} aria-hidden />}
              <button
                type="button"
                aria-label={label}
                title={`${n.leaf.group} · ${n.leaf.leaf}`}
                aria-current={n.state === 'now' ? 'step' : undefined}
                onClick={() => p.onStep(n.steps, n.steps.card ? 'read' : 'answer')}
                className={`grid h-9 w-9 place-items-center rounded-full border-2 text-xs font-bold transition hover:scale-110 sm:h-8 sm:w-8 ${NODE[n.state]} ${n.state === 'now' ? 'ring-4 ring-brand/20' : ''}`}
              >
                {n.state === 'done' ? <Check className="h-4 w-4" /> : n.state === 'redo' ? <RotateCcw className="h-3.5 w-3.5" /> : i + 1}
              </button>
            </li>
          );
        })}
      </ol>
      {t.steps && (
        <p className="truncate text-xs text-muted">
          Next: <span className="font-semibold text-ink">{leafLabel(t.steps.leaf)}</span>
        </p>
      )}
    </section>
  );
};

/** Option C · Journey Map: tracks are roads, topics are stops, Arcade XP and streak are the score. */
export const HomeJourney: React.FC<HomeProps> = (p) => {
  const m = buildHomeModel(p);
  const hs = m.heroSteps;
  const stops: { id: 'read' | 'practice' | 'answer'; label: string }[] = hs?.card
    ? [
        { id: 'read', label: 'Read' },
        { id: 'practice', label: hs.practiceKind === 'arcade' ? 'Arcade' : 'Walk' },
        { id: 'answer', label: 'Answer' },
      ]
    : [{ id: 'answer', label: 'Answer' }];
  return (
    <div className="space-y-8">
      <section className="card relative overflow-hidden p-5 sm:p-8" aria-labelledby="quest-h">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="chip min-h-[28px] text-muted">
            <Flame className="h-3.5 w-3.5 text-bad" aria-hidden /> <b className="tabular-nums text-ink">{p.streakDays}</b> day streak
          </span>
          <span className="chip min-h-[28px] text-muted">
            <Gamepad2 className="h-3.5 w-3.5 text-brand-ink" aria-hidden /> <b className="tabular-nums text-ink">{p.arcade.xp}</b> Arcade XP
          </span>
          <span className="chip min-h-[28px] text-muted">
            <b className="tabular-nums text-ink">{m.pct}%</b> mastery · {m.right} of {m.total} right
          </span>
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-3">
            <div className="eyebrow">{m.started ? `Your next stop · ${m.hereName}` : 'Start your journey'}</div>
            <h1 id="quest-h" className="font-display text-2xl font-medium leading-tight sm:text-4xl">
              {hs ? <span className="highlight normal-case">{hs.leaf.leaf.replace(/ — .*$/, '')}</span> : m.hereName}
            </h1>
            <p className="text-sm text-muted sm:text-base">
              {hs?.wrong.length ? m.headline : hs ? `${hs.leaf.group} · ${hs.total} question${hs.total === 1 ? '' : 's'} · read, practice, then answer.` : m.headline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <PrimaryAction m={m} p={p} />
              <TodaysTenButton m={m} p={p} />
            </div>
          </div>
          {hs && (
            <ol className="flex items-center" aria-label="Read, practice, answer">
              {stops.map((s, i) => {
                const st = hs[s.id];
                return (
                  <li key={s.id} className="flex items-center" aria-current={st === 'now' ? 'step' : undefined}>
                    {i > 0 && <span className={`h-0.5 w-6 sm:w-10 ${hs[stops[i - 1].id] === 'done' ? 'bg-good/60' : 'bg-line'}`} aria-hidden />}
                    <button
                      type="button"
                      onClick={() => (s.id === 'answer' ? p.onStartDrill({ todaysTen: true }) : p.onStep(hs, s.id))}
                      className="group flex min-h-[44px] flex-col items-center gap-1.5 px-1"
                    >
                      <span
                        className={`grid h-12 w-12 place-items-center rounded-full border-2 text-sm font-bold transition group-hover:scale-105 ${
                          st === 'done' ? 'border-good text-good' : st === 'redo' ? 'border-bad text-bad' : st === 'now' ? 'border-brand bg-brand text-canvas ring-4 ring-brand/20' : 'border-line text-muted'
                        }`}
                      >
                        {st === 'done' ? <Check className="h-5 w-5" /> : i + 1}
                      </span>
                      <span className="text-xs font-medium">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xl font-medium sm:text-2xl">The roads</h2>
          <p className="hidden text-xs text-subtle sm:block">Every stop is a topic. Tap one to read it (or drill it, if it has no card).</p>
        </div>
        {m.tracks.map((t) => (
          <Road key={t.track} t={t} p={p} />
        ))}
        <p className="text-xs text-subtle">Stops show topic progress only. Reading, practice and Arcade never unlock an answer.</p>
      </div>

      {p.onGoTab && (
        <section className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display font-semibold">Arcade</h3>
            <p className="text-sm text-muted">
              {m.arcadeRounds} round{m.arcadeRounds === 1 ? '' : 's'} played · {p.arcade.sittingsDone} sitting{p.arcade.sittingsDone === 1 ? '' : 's'} · {p.arcade.xp} XP
            </p>
          </div>
          <button type="button" className="btn-outline" onClick={() => p.onGoTab!('arcade')}>
            <Gamepad2 className="h-4 w-4" aria-hidden /> Open Arcade
          </button>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-display text-xl font-medium sm:text-2xl">Weak spots ({m.weakSpots.length})</h2>
        <WeakList m={m} p={p} limit={5} />
      </section>
      <TopicTree p={p} />
    </div>
  );
};
