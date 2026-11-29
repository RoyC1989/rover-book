import { describe, expect, it } from 'vitest';
import { marsTimeAt, noonOfSol, solAt } from './marsClock';

// Calibration data from the live feeds (2026-11-29).
const perseverance = { solZero: '2021-02-18T04:24:17Z' };
const curiosity = { solZero: '2012-08-05T13:50:00Z' };

describe('Mars clock', () => {
  it('given a photo NASA stamped sol 1000, when the sol at its Earth time is computed, then it is 1000', () => {
    // Given
    const takenAt = new Date('2023-12-13T09:18:57Z');

    // When
    const sol = solAt(perseverance, takenAt);

    // Then
    expect(sol).toBe(1000);
  });

  it('given a photo NASA stamped 11:55 local time, when the Mars time at its Earth time is computed, then it is 11:55', () => {
    // Given
    const takenAt = new Date('2026-11-28T23:05:47Z');

    // When
    const time = marsTimeAt(curiosity, takenAt);

    // Then
    expect(time).toBe('11:55');
  });

  it('given sol 1000, when its local noon is computed, then it falls on 13 Dec 2023', () => {
    // When
    const noon = noonOfSol(perseverance, 1000);

    // Then
    expect(noon.slice(0, 10)).toBe('2023-12-13');
  });
});
