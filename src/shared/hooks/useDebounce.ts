import { useState, useEffect } from 'react';

/**
 * Debounce a value — delays updating the returned value until after
 * `delay` ms have elapsed since the last change to `value`.
 *
 * Usage:
 *   const debouncedSearch = useDebounce(searchTerm, 500);
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
