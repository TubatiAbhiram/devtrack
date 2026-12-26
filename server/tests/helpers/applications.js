const DAY_MS = 24 * 60 * 60 * 1000;

export const daysFromNow = (days) => new Date(Date.now() + days * DAY_MS).toISOString();
export const dateOnly = (days) => daysFromNow(days).slice(0, 10);

export function buildApplication(overrides = {}) {
  return {
    companyName: 'Acme',
    jobRole: 'Backend Intern',
    applicationDate: dateOnly(-10),
    status: 'Applied',
    ...overrides,
  };
}
