import React from 'react';
import type { PictureBlock, PictureFrame, ToneCode } from '../content/types';
import { InlineMarkdown } from './Markdown';

/** Cell / row colours per tone code. Text colours use the *-ink tokens so both themes stay readable. */
const CELL: Record<string, string> = {
  '.': 'border-line bg-raised/60 text-ink',
  w: 'border-brand bg-brand-soft text-brand-ink',
  g: 'border-good/60 bg-good-soft text-good-ink',
  x: 'border-bad/60 bg-bad-soft text-bad-ink line-through',
  y: 'border-warn/60 bg-warn-soft text-warn-ink',
  m: 'border-line bg-transparent text-subtle',
  n: 'border-warn/60 bg-warn-soft text-warn-ink italic',
};
const ROW: Record<string, string> = {
  '.': '',
  w: 'bg-brand-soft text-brand-ink',
  g: 'bg-good-soft text-good-ink',
  x: 'bg-bad-soft text-bad-ink line-through',
  y: 'bg-warn-soft text-warn-ink',
  m: 'text-subtle',
  n: 'bg-warn-soft text-warn-ink italic',
};
const SVG_FILL: Record<string, string> = {
  '.': 'rgb(var(--raised))',
  w: 'rgb(var(--brand-soft))',
  g: 'rgb(var(--good-soft))',
  x: 'rgb(var(--bad-soft))',
  y: 'rgb(var(--warn-soft))',
  m: 'rgb(var(--surface))',
  n: 'rgb(var(--warn-soft))',
};
const SVG_STROKE: Record<string, string> = {
  '.': 'rgb(var(--line))',
  w: 'rgb(var(--brand))',
  g: 'rgb(var(--good))',
  x: 'rgb(var(--bad))',
  y: 'rgb(var(--warn))',
  m: 'rgb(var(--line))',
  n: 'rgb(var(--warn))',
};
const SVG_TEXT: Record<string, string> = {
  '.': 'rgb(var(--ink))',
  w: 'rgb(var(--brand-ink))',
  g: 'rgb(var(--good-ink))',
  x: 'rgb(var(--bad-ink))',
  y: 'rgb(var(--warn-ink))',
  m: 'rgb(var(--subtle))',
  n: 'rgb(var(--warn-ink))',
};

export const TONE_LABEL: Record<ToneCode, string> = {
  '.': 'plain',
  w: 'in focus',
  g: 'kept / done',
  x: 'dropped / wrong',
  y: 'watch this',
  m: 'not looked at yet',
  n: 'new / NULL-filled',
};

const tone = (s: string | undefined, i: number) => (s && s[i] && s[i] !== ' ' ? s[i] : '.');

type Size = 'sm' | 'md';

function ArrayBlock({ b, size }: { b: Extract<PictureBlock, { kind: 'array' }>; size: Size }) {
  const above = (b.pointers ?? []).filter((p) => !p.below);
  const below = (b.pointers ?? []).filter((p) => p.below);
  const ptrRow = (ps: typeof above, key: string) =>
    ps.length > 0 && (
      <div className="flex gap-1" aria-hidden key={key}>
        {b.cells.map((_, i) => (
          <span key={i} className="flex min-w-0 max-w-[2.75rem] flex-1 justify-center font-mono text-[11px] font-bold leading-4 text-warn-ink">
            {ps
              .filter((p) => p.i === i)
              .map((p) => p.label)
              .join(',')}
          </span>
        ))}
      </div>
    );
  const cellH = size === 'sm' ? 'h-8 text-[13px]' : 'h-10 text-[15px]';
  return (
    <div className="space-y-0.5">
      {b.label && <div className="text-[11px] font-semibold uppercase tracking-wide text-subtle">{b.label}</div>}
      {ptrRow(above, 'a')}
      <div className="flex items-center gap-1">
        {b.cells.map((c, i) => (
          <React.Fragment key={i}>
            <span
              className={`grid min-w-0 max-w-[2.75rem] flex-1 place-items-center rounded-lg border font-mono font-semibold ${cellH} ${CELL[tone(b.tones, i)]}`}
            >
              {c}
            </span>
            {b.arrows && i < b.cells.length - 1 && <span className="shrink-0 font-mono text-xs text-subtle">-&gt;</span>}
          </React.Fragment>
        ))}
      </div>
      {b.index !== false && !b.arrows && (
        <div className="flex gap-1" aria-hidden>
          {b.cells.map((_, i) => (
            <span key={i} className="min-w-0 max-w-[2.75rem] flex-1 text-center font-mono text-[10px] leading-3 text-subtle">
              {i}
            </span>
          ))}
        </div>
      )}
      {ptrRow(below, 'b')}
      <span className="sr-only">
        {b.label ? `${b.label}: ` : ''}
        {b.cells.join(', ')}
        {(b.pointers ?? []).map((p) => `; ${p.label} at index ${p.i}`).join('')}
      </span>
    </div>
  );
}

