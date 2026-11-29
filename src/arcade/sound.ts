/** Short sound effects only (tap, push, pop, correct, wrong). Nothing here reads the screen. */
export type Sfx = 'tap' | 'push' | 'pop' | 'correct' | 'wrong';

let ctx: AudioContext | null = null;

const NOTES: Record<Sfx, [number, number, number][]> = {
  // [frequency Hz, start s, duration s]
  tap: [[660, 0, 0.04]],
  push: [[420, 0, 0.06], [560, 0.05, 0.06]],
  pop: [[560, 0, 0.06], [400, 0.05, 0.07]],
  correct: [[523, 0, 0.08], [659, 0.07, 0.08], [784, 0.14, 0.12]],
  wrong: [[220, 0, 0.12], [196, 0.1, 0.14]],
};

export function playSfx(kind: Sfx, enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    const now = ctx.currentTime;
    for (const [f, start, dur] of NOTES[kind]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'wrong' ? 'triangle' : 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.08, now + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    }
  } catch {
    /* audio unavailable: stay silent */
  }
}
