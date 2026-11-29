import { describe, expect, it } from 'vitest';
import fixture from './__fixtures__/curiosity-sol.json';
import { createCuriositySource } from './curiosity';
import { aFetchJsonReturning } from '../test/builders';

describe('Curiosity source', () => {
  it('given a sol with full images and thumbnails, when photos are loaded, then thumbnails are left out', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const page = await source.photosOnSol(4000, 0);

    // Then
    expect(page.photos).toHaveLength(1);
  });

  it('given a feed item, when it is mapped, then the camera name comes from the title', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const [photo] = (await source.photosOnSol(4000, 0)).photos;

    // Then
    expect(photo?.camera).toBe('Mast Camera (Mastcam)');
  });

  it('given the feed says there are more items, when photos are loaded, then the page reports more', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning({ ...fixture, more: true }));

    // When
    const page = await source.photosOnSol(4000, 0);

    // Then
    expect(page.hasMore).toBe(true);
  });

  it('given a sol, when photos are loaded, then only that sol is requested', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createCuriositySource(fetchJson);

    // When
    await source.photosOnSol(4000, 2);

    // Then
    const params = new URL(fetchJson.urls[0]!).searchParams;
    expect([params.get('condition_2'), params.get('condition_3')]).toEqual([
      '4000:sol:gte',
      '4000:sol:lte',
    ]);
  });

  it('given the newest feed item, when the latest sol is requested, then its sol is returned', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const sol = await source.latestSol();

    // Then
    expect(sol).toBe(4000);
  });

  it('given the feed format changed, when photos are loaded, then a feed error is thrown', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning({ results: [] }));

    // When
    const loading = source.photosOnSol(4000, 0);

    // Then
    await expect(loading).rejects.toThrow('Unexpected NASA feed format');
  });
});
