import { useEffect, useRef, useState } from 'react';

export type AsyncState<T> =
  { status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T };

export function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

/**
 * Runs `load` once per mount (and again on `retry`), cancelling it on unmount.
 * To load something else, remount the component with a different React `key`.
 */
export function useAsync<T>(
  load: (signal: AbortSignal) => Promise<T>,
): AsyncState<T> & { retry: () => void } {
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<{ attempt: number; state: AsyncState<T> } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadRef.current(controller.signal).then(
      (data) => setSettled({ attempt, state: { status: 'success', data } }),
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setSettled({ attempt, state: { status: 'error', error: toError(reason) } });
        }
      },
    );
    return () => controller.abort();
  }, [attempt]);

  const state: AsyncState<T> = settled?.attempt === attempt ? settled.state : { status: 'loading' };
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
