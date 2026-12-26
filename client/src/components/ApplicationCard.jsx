import { Link } from 'react-router';
import { formatDate, formatDateTime } from '../utils/dates.js';
import DeleteApplicationButton from './DeleteApplicationButton.jsx';
import StatusSelect from './StatusSelect.jsx';

export default function ApplicationCard({ application, onUpdated, onDeleted }) {
  const { _id, companyName, jobRole, applicationDate, interviewDate } = application;

  return (
    <li className="card application-card">
      <div className="application-card__main">
        <h2><Link to={`/applications/${_id}`}>{jobRole}</Link></h2>
        <p>{companyName}</p>
        <p className="muted">
          Applied {formatDate(applicationDate)}
          {interviewDate && <> · Interview {formatDateTime(interviewDate)}</>}
        </p>
      </div>
      <StatusSelect application={application} onUpdated={onUpdated} />
      <div className="actions">
        <Link className="button" to={`/applications/${_id}/edit`} aria-label={`Edit ${companyName}, ${jobRole}`}>
          Edit
        </Link>
        <DeleteApplicationButton application={application} onDeleted={onDeleted} />
      </div>
    </li>
  );
}
