interface StatusMessageProps {
  title: string;
  detail?: string;
  onRetry?: () => void;
}

/** Loading, empty and error states share one look. */
export function StatusMessage({ title, detail, onRetry }: StatusMessageProps) {
  return (
    <div className="status glass" role={onRetry ? 'alert' : 'status'}>
      <p className="status-title">{title}</p>
      {detail && <p className="status-detail">{detail}</p>}
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
