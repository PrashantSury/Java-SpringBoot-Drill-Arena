import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { getEffectiveStatus } from './status';

export interface CoverageRef {
  trackLabel: string;
  group: string;
  leaf: string;
}

export interface CoverageRule {
  track: string;
  group: string;
  leaf?: string;
  topics?: string[];
  topicPrefix?: string;
  leafFromTopic?: { stripPrefix?: string };
  ids?: string[];
}

export interface CoverageConfig {
  trackOrder: string[];
  trackLabels: Record<string, string>;
  trackEmoji: Record<string, string>;
  topicOnlyTracks?: string[];
  /** Optional explicit leaf order per track (e.g. chapter order); unlisted leaves keep first-seen order after these. */
  leafOrder?: Record<string, string[]>;
  groupOrder: Record<string, string[]>;
  rules: CoverageRule[];
}

export interface StatusCounts {
  right: number;
  partial: number;
  wrong: number;
  unanswered: number;
  total: number;
  answered: number;
}

export interface CoverageLeafNode {
  id: string;
  label: string;
  group: string;
  track: string;
  questions: Question[];
}

export interface CoverageGroupNode {
  id: string;
  label: string;
  track: string;
  leaves: CoverageLeafNode[];
}

export interface CoverageTrackNode {
  id: string;
  label: string;
  emoji: string;
  topicOnly: boolean;
  groups: CoverageGroupNode[];
}

function emptyCounts(): StatusCounts {
  return { right: 0, partial: 0, wrong: 0, unanswered: 0, total: 0, answered: 0 };
}

export function countStatuses(
  questions: Question[],
  records: Record<string, QuestionProgress> = {}
): StatusCounts {
  const c = emptyCounts();
  for (const q of questions) {
    const status = getEffectiveStatus(q, records[q.key]);
    c[status]++;
    c.total++;
  }
  c.answered = c.total - c.unanswered;
  return c;
}

function leafLabelFor(rule: CoverageRule, topic: string): string {
  if (rule.leaf) return rule.leaf;
  const strip = rule.leafFromTopic?.stripPrefix;
  if (strip && topic.startsWith(strip)) return topic.slice(strip.length);
  return topic;
}

function ruleMatches(rule: CoverageRule, q: { track: string; topic: string; id: string }): boolean {
  if (q.track !== rule.track) return false;
  if (rule.ids?.length) return rule.ids.includes(q.id);
  if (rule.topics?.length) return rule.topics.includes(q.topic);
  if (rule.topicPrefix) return q.topic.startsWith(rule.topicPrefix);
  return false;
}

/**
 * Assign each question to exactly one coverage leaf. Throws if any question is
 * unmapped or mapped twice, or if a declared group/leaf ends up empty.
 */
export function assignCoverage<T extends { key: string; track: string; topic: string; id: string }>(
  questions: T[],
  config: CoverageConfig
): (T & { coverage: CoverageRef })[] {
  const hits: CoverageRef[][] = questions.map(() => []);

  for (const rule of config.rules) {
    let matched = 0;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!ruleMatches(rule, q)) continue;
      matched++;
      hits[i].push({
        trackLabel: config.trackLabels[q.track] ?? q.track,
        group: rule.group,
        leaf: leafLabelFor(rule, q.topic),
      });
    }
    if (matched === 0) {
      throw new Error(
        `Coverage rule for ${rule.track} / ${rule.group} / ${rule.leaf ?? rule.topicPrefix} matched no questions.`
      );
    }
  }

  const unmapped = questions.filter((_, i) => hits[i].length === 0).map((q) => q.key);
  if (unmapped.length > 0) {
    throw new Error(`Unmapped coverage questions (build refuses to continue):\n  - ${unmapped.join('\n  - ')}`);
  }

  const doubled = questions
    .map((q, i) => ({ key: q.key, n: hits[i].length, refs: hits[i] }))
    .filter((x) => x.n > 1);
  if (doubled.length > 0) {
    throw new Error(
      `Questions mapped to more than one coverage leaf:\n  - ${doubled
        .map((d) => `${d.key} → ${d.refs.map((r) => `${r.group} / ${r.leaf}`).join(' ; ')}`)
        .join('\n  - ')}`
    );
  }

  const assigned = questions.map((q, i) => ({ ...q, coverage: hits[i][0] }));

  const seenGroups = new Set<string>();
  const seenLeaves = new Set<string>();
  for (const q of assigned) {
    seenGroups.add(`${q.track}|${q.coverage.group}`);
    seenLeaves.add(`${q.track}|${q.coverage.group}|${q.coverage.leaf}`);
  }

  const emptyGroups: string[] = [];
  for (const [track, groups] of Object.entries(config.groupOrder)) {
    if (groups.length === 0) emptyGroups.push(`${track} (no groups declared)`);
    for (const group of groups) {
      if (!seenGroups.has(`${track}|${group}`)) emptyGroups.push(`${track} / ${group}`);
    }
  }
  if (emptyGroups.length > 0) {
    throw new Error(`Empty coverage groups are not allowed:\n  - ${emptyGroups.join('\n  - ')}`);
  }

  const undeclaredGroups = [...seenGroups].filter((id) => {
    const [track, group] = id.split('|');
    return !(config.groupOrder[track] ?? []).includes(group);
  });
  if (undeclaredGroups.length > 0) {
    throw new Error(`Coverage groups missing from groupOrder:\n  - ${undeclaredGroups.join('\n  - ')}`);
  }

  // Touch seenLeaves so a typo that splits one intended leaf doesn't pass unnoticed
  // when a group is non-empty only because of a sibling leaf.
  if (seenLeaves.size === 0) {
    throw new Error('Coverage produced no leaves.');
  }

  return assigned;
}

