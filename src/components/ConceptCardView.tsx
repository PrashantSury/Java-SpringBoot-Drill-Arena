import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, ChevronUp, Gamepad2, ListOrdered, Lock, Pin, Play, Unlock } from 'lucide-react';
import type { ConceptCard } from '../content/types';
import { Question } from '../types';
import { QuestionProgress, Rating } from '../storage/ProgressStorage';
import { cardById, loadCard } from '../utils/cards';
import type { LeafSteps, StepId } from '../utils/steps';
import { StepRow } from './Steps';
import { hasAttempted } from '../utils/gating';
import { AttemptPanel } from './AttemptPanel';
import { InlineMarkdown } from './Markdown';
import { FrameBody, TONE_LABEL } from './Picture';
import { trackDisplayName, TRACK_EMOJI } from './ui';
import type { CoverageDrillFilter } from './CoverageTree';

export interface CoverageFocus {
  track?: string;
  group?: string;
  leaf?: string;
}

interface Props {
  cardId: string;
  questions: Question[];
  records: Record<string, QuestionProgress>;
  onAttempt: (key: string, answerText: string) => Promise<void>;
  onRate: (key: string, rating: Rating, answerText: string) => Promise<void>;
  onBack: () => void;
  onCrumb: (focus: CoverageFocus) => void;
  onStartDrill: (filter: CoverageDrillFilter) => void;
  /** The topic this card is read for (Read → Practice → Answer). */
  steps?: LeafSteps;
  /** Frames of the picture already walked (UI hint only). */
  walked?: number[];
  /** Scroll to a step when the card opens (Practice = walk the picture, Answer = the checks). */
  focus?: StepId;
  onOpened?: (cardId: string) => void;
  onFrame?: (cardId: string, frame: number, total: number) => void;
  /** Practice in Arcade (DSA patterns with a playable level); a problem id for the optional warm-up. */
  onPractice?: (problemId?: string) => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="font-display text-xl font-medium">{title}</h2>
    {children}
  </section>
);

function shortLeaf(label: string): string {
  const ch = label.match(/^Chapter (\d+) — (.+)$/);
  return ch ? `Ch ${ch[1]} · ${ch[2]}` : label;
}

function Legend({ card }: { card: ConceptCard }) {
  if (!card.legend?.length) return null;
  const SW: Record<string, string> = {
    '.': 'border-line bg-raised',
    w: 'border-brand bg-brand-soft',
    g: 'border-good bg-good-soft',
    x: 'border-bad bg-bad-soft',
    y: 'border-warn bg-warn-soft',
    m: 'border-line bg-transparent',
    n: 'border-warn bg-warn-soft',
  };
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-subtle">
      {card.legend.map((l) => (
        <span key={l.tone + l.label} className="inline-flex items-center gap-1.5">
          <span className={`h-3 w-3 rounded border ${SW[l.tone]}`} aria-hidden />
          {l.label || TONE_LABEL[l.tone]}
        </span>
      ))}
    </div>
  );
}

function FrameSwitch({ card, active, setActive }: { card: ConceptCard; active: number; setActive: (i: number) => void }) {
  return (
    <div className="flex overflow-hidden rounded-md border border-line bg-canvas/50" role="tablist" aria-label="Picture frames">
      {card.frames.map((f, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === active}
          onClick={() => setActive(i)}
          className={`min-h-[36px] min-w-0 flex-1 truncate px-2 text-xs font-semibold transition-colors ${
            i === active ? 'seg-on' : 'text-muted hover:text-chai'
          }`}
        >
          {i + 1} · {f.title}
        </button>
      ))}
    </div>
  );
}

