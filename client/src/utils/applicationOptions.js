// Keep in step with APPLICATION_STATUSES in server/models/Application.js.
export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest application' },
  { value: 'oldest', label: 'Oldest application' },
  { value: 'interview', label: 'Upcoming interview' },
];
