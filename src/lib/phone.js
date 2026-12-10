/** Normalisasi nomor WA ke format internasional tanpa "+" (mis. 6281234567890). Return '' bila tidak valid. */
export function normalizePhone(raw, countryCode = '62') {
  if (raw === null || raw === undefined) return '';
  let d = String(raw).trim().replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = countryCode + d.slice(1);
  else if (countryCode === '62' && d.startsWith('8')) d = '62' + d;
  return /^\d{9,15}$/.test(d) ? d : '';
}

export function waLink(phone, text, kind = 'wa.me') {
  const p = normalizePhone(phone);
  const t = encodeURIComponent(text || '');
  if (kind === 'web') return `https://web.whatsapp.com/send?phone=${p}&text=${t}`;
  if (kind === 'app') return `whatsapp://send?phone=${p}&text=${t}`;
  return `https://wa.me/${p}?text=${t}`;
}
