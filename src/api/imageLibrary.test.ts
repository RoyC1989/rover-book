import { describe, expect, it } from 'vitest';
import fixture from './__fixtures__/image-library.json';
import { createImageLibrarySource } from './imageLibrary';
import { aFetchJsonReturning } from '../test/builders';

describe('NASA Image Library source', () => {
  it('given a search result, when it is mapped, then the viewer uses the medium rendition', async () => {
    // Given
    const source = createImageLibrarySource(aFetchJsonReturning(fixture), 'spirit rover');

    // When
    const [photo] = (await source.photos(0)).photos;

    // Then
    expect(photo?.imageUrl).toMatch(/~medium\.jpg$/);
  });

  it('given a search result, when it is mapped, then the full-resolution link is the original', async () => {
    // Given
    const source = createImageLibrarySource(aFetchJsonReturning(fixture), 'spirit rover');

    // When
    const [photo] = (await source.photos(0)).photos;

    // Then
    expect(photo?.fullResUrl).toMatch(/~orig\.jpg$/);
  });

  it('given a result without a preview image, when results are loaded, then it is skipped', async () => {
    // Given
    const withoutPreview = { ...fixture.collection.items[0]!, links: [] };
    const body = { collection: { ...fixture.collection, items: [withoutPreview] } };
    const source = createImageLibrarySource(aFetchJsonReturning(body), 'spirit rover');

    // When
    const page = await source.photos(0);

    // Then
    expect(page.photos).toEqual([]);
  });

  it('given a next link, when results are loaded, then the page reports more', async () => {
    // Given
    const source = createImageLibrarySource(aFetchJsonReturning(fixture), 'spirit rover');

    // When
    const page = await source.photos(0);

    // Then
    expect(page.hasMore).toBe(true);
  });

  it('given the first app page, when results are loaded, then library page 1 is requested', async () => {
    // Given
    const fetchJson = aFetchJsonReturning(fixture);
    const source = createImageLibrarySource(fetchJson, 'spirit rover');

    // When
    await source.photos(0);

    // Then
    expect(new URL(fetchJson.urls[0]!).searchParams.get('page')).toBe('1');
  });
});
