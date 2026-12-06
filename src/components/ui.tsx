import React from 'react';
import { CheckCircle2, CircleDashed, CircleDot, XCircle } from 'lucide-react';
import { QuestionStatus } from '../types';

export const STATUS_META: Record<
  QuestionStatus,
  { label: string; className: string; dot: string; Icon: React.FC<{ className?: string }> }
> = {
  right: { label: 'Right', className: 'border-good/40 text-good-ink', dot: 'bg-good', Icon: CheckCircle2 },
  partial: { label: 'Partial', className: 'border-warn/40 text-warn-ink', dot: 'bg-warn', Icon: CircleDot },
  wrong: { label: 'Wrong', className: 'border-bad/40 text-bad-ink', dot: 'bg-bad', Icon: XCircle },
  unanswered: { label: 'Not answered', className: 'text-muted', dot: 'bg-subtle/60', Icon: CircleDashed },
};

export const StatusBadge: React.FC<{ status: QuestionStatus; className?: string }> = ({
  status,
  className,
}) => {
  const meta = STATUS_META[status];
  return (
    <span className={`chip ${meta.className} ${className ?? ''}`}>
      <meta.Icon className="h-3.5 w-3.5" aria-hidden />
      {meta.label}
    </span>
  );
};

const TRACK_STYLE: Record<string, string> = {
  // ChaiUI: a track is a neutral outline chip (its emoji tells tracks apart), never a coloured fill.
  DSA: 'text-ink',
  Buggy: 'text-ink',
  'Spring Boot': 'text-ink',
  SQL: 'text-ink',
};

export const TRACK_EMOJI: Record<string, string> = {
  DSA: '🧩',
  Buggy: '🐞',
  'Spring Boot': '🌱',
  SQL: '🐘',
};

export const TRACK_LABEL: Record<string, string> = {
  DSA: 'DSA',
  Buggy: 'Buggy',
  'Spring Boot': 'Spring Boot',
  SQL: 'PostgreSQL',
};

export function trackDisplayName(track: string): string {
  return TRACK_LABEL[track] ?? track;
}

export const TrackChip: React.FC<{ track: string }> = ({ track }) => (
  <span className={`chip ${TRACK_STYLE[track] ?? 'text-muted'}`}>
    <span aria-hidden>{TRACK_EMOJI[track] ?? '•'}</span>
    {trackDisplayName(track)}
  </span>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  body?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ icon, title, body, action }) => (
  <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line text-brand-ink">
      {icon}
    </div>
    <h3 className="font-display text-base font-semibold">{title}</h3>
    {body && <p className="max-w-sm text-sm text-muted">{body}</p>}
    {action}
  </div>
);

export const SectionHeader: React.FC<{
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ eyebrow, title, description, action }) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="space-y-1">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2 className="font-display text-xl font-medium sm:text-2xl">{title}</h2>
      {description && <p className="text-sm text-muted sm:text-base">{description}</p>}
    </div>
    {action}
  </div>
);

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API is blocked on insecure origins / some browsers: fall back.
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
