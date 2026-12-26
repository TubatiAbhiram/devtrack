import { Link } from 'react-router';
import ApplicationSummaryList from '../components/ApplicationSummaryList.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBreakdown from '../components/StatusBreakdown.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getDashboardStats } from '../services/applicationService.js';
import { formatDate, formatDateTime } from '../utils/dates.js';

function DashboardContent({ stats }) {
  if (stats.total === 0) {
    return (
      <EmptyState title="No applications yet">
        <p>Add your first application to see your progress here.</p>
      </EmptyState>
    );
  }

  return (
    <div className="dashboard">
      <section className="card">
        <h2>Total applications</h2>
        <p className="hero-number">{stats.total}</p>
      </section>
      <section className="card">
        <h2>By status</h2>
        <StatusBreakdown byStatus={stats.byStatus} />
      </section>
      <section className="card">
        <h2>Upcoming interviews</h2>
        <ApplicationSummaryList
          applications={stats.upcomingInterviews}
          renderDate={({ interviewDate }) => formatDateTime(interviewDate)}
          emptyMessage="No upcoming interviews."
        />
      </section>
      <section className="card">
        <h2>Recent applications</h2>
        <ApplicationSummaryList
          applications={stats.recentApplications}
          renderDate={({ applicationDate }) => formatDate(applicationDate)}
        />
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, error, isLoading, reload } = useFetch(getDashboardStats);

  return (
    <>
      <PageHeader title="Dashboard">
        <Link className="button button--primary" to="/applications/new">Add application</Link>
      </PageHeader>
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!isLoading && !error && <DashboardContent stats={stats} />}
    </>
  );
}
