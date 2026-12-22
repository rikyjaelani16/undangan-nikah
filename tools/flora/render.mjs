// Membuat ulang gambar bunga 3D di public/images/flora/ dari model di scene.js.
// Warna bunga ada di TONES dalam scene.js. Alat ini tidak ikut ke situs.
//
//   npm i --no-save three esbuild puppeteer-core
//   node tools/flora/render.mjs                 (semua gambar)
//   node tools/flora/render.mjs corner rose     (sebagian)
//
// Butuh Google Chrome; atur CHROME_PATH bila lokasinya berbeda.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const OUT = here('../../public/images/flora');

const bundle = buildSync({ entryPoints: [here('./scene.js')], bundle: true, format: 'iife', write: false, logLevel: 'warning' });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  // Di Windows memakai GPU lewat Direct3D; tanpa GPU tetap jalan, hanya lebih lambat.
  args: [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  protocolTimeout: 600000,
});
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.setContent('<body></body>');
await page.addScriptTag({ content: bundle.outputFiles[0].text });

fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
for (const name of await page.evaluate(() => window.shots)) {
  if (only.length && !only.includes(name)) continue;
  const url = await page.evaluate((n) => window.render(n), name);
  const data = Buffer.from(url.split(',')[1], 'base64');
  fs.writeFileSync(`${OUT}/${name}.webp`, data);
  console.log(name, `${Math.round(data.length / 1024)} KB`);
}
await browser.close();
