import { useEffect, useRef } from 'react';
import type { Photo } from '../api/types';
import { formatDate, photoAlt } from '../format';
import { ChevronLeft, ChevronRight, Close, ExternalLink } from './Icons';

interface PhotoViewerProps {
  roverName: string;
  photos: Photo[];
  index: number;
  /** More photos exist after the loaded ones; "next" on the last photo asks for them. */
  hasMore: boolean;
  /** True while the next page is loading. */
  loadingMore: boolean;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/** Full-size photo in a native <dialog>: Esc closes it, arrow keys move between photos. */
export function PhotoViewer({
  roverName,
  photos,
  index,
  hasMore,
  loadingMore,
  onIndexChange,
  onClose,
}: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const photo = photos[index];
  const hasPrevious = index > 0;
  const hasNext = (index < photos.length - 1 || hasMore) && !loadingMore;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', ''); // environments without <dialog> support
  }, []);

  // Listen on window (capture phase) so arrow keys work wherever focus is, and run before the
  // sol navigation's listener; preventDefault tells that listener to ignore the key.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      if (event.key === 'ArrowLeft' && hasPrevious) onIndexChange(index - 1);
      if (event.key === 'ArrowRight' && hasNext) onIndexChange(index + 1);
    }
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [index, hasPrevious, hasNext, onIndexChange]);

  if (!photo) return null;
  const alt = photoAlt(roverName, photo.camera, photo.sol, photo.title);

  return (
    // A native <dialog> is interactive: Esc closes it; the click handler only adds "click the backdrop".
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      className="viewer"
      aria-label={alt}
      onClose={onClose}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose(); // click on the backdrop
      }}
    >
      <figure className="viewer-figure">
        <img key={photo.id} src={photo.imageUrl} alt={alt} />
        <figcaption className="viewer-caption">
          <span className="viewer-title">{photo.camera}</span>
          <span>
            {photo.sol !== null && `Sol ${photo.sol} · `}
            {photo.takenAt && formatDate(photo.takenAt)}
            {` · ${photo.credit}`}
          </span>
          <a href={photo.fullResUrl} target="_blank" rel="noreferrer">
            Full resolution <ExternalLink />
          </a>
        </figcaption>
      </figure>
      <button
        type="button"
        className="icon-button viewer-close"
        onClick={onClose}
        aria-label="Close"
        autoFocus
      >
        <Close />
      </button>
      <button
        type="button"
        className="icon-button viewer-previous"
        onClick={() => onIndexChange(index - 1)}
        disabled={!hasPrevious}
        aria-label="Previous photo"
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        className="icon-button viewer-next"
        onClick={() => onIndexChange(index + 1)}
        disabled={!hasNext}
        aria-busy={loadingMore}
        aria-label="Next photo"
      >
        <ChevronRight />
      </button>
    </dialog>
  );
}
