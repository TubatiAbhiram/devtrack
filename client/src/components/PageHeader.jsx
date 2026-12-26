import { useEffect } from 'react';

export default function PageHeader({ title, subtitle, children }) {
  useEffect(() => {
    document.title = `${title} · DevTrack`;
  }, [title]);

  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
