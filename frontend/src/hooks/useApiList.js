import { useEffect, useState } from 'react';
import api from '@/utils/api';
import { buildSimQS } from '@/utils/simQS';
import { normalizeError } from '@/utils/http';

export default function useApiList(path, deps = [], { sim, selectFirstCb } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      if (sim?.offline) {
        setLoading(false);
        setError({ code: 'NETWORK', message: 'Simulated offline' });
        return;
      }
      setLoading(true);
      setError(null);
      const qs = buildSimQS(sim);
      const { data } = await api.get(`${path}${qs}`);
      const list = Array.isArray(data) ? data : (data || []);
      setItems(list);
      if (list.length && selectFirstCb) selectFirstCb(list[0]);
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  return { items, loading, error, reload: load };
}
