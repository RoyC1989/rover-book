import {
  adjacentSolQuery,
  arrayField,
  cameraFromTitle,
  cameraSearch,
  toUtcIso,
  type InstrumentGroup,
} from './mapping';
import { FeedError } from './http';
import type { FetchJson, Photo, PhotoPage, SolPhotoSource } from './types';

const ENDPOINT = 'https://mars.nasa.gov/api/v1/raw_image_items/';
/**
 * Feed items per page. Every photo comes with a separate 160 px thumbnail item, which `per_page`
 * counts and the adapter drops, so 100 items give about 50 photos, like Perseverance. The feed has
 * no filter for thumbnails, and they are too small for the grid (checked 2026-11-29).
 */
export const CURIOSITY_ITEMS_PER_PAGE = 100;

/** Instrument codes per camera group, from sampling the feed (2026-11-29). */
export const CURIOSITY_CAMERAS: readonly InstrumentGroup[] = [
  { id: 'mastcam', label: 'Mastcam', instruments: ['MAST_LEFT', 'MAST_RIGHT'] },
  {
    id: 'navcam',
    label: 'Navcam',
    instruments: ['NAV_LEFT_A', 'NAV_LEFT_B', 'NAV_RIGHT_A', 'NAV_RIGHT_B'],
  },
  {
    id: 'hazcam',
    label: 'Hazcam',
    instruments: [
      'FHAZ_LEFT_A',
      'FHAZ_LEFT_B',
      'FHAZ_RIGHT_A',
      'FHAZ_RIGHT_B',
      'RHAZ_LEFT_A',
      'RHAZ_LEFT_B',
      'RHAZ_RIGHT_A',
      'RHAZ_RIGHT_B',
    ],
  },
  { id: 'chemcam', label: 'ChemCam', instruments: ['CHEMCAM_RMI'] },
  { id: 'mahli', label: 'MAHLI', instruments: ['MAHLI'] },
  { id: 'mardi', label: 'MARDI', instruments: ['MARDI'] },
];

interface CuriosityItem {
  id: number;
  imageid: string;
  sol: number;
  instrument: string;
  https_url: string;
  is_thumbnail: boolean;
  title: string;
  date_taken: string;
  date_received?: string;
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
    cameras: CURIOSITY_CAMERAS,

    async latest(signal) {
      const body = await fetchJson(url({ per_page: '1', page: '0' }), signal);
      const newest = arrayField(body, 'items')[0] as CuriosityItem | undefined;
      if (!newest) throw new FeedError('Curiosity feed returned no images');
      return { sol: newest.sol, receivedAt: toUtcIso(newest.date_received) };
    },

    async photosOnSol(sol, page, signal, cameraId): Promise<PhotoPage> {
      const body = await fetchJson(
        url({
          per_page: String(CURIOSITY_ITEMS_PER_PAGE),
          page: String(page),
          condition_2: `${sol}:sol:gte`,
          condition_3: `${sol}:sol:lte`,
          ...cameraSearch(CURIOSITY_CAMERAS, cameraId),
        }),
        signal,
      );
      const items = arrayField(body, 'items') as unknown as CuriosityItem[];
      return {
        photos: items.filter((item) => !item.is_thumbnail).map(toPhoto),
        hasMore: (body as { more?: boolean }).more === true,
      };
    },

    async adjacentSolWithPhotos(sol, direction, signal, cameraId) {
      if (direction === 'previous' && sol <= 0) return null;
      const body = await fetchJson(
        url({
          per_page: '1',
          page: '0',
          ...adjacentSolQuery(sol, direction),
          ...cameraSearch(CURIOSITY_CAMERAS, cameraId),
        }),
        signal,
      );
      const nearest = arrayField(body, 'items')[0] as CuriosityItem | undefined;
      return nearest?.sol ?? null;
    },
  };
}
