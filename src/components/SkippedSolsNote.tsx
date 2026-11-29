import type { SkippedSols } from '../skippedSols';

export function SkippedSolsNote({ skipped }: { skipped: SkippedSols }) {
  const { first, last } = skipped;
  const range = first === last ? `sol ${first}` : `sols ${first}–${last}`;
  return (
    <output className="skipped-note glass">
      Skipped {range}: the rover sent back no photos on {first === last ? 'that day' : 'those days'}
      .
    </output>
  );
}
