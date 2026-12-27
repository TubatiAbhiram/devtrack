import { isoToLocalInput, localInputToIso, todayLocal } from './dates.js';

export const EARLIEST_APPLICATION_DATE = '2000-01-01';

const MAX_LENGTHS = {
  companyName: 100,
  jobRole: 100,
  jobUrl: 2000,
  description: 2000,
  notes: 2000,
};

export function toFormValues(application) {
  const [interviewDate, interviewTime = ''] = isoToLocalInput(application?.interviewDate).split('T');

  return {
    companyName: application?.companyName ?? '',
    jobRole: application?.jobRole ?? '',
    applicationDate: application?.applicationDate ?? todayLocal(),
    status: application?.status ?? 'Applied',
    interviewDate,
    interviewTime,
    jobUrl: application?.jobUrl ?? '',
    description: application?.description ?? '',
    notes: application?.notes ?? '',
  };
}

export const toApiPayload = ({ interviewTime, ...values }) => ({
  ...values,
  interviewDate: localInputToIso(values.interviewDate && `${values.interviewDate}T${interviewTime}`),
});

// URL.canParse alone accepts "http:example.com", which browsers treat as a relative link.
const isWebUrl = (value) => /^https?:\/\//i.test(value) && URL.canParse(value);

// Gives quick feedback before sending. The server applies its own rules regardless.
export function validateApplication(values) {
  const errors = {};

  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    if (values[field].trim().length > max) errors[field] = `Use ${max} characters or fewer`;
  }

  if (!values.companyName.trim()) errors.companyName = 'Company name is required';
  if (!values.jobRole.trim()) errors.jobRole = 'Job role is required';

  // These values are all YYYY-MM-DD, so comparing them as text compares them as dates.
  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required';
  } else if (values.applicationDate < EARLIEST_APPLICATION_DATE) {
    errors.applicationDate = 'Application date must be in 2000 or later';
  } else if (values.applicationDate > todayLocal()) {
    errors.applicationDate = 'Application date cannot be in the future';
  } else if (values.interviewDate && values.interviewDate < values.applicationDate) {
    errors.interviewDate = 'Interview date cannot be before the application date';
  }

  if (values.interviewDate && !values.interviewTime) {
    errors.interviewTime = 'Enter the interview time';
  } else if (values.interviewTime && !values.interviewDate) {
    errors.interviewDate = 'Enter the interview date';
  }

  const jobUrl = values.jobUrl.trim();
  if (jobUrl && !errors.jobUrl && !isWebUrl(jobUrl)) {
    errors.jobUrl = 'Job URL must start with http:// or https://';
  }

  return errors;
}
