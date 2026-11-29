import { useCallback, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import type { SolDirection } from '../api/types';
import type { ActiveRover, RetiredRover, Rover } from '../rovers';
import { formatDate } from '../format';
import { noonOfSol } from '../marsClock';
import { useAsync } from '../hooks/useAsync';
import { CameraFilter } from './CameraFilter';
import { LiveFacts } from './LiveFacts';
import { NotFound } from './NotFound';
import { PhotoFeed } from './PhotoFeed';
import { skippedSols, type SkippedSols } from '../skippedSols';
import { SkippedSolsNote } from './SkippedSolsNote';
import { SolNavigator } from './SolNavigator';
import { Spinner } from './Spinner';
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
  const latest = useAsync((signal) => rover.source.latest(signal));
  const [stepping, setStepping] = useState<SolDirection | null>(null);
  const [searchParams] = useSearchParams();
  const camera = rover.source.cameras.find(({ id }) => id === searchParams.get('camera'));
  const cameraId = camera?.id;
  // The camera filter stays on while moving between sols.
  const search = camera ? `?camera=${camera.id}` : '';

  const goToSol = useCallback(
    (sol: number, from?: number) =>
      navigate(
        { pathname: `/${rover.id}/sol/${sol}`, search },
        { state: from === undefined ? null : { skipped: skippedSols(from, sol) } },
      ),
    [navigate, rover.id, search],
  );

  const currentSol = solParam === undefined ? null : Number(solParam);
  const step = useCallback(
    async (direction: SolDirection) => {
      if (currentSol === null) return;
      setStepping(direction);
      let target: number | null;
      try {
        target = await rover.source.adjacentSolWithPhotos(
          currentSol,
          direction,
          undefined,
          cameraId,
        );
      } catch {
        // If the lookup fails, fall back to plain ±1 so navigation keeps working.
        target = direction === 'next' ? currentSol + 1 : currentSol - 1;
      }
      setStepping(null);
      if (target !== null) goToSol(target, currentSol);
    },
    [currentSol, rover.source, goToSol, cameraId],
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
        <StatusMessage title="Finding the latest sol…" busy />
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

  const latestSol = latest.data.sol;
  const sol = solParam === undefined ? latestSol : Number(solParam);
  if (solParam === undefined || !Number.isInteger(sol) || sol < 0 || sol > latestSol) {
    return <Navigate to={{ pathname: `/${rover.id}/sol/${latestSol}`, search }} replace />;
  }

  return (
    <>
      <title>{`${rover.name}, sol ${sol} · RoverBook`}</title>
      {heading}
      <dl className="live-facts" aria-label="Mission status">
        <LiveFacts rover={rover} latest={latest} />
      </dl>
      <SolNavigator
        sol={sol}
        latestSol={latestSol}
        earthDate={formatDate(noonOfSol(rover, sol))}
        stepping={stepping}
        onStep={step}
        onSolChange={goToSol}
      />
      <CameraFilter cameras={rover.source.cameras} selected={camera} />
      {skipped && <SkippedSolsNote skipped={skipped} cameraLabel={camera?.label} />}
      <PhotoFeed
        key={`${sol}-${camera?.id ?? 'all'}`}
        roverName={rover.name}
        loadPage={(page, signal) => rover.source.photosOnSol(sol, page, signal, camera?.id)}
        emptyMessage={
          camera
            ? `No ${camera.label} photos were sent back on sol ${sol}.`
            : `No photos were sent back on sol ${sol}.`
        }
        emptyActions={
          <>
            <button
              type="button"
              className="button"
              onClick={() => step('previous')}
              disabled={stepping !== null || sol === 0}
              aria-busy={stepping === 'previous'}
            >
              {stepping === 'previous' && <Spinner />}
              Previous sol with photos
            </button>
            <button
              type="button"
              className="button"
              onClick={() => step('next')}
              disabled={stepping !== null || sol === latestSol}
              aria-busy={stepping === 'next'}
            >
              Next sol with photos
              {stepping === 'next' && <Spinner />}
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
