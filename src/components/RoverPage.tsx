import { useCallback, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import type { SolDirection } from '../api/types';
import type { ActiveRover, RetiredRover, Rover } from '../rovers';
import { formatDate } from '../format';
import { noonOfSol } from '../marsClock';
import { useAsync } from '../hooks/useAsync';
import { NotFound } from './NotFound';
import { PhotoFeed } from './PhotoFeed';
import { skippedSols, type SkippedSols } from '../skippedSols';
import { SkippedSolsNote } from './SkippedSolsNote';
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
  const skipped = (useLocation().state as { skipped?: SkippedSols } | null)?.skipped;
  const latest = useAsync((signal) => rover.source.latestSol(signal));
  const [stepping, setStepping] = useState(false);

  const goToSol = useCallback(
    (sol: number, from?: number) =>
      navigate(`/${rover.id}/sol/${sol}`, {
        state: from === undefined ? null : { skipped: skippedSols(from, sol) },
      }),
    [navigate, rover.id],
  );

  const currentSol = solParam === undefined ? null : Number(solParam);
  const step = useCallback(
    async (direction: SolDirection) => {
      if (currentSol === null) return;
      setStepping(true);
      let target: number | null;
      try {
        target = await rover.source.adjacentSolWithPhotos(currentSol, direction);
      } catch {
        // If the lookup fails, fall back to plain ±1 so navigation keeps working.
        target = direction === 'next' ? currentSol + 1 : currentSol - 1;
      }
      setStepping(false);
      if (target !== null) goToSol(target, currentSol);
    },
    [currentSol, rover.source, goToSol],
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
      <SolNavigator
        sol={sol}
        latestSol={latestSol}
        earthDate={formatDate(noonOfSol(rover, sol))}
        busy={stepping}
        onStep={step}
        onSolChange={goToSol}
      />
      {skipped && <SkippedSolsNote skipped={skipped} />}
      <PhotoFeed
        key={sol}
        roverName={rover.name}
        loadPage={(page, signal) => rover.source.photosOnSol(sol, page, signal)}
        emptyMessage={`No photos were sent back on sol ${sol}.`}
        emptyActions={
          <>
            <button
              type="button"
              className="button"
              onClick={() => step('previous')}
              disabled={stepping || sol === 0}
            >
              Previous sol with photos
            </button>
            <button
              type="button"
              className="button"
              onClick={() => step('next')}
              disabled={stepping || sol === latestSol}
            >
              Next sol with photos
            </button>
          </>
        }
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
