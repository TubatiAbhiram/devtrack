import { useState } from 'react';
import { updateApplicationStatus } from '../services/applicationService.js';
import { STATUSES } from '../utils/applicationOptions.js';

// Saves a new status as soon as it is chosen, then passes the saved record to onUpdated.
export default function StatusSelect({ application, onUpdated }) {
  const [pendingStatus, setPendingStatus] = useState(null);
  const [error, setError] = useState(null);

  async function handleChange(event) {
    const status = event.target.value;
    setPendingStatus(status);
    setError(null);
    try {
      onUpdated(await updateApplicationStatus(application._id, status));
    } catch (updateError) {
      setError(updateError);
    } finally {
      setPendingStatus(null);
    }
  }

  return (
    <div className="status-select">
      <select
        aria-label={`Status for ${application.companyName}, ${application.jobRole}`}
        value={pendingStatus ?? application.status}
        disabled={pendingStatus !== null}
        onChange={handleChange}
      >
        {STATUSES.map((status) => <option key={status}>{status}</option>)}
      </select>
      {error && <p className="field-error" role="alert">{error.message}</p>}
    </div>
  );
}
