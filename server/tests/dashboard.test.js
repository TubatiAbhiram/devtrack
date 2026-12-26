import request from 'supertest';
import { expect, it } from 'vitest';
import app from '../app.js';
import { Application } from '../models/Application.js';
import { buildApplication, dateOnly, daysFromNow } from './helpers/applications.js';
import { useTestDatabase } from './helpers/database.js';

const names = (applications) => applications.map((application) => application.companyName);

async function getStats() {
  const response = await request(app).get('/api/dashboard/stats');
  expect(response.status).toBe(200);
  return response.body.data;
}

useTestDatabase();

it('returns zeros and empty lists when there are no applications', async () => {
  expect(await getStats()).toEqual({
    total: 0,
    byStatus: { Applied: 0, Assessment: 0, Interview: 0, Selected: 0, Rejected: 0, Withdrawn: 0 },
    recentApplications: [],
    upcomingInterviews: [],
  });
});

it('counts applications by status', async () => {
  const statuses = ['Applied', 'Applied', 'Interview', 'Rejected'];
  await Application.create(statuses.map((status) => buildApplication({ status })));

  const { total, byStatus } = await getStats();
  expect(total).toBe(4);
  expect(byStatus).toEqual({
    Applied: 2, Assessment: 0, Interview: 1, Selected: 0, Rejected: 1, Withdrawn: 0,
  });
});

it('returns the five most recent applications', async () => {
  await Application.create(
    [3, 1, 6, 2, 5, 4].map((days) =>
      buildApplication({ companyName: `${days} days ago`, applicationDate: dateOnly(-days) }),
    ),
  );

  const { recentApplications } = await getStats();
  expect(names(recentApplications)).toEqual([1, 2, 3, 4, 5].map((days) => `${days} days ago`));
});

it('returns the next five interviews, leaving out past and closed ones', async () => {
  const interview = (companyName, days, status = 'Interview') =>
    buildApplication({ companyName, status, interviewDate: daysFromNow(days) });

  await Application.create([
    ...[6, 2, 4, 1, 5, 3].map((days) => interview(`In ${days}`, days)),
    interview('Past', -1),
    interview('Selected', 1, 'Selected'),
    interview('Rejected', 1, 'Rejected'),
    interview('Withdrawn', 1, 'Withdrawn'),
  ]);

  const { upcomingInterviews } = await getStats();
  expect(names(upcomingInterviews)).toEqual(['In 1', 'In 2', 'In 3', 'In 4', 'In 5']);
});
