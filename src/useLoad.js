import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export function useLoad(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, error: '', loading: true }));
    api(path)
      .then((data) => active && setState({ data, error: '', loading: false }))
      .catch((err) => active && setState({ data: null, error: err.message, loading: false }));
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setData = useCallback((data) => setState({ data, error: '', loading: false }), []);
  return { ...state, reload, setData };
}
