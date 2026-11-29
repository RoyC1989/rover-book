import type { FetchJson } from './types';

export class FeedError extends Error {
  override name = 'FeedError';
}

export const fetchJson: FetchJson = async (url, signal) => {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new FeedError(`NASA feed responded with ${response.status}`);
  }
  return response.json();
};
