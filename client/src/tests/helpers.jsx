import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import App from '../App.jsx';

export const acme = {
  _id: 'a1',
  companyName: 'Acme',
  jobRole: 'Backend Intern',
  applicationDate: '2026-01-15',
  status: 'Applied',
  interviewDate: null,
  jobUrl: 'https://example.com/job',
  description: 'Build APIs',
  notes: 'Referred by Sam',
};
export const globex = { ...acme, _id: 'g1', companyName: 'Globex', jobRole: 'QA Intern' };

function CurrentUrl() {
  const { pathname, search } = useLocation();
  return <span data-testid="url">{pathname + search}</span>;
}

export function renderApp(url) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <CurrentUrl />
    </MemoryRouter>,
  );
  return userEvent.setup();
}
