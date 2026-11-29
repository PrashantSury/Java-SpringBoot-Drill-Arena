import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cleanTopicHeading,
  isSeparatorRow,
  normalizeTrack,
  splitTableRow,
} from '../src/shared/bankFormat';
import { assignCoverage, CoverageConfig, CoverageRef } from '../src/utils/coverage';

export { normalizeTrack, splitTableRow };

export type QuestionStatus = 'right' | 'partial' | 'wrong' | 'unanswered';

export interface ParsedQuestion {
  key: string;
  track: string;
  topic: string;
  id: string;
  text: string;
  firstAsked: string;
  repeated: string;
  status: QuestionStatus;
  statusNote: string;
  score: string | null;
  concepts: string[];
  options: { label: string; text: string }[] | null;
  answer?: string;
  explanation?: string;
  /** Code block shown with every question of its topic (a fenced block right under the `###` heading). */
  snippet?: string;
  coverage?: CoverageRef;
}

export interface TrackSummary {
  right: number;
  partial: number;
  wrong: number;
  unanswered: number;
  total: number;
}

const EMOJI_TO_STATUS: Record<string, QuestionStatus> = {
  '✅': 'right',
  '🔶': 'partial',
  '❌': 'wrong',
  '⬜': 'unanswered',
};

export function parseStatusCell(cell: string): {
  status: QuestionStatus;
  statusNote: string;
  score: string | null;
} {
  const trimmed = cell.trim();
  const firstSymbol = Array.from(trimmed)[0] ?? '';
  const status = EMOJI_TO_STATUS[firstSymbol];

  if (!status) {
    throw new Error(`Unknown status emoji in cell: "${cell}"`);
  }

  const statusNote = trimmed.slice(firstSymbol.length).trim();
  const scoreMatch = statusNote.match(/\b(\d+\s*\/\s*\d+)\b/);
  const score = scoreMatch ? scoreMatch[1].replace(/\s+/g, '') : null;

  return { status, statusNote, score };
}

export function extractMcqOptions(
  questionText: string
): { cleanText: string; options: { label: string; text: string }[] | null } {
  if (questionText.includes('___')) {
    return { cleanText: questionText, options: null };
  }

  const splitPattern = /\s+(?=(?:[A-D]\.|\([a-dA-D]\))\s)/;
  const parts = questionText.split(splitPattern);

  if (parts.length < 3) {
    return { cleanText: questionText, options: null };
  }

  const stem = parts[0].trim();
  const rawOptions = parts.slice(1);
  const options: { label: string; text: string }[] = [];

  for (const raw of rawOptions) {
    const cleaned = raw.replace(/\s*·\s*$/, '').trim();
    const match = cleaned.match(/^(?:([A-D])\.|\(([a-dA-D])\))\s+(.+)$/);
    if (!match) {
      return { cleanText: questionText, options: null };
    }
    const label = (match[1] || match[2]).toUpperCase();
    options.push({ label, text: match[3].trim() });
  }

  return { cleanText: stem, options };
}

export function assignConcepts(
  text: string,
  topic: string,
  conceptConfig: Record<string, string[]>
): string[] {
  const haystack = `${topic} ${text}`.toLowerCase();
  const matched: string[] = [];

  for (const [conceptName, keywords] of Object.entries(conceptConfig)) {
    if (keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      matched.push(conceptName);
    }
  }

  return matched.length > 0 ? matched : ['General Fundamentals'];
}

export type SidecarMap = Record<string, { answer?: string; explanation?: string; source?: string }>;

/**
 * Parses one sidecar file. Each `## Track|Topic|ID` heading starts an entry; an optional
 * `### Answer` heading precedes the answer and `### Explanation` starts the explanation.
 * Fenced code blocks are respected, so a `## ` line inside a code fence is not a heading.
 */
