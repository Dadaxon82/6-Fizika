/** Yig‘ish paytidagi tarjima va ovoz ro‘yxati. Tarjimon faqat gaplarni yozadi (src/content/til/<bob>-<mavzu>.mjs va til/umumiy.mjs); «Berilgan: … Topish kerak: …» kabi qoliplar shu yerda uch tilda yig‘iladi. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { ogzaki } from '../../tools/son.mjs';
const D = path.dirname(fileURLToPath(import.meta.url)), TILLAR = ['uz', 'ru', 'en'];
/** Papkadagi fayllar: kaliti «bob-mavzu» (yoki «umumiy»). */
export const papka = async (nom) => { const r = {}, d = path.join(D, nom); for (const x of fs.existsSync(d) ? fs.readdirSync(d) : []) if (x.endsWith('.mjs')) r[x.slice(0, -4)] = await import(pathToFileURL(path.join(d, x))); return r; };
/** Mavzu raqami qisqa ko‘rinishda: 6.7.1 → 7.1 (kitob 6-sinfniki, «6.» takrorlanmaydi). */
export const qisqa = (s) => s.replace(/\b6\.(\d{1,2}\.\d)\b(?!\.\d{4})/g, '$1');
const bir = (s) => qisqa(s).trim().replace(/\s+/g, ' ');
const YIGMA = new Map();
/** Qolipli matn: html — o‘zbekchasi, f(t) → [ruscha, inglizcha]; t(x) — bo‘lakning shu tildagi matni. */
export const Y = (html, f) => { YIGMA.set(bir(html), f); return html; };
const harfli = (s) => /\p{L}{3}|(?<!\p{L})(?:da|ga|va|ha|oy|bu)(?!\p{L})/iu.test(s.replace(/<[^>]*>|https?:\S+|(?<=\d\s?)(?:min|kWh)(?!\p{L})/gu, ' ')), RAQAM = /\d+(?:[.,]\d+)?/g;
/** Sahifa (html) uchun lug‘at: umumiy + mavzu + shu sahifada uchragan qoliplar. Tarjimasi yo‘q bo‘laklar `yoq` ga tushadi. */
export function lugat(html, umumiy, mavzu, yoq) {
  const L = { ...umumiy, ...mavzu }, top = (x) => { if (L[x]) return L[x]; const n = x.match(RAQAM) ?? [], d = L[x.replace(RAQAM, '#')]; if (!d) return null; return d.map((s) => { let i = 0; return s.replace(/\$(\d)/g, (_, k) => n[k - 1] ?? '').replace(/#/g, () => n[i++] ?? ''); }); };
  const t = (l) => (x0) => { const x = bir(String(x0)), m = x.match(/^(<b>[a-d]\)<\/b> )(.+)$/s); if (m) return m[1] + t(l)(m[2]); const d = top(x) ?? top(x + '?')?.map((s) => s.replace(/\?$/, '')) ?? top(x + '.')?.map((s) => s.replace(/\.$/, '')); if (d) return d[l]; if (harfli(x)) yoq.add(x); return x; };
  const r = {}; for (const [k, f] of YIGMA) if (!mavzu[k] && html.includes(k)) r[k] = [0, 1].map((l) => f(t(l))[l]);
  return { ...umumiy, ...mavzu, ...r };
}
/** «[4 kg|to‘rt kilogramm]» yozuvli matnni gaplarga ajratadi: [subtitr, aytilishi, bo‘lak?]. «‖» — animatsiya bosqichi chegarasi (Qadam.vaqt shunga bog‘lanadi). */
export const gaplar = (s) => s.includes('‖') ? s.split('‖').flatMap((x, j) => gaplar(x.trim()).map((g) => [...g.slice(0, 2), j])) : s.split(/(?<=[.!?…]["»”]?)\s+(?![^[]*\])/).map((x) => [x.replace(/\[([^|\]]*)\|([^\]]*)\]/g, '$1'), x.replace(/\[([^|\]]*)\|([^\]]*)\]/g, '$2')]);
/** Mavzuning hamma ovoz matnlari: { guruh: { til: { id: [[subtitr, aytilishi, blok?]…] } } }. */
export function ovozMatni(k, OVOZ) {
  const r = {}, qosh = (g, id, i, G) => { ((r[g] ??= {})[TILLAR[i]] ??= {})[id] = G; }, M = OVOZ[k]?.default ?? {};
  if (k === 'umumiy') for (const [id, U] of Object.entries(M)) U.forEach((s, i) => qosh('umumiy', id, i, gaplar(s))); else for (const g of ['lab', 'mashq', 'masala']) for (const [id, U] of Object.entries(M[g] ?? {})) U.forEach((s, i) => qosh(`${k}-${g}`, id, i, gaplar(s).map(([y, m, ...q]) => [y, /[\d=·°%]/.test(m) ? ogzaki(m, TILLAR[i], M.oqish?.[TILLAR[i]]) : m, ...q])));
  const o = path.join(D, '../ovoz/oqish', k + '.json'); if (fs.existsSync(o)) for (const [g, T] of Object.entries(JSON.parse(fs.readFileSync(o, 'utf8')))) TILLAR.forEach((t, i) => { if (Array.isArray(T[t])) qosh(g, 'o', i, T[t]); else for (const [id, G] of Object.entries(T[t] ?? {})) qosh(g, id, i, G); }); return r;
}
const butun = (G) => G.map((x) => x[1]).join(' ');
/** Sahifaga yoziladigan ro‘yxat. Yozuv faqat matni hozirgi matn bilan aynan bir xil bo‘lsa ulanadi, aks holda f bo‘sh qoladi va `yoq` ga tushadi. */
export function ovoz(k, OVOZ, yoq) {
  const f = path.join(D, '../ovoz/manifest', k + '.json'), A = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, r = {};
  for (const [g, T] of Object.entries(ovozMatni(k, OVOZ))) for (const [t, C] of Object.entries(T)) { const a = A[g]?.[t], mos = a && fs.existsSync(path.join(D, '../../dist', a.f)) && Object.entries(C).every(([id, G]) => a.c[id] && butun(a.c[id]) === butun(G)); if (!mos) yoq.push(`${g}-${t}`);
    (r[g] ??= {})[t] = { f: mos ? a.f : '', c: Object.fromEntries(Object.entries(C).map(([id, G]) => [id, mos ? a.c[id] : G.map((x) => [x[0], x[1], 0, 0, ...x.slice(2)])])) }; }
  return r;
}
