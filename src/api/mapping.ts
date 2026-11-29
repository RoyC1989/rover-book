import { FeedError } from './http';

/** NASA titles look like "Sol 4000: Mast Camera (Mastcam)"; the camera is the part after the colon. */
export function cameraFromTitle(title: string, fallbackInstrument: string): string {
  const afterColon = title.split(': ')[1]?.trim();
  return afterColon || humanize(fallbackInstrument);
}

/** "NAVCAM_LEFT" -> "Navcam left" */
export function humanize(instrument: string): string {
  const words = instrument.toLowerCase().replaceAll('_', ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Some feeds send UTC timestamps without a zone designator. */
export function toUtcIso(timestamp: string | null | undefined): string | null {
  if (!timestamp) return null;
  const hasZone = /(Z|[+-]\d\d:\d\d)$/.test(timestamp);
  const date = new Date(hasZone ? timestamp : `${timestamp}Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Guards against NASA changing a feed's format (risk R1): fail loudly instead of rendering nonsense. */
export function arrayField(body: unknown, field: string): Record<string, unknown>[] {
  const value = (body as Record<string, unknown> | null)?.[field];
  if (!Array.isArray(value)) {
    throw new FeedError(`Unexpected NASA feed format: missing "${field}"`);
  }
  return value as Record<string, unknown>[];
}

/**
 * Query conditions for "the nearest sol with photos" in either direction. Both feeds accept
 * `gte`/`lte` (the Perseverance feed ignores `gt`/`lt`), so the search starts one sol away.
 */
export function adjacentSolQuery(sol: number, direction: 'previous' | 'next') {
  return direction === 'next'
    ? { order: 'sol asc', condition_2: `${sol + 1}:sol:gte` }
    : { order: 'sol desc', condition_2: `${sol - 1}:sol:lte` };
}
