/** The range of sols that previous/next jumped over because they have no photos. */
export interface SkippedSols {
  first: number;
  last: number;
}

/** The sols strictly between `from` and `to`, or undefined when they are neighbours. */
export function skippedSols(from: number, to: number): SkippedSols | undefined {
  const [low, high] = from < to ? [from, to] : [to, from];
  return high - low > 1 ? { first: low + 1, last: high - 1 } : undefined;
}
