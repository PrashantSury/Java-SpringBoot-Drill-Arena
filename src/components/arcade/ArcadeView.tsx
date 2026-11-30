import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  List,
  Lock,
  PenLine,
  Pin,
  Play,
  RotateCcw,
  Unlock,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { FrameBody } from '../Picture';
import { PATTERNS, plannedOf, problemById, problemsOf } from '../../arcade/catalog';
import {
  ArcadeSave,
  BuiltRound,
  RoundRef,
  Sitting,
  buildRound,
  buildSitting,
  emptyProgress,
  gradeOf,
  problemGrade,
  recordRound,
  resetProgress,
  roundKey,
  xpFor,
} from '../../arcade/state';
import { GRADE_LABEL, LEVELS, MODES, MODE_LABEL, Grade, Mode, PatternId, Problem } from '../../arcade/types';
import { checkJava, checkPseudo, CheckResult } from '../../arcade/checker';
import { playSfx, Sfx } from '../../arcade/sound';
import { arcadeStartHere, arcadeWarmUp } from '../../arcade/startHere';
import type { LeafSteps } from '../../utils/steps';
import { StepRow } from '../Steps';

/** Arcade opened as the Practice step of a topic. Arcade still writes only its own key. */
export interface ArcadeContext {
  /** "DSA · Arrays & Hashing · Contains Duplicate" */
  label: string;
  problemId: string;
  steps: LeafSteps;
  onBack: () => void;
  onAnswer: () => void;
}

type View =
  | { kind: 'home' }
  | { kind: 'library'; pattern: PatternId }
  | { kind: 'problem'; id: string }
  | { kind: 'round' }
  | { kind: 'done'; earned: number; items: RoundRef[]; pattern: PatternId | null }
  | { kind: 'write'; id: string };

interface Props {
  save: ArcadeSave;
  setSave: (fn: (s: ArcadeSave) => ArcadeSave) => void;
  onTitle: (t: string) => void;
  context?: ArcadeContext | null;
}

const LETTERS = 'ABCDEF';
const patternLabel = (id: PatternId | null) => PATTERNS.find((p) => p.id === id)?.label ?? 'Arcade';

const GRADE_CLS: Record<Grade | 'none', string> = {
  none: 'bg-raised text-muted',
  own: 'bg-good-soft text-good-ink',
  hint: 'bg-warn-soft text-warn-ink',
  slip: 'bg-bad-soft text-bad-ink',
};

export function GradeBadge({ g }: { g?: Grade }) {
  return <span className={`chip shrink-0 ${GRADE_CLS[g ?? 'none']}`}>{GRADE_LABEL[g ?? 'none']}</span>;
}

