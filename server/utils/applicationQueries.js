import { APPLICATION_STATUSES, CLOSED_STATUSES } from '../models/Application.js';
import { HttpError } from './HttpError.js';

export const SORT_OPTIONS = ['newest', 'oldest', 'interview'];
const MAX_SEARCH_LENGTH = 100;

// Treat characters such as "+" and "(" in a search as text, not as regex syntax.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseListQuery({ search = '', status = '', sort = 'newest' }) {
  const fields = {};

  // A repeated parameter, such as ?status=A&status=B, arrives as an array.
  if (typeof search !== 'string' || search.length > MAX_SEARCH_LENGTH) {
    fields.search = `Search must be a single value of ${MAX_SEARCH_LENGTH} characters or fewer`;
  } else if (search.includes('\0')) {
    // MongoDB refuses to run a regular expression that contains a null character.
    fields.search = 'Search contains an invalid character';
  }
  if (status !== '' && !APPLICATION_STATUSES.includes(status)) {
    fields.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`;
  }
  if (!SORT_OPTIONS.includes(sort)) {
    fields.sort = `Sort must be one of: ${SORT_OPTIONS.join(', ')}`;
  }
  if (Object.keys(fields).length > 0) {
    throw new HttpError(400, 'Invalid query parameters', fields);
  }

  return { search: search.trim(), status, sort };
}

export function buildListFilter({ search, status }) {
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ companyName: pattern }, { jobRole: pattern }];
  }
  return filter;
}

export function upcomingInterviewFilter(now = new Date()) {
  return { interviewDate: { $gte: now }, status: { $nin: CLOSED_STATUSES } };
}
