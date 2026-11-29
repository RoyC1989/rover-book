import { adjacentSolQuery, arrayField, cameraFromTitle, toUtcIso } from './mapping';
import { FeedError } from './http';
import type { FetchJson, Photo, PhotoPage, SolPhotoSource } from './types';

const ENDPOINT = 'https://mars.nasa.gov/api/v1/raw_image_items/';
export const CURIOSITY_PAGE_SIZE = 50;

interface CuriosityItem {
  id: number;
  imageid: string;
  sol: number;
  instrument: string;
  https_url: string;
  is_thumbnail: boolean;
  title: string;
  date_taken: string;
  image_credit: string;
}

function url(params: Record<string, string>): string {
  const query = new URLSearchParams({ order: 'sol desc', condition_1: 'msl:mission', ...params });
  return `${ENDPOINT}?${query}`;
}

export function toPhoto(item: CuriosityItem): Photo {
  return {
    id: String(item.id),
    title: item.title,
    camera: cameraFromTitle(item.title, item.instrument),
    takenAt: toUtcIso(item.date_taken),
    sol: item.sol,
    // The feed has a single size per image; the grid lazy-loads it.
    thumbnailUrl: item.https_url,
    imageUrl: item.https_url,
    fullResUrl: item.https_url,
    credit: item.image_credit,
  };
}

/** Curiosity (Mars Science Laboratory) raw images from mars.nasa.gov. Unofficial feed: see risk R1. */
export function createCuriositySource(fetchJson: FetchJson): SolPhotoSource {
  return {
    async latestSol(signal) {
      const body = await fetchJson(url({ per_page: '1', page: '0' }), signal);
      const newest = arrayField(body, 'items')[0] as CuriosityItem | undefined;
      if (!newest) throw new FeedError('Curiosity feed returned no images');
      return newest.sol;
    },

    async photosOnSol(sol, page, signal): Promise<PhotoPage> {
      const body = await fetchJson(
        url({
          per_page: String(CURIOSITY_PAGE_SIZE),
          page: String(page),
          condition_2: `${sol}:sol:gte`,
          condition_3: `${sol}:sol:lte`,
        }),
        signal,
      );
      const items = arrayField(body, 'items') as unknown as CuriosityItem[];
      return {
        photos: items.filter((item) => !item.is_thumbnail).map(toPhoto),
        hasMore: (body as { more?: boolean }).more === true,
      };
    },

    async adjacentSolWithPhotos(sol, direction, signal) {
      if (direction === 'previous' && sol <= 0) return null;
      const body = await fetchJson(
        url({ per_page: '1', page: '0', ...adjacentSolQuery(sol, direction) }),
        signal,
      );
      const nearest = arrayField(body, 'items')[0] as CuriosityItem | undefined;
      return nearest?.sol ?? null;
    },
  };
}
