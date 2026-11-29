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

  it('given the Navcam group, when photos are loaded, then all four Navcam instruments are searched', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createCuriositySource(fetchJson);

    // When
    await source.photosOnSol(4000, 0, undefined, 'navcam');

    // Then
    const params = new URL(fetchJson.urls[0]!).searchParams;
    expect(params.get('search')).toBe('|NAV_LEFT_A|NAV_LEFT_B|NAV_RIGHT_A|NAV_RIGHT_B');
  });

  it('given no camera group, when photos are loaded, then no camera search is sent', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createCuriositySource(fetchJson);

    // When
    await source.photosOnSol(4000, 0);

    // Then
    expect(new URL(fetchJson.urls[0]!).searchParams.has('search')).toBe(false);
  });

  it('given a sol, when photos are loaded, then enough items are requested for about 50 photos', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createCuriositySource(fetchJson);

    // When
    await source.photosOnSol(4000, 0);

    // Then
    // Half of the feed's items are thumbnails, which are dropped.
    expect(new URL(fetchJson.urls[0]!).searchParams.get('per_page')).toBe('100');
  });

  it('given the newest feed item, when the latest sol is requested, then its sol is returned', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const { sol } = await source.latest();

    // Then
    expect(sol).toBe(4000);
  });

  it('given the newest feed item, when the latest photos are requested, then their Earth arrival time is returned', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const { receivedAt } = await source.latest();

    // Then
    expect(receivedAt).toBe('2023-11-09T03:00:17.000Z');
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

describe('Curiosity source, nearest sol with photos', () => {
  it('given the next direction, when the nearest sol is requested, then the search starts one sol later', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createCuriositySource(fetchJson);

    // When
    await source.adjacentSolWithPhotos(3990, 'next');

    // Then
    const params = new URL(fetchJson.urls[0]!).searchParams;
    expect([params.get('order'), params.get('condition_2'), params.get('condition_3')]).toEqual([
      'sol asc',
      '3991:sol:gte',
      '1000000:sol:lte',
    ]);
  });

  it('given a feed answer, when the nearest sol is requested, then the sol of the first item is returned', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const sol = await source.adjacentSolWithPhotos(3990, 'next');

    // Then
    expect(sol).toBe(4000);
  });

  it('given sol 0, when the previous sol is requested, then there is none', async () => {
    // Given
    const source = createCuriositySource(aFetchJsonReturning(fixture));

    // When
    const sol = await source.adjacentSolWithPhotos(0, 'previous');

    // Then
    expect(sol).toBeNull();
  });
});
