// Contract tests against the live NASA feeds (risk R1 in MODERNIZATION_PLAN.md).
// Not part of `npm test`: run with `npm run test:contract`, and weekly in CI.
// A failure here means NASA changed a feed: update the adapter and its fixture.
import { describe, expect, it } from 'vitest';
import { fetchJson } from '../src/api/http';
import { createCuriositySource } from '../src/api/curiosity';
import { createImageLibrarySource } from '../src/api/imageLibrary';
import { createPerseveranceSource } from '../src/api/perseverance';
import type { Photo } from '../src/api/types';

function expectUsablePhoto(photo: Photo | undefined) {
  expect(photo).toMatchObject({
    id: expect.any(String),
    camera: expect.any(String),
    thumbnailUrl: expect.stringMatching(/^https:\/\//),
    imageUrl: expect.stringMatching(/^https:\/\//),
  });
}

describe.each([
  ['Curiosity', createCuriositySource(fetchJson), 4000, 'mastcam'],
  ['Perseverance', createPerseveranceSource(fetchJson), 1000, 'mastcam-z'],
])('%s live feed', (_name, source, knownSol, mastcamId) => {
  it('given the live feed, when the latest sol is requested, then it is past a sol known to exist', async () => {
    // When
    const sol = await source.latestSol();

    // Then
    expect(sol).toBeGreaterThan(knownSol);
  });

  it('given a sol known to have photos, when it is loaded, then the photos map to usable photos', async () => {
    // When
    const page = await source.photosOnSol(knownSol, 0);

    // Then
    expectUsablePhoto(page.photos[0]);
  });

  it('given a sol known to have photos, when searching forward from the sol before, then that sol is found', async () => {
    // When
    const sol = await source.adjacentSolWithPhotos(knownSol - 1, 'next');

    // Then
    expect(sol).toBe(knownSol);
  });

  it('given the Mastcam group, when a sol known to have Mastcam photos is loaded, then they are all Mastcam photos', async () => {
    // When
    const { photos } = await source.photosOnSol(knownSol, 0, undefined, mastcamId);

    // Then
    expect(photos.length > 0 && photos.every((photo) => photo.camera.includes('Mastcam'))).toBe(
      true,
    );
  });

  // Regression: the Perseverance feed ignored a lone "sol <= x" filter and returned the newest sol.
  it('given a sol known to have photos, when searching back from the sol after, then that sol is found', async () => {
    // When
    const sol = await source.adjacentSolWithPhotos(knownSol + 1, 'previous');

    // Then
    expect(sol).toBe(knownSol);
  });
});

describe('NASA Image Library live search', () => {
  it('given a rover search, when it is loaded, then the results map to usable photos', async () => {
    // Given
    const source = createImageLibrarySource(fetchJson, 'spirit rover');

    // When
    const page = await source.photos(0);

    // Then
    expectUsablePhoto(page.photos[0]);
  });
});
