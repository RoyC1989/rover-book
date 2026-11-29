import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from './Icons';

interface SolNavigatorProps {
  sol: number;
  latestSol: number;
  onSolChange: (sol: number) => void;
}

/** Previous / next / jump-to-sol controls. ← and → also step through sols. */
export function SolNavigator({ sol, latestSol, onSolChange }: SolNavigatorProps) {
  const hasPrevious = sol > 0;
  const hasNext = sol < latestSol;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isTyping(event.target)) return;
      if (event.key === 'ArrowLeft' && hasPrevious) onSolChange(sol - 1);
      if (event.key === 'ArrowRight' && hasNext) onSolChange(sol + 1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sol, hasPrevious, hasNext, onSolChange]);

  return (
    <nav className="sol-navigator glass" aria-label="Sol navigation">
      <button
        type="button"
        className="icon-button"
        onClick={() => onSolChange(sol - 1)}
        disabled={!hasPrevious}
        aria-label="Previous sol"
      >
        <ChevronLeft />
      </button>
      <div className="sol-current">
        <span className="sol-label">Sol</span>
        <span className="sol-number">{sol}</span>
      </div>
      <button
        type="button"
        className="icon-button"
        onClick={() => onSolChange(sol + 1)}
        disabled={!hasNext}
        aria-label="Next sol"
      >
        <ChevronRight />
      </button>
      <JumpToSol key={sol} latestSol={latestSol} onSolChange={onSolChange} />
    </nav>
  );
}

function JumpToSol({ latestSol, onSolChange }: Omit<SolNavigatorProps, 'sol'>) {
  const [value, setValue] = useState('');
  return (
    <form
      className="sol-jump"
      onSubmit={(event) => {
        event.preventDefault();
        const target = Number(value);
        if (value !== '' && Number.isInteger(target)) onSolChange(clamp(target, 0, latestSol));
      }}
    >
      <label>
        <span className="visually-hidden">Jump to sol</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={latestSol}
          placeholder={`0–${latestSol}`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <button type="submit" className="button">
        Go
      </button>
    </form>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}
