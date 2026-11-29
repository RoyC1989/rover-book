import { Link } from 'react-router';
import type { ActiveRover, Rover } from '../rovers';
import { formatDate } from '../format';
import { useAsync } from '../hooks/useAsync';

export function RoverTiles({ rovers }: { rovers: Rover[] }) {
  return (
    <>
      <title>RoverBook: photos from the Mars rovers</title>
      <h1 className="visually-hidden">Choose a Mars rover</h1>
      <ul className="rover-tiles">
        {rovers.map((rover) => (
          <li key={rover.id}>
            <RoverTile rover={rover} />
          </li>
        ))}
      </ul>
    </>
  );
}

function RoverTile({ rover }: { rover: Rover }) {
  return (
    <Link to={`/${rover.id}`} className="rover-tile glass">
      <img src={rover.image} alt="" className="rover-tile-image" width={800} height={600} />
      <div className="rover-tile-body">
        <h2 className="rover-tile-name">{rover.name}</h2>
        <span className={`badge ${rover.kind === 'active' ? 'is-active' : 'is-ended'}`}>
          {rover.kind === 'active' ? 'Active' : 'Mission ended'}
        </span>
        <dl className="facts">
          <dt>Landing site</dt>
          <dd>{rover.landingSite}</dd>
          <dt>Landed</dt>
          <dd>{formatDate(rover.landed)}</dd>
          {rover.kind === 'active' ? (
            <>
              <dt>Latest sol</dt>
              <dd>
                <LatestSol rover={rover} />
              </dd>
            </>
          ) : (
            <>
              <dt>Mission ended</dt>
              <dd>{formatDate(rover.missionEnded)}</dd>
            </>
          )}
        </dl>
      </div>
    </Link>
  );
}

function LatestSol({ rover }: { rover: ActiveRover }) {
  const latest = useAsync((signal) => rover.source.latestSol(signal));
  if (latest.status === 'success') return <>{latest.data.toLocaleString('en-GB')}</>;
  return <>{latest.status === 'loading' ? '…' : 'unavailable'}</>;
}
