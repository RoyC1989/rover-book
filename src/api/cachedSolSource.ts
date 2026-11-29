import type { SolPhotoSource } from './types';

/** How long a cached answer is reused. New photos of a recent sol can still arrive later. */
export const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 100;

/**
 * Remembers sol pages and nearest-sol lookups, so stepping back to a sol (or to a prefetched one)
 * needs no request. A decorator: it wraps any SolPhotoSource and the adapters stay unaware of it.
 * Failed requests are not remembered. `latest()` is not cached: it should stay fresh.
 *
 * Requests run without the caller's abort signal, so one caller leaving doesn't cancel the answer
 * for the next; the caller's own promise still rejects when its signal aborts.
 */
export function cachedSolSource(source: SolPhotoSource, now = () => Date.now()): SolPhotoSource {
  const cache = new Map<string, { at: number; value: Promise<unknown> }>();

  function remember<T>(key: string, load: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const hit = cache.get(key);
    if (hit && now() - hit.at < CACHE_TTL_MS) return abortable(hit.value as Promise<T>, signal);

    const value = load();
    cache.set(key, { at: now(), value });
    value.catch(() => {
      if (cache.get(key)?.value === value) cache.delete(key);
    });
    // Map keeps insertion order: drop the oldest entries beyond the limit.
    for (const oldest of cache.keys()) {
      if (cache.size <= MAX_ENTRIES) break;
      cache.delete(oldest);
    }
    return abortable(value, signal);
  }

  return {
    cameras: source.cameras,
    latest: (signal) => source.latest(signal),
    photosOnSol: (sol, page, signal, cameraId) =>
      remember(
        `photos/${sol}/${page}/${cameraId ?? ''}`,
        () => source.photosOnSol(sol, page, undefined, cameraId),
        signal,
      ),
    adjacentSolWithPhotos: (sol, direction, signal, cameraId) =>
      remember(
        `adjacent/${sol}/${direction}/${cameraId ?? ''}`,
        () => source.adjacentSolWithPhotos(sol, direction, undefined, cameraId),
        signal,
      ),
  };
}

function abortable<T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}
