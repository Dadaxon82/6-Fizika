/** O‘qib berish matnlari: node tools/oqish.mjs <bob-mavzu> — dist/ dagi uch sahifadan uch tilda matnni olib, sonni so‘zga aylantiradi va src/ovoz/oqish/<bob-mavzu>.json ga yozadi.
 * Avval mavzuning o‘z almashtirishlari (src/content/ovoz/<k>.mjs: oqish.<til>), keyin umumiy qoida ishlaydi. Raqam yoki belgi qolsa, xato beradi: shu bo‘lak almashtirishlarga qo‘lda yoziladi. */
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import { gaplar } from '../src/content/tarjima.mjs';
const UZ = [' bir ikki uch to‘rt besh olti yetti sakkiz to‘qqiz'.split(' '), ' o‘n yigirma o‘ttiz qirq ellik oltmish yetmish sakson to‘qson'.split(' ')];
const RU = ['ноль один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'.split(' '), '  двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто'.split(' '), ' сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот'.split(' ')];
const EN = ['zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')];
const ulan = (...x) => x.filter(Boolean).join(' '), boshqa = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? b : c);
export const SON = {
  uz: (n) => !n ? 'nol' : ulan(n >= 1e6 && SON.uz(Math.floor(n / 1e6)) + ' million', n % 1e6 >= 1e3 && SON.uz(Math.floor(n % 1e6 / 1e3)) + ' ming', n % 1e3 >= 100 && UZ[0][Math.floor(n % 1e3 / 100)] + ' yuz', UZ[1][Math.floor(n % 100 / 10)], UZ[0][n % 10]),
  ru: (n) => { if (n < 20) return RU[0][n]; const m = Math.floor(n % 1e6 / 1e3), y = n % 100; return ulan(n >= 1e6 && `${SON.ru(Math.floor(n / 1e6))} ${boshqa(Math.floor(n / 1e6), 'миллион', 'миллиона', 'миллионов')}`, m && `${SON.ru(m).replace(/один$/, 'одна').replace(/два$/, 'две')} ${boshqa(m, 'тысяча', 'тысячи', 'тысяч')}`, RU[2][Math.floor(n % 1e3 / 100)], y >= 20 ? ulan(RU[1][Math.floor(y / 10)], y % 10 && RU[0][y % 10]) : y && RU[0][y]); },
  en: (n) => n < 20 ? EN[0][n] : n < 100 ? ulan(EN[1][Math.floor(n / 10)], n % 10 && EN[0][n % 10]) : n < 1e3 ? ulan(EN[0][Math.floor(n / 100)], 'hundred', n % 100 && 'and ' + SON.en(n % 100)) : n < 1e6 ? ulan(SON.en(Math.floor(n / 1e3)), 'thousand', n % 1e3 && (n % 1e3 < 100 ? 'and ' : '') + SON.en(n % 1e3)) : ulan(SON.en(Math.floor(n / 1e6)), 'million', n % 1e6 && SON.en(n % 1e6)),
};
const kasr = { uz: (a, b) => `${SON.uz(+a)} butun ${{ 1: 'o‘ndan', 2: 'yuzdan', 3: 'mingdan' }[b.length]} ${SON.uz(+b)}`, en: (a, b) => `${SON.en(+a)} point ${[...b].map((x) => EN[0][x]).join(' ')}` };
const BIRLIK = { uz: { km: 'kilometr', mm: 'millimetr', cm: 'santimetr', kg: 'kilogramm', m: 'metr', s: 'sekund', g: 'gramm', '°C': 'gradus', '%': 'foiz' }, en: { km: 'kilometres', mm: 'millimetres', cm: 'centimetres', kg: 'kilograms', m: 'metres', s: 'seconds', g: 'grams', '°C': 'degrees Celsius', '%': 'percent' } };
const tartib = (s) => s + (/[aeiou‘]$/.test(s) && !/o‘$/.test(s) ? 'nchi' : 'inchi');
/** Umumiy qoida. Ruschada son kelishikka bog‘liq, shuning uchun birlikli va kasr sonlar mavzu almashtirishlarida yoziladi. */
export function ogzaki(s, til, almash = {}) {
  for (const k of Object.keys(almash).sort((a, b) => b.length - a.length)) s = s.split(k).join(almash[k]);
  if (til === 'en') s = s.replace(/\bFig\. (\d)/g, 'Figure $1'); if (til === 'ru') s = s.replace(/\bРис\. (\d)|(?<!\p{L})Рис\. (\d)/gu, (_, a, b) => `Рисунок ${a ?? b}`);
  s = s.replace(/(^|[.!?] )(?=\d)/g, '$1¤'); if (til === 'uz') s = s.replace(/(\d) (?=(dan|ga|da|ta\p{L}*)(?!\p{L}))/gu, '$1').replace(/(\d+)-(?=\p{L})/gu, (_, n) => tartib(SON.uz(+n)) + ' ');
  const B = BIRLIK[til]; if (B) s = s.replace(/(\d) ?(km|mm|cm|kg|°C|%|m|s|g)(?![\p{L}/‘])/gu, (_, d, b) => `${d} ${B[b]}`).replace(/(\d+)[.,](\d+)/g, (_, a, b) => kasr[til](a, b));
  return s.replace(/\d+/g, (n, i, x) => (til === 'ru' && /[.,°%]|^ ?(км|мм|см|кг|м|с|г|ч)(?!\p{L})/u.test(x.slice(i + n.length, i + n.length + 4).replace(/^[.,](?!\d)/, '')) ? n : SON[til](+n))).replace(/¤(.)/gu, (_, x) => x.toUpperCase()).replace(/\s+/g, ' ').trim();
}
const eski = (s) => s.replace(/ö/g, 'o‘').replace(/Ö/g, 'O‘').replace(/ğ/g, 'g‘').replace(/Ğ/g, 'G‘').replace(/ş/g, 'sh').replace(/Ş/g, 'Sh').replace(/ç/g, 'ch').replace(/Ç/g, 'Ch');

