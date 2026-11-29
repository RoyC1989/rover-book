import { describe, expect, it } from 'vitest';
import fixture from './__fixtures__/msl-waypoints-current.json';
import { createTraverseSource } from './traverse';
import { aFetchJsonReturning } from '../test/builders';

const URL = 'https://example.test/waypoints.json';

describe('Traverse source', () => {
  it('given the rover location map, when the traverse is requested, then the distance comes from the total in metres', async () => {
    // Given
    const source = createTraverseSource(aFetchJsonReturning(fixture), URL);

    // When
    const { distanceKm } = await source.traverse();

    // Then
    expect(distanceKm).toBeCloseTo(38.67, 2);
  });

  it('given the rover location map, when the traverse is requested, then the last drive sol is returned', async () => {
    // Given
    const source = createTraverseSource(aFetchJsonReturning(fixture), URL);

    // When
    const { lastDriveSol } = await source.traverse();

    // Then
    expect(lastDriveSol).toBe(5082);
  });

  it('given the map format changed, when the traverse is requested, then a feed error is thrown', async () => {
    // Given
    const source = createTraverseSource(
      aFetchJsonReturning({ features: [{ properties: {} }] }),
      URL,
    );

    // When
    const loading = source.traverse();

    // Then
    await expect(loading).rejects.toThrow('Unexpected NASA rover location format');
  });
});
