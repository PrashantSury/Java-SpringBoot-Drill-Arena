import React, { useState } from 'react';
import { Dashboard } from '../Dashboard';
import { HomeBento } from './HomeBento';
import { HomeCommand } from './HomeCommand';
import { HomeFocus } from './HomeFocus';
import { HomeJourney } from './HomeJourney';
import type { HomeProps } from './model';

export type HomeVariant = 'current' | 'a' | 'b' | 'c' | 'd';

const OPTIONS: { id: HomeVariant; label: string; hint: string }[] = [
  { id: 'current', label: 'Current', hint: 'The restyle on main' },
  { id: 'a', label: 'A · Focus', hint: 'One calm column' },
  { id: 'b', label: 'B · Command', hint: 'Dashboard with a stats rail' },
  { id: 'c', label: 'C · Journey', hint: 'Roads and stops' },
  { id: 'd', label: 'D · Bento', hint: 'Tile grid' },
];

/** Dev only: `?home=a|b|c|d` picks an option, `?chrome=0` hides the picker. Production always shows the current Home. */
const DEV = import.meta.env.DEV;

function readVariant(): HomeVariant {
  if (!DEV) return 'current';
  const v = new URLSearchParams(window.location.search).get('home');
  return OPTIONS.some((o) => o.id === v) ? (v as HomeVariant) : 'current';
}

export const Home: React.FC<HomeProps> = (props) => {
  const [variant, setVariantState] = useState<HomeVariant>(readVariant);
  const setVariant = (v: HomeVariant) => {
    setVariantState(v);
    const url = new URL(window.location.href);
    url.searchParams.set('home', v);
    window.history.replaceState(null, '', url);
  };
  const showPicker = DEV && new URLSearchParams(window.location.search).get('chrome') !== '0';
  const { onGoTab, ...currentProps } = props;
  void onGoTab;
  return (
    <div className="space-y-6">
      {showPicker && (
        <div className="card flex flex-wrap items-center gap-2 p-2" role="group" aria-label="Home design (dev only)">
          <span className="px-2 text-xs text-subtle">Home design</span>
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              title={o.hint}
              aria-pressed={variant === o.id}
              onClick={() => setVariant(o.id)}
              className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition ${variant === o.id ? 'seg-on' : 'text-muted hover:bg-raised/70 hover:text-ink'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      {variant === 'a' ? (
        <HomeFocus {...props} />
      ) : variant === 'b' ? (
        <HomeCommand {...props} />
      ) : variant === 'c' ? (
        <HomeJourney {...props} />
      ) : variant === 'd' ? (
        <HomeBento {...props} />
      ) : (
        <Dashboard {...currentProps} />
      )}
    </div>
  );
};
