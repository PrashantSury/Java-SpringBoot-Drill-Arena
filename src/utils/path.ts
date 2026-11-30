/**
 * The beginner-to-advanced path: one order for every question, taken from config/coverage.json
 * (trackOrder → groupOrder → leaf order from the coverage tree → question id), and the Today's 10
 * that follows it. Nothing here writes bank progress; the small path key only stores UI hints
 * (which track you chose, which cards you opened, which picture frames you walked).
 */
import coverageConfig from '../../config/coverage.json';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { buildCoverageTree, CoverageConfig } from './coverage';
import { getEffectiveStatus, isDueForReview } from './status';
import { hasAttempted } from './gating';

export const PATH_CONFIG = coverageConfig as CoverageConfig;

// ---------------------------------------------------------------- path order

export interface PathLeaf {
  /** Position of the leaf in its track (0-based). */
  index: number;
  id: string;
  track: string;
  trackLabel: string;
  group: string;
  leaf: string;
  /** Questions of this leaf in path order. */
  questions: Question[];
}

export interface PathIndex {
  tracks: string[];
  leaves: PathLeaf[];
  byTrack: Map<string, PathLeaf[]>;
  leafOf(key: string): PathLeaf | undefined;
  /** Global path position; questions outside the path sort last. */
  rank(key: string): number;
  compare(a: Question, b: Question): number;
}

