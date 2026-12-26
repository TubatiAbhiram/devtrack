const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

const INVALID_DATE = new Date(NaN);

// The furthest any time zone is ahead of UTC. A calendar date has no time zone,
// so comparisons with an exact time allow for this difference.
export const MAX_UTC_OFFSET_MS = 14 * 60 * 60 * 1000;

// JavaScript turns 2026-02-31 into 3 March, so check that the day survives parsing.
function isRealCalendarDate(dateOnly) {
  const date = new Date(dateOnly);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(dateOnly);
}

function parseDate(value, pattern) {
  if (value === undefined || value === null || value === '') return null;
  if (value instanceof Date) return value;

  const isValid =
    typeof value === 'string' && pattern.test(value) && isRealCalendarDate(value.slice(0, 10));
  return isValid ? new Date(value) : INVALID_DATE;
}

// Parses a calendar date such as 2026-12-26, stored as midnight UTC.
export const parseDateOnly = (value) => parseDate(value, DATE_ONLY);

// Parses an exact time. The zone is required so its meaning never depends on the server.
export const parseDateTime = (value) => parseDate(value, DATE_TIME_WITH_ZONE);
