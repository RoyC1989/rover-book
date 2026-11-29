import type { CuratedPhotoSource, FetchJson, Photo, PhotoPage, SolPhotoSource } from '../api/types';
import type { ActiveRover, RetiredRover } from '../rovers';

export function aPhoto(overrides: Partial<Photo> = {}): Photo {
  const id = overrides.id ?? 'photo-1';
  return {
    id,
    title: 'Sol 100: Mast Camera (Mastcam)',
    camera: 'Mast Camera (Mastcam)',
    takenAt: '2021-03-01T12:00:00.000Z',
    sol: 100,
    thumbnailUrl: `https://example.test/${id}-small.jpg`,
    imageUrl: `https://example.test/${id}-large.jpg`,
    fullResUrl: `https://example.test/${id}.png`,
    credit: 'NASA/JPL-Caltech',
    ...overrides,
  };
}

export function aPhotoPage(overrides: Partial<PhotoPage> = {}): PhotoPage {
  return { photos: [aPhoto()], hasMore: false, ...overrides };
}

/** A SolPhotoSource whose answers are set per test. */
export function aSolSource(
  overrides: Partial<{ latestSol: number; pages: Record<number, PhotoPage>; error: Error }> = {},
): SolPhotoSource {
  const { latestSol = 100, pages = { 0: aPhotoPage() }, error } = overrides;
  return {
    latestSol: async () => {
      if (error) throw error;
      return latestSol;
    },
    photosOnSol: async (_sol, page) => {
      if (error) throw error;
      return pages[page] ?? aPhotoPage({ photos: [] });
    },
  };
}

export function aCuratedSource(
  pages: Record<number, PhotoPage> = { 0: aPhotoPage() },
): CuratedPhotoSource {
  return { photos: async (page) => pages[page] ?? aPhotoPage({ photos: [] }) };
}

/** A FetchJson that always answers with `body` and remembers the URLs it was asked for. */
export function aFetchJsonReturning(body: unknown): FetchJson & { urls: string[] } {
  const urls: string[] = [];
  const fetchJson = async (url: string) => {
    urls.push(url);
    return structuredClone(body);
  };
  return Object.assign(fetchJson, { urls });
}

export function anActiveRover(overrides: Partial<ActiveRover> = {}): ActiveRover {
  return {
    kind: 'active',
    id: 'curiosity',
    name: 'Curiosity',
    landingSite: 'Gale Crater',
    landed: '2012-08-06',
    image: 'curiosity.webp',
    source: aSolSource(),
    ...overrides,
  };
}

export function aRetiredRover(overrides: Partial<RetiredRover> = {}): RetiredRover {
  return {
    kind: 'retired',
    id: 'spirit',
    name: 'Spirit',
    landingSite: 'Gusev Crater',
    landed: '2004-01-04',
    missionEnded: '2011-05-25',
    image: 'spirit.webp',
    source: aCuratedSource(),
    ...overrides,
  };
}
