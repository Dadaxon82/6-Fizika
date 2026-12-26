/** Formula va sonli ifoda tahlilchisi. Matn daraxtga aylantiriladi va daraxt bo‘yicha hisoblanadi; matn hech qachon kod sifatida ishga tushirilmaydi. */
import { birlikAsl } from './birlik.ts';
export type Ifoda = { t: 'son'; v: number; b?: string; y: string } | { t: 'nom'; n: string } | { t: 'amal'; o: '+' | '-' | '*' | '/' | '^'; a: Ifoda; b: Ifoda; k?: boolean } | { t: 'minus'; a: Ifoda } | { t: 'ildiz'; a: Ifoda };
export class IfodaXato extends Error {}
const OST = '₀₁₂₃₄₅₆₇₈₉';
/** Kirill va lotin harflari bir xil ko‘rinadi: m, P, g kabi belgilar bitta yozuvga keltiriladi. */
const OXSHASH: Record<string, string> = { Р: 'P', р: 'p', М: 'M', м: 'm', а: 'a', А: 'A', с: 'c', С: 'C', Т: 'T', т: 't', х: 'x', Х: 'X', Н: 'N', г: 'g', к: 'k', о: 'o' };
export const tozala = (s: string): string => birlikAsl(s).replace(/(?<!\p{L})a\.b\./gu, 'ab').replace(/[₀-₉]/g, (c) => String(OST.indexOf(c))).replace(/[а-яА-Я]/g, (c) => OXSHASH[c] ?? c).replace(/[−–—]/g, '-').replace(/[·⋅•×∙]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/≈/g, '=').replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1');

type Tk = { k: 'son' | 'nom' | 'op'; s: string; b?: string };
const UZUN = 240;
function bolaklar(kir: string, nomlar: readonly string[], birliklar: readonly string[]): Tk[] {
  const s = tozala(kir), r: Tk[] = [], N = [...nomlar].sort((a, b) => b.length - a.length), B = birliklar.map((x) => [tozala(x), x]).sort((a, b) => b[0].length - a[0].length);
  if (s.length > UZUN) throw new IfodaXato('uzun');
  const birlik = (i: number): [string, number] | null => { let j = i; while (s[j] === ' ') j++; for (const [u, x] of B) if (s.startsWith(u, j) && !/[\p{L}\d]/u.test(s[j + u.length] ?? '')) return [x, j + u.length]; return null; };
  for (let i = 0; i < s.length;) {
    const c = s[i]; if (/\s/.test(c)) { i++; continue; }
    const m = /^\d+(?:[.,]\d+)?/.exec(s.slice(i));
    if (m) { i += m[0].length; const u = birlik(i); if (u) i = u[1]; r.push({ k: 'son', s: m[0], b: u?.[0] }); continue; }
    if (c === '*' || c === '/' || c === '+' || c === '-' || c === '^' || c === '(' || c === ')' || c === '√') { r.push({ k: 'op', s: c }); i++; if (c === ')') { const u = birlik(i); if (u) i = u[1]; } continue; }
    if (c === ':') { r.push({ k: 'op', s: ':' }); i++; continue; }
    const n = N.find((x) => s.startsWith(x, i));
    if (n) { r.push({ k: 'nom', s: n }); i += n.length; continue; }
    if (/[xX]/.test(c)) { r.push({ k: 'op', s: '*' }); i++; continue; } // 5 x 9,8
    throw new IfodaXato(c);
  }
  return r;
}
/** Bitta ifoda: + − · : √ ^ va qavs. `nomlar` — ruxsat etilgan kattalik belgilari, `birliklar` — sondan keyin kelishi mumkin bo‘lgan birliklar. */
export function tahlil(s: string, nomlar: readonly string[] = [], birliklar: readonly string[] = []): Ifoda {
  const t = bolaklar(s, nomlar, birliklar); let i = 0;
  const bor = (...x: string[]) => t[i]?.k === 'op' && x.includes(t[i].s);
  const qoshuv = (): Ifoda => { let a = kopayt(); while (bor('+', '-')) { const o = t[i++].s as '+' | '-'; a = { t: 'amal', o, a, b: kopayt() }; } return a; };
  const kopayt = (): Ifoda => { let a = daraja(); for (;;) { if (bor('*', '/', ':')) { const o = t[i++].s; a = { t: 'amal', o: o === '*' ? '*' : '/', a, b: daraja(), k: o === '/' }; } else if (t[i] && (t[i].k === 'nom' || bor('(', '√') || (t[i].k === 'son' && a.t !== 'son'))) a = { t: 'amal', o: '*', a, b: daraja() }; else return a; } };
  const daraja = (): Ifoda => { if (bor('-')) { i++; return { t: 'minus', a: daraja() }; } if (bor('+')) { i++; return daraja(); } const a = asos(); if (bor('^')) { i++; return { t: 'amal', o: '^', a, b: daraja() }; } return a; };
  const asos = (): Ifoda => { const x = t[i++]; if (!x) throw new IfodaXato(''); if (x.k === 'son') return { t: 'son', v: Number(x.s.replace(',', '.')), b: x.b, y: x.s }; if (x.k === 'nom') return { t: 'nom', n: x.s }; if (x.s === '√') return { t: 'ildiz', a: asos() }; if (x.s === '(') { const a = qoshuv(); if (!bor(')')) throw new IfodaXato(')'); i++; return a; } throw new IfodaXato(x.s); };
  const e = qoshuv(); if (i < t.length) throw new IfodaXato(t[i].s); return e;
}
export function hisobla(e: Ifoda, q: Readonly<Record<string, number>> = {}): number {
  switch (e.t) {
    case 'son': return e.v; case 'minus': return -hisobla(e.a, q); case 'ildiz': return Math.sqrt(hisobla(e.a, q));
    case 'nom': if (!Object.hasOwn(q, e.n)) throw new IfodaXato(e.n); return q[e.n];
    case 'amal': { const a = hisobla(e.a, q), b = hisobla(e.b, q); return e.o === '+' ? a + b : e.o === '-' ? a - b : e.o === '*' ? a * b : e.o === '/' ? a / b : a ** b; }
  }
}
export const yur = (e: Ifoda, f: (x: Ifoda) => void): void => { f(e); if (e.t === 'amal') { yur(e.a, f); yur(e.b, f); } else if (e.t === 'minus' || e.t === 'ildiz') yur(e.a, f); };
export const nomlari = (e: Ifoda): Set<string> => { const r = new Set<string>(); yur(e, (x) => { if (x.t === 'nom') r.add(x.n); }); return r; };
export const sonlari = (e: Ifoda): { v: number; b?: string }[] => { const r: { v: number; b?: string }[] = []; yur(e, (x) => { if (x.t === 'son') r.push(x); }); return r; };
/** «A = B» (yoki «A = B = C») ni bo‘laklarga ajratadi. */
export const tenglik = (s: string): string[] => tozala(s).split('=').map((x) => x.trim());

