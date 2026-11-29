import { Link } from 'react-router';
import type { CameraGroup } from '../api/types';

interface CameraFilterProps {
  cameras: readonly CameraGroup[];
  /** The selected camera group, or undefined for all cameras. */
  selected: CameraGroup | undefined;
}

/** Links that set `?camera=` on the current sol; "All cameras" clears it. */
export function CameraFilter({ cameras, selected }: CameraFilterProps) {
  const options = [{ id: undefined, label: 'All cameras' }, ...cameras];
  return (
    <nav className="camera-filter" aria-label="Cameras">
      {options.map((camera) => (
        <Link
          key={camera.id ?? 'all'}
          to={{ search: camera.id ? `?camera=${camera.id}` : '' }}
          className="chip"
          aria-current={camera.id === selected?.id ? 'true' : undefined}
        >
          {camera.label}
        </Link>
      ))}
    </nav>
  );
}
