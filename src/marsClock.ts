/** One Mars solar day in milliseconds (24 h 39 min 35.244 s). */
const SOL_MS = 88_775_244;

/**
 * Mission clocks. `solZero` is when sol 0 began (local mean solar midnight at the landing site),
 * as an ISO timestamp. Calibrated on 2026-11-29 from the feeds' `date_taken_mars` values, which
 * agree to within a second across sols.
 */
export interface MissionClock {
  solZero: string;
}

function sols(clock: MissionClock, at: Date): number {
  return (at.getTime() - Date.parse(clock.solZero)) / SOL_MS;
}

/** The sol it is at the landing site at `at`. */
export function solAt(clock: MissionClock, at: Date): number {
  return Math.floor(sols(clock, at));
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Local mean solar time at the landing site at `at`, as "HH:MM" on a 24-hour Mars clock. */
export function marsTimeAt(clock: MissionClock, at: Date): string {
  const fraction = sols(clock, at) - solAt(clock, at);
  const minutes = Math.floor(fraction * 24 * 60);
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** The Earth (UTC) moment of local noon on `sol`, as an ISO timestamp. */
export function noonOfSol(clock: MissionClock, sol: number): string {
  return new Date(Date.parse(clock.solZero) + (sol + 0.5) * SOL_MS).toISOString();
}
