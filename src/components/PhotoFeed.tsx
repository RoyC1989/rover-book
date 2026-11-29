import { useState, type ReactNode } from 'react';
import { usePagedPhotos, type LoadPage } from '../hooks/usePagedPhotos';
import { PhotoGrid } from './PhotoGrid';
import { PhotoViewer } from './PhotoViewer';
import { StatusMessage } from './StatusMessage';

interface PhotoFeedProps {
  roverName: string;
  loadPage: LoadPage;
  emptyMessage: string;
  /** Shown with the empty message, for example links to nearby sols. */
  emptyActions?: ReactNode;
}

/** A paged grid of photos with loading, empty and error states, and a viewer. */
export function PhotoFeed({ roverName, loadPage, emptyMessage, emptyActions }: PhotoFeedProps) {
  const { photos, status, error, hasMore, loadMore, retry } = usePagedPhotos(loadPage);
  // `openIndex` can be one past the loaded photos while the viewer waits for the next page.
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const shownIndex = openIndex === null ? null : Math.min(openIndex, photos.length - 1);
  const waitingForPage = openIndex !== null && openIndex >= photos.length;

  function showPhoto(index: number) {
    if (index >= photos.length) {
      if (status === 'error') retry();
      else if (status === 'ready') loadMore();
    }
    setOpenIndex(index);
  }

  if (status === 'ready' && photos.length === 0 && !hasMore) {
    return <StatusMessage title={emptyMessage} actions={emptyActions} />;
  }

  return (
    <>
      {photos.length > 0 && (
        <PhotoGrid roverName={roverName} photos={photos} onOpen={setOpenIndex} />
      )}
      {status === 'loading' && <StatusMessage title="Loading photos…" busy />}
      {status === 'error' && (
        <StatusMessage
          title="Couldn't load photos from NASA."
          detail={error?.message}
          onRetry={retry}
        />
      )}
      {status === 'ready' && hasMore && (
        <div className="load-more">
          <button type="button" className="button" onClick={loadMore}>
            Load more photos
          </button>
        </div>
      )}
      {shownIndex !== null && (
        <PhotoViewer
          roverName={roverName}
          photos={photos}
          index={shownIndex}
          hasMore={hasMore}
          loadingMore={waitingForPage && status === 'loading'}
          onIndexChange={showPhoto}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
