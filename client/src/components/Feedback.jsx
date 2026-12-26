export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="feedback" role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="feedback feedback--error" role="alert">
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="feedback">
      <p><strong>{title}</strong></p>
      {children}
    </div>
  );
}
