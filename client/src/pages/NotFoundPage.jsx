import { Link } from 'react-router';
import PageHeader from '../components/PageHeader.jsx';

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="This address does not match any page." />
      <Link to="/">Go to the dashboard</Link>
    </>
  );
}
