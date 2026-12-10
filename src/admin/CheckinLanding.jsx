import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import api from '../lib/backend';
import { useSession } from '../hooks';
import { FullLoader } from '../ui';
import { CheckinResult, beep } from './checkinShared';

// Target link di dalam QR (/c/KODE).
// - Dibuka staff yang login  -> langsung check-in (bisa scan pakai kamera bawaan HP).
// - Dibuka tamu / orang lain  -> diarahkan ke undangan tamu tersebut.
export default function CheckinLanding() {
  const { code } = useParams();
  const { loading, session, staff } = useSession();
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!staff) return;
    api.checkIn(code).then((r) => {
      setResult({ ...r, code });
      beep(r.status === 'ok');
    });
  }, [staff, code]);

  if (loading) return <FullLoader />;
  if (!session || !staff) return <Navigate to={`/i/${code}`} replace />;
  if (!result) return <FullLoader text="Memproses check-in…" />;
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-4">
      <CheckinResult result={result} />
      <Link to="/admin/scan" className="btn-primary">
        Buka scanner
      </Link>
    </div>
  );
}
