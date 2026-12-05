import { useState, useEffect, useRef } from 'react';

/**
 * Returns a debounced copy of `value` after `delay` ms of inactivity
 * and invokes `onDebounce` in the same React batch when the value commits.
 */
export function useDebouncedValue(value, delay = 400, onDebounce) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const onDebounceRef = useRef(onDebounce);
  onDebounceRef.current = onDebounce;

  useEffect(() => {
    if (value === debouncedValue) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setDebouncedValue(value);
      if (onDebounceRef.current) {
        onDebounceRef.current(value);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [value, debouncedValue, delay]);

  return debouncedValue;
}