const qoch = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nom = (n: string) => { const m = /^(\D+)(\d+)$/.exec(n); return m ? `<msub><mi>${qoch(m[1])}</mi><mn>${m[2]}</mn></msub>` : `<mi>${qoch(n)}</mi>`; };
/** Ifodaning kitobdagidek ko‘rinishi (MathML). «/» kasr chizig‘i, «:» bo‘lish belgisi bo‘lib chiqadi. */
export function mathml(e: Ifoda, ota = 0): string {
  switch (e.t) {
    case 'son': return `<mn>${qoch(e.y.replace('.', ','))}</mn>${e.b ? `<mspace width=".2em"/><mtext>${qoch(e.b)}</mtext>` : ''}`; case 'nom': return nom(e.n);
    case 'minus': return `<mrow><mo>−</mo>${mathml(e.a, 3)}</mrow>`; case 'ildiz': return `<msqrt>${mathml(e.a)}</msqrt>`;
    case 'amal': {
      if (e.o === '/' && e.k) return `<mfrac>${mathml(e.a)}${mathml(e.b)}</mfrac>`; if (e.o === '^') return `<msup>${mathml(e.a, 4)}${mathml(e.b)}</msup>`;
      const p = e.o === '+' || e.o === '-' ? 1 : 2, r = `${mathml(e.a, p)}<mo>${{ '+': '+', '-': '−', '*': '·', '/': ':' }[e.o]}</mo>${mathml(e.b, p + 0.5)}`; return p < ota ? `<mrow><mo>(</mo>${r}<mo>)</mo></mrow>` : `<mrow>${r}</mrow>`;
    }
  }
}
