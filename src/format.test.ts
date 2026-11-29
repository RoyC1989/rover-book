import { describe, expect, it } from 'vitest';
import { formatAgo } from './format';

const now = new Date('2026-11-29T15:00:00Z');

describe('formatAgo', () => {
  it('given a time 15 hours ago, when it is formatted, then it reads in hours', () => {
    // When
    const text = formatAgo('2026-11-29T00:00:00Z', now);

    // Then
    expect(text).toBe('15 hours ago');
  });

  it('given a time 10 days ago, when it is formatted, then it reads in days', () => {
    // When
    const text = formatAgo('2026-11-19T15:00:00Z', now);

    // Then
    expect(text).toBe('10 days ago');
  });
});
