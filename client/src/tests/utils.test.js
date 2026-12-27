import { describe, expect, it } from 'vitest';
import { toApiPayload, toFormValues, validateApplication } from '../utils/applicationForm.js';
import { formatDate, isoToLocalInput, localInputToIso, todayLocal } from '../utils/dates.js';

const valid = { ...toFormValues(), companyName: 'Acme', jobRole: 'Intern', applicationDate: '2026-01-15' };

describe('dates', () => {
  it('formats a date-only value without shifting the day', () => {
    expect(formatDate('2026-01-15')).toContain('15');
  });

  it('converts local input to an exact time and back', () => {
    const iso = localInputToIso('2030-01-05T10:30');
    expect(iso).toBe(new Date(2030, 0, 5, 10, 30).toISOString());
    expect(isoToLocalInput(iso)).toBe('2030-01-05T10:30');
  });

  it('treats an empty interview as null', () => {
    expect(localInputToIso('')).toBeNull();
    expect(isoToLocalInput(null)).toBe('');
  });
});

describe('validateApplication', () => {
  it('accepts valid values, including an interview on the application date', () => {
    expect(validateApplication(valid)).toEqual({});
    expect(validateApplication({ ...valid, interviewDate: '2026-01-15', interviewTime: '00:00' })).toEqual({});
    expect(validateApplication({ ...valid, applicationDate: todayLocal() })).toEqual({});
  });

  it.each([
    ['companyName', '   '],
    ['jobRole', 'x'.repeat(101)],
    ['applicationDate', ''],
    ['applicationDate', '2999-01-01'],
    ['applicationDate', '0026-12-20'],
    ['jobUrl', 'example.com'],
    ['jobUrl', 'http:example.com'],
    ['jobUrl', 'javascript:alert(1)'],
    ['notes', 'x'.repeat(2001)],
  ])('rejects invalid %s', (field, value) => {
    expect(Object.keys(validateApplication({ ...valid, [field]: value }))).toEqual([field]);
  });
});

it('rejects an interview before the application date', () => {
  const values = { ...valid, interviewDate: '2026-01-14', interviewTime: '23:59' };
  expect(Object.keys(validateApplication(values))).toEqual(['interviewDate']);
});

it('splits an interview into a local date and time, and sends it back unchanged', () => {
  const interviewDate = new Date(2030, 0, 5, 10, 30).toISOString();
  const values = toFormValues({ interviewDate });
  expect(values).toMatchObject({ interviewDate: '2030-01-05', interviewTime: '10:30' });
  expect(toApiPayload(values).interviewDate).toBe(interviewDate);
  expect(toApiPayload(values)).not.toHaveProperty('interviewTime');
});

it('sends an empty interview date as null', () => {
  expect(toApiPayload(valid).interviewDate).toBeNull();
});
