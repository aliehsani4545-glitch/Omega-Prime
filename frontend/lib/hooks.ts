'use client';
import { useState, useEffect, useCallback } from 'react';
import { PIPELINE_UPDATED_EVENT } from './format';

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useApi<T>(fetcher: () => Promise<T>): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetcher()
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : String(e);
        setError(msg);
        setLoading(false);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
  }, [load]);

  // Refetch when the pipeline is re-run from the top bar.
  useEffect(() => {
    window.addEventListener(PIPELINE_UPDATED_EVENT, load);
    return () => window.removeEventListener(PIPELINE_UPDATED_EVENT, load);
  }, [load]);

  return { data, loading, error, refetch: load };
}
