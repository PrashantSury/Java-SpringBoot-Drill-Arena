import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Download,
  Flame,
  LayoutDashboard,
  Moon,
  Network,
  Plus,
  Search,
  Share2,
  Sun,
  Target,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import questionsData from './data/questions.json';
import chaiBackdrop from './assets/chai-background.svg';
import { Question } from './types';
import { trackDisplayName } from './components/ui';
import { LocalProgressStorage, exportUpdatedMarkdown } from './storage/LocalProgressStorage';
import { EMPTY_STATE, Rating, UserProgressState } from './storage/ProgressStorage';
import { buildPriorityQueue, isDueForReview } from './utils/queue';
import {
  buildPathPlan,
  choosePathTrack,
  clearPathChoice,
  leafForCard,
  leafLabel,
  markCardOpened,
  markFrameWalked,
  pathIndexFor,
  PathLeaf,
  PathState,
  readPathState,
  writePathState,
} from './utils/path';
import { leafSteps, LeafSteps, StepId } from './utils/steps';
import { cardById } from './utils/cards';
import { PathStrip } from './components/Steps';
import { Home } from './components/home';
import { CoverageDrillFilter } from './components/CoverageTree';
import { DrillView } from './components/DrillView';
import { TopicMap } from './components/TopicMap';
import { QuestionDetail } from './components/QuestionDetail';
import { AddQuestionModal } from './components/AddQuestionModal';
import { SearchView } from './components/SearchView';
import { ConceptCardView, CoverageFocus } from './components/ConceptCardView';
import { ArcadeContext, ArcadeView } from './components/arcade/ArcadeView';
import { ArcadeSave, readSave, writeSave } from './arcade/state';

const questions = questionsData as Question[];
const storage = new LocalProgressStorage();
const pathIndex = pathIndexFor(questions);
const THEME_KEY = 'drill_arena_theme';

type Tab = 'dashboard' | 'drill' | 'topics' | 'arcade' | 'search';

const NAV: { id: Tab; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Home', Icon: LayoutDashboard },
  { id: 'drill', label: 'Drill', Icon: Target },
  { id: 'topics', label: 'Concepts', Icon: Network },
  { id: 'arcade', label: 'Arcade', Icon: Share2 },
  { id: 'search', label: 'Browse', Icon: Search },
];

function initialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === 'dark';
  } catch {
    /* ignore */
  }
  return true; // ChaiUI is dark by default
}