const Crumbs: React.FC<{ items: { label: string; onClick?: () => void }[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted">
    {items.map((it, i) => (
      <React.Fragment key={i}>
        {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-subtle" aria-hidden />}
        {it.onClick ? (
          <button type="button" onClick={it.onClick} className="min-h-[32px] rounded-md px-1 hover:text-ink">
            {it.label}
          </button>
        ) : (
          <span className="px-1 font-semibold text-ink" aria-current="page">
            {it.label}
          </span>
        )}
      </React.Fragment>
    ))}
  </nav>
);

export function ArcadeView({ save, setSave, onTitle, context }: Props) {
  const [view, setView] = useState<View>({ kind: 'home' });
  const ctxProblem = context ? problemById(context.problemId) : undefined;
  const [pattern, setPattern] = useState<PatternId>(ctxProblem?.pattern ?? save.sitting?.pattern ?? 'stack');
  // Opened from a topic: preselect that pattern (PATTERNS keeps its order).
  useEffect(() => {
    if (ctxProblem) {
      setPattern(ctxProblem.pattern);
      setView({ kind: 'home' });
    }
  }, [ctxProblem]);
  const sfx = (k: Sfx) => playSfx(k, save.sound);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view.kind, (view as { id?: string }).id]);

  useEffect(() => {
    if (view.kind === 'round' && save.sitting) {
      const ref = save.sitting.items[save.sitting.index];
      onTitle(ref ? MODE_LABEL[ref.mode] : 'Arcade');
    } else if (view.kind === 'write') onTitle('Write it');
    else onTitle('Arcade');
  }, [view, save.sitting, onTitle]);

  const startSitting = (p: PatternId) => {
    sfx('tap');
    setSave((s) => buildSitting(s, p).save);
    setView({ kind: 'round' });
  };
  /** Every round of one problem, in mode order: the Practice step for a topic, or Start here. */
  const startProblem = (id: string) => {
    const prob = problemById(id);
    if (!prob) return;
    sfx('tap');
    setSave((s) => ({
      ...s,
      sitting: { pattern: prob.pattern, items: MODES.map((mode) => ({ problemId: id, mode })), index: 0, progress: emptyProgress(), earned: 0 },
    }));
    setView({ kind: 'round' });
  };
  const startSingle = (ref: RoundRef) => {
    sfx('tap');
    const prob = problemById(ref.problemId);
    setSave((s) => ({ ...s, sitting: { pattern: prob?.pattern ?? null, items: [ref], index: 0, progress: emptyProgress(), earned: 0 } }));
    setView({ kind: 'round' });
  };

  if (view.kind === 'round' && save.sitting) {
    return (
      <RoundScreen
        save={save}
        setSave={setSave}
        sitting={save.sitting}
        sfx={sfx}
        onHome={() => setView({ kind: 'home' })}
        onPattern={(p) => {
          setPattern(p);
          setView({ kind: 'home' });
        }}
        onProblem={(id) => setView({ kind: 'problem', id })}
        onWrite={(id) => setView({ kind: 'write', id })}
        onDone={(earned, items, pat) => setView({ kind: 'done', earned, items, pattern: pat })}
      />
    );
  }
  if (view.kind === 'done') {
    return (
      <div className="space-y-5">
      {context && <NextAnswer context={context} />}
      <DoneScreen
        save={save}
        earned={view.earned}
        items={view.items}
        pattern={view.pattern}
        onAgain={() => view.pattern && startSitting(view.pattern)}
        onHome={() => setView({ kind: 'home' })}
        onLibrary={() => setView({ kind: 'library', pattern: view.pattern ?? pattern })}
      />
      </div>
    );
  }
  if (view.kind === 'library') {
    return (
      <LibraryScreen
        save={save}
        pattern={view.pattern}
        onHome={() => setView({ kind: 'home' })}
        onOpen={(id) => setView({ kind: 'problem', id })}
      />
    );
  }
  if (view.kind === 'problem') {
    const p = problemById(view.id);
    if (p) {
      return (
        <ProblemScreen
          save={save}
          setSave={setSave}
          problem={p}
          onHome={() => setView({ kind: 'home' })}
          onLibrary={() => setView({ kind: 'library', pattern: p.pattern })}
          onPlay={startSingle}
          onWrite={() => setView({ kind: 'write', id: p.id })}
        />
      );
    }
  }
  if (view.kind === 'write') {
    const p = problemById(view.id);
    if (p) {
      return (
        <WriteScreen
          save={save}
          setSave={setSave}
          problem={p}
          sfx={sfx}
          onHome={() => setView({ kind: 'home' })}
          onLibrary={() => setView({ kind: 'library', pattern: p.pattern })}
          onProblem={() => setView({ kind: 'problem', id: p.id })}
        />
      );
    }
  }

  return (
    <HomeScreen
      save={save}
      setSave={setSave}
      pattern={pattern}
      setPattern={setPattern}
      onPlay={() => startSitting(pattern)}
      onResume={() => {
        sfx('tap');
        setView({ kind: 'round' });
      }}
      onLibrary={() => setView({ kind: 'library', pattern })}
      context={context ?? null}
      onStartProblem={startProblem}
    />
  );
}