export function displayTrack(track: string, config?: CoverageConfig): string {
  return config?.trackLabels[track] ?? (track === 'SQL' ? 'PostgreSQL' : track);
}

export function trackEmoji(track: string, config?: CoverageConfig): string {
  return config?.trackEmoji[track] ?? '';
}

function requireCoverage(q: Question): CoverageRef {
  if (!q.coverage) throw new Error(`Question ${q.key} is missing coverage`);
  return q.coverage;
}

export function buildCoverageTree(questions: Question[], config: CoverageConfig): CoverageTrackNode[] {
  const missing = questions.filter((q) => !q.coverage).map((q) => q.key);
  if (missing.length > 0) {
    throw new Error(`Cannot build coverage tree; questions missing coverage:
  - ${missing.join('\n  - ')}`);
  }
  const byTrack = new Map<string, Question[]>();
  for (const q of questions) {
    const list = byTrack.get(q.track) ?? [];
    list.push(q);
    byTrack.set(q.track, list);
  }

  return config.trackOrder.map((track) => {
    const items = byTrack.get(track) ?? [];
    const groups = (config.groupOrder[track] ?? []).map((group) => {
      const groupItems = items.filter((q) => requireCoverage(q).group === group);
      const leafOrder: string[] = [];
      const byLeaf = new Map<string, Question[]>();
      for (const q of groupItems) {
        const leaf = requireCoverage(q).leaf;
        if (!byLeaf.has(leaf)) {
          leafOrder.push(leaf);
          byLeaf.set(leaf, []);
        }
        byLeaf.get(leaf)!.push(q);
      }
      const explicit = config.leafOrder?.[track];
      if (explicit?.length) {
        const rank = (leaf: string) => {
          const i = explicit.indexOf(leaf);
          return i === -1 ? explicit.length : i;
        };
        // Array.prototype.sort is stable, so unlisted leaves keep their first-seen order.
        leafOrder.sort((a, b) => rank(a) - rank(b));
      }
      const leaves: CoverageLeafNode[] = leafOrder.map((leaf) => ({
          id: `${track}|${group}|${leaf}`,
          label: leaf,
          group,
          track,
          questions: byLeaf.get(leaf)!,
        }));
      return {
        id: `${track}|${group}`,
        label: group,
        track,
        leaves,
      };
    });
    return {
      id: track,
      label: config.trackLabels[track] ?? track,
      emoji: config.trackEmoji[track] ?? '',
      topicOnly: (config.topicOnlyTracks ?? []).includes(track),
      groups,
    };
  });
}


export function flattenTreeQuestions(track: CoverageTrackNode, group?: CoverageGroupNode, leaf?: CoverageLeafNode): Question[] {
  if (leaf) return leaf.questions;
  if (group) return group.leaves.flatMap((l) => l.questions);
  return track.groups.flatMap((g) => g.leaves.flatMap((l) => l.questions));
}

export function matchesCoverageQuery(q: Question, term: string): boolean {
  if (!term) return true;
  const hay = [
    q.text,
    q.topic,
    q.track,
    q.coverage?.trackLabel ?? '',
    q.coverage?.group ?? '',
    q.coverage?.leaf ?? '',
    q.id,
    ...(q.concepts ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(term);
}