/** Question ids in natural order: C1 < C2 < F1 < Q2 < Q10. */
export function compareIds(a: string, b: string): number {
  return a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

export function buildPathIndex(questions: Question[], config: CoverageConfig = PATH_CONFIG): PathIndex {
  const covered = questions.filter((q) => q.coverage && config.trackOrder.includes(q.track));
  const tree = buildCoverageTree(covered, config);
  const leaves: PathLeaf[] = [];
  const byTrack = new Map<string, PathLeaf[]>();
  const leafByKey = new Map<string, PathLeaf>();
  const rankByKey = new Map<string, number>();
  let n = 0;
  for (const track of tree) {
    const list: PathLeaf[] = [];
    for (const group of track.groups) {
      for (const leaf of group.leaves) {
        const qs = [...leaf.questions].sort((a, b) => compareIds(a.id, b.id) || a.key.localeCompare(b.key));
        const node: PathLeaf = {
          index: list.length,
          id: leaf.id,
          track: track.id,
          trackLabel: track.label,
          group: group.label,
          leaf: leaf.label,
          questions: qs,
        };
        list.push(node);
        leaves.push(node);
        for (const q of qs) {
          leafByKey.set(q.key, node);
          rankByKey.set(q.key, n++);
        }
      }
    }
    byTrack.set(track.id, list);
  }
  const rank = (key: string) => rankByKey.get(key) ?? Number.MAX_SAFE_INTEGER;
  return {
    tracks: [...config.trackOrder],
    leaves,
    byTrack,
    leafOf: (key) => leafByKey.get(key),
    rank,
    compare: (a, b) => {
      const d = rank(a.key) - rank(b.key);
      if (d !== 0) return d;
      // Both outside the path (e.g. a question added after the build): stable, readable fallback.
      return `${a.track}|${a.topic}`.localeCompare(`${b.track}|${b.topic}`) || compareIds(a.id, b.id);
    },
  };
}

const cache = new WeakMap<Question[], PathIndex>();
export function pathIndexFor(questions: Question[]): PathIndex {
  let p = cache.get(questions);
  if (!p) {
    p = buildPathIndex(questions);
    cache.set(questions, p);
  }
  return p;
}

// ---------------------------------------------------------------- the path key (UI hints only)

export const PATH_KEY = 'drill_arena_path_v1';

export interface PathState {
  v: 1;
  /** Track picked with Start here / Continue / a Coverage drill / the Drill track filter. */
  track?: string;
  chosenAt?: string;
  /** Concept cards opened (card id → ISO time). A hint for the Read step; never an attempt. */
  opened: Record<string, string>;
  /** "Walk the picture" frames seen per card. A hint for the Practice step; never an attempt. */
  frames: Record<string, { walked: number[]; total: number }>;
}

export const emptyPathState = (): PathState => ({ v: 1, opened: {}, frames: {} });

export function parsePathState(raw: string | null): PathState {
  if (!raw) return emptyPathState();
  try {
    const p = JSON.parse(raw) as Partial<PathState>;
    if (!p || typeof p !== 'object') return emptyPathState();
    const out = emptyPathState();
    if (typeof p.track === 'string') out.track = p.track;
    if (typeof p.chosenAt === 'string') out.chosenAt = p.chosenAt;
    if (p.opened && typeof p.opened === 'object') {
      for (const [k, v] of Object.entries(p.opened)) if (typeof v === 'string') out.opened[k] = v;
    }
    if (p.frames && typeof p.frames === 'object') {
      for (const [k, v] of Object.entries(p.frames)) {
        if (v && Array.isArray(v.walked) && typeof v.total === 'number') {
          out.frames[k] = { walked: v.walked.filter((i) => Number.isInteger(i)), total: v.total };
        }
      }
    }
    return out;
  } catch {
    return emptyPathState();
  }
}

export function choosePathTrack(s: PathState, track: string, now = new Date()): PathState {
  return { ...s, track, chosenAt: now.toISOString() };
}

export function markCardOpened(s: PathState, cardId: string, now = new Date()): PathState {
  return { ...s, opened: { ...s.opened, [cardId]: now.toISOString() } };
}

export function markFrameWalked(s: PathState, cardId: string, frame: number, total: number): PathState {
  const prev = s.frames[cardId];
  if (prev && prev.total === total && prev.walked.includes(frame)) return s;
  const walked = Array.from(new Set([...(prev?.walked ?? []), frame])).filter((i) => i >= 0 && i < total).sort((a, b) => a - b);
  return { ...s, frames: { ...s.frames, [cardId]: { walked, total } } };
}

/** After an import the imported attempts decide the current track; the old choice is dropped. */
export function clearPathChoice(s: PathState): PathState {
  const { track: _t, chosenAt: _c, ...rest } = s;
  return { ...rest };
}

export function framesWalkedAll(s: PathState, cardId: string): boolean {
  const f = s.frames[cardId];
  return Boolean(f && f.total > 0 && f.walked.length >= f.total);
}

// ---------------------------------------------------------------- current track, frontier, Today's 10

/** Last time a record was touched: its first attempt or its latest rating, whichever is later. */
export function lastActivity(rec?: QuestionProgress): number {
  if (!rec) return 0;
  const a = rec.attemptedAt ? Date.parse(rec.attemptedAt) : 0;
  const r = rec.lastReviewedAt ? Date.parse(rec.lastReviewedAt) : 0;
  return Math.max(Number.isNaN(a) ? 0 : a, Number.isNaN(r) ? 0 : r);
}

/**
 * The track you are on: the track of your most recent attempt, unless you picked a track
 * (Start here, Continue, a Coverage drill, the Drill filter) after that. With neither, DSA.
 */
export function currentTrack(path: PathIndex, records: Record<string, QuestionProgress>, state?: PathState): string {
  let best = 0;
  let bestTrack: string | undefined;
  for (const rec of Object.values(records)) {
    if (!hasAttempted(rec)) continue;
    const leaf = path.leafOf(rec.key);
    if (!leaf) continue;
    const t = lastActivity(rec);
    if (t >= best) {
      best = t;
      bestTrack = leaf.track;
    }
  }
  const chosen = state?.track && path.byTrack.has(state.track) ? state.track : undefined;
  const chosenAt = state?.chosenAt ? Date.parse(state.chosenAt) : 0;
  if (chosen && (!bestTrack || chosenAt >= best)) return chosen;
  return bestTrack ?? chosen ?? path.tracks[0] ?? 'DSA';
}

export type ReviewKind = 'wrong' | 'due' | 'partial';

export function reviewKind(q: Question, rec: QuestionProgress | undefined, now: Date): ReviewKind | null {
  const status = getEffectiveStatus(q, rec);
  if (status === 'wrong') return 'wrong';
  if (rec && isDueForReview(rec, now)) return 'due';
  if (status === 'partial') return 'partial';
  return null;
}
const KIND_RANK: Record<ReviewKind, number> = { wrong: 0, due: 1, partial: 2 };

/** First leaf with an unanswered question; the last leaf when every question was attempted. */
export function frontierOf(path: PathIndex, records: Record<string, QuestionProgress>, track: string): PathLeaf | undefined {
  const leaves = path.byTrack.get(track) ?? [];
  return (
    leaves.find((l) => l.questions.some((q) => getEffectiveStatus(q, records[q.key]) === 'unanswered')) ??
    leaves[leaves.length - 1]
  );
}

export interface TrackQueue {
  track: string;
  frontier?: PathLeaf;
  review: Question[];
  fresh: Question[];
  items: Question[];
}

/**
 * One track's path queue. Reviews: wrong, then due, then partial (path order) at or before the
 * frontier, plus anything already attempted further on. Then unanswered from the frontier forward.
 */
export function buildTrackQueue(
  path: PathIndex,
  records: Record<string, QuestionProgress>,
  track: string,
  now: Date = new Date()
): TrackQueue {
  const leaves = path.byTrack.get(track) ?? [];
  const frontier = frontierOf(path, records, track);
  const fi = frontier?.index ?? -1;
  const review: { q: Question; k: number }[] = [];
  const fresh: Question[] = [];
  for (const leaf of leaves) {
    for (const q of leaf.questions) {
      const rec = records[q.key];
      const kind = reviewKind(q, rec, now);
      if (kind) {
        if (leaf.index <= fi || hasAttempted(rec)) review.push({ q, k: KIND_RANK[kind] });
        continue;
      }
      if (leaf.index >= fi && getEffectiveStatus(q, rec) === 'unanswered') fresh.push(q);
    }
  }
  review.sort((a, b) => a.k - b.k || path.rank(a.q.key) - path.rank(b.q.key));
  const r = review.map((x) => x.q);
  return { track, frontier, review: r, fresh, items: [...r, ...fresh] };
}

export interface PathPlan {
  /** The track you are on (see currentTrack). */
  current: string;
  /** The track the items come from: the current one, or the next one with work when it is clear. */
  track: string;
  fellThrough: boolean;
  frontier?: PathLeaf;
  items: Question[];
}

/**
 * Today's 10 (or Continue, with no limit): the current track only, never padded from another track.
 * Only when the current track has nothing left does it move to the next track in trackOrder
 * that has work, wrapping from the last track back to the first.
 */
export function buildPathPlan(
  path: PathIndex,
  records: Record<string, QuestionProgress>,
  state?: PathState,
  opts: { limit?: number; now?: Date } = {}
): PathPlan {
  const now = opts.now ?? new Date();
  const limit = opts.limit ?? Infinity;
  const current = currentTrack(path, records, state);
  const order = path.tracks;
  const start = Math.max(0, order.indexOf(current));
  for (let k = 0; k < order.length; k++) {
    const t = order[(start + k) % order.length];
    const tq = buildTrackQueue(path, records, t, now);
    if (tq.items.length > 0) {
      return { current, track: t, fellThrough: k > 0, frontier: tq.frontier, items: tq.items.slice(0, limit) };
    }
  }
  return { current, track: current, fellThrough: false, frontier: frontierOf(path, records, current), items: [] };
}

export function buildTodaysTen(
  questions: Question[],
  records: Record<string, QuestionProgress>,
  state?: PathState,
  now: Date = new Date(),
  path: PathIndex = pathIndexFor(questions)
): PathPlan {
  return buildPathPlan(path, records, state, { limit: 10, now });
}

// ---------------------------------------------------------------- labels

/** "PG Ch 1 — Setup & tools" → "Ch 1"; "Chapter 3 — beans / singleton" → "Ch 3"; others unchanged. */
export function leafShortLabel(leaf: string): string {
  const pg = leaf.match(/^PG Ch (\d+) — /);
  if (pg) return `Ch ${pg[1]}`;
  const ch = leaf.match(/^Chapter (\d+) — /);
  if (ch) return `Ch ${ch[1]}`;
  return leaf;
}

/** "PostgreSQL · Beginner · Ch 1" */
export function leafLabel(leaf?: PathLeaf): string {
  if (!leaf) return '';
  return [leaf.trackLabel, leaf.group, leafShortLabel(leaf.leaf)].join(' · ');
}

/** "PostgreSQL · Beginner · Ch 1 of 32", or "DSA · Arrays & Hashing · Contains Duplicate · 1 of 100". */
export function pathPositionLabel(path: PathIndex, leaf?: PathLeaf): string {
  if (!leaf) return '';
  const all = path.byTrack.get(leaf.track) ?? [];
  const short = leafShortLabel(leaf.leaf);
  if (short !== leaf.leaf) {
    const chapters = all.filter((l) => leafShortLabel(l.leaf) !== l.leaf).length;
    return `${leaf.trackLabel} · ${leaf.group} · ${short} of ${chapters}`;
  }
  const n = all.length;
  return `${leaf.trackLabel} · ${leaf.group} · ${leaf.leaf} · ${leaf.index + 1} of ${n}`;
}

// ---------------------------------------------------------------- browser storage for the path key

export function readPathState(): PathState {
  try {
    return parsePathState(globalThis.localStorage?.getItem(PATH_KEY) ?? null);
  } catch {
    return emptyPathState();
  }
}

export function writePathState(s: PathState) {
  try {
    globalThis.localStorage?.setItem(PATH_KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: hints stay in memory for this visit */
  }
}

/** The leaf a card speaks for: its own chapter, or the first unfinished leaf of its group. */
export function leafForCard(
  path: PathIndex,
  records: Record<string, QuestionProgress>,
  entry: { track: string; group: string; leaf?: string }
): PathLeaf | undefined {
  const leaves = (path.byTrack.get(entry.track) ?? []).filter((l) => l.group === entry.group);
  if (entry.leaf) return leaves.find((l) => l.leaf === entry.leaf);
  return leaves.find((l) => l.questions.some((q) => getEffectiveStatus(q, records[q.key]) === 'unanswered')) ?? leaves[0];
}