export function parseSidecarMarkdown(content: string, source = 'inline'): SidecarMap {
  const map: SidecarMap = {};
  const lines = content.split(/\r?\n/);
  let key: string | null = null;
  let buffer: string[] = [];
  let inFence = false;

  const flush = () => {
    if (key === null) return;
    const body = buffer.join('\n').trim();
    const [answerPart, explanationPart] = body.split(/^###\s+Explanation\s*$/im);
    const answer = answerPart.replace(/^###\s+Answer\s*$/im, '').trim();
    const explanation = explanationPart?.trim();
    if (map[key]) {
      throw new Error(`Duplicate sidecar answer for "${key}" in ${source}`);
    }
    map[key] = {
      answer: answer || undefined,
      explanation: explanation || undefined,
      source,
    };
  };

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const heading = !inFence ? line.match(/^##\s+(.+?)\s*$/) : null;
    if (heading) {
      flush();
      key = heading[1];
      buffer = [];
      continue;
    }
    if (key !== null) buffer.push(line);
  }
  flush();
  return map;
}

export function parseSidecarAnswers(sidecarDir: string): SidecarMap {
  const map: SidecarMap = {};
  if (!fs.existsSync(sidecarDir)) return map;

  for (const file of fs.readdirSync(sidecarDir).sort()) {
    if (!file.endsWith('.md') || file.toLowerCase() === 'readme.md') continue;
    const content = fs.readFileSync(path.join(sidecarDir, file), 'utf-8');
    const parsed = parseSidecarMarkdown(content, file);
    for (const [key, value] of Object.entries(parsed)) {
      if (map[key]) {
        throw new Error(`Duplicate sidecar answer for "${key}" in ${file} and ${map[key].source}`);
      }
      map[key] = value;
    }
  }
  return map;
}

export function parseQuestionBank(
  markdown: string,
  conceptConfig: Record<string, string[]>,
  sidecarAnswers: SidecarMap = {},
  options: { strictSidecar?: boolean; coverage?: CoverageConfig } = {}
): {
  questions: ParsedQuestion[];
  countsByTrack: Record<string, TrackSummary>;
} {
  const lines = markdown.split(/\r?\n/);
  const expectedSummary: Record<string, TrackSummary> = {};
  const questions: ParsedQuestion[] = [];
  const seenKeys = new Set<string>();

  let section: 'none' | 'summary' | 'track' = 'none';
  let currentTrack = '';
  let currentTopic = '';
  let topicSnippet: string | undefined;
  let fence: string[] | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // A fenced code block inside a topic becomes that topic's snippet. Lines inside a fence are never rows or headings.
    if (section === 'track' && line.startsWith('```')) {
      if (fence === null) {
        fence = [lines[i]];
      } else {
        fence.push(lines[i]);
        topicSnippet = fence.join('\n');
        fence = null;
      }
      continue;
    }
    if (fence !== null) {
      fence.push(lines[i]);
      continue;
    }

    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim();
      if (heading === 'Summary') {
        section = 'summary';
        continue;
      }
      if (heading.startsWith('Not yet answered')) {
        section = 'none';
        continue;
      }
      section = 'track';
      currentTrack = normalizeTrack(heading);
      currentTopic = 'General';
      topicSnippet = undefined;
      continue;
    }

    if (line.startsWith('### ') && section === 'track') {
      currentTopic = cleanTopicHeading(line.slice(4));
      topicSnippet = undefined;
      continue;
    }

    if (!line.startsWith('|')) continue;
    if (isSeparatorRow(line)) continue;

    const cells = splitTableRow(line);

    if (section === 'summary') {
      if (cells[0] === 'Track' || cells[0].includes('All')) continue;
      if (cells.length < 6) {
        throw new Error(`Malformed summary row at line ${i + 1}: ${line}`);
      }
      const trackName = normalizeTrack(cells[0]);
      const stripBold = (s: string) => Number(s.replace(/\*\*/g, '').trim());
      expectedSummary[trackName] = {
        right: stripBold(cells[1]),
        partial: stripBold(cells[2]),
        wrong: stripBold(cells[3]),
        unanswered: stripBold(cells[4]),
        total: stripBold(cells[5]),
      };
      continue;
    }

    if (section === 'track') {
      if (cells[0] === '#') continue;
      if (cells.length < 5) {
        throw new Error(
          `Malformed question row at line ${i + 1} (${currentTrack} / ${currentTopic}): expected at least 5 columns, got ${cells.length}`
        );
      }

      const [id, rawText, firstAsked, repeated, rawStatus, optionalAnswer] = cells;
      if (!id || !rawText) {
        throw new Error(`Missing ID or question text at line ${i + 1}`);
      }

      const key = `${currentTrack}|${currentTopic}|${id}`;
      if (seenKeys.has(key)) {
        throw new Error(`Duplicate question key detected: "${key}" at line ${i + 1}`);
      }
      seenKeys.add(key);

      const { status, statusNote, score } = parseStatusCell(rawStatus);
      const { cleanText, options } = extractMcqOptions(rawText);
      const concepts = assignConcepts(rawText, currentTopic, conceptConfig);
      const sidecar = sidecarAnswers[key] ?? {};

      questions.push({
        key,
        track: currentTrack,
        topic: currentTopic,
        id,
        text: cleanText,
        firstAsked,
        repeated,
        status,
        statusNote,
        score,
        concepts,
        options,
        answer: optionalAnswer || sidecar.answer,
        explanation: sidecar.explanation,
        ...(topicSnippet ? { snippet: topicSnippet } : {}),
      });
    }
  }

  if (fence !== null) {
    throw new Error('Unclosed ``` code fence in QUESTION-BANK.md');
  }

  if (options.strictSidecar ?? true) {
    const orphans = Object.keys(sidecarAnswers).filter((k) => !seenKeys.has(k));
    if (orphans.length > 0) {
      throw new Error(
        `Sidecar answers reference unknown question keys (typo or renamed topic?):\n  - ${orphans.join('\n  - ')}`
      );
    }
  }

  const countsByTrack: Record<string, TrackSummary> = {};
  for (const q of questions) {
    if (!countsByTrack[q.track]) {
      countsByTrack[q.track] = { right: 0, partial: 0, wrong: 0, unanswered: 0, total: 0 };
    }
    countsByTrack[q.track][q.status]++;
    countsByTrack[q.track].total++;
  }

  for (const [track, expected] of Object.entries(expectedSummary)) {
    const actual = countsByTrack[track];
    if (!actual) {
      throw new Error(`Summary table expects track "${track}", but 0 rows were parsed.`);
    }
    for (const field of ['right', 'partial', 'wrong', 'unanswered', 'total'] as const) {
      if (actual[field] !== expected[field]) {
        throw new Error(
          `Count mismatch for track "${track}" (${field}): summary table says ${expected[field]}, parsed ${actual[field]}.`
        );
      }
    }
  }

  const covered = options.coverage ? assignCoverage(questions, options.coverage) : questions;
  return { questions: covered, countsByTrack };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const md = fs.readFileSync(path.join(root, 'QUESTION-BANK.md'), 'utf-8');
  const concepts = JSON.parse(fs.readFileSync(path.join(root, 'config/concepts.json'), 'utf-8'));
  const coverage = JSON.parse(fs.readFileSync(path.join(root, 'config/coverage.json'), 'utf-8')) as CoverageConfig;
  const sidecar = parseSidecarAnswers(path.join(root, 'questions/answers'));

  const { questions, countsByTrack } = parseQuestionBank(md, concepts, sidecar, { coverage });

  const outDir = path.join(root, 'src/data');
  fs.mkdirSync(outDir, { recursive: true });
  // Model answers go to their own file, which the app loads lazily (only once a question is open),
  // so the main bundle stays small. questions.json keeps a hasAnswer flag instead.
  const answers: Record<string, { answer: string; explanation?: string }> = {};
  const slim = questions.map(({ answer, explanation, ...rest }) => {
    if (answer) answers[rest.key] = explanation ? { answer, explanation } : { answer };
    return { ...rest, hasAnswer: Boolean(answer) };
  });
  fs.writeFileSync(path.join(outDir, 'questions.json'), JSON.stringify(slim));
  fs.writeFileSync(path.join(outDir, 'answers.json'), JSON.stringify(answers));

  console.log('\n✅ QUESTION-BANK.md validated and parsed successfully:');
  console.table(countsByTrack);
  const answered = questions.filter((q) => q.answer).length;
  console.log(`Total questions written to src/data/questions.json: ${questions.length}`);
  console.log(`Model answers available: ${answered}/${questions.length}\n`);
}
