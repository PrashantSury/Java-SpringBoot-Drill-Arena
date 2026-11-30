import React from 'react';
import { ArrowRight, BookOpen, Check, Gamepad2, ListOrdered, RotateCcw, Target } from 'lucide-react';
import type { Question } from '../types';
import type { Rating } from '../storage/ProgressStorage';
import type { LeafSteps, StepId, StepState } from '../utils/steps';

export const STEP_LABEL: Record<StepId, string> = { read: 'Read', practice: 'Practice', answer: 'Answer' };

const DOT: Record<StepState, string> = {
  done: 'bg-good text-white dark:text-canvas',
  now: 'bg-brand text-white dark:text-canvas',
  todo: 'bg-raised text-muted',
  redo: 'bg-bad text-white dark:text-canvas',
};
const TILE: Record<StepState, string> = {
  done: 'border-line bg-surface',
  now: 'border-brand/60 bg-brand-soft/50',
  todo: 'border-line bg-surface',
  redo: 'border-bad/50 bg-bad-soft/40',
};

export function practiceName(s: LeafSteps): string {
  if (s.practiceKind === 'arcade' && s.arcade) return `Arcade · ${s.arcade.title}`;
  if (s.practiceKind === 'walk') return 'Walk the picture';
  return 'No practice step';
}

export function stepSub(s: LeafSteps, id: StepId, answerHint?: string): string {
  if (id === 'read') {
    if (!s.card) return 'No card: drill only';
    if (s.missedBeforeRead) return s.opened ? 'Read it again' : 'Not opened yet';
    return s.opened ? 'Opened' : '2-min card';
  }
  if (id === 'practice') {
    if (s.practiceKind === 'arcade') return `${practiceName(s)}${s.arcadeTried ? ' · played' : ''}`;
    if (s.practiceKind === 'walk') return s.frames ? `${s.frames.walked} of ${s.frames.total} frames walked` : 'Walk the picture';
    return 'Drill only';
  }
  if (s.wrong.length > 0) return `${s.answered} of ${s.total} · ${s.wrong[0].id} missed`;
  if (answerHint) return answerHint;
  return s.answered > 0 ? `${s.answered} of ${s.total} answered` : `${s.total} question${s.total === 1 ? '' : 's'}`;
}

