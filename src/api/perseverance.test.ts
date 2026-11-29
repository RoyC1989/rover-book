import { describe, expect, it } from 'vitest';
import fixture from './__fixtures__/perseverance-sol.json';
import { createPerseveranceSource, PERSEVERANCE_PAGE_SIZE } from './perseverance';
import { aFetchJsonReturning } from '../test/builders';

describe('Perseverance source', () => {
  it('given a feed image, when it is mapped, then the grid uses the small rendition', async () => {
    // Given
    const source = createPerseveranceSource(aFetchJsonReturning(fixture));

    // When
    const [photo] = (await source.photosOnSol(1000, 0)).photos;

    // Then
    expect(photo?.thumbnailUrl).toBe(fixture.images[0]!.image_files.small);
  });

  it('given a feed image, when it is mapped, then the viewer uses the large rendition', async () => {
    // Given
    const source = createPerseveranceSource(aFetchJsonReturning(fixture));

    // When
    const [photo] = (await source.photosOnSol(1000, 0)).photos;

    // Then
    expect(photo?.imageUrl).toBe(fixture.images[0]!.image_files.large);
  });

  it('given a timestamp without a time zone, when it is mapped, then it is read as UTC', async () => {
    // Given
    const image = { ...fixture.images[0]!, date_taken_utc: '2023-12-13T09:18:57.463' };
    const source = createPerseveranceSource(aFetchJsonReturning({ ...fixture, images: [image] }));

    // When
    const [photo] = (await source.photosOnSol(1000, 0)).photos;

    // Then
    expect(photo?.takenAt).toBe('2023-12-13T09:18:57.463Z');
  });

  it('given the Mastcam-Z group, when the next sol is requested, then only Mastcam-Z is searched', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createPerseveranceSource(fetchJson);

    // When
    await source.adjacentSolWithPhotos(1000, 'next', undefined, 'mastcam-z');

    // Then
    const params = new URL(fetchJson.urls[0]!).searchParams;
    expect(params.get('search')).toBe('|MCZ_LEFT|MCZ_RIGHT');
  });

  it('given more results than fit on this page, when photos are loaded, then the page reports more', async () => {
    // Given
    const body = { ...fixture, total_results: PERSEVERANCE_PAGE_SIZE + 1 };
    const source = createPerseveranceSource(aFetchJsonReturning(body));

    // When
    const page = await source.photosOnSol(1000, 0);

    // Then
    expect(page.hasMore).toBe(true);
  });

  it('given the last page, when photos are loaded, then the page reports no more', async () => {
    // Given
    const body = { ...fixture, total_results: PERSEVERANCE_PAGE_SIZE };
    const source = createPerseveranceSource(aFetchJsonReturning(body));

    // When
    const page = await source.photosOnSol(1000, 0);

    // Then
    expect(page.hasMore).toBe(false);
  });

  it('given the newest feed image, when the latest photos are requested, then their Earth arrival time is returned', async () => {
    // Given
    const source = createPerseveranceSource(aFetchJsonReturning(fixture));

    // When
    const { receivedAt } = await source.latest();

    // Then
    expect(receivedAt).toBe('2023-12-14T02:22:19.000Z');
  });

  it('given the feed format changed, when the latest sol is requested, then a feed error is thrown', async () => {
    // Given
    const source = createPerseveranceSource(aFetchJsonReturning({ photos: [] }));

    // When
    const loading = source.latest();

    // Then
    await expect(loading).rejects.toThrow('Unexpected NASA feed format');
  });
});

describe('Perseverance source, nearest sol with photos', () => {
  it('given the previous direction, when the nearest sol is requested, then the search starts one sol earlier', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createPerseveranceSource(fetchJson);

    // When
    await source.adjacentSolWithPhotos(1005, 'previous');

    // Then
    const params = new URL(fetchJson.urls[0]!).searchParams;
    expect([params.get('order'), params.get('condition_2'), params.get('condition_3')]).toEqual([
      'sol desc',
      '0:sol:gte',
      '1004:sol:lte',
    ]);
  });

  it('given no sol with photos in that direction, when the nearest sol is requested, then there is none', async () => {
    // Given
    const source = createPerseveranceSource(aFetchJsonReturning({ ...fixture, images: [] }));

    // When
    const sol = await source.adjacentSolWithPhotos(1005, 'next');

    // Then
    expect(sol).toBeNull();
  });
});
