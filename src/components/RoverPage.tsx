import { useCallback } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import type { ActiveRover, RetiredRover, Rover } from '../rovers';
import { formatDate } from '../format';
import { useAsync } from '../hooks/useAsync';
import { NotFound } from './NotFound';
import { PhotoFeed } from './PhotoFeed';
import { SolNavigator } from './SolNavigator';
import { StatusMessage } from './StatusMessage';

export function RoverPage({ rovers }: { rovers: Rover[] }) {
  const { roverId, sol } = useParams();
  const rover = rovers.find((candidate) => candidate.id === roverId);
  if (!rover) return <NotFound />;

  return rover.kind === 'active' ? (
    <ActiveRoverGallery key={rover.id} rover={rover} solParam={sol} />
  ) : sol === undefined ? (
    <RetiredRoverGallery key={rover.id} rover={rover} />
  ) : (
    <NotFound />
  );
}

function RoverHeading({ rover, detail }: { rover: Rover; detail: string }) {
  return (
    <div className="page-heading">
      <h1>{rover.name}</h1>
      <p>{detail}</p>
    </div>
  );
}

function ActiveRoverGallery({ rover, solParam }: { rover: ActiveRover; solParam?: string }) {
  const navigate = useNavigate();
  const latest = useAsync((signal) => rover.source.latestSol(signal));
  const goToSol = useCallback(
    (sol: number) => navigate(`/${rover.id}/sol/${sol}`),
    [navigate, rover.id],
  );

  const heading = (
    <RoverHeading
      rover={rover}
      detail={`${rover.landingSite} · landed ${formatDate(rover.landed)}`}
    />
  );
  if (latest.status === 'loading')
    return (
      <>
        {heading}
        <StatusMessage title="Finding the latest sol…" />
      </>
    );
  if (latest.status === 'error') {
    return (
      <>
        {heading}
        <StatusMessage
          title={`Couldn't reach NASA's ${rover.name} feed.`}
          detail={latest.error.message}
          onRetry={latest.retry}
        />
      </>
    );
  }

  const latestSol = latest.data;
  const sol = solParam === undefined ? latestSol : Number(solParam);
  if (solParam === undefined || !Number.isInteger(sol) || sol < 0 || sol > latestSol) {
    return <Navigate to={`/${rover.id}/sol/${latestSol}`} replace />;
  }

  return (
    <>
      <title>{`${rover.name}, sol ${sol} · RoverBook`}</title>
      {heading}
      <SolNavigator sol={sol} latestSol={latestSol} onSolChange={goToSol} />
      <PhotoFeed
        key={sol}
        roverName={rover.name}
        loadPage={(page, signal) => rover.source.photosOnSol(sol, page, signal)}
        emptyMessage={`No photos were sent back on sol ${sol}.`}
      />
    </>
  );
}

function RetiredRoverGallery({ rover }: { rover: RetiredRover }) {
  return (
    <>
      <title>{`${rover.name} · RoverBook`}</title>
      <RoverHeading
        rover={rover}
        detail={`${rover.landingSite} · ${formatDate(rover.landed)} – ${formatDate(rover.missionEnded)} · highlights from the NASA Image Library`}
      />
      <PhotoFeed
        roverName={rover.name}
        loadPage={(page, signal) => rover.source.photos(page, signal)}
        emptyMessage="NASA's Image Library returned no photos."
      />
    </>
  );
}
