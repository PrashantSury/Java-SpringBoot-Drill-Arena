import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  KeyRound,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress, Rating } from '../storage/ProgressStorage';
import { buildExplainPrompt } from '../utils/queue';
import { canRevealAnswer, isValidAttempt, MIN_ATTEMPT_LENGTH } from '../utils/gating';
import { extractCorrectOption } from '../utils/options';
import { useModelAnswer } from '../utils/modelAnswers';
import { InlineMarkdown, Markdown } from './Markdown';
import { copyToClipboard } from './ui';

interface Props {
  question: Question;
  record?: QuestionProgress;
  onAttempt: (key: string, answerText: string) => Promise<void>;
  onRate: (key: string, rating: Rating, answerText: string) => Promise<void>;
  /** Called after a rating is saved (the drill uses it to move to the next card). */
  onRated?: (rating: Rating) => void;
  /** Show the 60-second answer timer for open questions. */
  timed?: boolean;
  /** Bump to open "Try again" from outside (the re-answer step after a miss). */
  retryNonce?: number;
  /** Style the submit button as a soft card button (several panels on one screen). */
  softSubmit?: boolean;
}

const RATINGS: { rating: Rating; label: string; hint: string; className: string; shortcut: string }[] = [
  { rating: 'missed', label: 'Missed', hint: 'again in 1 day', shortcut: '1', className: 'border-bad/40 text-bad-ink hover:border-bad' },
  { rating: 'shaky', label: 'Shaky', hint: 'again in 3 days', shortcut: '2', className: 'border-warn/40 text-warn-ink hover:border-warn' },
  { rating: 'got_it', label: 'Got it', hint: 'again in 7 days', shortcut: '3', className: 'border-good/40 text-good-ink hover:border-good' },
];

function optionText(q: Question, label: string | null): string {
  if (!label || !q.options) return '';
  const opt = q.options.find((o) => o.label === label);
  return opt ? `${opt.label}. ${opt.text}` : '';
}

