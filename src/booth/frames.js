import { formatLongDate } from '../lib/date';
import { boothTheme, coupleOf, ensureFonts, fontOf, themeKeyOf } from './themes';

// Bingkai foto 2:3 (cetak 4R / 4x6 inci pada 300 dpi), berisi 1 atau 2 foto.
export const PHOTO = { w: 1200, h: 1800 };
export const PHOTO_COUNTS = [1, 2];

// Kotak foto bawaan; tema boleh menggantinya lewat `holes`.
const HOLES = {
  1: [{ x: 96, y: 110, w: 1008, h: 1260 }],
  2: [
    { x: 96, y: 110, w: 1008, h: 608 },
    { x: 96, y: 762, w: 1008, h: 608 },
  ],
};
const FOOTER_TOP = 1390;
const ONE = { index: 0, count: 1 };

// Poster dilukis dalam satuan desain selebar 1240 (lebar potong), lalu diperbesar ke ukuran
// cetak. Resolusi cukup untuk tiap ukuran tanpa membuat berkas raksasa.
export const POSTER_SIZES = {
  a4: { label: 'A4 · 21 × 29,7 cm', w: 210, h: 297, dpi: 300, home: true },
  a3: { label: 'A3 · 29,7 × 42 cm', w: 297, h: 420, dpi: 300, home: true },
  a2: { label: 'A2 · 42 × 59,4 cm', w: 420, h: 594, dpi: 200 },
  a1: { label: 'A1 · 59,4 × 84,1 cm', w: 594, h: 841, dpi: 150 },
  xbanner: { label: 'X-Banner · 60 × 160 cm', w: 600, h: 1600, dpi: 100, banner: true },
  rollup: { label: 'Roll-up Banner · 80 × 200 cm', w: 800, h: 2000, dpi: 100, banner: true },
};
// Sisi potong untuk percetakan.
export const BLEED_MM = 3;
const DESIGN_W = 1240;
const QR_SIZE = 660;
const QR_PAD = 60;

// ---------------------------------------------------------------------------
// Alat gambar
// ---------------------------------------------------------------------------

/** Acak yang selalu sama untuk seed yang sama, agar bingkai tidak berubah tiap dilukis. */
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const grow = (r, x, top = x, bottom = top) => ({ x: r.x - x, y: r.y - top, w: r.w + x * 2, h: r.h + top + bottom });

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

const loadImage = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

function paper(ctx, w, h, base, edge, seed) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w / 2, h * 0.42, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
  glow.addColorStop(0, `${edge}00`);
  glow.addColorStop(1, `${edge}CC`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  // Butiran kertas halus.
  const rand = seeded(seed);
  const dots = Math.round((w * h) / 520);
  for (let i = 0; i < dots; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(60,40,20,0.05)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 1.4, 1 + rand() * 1.4);
  }
}

/** Garis tangan sedikit bergelombang. */
function sketchLine(ctx, x1, y1, x2, y2, rand, jitter) {
  const j = () => (rand() - 0.5) * jitter;
  ctx.moveTo(x1 + j(), y1 + j());
  ctx.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j());
}

function sketchRect(ctx, r, rand, jitter, passes = 2) {
  const over = jitter * 2;
  for (let pass = 0; pass < passes; pass += 1) {
    ctx.beginPath();
    sketchLine(ctx, r.x - over, r.y, r.x + r.w + over, r.y, rand, jitter);
    sketchLine(ctx, r.x + r.w, r.y - over, r.x + r.w, r.y + r.h + over, rand, jitter);
    sketchLine(ctx, r.x + r.w + over, r.y + r.h, r.x - over, r.y + r.h, rand, jitter);
    sketchLine(ctx, r.x, r.y + r.h + over, r.x, r.y - over, rand, jitter);
    ctx.stroke();
  }
}

function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + 0.45 * s);
  ctx.bezierCurveTo(x - 0.15 * s, y + 0.3 * s, x - 0.6 * s, y + 0.05 * s, x - 0.6 * s, y - 0.2 * s);
  ctx.bezierCurveTo(x - 0.6 * s, y - 0.5 * s, x - 0.2 * s, y - 0.6 * s, x, y - 0.3 * s);
  ctx.bezierCurveTo(x + 0.2 * s, y - 0.6 * s, x + 0.6 * s, y - 0.5 * s, x + 0.6 * s, y - 0.2 * s);
  ctx.bezierCurveTo(x + 0.6 * s, y + 0.05 * s, x + 0.15 * s, y + 0.3 * s, x, y + 0.45 * s);
  ctx.closePath();
}

