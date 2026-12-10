// Supabase Edge Function: kirim WA lewat gateway Fonnte (https://fonnte.com).
// Token gateway disimpan sebagai SECRET di server, tidak pernah dikirim ke browser.
//
// Deploy:
//   supabase functions deploy wa-send
//   supabase secrets set FONNTE_TOKEN=token_device_anda
//
// Hanya user yang emailnya terdaftar di tabel public.staff yang boleh memanggil.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: isStaff, error: staffErr } = await supabase.rpc('is_staff');
  if (staffErr || !isStaff) return json({ ok: false, detail: 'Tidak diizinkan' }, 403);

  const token = Deno.env.get('FONNTE_TOKEN');
  if (!token) return json({ ok: false, detail: 'Secret FONNTE_TOKEN belum diset' }, 500);

  const { phone, message, typing } = await req.json();
  if (!phone || !message) return json({ ok: false, detail: 'phone & message wajib' }, 400);

  const form = new FormData();
  form.append('target', String(phone));
  form.append('message', String(message));
  form.append('countryCode', '62');
  if (typing) form.append('typing', 'true');

  try {
    const res = await fetch('https://api.fonnte.com/send', { method: 'POST', headers: { Authorization: token }, body: form });
    const data = await res.json();
    const ok = data.status === true || data.Status === true;
    return json({ ok, detail: ok ? data.detail || 'terkirim' : data.reason || 'gagal', raw: data });
  } catch (e) {
    return json({ ok: false, detail: String(e) }, 502);
  }
});