export const AttemptPanel: React.FC<Props> = ({ question, record, onAttempt, onRate, onRated, timed, retryNonce = 0, softSubmit }) => {
  const unlocked = canRevealAnswer(record);
  const isMcq = Boolean(question.options);
  const { model, loading: answerLoading } = useModelAnswer(question);
  const correct = isMcq ? extractCorrectOption(model?.answer) : null;

  const [draft, setDraft] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerOn, setTimerOn] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (retryNonce > 0 && unlocked) setRetrying(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryNonce]);

  const answering = !unlocked || retrying;
  const submission = isMcq ? optionText(question, selected) : draft.trim();
  const canSubmit = isMcq ? Boolean(selected) : isValidAttempt(draft);

  // Timer only while the user is still answering an open question.
  useEffect(() => {
    if (!timed || isMcq || !answering || !timerOn || secondsLeft <= 0) return;
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timed, isMcq, answering, timerOn, secondsLeft]);

  const submit = async () => {
    if (!canSubmit || saving) return;
    setSaving(true);
    try {
      await onAttempt(question.key, submission);
      setRetrying(false);
    } finally {
      setSaving(false);
    }
  };

  const rate = async (rating: Rating) => {
    if (saving) return;
    setSaving(true);
    try {
      await onRate(question.key, rating, record?.lastAnswer ?? submission);
      onRated?.(rating);
    } finally {
      setSaving(false);
    }
  };

  // Keyboard: Ctrl/Cmd+Enter submits; 1/2/3 rate once the answer is visible.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.tagName === 'SELECT');
      if (answering && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void submit();
        return;
      }
      if (!answering && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const r = RATINGS.find((x) => x.shortcut === e.key);
        if (r) {
          e.preventDefault();
          void rate(r.rating);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const copyPrompt = async () => {
    const ok = await copyToClipboard(buildExplainPrompt(question, record?.lastAnswer ?? submission));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const shownAnswer = record?.lastAnswer ?? '';
  const chosenLetter = answering ? selected : shownAnswer.match(/^([A-D])\./)?.[1] ?? null;

  return (
    <div className="space-y-5">
      {/* Options (MCQ) */}
      {question.options && (
        <div className="space-y-2" role={answering ? 'radiogroup' : undefined} aria-label="Answer options">
          {question.options.map((opt) => {
            const isChosen = chosenLetter === opt.label;
            const isCorrect = !answering && correct === opt.label;
            const isWrongPick = !answering && isChosen && correct && correct !== opt.label;
            const tone = isCorrect
              ? 'border-good'
              : isWrongPick
              ? 'border-bad'
              : isChosen
              ? 'border-brand/70 bg-raised/50'
              : 'border-line bg-canvas/30 hover:border-brand/40 hover:bg-raised/50';
            return (
              <button
                key={opt.label}
                type="button"
                role={answering ? 'radio' : undefined}
                aria-checked={answering ? isChosen : undefined}
                disabled={!answering}
                onClick={() => setSelected(opt.label)}
                className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition disabled:cursor-default ${tone}`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    isCorrect ? 'border border-good text-good' : isChosen ? 'bg-brand text-canvas' : 'bg-raised text-muted'
                  }`}
                >
                  {isCorrect ? <Check className="h-3.5 w-3.5" aria-hidden /> : opt.label}
                </span>
                <span className="leading-relaxed">
                  <InlineMarkdown text={opt.text} />
                  {isCorrect && <span className="sr-only"> (correct answer)</span>}
                  {isChosen && !answering && <span className="ml-2 text-xs font-semibold text-muted">· your pick</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Answer box (open questions) */}
      {answering && !isMcq && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`attempt-${question.key}`} className="eyebrow">
              Your answer
            </label>
            {timed && (
              <div className="flex items-center gap-1.5 text-xs">
                <span
                  className={`inline-flex items-center gap-1 font-mono font-semibold tabular-nums ${
                    secondsLeft <= 10 ? 'text-bad' : 'text-muted'
                  }`}
                  aria-live="off"
                >
                  <Timer className="h-3.5 w-3.5" aria-hidden />
                  {secondsLeft > 0 ? `${secondsLeft}s` : "Time's up"}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerOn((t) => !t)}
                  className="btn-ghost min-h-[32px] px-2 text-xs"
                  aria-label={timerOn ? 'Pause timer' : 'Resume timer'}
                >
                  {timerOn ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
              </div>
            )}
          </div>
          <textarea
            id={`attempt-${question.key}`}
            ref={textareaRef}
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Answer like you would out loud in an interview: the idea first, then the why."
            className="field min-h-[132px] resize-y py-3 leading-relaxed"
          />
        </div>
      )}

      {/* Submit row */}
      {answering && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={submit} disabled={!canSubmit || saving} className={softSubmit ? 'btn-primary' : 'btn-solid'}>
            <KeyRound className="h-4 w-4" aria-hidden />
            Submit attempt &amp; unlock answer
          </button>
          {retrying && (
            <button type="button" onClick={() => setRetrying(false)} className="btn-ghost">
              Cancel
            </button>
          )}
          <span className="text-xs text-subtle">
            {isMcq
              ? selected
                ? 'Ctrl/⌘ + Enter to submit'
                : 'Pick an option first'
              : canSubmit
              ? 'Ctrl/⌘ + Enter to submit'
              : `Write at least ${MIN_ATTEMPT_LENGTH} characters`}
          </span>
        </div>
      )}

      {/* Locked or unlocked model answer */}
      {!unlocked || retrying ? (
        <div className="flex items-start gap-3 rounded-xl border border-dashed border-line bg-raised/60 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-muted">
            <Lock className="h-4 w-4" aria-hidden />
          </span>
          <div className="text-sm">
            <div className="font-semibold">{retrying ? 'Model answer hidden while you retry' : 'Model answer locked'}</div>
            <p className="text-muted">
              {retrying
                ? 'Answer from memory, then submit to see it again.'
                : 'It unlocks on this question as soon as you submit your own attempt. A wrong try still counts, and you learn more from it than from reading first.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="animate-fade-up space-y-4">
          {!retrying && shownAnswer && !isMcq && (
            <div className="rounded-xl border border-line bg-raised/50 p-4">
              <div className="eyebrow mb-1.5">Your attempt</div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink/90">{shownAnswer}</p>
            </div>
          )}

          <section aria-label="Model answer" className="rounded-xl border border-line bg-raised/30 p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-brand-ink">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <h3 className="font-display text-sm font-semibold">Model answer</h3>
            </div>
            {answerLoading ? (
              <p className="text-sm text-muted">Loading the model answer…</p>
            ) : model?.answer ? (
              <Markdown source={model.answer} />
            ) : (
              <p className="text-sm text-muted">
                No model answer yet. Add one in <code className="font-mono">questions/answers/</code>.
              </p>
            )}
            {model?.explanation && (
              <details className="group mt-4 rounded-xl border border-line bg-surface/70 p-3.5" open>
                <summary className="cursor-pointer select-none text-sm font-semibold text-muted marker:text-subtle">
                  Why
                </summary>
                <div className="mt-2">
                  <Markdown source={model.explanation} className="text-sm" />
                </div>
              </details>
            )}
          </section>

          {!retrying && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-muted">How did you do? This sets the next review.</span>
                <div className="flex gap-1">
                  <button type="button" onClick={copyPrompt} className="btn-ghost min-h-[36px] px-3 text-xs">
                    {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy grading prompt'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRetrying(true);
                      setDraft('');
                      setSelected(null);
                      setSecondsLeft(60);
                      window.setTimeout(() => textareaRef.current?.focus(), 0);
                    }}
                    className="btn-ghost min-h-[36px] px-3 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Try again
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {RATINGS.map((r) => {
                  const active = record?.rating === r.rating;
                  return (
                    <button
                      key={r.rating}
                      type="button"
                      onClick={() => rate(r.rating)}
                      disabled={saving}
                      aria-pressed={active}
                      className={`flex min-h-[60px] flex-col items-center justify-center rounded-xl border px-2 text-sm font-semibold transition ${r.className} ${
                        active ? 'ring-2 ring-offset-2 ring-offset-surface ring-current' : ''
                      }`}
                    >
                      <span>{r.label}</span>
                      <span className="text-[11px] font-medium opacity-80">
                        {r.hint} · <kbd className="font-mono">{r.shortcut}</kbd>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
