import React from 'react';
import { Block, Inline, parseInline, parseMarkdown } from '../utils/markdown';

function renderInline(nodes: Inline[], keyPrefix = 'i'): React.ReactNode[] {
  return nodes.map((n, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (n.type) {
      case 'code':
        return (
          <code
            key={key}
            className="rounded-md border border-line bg-raised px-1.5 py-0.5 font-mono text-[0.85em] text-ink [overflow-wrap:anywhere]"
          >
            {n.value}
          </code>
        );
      case 'strong':
        return (
          <strong key={key} className="font-semibold text-ink">
            {renderInline(n.children, key)}
          </strong>
        );
      case 'em':
        return <em key={key}>{renderInline(n.children, key)}</em>;
      default:
        return <React.Fragment key={key}>{n.value}</React.Fragment>;
    }
  });
}

/** Inline-only rendering (question text, options): backticks become code, ** bold. */
export const InlineMarkdown: React.FC<{ text: string }> = ({ text }) => (
  <>{renderInline(parseInline(text))}</>
);

function renderBlock(b: Block, idx: number): React.ReactNode {
  switch (b.type) {
    case 'code':
      return (
        <pre
          key={idx}
          className="overflow-x-auto rounded-xl border border-line bg-raised p-3.5 font-mono text-[13px] leading-relaxed text-ink"
        >
          <code>{b.value}</code>
        </pre>
      );
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul';
      return (
        <Tag
          key={idx}
          className={`space-y-1.5 pl-5 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-subtle`}
        >
          {b.items.map((item, i) => (
            <li key={i}>{renderInline(item, `${idx}-${i}`)}</li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return (
        <div key={idx} className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="bg-raised">
              <tr>
                {b.header.map((h, i) => (
                  <th key={i} className="whitespace-nowrap px-3 py-2 font-semibold text-ink">
                    {renderInline(h, `h${i}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r} className="border-t border-line">
                  {row.map((cell, c) => (
                    <td key={c} className="px-3 py-2 align-top">
                      {renderInline(cell, `${r}-${c}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return (
        <p key={idx} className="leading-relaxed">
          {renderInline(b.children, `p${idx}`)}
        </p>
      );
  }
}

export const Markdown: React.FC<{ source: string; className?: string }> = ({ source, className }) => (
  <div className={`space-y-3 text-[15px] text-ink/90 ${className ?? ''}`}>
    {parseMarkdown(source).map(renderBlock)}
  </div>
);
