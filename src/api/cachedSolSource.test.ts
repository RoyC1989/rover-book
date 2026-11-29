import { describe, expect, it, vi } from 'vitest';
import { CACHE_TTL_MS, cachedSolSource } from './cachedSolSource';
import { aPhotoPage, aSolSource } from '../test/builders';
import type { SolPhotoSource } from './types';

function aCountingSource(overrides: Partial<SolPhotoSource> = {}) {
  const photosOnSol = vi.fn<SolPhotoSource['photosOnSol']>(async () => aPhotoPage());
  return { source: { ...aSolSource(), photosOnSol, ...overrides }, photosOnSol };
}

describe('Cached sol source', () => {
  it('given a sol page was loaded, when it is loaded again, then NASA is asked only once', async () => {
    // Given
    const { source, photosOnSol } = aCountingSource();
    const cached = cachedSolSource(source);
    await cached.photosOnSol(100, 0);

    // When
    await cached.photosOnSol(100, 0);

    // Then
    expect(photosOnSol).toHaveBeenCalledTimes(1);
  });

  it('given a sol page was loaded, when the same sol is loaded for another camera, then NASA is asked again', async () => {
    // Given
    const { source, photosOnSol } = aCountingSource();
    const cached = cachedSolSource(source);
    await cached.photosOnSol(100, 0);

    // When
    await cached.photosOnSol(100, 0, undefined, 'navcam');

    // Then
    expect(photosOnSol).toHaveBeenCalledTimes(2);
  });

  it('given a cached page older than the cache lifetime, when it is loaded again, then NASA is asked again', async () => {
    // Given
    let time = 0;
    const { source, photosOnSol } = aCountingSource();
    const cached = cachedSolSource(source, () => time);
    await cached.photosOnSol(100, 0);
    time = CACHE_TTL_MS;

    // When
    await cached.photosOnSol(100, 0);

    // Then
    expect(photosOnSol).toHaveBeenCalledTimes(2);
  });

  it('given a request failed, when it is tried again, then NASA is asked again', async () => {
    // Given
    const photosOnSol = vi
      .fn<SolPhotoSource['photosOnSol']>()
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValue(aPhotoPage());
    const cached = cachedSolSource({ ...aSolSource(), photosOnSol });
    await cached.photosOnSol(100, 0).catch(() => {});

    // When
    const page = await cached.photosOnSol(100, 0);

    // Then
    expect(page.photos).toHaveLength(1);
  });

  it('given the first caller gave up, when a second caller asks for the same page, then it still gets it', async () => {
    // Given
    const { source, photosOnSol } = aCountingSource();
    const cached = cachedSolSource(source);
    const controller = new AbortController();
    const abandoned = cached.photosOnSol(100, 0, controller.signal);
    controller.abort();
    await abandoned.catch(() => {});

    // When
    const page = await cached.photosOnSol(100, 0);

    // Then
    expect([page.photos.length, photosOnSol.mock.calls.length]).toEqual([1, 1]);
  });
});
