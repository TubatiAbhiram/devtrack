import { Application, APPLICATION_STATUSES } from '../models/Application.js';
import { upcomingInterviewFilter } from '../utils/applicationQueries.js';

const LIST_LIMIT = 5;

export async function getDashboardStats(req, res) {
  const [statusCounts, recentApplications, upcomingInterviews] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.find().sort({ applicationDate: -1, createdAt: -1 }).limit(LIST_LIMIT),
    Application.find(upcomingInterviewFilter()).sort({ interviewDate: 1 }).limit(LIST_LIMIT),
  ]);

  // MongoDB only returns statuses that are in use, so start every status at zero.
  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  let total = 0;
  for (const { _id: status, count } of statusCounts) {
    byStatus[status] = count;
    total += count;
  }

  res.json({ data: { total, byStatus, recentApplications, upcomingInterviews } });
}