function ChipsBlock({ b }: { b: Extract<PictureBlock, { kind: 'chips' }> }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
      <span className="text-subtle">{b.label}</span>
      {b.items.length === 0 ? (
        <span className="font-mono text-subtle">(empty)</span>
      ) : (
        b.items.map((it, i) => (
          <span key={i} className={`rounded-md border px-1.5 font-mono text-[12.5px] ${CELL[b.tone ?? '.'].replace('line-through', '')}`}>
            {it}
          </span>
        ))
      )}
    </div>
  );
}

function StackBlock({ b }: { b: Extract<PictureBlock, { kind: 'stack' }> }) {
  const items = [...b.items].map((v, i) => ({ v, t: tone(b.tones, i) })).reverse();
  return (
    <div className="flex items-end gap-3">
      {b.label && <span className="pb-1 text-[11px] font-semibold uppercase tracking-wide text-subtle">{b.label}</span>}
      <div className="flex w-24 flex-col gap-1 rounded-b-xl border-x-2 border-b-2 border-line px-1.5 pb-1.5 pt-1">
        {items.length > 0 && <span className="text-center text-[10px] leading-3 text-subtle" aria-hidden>top</span>}
        {items.length === 0 && <span className="py-1 text-center font-mono text-[11px] text-subtle">empty</span>}
        {items.map(({ v, t }, i) => (
          <span key={i} className={`rounded-md border py-0.5 text-center font-mono text-[13px] font-semibold ${CELL[t]}`}>
            {v}
            {i === 0 && <span className="sr-only"> (top)</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

function GridBlock({ b }: { b: Extract<PictureBlock, { kind: 'grid' }> }) {
  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-1 font-mono text-[12.5px]">
        {b.colLabels && (
          <thead>
            <tr>
              {b.rowLabels && <th />}
              {b.colLabels.map((c, i) => (
                <th key={i} className="px-1 text-center text-[11px] font-normal text-subtle">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {b.cells.map((row, r) => (
            <tr key={r}>
              {b.rowLabels && <th className="pr-1 text-right text-[11px] font-normal text-subtle">{b.rowLabels[r]}</th>}
              {row.map((c, i) => (
                <td key={i} className={`h-8 min-w-[2rem] rounded-md border px-1 text-center font-semibold ${CELL[tone(b.tones?.[r], i)]}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TreeBlock({ b }: { b: Extract<PictureBlock, { kind: 'tree' }> }) {
  const depth = Math.ceil(Math.log2(b.nodes.length + 1));
  const W = 280;
  const H = depth * 52;
  const pos = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const idx = i - (2 ** level - 1);
    const slots = 2 ** level;
    return { x: ((idx + 0.5) / slots) * W, y: level * 52 + 20 };
  };
  const present = b.nodes.map((n, i) => (n === null ? null : { i, n, ...pos(i) })).filter(Boolean) as {
    i: number;
    n: string;
    x: number;
    y: number;
  }[];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-[300px]" role="img" aria-label={`Tree: ${b.nodes.filter(Boolean).join(', ')}`}>
      {present.map(({ i, x, y }) =>
        i > 0 && b.nodes[Math.floor((i - 1) / 2)] !== null ? (
          <line key={`e${i}`} x1={pos(Math.floor((i - 1) / 2)).x} y1={pos(Math.floor((i - 1) / 2)).y} x2={x} y2={y} stroke="rgb(var(--line))" strokeWidth={2} />
        ) : null
      )}
      {present.map(({ i, n, x, y }) => {
        const t = tone(b.tones, i);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={16} fill={SVG_FILL[t]} stroke={SVG_STROKE[t]} strokeWidth={2} />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={600} fill={SVG_TEXT[t]} className="font-mono">
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function GraphBlock({ b }: { b: Extract<PictureBlock, { kind: 'graph' }> }) {
  const W = 280;
  const H = 150;
  const at = (id: string) => {
    const n = b.nodes.find((x) => x.id === id)!;
    return { x: 20 + (n.x / 100) * (W - 40), y: 18 + (n.y / 100) * (H - 36) };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-[300px]" role="img" aria-label={`Graph with nodes ${b.nodes.map((n) => n.id).join(', ')}`}>
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill="rgb(var(--subtle))" />
        </marker>
      </defs>
      {b.edges.map(([a, c], i) => {
        const p = at(a);
        const q = at(c);
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const len = Math.hypot(dx, dy) || 1;
        const r = 17;
        return (
          <line
            key={i}
            x1={p.x + (dx / len) * r}
            y1={p.y + (dy / len) * r}
            x2={q.x - (dx / len) * (b.directed ? r + 3 : r)}
            y2={q.y - (dy / len) * (b.directed ? r + 3 : r)}
            stroke="rgb(var(--subtle))"
            strokeWidth={1.8}
            markerEnd={b.directed ? 'url(#arrowhead)' : undefined}
          />
        );
      })}
      {b.nodes.map((n) => {
        const { x, y } = at(n.id);
        const t = b.tones?.[n.id] ?? '.';
        return (
          <g key={n.id}>
            <circle cx={x} cy={y} r={16} fill={SVG_FILL[t]} stroke={SVG_STROKE[t]} strokeWidth={2} />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={600} fill={SVG_TEXT[t]} className="font-mono">
              {n.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function BarsBlock({ b }: { b: Extract<PictureBlock, { kind: 'bars' }> }) {
  const span = b.max - b.min || 1;
  return (
    <div className="space-y-1.5">
      {b.items.map((it, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-14 shrink-0 text-right font-mono text-[11.5px] text-muted">{it.label}</span>
          <div className="relative h-6 flex-1 rounded-md bg-raised/50">
            <span
              className={`absolute inset-y-0 rounded-md border ${CELL[it.tone ?? 'w'].replace('line-through', '')}`}
              style={{ left: `${((it.start - b.min) / span) * 100}%`, width: `${Math.max(((it.end - it.start) / span) * 100, 2)}%` }}
            />
          </div>
        </div>
      ))}
      <div className="flex justify-between pl-16 font-mono text-[10px] text-subtle" aria-hidden>
        <span>{b.min}</span>
        <span>{b.max}</span>
      </div>
    </div>
  );
}

const WHO: Record<string, { cls: string; tag: string }> = {
  client: { cls: 'border-line bg-raised/60 text-ink', tag: 'client' },
  spring: { cls: 'border-brand/60 bg-brand-soft text-brand-ink', tag: 'Spring already does' },
  you: { cls: 'border-good/60 bg-good-soft text-good-ink', tag: 'you add' },
  missing: { cls: 'border-bad/60 bg-bad-soft text-bad-ink', tag: 'missing / wrong' },
  db: { cls: 'border-warn/60 bg-warn-soft text-warn-ink', tag: 'database' },
  result: { cls: 'border-line bg-surface text-ink', tag: 'response' },
};

function FlowBlock({ b }: { b: Extract<PictureBlock, { kind: 'flow' }> }) {
  return (
    <ol className="flex flex-wrap items-stretch gap-x-1 gap-y-1.5">
      {b.steps.map((s, i) => (
        <li key={i} className="flex max-w-full items-center gap-1">
          <div className={`min-w-0 max-w-full rounded-lg border px-2 py-1 [overflow-wrap:anywhere] ${WHO[s.who].cls}`}>
            <div className="text-[9.5px] font-semibold uppercase tracking-wide opacity-80">{WHO[s.who].tag}</div>
            <div className="text-[12.5px] font-semibold leading-snug">
              <InlineMarkdown text={s.label} />
            </div>
            {s.sub && (
              <div className="text-[11.5px] leading-snug opacity-90">
                <InlineMarkdown text={s.sub} />
              </div>
            )}
          </div>
          {i < b.steps.length - 1 && <span className="font-mono text-xs text-subtle" aria-hidden>-&gt;</span>}
        </li>
      ))}
    </ol>
  );
}

function TableBlock({ b }: { b: Extract<PictureBlock, { kind: 'table' }> }) {
  return (
    <div className="min-w-0 max-w-full overflow-x-auto">
      {b.name && <div className="mb-0.5 font-mono text-[11.5px] font-semibold text-muted">{b.name}</div>}
      <table className="w-auto border-collapse font-mono text-[12px]">
        <thead>
          <tr>
            {b.cols.map((c) => (
              <th key={c} className="border-b border-line px-2 py-0.5 text-left font-semibold text-subtle">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i} className={ROW[tone(b.tones, i)]}>
              {r.map((c, j) => (
                <td key={j} className={`px-2 py-0.5 align-top ${c.length > 18 && c.includes(' ') ? 'min-w-[7.5rem]' : 'whitespace-nowrap'} ${c === 'NULL' ? 'italic text-warn-ink' : ''}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PictureBlockView({ b, size = 'md' }: { b: PictureBlock; size?: Size }) {
  switch (b.kind) {
    case 'array':
      return <ArrayBlock b={b} size={size} />;
    case 'chips':
      return <ChipsBlock b={b} />;
    case 'stack':
      return <StackBlock b={b} />;
    case 'grid':
      return <GridBlock b={b} />;
    case 'tree':
      return <TreeBlock b={b} />;
    case 'graph':
      return <GraphBlock b={b} />;
    case 'bars':
      return <BarsBlock b={b} />;
    case 'flow':
      return <FlowBlock b={b} />;
    case 'table':
      return <TableBlock b={b} />;
    case 'code':
      return (
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-line bg-canvas p-2 font-mono text-[12px] leading-relaxed text-ink [overflow-wrap:anywhere]">
          <code>{b.text}</code>
        </pre>
      );
    case 'note':
      return (
        <p className="text-[12.5px] leading-snug text-muted">
          <InlineMarkdown text={b.text} />
        </p>
      );
  }
}

/** Tables and grids sit side by side when there is room (a JOIN's two inputs, a grid and its dp table). */
export function FrameBody({ frame, size = 'md' }: { frame: PictureFrame; size?: Size }) {
  const parts: React.ReactNode[] = [];
  let tables: PictureBlock[] = [];
  const flush = () => {
    if (tables.length) {
      const t = tables;
      parts.push(
        <div key={`t${parts.length}`} className="flex flex-wrap items-start gap-x-4 gap-y-2">
          {t.map((b, i) => (
            <PictureBlockView key={i} b={b} size={size} />
          ))}
        </div>
      );
      tables = [];
    }
  };
  frame.blocks.forEach((b, i) => {
    if (b.kind === 'table' || b.kind === 'grid') {
      tables.push(b);
      return;
    }
    flush();
    parts.push(<PictureBlockView key={i} b={b} size={size} />);
  });
  flush();
  return <div className={size === 'sm' ? 'space-y-2' : 'space-y-2.5'}>{parts}</div>;
}
