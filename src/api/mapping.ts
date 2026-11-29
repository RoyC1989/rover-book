import { FeedError } from './http';
import type { CameraGroup } from './types';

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

/** A camera group plus the feed's instrument codes for it. */
export interface InstrumentGroup extends CameraGroup {
  instruments: readonly string[];
}

/**
 * The `search` parameter that limits a raw image feed to one camera group, or nothing for all
 * cameras. Both feeds take exact instrument codes separated by "|" and return any of them
 * (checked 2026-11-29: the totals add up).
 */
export function cameraSearch(
  groups: readonly InstrumentGroup[],
  cameraId: string | undefined,
): { search?: string } {
  const group = groups.find((candidate) => candidate.id === cameraId);
  return group ? { search: `|${group.instruments.join('|')}` } : {};
}

/** Far beyond any rover's lifetime; used as the open upper end of a sol range. */
const NO_UPPER_SOL = 1_000_000;

/**
 * Query conditions for "the nearest sol with photos" in either direction.
 * Always send both bounds: the Perseverance feed silently ignores a lone `lte` condition (and
 * `gt`/`lt` entirely) and then returns the newest photos instead. Found 2026-11-29.
 */
export function adjacentSolQuery(sol: number, direction: 'previous' | 'next') {
  return direction === 'next'
    ? {
        order: 'sol asc',
        condition_2: `${sol + 1}:sol:gte`,
        condition_3: `${NO_UPPER_SOL}:sol:lte`,
      }
    : { order: 'sol desc', condition_2: '0:sol:gte', condition_3: `${sol - 1}:sol:lte` };
}
