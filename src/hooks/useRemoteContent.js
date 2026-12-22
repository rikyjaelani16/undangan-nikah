import { useEffect, useState } from 'react';
import supabase from '../lib/supabaseClient';
import { buildContent, CONTENT_TABLE, defaultContent } from '../lib/content';

// Bila database lambat, undangan tidak ditahan lebih lama dari ini.
const TIMEOUT_MS = 4000;

/** Isi undangan dari database; null selama masih dimuat. */
export default function useRemoteContent() {
  const [content, setContent] = useState(supabase ? null : defaultContent);

  useEffect(() => {
    if (!supabase) return undefined;
    let done = false;

    const finish = (value) => {
      if (done) return;
      done = true;
      setContent(value);
    };
    const timer = setTimeout(() => finish(defaultContent), TIMEOUT_MS);

    supabase
      .from(CONTENT_TABLE)
      .select('data')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error('Gagal memuat isi undangan:', error);
        finish(buildContent(data?.data));
      })
      .catch(() => finish(defaultContent));

    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, []);

  return content;
}
