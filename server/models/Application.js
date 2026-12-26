import mongoose from 'mongoose';
import { MAX_UTC_OFFSET_MS, parseDateOnly, parseDateTime } from '../utils/dates.js';

export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
  'Withdrawn',
];

// An application with one of these statuses has no interview left to attend.
export const CLOSED_STATUSES = ['Selected', 'Rejected', 'Withdrawn'];

// Catches slips such as typing "26" for the year, which date inputs send as 0026.
const EARLIEST_APPLICATION_DATE = new Date('2000-01-01');

// URL.canParse alone accepts "http:example.com", which browsers treat as a relative link.
function isWebUrl(value) {
  return !value || (/^https?:\/\//i.test(value) && URL.canParse(value));
}

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      trim: true,
      required: [true, 'Company name is required'],
      maxlength: [100, 'Company name must be 100 characters or fewer'],
    },
    jobRole: {
      type: String,
      trim: true,
      required: [true, 'Job role is required'],
      maxlength: [100, 'Job role must be 100 characters or fewer'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description must be 2000 characters or fewer'],
    },
    applicationDate: {
      type: Date,
      set: parseDateOnly,
      required: [true, 'Application date is required'],
      min: [EARLIEST_APPLICATION_DATE, 'Application date must be in 2000 or later'],
      validate: {
        validator: (date) => date.getTime() <= Date.now() + MAX_UTC_OFFSET_MS,
        message: 'Application date cannot be in the future',
      },
    },
    status: {
      type: String,
      default: 'Applied',
      required: [true, 'Status is required'],
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
    },
    interviewDate: {
      type: Date,
      set: parseDateTime,
      default: null,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Job URL must be 2000 characters or fewer'],
      validate: {
        validator: isWebUrl,
        message: 'Job URL must start with http:// or https://',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes must be 2000 characters or fewer'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      // Return the application date in the same YYYY-MM-DD form that clients send.
      transform: (doc, json) => {
        json.applicationDate = doc.applicationDate?.toISOString().slice(0, 10);
        return json;
      },
    },
  },
);

// This is a hook rather than a field validator because Mongoose only runs field
// validators on changed fields, and changing either date can break the rule.
applicationSchema.pre('validate', function checkInterviewDate() {
  if (!this.interviewDate || !this.applicationDate) return;

  const earliestInterview = this.applicationDate.getTime() - MAX_UTC_OFFSET_MS;
  if (this.interviewDate.getTime() < earliestInterview) {
    this.invalidate('interviewDate', 'Interview date cannot be before the application date');
  }
});

export const Application = mongoose.model('Application', applicationSchema);
