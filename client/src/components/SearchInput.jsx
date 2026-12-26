import { useEffect, useRef, useState } from 'react';

const DELAY_MS = 300;

// Keeps typing responsive by holding the text here and reporting it after a short pause.
export default function SearchInput({ value, onChange }) {
  const [text, setText] = useState(value);
  const lastReported = useRef(value);

  // Follow changes made elsewhere, such as "Clear filters" or the browser's Back button.
  useEffect(() => {
    if (value !== lastReported.current) {
      lastReported.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    if (text === lastReported.current) return undefined;
    const timer = setTimeout(() => {
      lastReported.current = text;
      onChange(text);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, onChange]);

  return (
    <input
      type="search"
      placeholder="Company or role"
      maxLength={100}
      value={text}
      onChange={(event) => setText(event.target.value)}
    />
  );
}