export default function App() {
  const [state, setState] = useState<UserProgressState>(EMPTY_STATE);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [dark, setDark] = useState(initialDark);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [cardId, setCardId] = useState<string | null>(null);
  const [coverageFocus, setCoverageFocus] = useState<CoverageFocus & { nonce: number }>({ nonce: 0 });
  const [toast, setToast] = useState<string | null>(null);

  const [trackFilter, setTrackFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [conceptFilter, setConceptFilter] = useState('');
  const [coverageGroup, setCoverageGroup] = useState('');
  const [coverageLeaf, setCoverageLeaf] = useState('');
  const [todaysTen, setTodaysTen] = useState(false);
  /** Continue: the current track's path queue (same rules as Today's 10, no limit of 10). */
  const [continuePath, setContinuePath] = useState(false);
  // Path hints (chosen track, cards opened, frames walked) live under their own key; never bank progress.
  const [pathState, setPathStateRaw] = useState<PathState>(readPathState);
  const setPath = useCallback((fn: (s: PathState) => PathState) => {
    setPathStateRaw((s) => {
      const next = fn(s);
      if (next !== s) writePathState(next);
      return next;
    });
  }, []);
  const [cardCtx, setCardCtx] = useState<{ leafId?: string; focus?: StepId }>({});
  const [arcadeCtx, setArcadeCtx] = useState<{ leafId: string; problemId: string } | null>(null);
  const [sessionNonce, setSessionNonce] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  // Arcade keeps its own versioned localStorage key; the bank's progress above is never touched by it.
  const [arcade, setArcadeState] = useState<ArcadeSave>(readSave);
  const [arcadeTitle, setArcadeTitle] = useState('Arcade');
  const setArcade = useCallback((fn: (s: ArcadeSave) => ArcadeSave) => {
    setArcadeState((s) => {
      const next = fn(s);
      writeSave(next);
      return next;
    });
  }, []);

  // Pinned pictures sit exactly under the sticky header, whatever its height.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--da-header-h', `${el.getBoundingClientRect().height}px`);
    set();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(set) : null;
    ro?.observe(el);
    window.addEventListener('resize', set);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', set);
    };
  }, []);

  // The header is transparent at the top and blurs only after scrolling (ChaiUI navbar).
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 0);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    storage.load().then(setState);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, [dark]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab, selectedKey, cardId]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const tracks = useMemo(() => Array.from(new Set(questions.map((q) => q.track))), []);
  const topicsByTrack = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const q of questions) {
      map[q.track] ??= [];
      if (!map[q.track].includes(q.topic)) map[q.track].push(q.topic);
    }
    return map;
  }, []);
  const allConcepts = useMemo(() => Array.from(new Set(questions.flatMap((q) => q.concepts))).sort(), []);
  const dueCount = useMemo(() => Object.values(state.records).filter((r) => isDueForReview(r)).length, [state.records]);

  const plan = useMemo(() => buildPathPlan(pathIndex, state.records, pathState, { limit: 10 }), [state.records, pathState]);
  const pathMode = todaysTen || continuePath;

  const priorityQueue = useMemo(() => {
    if (todaysTen || continuePath) {
      return buildPathPlan(pathIndex, state.records, pathState, { limit: todaysTen ? 10 : undefined }).items;
    }
    const base = buildPriorityQueue(questions, state.records, pathIndex).filter((q) => {
      if (trackFilter && q.track !== trackFilter) return false;
      if (topicFilter && q.topic !== topicFilter) return false;
      if (conceptFilter && !q.concepts.includes(conceptFilter)) return false;
      if (coverageGroup && q.coverage?.group !== coverageGroup) return false;
      if (coverageLeaf && q.coverage?.leaf !== coverageLeaf) return false;
      return true;
    });
    return base;
  }, [state.records, trackFilter, topicFilter, conceptFilter, coverageGroup, coverageLeaf, todaysTen, continuePath, pathState]);

  const sessionKey = `${trackFilter}|${topicFilter}|${conceptFilter}|${coverageGroup}|${coverageLeaf}|${todaysTen}|${continuePath}|${pathMode ? pathState.track ?? '' : ''}|${sessionNonce}`;

  const startDrill = (f?: CoverageDrillFilter) => {
    // Start here, Continue and a Coverage drill on a track make it the current track.
    if (f?.track) setPath((s) => choosePathTrack(s, f.track!));
    setContinuePath(Boolean(f?.continuePath));
    setArcadeCtx(null);
    setTrackFilter(f?.track ?? '');
    setTopicFilter(f?.topic ?? '');
    setConceptFilter(f?.concept ?? '');
    setCoverageGroup(f?.coverageGroup ?? '');
    setCoverageLeaf(f?.coverageLeaf ?? '');
    setTodaysTen(Boolean(f?.todaysTen) && !f?.continuePath);
    setSessionNonce((n) => n + 1);
    setSelectedKey(null);
    setCardId(null);
    setTab('drill');
  };

  const openCard = (id: string, leaf?: PathLeaf, focus?: StepId) => {
    setSelectedKey(null);
    setCardCtx({ leafId: leaf?.id, focus });
    setCardId(id);
  };
  const stepsOf = (leaf?: PathLeaf) => (leaf ? leafSteps(leaf, state.records, pathState, arcade) : undefined);
  const stepsForQuestion = (q: Question) => stepsOf(pathIndex.leafOf(q.key));
  const continueTrack = (track: string) => startDrill({ track, continuePath: true });
  const drillLeaf = (leaf: PathLeaf) => startDrill({ track: leaf.track, coverageGroup: leaf.group, coverageLeaf: leaf.leaf });
  const openArcadeFor = (leaf: PathLeaf, problemId: string) => {
    setSelectedKey(null);
    setCardId(null);
    setArcadeCtx({ leafId: leaf.id, problemId });
    setTab('arcade');
  };
  /** Read / Practice / Answer for a topic. Reading, walking the picture and Arcade never touch bank progress. */
  const doStep = (steps: LeafSteps, id: StepId) => {
    if (id === 'read' && steps.card) return openCard(steps.card.id, steps.leaf);
    if (id === 'practice') {
      if (steps.practiceKind === 'arcade' && steps.arcade) return openArcadeFor(steps.leaf, steps.arcade.id);
      if (steps.card) return openCard(steps.card.id, steps.leaf, 'practice');
    }
    return drillLeaf(steps.leaf);
  };
  const focusCoverage = (focus: CoverageFocus) => {
    setCardId(null);
    setSelectedKey(null);
    setCoverageFocus((f) => ({ ...focus, nonce: f.nonce + 1 }));
    setTab('dashboard');
  };

  const handleAttempt = async (key: string, answerText: string) => {
    setState(await storage.saveAttempt(key, answerText));
  };
  const handleRate = async (key: string, rating: Rating, answerText: string) => {
    setState(await storage.saveRating(key, rating, answerText));
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoking immediately can cancel the download in some browsers.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setState(await storage.importState(await file.text()));
      // The imported attempts decide the current track from now on.
      setPath(clearPathChoice);
      flash('Progress imported');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Import failed');
    }
  };

  const selectedQuestion = selectedKey ? questions.find((q) => q.key === selectedKey) ?? null : null;
  const goTab = (id: Tab) => {
    setSelectedKey(null);
    setCardId(null);
    setArcadeCtx(null);
    setTab(id);
  };

  const cardEntry = cardId ? cardById(cardId) : undefined;
  const cardLeaf = cardEntry
    ? (cardCtx.leafId && pathIndex.leaves.find((l) => l.id === cardCtx.leafId)) || leafForCard(pathIndex, state.records, cardEntry)
    : undefined;
  const cardSteps = stepsOf(cardLeaf);
  const arcadeLeaf = arcadeCtx ? pathIndex.leaves.find((l) => l.id === arcadeCtx.leafId) : undefined;
  const arcadeSteps = stepsOf(arcadeLeaf);
  const arcadeContext: ArcadeContext | null =
    arcadeCtx && arcadeLeaf && arcadeSteps
      ? {
          label: leafLabel(arcadeLeaf),
          problemId: arcadeCtx.problemId,
          steps: arcadeSteps,
          onBack: () => arcadeSteps.card && openCard(arcadeSteps.card.id, arcadeLeaf),
          onAnswer: () => drillLeaf(arcadeLeaf),
        }
      : null;
  const stripSteps = pathMode ? stepsOf(plan.frontier) : coverageLeaf ? stepsOf(pathIndex.leaves.find((l) => l.track === trackFilter && l.group === coverageGroup && l.leaf === coverageLeaf)) : undefined;
  const pathLabel = pathMode ? `${todaysTen ? "Today's 10" : 'Continue'} · ${plan.frontier ? leafLabel(plan.frontier) : ''}` : '';

  return (
    <div className="relative isolate min-h-screen overflow-x-clip lg:flex">
      <img src={chaiBackdrop} alt="" aria-hidden className="chai-backdrop" fetchPriority="high" decoding="async" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-canvas/30 px-4 py-6 backdrop-blur-sm lg:flex">
        <Brand />
        <nav className="mt-8 space-y-1" aria-label="Main">
          {NAV.map(({ id, label, Icon }) => {
            const active = tab === id && !selectedQuestion;
            return (
              <button
                key={id}
                type="button"
                onClick={() => goTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-200 ${
                  active ? 'bg-raised/60 text-brand-ink' : 'text-muted hover:text-chai'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
                {id === 'search' && <span className="ml-auto text-xs tabular-nums text-subtle">{questions.length}</span>}
                {id === 'drill' && dueCount > 0 && (
                  <span className="ml-auto rounded border border-warn/40 px-1.5 text-xs font-semibold tabular-nums text-warn-ink">{dueCount}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2">
          <button type="button" className="btn-primary w-full" onClick={() => startDrill({ todaysTen: true })}>
            <Zap className="h-4 w-4" /> Today's 10
          </button>
          <button type="button" className="btn-outline w-full" onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4" /> Add question
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 pb-24 lg:pb-12">
        {/* Top bar */}
        <header
          ref={headerRef}
          className={`sticky top-0 z-30 border-b transition-[background,backdrop-filter,border-color] duration-300 ${
            scrolled ? 'border-line bg-canvas/60 backdrop-blur-md' : 'border-transparent bg-transparent'
          }`}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="min-w-0 lg:hidden">
              <Brand compact />
            </div>
            <div className="hidden text-sm font-medium text-muted lg:block">
              {selectedQuestion ? 'Question' : cardId ? 'Read the idea' : tab === 'arcade' ? arcadeTitle : NAV.find((n) => n.id === tab)?.label}
            </div>
            <div className="flex items-center gap-2">
              {tab === 'arcade' && !selectedQuestion && !cardId && (
                <button
                  type="button"
                  onClick={() => setArcade((a) => ({ ...a, sound: !a.sound }))}
                  className="btn-ghost hidden min-w-[44px] px-0 sm:inline-flex"
                  aria-pressed={arcade.sound}
                  aria-label={arcade.sound ? 'Turn sound effects off' : 'Turn sound effects on'}
                  title="Sound effects (short sounds only)"
                >
                  {arcade.sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                </button>
              )}
              <span className="chip min-h-[32px] px-3 text-xs text-muted" title="Day streak">
                <Flame className="h-3.5 w-3.5 text-bad" aria-hidden />
                <span className="font-semibold tabular-nums text-ink">{state.streakDays}</span>
                <span className="hidden sm:inline">day streak</span>
              </span>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="btn-ghost min-w-[44px] px-0 lg:hidden"
                aria-label="Add question"
              >
                <Plus className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="btn-ghost min-w-[44px] px-0"
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto max-w-6xl px-4 pt-6 sm:px-8 sm:pt-8">
          {selectedQuestion ? (
            <QuestionDetail
              question={selectedQuestion}
              record={state.records[selectedQuestion.key]}
              onBack={() => setSelectedKey(null)}
              onAttempt={handleAttempt}
              onRate={handleRate}
              onReadIdea={openCard}
              steps={stepsForQuestion(selectedQuestion)}
              onStep={doStep}
            />
          ) : cardId ? (
            <ConceptCardView
              cardId={cardId}
              questions={questions}
              records={state.records}
              onAttempt={handleAttempt}
              onRate={handleRate}
              onBack={() => setCardId(null)}
              onCrumb={focusCoverage}
              onStartDrill={startDrill}
              steps={cardSteps}
              walked={pathState.frames[cardId]?.walked}
              focus={cardCtx.focus}
              onOpened={(id) => setPath((s) => markCardOpened(s, id))}
              onFrame={(id, i, total) => setPath((s) => markFrameWalked(s, id, i, total))}
              onPractice={(problemId) => {
                if (!cardLeaf) return;
                const pid = problemId ?? cardSteps?.arcade?.id;
                if (pid) openArcadeFor(cardLeaf, pid);
              }}
            />
          ) : tab === 'dashboard' ? (
            <div className="space-y-8">
              <Home
                questions={questions}
                records={state.records}
                streakDays={state.streakDays}
                onStartDrill={startDrill}
                onSelectQuestion={setSelectedKey}
                onReadIdea={openCard}
                coverageFocus={coverageFocus}
                path={pathIndex}
                pathState={pathState}
                plan={plan}
                arcade={arcade}
                onStep={doStep}
                onContinue={continueTrack}
                onGoTab={goTab}
              />
              <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">Back up and sync</h3>
                  <p className="text-sm text-muted">
                    Progress lives in this browser. Export it as JSON, or download QUESTION-BANK.md with your ratings and recounted totals.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={async () => {
                      // Loaded on demand: the raw bank is only needed for this download.
                      const { default: rawBankMd } = await import('../QUESTION-BANK.md?raw');
                      downloadFile(exportUpdatedMarkdown(rawBankMd, questions, state), 'QUESTION-BANK.md', 'text/markdown');
                    }}
                  >
                    <Download className="h-4 w-4" /> QUESTION-BANK.md
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={async () => downloadFile(await storage.exportState(), 'java-springboot-drill-arena-progress.json', 'application/json')}
                  >
                    <Download className="h-4 w-4" /> JSON
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4" /> Import
                  </button>
                  <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
                </div>
              </section>
            </div>
          ) : tab === 'drill' ? null : tab === 'arcade' ? (
            <ArcadeView save={arcade} setSave={setArcade} onTitle={setArcadeTitle} context={arcadeContext} />
          ) : tab === 'topics' ? (
            <TopicMap
              questions={questions}
              records={state.records}
              onDrillConcept={(concept) => startDrill({ concept })}
              onSelectQuestion={setSelectedKey}
              onReadIdea={openCard}
              onStartDrill={startDrill}
            />
          ) : (
            <SearchView questions={questions} records={state.records} onSelectQuestion={setSelectedKey} />
          )}
          {tab === 'drill' && (
            // Kept mounted while a question or a card is open, so the session keeps its place.
            <div className={selectedQuestion || cardId ? 'hidden' : ''}>
            <div className="space-y-5">
              {stripSteps && <PathStrip steps={stripSteps} onStep={(id) => doStep(stripSteps, id)} />}
              <div className="card flex flex-wrap items-center gap-2 p-3">
                <select
                  value={pathMode ? plan.track : trackFilter}
                  onChange={(e) => {
                    const t = e.target.value;
                    setTrackFilter(t);
                    setTopicFilter('');
                    // Picking a track in the Drill filter makes it the current track.
                    if (t) setPath((s) => choosePathTrack(s, t));
                    else {
                      setTodaysTen(false);
                      setContinuePath(false);
                    }
                  }}
                  aria-label="Filter by track"
                  className="field w-auto min-w-[140px] flex-1 sm:flex-none"
                >
                  <option value="">All tracks</option>
                  {tracks.map((t) => (
                    <option key={t} value={t}>
                      {trackDisplayName(t)}
                    </option>
                  ))}
                </select>
                <select
                  value={pathMode ? '' : topicFilter}
                  onChange={(e) => {
                    setTopicFilter(e.target.value);
                    setTodaysTen(false);
                    setContinuePath(false);
                  }}
                  aria-label="Filter by topic"
                  className="field w-auto min-w-[140px] flex-1 sm:max-w-[260px]"
                >
                  <option value="">All topics</option>
                  {(trackFilter ? topicsByTrack[trackFilter] ?? [] : Object.values(topicsByTrack).flat()).map((tp) => (
                    <option key={tp} value={tp}>
                      {tp}
                    </option>
                  ))}
                </select>
                <select
                  value={pathMode ? '' : conceptFilter}
                  onChange={(e) => {
                    setConceptFilter(e.target.value);
                    setTodaysTen(false);
                    setContinuePath(false);
                  }}
                  aria-label="Filter by concept"
                  className="field w-auto min-w-[140px] flex-1 sm:max-w-[240px]"
                >
                  <option value="">All concepts</option>
                  {allConcepts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const on = !todaysTen;
                    setTodaysTen(on);
                    setContinuePath(false);
                    if (on) {
                      setTopicFilter('');
                      setConceptFilter('');
                      setCoverageGroup('');
                      setCoverageLeaf('');
                    }
                  }}
                  aria-pressed={todaysTen}
                  className={`btn min-h-[44px] rounded-md border ${todaysTen ? 'border-brand/60 bg-raised/60 text-brand-ink' : 'border-line text-muted hover:text-ink'}`}
                >
                  <Zap className="h-4 w-4" /> Today's 10
                </button>
                {pathMode && (
                  <span className="min-w-0 basis-full text-xs text-muted sm:basis-auto" data-testid="path-label">
                    {pathLabel}
                    {plan.fellThrough && ` · ${trackDisplayName(plan.current)} is clear`}
                  </span>
                )}
              </div>
              <DrillView
                queue={priorityQueue}
                sessionKey={sessionKey}
                records={state.records}
                onAttempt={handleAttempt}
                onRate={handleRate}
                onSelectQuestion={setSelectedKey}
                onReadIdea={openCard}
                stepsFor={stepsForQuestion}
                onStep={doStep}
              />
            </div>
            </div>
          )}
        </main>
      </div>

      {/* Bottom tab bar (mobile) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="Main"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {NAV.map(({ id, label, Icon }) => {
            const active = tab === id && !selectedQuestion;
            return (
              <button
                key={id}
                type="button"
                onClick={() => goTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  active ? 'text-brand-ink' : 'text-subtle hover:text-chai'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
                {id === 'drill' && dueCount > 0 && (
                  <span className="absolute right-[22%] top-2 h-2 w-2 rounded-full bg-warn" aria-label={`${dueCount} due`} />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {showAddModal && (
        <AddQuestionModal tracks={tracks} topicsByTrack={topicsByTrack} onClose={() => setShowAddModal(false)} />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 animate-fade-up rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink lg:bottom-8"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

const Brand: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className={`flex min-w-0 items-center ${compact ? 'gap-2' : 'gap-2.5'}`}>
    <img
      src={`${import.meta.env.BASE_URL}icon.svg`}
      alt=""
      className={`shrink-0 rounded-lg ${compact ? 'h-8 w-8' : 'h-9 w-9'}`}
    />
    <div className="min-w-0 leading-tight">
      <div
        className={`font-brand font-medium tracking-tight ${
          compact ? 'text-[12px] leading-[1.2]' : 'text-sm leading-snug'
        }`}
      >
        Java-SpringBoot-<br />Drill-Arena
      </div>
      {!compact && (
        <div className="mt-0.5 flex items-center gap-1 text-xs text-muted">
          <BookOpenCheck className="h-3 w-3 shrink-0" aria-hidden /> Read. Practice. Answer.
        </div>
      )}
    </div>
  </div>
);
