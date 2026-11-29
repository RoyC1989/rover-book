import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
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

interface PhotoLocationState {
  /** Set on the history entry pushed when a photo was opened from the grid, so closing goes back. */
  photoOpenedHere?: boolean;
}

/**
 * A paged grid of photos with loading, empty and error states, and a viewer.
 * The open photo lives in the URL (`?photo=<id>`), so it can be shared and the back button closes
 * it. A link to a photo on a later page loads pages until the photo is found.
 */
export function PhotoFeed({ roverName, loadPage, emptyMessage, emptyActions }: PhotoFeedProps) {
  const { photos, status, error, hasMore, loadMore, retry } = usePagedPhotos(loadPage);
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as PhotoLocationState | null;
  const photoId = new URLSearchParams(location.search).get('photo');
  const openIndex = photoId === null ? -1 : photos.findIndex(({ id }) => id === photoId);
  // "Next" on the last loaded photo: the number of photos loaded when it was pressed.
  const [advancingFrom, setAdvancingFrom] = useState<number | null>(null);

  function setPhoto(id: string | null, how: 'push' | 'replace') {
    const params = new URLSearchParams(location.search);
    if (id === null) params.delete('photo');
    else params.set('photo', id);
    const search = params.size > 0 ? `?${params}` : '';
    navigate(
      { search },
      how === 'push'
        ? { state: { ...state, photoOpenedHere: true } }
        : { replace: true, state: location.state },
    );
  }

  // A shared link to a photo that isn't loaded yet: keep loading pages until it shows up.
  const looking = photoId !== null && openIndex === -1 && status === 'ready' && hasMore;
  useEffect(() => {
    if (looking) loadMore();
  }, [looking, loadMore]);

  // The page asked for by "Next" has arrived: put its first photo in the URL, which opens it.
  // `advancingFrom` is cleared by the next user action (another step, or closing).
  const arrivedId = advancingFrom === null ? undefined : photos[advancingFrom]?.id;
  useEffect(() => {
    if (arrivedId !== undefined && arrivedId !== photoId) setPhoto(arrivedId, 'replace');
    // Only react to the page arriving, not to every render's new `setPhoto`.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies, react-hooks/exhaustive-deps
  }, [arrivedId]);

  function showPhoto(index: number) {
    const photo = photos[index];
    if (photo) {
      setAdvancingFrom(null);
      setPhoto(photo.id, 'replace');
      return;
    }
    setAdvancingFrom(photos.length);
    if (status === 'error') retry();
    else loadMore();
  }

  function close() {
    setAdvancingFrom(null);
    if (state?.photoOpenedHere) navigate(-1);
    else setPhoto(null, 'replace');
  }

  if (status === 'ready' && photos.length === 0 && !hasMore) {
    return <StatusMessage title={emptyMessage} actions={emptyActions} />;
  }

  return (
    <>
      {photos.length > 0 && (
        <PhotoGrid
          roverName={roverName}
          photos={photos}
          onOpen={(index) => setPhoto(photos[index]?.id ?? null, 'push')}
        />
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
      {openIndex !== -1 && (
        <PhotoViewer
          roverName={roverName}
          photos={photos}
          index={openIndex}
          hasMore={hasMore}
          loadingMore={advancingFrom !== null && status === 'loading'}
          onIndexChange={showPhoto}
          onClose={close}
        />
      )}
    </>
  );
}
