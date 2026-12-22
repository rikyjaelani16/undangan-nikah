import { lazy, Suspense } from 'react';
import App from './App';
import { ContentContext } from './context/content';
import useRemoteContent from './hooks/useRemoteContent';

// Desain kedua hanya diunduh bila dipakai.
const DoodleInvitation = lazy(() => import('./themes/doodle/DoodleInvitation'));

// ?tema=doodle atau ?tema=bunga untuk pratinjau, tanpa mengubah pilihan di admin.
const previewTheme = new URLSearchParams(window.location.search).get('tema');

const loading = (
  <div role="status" className="flex min-h-screen items-center justify-center">
    <p className="eyebrow">Memuat undangan…</p>
  </div>
);

export default function Invitation() {
  const content = useRemoteContent();

  if (!content) return loading;

  const Theme = (previewTheme || content.tema) === 'doodle' ? DoodleInvitation : App;

  return (
    <ContentContext.Provider value={content}>
      <Suspense fallback={loading}>
        <Theme />
      </Suspense>
    </ContentContext.Provider>
  );
}