function starPath(ctx, x, y, r, points = 5, inner = 0.45, turn = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 ? r * inner : r;
    const angle = turn + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function diamondPath(ctx, x, y, w, h = w) {
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x, y + h / 2);
  ctx.lineTo(x - w / 2, y);
  ctx.closePath();
}

/** Bunga lima kelopak ala gambar anak. */
function flower(ctx, x, y, r, petal, center) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * r * 0.62, y + Math.sin(angle) * r * 0.62, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = center;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
}

function withRotation(ctx, x, y, angle, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  draw();
  ctx.restore();
}

/** Teks dengan jarak huruf, rata tengah (letterSpacing canvas belum ada di semua browser). */
function spacedText(ctx, text, cx, y, spacing) {
  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((char, index) => {
    ctx.fillText(char, x, y);
    x += widths[index] + spacing;
  });
  ctx.textAlign = 'center';
  return total;
}

/** Ukuran huruf terbesar (≤ size) yang muat selebar maxWidth. */
function fitSize(ctx, spec, text, size, maxWidth) {
  ctx.font = fontOf(spec, size);
  const width = ctx.measureText(text).width;
  return width > maxWidth ? Math.max(12, Math.floor((size * maxWidth) / width)) : size;
}

function drawEyebrow(ctx, theme, text, cx, y, scale = 1) {
  const spec = theme.eyebrow;
  const label = spec.upper ? text.toUpperCase() : text;
  ctx.fillStyle = spec.color;
  ctx.font = fontOf(spec, spec.size * scale);
  spacedText(ctx, label, cx, y, spec.spacing * scale);
}

/** "Wanita & Pria", & memakai huruf/warna aksen; mengecil bila terlalu panjang. */
function drawNames(ctx, theme, content, cx, y, size, maxWidth) {
  const [first = 'Mempelai', second] = coupleOf(content);
  const parts = second
    ? [
        { text: first, spec: theme.names, color: theme.names.color },
        { text: ' & ', spec: theme.amp, color: theme.amp.color },
        { text: second, spec: theme.names, color: theme.names.color },
      ]
    : [{ text: first, spec: theme.names, color: theme.names.color }];
  const measure = (fontSize) =>
    parts.map((part) => {
      ctx.font = fontOf(part.spec, fontSize);
      return ctx.measureText(part.text).width;
    });
  let widths = measure(size);
  let total = widths.reduce((sum, width) => sum + width, 0);
  let fontSize = size;
  if (total > maxWidth) {
    fontSize = Math.floor((size * maxWidth) / total);
    widths = measure(fontSize);
    total = widths.reduce((sum, width) => sum + width, 0);
  }
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  parts.forEach((part, index) => {
    ctx.font = fontOf(part.spec, fontSize);
    ctx.fillStyle = part.color;
    ctx.fillText(part.text, x, y);
    x += widths[index];
  });
  ctx.textAlign = 'center';
}

function drawDate(ctx, theme, content, cx, y, scale = 1) {
  if (!content?.tanggal) return;
  ctx.fillStyle = theme.date.color;
  ctx.font = fontOf(theme.date, theme.date.size * scale);
  ctx.fillText(formatLongDate(content.tanggal), cx, y);
}

// ---------------------------------------------------------------------------
// Hiasan per tema. kind: 'photo' (bingkai foto) atau 'poster' (poster QR).
// paint = latar & tepi, under = alas di bawah foto/QR, over = hiasan di atas foto/QR,
// divider = hiasan kecil di bawah nama. Hiasan `over` hanya boleh masuk ±50 satuan ke
// area slot, supaya QR di poster tetap terbaca.
// ---------------------------------------------------------------------------

