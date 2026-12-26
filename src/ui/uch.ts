/** Uch tilli sahifalar (data-uch): matn lug‘ati, dasturdagi yozuvlar va raqam/birlik yozilishi. Boshqa sahifalar o‘zbekcha qoladi. */
import { store } from './page.ts';
import { RUB } from '../yechim/birlik.ts';
export type Til = 0 | 1 | 2;
export type Uch = readonly [string, string, string];
export const TILLAR = ['uz', 'ru', 'en'] as const;
let joriy: Til | null = null;
export const til = (): Til => (joriy ??= Math.max(0, TILLAR.indexOf((store.get('til') ?? 'uz') as 'uz')) as Til);
const EN1: Record<string, string> = { 'l/soat': 'l/h', 'm³/soat': 'm³/h', 'km/soat': 'km/h', soat: 'h', kun: 'days', sutka: 'days', yil: 'years', ta: 'pcs', 'ta/l': 'pcs/l', 'mm/yil': 'mm/year', 'kW·soat': 'kWh', 'mA·soat': 'mAh', kkal: 'kcal', kal: 'cal', mkm: 'µm', mkg: 'µg', 'mkg/kg': 'µg/kg', lk: 'lx', mln: 'million', mlrd: 'billion', marta: 'times', 'so‘m': 'soum', lumen: 'lm', Om: 'Ω', 'a.b.': 'AU' };
const birlikR = (B: Record<string, string>): RegExp => new RegExp(`(\\d(?:\\s|&nbsp;)?|\\((?=J|\\p{L}{2}))(${Object.keys(B).sort((a, b) => b.length - a.length).map((b) => b.replace(/\./g, '\\.')).join('|')})(?![\\p{L}\\d/·₀-₉²³‘])`, 'gu'), R1 = birlikR(RUB), R2 = birlikR(EN1);
const sonBirlik = (s: string, B: Record<string, string>): string => s.replace(B === RUB ? R1 : R2, (_, d: string, u: string) => d + B[u]);
const BIR = new RegExp(`((?:^|[^\\p{L}])(?:[Вв]|[Сс]колько)(?:\\s|&nbsp;))(${Object.keys(RUB).filter((b) => /^\p{L}{2,}$|[²³]$/u.test(b)).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}\\d/²³])`, 'gu'); // «в cm³», «сколько ml»
const YAKKA = /(?<![\p{L}\d/.\-_="&])(?:km\/soat|k?m\/s|W\/m²|kg\/m³|g\/cm³|[kMT]Wh|[kMG]W|[kM]J|kkal|mkg\/kg|mkg|mg|km|cm|mm|ml|km²|[cdkm]?m[²³])(?![\p{L}\d/²³‘="-])/gu; // sonsiz yakka birlik: «млрд kWh»
/** 9.3 (magnit) sahifalarida N — shimoliy qutb, nyuton emas. */
const qutb = (): boolean => typeof document !== 'undefined' && !!document.querySelector?.('[data-uch="9-3"]');
/** Rus matnida кг, г, Н, м, с; inglizchada o‘nli nuqta. Kattalik belgilari (m, g, P) o‘zgarmaydi. */
export function bezak(s: string, t: Til): string {
  if (t === 1) return sonBirlik(s, RUB).replace(YAKKA, (u) => RUB[u]).replace(BIR, (_, a: string, u: string) => a + RUB[u]).replace(/(?<![\p{L}\d])N\/kg(?!\p{L})/gu, 'Н/кг').replace(/(?<![\p{L}/])kg(?!\p{L})/gu, 'кг').replace(/(?<![\p{L}/])N(?![\p{L}₀-₉]|\s?[=≈])/gu, qutb() ? 'N' : 'Н').replace(/(\d\s?|\()g(?![\p{L}₀-₉])/gu, '$1г').replace(/Н(\s?·\s?)(c?)m(?!\p{L})/gu, (_, o, c) => `Н${o}${c && 'с'}м`);
  return t === 2 ? sonBirlik(s.replace(/(\d),(?=\d)/g, '$1.'), EN1).replace(/(?<![\p{L}\d/])mkg(?=\/kg|(?![\p{L}/]))/gu, 'µg') : s;
}
export const uchTil = (el: Element): Til => (el.closest('[data-uch]') ? til() : 0);
/** Kanvasdagi yozuv: faqat uch tilli sahifada tarjima qilinadi. */
export const kanvasSoz = (s: string, c: Element): string => (uchTil(c) ? soz(s) : s);
export type Tarjimon = (u: string | Uch, r?: string, e?: string) => string;
export const T = (el: Element): Tarjimon => { const L = uchTil(el); return (u, r = '', e = '') => { const x = typeof u === 'string' ? [u, r, e][L] || u : u[L]; const y = bezak(x, L); if (L) chiqdi.add(y.trim()); return y; }; };

/** Bezakni faqat teglar orasidagi matnga qo‘llaydi (havola va atributlarga tegmaydi). */
const bezakHtml = (h: string, L: Til): string => h.replace(/<[^>]*>|[^<]+/g, (x) => (x[0] === '<' ? x : bezak(x, L)));
const ATR = ['aria-label', 'placeholder', 'title', 'alt', 'data-why', 'data-txe', 'data-nom', 'data-h0', 'data-h1'];
const harfli = (s: string) => /\p{L}{3}|(?<!\p{L})(?:da|ga|va|ha|oy|bu)(?!\p{L})/iu.test(s.replace(/(\d\s?)(?:min|kWh)(?!\p{L})/gu, '$1'));
const RAQAM = /\d+(?:[.,]\d+)?/g;
let lugat: Record<string, [string, string]> = {}; const yoq = new Set<string>(), chiqdi = new Set<string>(); // chiqdi: tarjima natijalari, ular qayta tarjima qilinmaydi
const qolip = (s: string): string | null => { const ich = s.match(/^«([^»]*)»(.*)$/), m = ich && lugat['«*»' + ich[2]]; if (m) return m[til() - 1].replace('*', () => ich[1]); const n = s.match(RAQAM) ?? [], d = lugat[s] ?? lugat[s.replace(RAQAM, '#')]; if (!d) return null; let i = 0; return d[til() - 1].replace(/\$(\d)/g, (_, k: string) => n[Number(k) - 1] ?? '').replace(/#/g, () => n[i++] ?? ''); };
/** Teglar bilan yozilgan blok: «<b>a)</b> » bandi matni alohida qidiriladi. */
const blok = (k: string): string | null => { const m = k.match(/^(<b>[a-d]\)<\/b> )(.+)$/s), y = lugat[k]?.[til() - 1] ?? qolip(m ? m[2] : k); return y && (m && !lugat[k] ? m[1] + y : y); };
/** Dastur chiqaradigan yozuv. Kalitda sonlar «#» bilan almashadi; topilmasa gap va «;» bo‘yicha bo‘laklab tarjima qilinadi. */
export function soz(s: string): string {
  const L = til(); if (!L) return s; const k = s.trim(); if (!k || chiqdi.has(k)) return s; let r = qolip(k);
  if (r === null) { // gaplar: chapdan boshlab eng uzun tanish bo‘lak olinadi
    const p = k.split(/((?<=[.!?…»])\s+|;\s+)/), top = (x: string): string | null => (!harfli(x) || chiqdi.has(x) || chiqdi.has(x.replace(/\.$/, '')) ? x : qolip(x) ?? (x.endsWith('.') ? ((y) => (y === null ? null : y + '.'))(qolip(x.slice(0, -1))) : null));
    let q: string | null = ''; for (let i = 0; q !== null && i < p.length;) { let n = p.length, y: string | null = null; for (; n > i; n -= 2) { y = top(p.slice(i, n).join('')); if (y !== null) break; } q = y === null ? null : q + y + (p[n] ?? ''); i = n + 1; }
    if (p.length > 1) r = q;
  }
  if (r === null) { if (harfli(k)) yoq.add(k); const y = bezak(k, L); chiqdi.add(y); return s.replace(k, () => y); }
  const y = bezak(r, L); chiqdi.add(y); return s.replace(k, () => y);
}
/** Yozuvi allaqachon tanlangan tilda chiqadigan qismlar. */
const TAYYOR = '[data-tayyor],span[lang=en],script,style,textarea';
/** Matn va atributlarni tarjima qiladi. Statik blokda kalit — blokning HTML i, dastur chiqargan matnda — matnning o‘zi. */
export function tarjima(): void {
  const L = til(); if (!L) return;
  const atr = (el: Element, f: (v: string) => string) => { for (const a of ATR) { const v = el.getAttribute(a); if (v) { const w = f(v); if (w !== v) el.setAttribute(a, w); } } };
  document.querySelectorAll<HTMLElement>('[data-uch]').forEach((q) => {
    const j = q.querySelector<HTMLScriptElement>('script[data-lugat]'); if (j) lugat = { ...lugat, ...(JSON.parse(j.textContent!) as typeof lugat) };
    q.lang = TILLAR[L]; q.classList.add('notranslate');
    const statik = (el: Element): void => {
      if (el.matches('textarea')) atr(el, soz); if (el.matches(TAYYOR)) return; atr(el, soz);
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim())) { const k = el.innerHTML.trim().replace(/\s+/g, ' '), d = blok(k); if (d) { el.innerHTML = bezakHtml(d, L); chiqdi.add(el.textContent!.trim()); el.querySelectorAll('*').forEach((x) => atr(x, soz)); return; } if (!k.includes('<')) { el.textContent = soz(el.textContent!); return; } if (harfli(el.textContent!)) { yoq.add(k); el.querySelectorAll('*').forEach((x) => atr(x, soz)); return; } el.childNodes.forEach((n) => { if (n.nodeType === 3) n.nodeValue = bezak(n.nodeValue!, L); }); }
      [...el.children].forEach(statik);
    };
    statik(q);
    const jonli = (n: Node): void => {
      if (n.nodeType === 3) { const p = n.parentElement; if (!p || p.closest(TAYYOR)) return; const v = soz(n.nodeValue!); if (v !== n.nodeValue) n.nodeValue = v; return; }
      if (!(n instanceof Element)) return; n.querySelectorAll('textarea').forEach((x) => { if (!x.closest('[data-tayyor]')) atr(x, soz); }); if (n.closest(TAYYOR)) return; atr(n, soz); n.childNodes.forEach(jonli);
    };
    const sozlama: MutationObserverInit = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title'] };
    const mo = new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'attributes') { if (!(m.target as Element).closest(TAYYOR)) atr(m.target as Element, soz); } else if (m.type === 'characterData') jonli(m.target); else m.addedNodes.forEach(jonli); } mo.takeRecords(); });
    mo.observe(q, sozlama);
  });
  Object.assign(window, { __yoqTarjima: yoq });
}
