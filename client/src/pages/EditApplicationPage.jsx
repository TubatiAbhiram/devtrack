import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import ApplicationForm from '../components/ApplicationForm.jsx';
import { ErrorState, LoadingState } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getApplication, updateApplication } from '../services/applicationService.js';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const load = useCallback((signal) => getApplication(id, signal), [id]);
  const { data: application, error, isLoading, reload } = useFetch(load);
  const detailPath = `/applications/${id}`;

  async function handleSubmit(payload) {
    await updateApplication(id, payload);
    navigate(detailPath, { replace: true });
  }

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Edit application" subtitle={`${application.jobRole}, ${application.companyName}`} />
      <ApplicationForm
        application={application}
        submitLabel="Save changes"
        cancelTo={detailPath}
        onSubmit={handleSubmit}
      />
    </>
  );
}
