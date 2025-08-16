import { useEffect, useState, type DependencyList } from 'react';
import api from '@/utils/api';
import { buildSimQS } from '@/utils/simQS';
import { normalizeError } from '@/utils/http';
import type { ApiError, SimFlags } from '@/types/domain';

export interface UseApiListOptions<T> {
  sim?: SimFlags;
  selectFirstCb?: (first: T) => void;
}

export interface UseApiListReturn<T> {
  items: T[];
  loading: boolean;
  error: ApiError | null;
  reload: () => Promise<void>;
}

/**
 * Fetch a list from `path` and expose {items,loading,error,reload}.
 * Accepts sim flags and an optional callback to select the first item.
 */
export default function useApiList<T = unknown>(
  path: string,
  deps: DependencyList = [],
  { sim, selectFirstCb }: UseApiListOptions<T> = {}
): UseApiListReturn<T> {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const load = async () => {
    try {
      if (sim?.offline) {
        setLoading(false);
        setError({ message: 'Simulated offline', code: 'NETWORK' });
        return;
      }
      setLoading(true);
      setError(null);

      const qs = buildSimQS(sim);
      const { data } = await api.get<T[] | unknown>(`${path}${qs}`);
      const list = Array.isArray(data) ? (data as T[]) : ((data as T[]) ?? []);
      setItems(list);
      if (list.length && selectFirstCb) selectFirstCb(list[0]);
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      setLoading(false);
    }
  };

  // Deliberately ignore exhaustive-deps to mirror original behavior
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, deps);

  return { items, loading, error, reload: load };
}
