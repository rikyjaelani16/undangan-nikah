import { useCallback, useEffect, useMemo, useState } from 'react';
import adminClient from '../adminClient';
import { explainError } from '../errors';
import { Card, Notice } from '../ui';
import { buildContent, CONTENT_TABLE } from '../../lib/content';
import { EditorContext, getIn, setIn } from './content/editor';
import Sections from './content/sections';
import { clean, validate } from './content/validate';

export default function ContentPanel() {
  const [status, setStatus] = useState({ state: 'loading', error: '' });
  const [draft, setDraft] = useState(null);
  // JSON dari versi terakhir yang dimuat atau disimpan.
  const [baseline, setBaseline] = useState('');
  const [neverSaved, setNeverSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problems, setProblems] = useState([]);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const fail = (error) => {
      if (!cancelled) setStatus({ state: 'error', error: explainError(error) });
    };
    setStatus({ state: 'loading', error: '' });

    adminClient
      .from(CONTENT_TABLE)
      .select('data')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          fail(error);
          return;
        }
        const content = buildContent(data?.data);
        setDraft(content);
        setBaseline(JSON.stringify(content));
        setNeverSaved(!data);
        setStatus({ state: 'ready', error: '' });
      })
      .catch(fail);

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const update = useCallback((path, value) => {
    setSaved(false);
    setDraft((current) =>
      setIn(current, path, typeof value === 'function' ? value(getIn(current, path)) : value)
    );
  }, []);

  const track = useCallback(async (task) => {
    setUploading((count) => count + 1);
    try {
      return await task();
    } finally {
      setUploading((count) => count - 1);
    }
  }, []);

  const editor = useMemo(
    () => ({ draft, update, uploading, track }),
    [draft, update, uploading, track]
  );

  const dirty = useMemo(
    () => draft !== null && JSON.stringify(draft) !== baseline,
    [draft, baseline]
  );

  const unsafeToLeave = dirty || uploading > 0;
  useEffect(() => {
    if (!unsafeToLeave) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsafeToLeave]);

  const save = async (event) => {
    event.preventDefault();
    const snapshot = draft;
    const content = clean(snapshot);
    const invalid = validate(content);
    setProblems(invalid);
    setSaved(false);
    if (invalid.length) return;

    setSaving(true);
    let failure = '';
    try {
      const { data, error } = await adminClient
        .from(CONTENT_TABLE)
        .upsert({ id: 1, data: content, updated_at: new Date().toISOString() })
        .select();
      if (error) failure = explainError(error);
      else if (!data?.length) failure = 'Perubahan tidak tersimpan. Pastikan akun ini admin.';
    } catch (error) {
      failure = explainError(error);
    }
    setSaving(false);

    if (failure) {
      setProblems([failure]);
      return;
    }
    // Isian yang diubah selama menyimpan tidak ditimpa.
    setDraft((current) => (current === snapshot ? content : current));
    setBaseline(JSON.stringify(content));
    setNeverSaved(false);
    setSaved(true);
  };

  const discard = () => {
    if (!window.confirm('Batalkan semua perubahan yang belum disimpan?')) return;
    setDraft(JSON.parse(baseline));
    setProblems([]);
  };

  if (status.state === 'loading') {
    return <p className="text-center text-sm text-muted">Memuat isi undangan…</p>;
  }

  if (status.state === 'error') {
    return (
      <div className="space-y-3">
        <Notice tone="error">Isi undangan gagal dimuat. {status.error}</Notice>
        <button type="button" className="btn-outline" onClick={() => setAttempt((n) => n + 1)}>
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <EditorContext.Provider value={editor}>
      <form onSubmit={save} noValidate className="space-y-3">
        <Card
          title="Isi Undangan"
          description="Buka bagian yang ingin diubah, lalu tekan Simpan. Perubahan tampil setelah halaman undangan dimuat ulang."
        >
          <Notice>
            {neverSaved &&
              'Belum pernah disimpan. Formulir berisi data bawaan (config.json); tekan Simpan untuk memakainya dari database.'}
          </Notice>
        </Card>

        <Sections />

        <div className="sticky bottom-0 z-10 space-y-2 border border-line bg-paper p-3 shadow-[0_-8px_24px_-16px_rgba(43,42,37,0.5)]">
          {problems.length > 0 && (
            <div className="max-h-32 overflow-y-auto">
              <Notice tone="error">
                {problems.map((problem) => (
                  <span key={problem} className="block">
                    {problem}
                  </span>
                ))}
              </Notice>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm text-muted">
              {uploading > 0 && 'Sedang mengunggah…'}
              {uploading === 0 && dirty && 'Ada perubahan belum disimpan.'}
              {uploading === 0 && !dirty && saved && 'Tersimpan.'}
              {uploading === 0 && !dirty && !saved && 'Tidak ada perubahan.'}
            </p>
            <div className="flex gap-2">
              {dirty && (
                <button
                  type="button"
                  className="btn-outline px-4"
                  disabled={saving || uploading > 0}
                  onClick={discard}
                >
                  Batalkan
                </button>
              )}
              <button
                type="submit"
                className="btn"
                disabled={saving || uploading > 0 || (!dirty && !neverSaved)}
              >
                {saving ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </EditorContext.Provider>
  );
}
