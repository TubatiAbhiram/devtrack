import { useCallback, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import ApplicationCard from '../components/ApplicationCard.jsx';
import ApplicationFilters from '../components/ApplicationFilters.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { listApplications } from '../services/applicationService.js';
import { SORT_OPTIONS, STATUSES } from '../utils/applicationOptions.js';

// The URL can be edited by hand, so fall back to the defaults for unknown values.
function readFilters(params) {
  const status = params.get('status');
  const sort = params.get('sort');
  return {
    search: params.get('search') ?? '',
    status: STATUSES.includes(status) ? status : '',
    sort: SORT_OPTIONS.some(({ value }) => value === sort) ? sort : 'newest',
  };
}

export default function ApplicationsPage() {
  // Filters live in the URL so that they survive a refresh and can be linked to.
  const [searchParams, setSearchParams] = useSearchParams();
  const { search, status, sort } = readFilters(searchParams);
  const isFiltered = Boolean(search || status);

  const load = useCallback(
    (signal) => listApplications({ search, status, sort }, signal),
    [search, status, sort],
  );
  const { data: applications, setData, error, isLoading, reload } = useFetch(load);

  // React Router applies URL changes in the background, so searchParams can be out of date
  // when filters change in quick succession. Build each change on the latest one instead.
  const latestParams = useRef(searchParams);
  useEffect(() => {
    latestParams.current = searchParams;
  }, [searchParams]);

  const changeFilter = useCallback(
    (name, value) => {
      const next = new URLSearchParams(latestParams.current);
      if (value) next.set(name, value);
      else next.delete(name);
      latestParams.current = next;
      setSearchParams(next, { replace: true });
    },
    [setSearchParams],
  );

  // Show the saved record at once, then reload because it may no longer match the
  // current filter or order.
  function handleUpdated(updated) {
    setData((current) => current.map((item) => (item._id === updated._id ? updated : item)));
    reload();
  }

  function renderResults() {
    if (error) return <ErrorState error={error} onRetry={reload} />;
    if (!applications) return <LoadingState />;
    if (applications.length === 0 && isFiltered) {
      return (
        <EmptyState title="No applications match your filters">
          <button type="button" className="button" onClick={() => setSearchParams({ sort })}>
            Clear filters
          </button>
        </EmptyState>
      );
    }
    if (applications.length === 0) {
      return (
        <EmptyState title="No applications yet">
          <p>Add your first application to start tracking it.</p>
        </EmptyState>
      );
    }
    return (
      <ul className="application-list" aria-label="Applications" aria-busy={isLoading}>
        {applications.map((application) => (
          <ApplicationCard
            key={application._id}
            application={application}
            onUpdated={handleUpdated}
            onDeleted={reload}
          />
        ))}
      </ul>
    );
  }

  return (
    <>
      <PageHeader title="Applications">
        <Link className="button button--primary" to="/applications/new">Add application</Link>
      </PageHeader>
      <ApplicationFilters filters={{ search, status, sort }} onChange={changeFilter} />
      {renderResults()}
    </>
  );
}
