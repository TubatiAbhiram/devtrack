import { useId } from 'react';

// Links a label, control and error message. "as" is the element to render: input, select or textarea.
export default function FormField({ label, error, hint, as: Control = 'input', className = '', ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        {...props}
      />
      {message && <p id={messageId} className={error ? 'field-error' : 'muted'}>{message}</p>}
    </div>
  );
}
