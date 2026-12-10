// Template pesan WA: variabel {{nama}} + spintax {Halo|Hai|Assalamu'alaikum}
// Variabel diganti dulu (dilindungi token), lalu spintax diacak dari yang paling dalam.

export const TEMPLATE_VARS = [
  ['nama', 'Nama tamu'],
  ['sapaan', 'Sapaan, mis. Bapak/Ibu'],
  ['link', 'Link undangan personal'],
  ['kategori', 'Nama kategori tamu'],
  ['pasangan', 'Nama panggilan mempelai'],
  ['tanggal', 'Tanggal acara'],
  ['kode', 'Kode undangan / QR'],
];

export function spin(text, rnd = Math.random) {
  let prev;
  let out = String(text ?? '');
  do {
    prev = out;
    out = out.replace(/\{([^{}]*\|[^{}]*)\}/g, (_, group) => {
      const opts = group.split('|');
      return opts[Math.floor(rnd() * opts.length)];
    });
  } while (out !== prev);
  return out;
}

export function renderTemplate(template, vars = {}, rnd = Math.random) {
  const stash = [];
  let out = String(template ?? '').replace(/\{\{\s*(\w+)\s*\}\}/g, (m, key) => {
    if (!(key in vars)) return m;
    stash.push(String(vars[key] ?? ''));
    return `\u0000${stash.length - 1}\u0000`;
  });
  out = spin(out, rnd);
  // eslint-disable-next-line no-control-regex
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
  // rapikan spasi ganda akibat variabel kosong
  return out.replace(/[ \t]{2,}/g, ' ').replace(/ +\n/g, '\n').trim();
}

export function pickTemplate(templates, rnd = Math.random) {
  const list = (templates || []).filter((t) => t && t.trim());
  if (!list.length) return '';
  return list[Math.floor(rnd() * list.length)];
}

/** Jumlah kombinasi kalimat unik yang bisa dihasilkan sebuah template (perkiraan). */
export function countVariants(template) {
  let total = 1;
  const re = /\{([^{}]*\|[^{}]*)\}/g;
  let m;
  while ((m = re.exec(String(template ?? ''))) !== null) total *= m[1].split('|').length;
  return total;
}
