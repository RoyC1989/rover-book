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

/** A camera, or a set of cameras shown as one (for example the left and right Navcam). */
export interface CameraGroup {
  /** Stable id, used in the URL (`?camera=navcam`). */
  id: string;
  label: string;
}

/**
 * Raw images of an active rover, browsed one sol at a time. Pages are 0-based.
 * `cameraId` (one of `cameras`) limits results to that camera group; omit it for all cameras.
 */
export interface SolPhotoSource {
  readonly cameras: readonly CameraGroup[];
  latestSol(signal?: AbortSignal): Promise<number>;
  photosOnSol(
    sol: number,
    page: number,
    signal?: AbortSignal,
    cameraId?: string,
  ): Promise<PhotoPage>;
  /** The nearest sol before or after `sol` that has photos, or null when there is none. */
  adjacentSolWithPhotos(
    sol: number,
    direction: SolDirection,
    signal?: AbortSignal,
    cameraId?: string,
  ): Promise<number | null>;
}

export type SolDirection = 'previous' | 'next';

/** A curated collection (NASA Image Library) for rovers without a raw image feed. Pages are 0-based. */
export interface CuratedPhotoSource {
  photos(page: number, signal?: AbortSignal): Promise<PhotoPage>;
}

export type FetchJson = (url: string, signal?: AbortSignal) => Promise<unknown>;
