import { screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import * as service from '../services/applicationService.js';
import { acme, globex, renderApp } from './helpers.jsx';

vi.mock('../services/applicationService.js');
beforeEach(() => vi.resetAllMocks());

const byStatus = { Applied: 2, Assessment: 0, Interview: 1, Selected: 0, Rejected: 0, Withdrawn: 0 };

it('shows totals, status counts, interviews and recent applications', async () => {
  service.getDashboardStats.mockResolvedValue({
    total: 3,
    byStatus,
    recentApplications: [acme],
    upcomingInterviews: [{ ...globex, status: 'Interview', interviewDate: '2030-01-05T10:00:00.000Z' }],
  });
  renderApp('/');

  expect(screen.getByRole('status')).toHaveTextContent('Loading');
  expect(await screen.findByText('3')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /^Applied\s*2$/ })).toHaveAttribute('href', '/applications?status=Applied');
  expect(screen.getByRole('link', { name: /^Assessment\s*0$/ })).toBeInTheDocument();

  const section = (name) => within(screen.getByRole('heading', { name }).closest('section'));
  expect(section('Upcoming interviews').getByRole('link', { name: 'QA Intern' })).toBeInTheDocument();
  expect(section('Recent applications').getByRole('link', { name: 'Backend Intern' })).toBeInTheDocument();
});

it('shows an empty state when there are no applications', async () => {
  service.getDashboardStats.mockResolvedValue({
    total: 0, byStatus, recentApplications: [], upcomingInterviews: [],
  });
  renderApp('/');
  expect(await screen.findByText('No applications yet')).toBeInTheDocument();
});

it('shows an error and recovers when retried', async () => {
  service.getDashboardStats.mockRejectedValueOnce(new Error('Cannot reach the server.'));
  service.getDashboardStats.mockResolvedValue({
    total: 3, byStatus, recentApplications: [], upcomingInterviews: [],
  });
  const user = renderApp('/');

  expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server.');
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('3')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