/** Three tiles: Read · Practice · Answer. Every tile is one tap away; the next undone one is highlighted. */
export function StepRow({
  steps,
  onStep,
  answerHint,
  className = '',
}: {
  steps: LeafSteps;
  onStep?: (id: StepId) => void;
  answerHint?: string;
  className?: string;
}) {
  const ids: StepId[] = steps.card ? ['read', 'practice', 'answer'] : ['answer'];
  return (
    <ol className={`grid gap-1.5 ${ids.length === 3 ? 'grid-cols-3' : 'grid-cols-1'} ${className}`} aria-label="Read, practice, answer">
      {ids.map((id, i) => {
        const st = steps[id];
        const body = (
          <>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${DOT[st]}`} aria-hidden>
              {st === 'done' ? <Check className="h-3 w-3" /> : i + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight text-ink">{STEP_LABEL[id]}</span>
              <span className="mt-0.5 line-clamp-2 break-words text-[11px] leading-snug text-muted">{stepSub(steps, id, answerHint)}</span>
            </span>
          </>
        );
        const cls = `flex h-full w-full min-w-0 flex-col items-start gap-1 rounded-xl border px-2 py-2 text-left min-[480px]:flex-row min-[480px]:gap-2 sm:px-2.5 ${TILE[st]}`;
        return (
          <li key={id} className="min-w-0" aria-current={st === 'now' ? 'step' : undefined}>
            {onStep ? (
              <button type="button" onClick={() => onStep(id)} className={`${cls} transition hover:border-brand/60`}>
                {body}
              </button>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const LINE: Record<StepState, string> = {
  done: 'text-good-ink',
  now: 'font-semibold text-brand-ink',
  todo: 'text-subtle',
  redo: 'font-semibold text-bad-ink',
};

/** One small "Read · Practice · Answer" line for a leaf row. */
export function StepLine({ steps }: { steps: LeafSteps }) {
  const ids: StepId[] = steps.card ? ['read', 'practice', 'answer'] : ['answer'];
  return (
    <span className="flex flex-wrap items-center gap-x-1 text-[11px]" aria-label={ids.map((id) => `${STEP_LABEL[id]} ${steps[id]}`).join(', ')}>
      {ids.map((id, i) => (
        <React.Fragment key={id}>
          {i > 0 && <span className="text-subtle" aria-hidden>·</span>}
          <span className={LINE[steps[id]]}>{STEP_LABEL[id]}</span>
        </React.Fragment>
      ))}
    </span>
  );
}

export function PracticeIcon({ steps, className = 'h-4 w-4' }: { steps: LeafSteps; className?: string }) {
  return steps.practiceKind === 'arcade' ? <Gamepad2 className={className} aria-hidden /> : <ListOrdered className={className} aria-hidden />;
}

/** Ordered three-row panel: 1 Read the idea, 2 Practice, 3 Answer. */
export function StepPanel({
  steps,
  title,
  subtitle,
  answerLabel,
  answerSub,
  onStep,
  badge,
}: {
  steps: LeafSteps;
  title: string;
  subtitle: string;
  answerLabel: string;
  answerSub: string;
  onStep: (id: StepId) => void;
  badge?: string;
}) {
  const rows: { id: StepId; title: string; sub: string; btn: string; Icon: React.FC<{ className?: string }> }[] = [];
  if (steps.card) {
    rows.push({
      id: 'read',
      title: 'Read the idea',
      sub: `About 2 minutes: why it matters, the idea, the gotcha. ${steps.missedBeforeRead ? (steps.opened ? 'Read it again after the miss.' : 'Not opened yet.') : steps.opened ? 'Opened.' : 'Not opened yet.'}`,
      btn: 'Read the idea',
      Icon: BookOpen,
    });
    rows.push({
      id: 'practice',
      title: steps.practiceKind === 'arcade' ? `Practice: ${steps.arcade!.title} in Arcade` : 'Practice: walk the picture',
      sub:
        steps.practiceKind === 'arcade'
          ? `A short traced round${steps.arcadeTried ? ', already played' : ''}. Arcade never unlocks a bank answer.`
          : `On the card: ${steps.frames ? `${steps.frames.walked} of ${steps.frames.total} frames walked` : 'step through every frame'}.`,
      btn: steps.practiceKind === 'arcade' ? 'Practice in Arcade' : 'Walk the picture',
      Icon: steps.practiceKind === 'arcade' ? Gamepad2 : ListOrdered,
    });
  }
  rows.push({ id: 'answer', title: answerLabel, sub: answerSub, btn: 'Answer', Icon: Target });
  return (
    <div className="card overflow-hidden border-brand/40">
      <div className="flex items-start gap-3 bg-brand-soft/40 p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white dark:text-canvas">
          <BookOpen className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 font-semibold">
            {title}
            {badge && <span className="chip bg-brand-soft text-brand-ink">{badge}</span>}
          </div>
          <p className="mt-0.5 text-sm text-muted">{subtitle}</p>
        </div>
      </div>
      <ol className="divide-y divide-line border-t border-line">
        {rows.map((r, i) => {
          const st = steps[r.id];
          const primary = steps.primary === r.id;
          return (
            <li key={r.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${DOT[st]}`} aria-hidden>
                  {st === 'done' ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{r.title}</div>
                  <p className="text-xs text-muted">{r.sub}</p>
                </div>
              </div>
              <button type="button" onClick={() => onStep(r.id)} className={`${primary ? 'btn-primary' : 'btn-outline'} min-h-[40px] shrink-0 self-start px-3 text-sm sm:self-auto`}>
                <r.Icon className="h-4 w-4" /> {r.btn}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** After a Missed or Shaky rating: go back round the loop on the same topic, then re-answer. */
export function RecoveryPanel({
  question,
  rating,
  steps,
  onStep,
  onReanswer,
  onNext,
}: {
  question: Question;
  rating: Rating;
  steps: LeafSteps;
  onStep: (id: StepId) => void;
  onReanswer: () => void;
  onNext?: () => void;
}) {
  const where = steps.leaf.leaf.replace(/ — .*$/, '');
  const rows: { id: StepId | 'reanswer'; title: string; sub: string; btn: string; Icon: React.FC<{ className?: string }>; go: () => void }[] = [];
  if (steps.card) {
    rows.push({ id: 'read', title: 'Read the idea', sub: `${steps.card.title}, about 2 minutes.`, btn: 'Read the idea', Icon: BookOpen, go: () => onStep('read') });
    rows.push({
      id: 'practice',
      title: steps.practiceKind === 'arcade' ? `Practice: ${steps.arcade!.title} in Arcade` : 'Practice: walk the picture',
      sub: steps.practiceKind === 'arcade' ? 'A short traced round. It never unlocks or changes a rating.' : 'Step through every frame of the card\'s picture.',
      btn: steps.practiceKind === 'arcade' ? 'Practice in Arcade' : 'Walk the picture',
      Icon: steps.practiceKind === 'arcade' ? Gamepad2 : ListOrdered,
      go: () => onStep('practice'),
    });
  }
  rows.push({
    id: 'reanswer',
    title: `Re-answer ${question.id}`,
    sub: "Open it and answer again, or meet it as card 1 next time you open Today's 10.",
    btn: `Re-answer ${question.id}`,
    Icon: RotateCcw,
    go: onReanswer,
  });
  return (
    <section className="card animate-fade-up overflow-hidden border-brand/40" aria-label="Go back round the loop">
      <div className="flex items-start gap-3 bg-brand-soft/40 p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white dark:text-canvas">
          <RotateCcw className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <div className="font-semibold">
            {rating === 'missed' ? 'Missed' : 'Shaky'}. Go back round the loop for {where}, then re-answer {question.id}.
          </div>
          <p className="mt-0.5 text-sm text-muted">
            It stays {rating === 'missed' ? 'Wrong' : 'Partial'} and comes back first in Today's 10. Reading and practice never unlock or change a rating; only a fresh attempt does.
          </p>
        </div>
      </div>
      <ol className="divide-y divide-line border-t border-line">
        {rows.map((r, i) => (
          <li key={r.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${i === 0 ? DOT.now : r.id === 'reanswer' ? DOT.redo : DOT.todo}`} aria-hidden>
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold">{r.title}</div>
                <p className="text-xs text-muted">{r.sub}</p>
              </div>
            </div>
            <button type="button" onClick={r.go} className={`${i === 0 ? 'btn-primary' : 'btn-outline'} min-h-[40px] shrink-0 self-start px-3 text-sm sm:self-auto`}>
              <r.Icon className="h-4 w-4" /> {r.btn}
            </button>
          </li>
        ))}
      </ol>
      {onNext && (
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
          <span className="text-xs text-subtle">Or keep going and come back later.</span>
          <button type="button" onClick={onNext} className="btn-ghost min-h-[40px] shrink-0 whitespace-nowrap px-3 text-sm">
            Next question <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}

/** Slim strip above a drill session: where you are on the loop, with one-tap links back. */
export function PathStrip({ steps, onStep }: { steps: LeafSteps; onStep: (id: StepId) => void }) {
  return (
    <div className="card flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted">
        <StepLine steps={steps} />
        <span aria-hidden>·</span>
        <span className="truncate">{steps.leaf.leaf}</span>
      </span>
      {steps.card && (
        <span className="flex shrink-0 flex-wrap gap-1">
          <button type="button" onClick={() => onStep('read')} className="btn-ghost min-h-[36px] px-2 text-xs text-brand-ink">
            <BookOpen className="h-3.5 w-3.5" /> Read the idea
          </button>
          <button type="button" onClick={() => onStep('practice')} className="btn-ghost min-h-[36px] px-2 text-xs text-brand-ink">
            <PracticeIcon steps={steps} className="h-3.5 w-3.5" /> {steps.practiceKind === 'arcade' ? 'Practice in Arcade' : 'Walk the picture'}
          </button>
        </span>
      )}
    </div>
  );
}
