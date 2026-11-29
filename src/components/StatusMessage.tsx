import type { ReactNode } from 'react';
import { Spinner } from './Spinner';

interface StatusMessageProps {
  title: string;
  detail?: string;
  onRetry?: () => void;
  /** Shows a spinner: something is loading. */
  busy?: boolean;
  /** Extra buttons, such as shortcuts out of an empty state. */
  actions?: ReactNode;
}

/** Loading, empty and error states share one look. */
export function StatusMessage({ title, detail, onRetry, actions, busy }: StatusMessageProps) {
  return (
    <div className="status glass" role={onRetry ? 'alert' : 'status'}>
      {busy && <Spinner />}
      <p className="status-title">{title}</p>
      {detail && <p className="status-detail">{detail}</p>}
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
      {actions && <div className="status-actions">{actions}</div>}
    </div>
  );
}