export const ConceptCardView: React.FC<Props> = ({
  cardId,
  questions,
  records,
  onAttempt,
  onRate,
  onBack,
  onCrumb,
  onStartDrill,
  steps,
  walked = [],
  focus,
  onOpened,
  onFrame,
  onPractice,
}) => {
  const entry = cardById(cardId);
  const [card, setCard] = useState<ConceptCard | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const frameRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const walkRef = useRef<HTMLDivElement | null>(null);
  const practiceRef = useRef<HTMLDivElement | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const total = card?.frames.length ?? 0;
  // Walking a frame is a UI hint for the Practice step. It never records an attempt.
  const walk = (i: number) => {
    setActive(i);
    if (card) onFrame?.(cardId, i, card.frames.length);
  };
  const walkRefFn = useRef(walk);
  walkRefFn.current = walk;

  // Desktop: keep the active frame visible inside the pinned column (scrolls the column only, never the page).
  useEffect(() => {
    const box = pinRef.current;
    const el = frameRefs.current[active];
    if (!box || !el || box.offsetParent === null) return;
    const top = el.offsetTop; // the sticky column is the offsetParent of its frames
    if (top < box.scrollTop + 8 || top + el.offsetHeight > box.scrollTop + box.clientHeight - 8) {
      box.scrollTo({ top: Math.max(0, top - 48), behavior: 'smooth' });
    }
  }, [active]);

  useEffect(() => {
    let live = true;
    setCard(null);
    setActive(0);
    loadCard(cardId)
      .then((c) => live && (c ? setCard(c) : setFailed(true)))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [cardId]);

  // The picture follows the "Walk the picture" step that is in the middle of the screen.
  useEffect(() => {
    if (!card || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.step);
            if (!Number.isNaN(i)) walkRefFn.current(i);
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [card]);

  // Opening the card is the Read step (a hint in the path key only; it never unlocks an answer).
  useEffect(() => {
    if (!card) return;
    onOpened?.(cardId);
    const el = focus === 'practice' ? walkRef.current : focus === 'answer' ? answerRef.current : null;
    if (el) window.setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, cardId]);

  const checks = useMemo(
    () => (entry?.checkKeys ?? []).map((k) => questions.find((q) => q.key === k)).filter(Boolean) as Question[],
    [entry, questions]
  );


  if (!entry) {
    return (
      <div className="card p-6 text-sm text-muted">
        This card doesn't exist.{' '}
        <button type="button" className="font-semibold text-brand" onClick={onBack}>
          Go back
        </button>
      </div>
    );
  }

  const crumbs: { label: string; go?: () => void }[] = [
    { label: 'All tracks', go: () => onCrumb({}) },
    { label: `${TRACK_EMOJI[entry.track] ?? ''} ${trackDisplayName(entry.track)}`, go: () => onCrumb({ track: entry.track }) },
    { label: entry.group, go: () => onCrumb({ track: entry.track, group: entry.group }) },
  ];
  if (entry.leaf) crumbs.push({ label: shortLeaf(entry.leaf), go: () => onCrumb({ track: entry.track, group: entry.group, leaf: entry.leaf }) });
  crumbs.push({ label: 'Read the idea' });

  const Breadcrumb = (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm">
      {crumbs.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-subtle" aria-hidden />}
          {c.go ? (
            <button type="button" onClick={c.go} className="rounded px-1 text-muted hover:text-ink">
              {c.label}
            </button>
          ) : (
            <span className="px-1 font-semibold" aria-current="page">
              {c.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );

  const drill = () =>
    steps
      ? onStartDrill({ track: steps.leaf.track, coverageGroup: steps.leaf.group, coverageLeaf: steps.leaf.leaf })
      : onStartDrill({ track: entry.track, coverageGroup: entry.group, coverageLeaf: entry.leaf });
  const topic = steps?.leaf.leaf ?? entry.leaf ?? entry.group;
  const answerCount = steps?.total;

  if (!card) {
    return (
      <div className="space-y-4">
        {Breadcrumb}
        <div className="card p-6 text-sm text-muted">{failed ? "Couldn't load this card. Check your connection and try again." : 'Loading the card…'}</div>
      </div>
    );
  }

  const frame = card.frames[active] ?? card.frames[0];

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="btn-ghost -ml-2 min-h-[40px] px-2 lg:hidden">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      {Breadcrumb}

      <div className="lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-6">
        {/* Picture: pinned under the header on phones, a sticky column on desktop. */}
        <div className="sticky top-[68px] z-20 -mx-4 border-y border-line bg-surface px-4 py-2.5 sm:-mx-6 sm:px-6 lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold text-muted">
              <Pin className="h-3.5 w-3.5 shrink-0 text-subtle" aria-hidden />
              Picture · {active + 1} of {card.frames.length} · {frame.title}
            </span>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              className="btn-ghost min-h-[36px] shrink-0 px-2 text-xs"
            >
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
            <div className="mt-2 space-y-2">
              <div className="max-h-[27vh] overflow-y-auto overscroll-contain pr-1">
                <FrameBody frame={frame} size="sm" />
              </div>
              <FrameSwitch card={card} active={active} setActive={walk} />
            </div>
          )}
        </div>

        <div className="hidden lg:block">
          <div ref={pinRef} className="sticky top-20 max-h-[calc(100vh-6rem)] space-y-3 overflow-y-auto rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Picture · pinned while you read</p>
              <Pin className="h-4 w-4 text-subtle" aria-hidden />
            </div>
            <p className="text-sm text-muted">
              <InlineMarkdown text={card.intro} />
            </p>
            {card.frames.map((f, i) => (
              <button
                key={i}
                ref={(el) => (frameRefs.current[i] = el)}
                type="button"
                onClick={() => walk(i)}
                aria-pressed={i === active}
                className={`block w-full rounded-xl border p-3 text-left transition ${
                  i === active ? 'border-brand/50 bg-raised/40' : 'border-line bg-canvas/30 hover:border-brand/40'
                }`}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${i === active ? 'bg-brand text-canvas' : 'bg-raised text-muted'}`}>
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold">{f.title}</span>
                </div>
                <FrameBody frame={f} />
              </button>
            ))}
            <Legend card={card} />
          </div>
        </div>

        <article className="mt-5 space-y-7 lg:mt-0">
          <header ref={topRef} className="space-y-3">
            <div>
              <p className="eyebrow">
                Concept card · {trackDisplayName(card.track)} · {entry.leaf ? shortLeaf(entry.leaf) : card.group}
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{card.title}</h1>
              <p className="mt-1 text-base text-muted">
                <span className="highlight">About 2 minutes</span>{steps ? (
                  <>
                    , for your current topic <span className="font-semibold text-ink">{topic}</span>
                  </>
                ) : null}
                . The picture follows the step you're reading. Reading never unlocks an answer.
              </p>
            </div>
            {steps && (
              <StepRow
                steps={{ ...steps, read: 'done', opened: true, missedBeforeRead: false, primary: steps.practiceKind === 'none' ? 'answer' : 'practice' }}
                answerHint={`${checks.length} checks + ${answerCount ?? 0} questions`}
                onStep={(id) =>
                  (id === 'read' ? topRef : id === 'practice' ? practiceRef : answerRef).current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
                }
              />
            )}
          </header>

          <p className="eyebrow -mb-4">Step 1 · Read</p>
          <Section title="Why it matters">
            <p className="text-[15px] leading-relaxed">
              <InlineMarkdown text={card.why} />
            </p>
          </Section>
          <Section title="The idea">
            <p className="text-[15px] leading-relaxed">
              <InlineMarkdown text={card.idea} />
            </p>
          </Section>
          <div ref={walkRef} className="scroll-mt-24" aria-hidden />
          <Section title="Walk the picture">
            <p className="text-[15px] leading-relaxed text-muted lg:hidden">
              <InlineMarkdown text={card.intro} />
            </p>
            <ol className="space-y-2">
              {card.frames.map((f, i) => (
                <li key={i} ref={(el) => (stepRefs.current[i] = el)} data-step={i}>
                  <button
                    type="button"
                    onClick={() => walk(i)}
                    className={`flex w-full gap-2.5 rounded-xl px-2 py-2 text-left text-[15px] leading-relaxed transition ${
                      i === active ? 'bg-raised/60' : 'hover:bg-raised/40'
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        i === active ? 'bg-brand text-canvas' : walked.includes(i) ? 'border border-good/40 text-good-ink' : 'bg-raised text-muted'
                      }`}
                    >
                      {walked.includes(i) && i !== active ? <Check className="h-3.5 w-3.5" aria-label="walked" /> : i + 1}
                    </span>
                    <span className={i === active ? 'text-ink' : 'text-muted'}>
                      <strong className="font-semibold text-ink">{f.title}.</strong> <InlineMarkdown text={f.caption} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="lg:hidden">
              <Legend card={card} />
            </div>
          </Section>
          <Section title="The gotcha">
            <ul className="space-y-2 rounded-xl border border-line p-4">
              {card.gotchas.map((g, i) => (
                <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warn" aria-hidden />
                  <span>
                    <InlineMarkdown text={g} />
                  </span>
                </li>
              ))}
            </ul>
            {card.code && (
              <pre className="overflow-x-auto rounded-xl border border-line bg-raised p-3 font-mono text-[12.5px] leading-relaxed text-ink">
                <code>{card.code}</code>
              </pre>
            )}
          </Section>
          <div ref={practiceRef} className="scroll-mt-24 space-y-3">
            <p className="eyebrow">Step 2 · Practice</p>
            {steps?.practiceKind === 'arcade' && steps.arcade && onPractice ? (
              <div className="card space-y-3 p-4 sm:p-5">
                <h2 className="font-display text-[17px] font-semibold tracking-tight">Practice it: {steps.arcade.title} in Arcade</h2>
                <p className="text-sm text-muted">
                  {steps.arcade.level} · short traces. Predict each move before the picture changes. Arcade never unlocks a bank answer or counts as a drill attempt.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-solid" onClick={() => onPractice()}>
                    <Gamepad2 className="h-4 w-4" aria-hidden /> Practice in Arcade <ArrowUpRight className="-ml-1 h-4 w-4" aria-hidden />
                  </button>
                  <button type="button" className="btn-ghost text-sm text-brand-ink" onClick={() => onPractice('lifo')}>
                    Optional: LIFO warm-up
                  </button>
                </div>
              </div>
            ) : (
              <div className="card space-y-3 p-4 sm:p-5">
                <h2 className="font-display text-[17px] font-semibold tracking-tight">Practice it: walk the picture</h2>
                <p className="text-sm text-muted">
                  {walked.length} of {total} frame{total === 1 ? '' : 's'} walked. Step through every frame and say what changes before you look.
                  {trackDisplayName(card.track) === 'DSA' ? ' This pattern has no Arcade level yet.' : ` ${trackDisplayName(card.track)} has no Arcade.`}
                </p>
                <button
                  type="button"
                  className={walked.length >= total ? 'btn-outline-asym' : 'btn-solid'}
                  onClick={() => {
                    const next = card.frames.findIndex((_, i) => !walked.includes(i));
                    walk(next === -1 ? 0 : next);
                    walkRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                  }}
                >
                  <ListOrdered className="h-4 w-4" /> {walked.length >= total ? 'Walk it again' : walked.length ? 'Walk the remaining frames' : 'Walk the picture'}
                </button>
              </div>
            )}
          </div>

          <div ref={answerRef} className="scroll-mt-24">
            <p className="eyebrow">Step 3 · Answer</p>
          </div>
          <Section title="Check yourself, then answer the topic">
            <p className="text-sm text-muted">Pick an option and submit. The answer and the why unlock only after your attempt.</p>
            <div className="space-y-3">
              {checks.map((q, i) => {
                const done = hasAttempted(records[q.key]);
                return (
                  <div key={q.key} className="card space-y-3 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="eyebrow">
                        Check {i + 1} of {checks.length}
                      </span>
                      {done ? (
                        <span className="chip border-good/40 text-good-ink">
                          <Unlock className="h-3 w-3" aria-hidden /> attempted
                        </span>
                      ) : (
                        <span className="chip text-muted">
                          <Lock className="h-3 w-3" aria-hidden /> answer locked
                        </span>
                      )}
                    </div>
                    <p className="text-[15px] font-medium leading-relaxed">
                      <InlineMarkdown text={q.text} />
                    </p>
                    <AttemptPanel question={q} record={records[q.key]} onAttempt={onAttempt} onRate={onRate} softSubmit />
                  </div>
                );
              })}
            </div>
          </Section>
          <div className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2 text-sm text-muted">
              <BookOpen className="h-4 w-4 text-brand" aria-hidden /> Then {shortLeaf(topic)}
              {answerCount ? ` · ${answerCount} question${answerCount === 1 ? '' : 's'}` : ''}.
            </span>
            <button type="button" className="btn-primary" onClick={drill}>
              <Play className="h-4 w-4" /> Start drill
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
