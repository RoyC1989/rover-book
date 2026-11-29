import { useState } from 'react';
import { usePagedPhotos, type LoadPage } from '../hooks/usePagedPhotos';
import { PhotoGrid } from './PhotoGrid';
import { PhotoViewer } from './PhotoViewer';
import { StatusMessage } from './StatusMessage';

interface PhotoFeedProps {
  roverName: string;
  loadPage: LoadPage;
  emptyMessage: string;
}

/** A paged grid of photos with loading, empty and error states, and a viewer. */
export function PhotoFeed({ roverName, loadPage, emptyMessage }: PhotoFeedProps) {
  const { photos, status, error, hasMore, loadMore, retry } = usePagedPhotos(loadPage);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (status === 'ready' && photos.length === 0 && !hasMore) {
    return <StatusMessage title={emptyMessage} />;
  }

  return (
    <>
      {photos.length > 0 && (
        <PhotoGrid roverName={roverName} photos={photos} onOpen={setOpenIndex} />
      )}
      {status === 'loading' && <StatusMessage title="Loading photos…" />}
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
      {openIndex !== null && (
        <PhotoViewer
          roverName={roverName}
          photos={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
