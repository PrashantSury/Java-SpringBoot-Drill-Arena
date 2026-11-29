/**
 * Pure helpers shared by the build-time parser (scripts/parse-bank.ts) and the
 * browser (Markdown export). No Node APIs here, so the browser bundle can import it.
 */

const TRACK_NORMALIZATION: Record<string, string> = {
  '🧩 DSA': 'DSA',
  '🐞 Buggy': 'Buggy',
  '🌱 Spring Boot': 'Spring Boot',
  '🐘 PostgreSQL': 'SQL',
  'Other (SQL, retired)': 'SQL',
};

export function normalizeTrack(rawHeading: string): string {
  const trimmed = rawHeading.trim();
  if (TRACK_NORMALIZATION[trimmed]) return TRACK_NORMALIZATION[trimmed];
  if (/^Other \(SQL/i.test(trimmed)) return 'SQL';
  return trimmed.replace(/^[^\p{L}\p{N}]+/u, '').trim();
}

export function cleanTopicHeading(rawHeading: string): string {
  return rawHeading.replace(/\s*\(first asked.*\)$/i, '').trim();
}

/**
 * Splits a Markdown table row into trimmed cells, honouring escaped pipes (`\|`).
 * `| a | b \| c |` -> ['a', 'b | c']
 */
export function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const cells: string[] = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i++;
      continue;
    }
    if (ch === '|') {
      cells.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current);
  // Drop the empty strings produced by the leading and trailing pipes.
  if (trimmed.startsWith('|')) cells.shift();
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) cells.pop();
  return cells.map((c) => c.trim());
}

/** Escapes a cell value so it can be written back into a Markdown table row. */
export function escapeTableCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n+/g, ' ').trim();
}

export function joinTableRow(cells: string[]): string {
  return `| ${cells.map(escapeTableCell).join(' | ')} |`;
}

export function isSeparatorRow(line: string): boolean {
  return /^\|\s*:?-{2,}/.test(line.trim());
}
