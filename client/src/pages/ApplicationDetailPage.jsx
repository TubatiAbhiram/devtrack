import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import DeleteApplicationButton from '../components/DeleteApplicationButton.jsx';
import { ErrorState, LoadingState } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusSelect from '../components/StatusSelect.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getApplication } from '../services/applicationService.js';
import { formatDate, formatDateTime } from '../utils/dates.js';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const load = useCallback((signal) => getApplication(id, signal), [id]);
  const { data: application, setData, error, isLoading, reload } = useFetch(load);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const { companyName, jobRole, applicationDate, interviewDate, jobUrl, description, notes } =
    application;

  return (
    <>
      <PageHeader title={jobRole} subtitle={companyName}>
        <Link className="button" to={`/applications/${id}/edit`}>Edit</Link>
        <DeleteApplicationButton
          application={application}
          onDeleted={() => navigate('/applications', { replace: true })}
        />
      </PageHeader>
      <dl className="card details">
        <dt>Status</dt>
        <dd><StatusSelect application={application} onUpdated={setData} /></dd>
        <dt>Application date</dt>
        <dd>{formatDate(applicationDate)}</dd>
        <dt>Interview</dt>
        <dd>{interviewDate ? formatDateTime(interviewDate) : 'Not scheduled'}</dd>
        <dt>Job link</dt>
        <dd>
          {jobUrl ? <a href={jobUrl} target="_blank" rel="noreferrer">{jobUrl}</a> : 'Not added'}
        </dd>
        <dt>Job description</dt>
        <dd className="preserve-lines">{description || 'Not added'}</dd>
        <dt>Notes</dt>
        <dd className="preserve-lines">{notes || 'Not added'}</dd>
      </dl>
      <Link to="/applications">Back to applications</Link>
    </>
  );
}
