import type { LatestPhotos } from '../api/types';
import { formatAgo } from '../format';
import type { AsyncState } from '../hooks/useAsync';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { marsTimeAt, solAt } from '../marsClock';
import type { ActiveRover } from '../rovers';

interface LiveFactsProps {
  rover: ActiveRover;
  /** Passed in so a page that already loads the latest photos doesn't load them twice. */
  latest: AsyncState<LatestPhotos>;
}

/**
 * Live mission status as `<dt>`/`<dd>` pairs for a surrounding `<dl>`: the sol and local time
 * on Mars now (computed), when the latest photos arrived, and the distance driven.
 */
export function LiveFacts({ rover, latest }: LiveFactsProps) {
  const now = useNow();
  const traverse = useAsync((signal) => rover.traverse.traverse(signal));

  return (
    <>
      <div title="Local mean solar time at the landing site">
        <dt>On Mars now</dt>
        <dd>
          {formatSol(solAt(rover, now))}, {marsTimeAt(rover, now)}
        </dd>
      </div>
      <div>
        <dt>Latest photos</dt>
        <dd>
          {latest.status === 'success'
            ? [
                formatSol(latest.data.sol),
                latest.data.receivedAt && formatAgo(latest.data.receivedAt, now),
              ]
                .filter(Boolean)
                .join(' · ')
            : pending(latest)}
        </dd>
      </div>
      <div
        title={
          traverse.status === 'success'
            ? `Last drive on ${formatSol(traverse.data.lastDriveSol)}`
            : ''
        }
      >
        <dt>Driven</dt>
        <dd>
          {traverse.status === 'success'
            ? `${traverse.data.distanceKm.toLocaleString('en-GB', { maximumFractionDigits: 1 })} km`
            : pending(traverse)}
        </dd>
      </div>
    </>
  );
}

function formatSol(n: number): string {
  return `sol ${n.toLocaleString('en-GB')}`;
}

function pending(state: AsyncState<unknown>): string {
  return state.status === 'loading' ? '…' : 'unavailable';
}
