import type {
  CameraGroup,
  CuratedPhotoSource,
  FetchJson,
  Traverse,
  TraverseSource,
  Photo,
  PhotoPage,
  SolPhotoSource,
} from '../api/types';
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

/**
 * A SolPhotoSource whose answers are set per test.
 * `emptySols` are the sols without photos that previous/next should skip.
 * With a camera filter, a page keeps only the photos whose `camera` is that group's label.
 */
export function aSolSource(
  overrides: Partial<{
    latestSol: number;
    pages: Record<number, PhotoPage>;
    emptySols: number[];
    error: Error;
    cameras: CameraGroup[];
    receivedAt: string | null;
  }> = {},
): SolPhotoSource {
  const {
    latestSol = 100,
    pages = { 0: aPhotoPage() },
    emptySols = [],
    error,
    receivedAt = '2021-03-01T14:00:00.000Z',
    cameras = [
      { id: 'navcam', label: 'Navcam' },
      { id: 'mastcam', label: 'Mastcam' },
    ],
  } = overrides;
  return {
    cameras,
    adjacentSolWithPhotos: async (sol, direction) => {
      if (error) throw error;
      const stepBy = direction === 'next' ? 1 : -1;
      let candidate = sol + stepBy;
      while (emptySols.includes(candidate)) candidate += stepBy;
      return candidate >= 0 && candidate <= latestSol ? candidate : null;
    },
    latest: async () => {
      if (error) throw error;
      return { sol: latestSol, receivedAt };
    },
    photosOnSol: async (_sol, page, _signal, cameraId) => {
      if (error) throw error;
      const result = pages[page] ?? aPhotoPage({ photos: [] });
      const label = cameras.find(({ id }) => id === cameraId)?.label;
      return label
        ? { ...result, photos: result.photos.filter((photo) => photo.camera === label) }
        : result;
    },
  };
}

export function aTraverseSource(overrides: Partial<Traverse> = {}): TraverseSource {
  return { traverse: async () => ({ distanceKm: 30.25, lastDriveSol: 90, ...overrides }) };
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
    solZero: '2012-08-05T13:50:00Z',
    image: 'curiosity.webp',
    source: aSolSource(),
    traverse: aTraverseSource(),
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
