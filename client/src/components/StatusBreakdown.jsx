import { Link } from 'react-router';
import { STATUSES } from '../utils/applicationOptions.js';

// Bars share one colour because they show one measure. The label identifies the status.
export default function StatusBreakdown({ byStatus }) {
  const largest = Math.max(1, ...Object.values(byStatus));

  return (
    <ul className="breakdown">
      {STATUSES.map((status) => (
        <li key={status}>
          <Link to={`/applications?status=${status}`}>
            <span>{status}</span>
            <span className="breakdown__track" aria-hidden="true">
              <span className="breakdown__bar" style={{ width: `${(byStatus[status] / largest) * 100}%` }} />
            </span>
            <span className="breakdown__count">{byStatus[status]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
