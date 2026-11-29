import { adjacentSolQuery, arrayField, cameraFromTitle, toUtcIso } from './mapping';
import { FeedError } from './http';
import type { FetchJson, Photo, PhotoPage, SolPhotoSource } from './types';

const ENDPOINT = 'https://mars.nasa.gov/rss/api/';
export const PERSEVERANCE_PAGE_SIZE = 50;

interface PerseveranceImage {
  imageid: string;
  sol: number;
  title: string;
  credit: string;
  date_taken_utc: string;
  camera: { instrument: string };
  image_files: { small: string; large: string; full_res: string };
}

function url(params: Record<string, string>): string {
  const query = new URLSearchParams({
    feed: 'raw_images',
    category: 'mars2020',
    feedtype: 'json',
    order: 'sol desc',
    ...params,
  });
  return `${ENDPOINT}?${query}`;
}

export function toPhoto(image: PerseveranceImage): Photo {
  return {
    id: image.imageid,
    title: image.title,
    camera: cameraFromTitle(image.title, image.camera.instrument),
    takenAt: toUtcIso(image.date_taken_utc),
    sol: image.sol,
    thumbnailUrl: image.image_files.small,
    imageUrl: image.image_files.large,
    fullResUrl: image.image_files.full_res,
    credit: image.credit,
  };
}

/** Perseverance (Mars 2020) raw images from mars.nasa.gov. Unofficial feed: see risk R1. */
export function createPerseveranceSource(fetchJson: FetchJson): SolPhotoSource {
  return {
    async latestSol(signal) {
      const body = await fetchJson(url({ num: '1', page: '0' }), signal);
      const newest = arrayField(body, 'images')[0] as PerseveranceImage | undefined;
      if (!newest) throw new FeedError('Perseverance feed returned no images');
      return newest.sol;
    },

    async photosOnSol(sol, page, signal): Promise<PhotoPage> {
      const body = await fetchJson(
        url({
          num: String(PERSEVERANCE_PAGE_SIZE),
          page: String(page),
          condition_2: `${sol}:sol:gte`,
          condition_3: `${sol}:sol:lte`,
        }),
        signal,
      );
      const images = arrayField(body, 'images') as unknown as PerseveranceImage[];
      const total = Number((body as { total_results?: number }).total_results ?? 0);
      return {
        photos: images.map(toPhoto),
        hasMore: (page + 1) * PERSEVERANCE_PAGE_SIZE < total,
      };
    },

    async adjacentSolWithPhotos(sol, direction, signal) {
      if (direction === 'previous' && sol <= 0) return null;
      const body = await fetchJson(
        url({ num: '1', page: '0', ...adjacentSolQuery(sol, direction) }),
        signal,
      );
      const nearest = arrayField(body, 'images')[0] as PerseveranceImage | undefined;
      return nearest?.sol ?? null;
    },
  };
}
