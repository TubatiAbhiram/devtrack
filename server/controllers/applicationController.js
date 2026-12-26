import { Application } from '../models/Application.js';
import {
  buildListFilter,
  parseListQuery,
  upcomingInterviewFilter,
} from '../utils/applicationQueries.js';
import { HttpError } from '../utils/HttpError.js';

const NEWEST_FIRST = { applicationDate: -1, createdAt: -1 };
const OLDEST_FIRST = { applicationDate: 1, createdAt: 1 };

// Copies only known fields, so clients cannot set _id or timestamps. Optional fields
// that are missing are cleared, because PUT replaces the whole application.
function readApplicationFields(body) {
  const { companyName, jobRole, description, applicationDate, status, interviewDate, jobUrl, notes } =
    body ?? {};

  return {
    companyName,
    jobRole,
    description: description ?? '',
    applicationDate,
    status,
    interviewDate: interviewDate ?? null,
    jobUrl: jobUrl ?? '',
    notes: notes ?? '',
  };
}

async function findApplicationOrThrow(id) {
  const application = await Application.findById(id);
  if (!application) throw new HttpError(404, 'Application not found');
  return application;
}

// Soonest upcoming interview first, then every other application, newest first.
async function findByUpcomingInterview(filter) {
  const upcoming = upcomingInterviewFilter();
  const [withInterview, others] = await Promise.all([
    Application.find({ $and: [filter, upcoming] }).sort({ interviewDate: 1 }),
    Application.find({ $and: [filter, { $nor: [upcoming] }] }).sort(NEWEST_FIRST),
  ]);
  return [...withInterview, ...others];
}

export async function listApplications(req, res) {
  const query = parseListQuery(req.query);
  const filter = buildListFilter(query);

  const applications =
    query.sort === 'interview'
      ? await findByUpcomingInterview(filter)
      : await Application.find(filter).sort(query.sort === 'oldest' ? OLDEST_FIRST : NEWEST_FIRST);

  res.json({ data: applications });
}

export async function getApplication(req, res) {
  res.json({ data: await findApplicationOrThrow(req.params.id) });
}

export async function createApplication(req, res) {
  const application = await Application.create(readApplicationFields(req.body));
  res.status(201).location(`/api/applications/${application.id}`).json({ data: application });
}

// Updates load the document and save it, rather than using findByIdAndUpdate,
// so that all of the schema's validation runs.
export async function updateApplication(req, res) {
  const application = await findApplicationOrThrow(req.params.id);
  application.set(readApplicationFields(req.body));
  await application.save();
  res.json({ data: application });
}

export async function updateApplicationStatus(req, res) {
  const application = await findApplicationOrThrow(req.params.id);
  application.set({ status: req.body?.status });
  await application.save();
  res.json({ data: application });
}

export async function deleteApplication(req, res) {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new HttpError(404, 'Application not found');
  res.status(204).end();
}
