import RequireAdmin from '../admin/RequireAdmin';
import { startDemoFeed } from './demo';
import { startSupabaseFeed } from './feed';
import TvScreen from './TvScreen';

// Pratinjau tanpa login (/tv?demo=1, ?demo=idle, ?demo=burst) hanya saat `npm run dev`.
// import.meta.env.DEV bernilai false di build produksi, sehingga cabang ini dan demo.js dibuang.
const DEMO = import.meta.env.DEV && new URLSearchParams(window.location.search).has('demo');

export default function TvApp() {
  if (DEMO) return <TvScreen feed={startDemoFeed} />;
  return (
    <RequireAdmin title="Layar TV · Undangan" description="Masuk sekali di browser TV ini; sesi akan diingat.">
      <TvScreen feed={startSupabaseFeed} />
    </RequireAdmin>
  );
}
