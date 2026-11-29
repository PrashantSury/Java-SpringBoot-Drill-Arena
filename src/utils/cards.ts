import cardIndexData from '../content/cardIndex.json';
import type { CardIndexEntry, ConceptCard } from '../content/types';

export const CARD_INDEX = cardIndexData as CardIndexEntry[];

const byId = new Map(CARD_INDEX.map((c) => [c.id, c]));
const byGroup = new Map<string, CardIndexEntry>();
const byLeaf = new Map<string, CardIndexEntry>();
const byConcept = new Map<string, CardIndexEntry>();
for (const c of CARD_INDEX) {
  if (c.leaf) byLeaf.set(`${c.track}|${c.group}|${c.leaf}`, c);
  else byGroup.set(`${c.track}|${c.group}`, c);
  for (const name of c.concepts) byConcept.set(name, c);
}

export function cardById(id: string): CardIndexEntry | undefined {
  return byId.get(id);
}

/** The card for a coverage group (DSA/Buggy patterns, Course Practice, Bank Project). */
export function cardForGroup(track: string, group: string): CardIndexEntry | undefined {
  return byGroup.get(`${track}|${group}`);
}

/** The card for a coverage leaf: a chapter card if there is one, else the group's card. */
export function cardForLeaf(track: string, group: string, leaf: string): CardIndexEntry | undefined {
  return byLeaf.get(`${track}|${group}|${leaf}`) ?? byGroup.get(`${track}|${group}`);
}

export function cardForConcept(concept: string): CardIndexEntry | undefined {
  return byConcept.get(concept);
}

/** The card that teaches the idea behind a question, via its coverage position. */
export function cardForQuestion(q: { track: string; coverage?: { group: string; leaf: string } }): CardIndexEntry | undefined {
  if (!q.coverage) return undefined;
  return cardForLeaf(q.track, q.coverage.group, q.coverage.leaf);
}

const loaders: Record<CardIndexEntry['file'], () => Promise<{ default: unknown }>> = {
  dsa: () => import('../content/cards/dsa.json'),
  buggy: () => import('../content/cards/buggy.json'),
  spring: () => import('../content/cards/spring.json'),
  sql: () => import('../content/cards/sql.json'),
  concept: () => import('../content/cards/concept.json'),
};
const cache = new Map<string, Promise<Record<string, ConceptCard>>>();

/** Loads one card's content. Each track's cards are a separate chunk, fetched only when a card opens. */
export async function loadCard(id: string): Promise<ConceptCard | undefined> {
  const entry = byId.get(id);
  if (!entry) return undefined;
  let file = cache.get(entry.file);
  if (!file) {
    file = loaders[entry.file]().then((m) => m.default as Record<string, ConceptCard>);
    file.catch(() => cache.delete(entry.file));
    cache.set(entry.file, file);
  }
  return (await file)[id];
}

/**
 * Bank questions (not the card's own checks) that this card explains and the user hasn't tried yet.
 * Same track and coverage position; a DSA pattern card also counts the Buggy snippets of that pattern.
 */
export function unattemptedForCard(
  entry: CardIndexEntry,
  questions: { key: string; track: string; topic: string; coverage?: { group: string; leaf: string } }[],
  attempted: (key: string) => boolean
): { total: number; byTrack: Record<string, number> } {
  const byTrack: Record<string, number> = {};
  let total = 0;
  for (const q of questions) {
    if (!q.coverage || q.topic.startsWith('Concept checks')) continue;
    const sameTrack = q.track === entry.track;
    const buggyTwin = entry.track === 'DSA' && q.track === 'Buggy';
    if (!sameTrack && !buggyTwin) continue;
    if (q.coverage.group !== entry.group) continue;
    if (entry.leaf && q.coverage.leaf !== entry.leaf) continue;
    if (attempted(q.key)) continue;
    byTrack[q.track] = (byTrack[q.track] ?? 0) + 1;
    total++;
  }
  return { total, byTrack };
}
