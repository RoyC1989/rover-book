import type { ReactNode } from 'react';

interface StatusMessageProps {
  title: string;
  detail?: string;
  onRetry?: () => void;
  /** Extra buttons, such as shortcuts out of an empty state. */
  actions?: ReactNode;
}

/** Loading, empty and error states share one look. */
export function StatusMessage({ title, detail, onRetry, actions }: StatusMessageProps) {
  return (
    <div className="status glass" role={onRetry ? 'alert' : 'status'}>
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
