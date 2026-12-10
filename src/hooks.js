import { useCallback, useEffect, useState } from 'react';
import api from './lib/backend';
import { mergeContent } from './lib/defaultContent';

export function useContent() {
  const [content, setContent] = useState(null);
  const reload = useCallback(async () => {
    try {
      setContent(mergeContent(await api.getContent()));
    } catch (e) {
      console.error(e);
      setContent(mergeContent(null));
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return [content, reload];
}

export function useSession() {
  const [state, setState] = useState({ loading: true, session: null, staff: false });
  useEffect(() => {
    let alive = true;
    const resolve = async (session) => {
      let staff = false;
      if (session) {
        try {
          staff = await api.isStaff();
        } catch {
          staff = false;
        }
      }
      if (alive) setState({ loading: false, session, staff });
    };
    api.getSession().then(resolve);
    const off = api.onAuthChange((s) => resolve(s));
    return () => {
      alive = false;
      off();
    };
  }, []);
  return state;
}

export function formatDateTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