const PAINTERS = {
  bunga: {
    paint(ctx, w, h, t, assets, kind) {
      paper(ctx, w, h, t.paper, t.edge, 11);
      ctx.strokeStyle = 'rgba(176,141,87,0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.strokeStyle = 'rgba(176,141,87,0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(34, 34, w - 68, h - 68);
      if (kind === 'poster' && assets.corner && assets.cornerBottom) {
        ctx.drawImage(assets.corner, -24, -24, 360, 360);
        withRotation(ctx, w, 0, 0, () => {
          ctx.scale(-1, 1);
          ctx.drawImage(assets.corner, -24, -24, 360, 360);
        });
        ctx.drawImage(assets.cornerBottom, w - 280, h - 280, 300, 300);
        withRotation(ctx, 0, h, 0, () => {
          ctx.scale(-1, 1);
          ctx.drawImage(assets.cornerBottom, -260, -260, 280, 280);
        });
      }
    },
    under(ctx, r, t) {
      ctx.save();
      ctx.shadowColor = 'rgba(90,64,30,0.22)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#FFFDF8';
      const mat = grow(r, 16);
      ctx.fillRect(mat.x, mat.y, mat.w, mat.h);
      ctx.restore();
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 1.5;
      const line = grow(r, 8);
      ctx.strokeRect(line.x, line.y, line.w, line.h);
    },
    over(ctx, r, t, assets, kind, slot = ONE) {
      if (kind !== 'photo' || !assets.corner || !assets.cornerBottom) return;
      if (slot.index === 0) ctx.drawImage(assets.corner, r.x - 74, r.y - 74, 300, 300);
      if (slot.index === slot.count - 1) {
        ctx.drawImage(assets.cornerBottom, r.x + r.w - 250, r.y + r.h - 236, 320, 320);
      }
    },
    divider(ctx, cx, y, t) {
      ctx.strokeStyle = t.accent;
      ctx.fillStyle = t.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - 150, y);
      ctx.lineTo(cx - 34, y);
      ctx.moveTo(cx + 34, y);
      ctx.lineTo(cx + 150, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 26, y);
      ctx.bezierCurveTo(cx - 16, y - 11, cx - 6, y - 11, cx, y);
      ctx.bezierCurveTo(cx + 6, y + 11, cx + 16, y + 11, cx + 26, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  doodle: {
    paint(ctx, w, h, t, assets, kind) {
      paper(ctx, w, h, t.paper, t.edge, 23);
      const rand = seeded(5);
      ctx.strokeStyle = 'rgba(43,42,37,0.8)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      sketchRect(ctx, { x: 30, y: 30, w: w - 60, h: h - 60 }, rand, 6, 2);
      const spots =
        kind === 'photo'
          ? [
              ['heart', 0.1, 0.87, 54, -0.3],
              ['heart', 0.9, 0.87, 54, 0.3],
              ['star', 0.17, 0.95, 26, 0],
              ['star', 0.83, 0.79, 22, 0.4],
              ['spark', 0.08, 0.79, 18, 0],
              ['spark', 0.93, 0.95, 18, 0],
            ]
          : [
              ['heart', 0.12, 0.08, 64, -0.3],
              ['heart', 0.88, 0.08, 64, 0.3],
              ['star', 0.2, 0.15, 26, 0],
              ['star', 0.8, 0.16, 30, 0.3],
              ['spark', 0.08, 0.92, 20, 0],
              ['heart', 0.9, 0.93, 46, 0.2],
              ['star', 0.14, 0.86, 24, 0.2],
            ];
      spots.forEach(([type, fx, fy, size, angle]) => {
        withRotation(ctx, fx * w, fy * h, angle, () => {
          if (type === 'heart') {
            heartPath(ctx, 0, 0, size);
            ctx.fillStyle = t.accent;
            ctx.fill();
          } else if (type === 'star') {
            starPath(ctx, 0, 0, size);
            ctx.strokeStyle = t.second;
            ctx.lineWidth = 3;
            ctx.stroke();
          } else {
            starPath(ctx, 0, 0, size, 4, 0.25);
            ctx.fillStyle = t.second;
            ctx.fill();
          }
        });
      });
    },
    under(ctx, r, t) {
      const mat = grow(r, 18);
      ctx.fillStyle = '#FFFDF6';
      ctx.fillRect(mat.x, mat.y, mat.w, mat.h);
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      sketchRect(ctx, mat, seeded(9), 4, 2);
    },
    over(ctx, r, t, assets, kind, slot = ONE) {
      const mat = grow(r, 18);
      if (slot.index === 0) {
        withRotation(ctx, mat.x + mat.w, mat.y, 0.3, () => {
          heartPath(ctx, 0, 0, 72);
          ctx.fillStyle = t.accent;
          ctx.fill();
        });
      }
      if (slot.index === slot.count - 1) {
        withRotation(ctx, mat.x, mat.y + mat.h, 0.2, () => {
          starPath(ctx, 0, 0, 34);
          ctx.fillStyle = t.second;
          ctx.fill();
        });
      }
    },
    divider(ctx, cx, y, t) {
      ctx.strokeStyle = t.second;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      // Garis berombak.
      for (let i = 0; i <= 12; i += 1) {
        const x = cx - 120 + i * 20;
        const py = y + (i % 2 ? -6 : 6);
        if (i === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    },
  },

  kecil: {
    paint(ctx, w, h, t, assets, kind) {
      paper(ctx, w, h, t.paper, t.edge, 37);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(155,32,39,0.55)';
      ctx.lineWidth = 7;
      sketchRect(ctx, { x: 30, y: 30, w: w - 60, h: h - 60 }, seeded(4), 7, 3);
      ctx.strokeStyle = 'rgba(77,96,56,0.7)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([18, 12]);
      ctx.strokeRect(50, 50, w - 100, h - 100);
      ctx.setLineDash([]);
      const spots =
        kind === 'photo'
          ? [
              ['flower', 0.1, 0.88, 34],
              ['heart', 0.9, 0.87, 48],
              ['heart', 0.15, 0.95, 30],
              ['flower', 0.86, 0.95, 26],
            ]
          : [
              ['flower', 0.12, 0.09, 40],
              ['heart', 0.88, 0.09, 56],
              ['heart', 0.2, 0.16, 30],
              ['flower', 0.82, 0.17, 28],
              ['heart', 0.1, 0.93, 40],
              ['flower', 0.9, 0.92, 36],
            ];
      spots.forEach(([type, fx, fy, size]) => {
        if (type === 'flower') flower(ctx, fx * w, fy * h, size, t.accent, t.stamp);
        else {
          withRotation(ctx, fx * w, fy * h, -0.2, () => {
            heartPath(ctx, 0, 0, size);
            ctx.fillStyle = t.second;
            ctx.fill();
          });
        }
      });
    },
    under(ctx, r, t) {
      const mat = grow(r, 20);
      ctx.save();
      ctx.shadowColor = 'rgba(44,80,36,0.2)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = t.stamp;
      ctx.fillRect(mat.x, mat.y, mat.w, mat.h);
      ctx.restore();
      ctx.strokeStyle = 'rgba(155,32,39,0.8)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      sketchRect(ctx, mat, seeded(17), 4, 2);
    },
    over(ctx, r, t, assets, kind, slot = ONE) {
      const mat = grow(r, 20);
      if (slot.index === 0) {
        withRotation(ctx, mat.x, mat.y, -0.3, () => {
          heartPath(ctx, 0, 0, 70);
          ctx.fillStyle = t.accent;
          ctx.fill();
        });
      }
      if (slot.index === slot.count - 1) flower(ctx, mat.x + mat.w, mat.y + mat.h, 36, t.second, t.stamp);
    },
    divider(ctx, cx, y, t) {
      [-60, 0, 60].forEach((dx, index) => {
        withRotation(ctx, cx + dx, y, index === 1 ? 0 : (dx / 60) * 0.3, () => {
          heartPath(ctx, 0, 0, index === 1 ? 26 : 18);
          ctx.fillStyle = index === 1 ? t.accent : t.second;
          ctx.fill();
        });
      });
    },
  },

  pasundan: {
    paint(ctx, w, h, t, assets, kind) {
      paper(ctx, w, h, t.paper, t.edge, 41);
      const band = 30;
      ctx.fillStyle = t.accent;
      ctx.fillRect(0, 0, w, band);
      ctx.fillRect(0, h - band, w, band);
      ctx.fillRect(0, 0, band, h);
      ctx.fillRect(w - band, 0, band, h);
      // Rantai belah ketupat emas di pita marun.
      ctx.fillStyle = t.gold;
      for (let x = band + 18; x < w - band; x += 36) {
        diamondPath(ctx, x, band / 2, 14);
        ctx.fill();
        diamondPath(ctx, x, h - band / 2, 14);
        ctx.fill();
      }
      for (let y = band + 18; y < h - band; y += 36) {
        diamondPath(ctx, band / 2, y, 14);
        ctx.fill();
        diamondPath(ctx, w - band / 2, y, 14);
        ctx.fill();
      }
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(band + 6, band + 6, w - (band + 6) * 2, h - (band + 6) * 2);
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.strokeRect(band + 18, band + 18, w - (band + 18) * 2, h - (band + 18) * 2);
      ctx.globalAlpha = 1;
      if (kind === 'poster') {
        [
          [w / 2, 120],
          [w / 2, h - 72],
        ].forEach(([x, y]) => {
          [-48, 0, 48].forEach((dx) => {
            diamondPath(ctx, x + dx, y, dx ? 16 : 26);
            ctx.fillStyle = dx ? t.gold : t.accent;
            ctx.fill();
          });
        });
      }
    },
    under(ctx, r, t) {
      const mat = grow(r, 18);
      ctx.save();
      ctx.shadowColor = 'rgba(74,58,51,0.18)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#FBF7EE';
      ctx.fillRect(mat.x, mat.y, mat.w, mat.h);
      ctx.restore();
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(mat.x, mat.y, mat.w, mat.h);
      const inner = grow(r, 9);
      ctx.lineWidth = 1;
      ctx.strokeRect(inner.x, inner.y, inner.w, inner.h);
    },
    over(ctx, r, t) {
      const mat = grow(r, 18);
      [
        [mat.x, mat.y],
        [mat.x + mat.w, mat.y],
        [mat.x, mat.y + mat.h],
        [mat.x + mat.w, mat.y + mat.h],
      ].forEach(([x, y]) => {
        diamondPath(ctx, x, y, 34);
        ctx.fillStyle = t.accent;
        ctx.fill();
        ctx.strokeStyle = t.gold;
        ctx.lineWidth = 2;
        ctx.stroke();
        diamondPath(ctx, x, y, 12);
        ctx.fillStyle = t.gold;
        ctx.fill();
      });
    },
    divider(ctx, cx, y, t) {
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 160, y);
      ctx.lineTo(cx - 30, y);
      ctx.moveTo(cx + 30, y);
      ctx.lineTo(cx + 160, y);
      ctx.stroke();
      [-18, 0, 18].forEach((dx) => {
        diamondPath(ctx, cx + dx, y, dx ? 10 : 16);
        ctx.fillStyle = dx ? t.gold : t.accent;
        ctx.fill();
      });
    },
  },

  scrapbook: {
    // Polaroid punya tepi bawah lebar, jadi kotak fotonya sedikit lebih kecil; dua polaroid
    // disusun zig-zag.
    holes: {
      1: [{ x: 140, y: 110, w: 920, h: 1150 }],
      2: [
        { x: 100, y: 110, w: 840, h: 496 },
        { x: 260, y: 770, w: 840, h: 496 },
      ],
    },
    paint(ctx, w, h, t) {
      paper(ctx, w, h, t.paper, t.edge, 53);
      ctx.fillStyle = 'rgba(185,139,106,0.2)';
      for (let y = 60; y < h - 40; y += 36) {
        for (let x = 60; x < w - 40; x += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(90,74,66,0.5)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([14, 10]);
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.setLineDash([]);
    },
    under(ctx, r, t, kind) {
      const polaroid = grow(r, 30, 30, kind === 'photo' ? 84 : 30);
      // Kertas kraft miring di belakang polaroid.
      withRotation(ctx, polaroid.x + polaroid.w / 2, polaroid.y + polaroid.h / 2, -0.035, () => {
        ctx.save();
        ctx.shadowColor = 'rgba(43,37,34,0.18)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#D8C2A2';
        ctx.fillRect(-polaroid.w / 2 - 26, -polaroid.h / 2 - 22, polaroid.w + 52, polaroid.h + 44);
        ctx.restore();
      });
      ctx.save();
      ctx.shadowColor = 'rgba(43,37,34,0.28)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(polaroid.x, polaroid.y, polaroid.w, polaroid.h);
      ctx.restore();
      if (kind === 'photo') {
        withRotation(ctx, polaroid.x + polaroid.w - 70, polaroid.y + polaroid.h - 42, -0.2, () => {
          heartPath(ctx, 0, 0, 34);
          ctx.strokeStyle = t.second;
          ctx.lineWidth = 3;
          ctx.stroke();
        });
      }
    },
    over(ctx, r, t, assets, kind) {
      const polaroid = grow(r, 30, 30, kind === 'photo' ? 84 : 30);
      const tape = (x, y, angle) =>
        withRotation(ctx, x, y, angle, () => {
          ctx.fillStyle = 'rgba(233,220,196,0.86)';
          ctx.beginPath();
          const half = 84;
          const tall = 22;
          ctx.moveTo(-half, -tall);
          for (let i = 0; i <= 4; i += 1) ctx.lineTo(half + (i % 2 ? 6 : 0), -tall + (i * tall) / 2);
          for (let i = 0; i <= 4; i += 1) ctx.lineTo(-half - (i % 2 ? 6 : 0), tall - (i * tall) / 2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(185,139,106,0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      tape(polaroid.x + 6, polaroid.y + 6, -0.75);
      tape(polaroid.x + polaroid.w - 6, polaroid.y + 6, 0.75);
    },
    divider(ctx, cx, y, t) {
      ctx.strokeStyle = t.second;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 130, y + 4);
      ctx.bezierCurveTo(cx - 60, y - 8, cx + 60, y + 12, cx + 130, y - 2);
      ctx.stroke();
    },
  },
};

const painterOf = (key) => PAINTERS[themeKeyOf(key)];

async function loadAssets(key) {
  if (themeKeyOf(key) !== 'bunga') return {};
  const [corner, cornerBottom] = await Promise.all([
    loadImage('/images/flora/corner.webp'),
    loadImage('/images/flora/corner-bottom.webp'),
  ]);
  return { corner, cornerBottom };
}

// ---------------------------------------------------------------------------
// Bingkai foto
// ---------------------------------------------------------------------------

export const holesOf = (key, count) => {
  const holes = painterOf(key).holes;
  return (holes && holes[count]) || HOLES[count] || HOLES[1];
};

/**
 * Menyiapkan bingkai sekali: lapisan bawah (latar, alas, teks) dan lapisan atas (hiasan
 * yang menimpa foto). Foto dilukis di antara keduanya, di dalam `holes`.
 */
export async function buildFrame(key, content, count = 1) {
  const theme = boothTheme(key);
  const painter = painterOf(key);
  await ensureFonts(theme);
  const assets = await loadAssets(key);
  const holes = holesOf(key, count);
  const { w, h } = PHOTO;

  const under = makeCanvas(w, h);
  const ctx = under.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  painter.paint(ctx, w, h, theme, assets, 'photo');
  holes.forEach((hole) => painter.under(ctx, hole, theme, 'photo'));
  const cx = w / 2;
  drawEyebrow(ctx, theme, theme.eyebrow.text, cx, FOOTER_TOP + 82);
  drawNames(ctx, theme, content, cx, FOOTER_TOP + 192, theme.names.size, w - 240);
  painter.divider(ctx, cx, FOOTER_TOP + 226, theme);
  drawDate(ctx, theme, content, cx, FOOTER_TOP + 282);

  const over = makeCanvas(w, h);
  const overCtx = over.getContext('2d');
  holes.forEach((hole, index) => painter.over(overCtx, hole, theme, assets, 'photo', { index, count: holes.length }));

  return { under, over, holes, count: holes.length, w, h, theme };
}

/** Ukuran asli sumber gambar: <video>, <img>, ImageBitmap, atau canvas. */
const sizeOf = (source) => ({
  w: source.videoWidth || source.naturalWidth || source.width,
  h: source.videoHeight || source.naturalHeight || source.height,
});

/** Salinan satu bingkai video (dicerminkan bila perlu) untuk disimpan sebagai foto. */
export function snapshot(video, mirror) {
  const { w, h } = sizeOf(video);
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, w, h);
  return canvas;
}

function drawSlot(ctx, frame, hole, index, item, labels) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(hole.x, hole.y, hole.w, hole.h);
  ctx.clip();
  const source = item?.source;
  const size = source ? sizeOf(source) : null;
  if (size?.w && size?.h) {
    const scale = Math.max(hole.w / size.w, hole.h / size.h);
    const dw = size.w * scale;
    const dh = size.h * scale;
    if (item.mirror) {
      ctx.translate(hole.x * 2 + hole.w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, hole.x + (hole.w - dw) / 2, hole.y + (hole.h - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = frame.theme.edge;
    ctx.fillRect(hole.x, hole.y, hole.w, hole.h);
    if (labels) {
      ctx.fillStyle = `${frame.theme.ink}66`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = fontOf(frame.theme.body, 72);
      ctx.fillText(frame.count > 1 ? `Foto ${index + 1}` : 'Fotomu di sini', hole.x + hole.w / 2, hole.y + hole.h / 2);
      ctx.textBaseline = 'alphabetic';
    }
  }
  ctx.restore();
}

/**
 * Melukis bingkai + foto ke ctx dalam satuan bingkai (1200 x 1800); atur skala ctx dulu
 * bila canvas lebih kecil. items[i] = { source, mirror } atau null (kotak kosong).
 * labels: tulis "Foto 1/2" di kotak kosong.
 */
export function paintFrame(ctx, frame, items = [], { labels = false } = {}) {
  ctx.drawImage(frame.under, 0, 0, frame.w, frame.h);
  frame.holes.forEach((hole, index) => drawSlot(ctx, frame, hole, index, items[index], labels));
  ctx.drawImage(frame.over, 0, 0, frame.w, frame.h);
}

const toBlob = (canvas, type, quality) =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Gambar gagal dibuat.'))), type, quality);
  });

/** Foto jadi (JPEG 1200 x 1800) + gambar kecil untuk album admin. sources: gambar per kotak. */
export async function renderPhoto(frame, sources) {
  const full = makeCanvas(frame.w, frame.h);
  paintFrame(
    full.getContext('2d'),
    frame,
    sources.map((source) => ({ source, mirror: false }))
  );
  const thumb = makeCanvas(400, 600);
  const thumbCtx = thumb.getContext('2d');
  thumbCtx.imageSmoothingQuality = 'high';
  thumbCtx.drawImage(full, 0, 0, thumb.width, thumb.height);
  const [blob, thumbBlob] = await Promise.all([toBlob(full, 'image/jpeg', 0.9), toBlob(thumb, 'image/jpeg', 0.78)]);
  return { blob, thumb: thumbBlob };
}

// ---------------------------------------------------------------------------
// Poster booth berisi QR ke halaman /booth, untuk printer sendiri atau percetakan
// ---------------------------------------------------------------------------

const STEPS = [
  'Scan QR ini dengan kamera HP',
  'Pilih 1 atau 2 foto, lalu bergaya!',
  'Simpan fotonya, salinannya terkirim ke mempelai',
];

const mmToPx = (mm, dpi) => Math.round((mm / 25.4) * dpi);

/** Ukuran berkas cetak (px & mm) untuk ukuran dan bleed yang dipilih. */
export function posterInfo(sizeKey, bleed) {
  const size = POSTER_SIZES[sizeKey] || POSTER_SIZES.a4;
  const bleedMm = bleed ? BLEED_MM : 0;
  const mediaW = size.w + bleedMm * 2;
  const mediaH = size.h + bleedMm * 2;
  return {
    size,
    bleedMm,
    mediaMm: { w: mediaW, h: mediaH },
    px: { w: mmToPx(mediaW, size.dpi), h: mmToPx(mediaH, size.dpi) },
  };
}

function drawQrSlot(ctx, painter, theme, assets, qr, slot, pad) {
  painter.under(ctx, slot, theme, 'poster');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, slot.x + pad, slot.y + pad, slot.w - pad * 2, slot.h - pad * 2);
  ctx.imageSmoothingEnabled = true;
  painter.over(ctx, slot, theme, assets, 'poster');
}

function drawSteps(ctx, theme, cx, top, width, scale) {
  ctx.fillStyle = theme.ink;
  const headline = 'Scan & Abadikan Momenmu';
  const headSize = fitSize(ctx, theme.names, headline, theme.names.size * 0.7 * scale, width);
  ctx.font = fontOf(theme.names, headSize);
  ctx.fillText(headline, cx, top + headSize * 0.8);

  // Langkah-langkah: blok rata kiri yang diletakkan di tengah.
  const bodySize = fitSize(ctx, theme.body, STEPS[2], theme.body.size * 1.05 * scale, width - 160 * scale);
  ctx.font = fontOf(theme.body, bodySize);
  const radius = 26 * scale;
  const indent = 84 * scale;
  const blockWidth = Math.max(...STEPS.map((step) => ctx.measureText(step).width)) + indent;
  const left = cx - blockWidth / 2;
  const first = top + headSize * 0.8 + 88 * scale;
  STEPS.forEach((step, index) => {
    const y = first + index * 80 * scale;
    const middle = y - bodySize * 0.32;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(left + radius, middle, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.accentInk;
    ctx.font = fontOf({ ...theme.body, style: 'normal' }, 30 * scale);
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), left + radius, middle + 2 * scale);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.body.color;
    ctx.font = fontOf(theme.body, bodySize);
    ctx.fillText(step, left + indent, y);
    ctx.textAlign = 'center';
  });
  return first + 2 * 80 * scale + bodySize * 0.4 - top;
}

function drawLink(ctx, theme, link, cx, y, width, scale = 1) {
  const spec = { family: '"Jost Variable", system-ui, sans-serif', weight: 400 };
  const shortLink = link.replace(/^https?:\/\//, '');
  ctx.fillStyle = theme.muted;
  ctx.font = fontOf(spec, fitSize(ctx, spec, shortLink, 24 * scale, width));
  ctx.fillText(shortLink, cx, y);
}

/** Contoh hasil foto (1 & 2 foto) dilukis miring seperti cetakan yang diletakkan. */
function drawSamples(ctx, frames, cx, top, width) {
  const gap = 60;
  const cardW = (width - gap) / 2;
  const cardH = (cardW * PHOTO.h) / PHOTO.w;
  frames.forEach((frame, index) => {
    const x = cx + (index === 0 ? -(gap / 2 + cardW / 2) : gap / 2 + cardW / 2);
    withRotation(ctx, x, top + cardH / 2 + 20, index === 0 ? -0.05 : 0.05, () => {
      ctx.save();
      ctx.shadowColor = 'rgba(40,30,20,0.28)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
      ctx.restore();
      ctx.translate(-cardW / 2, -cardH / 2);
      ctx.scale(cardW / PHOTO.w, cardW / PHOTO.w);
      paintFrame(ctx, frame, [], { labels: true });
    });
  });
  return cardH + 60;
}

/**
 * Poster bertema berisi QR. size: kunci POSTER_SIZES; bleed: tambah 3 mm tiap sisi;
 * previewWidth: lebar px untuk pratinjau (tanpa ini: resolusi cetak penuh).
 * Mengembalikan canvas.
 */
export async function renderPoster(key, content, link, { size: sizeKey = 'a4', bleed = false, previewWidth } = {}) {
  const theme = boothTheme(key);
  const painter = painterOf(key);
  const info = posterInfo(sizeKey, bleed);
  const { size } = info;
  const W = DESIGN_W;
  const H = (W * size.h) / size.w;
  const bleedU = (info.bleedMm * W) / size.w;
  const totalW = W + bleedU * 2;
  const totalH = H + bleedU * 2;
  const pxW = previewWidth ? Math.min(previewWidth, info.px.w) : info.px.w;
  const scale = pxW / totalW;
  const banner = Boolean(size.banner);

  const qrSize = banner ? 880 : QR_SIZE;
  const qrPad = banner ? 76 : QR_PAD;
  const [{ default: QRCode }, assets, samples] = await Promise.all([
    import('qrcode'),
    loadAssets(key),
    banner ? Promise.all([buildFrame(key, content, 1), buildFrame(key, content, 2)]) : null,
    ensureFonts(theme),
  ]);
  const qrSrc = await QRCode.toDataURL(link, {
    width: Math.min(4000, Math.ceil((qrSize - qrPad * 2) * scale)),
    margin: 0,
    errorCorrectionLevel: 'H',
    color: { dark: '#1F1A17', light: '#FFFFFF' },
  });
  const qr = await loadImage(qrSrc);
  if (!qr) throw new Error('QR gagal dibuat.');

  // Resolusi cetak: tinggi px persis dari ukuran mm (bukan hasil pembulatan skala).
  const canvas = makeCanvas(pxW, previewWidth ? Math.round(totalH * scale) : info.px.h);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  // Area bleed: warna tepi desain, supaya tidak ada garis putih bila potongan meleset.
  ctx.fillStyle = theme.bleed || theme.edge;
  ctx.fillRect(0, 0, totalW, totalH);
  ctx.translate(bleedU, bleedU);
  ctx.beginPath();
  ctx.rect(-bleedU, -bleedU, totalW, totalH);
  ctx.clip();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  const cx = W / 2;

  painter.paint(ctx, W, H, theme, assets, 'poster');

  if (!banner) {
    // Kertas A (rasio √2): tata letak tetap.
    drawEyebrow(ctx, theme, 'Photo Booth', cx, 212, 1.5);
    drawNames(ctx, theme, content, cx, 336, theme.names.size * 1.1, W - 260);
    drawDate(ctx, theme, content, cx, 404, 1.05);
    drawQrSlot(ctx, painter, theme, assets, qr, { x: cx - qrSize / 2, y: 468, w: qrSize, h: qrSize }, qrPad);
    drawSteps(ctx, theme, cx, 1190, W - 260, 1);
    drawLink(ctx, theme, link, cx, 1592, W - 600);
  } else {
    // Banner tinggi: blok-blok dibagi rata dari atas ke bawah, ditambah contoh hasil foto.
    const blocks = [
      {
        h: 330,
        draw: (y) => {
          drawEyebrow(ctx, theme, 'Photo Booth', cx, y + 70, 2);
          drawNames(ctx, theme, content, cx, y + 230, theme.names.size * 1.45, W - 200);
          drawDate(ctx, theme, content, cx, y + 310, 1.35);
        },
      },
      {
        h: qrSize + 80,
        draw: (y) => drawQrSlot(ctx, painter, theme, assets, qr, { x: cx - qrSize / 2, y: y + 40, w: qrSize, h: qrSize }, qrPad),
      },
      { h: 420, draw: (y) => drawSteps(ctx, theme, cx, y, W - 180, 1.3) },
      {
        h: 70 + ((W - 260 - 60) / 2) * (PHOTO.h / PHOTO.w) + 60,
        draw: (y) => {
          drawEyebrow(ctx, theme, 'Contoh hasil foto', cx, y + 40, 1.3);
          drawSamples(ctx, samples, cx, y + 70, W - 260);
        },
      },
      { h: 40, draw: (y) => drawLink(ctx, theme, link, cx, y + 30, W - 500, 1.3) },
    ];
    const used = blocks.reduce((sum, block) => sum + block.h, 0);
    const gap = Math.max(40, (H - 120 - used) / (blocks.length + 1));
    let y = 60 + gap;
    blocks.forEach((block) => {
      block.draw(y);
      y += block.h + gap;
    });
  }

  return canvas;
}

/** Canvas -> JPEG (kualitas cetak). */
export const canvasToJpeg = (canvas, quality = 0.95) => toBlob(canvas, 'image/jpeg', quality);
export const canvasToPng = (canvas) => toBlob(canvas, 'image/png');

/** "Foto-Booth-Ovi-Riky" dst., aman untuk semua sistem operasi. */
export function safeFileName(...parts) {
  return (
    parts
      .filter(Boolean)
      .join('-')
      .normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'foto'
  );
}
