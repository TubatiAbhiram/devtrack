import { useId, useRef, useState } from 'react';
import { deleteApplication } from '../services/applicationService.js';

export default function DeleteApplicationButton({ application, onDeleted }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  function openDialog() {
    setError(null);
    dialogRef.current.showModal();
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteApplication(application._id);
      dialogRef.current?.close();
      onDeleted();
    } catch (deleteError) {
      setError(deleteError);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="button button--danger"
        aria-label={`Delete ${application.companyName}, ${application.jobRole}`}
        onClick={openDialog}
      >
        Delete
      </button>

      {/* The native dialog traps focus, closes on Escape and returns focus to the button. */}
      <dialog ref={dialogRef} aria-labelledby={titleId}>
        <h2 id={titleId}>Delete this application?</h2>
        <p>
          {application.jobRole} at {application.companyName} will be permanently deleted. This
          cannot be undone.
        </p>
        {error && <p className="field-error" role="alert">{error.message}</p>}
        <div className="actions">
          <button
            type="button"
            className="button"
            disabled={isDeleting}
            onClick={() => dialogRef.current.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button button--danger-solid"
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? 'Deleting…' : 'Delete application'}
          </button>
        </div>
      </dialog>
    </>
  );
}
