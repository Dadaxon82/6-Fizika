/** O‘qib berish matnlari: node tools/oqish.mjs <bob-mavzu> — dist/ dagi uch sahifadan uch tilda matnni olib, sonni so‘zga aylantiradi va src/ovoz/oqish/<bob-mavzu>.json ga yozadi.
 * Avval mavzuning o‘z almashtirishlari (src/content/ovoz/<k>.mjs: oqish.<til>), keyin umumiy qoida ishlaydi. Raqam yoki belgi qolsa, xato beradi: shu bo‘lak almashtirishlarga qo‘lda yoziladi. */
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import { gaplar } from '../src/content/tarjima.mjs';
import { ogzaki } from './son.mjs';
const eski = (s) => s.replace(/ö/g, 'o‘').replace(/Ö/g, 'O‘').replace(/ğ/g, 'g‘').replace(/Ğ/g, 'G‘').replace(/ş/g, 'sh').replace(/Ş/g, 'Sh').replace(/ç/g, 'ch').replace(/Ç/g, 'Ch');

/** Juda qisqa gap alohida yomon o‘qiladi: bir blokdagi gaplar 140 belgigacha birlashtiriladi, «¦» bilan boshlangani alohida qoladi. */
const qadoq = (G) => G.reduce((r, x0) => { const o = r.at(-1), x = x0.replace('¦', ''); if (o && x === x0 && o.length + x.length < 140) r[r.length - 1] = o + ' ' + x; else r.push(x); return r; }, []);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const k = process.argv[2], M = (await import(`../src/content/ovoz/${k}.mjs`)).default, A = { ...M.oqish, uz: { Xulosam: 'Mening xulosam', ...M.oqish?.uz } }, R = {}, xato = [];
  const tekshir = (y, t, joy) => { if (!y) xato.push(`${joy}: bo‘sh`); else if ((t !== 'en' && /(?<![\p{L}‘’])[B-DF-TV-Zb-df-np-tv-zН](?![\p{L}‘’])/u.test(y)) || /[\d%°·×=/±→−+÷]|undefined|(?<=\s):|\p{L}\.\s\p{Ll}/u.test(y) || (t === 'ru' && /[a-z]/i.test(y))) xato.push(`${joy}: ${y}`); };
  const { chromium } = createRequire(process.env.PW_ROOT ? process.env.PW_ROOT + '/x.js' : import.meta.url)('playwright'), b = await chromium.launch();
  await Promise.all(['uz', 'ru', 'en'].flatMap((t) => ['mavzu', 'mashq', 'masala'].map(async (f) => {
    const c = await b.newContext({ offline: true }); await c.addInitScript((x) => localStorage.setItem('f6-til', x), t); const p = await c.newPage(); await p.goto('file://' + path.resolve(`dist/${f}-6-${k}.html`)); await p.waitForFunction(() => window.__oqish);
    // masala shartlari: mavzuning ovoz faylida yozilmagan bo‘lsa, kartaning o‘zidan olinadi
    if (f !== 'mavzu' && !M[f]) { const g = `${k}-${f}`; for (const [id, x] of await p.evaluate(() => [...document.querySelectorAll('.mcard [data-ovoz]')].map((e) => { const c = e.closest('.mcard'), s = (y) => y?.textContent.replace(/\s+/g, ' ').trim() ?? ''; return [e.dataset.ovoz.split('/')[1], [s(c.querySelector('.cond')), ...[...c.querySelectorAll('.sub > p:first-child')].map((y) => s(y).replace(/^[a-d]\) /, ''))].filter(Boolean).join(' ')]; }))) {
      const G = gaplar(t === 'uz' ? eski(x) : x).map(([y]) => [y, ogzaki(y, t, A[t])]); for (const [, m] of G) tekshir(m, t, `${t} ${g}/${id}`); ((R[g] ??= {})[t] ??= {})[id] = G.reduce((r, [y, m]) => { const o = r.at(-1); if (o && o[1].length + m.length < 140) { o[0] += ' ' + y; o[1] += ' ' + m; } else r.push([y, m]); return r; }, []); } }
    for (const [g, X] of Object.entries(await p.evaluate(() => window.__oqish()))) if (X.length) (R[g] ??= {})[t] = X.flatMap((x, i) => { const y = ogzaki(t === 'uz' ? eski(x) : x, t, A[t]); tekshir(y, t, `${t} ${g}#${i}`); return qadoq(gaplar(y).map((q) => q[1])).map((m) => ['', m, i]); });
  }))); await b.close();
  for (const [g, T] of Object.entries(R)) { const n = Object.values(T).map((x) => (Array.isArray(x) ? new Set(x.map((y) => y[2])).size : Object.keys(x).length)); if (n.length !== 3 || new Set(n).size !== 1) xato.push(`${g}: bloklar soni tillarda har xil (${n})`); }
  if (xato.length) { console.error('Qo‘lda yozish kerak:\n' + xato.join('\n')); process.exitCode = 1; }
  fs.mkdirSync('src/ovoz/oqish', { recursive: true }); fs.writeFileSync(`src/ovoz/oqish/${k}.json`, JSON.stringify(Object.fromEntries(Object.keys(R).sort().map((g) => [g, Object.fromEntries(['uz', 'ru', 'en'].map((t) => [t, R[g][t]]))]))));
  for (const t of ['uz', 'ru', 'en']) console.log(t, Object.values(R).reduce((s, T) => s + (Array.isArray(T[t]) ? T[t] : Object.values(T[t] ?? {}).flat()).reduce((q, x) => q + x[1].length, 0), 0), 'belgi');
}
