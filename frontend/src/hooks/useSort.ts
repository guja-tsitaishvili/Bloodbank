import { useMemo, useState } from 'react';

export type SortDir = 'asc' | 'desc';

/**
 * Generic sorting hook.
 * - `T` = item type
 * - `K` = key type you use in `getVal` (usually string unions)
 */
export default function useSort<T, K extends string>(
  items: T[] | undefined,
  getVal: (item: T, key: K) => unknown,
  defaultKey: K,
  defaultDir: SortDir = 'asc'
) {
  const [orderBy, setOrderBy] = useState<K>(defaultKey);
  const [order, setOrder] = useState<SortDir>(defaultDir);

  const handleSort = (key: K) => {
    if (orderBy === key) setOrder(order === 'asc' ? 'desc' : 'asc');
    else { setOrderBy(key); setOrder('asc'); }
  };

  const sorted = useMemo(() => {
    const rows = Array.isArray(items) ? [...items] : [];
    rows.sort((a, b) => {
      const av = getVal(a, orderBy) as any;
      const bv = getVal(b, orderBy) as any;

      if (av == null && bv == null) return 0;
      if (av == null) return order === 'asc' ? 1 : -1;
      if (bv == null) return order === 'asc' ? -1 : 1;

      if (av < bv) return order === 'asc' ? -1 : 1;
      if (av > bv) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }, [items, orderBy, order, getVal]);

  return { sorted, orderBy, order, handleSort };
}
