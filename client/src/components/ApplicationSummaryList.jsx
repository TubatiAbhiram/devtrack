import { Link } from 'react-router';
import StatusBadge from './StatusBadge.jsx';

// A compact list for the dashboard. renderDate chooses which date each item shows.
export default function ApplicationSummaryList({ applications, renderDate, emptyMessage }) {
  if (applications.length === 0) return <p className="muted">{emptyMessage}</p>;

  return (
    <ul className="summary-list">
      {applications.map((application) => (
        <li key={application._id}>
          <div>
            <Link to={`/applications/${application._id}`}>{application.jobRole}</Link>
            <p className="muted">{application.companyName} · {renderDate(application)}</p>
          </div>
          <StatusBadge status={application.status} />
        </li>
      ))}
    </ul>
  );
}
