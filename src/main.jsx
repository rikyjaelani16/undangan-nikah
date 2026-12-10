import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import './index.css';
import { FullLoader, ToastProvider } from './ui';
import InvitationPage from './invitation/InvitationPage';

const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const Login = lazy(() => import('./admin/Login'));
const Dashboard = lazy(() => import('./admin/Dashboard'));
const Guests = lazy(() => import('./admin/Guests'));
const Categories = lazy(() => import('./admin/Categories'));
const ContentEditor = lazy(() => import('./admin/ContentEditor'));
const RsvpWishes = lazy(() => import('./admin/RsvpWishes'));
const Scanner = lazy(() => import('./admin/Scanner'));
const Blast = lazy(() => import('./admin/Blast'));
const TvDisplay = lazy(() => import('./tv/TvDisplay'));
const CheckinLanding = lazy(() => import('./admin/CheckinLanding'));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<FullLoader />}>
          <Routes>
            <Route path="/" element={<InvitationPage />} />
            <Route path="/i/:code" element={<InvitationPage />} />
            <Route path="/c/:code" element={<CheckinLanding />} />
            <Route path="/tv" element={<TvDisplay />} />
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="guests" element={<Guests />} />
              <Route path="categories" element={<Categories />} />
              <Route path="content" element={<ContentEditor />} />
              <Route path="rsvp" element={<RsvpWishes />} />
              <Route path="scan" element={<Scanner />} />
              <Route path="blast" element={<Blast />} />
            </Route>
            <Route path="*" element={<InvitationPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  </StrictMode>
);
