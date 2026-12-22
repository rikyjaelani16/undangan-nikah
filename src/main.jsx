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
const isAdmin = /^\/admin\/?$/.test(window.location.pathname);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={<p className="p-8 text-center text-sm text-muted">Memuat…</p>}>
        <AdminApp />
      </Suspense>
    ) : (
      <Invitation />
    )}
  </StrictMode>
);
