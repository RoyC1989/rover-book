import { useState } from 'react';
import type { Photo } from '../api/types';
import { photoAlt } from '../format';

interface PhotoGridProps {
  roverName: string;
  photos: Photo[];
  onOpen: (index: number) => void;
}

export function PhotoGrid({ roverName, photos, onOpen }: PhotoGridProps) {
  return (
    <ul className="photo-grid">
      {photos.map((photo, index) => (
        <li key={photo.id}>
          <PhotoTile roverName={roverName} photo={photo} onOpen={() => onOpen(index)} />
        </li>
      ))}
    </ul>
  );
}

function PhotoTile({
  roverName,
  photo,
  onOpen,
}: {
  roverName: string;
  photo: Photo;
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <button
      type="button"
      className={`photo-tile${loaded ? ' is-loaded' : ''}`}
      onClick={onOpen}
      aria-label={`Open ${photoAlt(roverName, photo.camera, photo.sol, photo.title)}`}
    >
      <img
        src={photo.thumbnailUrl}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
      />
    </button>
  );
}
