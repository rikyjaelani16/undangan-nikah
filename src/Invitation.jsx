import { lazy, Suspense } from 'react';
import App from './App';
import { ContentContext } from './context/content';
import useRemoteContent from './hooks/useRemoteContent';

// Desain selain bunga hanya diunduh bila dipakai. Nama tak dikenal jatuh ke bunga.
const THEMES = {
  doodle: lazy(() => import('./themes/doodle/DoodleInvitation')),
  kecil: lazy(() => import('./themes/kecil/KecilInvitation')),
  pasundan: lazy(() => import('./themes/pasundan/PasundanInvitation')),
  scrapbook: lazy(() => import('./themes/scrapbook/ScrapbookInvitation')),
};

// ?tema=<nama> untuk pratinjau, tanpa mengubah pilihan di admin.
const previewTheme = new URLSearchParams(window.location.search).get('tema');

const loading = (
  <div role="status" className="flex min-h-screen items-center justify-center">
    <p className="eyebrow">Memuat undangan…</p>
  </div>
);

export default function Invitation() {
  const content = useRemoteContent();

  if (!content) return loading;

  const Theme = THEMES[previewTheme || content.tema] || App;

  return (
    <ContentContext.Provider value={content}>
      <Suspense fallback={loading}>
        <Theme />
      </Suspense>
    </ContentContext.Provider>
  );
}
