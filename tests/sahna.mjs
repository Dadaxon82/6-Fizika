/** Masala sahnalarining suratlari: MAVZU=1-1 node tests/sahna.mjs <papka> [q ro‘yxati] [kod qismi]. «public» berilsa, sahna-<kod>.jpg boshlang‘ich suratlari yangilanadi. */
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(process.env.PW_ROOT ? process.env.PW_ROOT + '/x.js' : import.meta.url); const { chromium } = require('playwright');
const [out, qs = '1', qism = ''] = process.argv.slice(2), Q = qs.split(',').map(Number); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let soni = 0; const er = [];
await Promise.all(['mashq', 'masala'].map(async (tur) => {
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } }); p.on('pageerror', (e) => er.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/sahna-/.test(m.location().url) && er.push(m.text()));
  if (/public/.test(out)) await p.addInitScript(() => { window.__yozuvsiz = true; }); // boshlang‘ich surat uch tilga umumiy: yozuvli taxtachalarsiz
  await p.goto('file://' + path.resolve(`dist/${tur}-6-${process.env.MAVZU ?? '7-1'}.html`)); await p.waitForFunction(() => window.__sahna); await p.waitForTimeout(300);
  for (const kod of (await p.evaluate(() => Object.keys(window.__sahna))).filter((k) => new RegExp(qism).test(k))) {
    await p.evaluate(([k]) => window.__sahna[k].surat(0), [kod]); await p.waitForTimeout(250); // teksturalar yuklansin
    for (const q of Q) { const d = await p.evaluate(([k, x]) => window.__sahna[k].surat(x), [kod, q]); fs.writeFileSync(path.join(out, `sahna-${kod}${Q.length > 1 ? '-' + q : ''}.jpg`), Buffer.from(d.split(',')[1], 'base64')); soni++; }
  }
}));
await b.close(); console.log(soni, 'surat', er.length ? 'XATO: ' + er.slice(0, 5).join(' | ') : 'xatosiz'); process.exit(er.length ? 1 : 0);
