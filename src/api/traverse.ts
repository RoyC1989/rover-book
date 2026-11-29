import { FeedError } from './http';
import { arrayField } from './mapping';
import type { FetchJson, Traverse, TraverseSource } from './types';

/**
 * The rover's latest position from NASA's "Where is the rover?" map (MMGIS). One small GeoJSON
 * file per rover, CORS `*`. Unofficial, like the raw image feeds (risk R1).
 * Uses `dist_total_m`: Curiosity's `dist_km` disagrees with it (38.35 vs 38,670 m, 2026-11-29).
 */
export function createTraverseSource(fetchJson: FetchJson, url: string): TraverseSource {
  return {
    async traverse(signal): Promise<Traverse> {
      const features = arrayField(await fetchJson(url, signal), 'features');
      const latest = features.at(-1)?.properties as
        { sol?: unknown; dist_total_m?: unknown } | undefined;
      const { sol, dist_total_m: metres } = latest ?? {};
      if (typeof sol !== 'number' || typeof metres !== 'number') {
        throw new FeedError('Unexpected NASA rover location format');
      }
      return { distanceKm: metres / 1000, lastDriveSol: sol };
    },
  };
}
