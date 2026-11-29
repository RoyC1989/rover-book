import { useCallback, useEffect, useRef, useState } from 'react';
import type { Photo, PhotoPage } from '../api/types';
import { toError } from './useAsync';

export type LoadPage = (page: number, signal: AbortSignal) => Promise<PhotoPage>;

export interface PagedPhotos {
  photos: Photo[];
  status: 'loading' | 'error' | 'ready';
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
  retry: () => void;
}

/**
 * Loads pages of photos one at a time, appending each page to the list.
 * To start over (another sol, another rover), remount with a different React `key`.
 */
export function usePagedPhotos(loadPage: LoadPage): PagedPhotos {
  const loadRef = useRef(loadPage);
  useEffect(() => {
    loadRef.current = loadPage;
  });

  const [pages, setPages] = useState<PhotoPage[]>([]);
  const [wanted, setWanted] = useState(1);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  const loaded = pages.length;
  // Stable per page count, so callers can use it in effect dependencies.
  const loadMore = useCallback(() => setWanted(loaded + 1), [loaded]);
  useEffect(() => {
    if (loaded >= wanted) return;
    const controller = new AbortController();
    loadRef.current(loaded, controller.signal).then(
      (page) =>
        setPages((previous) => (previous.length === loaded ? [...previous, page] : previous)),
      (reason: unknown) => {
        if (!controller.signal.aborted) setError(toError(reason));
      },
    );
    return () => controller.abort();
    // `attempt` is deliberately a dependency: bumping it is how retry re-runs the effect.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [loaded, wanted, attempt]);

  return {
    photos: pages.flatMap((page) => page.photos),
    status: error ? 'error' : loaded < wanted ? 'loading' : 'ready',
    error,
    hasMore: pages.at(-1)?.hasMore ?? false,
    loadMore,
    retry: () => {
      setError(null);
      setAttempt((n) => n + 1);
    },
  };
}
