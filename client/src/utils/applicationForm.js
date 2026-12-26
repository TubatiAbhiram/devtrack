import { isoToLocalInput, localInputToIso, todayLocal } from './dates.js';

const MAX_LENGTHS = {
  companyName: 100,
  jobRole: 100,
  jobUrl: 2000,
  description: 2000,
  notes: 2000,
};

export function toFormValues(application) {
  return {
    companyName: application?.companyName ?? '',
    jobRole: application?.jobRole ?? '',
    applicationDate: application?.applicationDate ?? todayLocal(),
    status: application?.status ?? 'Applied',
    interviewDate: isoToLocalInput(application?.interviewDate),
    jobUrl: application?.jobUrl ?? '',
    description: application?.description ?? '',
    notes: application?.notes ?? '',
  };
}

export const toApiPayload = (values) => ({
  ...values,
  interviewDate: localInputToIso(values.interviewDate),
});

function isWebUrl(value) {
  return URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol);
}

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
  } else if (values.applicationDate > todayLocal()) {
    errors.applicationDate = 'Application date cannot be in the future';
  } else if (values.interviewDate && values.interviewDate.slice(0, 10) < values.applicationDate) {
    errors.interviewDate = 'Interview date cannot be before the application date';
  }

  const jobUrl = values.jobUrl.trim();
  if (jobUrl && !errors.jobUrl && !isWebUrl(jobUrl)) {
    errors.jobUrl = 'Job URL must start with http:// or https://';
  }

  return errors;
}
