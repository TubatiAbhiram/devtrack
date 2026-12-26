import { useCallback, useEffect, useState } from 'react';

// Runs load(signal) on mount and whenever load changes, so callers must wrap load in
// useCallback. The previous data stays available while newer data is loading.
export function useFetch(load) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await load(controller.signal);
        // Ignore a slow response that a newer request has already replaced.
        if (!controller.signal.aborted) setData(result);
      } catch (loadError) {
        if (!controller.signal.aborted) setError(loadError);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    run();
    return () => controller.abort();
  }, [load, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { data, setData, error, isLoading, reload };
}
