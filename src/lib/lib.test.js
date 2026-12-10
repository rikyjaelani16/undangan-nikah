import test from 'node:test';
import assert from 'node:assert/strict';
import { renderTemplate, spin, countVariants } from './template.js';
import { normalizePhone, waLink } from './phone.js';
import { nextDelay, isWithinHours, blockReason, DEFAULT_WA_SETTINGS } from './throttle.js';
import { parseCSV, csvToObjects, toCSV } from './csv.js';

test('spintax memilih salah satu opsi, termasuk yang bersarang', () => {
  assert.equal(spin('{A|B}', () => 0), 'A');
  assert.equal(spin('{A|B}', () => 0.99), 'B');
  assert.equal(spin('{x {1|2}|y}', () => 0), 'x 1');
});

test('variabel diganti dan tidak ikut diacak', () => {
  const out = renderTemplate('{Halo|Hai} {{nama}} {{link}}', { nama: 'Budi {A|B}', link: 'https://x/i/AB' }, () => 0);
  assert.equal(out, 'Halo Budi {A|B} https://x/i/AB');
  assert.equal(renderTemplate('Hai {{sapaan}} {{nama}}', { sapaan: '', nama: 'Ani' }), 'Hai Ani');
  assert.equal(countVariants('{a|b} {c|d|e}'), 6);
});

test('template bawaan merender tanpa sisa kurung', () => {
  for (const t of DEFAULT_WA_SETTINGS.templates) {
    const out = renderTemplate(t, { nama: 'Ani', sapaan: 'Kak', link: 'L', pasangan: 'P', tanggal: 'T', kategori: 'K', kode: 'C' });
    assert.ok(!/[{}]/.test(out), out);
  }
});

test('normalisasi nomor', () => {
  assert.equal(normalizePhone('0812-3456-7890'), '6281234567890');
  assert.equal(normalizePhone('+62 812 3456 7890'), '6281234567890');
  assert.equal(normalizePhone('812345678'), '62812345678');
  assert.equal(normalizePhone('abc'), '');
  assert.ok(waLink('0812345678', 'hai halo').startsWith('https://wa.me/62812345678?text=hai%20halo'));
});

test('jeda acak dan istirahat batch', () => {
  const s = { ...DEFAULT_WA_SETTINGS, min_delay: 10, max_delay: 20, batch_size: 3, batch_rest_min: 5, batch_rest_max: 5 };
  assert.deepEqual(nextDelay(1, s, () => 0), { ms: 10000, reason: 'normal' });
  assert.deepEqual(nextDelay(3, s, () => 0.5), { ms: 300000, reason: 'batch_rest' });
});

test('jam kirim & batas harian', () => {
  const d = new Date(2026, 0, 1, 21, 0);
  assert.equal(isWithinHours(d, '08:00', '20:30'), false);
  assert.equal(isWithinHours(new Date(2026, 0, 1, 9, 0), '08:00', '20:30'), true);
  assert.equal(isWithinHours(new Date(2026, 0, 1, 23, 0), '22:00', '02:00'), true);
  assert.match(blockReason({ sentToday: 50, settings: DEFAULT_WA_SETTINGS, now: new Date(2026, 0, 1, 9) }), /Batas harian/);
  assert.equal(blockReason({ sentToday: 0, settings: DEFAULT_WA_SETTINGS, now: new Date(2026, 0, 1, 9) }), null);
});

test('CSV dengan ; dan tanda kutip', () => {
  assert.deepEqual(parseCSV('a;b\n"x;1";"he said ""hi"""\n'), [['a', 'b'], ['x;1', 'he said "hi"']]);
  assert.deepEqual(csvToObjects('Nama,No WA\nBudi,0812\n'), [{ nama: 'Budi', 'no wa': '0812' }]);
  assert.equal(toCSV([{ a: 'x,y' }], [{ label: 'A', get: (r) => r.a }]), 'A\n"x,y"');
});
