import { useEffect, useRef, useState } from 'react';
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

/** A horizontal move at least this long (in CSS px), and clearly more sideways than vertical, is a swipe. */
const SWIPE_MIN_PX = 50;

/**
 * Full-size photo in a native <dialog>: Esc closes it; arrow keys and swiping left or right move
 * between photos.
 */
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
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const photo = photos[index];
  const hasPrevious = index > 0;
  const hasNext = (index < photos.length - 1 || hasMore) && !loadingMore;

  function step(direction: -1 | 1) {
    if (direction === -1 ? hasPrevious : hasNext) onIndexChange(index + direction);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', ''); // environments without <dialog> support
    // showModal() focuses the first focusable element (the "Full resolution" link, which then
    // shows a focus ring); start on Close instead.
    closeRef.current?.focus();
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
      onTouchStart={(event) => {
        // One finger only: two fingers are a pinch-zoom, not a swipe.
        const touch = event.touches.length === 1 ? event.touches[0] : undefined;
        swipeStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={(event) => {
        const start = swipeStart.current;
        const touch = event.changedTouches[0];
        swipeStart.current = null;
        if (!start || !touch) return;
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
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
          <ShareButton key={photo.id} title={alt} />
        </figcaption>
      </figure>
      <button
        type="button"
        ref={closeRef}
        className="icon-button viewer-close"
        onClick={onClose}
        aria-label="Close"
      >
        <Close />
      </button>
      <button
        type="button"
        className="icon-button viewer-previous"
        onClick={() => step(-1)}
        disabled={!hasPrevious}
        aria-label="Previous photo"
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        className="icon-button viewer-next"
        onClick={() => step(1)}
        disabled={!hasNext}
        aria-busy={loadingMore}
        aria-label="Next photo"
      >
        <ChevronRight />
      </button>
    </dialog>
  );
}

/**
 * The URL already points at the open photo (`?photo=`). Uses the phone's share sheet when there is
 * one, otherwise copies the link.
 */
function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // Share sheet dismissed, or no clipboard access: nothing to do.
    }
  }

  return (
    <button type="button" className="link-button" onClick={share}>
      {copied ? 'Link copied' : 'Share'}
    </button>
  );
}
