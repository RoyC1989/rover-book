import type { SkippedSols } from '../skippedSols';

export function SkippedSolsNote({
  skipped,
  cameraLabel,
}: {
  skipped: SkippedSols;
  /** Set when the camera filter is on: those sols may have photos from other cameras. */
  cameraLabel?: string | undefined;
}) {
  const { first, last } = skipped;
  const range = first === last ? `sol ${first}` : `sols ${first}–${last}`;
  return (
    <output className="skipped-note glass">
      Skipped {range}: the rover sent back no {cameraLabel ? `${cameraLabel} ` : ''}photos on{' '}
      {first === last ? 'that day' : 'those days'}.
    </output>
  );
}