/** Juda qisqa gap alohida yomon o‘qiladi: bir blokdagi gaplar 140 belgigacha birlashtiriladi, «¦» bilan boshlangani alohida qoladi. */
const qadoq = (G) => G.reduce((r, x0) => { const o = r.at(-1), x = x0.replace('¦', ''); if (o && x === x0 && o.length + x.length < 140) r[r.length - 1] = o + ' ' + x; else r.push(x); return r; }, []);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const k = process.argv[2], A = (await import(`../src/content/ovoz/${k}.mjs`)).default.oqish ?? {}, R = {}, xato = [];
  const { chromium } = createRequire(process.env.PW_ROOT ? process.env.PW_ROOT + '/x.js' : import.meta.url)('playwright'), b = await chromium.launch();
  await Promise.all(['uz', 'ru', 'en'].flatMap((t) => ['mavzu', 'mashq', 'masala'].map(async (f) => {
    const c = await b.newContext({ offline: true }); await c.addInitScript((x) => localStorage.setItem('f6-til', x), t); const p = await c.newPage(); await p.goto('file://' + path.resolve(`dist/${f}-6-${k}.html`)); await p.waitForFunction(() => window.__oqish);
    for (const [g, X] of Object.entries(await p.evaluate(() => window.__oqish()))) if (X.length) (R[g] ??= {})[t] = X.flatMap((x, i) => { const y = ogzaki(t === 'uz' ? eski(x) : x, t, A[t]); if (/[\d%°·×=/±→−+÷]|(?<=\s):|\p{L}\.\s\p{Ll}/u.test(y) || (t === 'ru' && /[a-z]/i.test(y))) xato.push(`${t} ${g}#${i}: ${y}`); return qadoq(gaplar(y).map((q) => q[1])).map((m) => ['', m, i]); });
  }))); await b.close();
  for (const [g, T] of Object.entries(R)) { const n = Object.values(T).map((x) => new Set(x.map((y) => y[2])).size); if (n.length !== 3 || new Set(n).size !== 1) xato.push(`${g}: bloklar soni tillarda har xil (${n})`); }
  if (xato.length) { console.error('Qo‘lda yozish kerak:\n' + xato.join('\n')); process.exitCode = 1; }
  fs.mkdirSync('src/ovoz/oqish', { recursive: true }); fs.writeFileSync(`src/ovoz/oqish/${k}.json`, JSON.stringify(Object.fromEntries(Object.keys(R).sort().map((g) => [g, Object.fromEntries(['uz', 'ru', 'en'].map((t) => [t, R[g][t]]))]))));
  for (const t of ['uz', 'ru', 'en']) console.log(t, Object.values(R).reduce((s, T) => s + (T[t] ?? []).reduce((q, x) => q + x[1].length, 0), 0), 'belgi');
}
