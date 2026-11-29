/** A photo as the app uses it. Adapters map each NASA feed to this shape. */
export interface Photo {
  id: string;
  title: string;
  camera: string;
  /** ISO 8601 timestamp (UTC), or null when the feed does not say. */
  takenAt: string | null;
  sol: number | null;
  thumbnailUrl: string;
  imageUrl: string;
  fullResUrl: string;
  credit: string;
}

export interface PhotoPage {
  photos: Photo[];
  hasMore: boolean;
}

/** Raw images of an active rover, browsed one sol at a time. Pages are 0-based. */
export interface SolPhotoSource {
  latestSol(signal?: AbortSignal): Promise<number>;
  photosOnSol(sol: number, page: number, signal?: AbortSignal): Promise<PhotoPage>;
}

/** A curated collection (NASA Image Library) for rovers without a raw image feed. Pages are 0-based. */
export interface CuratedPhotoSource {
  photos(page: number, signal?: AbortSignal): Promise<PhotoPage>;
}

export type FetchJson = (url: string, signal?: AbortSignal) => Promise<unknown>;
