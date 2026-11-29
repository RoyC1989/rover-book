import { useEffect, useState } from 'react';
import type { SolDirection } from '../api/types';
import { ChevronLeft, ChevronRight } from './Icons';
import { Spinner } from './Spinner';

interface SolNavigatorProps {
  sol: number;
  latestSol: number;
  /** Earth date of the sol, already formatted. */
  earthDate: string;
  /** The direction whose nearest sol with photos is being looked up, if any. */
  stepping: SolDirection | null;
  onStep: (direction: SolDirection) => void;
  onSolChange: (sol: number) => void;
}

/** Previous / next (to the nearest sol with photos) and jump-to-sol. ← and → also step. */
export function SolNavigator({
  sol,
  latestSol,
  earthDate,
  stepping,
  onStep,
  onSolChange,
}: SolNavigatorProps) {
  const hasPrevious = sol > 0 && stepping === null;
  const hasNext = sol < latestSol && stepping === null;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isTyping(event.target)) return;
      if (event.key === 'ArrowLeft' && hasPrevious) onStep('previous');
      if (event.key === 'ArrowRight' && hasNext) onStep('next');
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasPrevious, hasNext, onStep]);

  return (
    <nav className="sol-navigator glass" aria-label="Sol navigation">
      <button
        type="button"
        className="icon-button"
        onClick={() => onStep('previous')}
        disabled={!hasPrevious}
        aria-busy={stepping === 'previous'}
        aria-label="Previous sol"
      >
        {stepping === 'previous' ? <Spinner /> : <ChevronLeft />}
      </button>
      <div className="sol-current">
        <span className="sol-label">Sol</span>
        <span className="sol-number">{sol}</span>
        <span className="sol-date" title="Earth date at local noon on Mars">
          {earthDate}
        </span>
      </div>
      <button
        type="button"
        className="icon-button"
        onClick={() => onStep('next')}
        disabled={!hasNext}
        aria-busy={stepping === 'next'}
        aria-label="Next sol"
      >
        {stepping === 'next' ? <Spinner /> : <ChevronRight />}
      </button>
      <JumpToSol key={sol} latestSol={latestSol} onSolChange={onSolChange} />
    </nav>
  );
}

function JumpToSol({
  latestSol,
  onSolChange,
}: Pick<SolNavigatorProps, 'latestSol' | 'onSolChange'>) {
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
