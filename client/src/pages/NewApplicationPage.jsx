import { useNavigate } from 'react-router';
import ApplicationForm from '../components/ApplicationForm.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { createApplication } from '../services/applicationService.js';

export default function NewApplicationPage() {
  const navigate = useNavigate();

  async function handleSubmit(payload) {
    const created = await createApplication(payload);
    navigate(`/applications/${created._id}`, { replace: true });
  }

  return (
    <>
      <PageHeader title="Add application" />
      <ApplicationForm submitLabel="Add application" cancelTo="/applications" onSubmit={handleSubmit} />
    </>
  );
}
