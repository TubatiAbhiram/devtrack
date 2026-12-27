import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  EARLIEST_APPLICATION_DATE,
  toApiPayload,
  toFormValues,
  validateApplication,
} from '../utils/applicationForm.js';
import { STATUSES } from '../utils/applicationOptions.js';
import { todayLocal } from '../utils/dates.js';
import FormField from './FormField.jsx';

// Used for both creating and editing. onSubmit saves the record, and may throw an ApiError.
export default function ApplicationForm({ application, submitLabel, cancelTo, onSubmit }) {
  const formRef = useRef(null);
  const [values, setValues] = useState(() => toFormValues(application));
  const [errors, setErrors] = useState({});
  const [failedSubmits, setFailedSubmits] = useState(0);
  const [submitError, setSubmitError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Take the user to the first problem after a failed submit. This follows the submit count
  // rather than errors, which also change while the user is typing.
  useEffect(() => {
    if (failedSubmits > 0) formRef.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [failedSubmits]);

  function showErrors(fieldErrors) {
    setErrors(fieldErrors);
    setFailedSubmits((count) => count + 1);
  }

  function handleChange({ target: { name, value } }) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateApplication(values);
    // A partly typed date or time looks empty in values, so only the input itself can tell.
    const { applicationDate, interviewDate, interviewTime } = formRef.current.elements;
    if (applicationDate.validity.badInput) validationErrors.applicationDate = 'Enter the full date';
    if (interviewDate.validity.badInput) validationErrors.interviewDate = 'Enter the full date';
    if (interviewTime.validity.badInput) validationErrors.interviewTime = 'Enter the full time';
    if (Object.keys(validationErrors).length > 0) {
      showErrors(validationErrors);
      return;
    }
    setErrors({});

    setIsSaving(true);
    try {
      await onSubmit(toApiPayload(values));
    } catch (error) {
      showErrors(error.fields ?? {});
      setSubmitError(error);
    } finally {
      setIsSaving(false);
    }
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  });

  return (
    <form ref={formRef} className="card form" noValidate onSubmit={handleSubmit}>
      <FormField label="Company name" required {...fieldProps('companyName')} />
      <FormField label="Job role" required {...fieldProps('jobRole')} />
      <FormField
        label="Application date"
        type="date"
        min={EARLIEST_APPLICATION_DATE}
        max={todayLocal()}
        required
        {...fieldProps('applicationDate')}
      />
      <FormField label="Status" as="select" {...fieldProps('status')}>
        {STATUSES.map((status) => <option key={status}>{status}</option>)}
      </FormField>
      <FormField
        label="Interview date"
        type="date"
        hint="Optional"
        {...fieldProps('interviewDate')}
      />
      {/* Separate from the date because some browsers, such as Firefox 154, do not report a
          combined field that is only partly filled in. */}
      <FormField
        label="Interview time"
        type="time"
        hint="In your local time"
        {...fieldProps('interviewTime')}
      />
      <FormField
        label="Job URL"
        type="url"
        placeholder="https://"
        className="field--wide"
        {...fieldProps('jobUrl')}
      />
      <FormField
        label="Job description"
        as="textarea"
        rows={4}
        className="field--wide"
        {...fieldProps('description')}
      />
      <FormField
        label="Notes"
        as="textarea"
        rows={4}
        className="field--wide"
        {...fieldProps('notes')}
      />

      {submitError && <p className="field-error field--wide" role="alert">{submitError.message}</p>}
      <div className="actions field--wide">
        <button type="submit" className="button button--primary" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </button>
        <Link className="button" to={cancelTo}>Cancel</Link>
      </div>
    </form>
  );
}
