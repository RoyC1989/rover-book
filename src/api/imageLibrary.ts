import { arrayField, toUtcIso } from './mapping';
import type { CuratedPhotoSource, FetchJson, Photo, PhotoPage } from './types';

const ENDPOINT = 'https://images-api.nasa.gov/search';
export const LIBRARY_PAGE_SIZE = 48;

/**
 * Titles of results that aren't photos from the rover on Mars: red-cyan 3-D versions (unreadable
 * without glasses), Earth test rovers, launch and press photos, and rover comparison graphics.
 * Checked against the first 300 results of each search on 2026-11-29.
 */
const NOT_FROM_MARS =
  /\b3-D\b|\bstereo\b|anaglyph|test rover|sandbox|three generations|computer graphic|^KENNEDY SPACE CENTER|\blaunch of\b/i;

interface LibraryLink {
  href: string;
  rel: string;
  width?: number;
}

interface LibraryItem {
  data: { nasa_id: string; title: string; date_created?: string; secondary_creator?: string }[];
  links?: LibraryLink[];
}

function pickLink(links: LibraryLink[], rel: string): string | undefined {
  return links.find((link) => link.rel === rel)?.href;
}

/** The medium-sized rendition (~1280 px wide) when there is one. */
function viewerLink(links: LibraryLink[]): string | undefined {
  return links.find((link) => link.href.includes('~medium.'))?.href ?? pickLink(links, 'preview');
}

export function toPhoto(item: LibraryItem): Photo | null {
  const data = item.data[0];
  const links = item.links ?? [];
  const thumbnail = pickLink(links, 'preview');
  if (!data || !thumbnail) return null;
  return {
    id: data.nasa_id,
    title: data.title,
    camera: 'NASA Image Library',
    takenAt: toUtcIso(data.date_created),
    sol: null,
    thumbnailUrl: thumbnail,
    imageUrl: viewerLink(links) ?? thumbnail,
    fullResUrl: pickLink(links, 'canonical') ?? viewerLink(links) ?? thumbnail,
    credit: data.secondary_creator ?? 'NASA',
  };
}

/** Curated images from the official NASA Image and Video Library, for rovers without a raw feed. */
export function createImageLibrarySource(
  fetchJson: FetchJson,
  query: string,
  /** Extra titles to leave out for this rover, such as another rover's photos. */
  exclude?: RegExp,
): CuratedPhotoSource {
  const keep = (photo: Photo | null): photo is Photo =>
    photo !== null && !NOT_FROM_MARS.test(photo.title) && !exclude?.test(photo.title);

  return {
    async photos(page, signal): Promise<PhotoPage> {
      const params = new URLSearchParams({
        q: query,
        media_type: 'image',
        page_size: String(LIBRARY_PAGE_SIZE),
        page: String(page + 1), // the library counts pages from 1
      });
      const body = await fetchJson(`${ENDPOINT}?${params}`, signal);
      const collection = (body as { collection?: unknown }).collection;
      const items = arrayField(collection, 'items') as unknown as LibraryItem[];
      const links = (collection as { links?: { rel: string }[] }).links ?? [];
      return {
        photos: items.map(toPhoto).filter(keep),
        hasMore: links.some((link) => link.rel === 'next'),
      };
    },
  };
}
