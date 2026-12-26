const pad = (number) => String(number).padStart(2, '0');

const toLocalDateString = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayLocal = () => toLocalDateString(new Date());

// The API sends application dates as YYYY-MM-DD, which JavaScript reads as midnight UTC.
// Formatting in UTC as well stops the day shifting for users west of Greenwich.
export const formatDate = (dateOnly) =>
  new Date(dateOnly).toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' });

// Interviews are exact times, so show them in the user's own time zone.
export const formatDateTime = (isoString) =>
  new Date(isoString).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// <input type="datetime-local"> works with local time and has no zone, unlike the API.
export function isoToLocalInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return `${toLocalDateString(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const localInputToIso = (value) => (value ? new Date(value).toISOString() : null);
