import React, { useEffect, useRef, useState } from 'react';
import { Check, ClipboardCopy, ExternalLink, X } from 'lucide-react';
import { joinTableRow } from '../shared/bankFormat';
import { copyToClipboard } from './ui';

interface Props {
  tracks: string[];
  topicsByTrack: Record<string, string[]>;
  githubRepo?: string;
  onClose: () => void;
}

export const AddQuestionModal: React.FC<Props> = ({
  tracks,
  topicsByTrack,
  githubRepo = 'PrashantSury/Java-SpringBoot-Drill-Arena',
  onClose,
}) => {
  const [track, setTrack] = useState(tracks[0] ?? 'Spring Boot');
  const [topic, setTopic] = useState(topicsByTrack[track]?.[0] ?? '');
  const [id, setId] = useState('Q1');
  const [text, setText] = useState('');
  const [firstAsked, setFirstAsked] = useState('');
  const [repeated, setRepeated] = useState('');
  const [copied, setCopied] = useState<'row' | 'answer' | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Escape closes; focus moves into the dialog and back out when it closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('select, input, textarea, button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, []);

  const row = joinTableRow([id, text, firstAsked, repeated, '⬜']);
  const answerStub = `## ${track}|${topic.trim()}|${id.trim()}\n### Answer\n…\n### Explanation\n…`;
  const githubEditUrl = `https://github.com/${githubRepo}/edit/main/QUESTION-BANK.md`;

  const copy = async (what: 'row' | 'answer') => {
    if (await copyToClipboard(what === 'row' ? row : answerStub)) {
      setCopied(what);
      window.setTimeout(() => setCopied(null), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-question-title"
        className="max-h-[92vh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 sm:rounded-2xl"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="add-question-title" className="font-display text-lg font-semibold">
              Add a question
            </h2>
            <p className="text-sm text-muted">Builds the Markdown row for QUESTION-BANK.md, plus an answer stub.</p>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost min-w-[44px] px-0" aria-label="Close dialog">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">Track</span>
              <select
                value={track}
                onChange={(e) => {
                  setTrack(e.target.value);
                  setTopic(topicsByTrack[e.target.value]?.[0] ?? '');
                }}
                className="field"
              >
                {tracks.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Question ID</span>
              <input value={id} onChange={(e) => setId(e.target.value)} placeholder="F5 or Q12" className="field" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-medium">Topic heading</span>
            <input list="topic-suggestions" value={topic} onChange={(e) => setTopic(e.target.value)} className="field" />
            <datalist id="topic-suggestions">
              {(topicsByTrack[track] ?? []).map((tp) => (
                <option key={tp} value={tp} />
              ))}
            </datalist>
          </label>

          <label className="block space-y-1">
            <span className="font-medium">Question text</span>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="For MCQs: Stem? A. … · B. … · C. …"
              className="field py-2.5"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium">First asked</span>
              <input value={firstAsked} onChange={(e) => setFirstAsked(e.target.value)} placeholder="Day 37" className="field" />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Repeated</span>
              <input value={repeated} onChange={(e) => setRepeated(e.target.value)} placeholder="optional" className="field" />
            </label>
          </div>

          <div className="space-y-1.5 rounded-xl border border-line bg-raised p-3">
            <div className="eyebrow">Markdown row · also add 1 to the Summary table</div>
            <pre className="overflow-x-auto whitespace-pre font-mono text-xs">{row}</pre>
          </div>

          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <button type="button" onClick={() => copy('row')} className="btn-primary flex-1">
              {copied === 'row' ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
              {copied === 'row' ? 'Row copied' : 'Copy row'}
            </button>
            <button type="button" onClick={() => copy('answer')} className="btn-outline flex-1">
              {copied === 'answer' ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
              {copied === 'answer' ? 'Stub copied' : 'Copy answer stub'}
            </button>
          </div>
          <a
            href={githubEditUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => void copy('row')}
            className="btn-ghost w-full"
          >
            Copy row &amp; open the GitHub editor <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