function NextAnswer({ context }: { context: ArcadeContext }) {
  const n = context.steps.total;
  return (
    <section className="card flex flex-col gap-3 border-good/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Next step">
      <div className="min-w-0">
        <p className="eyebrow text-good-ink">Next · Step 3 · Answer</p>
        <h2 className="mt-1 font-semibold">Next: answer the questions</h2>
        <p className="mt-0.5 text-sm text-muted">
          {context.steps.leaf.leaf} · {n} question{n === 1 ? '' : 's'} in the bank. This round does not unlock them, change Today's 10 or count as an attempt.
        </p>
      </div>
      <button type="button" className="btn-outline shrink-0" onClick={context.onAnswer}>
        Answer the questions <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}

// ---------------------------------------------------------------- Home

function HomeScreen({
  save,
  setSave,
  pattern,
  setPattern,
  onPlay,
  onResume,
  onLibrary,
  context,
  onStartProblem,
}: {
  save: ArcadeSave;
  setSave: Props['setSave'];
  pattern: PatternId;
  setPattern: (p: PatternId) => void;
  onPlay: () => void;
  onResume: () => void;
  onLibrary: () => void;
  context: ArcadeContext | null;
  onStartProblem: (id: string) => void;
}) {
  const featured = context ? problemById(context.problemId) : arcadeStartHere(save);
  const warm = arcadeWarmUp(save);
  const info = PATTERNS.find((p) => p.id === pattern)!;
  const playable = problemsOf(pattern);
  const planned = plannedOf(pattern);
  const total = playable.length + planned.length;
  const touched = playable.filter((p) => problemGrade(save, p.id)).length;
  const sit = save.sitting;
  const sitRef = sit?.items[sit.index];
  const sitProb = sitRef ? problemById(sitRef.problemId) : undefined;
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <p className="eyebrow">Arcade</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">DSA Pattern Arcade</h1>
        <p className="text-sm font-medium text-brand-ink">Predict. Trace. Understand.</p>
        <p className="text-sm text-muted">Five short traces. Predict the next move before the picture changes. No countdown and no streak.</p>
      </header>

      {context && (
        <section className="card space-y-3 border-brand/50 p-4 sm:p-5" aria-label="Practice step">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="eyebrow text-brand-ink">Step 2 · Practice</p>
              <h2 className="mt-1 font-semibold">For your topic: {context.label}</h2>
            </div>
            <button type="button" className="btn-ghost min-h-[40px] px-2 text-sm" onClick={context.onBack}>
              <ArrowLeft className="h-4 w-4" /> Back to the idea
            </button>
          </div>
          <StepRow
            steps={{ ...context.steps, practice: context.steps.practice === 'done' ? 'done' : 'now', primary: 'practice' }}
            onStep={(id) => (id === 'read' ? context.onBack() : id === 'answer' ? context.onAnswer() : undefined)}
          />
        </section>
      )}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pattern">
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === pattern}
            onClick={() => setPattern(p.id)}
            className={`min-h-[44px] rounded-full border px-3.5 text-sm font-medium transition ${
              p.id === pattern ? 'border-brand/50 bg-brand-soft text-brand-ink' : 'border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {featured && (
        <section className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label={context ? 'Practice this problem' : 'Start here'}>
          <div className="min-w-0">
            <p className="eyebrow">
              {context ? '' : 'Start here · '}
              {patternLabel(featured.pattern)} · {featured.level}
            </p>
            <h2 className="mt-1 text-lg font-semibold">{featured.title}</h2>
            <p className="mt-0.5 text-sm text-muted">{featured.summary} Four short traces, one per round type. Predict the next move before the picture changes.</p>
            {warm && warm.id !== featured.id && (
              <button type="button" className="mt-1 min-h-[32px] text-xs font-medium text-brand-ink hover:underline" onClick={() => onStartProblem(warm.id)}>
                {context ? 'Optional extra' : 'or try the'}: {warm.title} warm-up ({patternLabel(warm.pattern)})
              </button>
            )}
          </div>
          <button type="button" className="btn-primary shrink-0" onClick={() => onStartProblem(featured.id)}>
            <Play className="h-4 w-4" /> Play {featured.title}
          </button>
        </section>
      )}

      {context && <NextAnswer context={context} />}

      <section className="card space-y-3 p-4 sm:p-5" aria-label={`${info.label} pattern`}>
        <p className="text-sm text-muted">{info.line}</p>
        <p className="text-sm text-muted">
          <strong className="font-semibold text-ink">
            {total} problem{total === 1 ? '' : 's'}
          </strong>
          {playable.length < total && <> · {playable.length} playable now, {planned.length} coming soon</>}
          {' · '}
          {touched} of {playable.length} tried · coverage counted by problem, not by rounds
        </p>
        <button type="button" className={`${featured ? 'btn-outline' : 'btn-primary'} w-full`} onClick={onPlay} disabled={playable.length === 0}>
          <Play className="h-4 w-4" /> Play 5 minutes
        </button>
        {playable.length === 0 && (
          <p className="text-xs text-subtle">Traces for {info.label} are not ready yet. Each problem is listed in All problems and becomes playable once its frames are traced and checked.</p>
        )}
        {sit && sitRef && sitProb && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/40 p-3">
            <div className="min-w-0">
              <p className="eyebrow">Unfinished sitting</p>
              <p className="truncate text-sm">
                Trace {sit.index + 1} of {sit.items.length} · {sitProb.title} · {MODE_LABEL[sitRef.mode]}
                {sitRef.practice ? ' · practice' : ''}
              </p>
            </div>
            <button type="button" className="btn-outline shrink-0" onClick={onResume}>
              Resume
            </button>
          </div>
        )}
        <button type="button" className="btn-outline w-full" onClick={onLibrary}>
          <List className="h-4 w-4" /> All problems
        </button>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          <strong className="font-semibold tabular-nums">{save.xp} XP</strong> <span className="text-muted">on this device</span>
        </p>
        {confirmReset ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Clear XP, grades, sittings and the resumable trace?</span>
            <button
              type="button"
              className="btn-outline min-h-[44px] border-bad/50 text-bad-ink"
              onClick={() => {
                setSave(resetProgress);
                setConfirmReset(false);
              }}
            >
              Reset
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="h-4 w-4" /> Reset progress
          </button>
        )}
      </div>

      <button
        type="button"
        className="btn-ghost -ml-2"
        aria-pressed={save.sound}
        onClick={() => {
          setSave((s) => ({ ...s, sound: !s.sound }));
          playSfx('tap', !save.sound);
        }}
      >
        {save.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />} Sound effects {save.sound ? 'on' : 'off'}
      </button>

      <p className="text-xs leading-relaxed text-subtle">
        Arcade starts with these 10 patterns. Graphs, 1-D DP, 2-D DP, Greedy, Intervals, and Bit Manipulation stay in Coverage and Concepts. Arcade progress is
        stored on this device under its own key; it never unlocks a bank answer or counts as a drill attempt. Reset keeps sound, saved examples and Write it drafts.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- Library

function LibraryScreen({ save, pattern, onHome, onOpen }: { save: ArcadeSave; pattern: PatternId; onHome: () => void; onOpen: (id: string) => void }) {
  const playable = problemsOf(pattern);
  const planned = plannedOf(pattern);
  const label = patternLabel(pattern);
  return (
    <div className="space-y-5">
      <Crumbs items={[{ label: 'Arcade', onClick: onHome }, { label, onClick: onHome }, { label: 'All problems' }]} />
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{label} library</h1>
        <p className="mt-1 text-sm text-muted">
          {playable.length + planned.length} problems. Empty bands are hidden. Grades: Not yet, On your own, With a hint, After a slip.
          {planned.length > 0 && ` ${planned.length} marked "Coming soon" are listed but not playable yet.`}
        </p>
      </header>
      {LEVELS.map((lv) => {
        const ps = playable.filter((p) => p.level === lv);
        const pl = planned.filter((p) => p.level === lv);
        if (ps.length + pl.length === 0) return null;
        return (
          <section key={lv} className="space-y-2.5">
            <h2 className="text-sm font-semibold">
              {lv} <span className="font-normal text-subtle">· {ps.length + pl.length}</span>
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {ps.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpen(p.id)}
                  className="card block min-h-[44px] p-4 text-left transition hover:border-brand/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{p.title}</span>
                    <GradeBadge g={problemGrade(save, p.id)} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{p.summary}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-subtle">
                    <span className="chip bg-raised text-muted">{p.level}</span>
                    <span>4 rounds · {MODES.map((m) => MODE_LABEL[m]).join(', ')}</span>
                    {p.custom && <span className="chip bg-raised text-muted">My example</span>}
                  </div>
                </button>
              ))}
              {pl.map((p) => (
                <div key={p.id} className="rounded-2xl border border-dashed border-line p-4 opacity-70" aria-disabled="true">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{p.title}</span>
                    <span className="chip shrink-0 bg-raised text-subtle">Coming soon</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{p.summary}</p>
                  <div className="mt-2 text-xs text-subtle">{p.level} · not playable until its trace is checked</div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Problem page (rounds, My example, Write it)

function ProblemScreen({
  save,
  setSave,
  problem: p,
  onHome,
  onLibrary,
  onPlay,
  onWrite,
}: {
  save: ArcadeSave;
  setSave: Props['setSave'];
  problem: Problem;
  onHome: () => void;
  onLibrary: () => void;
  onPlay: (r: RoundRef) => void;
  onWrite: () => void;
}) {
  const [text, setText] = useState(save.examples[p.id] ?? '');
  const [err, setErr] = useState<string | null>(null);
  const anyGrade = problemGrade(save, p.id);
  const tryExample = (mode: Mode) => {
    const parsed = p.parse(text);
    if (!parsed.ok) {
      setErr(parsed.error);
      return;
    }
    const r = buildRound({ problemId: p.id, mode, input: text });
    if ('error' in r) {
      setErr(r.error);
      return;
    }
    setErr(null);
    setSave((s) => ({ ...s, examples: { ...s.examples, [p.id]: text } }));
    onPlay({ problemId: p.id, mode, input: text, practice: true });
  };
  return (
    <div className="space-y-5">
      <Crumbs items={[{ label: 'Arcade', onClick: onHome }, { label: patternLabel(p.pattern), onClick: onLibrary }, { label: p.title }]} />
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{p.title}</h1>
          <span className="chip bg-raised text-muted">{p.level}</span>
        </div>
        <p className="mt-1 text-sm text-muted">{p.summary}</p>
      </header>

      <section className="card divide-y divide-line" aria-label="Rounds">
        {MODES.map((m) => {
          const g = save.grades[roundKey({ problemId: p.id, mode: m })];
          return (
            <div key={m} className="flex items-center justify-between gap-3 p-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{MODE_LABEL[m]}</p>
                <p className="break-all font-mono text-xs text-subtle">Input {p.defaultInput}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <GradeBadge g={g} />
                <button type="button" className="btn-outline min-w-[44px] px-3" onClick={() => onPlay({ problemId: p.id, mode: m })} aria-label={`Play ${MODE_LABEL[m]}`}>
                  <Play className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <section className="card space-y-2 p-4">
        <h2 className="text-sm font-semibold">Takeaway</h2>
        {anyGrade ? <p className="text-sm text-muted">{p.takeaway}</p> : <p className="text-sm text-subtle">Shows after your first graded round, so it does not give the move away.</p>}
      </section>

      {p.custom && (
        <section className="card space-y-3 p-4" aria-label="My example">
          <div>
            <h2 className="text-sm font-semibold">My example</h2>
            <p className="text-xs text-subtle">{p.inputHint} The same trace is rebuilt from your input. Input the algorithm does not accept is rejected, never sorted or rearranged. Practice: no XP.</p>
          </div>
          <input
            className="field font-mono"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setErr(null);
            }}
            placeholder={p.defaultInput}
            aria-label="My example input"
            spellCheck={false}
          />
          {err && (
            <p role="alert" className="text-sm text-bad-ink">
              {err}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline" onClick={() => tryExample('next')} disabled={!text.trim()}>
              Next move on my input
            </button>
            <button type="button" className="btn-outline" onClick={() => tryExample('visual')} disabled={!text.trim()}>
              Visual trace on my input
            </button>
          </div>
        </section>
      )}

      <button type="button" className="btn-primary w-full sm:w-auto" onClick={onWrite}>
        <PenLine className="h-4 w-4" /> Write it in your own words
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- A round

function PictureCard({ round, solved, compact }: { round: BuiltRound; solved: boolean; compact?: boolean }) {
  const blocks = solved ? round.step.after : round.step.before;
  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      <p className="font-mono text-[12.5px] text-muted [overflow-wrap:anywhere]">
        Input <span className="break-all rounded bg-raised px-1 text-ink">{round.inputText}</span> · {round.step.at}
      </p>
      <FrameBody frame={{ title: '', caption: '', blocks }} size={compact ? 'sm' : 'md'} />
    </div>
  );
}

function RoundScreen({
  save,
  setSave,
  sitting,
  sfx,
  onHome,
  onPattern,
  onProblem,
  onWrite,
  onDone,
}: {
  save: ArcadeSave;
  setSave: Props['setSave'];
  sitting: Sitting;
  sfx: (k: Sfx) => void;
  onHome: () => void;
  onPattern: (p: PatternId) => void;
  onProblem: (id: string) => void;
  onWrite: (id: string) => void;
  onDone: (earned: number, items: RoundRef[], pattern: PatternId | null) => void;
}) {
  const ref = sitting.items[sitting.index];
  const round = useMemo(() => buildRound(ref), [ref]);
  const prog = sitting.progress;
  const [picked, setPicked] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(prog.hint);
  const [showJava, setShowJava] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setPicked(null);
    setShowHint(sitting.progress.hint);
    setShowJava(false);
    setCollapsed(false);
    window.scrollTo({ top: 0 });
  }, [sitting.index, ref]);

  if ('error' in round) {
    return (
      <div className="card space-y-3 p-5">
        <p className="text-sm">{round.error}</p>
        <button type="button" className="btn-outline" onClick={() => {
          setSave((s) => ({ ...s, sitting: null }));
          onHome();
        }}>
          Back to Arcade
        </button>
      </div>
    );
  }

  const practice = Boolean(ref.practice || ref.input !== undefined);
  const updateProgress = (fn: (p: typeof prog) => typeof prog) =>
    setSave((s) => (s.sitting ? { ...s, sitting: { ...s.sitting, progress: fn(s.sitting.progress) } } : s));

  const useHint = () => {
    sfx('tap');
    setShowHint(true);
    if (!prog.solved) updateProgress((p) => ({ ...p, hint: true }));
  };
  const toggleJava = () => {
    sfx('tap');
    if (!showJava && !prog.solved) updateProgress((p) => ({ ...p, hint: true }));
    setShowJava((v) => !v);
  };

  const submit = () => {
    if (picked === null || prog.solved) return;
    if (picked !== 0) {
      sfx('wrong');
      updateProgress((p) => ({ ...p, wrong: p.wrong.includes(picked) ? p.wrong : [...p.wrong, picked] }));
      setPicked(null);
      return;
    }
    const grade = gradeOf(prog);
    sfx('correct');
    if (round.mode === 'next' || round.mode === 'visual') {
      const t = round.step.options[0].text.toLowerCase();
      window.setTimeout(() => sfx(t.startsWith('pop') ? 'pop' : 'push'), 260);
    }
    setSave((s) => {
      if (!s.sitting) return s;
      const { save: next, xp } = recordRound(s, ref, grade);
      return { ...next, sitting: { ...s.sitting, progress: { ...s.sitting.progress, solved: true, grade, xp }, earned: s.sitting.earned + xp } };
    });
  };

  const next = () => {
    sfx('tap');
    if (sitting.index + 1 >= sitting.items.length) {
      const earned = sitting.earned;
      const items = sitting.items;
      const pat = sitting.pattern;
      setSave((s) => ({ ...s, sitting: null, sittingsDone: s.sittingsDone + (items.length > 1 ? 1 : 0) }));
      onDone(earned, items, pat);
      return;
    }
    setSave((s) => (s.sitting ? { ...s, sitting: { ...s.sitting, index: s.sitting.index + 1, progress: emptyProgress() } } : s));
  };

  const secondInput = () => {
    sfx('tap');
    const mode: Mode = ref.mode === 'visual' ? 'visual' : 'next';
    setSave((s) => {
      if (!s.sitting) return s;
      const items = [...s.sitting.items];
      items.splice(s.sitting.index + 1, 0, { problemId: ref.problemId, mode, input: round.problem.secondInput, practice: true });
      return { ...s, sitting: { ...s.sitting, items, index: s.sitting.index + 1, progress: emptyProgress() } };
    });
  };

  const p = round.problem;
  const solved = prog.solved;
  const pendingXp = practice ? 0 : xpFor(save, ref, gradeOf(prog));
  const counter = sitting.items.length > 1 ? `Trace ${sitting.index + 1} of ${sitting.items.length}` : 'Single round';

  const crumbs = (
    <Crumbs
      items={[
        { label: 'Arcade', onClick: onHome },
        { label: patternLabel(p.pattern), onClick: () => onPattern(p.pattern) },
        { label: p.title, onClick: () => onProblem(p.id) },
        { label: MODE_LABEL[round.mode] },
      ]}
    />
  );
  const pictureTitle = solved ? 'After the correct move' : 'Before your choice';

  return (
    <div className="space-y-4">
      {crumbs}
      <div className="lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Phone: compact picture pinned under the header, with Hide. */}
        <div
          className="sticky z-20 -mx-4 border-y border-line bg-surface px-4 py-2.5 shadow-card sm:-mx-6 sm:px-6 lg:hidden"
          style={{ top: 'var(--da-header-h, 68px)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-muted">
              <Pin className="h-3.5 w-3.5 shrink-0 text-subtle" aria-hidden />
              {pictureTitle} · {round.step.at}
            </span>
            <button type="button" onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed} className="btn-ghost min-h-[44px] shrink-0 px-2 text-xs">
              {collapsed ? (
                <>
                  Show <ChevronDown className="h-4 w-4" />
                </>
              ) : (
                <>
                  Hide <ChevronUp className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
          {!collapsed && (
            <div className="mt-1 max-h-[34vh] overflow-y-auto overscroll-contain rounded-xl border border-line bg-canvas/40 p-3" data-testid="arcade-picture-mobile">
              <PictureCard round={round} solved={solved} compact />
            </div>
          )}
        </div>

        {/* Desktop: picture column pinned on the left. */}
        <div className="hidden lg:block">
          <div
            className="sticky max-h-[calc(100vh-6rem)] space-y-3 overflow-y-auto rounded-2xl border border-line bg-surface p-4 shadow-card"
            style={{ top: 'calc(var(--da-header-h, 68px) + 16px)' }}
            data-testid="arcade-picture"
          >
            <div className="flex items-center justify-between">
              <p className="eyebrow">{pictureTitle}</p>
              <Pin className="h-4 w-4 text-subtle" aria-hidden />
            </div>
            <PictureCard round={round} solved={solved} />
          </div>
        </div>

        <article className="mt-5 space-y-5 lg:mt-0">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="chip bg-brand-soft text-brand-ink">{MODE_LABEL[round.mode]}</span>
              <span className="text-subtle">
                {counter} · no countdown{practice ? ' · practice, no XP' : ''}
              </span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight">{p.title}</h1>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3 text-sm">
            <p className="font-mono text-[12.5px] text-muted [overflow-wrap:anywhere]">
              Input <span className="break-all rounded bg-raised px-1 text-ink">{round.inputText}</span> · {round.step.at}
            </p>
            <p className="mt-1 text-muted">{solved ? round.step.afterContext : round.step.context}</p>
          </div>

          {round.code && (
            <div>
              <p className="eyebrow mb-1.5">Code under review · one real mistake</p>
              <pre className="overflow-x-auto rounded-xl border border-line bg-canvas p-3 font-mono text-[12.5px] leading-relaxed">
                <code>{round.code}</code>
              </pre>
            </div>
          )}

          <fieldset className="space-y-2.5">
            <legend className="mb-2.5 text-[15px] font-semibold">{round.question}</legend>
            {round.choices.map((c, k) => {
              const isWrong = prog.wrong.includes(c.orig);
              const isRight = solved && c.orig === 0;
              const sel = picked === c.orig;
              return (
                <button
                  key={c.orig}
                  type="button"
                  disabled={solved || isWrong}
                  aria-pressed={sel}
                  onClick={() => {
                    sfx('tap');
                    setPicked(c.orig);
                  }}
                  className={`flex min-h-[48px] w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${
                    isRight
                      ? 'border-good/70 bg-good-soft text-good-ink'
                      : isWrong
                        ? 'border-bad/40 bg-bad-soft/50 text-bad-ink line-through decoration-bad/40'
                        : sel
                          ? 'border-brand bg-brand-soft/40'
                          : 'border-line bg-surface hover:border-brand/40'
                  } ${round.mode === 'visual' ? 'font-mono text-[12.5px]' : ''}`}
                >
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold ${
                      isRight ? 'bg-good text-white dark:text-canvas' : sel ? 'bg-brand text-white dark:text-canvas' : 'bg-raised text-muted'
                    }`}
                  >
                    {isRight ? <Check className="h-3.5 w-3.5" /> : isWrong ? <X className="h-3.5 w-3.5" /> : LETTERS[k]}
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{c.text}</span>
                </button>
              );
            })}
          </fieldset>

          {prog.wrong.length > 0 && !solved && (
            <p role="status" className="text-sm text-bad-ink">
              Not that one. Look at the picture again and pick another; the picture changes only after the correct move.
            </p>
          )}

          {solved && (
            <div role="status" className="rounded-xl border border-good/50 bg-good-soft/60 p-3.5 text-sm">
              <p className="text-xs font-semibold text-good-ink">
                {practice ? 'Practice · no XP' : `${GRADE_LABEL[prog.grade ?? 'own']} · ${prog.xp ?? 0} XP${(prog.xp ?? 0) < (prog.grade ? { own: 40, hint: 22, slip: 12 }[prog.grade] : 0) ? ' (repeat pays half)' : ''}`}
              </p>
              <p className="mt-1 leading-relaxed">{round.explain}</p>
              {(round.mode === 'bug' || round.mode === 'explain') && <p className="mt-2 text-xs text-muted">Takeaway: {p.takeaway}</p>}
            </div>
          )}

          {showHint && (
            <div className="rounded-xl border border-warn/40 bg-warn-soft/50 p-3 text-sm">
              <span className="font-semibold text-warn-ink">Hint · </span>
              {p.hint}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {!showHint && !solved && (
              <button type="button" className="btn-outline" onClick={useHint}>
                <Zap className="h-4 w-4" /> Hint <span className="font-normal text-subtle">optional · lowers the grade</span>
              </button>
            )}
            <button type="button" className="btn-ghost" onClick={toggleJava} aria-expanded={showJava}>
              {showJava ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />} {showJava ? 'Hide Java' : 'Show Java'}
            </button>
          </div>
          {showJava && (
            <div>
              <p className="eyebrow mb-1.5">Reference Java{!solved ? ' · opened before answering, so it counts as a hint' : ''}</p>
              <pre className="overflow-x-auto rounded-xl border border-line bg-canvas p-3 font-mono text-[12.5px] leading-relaxed">
                <code>{p.java}</code>
              </pre>
            </div>
          )}

          {!solved ? (
            <button type="button" className="btn-primary w-full" disabled={picked === null} onClick={submit}>
              See the picture
            </button>
          ) : (
            <div className="space-y-2">
              <button type="button" className="btn-primary w-full" onClick={next}>
                {sitting.index + 1 >= sitting.items.length ? 'Finish' : 'Continue'}
              </button>
              <div className="flex flex-wrap gap-2">
                {prog.wrong.length > 0 && !practice && (
                  <button type="button" className="btn-outline flex-1" onClick={secondInput}>
                    Try a second small input
                  </button>
                )}
                <button type="button" className="btn-ghost flex-1" onClick={() => onWrite(p.id)}>
                  <PenLine className="h-4 w-4" /> Write it
                </button>
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-subtle">
            A wrong choice can be retried. The picture updates only after the correct move. After a slip, a second small input is offered. Grades: 40 on your own, 22
            with a hint, 12 after a slip; a repeat pays half.{!solved && !practice ? ` This round is worth ${pendingXp} XP right now.` : ''}
          </p>
        </article>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Sitting done

function DoneScreen({
  save,
  earned,
  items,
  pattern,
  onAgain,
  onHome,
  onLibrary,
}: {
  save: ArcadeSave;
  earned: number;
  items: RoundRef[];
  pattern: PatternId | null;
  onAgain: () => void;
  onHome: () => void;
  onLibrary: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <header>
        <p className="eyebrow">Sitting done</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">+{earned} XP</h1>
        <p className="text-sm text-muted">{save.xp} XP on this device. No streak, nothing due.</p>
      </header>
      <ul className="card divide-y divide-line">
        {items.map((r, i) => {
          const p = problemById(r.problemId);
          return (
            <li key={i} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span className="min-w-0 truncate">
                {p?.title ?? r.problemId} · {MODE_LABEL[r.mode]}
                {r.practice ? ' · practice' : ''}
              </span>
              {!r.practice && <GradeBadge g={save.grades[roundKey(r)]} />}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        {pattern && (
          <button type="button" className="btn-primary flex-1" onClick={onAgain}>
            <Play className="h-4 w-4" /> Play 5 more minutes
          </button>
        )}
        <button type="button" className="btn-outline flex-1" onClick={onLibrary}>
          <List className="h-4 w-4" /> All problems
        </button>
        <button type="button" className="btn-ghost flex-1" onClick={onHome}>
          <ArrowLeft className="h-4 w-4" /> Arcade home
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Write it

function ResultBox({ r, label }: { r: CheckResult | null; label: string }) {
  if (!r) return null;
  return (
    <div role="status" className={`rounded-xl border p-3 text-sm ${r.ok ? 'border-good/50 bg-good-soft/60' : 'border-bad/40 bg-bad-soft/50'}`}>
      <p className={`font-semibold ${r.ok ? 'text-good-ink' : 'text-bad-ink'}`}>
        {label}: {r.ok ? 'passes' : 'not yet'}
      </p>
      {!r.ok && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {r.messages.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WriteScreen({
  save,
  setSave,
  problem: p,
  sfx,
  onHome,
  onLibrary,
  onProblem,
}: {
  save: ArcadeSave;
  setSave: Props['setSave'];
  problem: Problem;
  sfx: (k: Sfx) => void;
  onHome: () => void;
  onLibrary: () => void;
  onProblem: () => void;
}) {
  const draft = save.drafts[p.id] ?? { pseudo: '', java: '' };
  const [pr, setPr] = useState<CheckResult | null>(null);
  const [jr, setJr] = useState<CheckResult | null>(null);
  const [showJava, setShowJava] = useState(false);
  const g = problemGrade(save, p.id);
  const setDraft = (patch: Partial<typeof draft>) => setSave((s) => ({ ...s, drafts: { ...s.drafts, [p.id]: { ...(s.drafts[p.id] ?? { pseudo: '', java: '' }), ...patch } } }));
  const check = () => {
    const a = checkPseudo(draft.pseudo, p.pseudo);
    const b = checkJava(draft.java, p.javaCheck);
    setPr(a);
    setJr(b);
    sfx(a.ok && b.ok ? 'correct' : 'wrong');
  };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Crumbs items={[{ label: 'Arcade', onClick: onHome }, { label: patternLabel(p.pattern), onClick: onLibrary }, { label: p.title, onClick: onProblem }, { label: 'Write it' }]} />
      <header className="space-y-1.5">
        <p className="eyebrow">After the trace</p>
        <h1 className="text-2xl font-semibold tracking-tight">Write it in your own words</h1>
        <p className="text-sm text-muted">The {p.title} trace is done. Write the decision, not one sample sentence.</p>
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-subtle">
          <GradeBadge g={g} />
          <span>{g ? 'Best trace grade on this device' : 'No trace graded yet; you can still write it'}</span>
        </div>
      </header>

      <div className="space-y-2">
        <label htmlFor="arcade-pseudo" className="text-sm font-semibold">
          Pseudocode
        </label>
        <p className="text-xs text-subtle">Decisions, not one worked example. Synonyms and a different order can pass. A long vague answer does not.</p>
        <textarea
          id="arcade-pseudo"
          className="field min-h-[120px] py-2.5"
          value={draft.pseudo}
          onChange={(e) => setDraft({ pseudo: e.target.value })}
          placeholder="Write the decisions, not one worked example."
        />
        <ResultBox r={pr} label="Pseudocode" />
      </div>

      <div className="space-y-2">
        <label htmlFor="arcade-java" className="text-sm font-semibold">
          Java
        </label>
        <p className="text-xs text-subtle">In your own words. Comments do not count, and a comment cannot hide a wrong operator. The reference stays hidden until you ask.</p>
        <textarea
          id="arcade-java"
          className="field min-h-[160px] py-2.5 font-mono text-[13px]"
          value={draft.java}
          onChange={(e) => setDraft({ java: e.target.value })}
          placeholder="Your Java, in your own words. Comments do not count."
          spellCheck={false}
        />
        <ResultBox r={jr} label="Java" />
      </div>

      <button type="button" className="btn-primary w-full" onClick={check} disabled={!draft.pseudo.trim() && !draft.java.trim()}>
        Check
      </button>
      <button type="button" className="btn-ghost" onClick={() => setShowJava((v) => !v)} aria-expanded={showJava}>
        {showJava ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />} {showJava ? 'Hide reference Java' : 'Show reference Java'}
      </button>
      {showJava && (
        <pre className="overflow-x-auto rounded-xl border border-line bg-canvas p-3 font-mono text-[12.5px] leading-relaxed">
          <code>{p.java}</code>
        </pre>
      )}
      <p className="text-xs leading-relaxed text-subtle">
        A second correct shape can pass. The known bug for this problem is rejected. Pseudocode is never executed, and Java is checked in the browser for the decision
        this problem teaches (no compiler). Drafts stay on this device.
      </p>
    </div>
  );
}
