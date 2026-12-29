import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource-variable/jost';
import './index.css';
import Invitation from './Invitation.jsx';

// Halaman admin dimuat terpisah agar tamu tidak ikut mengunduhnya.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
// Layar TV penyambutan tamu (wajib login admin), juga dimuat terpisah.
const TvApp = lazy(() => import('./tv/TvApp.jsx'));
// Foto booth untuk HP tamu (tanpa login), dibuka dari QR di poster booth.
const BoothApp = lazy(() => import('./booth/BoothApp.jsx'));
const path = window.location.pathname;
const isAdmin = /^\/admin\/?$/.test(path);
const isTv = /^\/tv\/?$/.test(path);
const isBooth = /^\/booth\/?$/.test(path);
const adminLoading = <p className="p-8 text-center text-sm text-muted">Memuat…</p>;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={adminLoading}>
        <AdminApp />
      </Suspense>
    ) : isTv ? (
      <Suspense fallback={adminLoading}>
        <TvApp />
      </Suspense>
    ) : isBooth ? (
      <Suspense fallback={adminLoading}>
        <BoothApp />
      </Suspense>
    ) : (
      <Invitation />
    )}
  </StrictMode>
);
