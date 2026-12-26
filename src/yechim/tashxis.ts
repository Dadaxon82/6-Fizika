/** Bosqichma-bosqich tashxis: o‘quvchi yozgan yechimdagi birinchi muhim xatoni topadi. Sof funksiya, DOM ga bog‘liq emas.
    Formula tayyor namuna bilan matn bo‘yicha emas, ma’no bo‘yicha solishtiriladi: kattaliklarning bir necha mos to‘plamida tenglik bajarilsa, u to‘g‘ri (shuning uchun har xil yozuv va usul qabul qilinadi). */
import { UNITS } from './birlik.ts';
import { hisobla, IfodaXato, nomlari, sonlari, tahlil, tenglik, tozala, type Ifoda } from './ifoda.ts';
export type Uch = readonly [string, string, string];
export interface Masala {
  /** Izlanayotgan kattalik belgisi va uni berilganlardan hisoblash. */
  top: string; ifoda: string;
  /** Berilganlar: belgi → [son, birlik, hisob uchun birlik (boshqa bo‘lsa)]. */
  ber: Record<string, readonly [number, string, string?]>;
  /** Oraliq kattaliklar: belgi → berilganlar orqali ifodasi. */
  hosil?: Record<string, string>;
  /** Hisob natijasining birligi va javobda so‘ralgan birlik. */
  birlik: string; javob: string; tol: number;
  nom: Record<string, Uch>; ortiqcha?: number[];
}
export type Yechim = Record<Maydon, string>;
export const MAYDON = ['berilgan', 'topish', 'birlik', 'formula', 'ifoda', 'qoyish', 'hisob', 'javob', 'xulosa'] as const;
export type Maydon = (typeof MAYDON)[number];
export type Holat = 'ok' | 'xato' | 'bosh' | 'bogliq' | 'shartmas';
export type Kod = 'zor' | 'bosh' | 'tushunmadim' | 'berilgan' | 'topish' | 'birlik' | 'formula' | 'ifoda' | 'qoyish' | 'amal' | 'joy' | 'hisob' | 'javob' | 'javobbirlik' | 'xulosa';
export interface Band { m: Maydon; h: Holat; kod?: Kod; x?: Uch }
export interface Tashxis { band: Band[]; birinchi: Band | null; hammasi: boolean; javobTogri: boolean; tasodif: boolean }

const BIRLIKLAR = Object.keys(UNITS);
export const uz = (x: number, d = 4): string => String(Number(x.toPrecision(d))).replace('.', ',').replace('-', '−');
const yaqin = (a: number, b: number, t = 1e-6) => Math.abs(a - b) <= Math.max(Math.abs(b) * t, 1e-12);
const kopaytma = (b: string) => UNITS[b]?.[1] ?? 1;
/** Belgining o‘quvchiga ko‘rinadigan yozuvi: P1 → P₁. */
export const korinish = (n: string): string => n.replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]);
/** Berilgan qiymatlar hisob birligida. */
export const qiymatlar = (y: Masala): Record<string, number> => { const q: Record<string, number> = {}; for (const [n, [v, b, h]] of Object.entries(y.ber)) q[n] = h ? (v * kopaytma(b)) / kopaytma(h) : v; for (const [n, f] of Object.entries(y.hosil ?? {})) q[n] = hisobla(tahlil(f, Object.keys(y.ber)), q); q[y.top] = hisobla(tahlil(y.ifoda, Object.keys(y.ber)), q); return q; };
const belgilar = (y: Masala) => [...new Set([...Object.keys(y.ber), ...Object.keys(y.hosil ?? {}), y.top])];
/** Formulani sinash uchun kattaliklarning bir necha o‘zaro mos to‘plami. */
function toplamlar(y: Masala): Record<string, number>[] {
  const asl = qiymatlar(y), r: Record<string, number>[] = []; let s = 7; const t = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) { const q: Record<string, number> = {}; for (const n of Object.keys(y.ber)) q[n] = asl[n] * (0.55 + 1.3 * t()); for (const [n, f] of Object.entries(y.hosil ?? {})) q[n] = hisobla(tahlil(f, Object.keys(y.ber)), q); q[y.top] = hisobla(tahlil(y.ifoda, Object.keys(y.ber)), q); r.push(q); }
  return r;
}
export type TenglikHukm = 'togri' | 'notogri' | 'bosh' | 'tushunmadim';
/** «A = B» fizik jihatdan to‘g‘rimi? `bosh` — doim bajariladigan, hech narsa bildirmaydigan tenglik (m = m). */
export function tenglikHukmi(s: string, y: Masala): { h: TenglikHukm; a?: Ifoda; b?: Ifoda; belgi?: string } {
  const N = belgilar(y), p = tenglik(s).filter(Boolean); if (p.length < 2) return { h: 'tushunmadim', belgi: '=' };
  let a: Ifoda, b: Ifoda; try { a = tahlil(p[0], N); b = tahlil(p[1], N); } catch (e) { return { h: 'tushunmadim', belgi: (e as IfodaXato).message }; }
  if (!nomlari(a).size && !nomlari(b).size) return { h: 'tushunmadim', belgi: '' };
  const bir = (q: Record<string, number>) => hisobla(a, q) / hisobla(b, q), T = toplamlar(y).map(bir);
  const mos = T.every((x) => yaqin(x, T[0], 1e-6)) && [1, 1000, 0.001].some((k) => yaqin(T[0], k, 1e-6)); if (!mos) return { h: 'notogri', a, b };
  // kattaliklar bir-biriga bog‘lanmagan holda ham bajarilsa, tenglik bo‘sh
  let s0 = 3; const t = () => (s0 = (s0 * 48271) % 2147483647) / 2147483647, erkin = [0, 1, 2].map(() => bir(Object.fromEntries(N.map((n) => [n, 1 + 5 * t()]))));
  return { h: erkin.every((x) => yaqin(x, 1, 1e-6)) ? 'bosh' : 'togri', a, b };
}
const songi = (s: string): string => { const p = tenglik(s).filter(Boolean); return p[p.length - 1] ?? ''; };
/** Sonli qator: «P = 4 kg · 9,8 N/kg» → ifoda. «= 39,2» davomi tashlab yuboriladi. */
export function sonliIfoda(s: string, y: Masala): Ifoda {
  const N = belgilar(y), p = tenglik(s).filter(Boolean); let e: Ifoda | null = null, xato: unknown = new IfodaXato('');
  for (const x of p) { try { const k = tahlil(x, N, BIRLIKLAR); if (nomlari(k).size) { if (p.length === 1) throw new IfodaXato([...nomlari(k)][0]); continue; } if (!e || sonlari(k).length > sonlari(e).length) e = k; } catch (er) { xato = er; } }
  if (!e) throw xato; return e;
}
const birSon = (s: string): { v: number; b?: string } | null => { try { const e = tahlil(songi(s), [], BIRLIKLAR); if (e.t === 'son') return { v: e.v, b: e.b }; if (e.t === 'minus' && e.a.t === 'son') return { v: -e.a.v, b: e.a.b }; } catch { /* son emas */ } return null; };
/** Yozilgan sonning xonasiga qarab yaxlitlash yo‘li: 3,14 uchun ±0,005. */
const yaxlit = (s: string): number => { const m = /[.,](\d+)/.exec(songi(s)); return 0.5 * 10 ** -(m ? m[1].length : 0) * 1.0001; };
const mosSon = (yozuv: string, v: number, kerak: number, tol: number) => Math.abs(v - kerak) <= Math.max(Math.abs(kerak) * tol, Math.min(yaxlit(yozuv), Math.abs(kerak) * 0.03));

export function tashxis(y: Masala, j: Yechim): Tashxis {
  const Q = qiymatlar(y), N = belgilar(y), kut = Q[y.top], band: Band[] = [], T = korinish(y.top), bosh = (m: Maydon) => !j[m].trim();
  const qosh = (m: Maydon, h: Holat, kod?: Kod, x?: Uch) => { band.push({ m, h, kod, x }); return h; };
  const ozi = (v: number, b?: string) => (b ? v * kopaytma(b) : v);

  // 1. Berilgan
  if (bosh('berilgan')) qosh('berilgan', 'bosh', 'bosh');
  else {
    const qolgan = Object.entries(y.ber).map(([n, [v, b]]) => ({ n, v, b })), S: { v: number; b?: string }[] = [], matn = tozala(j.berilgan);
    for (const m of matn.matchAll(/(\d+(?:[.,]\d+)?)\s*([\p{L}°%][\p{L}‘/·*^\d]*)?/gu)) { if (/[\p{L}]$/u.test(matn.slice(0, m.index))) continue; const b = m[2] && BIRLIKLAR.find((u) => tozala(u) === m[2]); S.push({ v: Number(m[1].replace(',', '.')), b }); }
    const yoq = qolgan.filter((k) => !S.some((s) => yaqin(ozi(s.v, s.b ?? k.b), ozi(k.v, k.b), 1e-6) && (!s.b || UNITS[s.b][0] === UNITS[k.b]?.[0]))), birsiz = qolgan.filter((k) => !yoq.includes(k) && !S.some((s) => s.b && yaqin(ozi(s.v, s.b), ozi(k.v, k.b), 1e-6)));
    if (yoq.length) { const k = yoq[0], t = `${korinish(k.n)}`; qosh('berilgan', 'xato', 'berilgan', [`${t} (${y.nom[k.n][0]}) qiymati yozilmagan yoki shartdagidan farq qiladi.`, `Значение ${t} (${y.nom[k.n][1]}) не записано или отличается от условия.`, `The value of ${t} (${y.nom[k.n][2]}) is missing or differs from the problem.`]); }
    else if (birsiz.length) { const t = korinish(birsiz[0].n); qosh('berilgan', 'xato', 'berilgan', [`${t} ning birligini ham yozing.`, `Запишите и единицу измерения ${t}.`, `Write the unit of ${t} as well.`]); }
    else qosh('berilgan', 'ok');
  }
  // 2. Topish kerak
  if (bosh('topish')) qosh('topish', 'bosh', 'bosh');
  else { const t = tozala(j.topish), ich = (n: string) => new RegExp(`(^|[^\\p{L}\\d])${n}($|[^\\p{L}\\d])`, 'u').test(t), soz = y.nom[y.top].some((s) => s.toLowerCase().split(' ')[0].slice(0, 5) && j.topish.toLowerCase().replace(/ğ/g, 'g‘').replace(/['’ʻ`]/g, '‘').includes(s.toLowerCase().split(' ')[0].slice(0, 5)));
    const boshqa = N.find((n) => n !== y.top && ich(n)); qosh('topish', ich(y.top) || (soz && !boshqa) ? 'ok' : 'xato', 'topish', ich(y.top) || (soz && !boshqa) ? undefined : [`Savolni qayta o‘qing: ${T} (${y.nom[y.top][0]}) so‘ralgan.`, `Перечитайте вопрос: нужно найти ${T} (${y.nom[y.top][1]}).`, `Read the question again: it asks for ${T} (${y.nom[y.top][2]}).`]); }
  // 3. Birliklarni moslashtirish
  const otkaz = Object.entries(y.ber).filter(([, x]) => x[2]);
  if (bosh('birlik')) qosh('birlik', otkaz.length ? 'bosh' : 'shartmas', otkaz.length ? 'birlik' : undefined, otkaz.length ? (() => { const [n, [v, b, h]] = otkaz[0]; return [`${korinish(n)} = ${uz(v, 8)} ${b}: uni ${h} ga o‘tkazib yozing.`, `${korinish(n)} = ${uz(v, 8)} ${b}: переведите в ${h}.`, `${korinish(n)} = ${uz(v, 8)} ${b}: convert it to ${h}.`] as Uch; })() : undefined);
  else {
    let xato: Uch | null = null; const topildi = new Set<string>();
    for (const q of j.birlik.split(/[;\n]/)) { const p = tenglik(q).map((x) => { const s = birSon(x); return s && s.b ? s : null; }).filter((x): x is { v: number; b: string } => !!x); if (p.length < 2) continue; const [a, b] = p.slice(-2);
      if (UNITS[a.b][0] !== UNITS[b.b][0] || !yaqin(ozi(a.v, a.b), ozi(b.v, b.b), 2e-3)) { const kg = UNITS[a.b][0] === 'massa' ? ' 1 kg = 1000 g.' : ''; xato = [`${uz(a.v, 8)} ${a.b} va ${uz(b.v, 8)} ${b.b} teng emas.${kg}`, `${uz(a.v, 8)} ${a.b} и ${uz(b.v, 8)} ${b.b} не равны.${kg}`, `${uz(a.v, 8)} ${a.b} and ${uz(b.v, 8)} ${b.b} are not equal.${kg}`]; }
      for (const [n, [v, bb]] of otkaz) if (p.some((s) => yaqin(ozi(s.v, s.b), ozi(v, bb), 2e-3))) topildi.add(n); }
    const yoq = otkaz.find(([n]) => !topildi.has(n));
    if (xato) qosh('birlik', 'xato', 'birlik', xato); else if (yoq) qosh('birlik', 'xato', 'birlik', [`${uz(yoq[1][0], 8)} ${yoq[1][1]} necha ${yoq[1][2]}? Tenglik ko‘rinishida yozing: ${uz(yoq[1][0], 8)} ${yoq[1][1]} = … ${yoq[1][2]}.`, `Сколько ${yoq[1][2]} в ${uz(yoq[1][0], 8)} ${yoq[1][1]}? Запишите равенство: ${uz(yoq[1][0], 8)} ${yoq[1][1]} = … ${yoq[1][2]}.`, `How many ${yoq[1][2]} is ${uz(yoq[1][0], 8)} ${yoq[1][1]}? Write it as ${uz(yoq[1][0], 8)} ${yoq[1][1]} = … ${yoq[1][2]}.`]); else qosh('birlik', otkaz.length ? 'ok' : 'shartmas');
  }
  // 4. Formula
  const oqilmadi = (b?: string): Uch => b === '=' || !b ? ['Tenglik belgisi bilan, harflar orqali yozing.', 'Запишите буквами и со знаком равенства.', 'Write it with letters and an equals sign.'] : [`«${b}» belgisini tushunmadim. Shu masaladagi belgilardan foydalaning: ${N.map(korinish).join(', ')}.`, `Не понимаю знак «${b}». Используйте обозначения этой задачи: ${N.map(korinish).join(', ')}.`, `I cannot read “${b}”. Use the symbols of this problem: ${N.map(korinish).join(', ')}.`];
  const noto: Uch = ['Bu bog‘lanish kattaliklar o‘rtasidagi haqiqiy munosabatga mos emas. Qaysi biri ortsa, qaysi biri ortadi?', 'Эта связь не соответствует реальной зависимости величин. Что растёт, когда растёт другая величина?', 'This relation does not match how the quantities really depend on each other. Which one grows when the other grows?'];
  const F = bosh('formula') ? null : tenglikHukmi(j.formula, y);
  if (!F) qosh('formula', 'bosh', 'bosh'); else if (F.h === 'togri') qosh('formula', 'ok'); else if (F.h === 'tushunmadim') qosh('formula', 'xato', 'tushunmadim', oqilmadi(F.belgi)); else if (F.h === 'bosh') qosh('formula', 'xato', 'formula', ['Bu tenglik har doim bajariladi, u masala haqida hech narsa aytmaydi.', 'Это равенство верно всегда и ничего не говорит о задаче.', 'This equality is always true, so it says nothing about the problem.']); else qosh('formula', 'xato', 'formula', noto);
  // 5. Noma’lumni ifodalash: bir tomonda faqat izlangan kattalik
  const ajratilgan = (H: { h: TenglikHukm; a?: Ifoda; b?: Ifoda }) => { if (H.h !== 'togri') return false; for (const [x, z] of [[H.a!, H.b!], [H.b!, H.a!]]) if (x.t === 'nom' && x.n === y.top && !nomlari(z).has(y.top)) return true; return false; };
  const fOk = F?.h === 'togri';
  if (bosh('ifoda')) { if (F && ajratilgan(F)) qosh('ifoda', 'shartmas'); else qosh('ifoda', 'bosh', 'bosh', [`Formuladan ${T} ni bir tomonda yolg‘iz qoldiring: ${T} = …`, `Оставьте ${T} одну в левой части: ${T} = …`, `Leave ${T} alone on one side: ${T} = …`]); }
  else { const H = tenglikHukmi(j.ifoda, y); if (ajratilgan(H)) qosh('ifoda', 'ok'); else if (H.h === 'tushunmadim') qosh('ifoda', 'xato', 'tushunmadim', oqilmadi(H.belgi)); else if (F && !fOk) qosh('ifoda', 'bogliq'); else if (H.h === 'togri') qosh('ifoda', 'xato', 'ifoda', [`Tenglik to‘g‘ri, lekin ${T} hali yolg‘iz qolmagan: ${T} = …`, `Равенство верное, но ${T} ещё не выражена: ${T} = …`, `The equality is right, but ${T} is not isolated yet: ${T} = …`]); else qosh('ifoda', 'xato', 'ifoda', [`${T} ni ajratishda amal almashib qolgan. Ko‘paytirishning teskarisi — bo‘lish, qo‘shishniki — ayirish.`, `При выражении ${T} перепутано действие. Обратное умножению — деление, сложению — вычитание.`, `An operation got swapped while isolating ${T}. Division undoes multiplication, subtraction undoes addition.`]); }
  // 6. Sonlarni qo‘yish
  let qoy: number | null = null; const nisb = Object.values(y.ber).flatMap(([, b, h]) => (h ? [kopaytma(b) / kopaytma(h), kopaytma(h) / kopaytma(b)] : [])), massa = Object.values(y.ber).some(([, b, h]) => h && UNITS[b][0] === 'massa');
  const togriSon = (v: number) => yaqin(v, kut, 5e-3) || (y.javob !== y.birlik && yaqin(v, (kut * kopaytma(y.birlik)) / kopaytma(y.javob), 5e-3)) || (y.tol > 0.02 && yaqin(v, kut, y.tol));
  if (bosh('qoyish')) qosh('qoyish', 'bosh', 'bosh');
  else try {
    const e = sonliIfoda(j.qoyish, y), v = hisobla(e), S = sonlari(e); qoy = v;
    if (S.length < (/^\w+$/.test(y.ifoda) ? 1 : 2)) { qosh('qoyish', 'xato', 'qoyish', ['Formuladagi har bir harf o‘rniga sonini qo‘yib, amalni to‘liq yozing.', 'Подставьте число вместо каждой буквы и запишите действие полностью.', 'Replace every letter with its number and write the whole operation.']); }
    else if (togriSon(v)) qosh('qoyish', 'ok');
    else if ([1000, 0.001, ...nisb].some((k) => k !== 1 && yaqin(v, kut * k, 5e-3))) qosh('qoyish', 'xato', 'birlik', nisb.length && !massa ? [`Birlik o‘tkazilmagan. «Birliklarni moslashtirish» qatoridagi sonni qo‘ying: natija ${y.birlik} da chiqishi kerak.`, `Единица не переведена. Подставьте число из строки «Перевод единиц»: результат должен быть в ${y.birlik}.`, `The unit has not been converted. Use the number from the “Convert the units” line: the result must be in ${y.birlik}.`] : ['Son 1000 marta farq qilyapti: gramm va kilogramm aralashgan. Massani kilogrammda qo‘ying.', 'Результат отличается в 1000 раз: перепутаны граммы и килограммы. Подставьте массу в килограммах.', 'The result is off by a factor of 1000: grams and kilograms are mixed. Use the mass in kilograms.']);
    else { const bor = (x: number) => S.some((s) => yaqin(s.v, x, 1e-6)), yoq = Object.entries(y.ber).find(([n, [x]]) => !bor(x) && !bor(Q[n])), begona = [9.8, 1.62, 3.7].find((g) => bor(g) && !Object.values(y.ber).some(([x]) => yaqin(x, g, 1e-6)));
      if (begona !== undefined && y.ber.g) qosh('qoyish', 'xato', 'joy', [`${uz(begona)} N/kg boshqa joyga tegishli. Shartdagi joyning g qiymatini oling.`, `${uz(begona)} N/kg относится к другому месту. Возьмите g из условия.`, `${uz(begona)} N/kg belongs to another place. Use the g given in the problem.`]);
      else if (yoq) qosh('qoyish', 'xato', 'qoyish', [`${korinish(yoq[0])} o‘rniga ${uz(Q[yoq[0]], 8)} qo‘yilishi kerak edi.`, `Вместо ${korinish(yoq[0])} нужно подставить ${uz(Q[yoq[0]], 8)}.`, `${korinish(yoq[0])} should be replaced by ${uz(Q[yoq[0]], 8)}.`]);
      else if (band.some((b) => (b.m === 'formula' || b.m === 'ifoda') && b.h === 'xato')) qosh('qoyish', 'bogliq');
      else qosh('qoyish', 'xato', 'amal', ['Sonlar to‘g‘ri, amal esa ifodangizga mos emas: qaysi birini qaysi biriga bo‘lish yoki ko‘paytirish kerak?', 'Числа верные, но действие не соответствует вашему выражению: что на что делить или умножать?', 'The numbers are right, but the operation does not match your expression: what should be divided or multiplied by what?']); }
  } catch (er) { qosh('qoyish', 'xato', 'tushunmadim', [`Ifodani o‘qiy olmadim${(er as Error).message ? ` («${(er as Error).message}»)` : ''}. Faqat sonlar, birliklar va amal belgilarini yozing.`, `Не удалось прочитать выражение${(er as Error).message ? ` («${(er as Error).message}»)` : ''}. Пишите только числа, единицы и знаки действий.`, `I could not read the expression${(er as Error).message ? ` (“${(er as Error).message}”)` : ''}. Use only numbers, units and operation signs.`]); }
  // 7. Hisoblash: o‘quvchining o‘z qatoriga nisbatan ham tekshiriladi
  const H = birSon(j.hisob), oldXato = band.some((b) => b.h === 'xato' && b.m !== 'berilgan' && b.m !== 'topish');
  const javobK = (kut * kopaytma(y.birlik)) / kopaytma(y.javob), nisbat = kopaytma(y.birlik) / kopaytma(y.javob);
  let hv: number | null = null;
  if (bosh('hisob')) qosh('hisob', 'bosh', 'bosh');
  else if (!H) qosh('hisob', 'xato', 'tushunmadim', ['Bu yerga hisob natijasini bitta son qilib yozing.', 'Запишите здесь результат одним числом.', 'Write the result here as a single number.']);
  else {
    hv = H.v; const mos = (k: number) => mosSon(j.hisob, H.v, k, Math.max(0.005, Math.min(y.tol, 0.03)));
    if (mos(kut) || (nisbat !== 1 && mos(javobK))) qosh('hisob', 'ok');
    else if (qoy !== null && (mos(qoy) || (nisbat !== 1 && mos(qoy * nisbat)))) qosh('hisob', 'bogliq');
    else qosh('hisob', 'xato', 'hisob', [`Amalni yana bajaring. Avval chamalang: javob taxminan ${uz(Number((qoy ?? kut).toPrecision(1)))} atrofida bo‘lishi kerak.`, `Выполните действие ещё раз. Сначала прикиньте: ответ должен быть около ${uz(Number((qoy ?? kut).toPrecision(1)))}.`, `Do the operation again. Estimate first: the result should be around ${uz(Number((qoy ?? kut).toPrecision(1)))}.`]);
  }
  // 8. Javob va birlik
  let javobTogri = false;
  if (bosh('javob')) qosh('javob', 'bosh', 'bosh');
  else {
    const J = birSon(j.javob), tur = UNITS[y.javob][0];
    if (!J) qosh('javob', 'xato', 'tushunmadim', [`Javobni son va birlik bilan yozing, masalan: 12 ${y.javob}.`, `Запишите ответ числом и единицей, например: 12 ${y.javob}.`, `Write the answer as a number and a unit, for example 12 ${y.javob}.`]);
    else {
      const son = (v: number) => mosSon(j.javob, v, javobK, y.tol), vj = J.b ? (J.v * kopaytma(J.b)) / kopaytma(y.javob) : J.v; const yax = J.b && J.b !== y.javob ? Math.abs(vj - javobK) <= Math.max(Math.abs(javobK) * y.tol, (yaxlit(j.javob) * kopaytma(J.b)) / kopaytma(y.javob) < Math.abs(javobK) * 0.03 ? (yaxlit(j.javob) * kopaytma(J.b)) / kopaytma(y.javob) : 0) : son(vj);
      if (!J.b) qosh('javob', 'xato', 'javobbirlik', ['Birlik yozilmagan. Topilgan kattalik nimada o‘lchanadi?', 'Не указана единица. В чём измеряется найденная величина?', 'The unit is missing. What is this quantity measured in?']);
      else if (UNITS[J.b][0] !== tur) qosh('javob', 'xato', 'javobbirlik', tur === 'kuch' ? ['Og‘irlik — kuch. Kuch nyutonda (N) o‘lchanadi.', 'Вес — это сила. Сила измеряется в ньютонах (N).', 'Weight is a force. Force is measured in newtons (N).'] : tur === 'massa' ? ['Massa kilogrammda (kg) yoki grammda (g) o‘lchanadi.', 'Масса измеряется в килограммах (kg) или граммах (g).', 'Mass is measured in kilograms (kg) or grams (g).'] : [`Bu kattalik ${y.javob} da o‘lchanadi.`, `Эта величина измеряется в ${y.javob}.`, `This quantity is measured in ${y.javob}.`]);
      else if (yax) { javobTogri = true; qosh('javob', 'ok'); }
      else if (yaqin(J.v, kut, 5e-3) && J.b !== y.birlik) qosh('javob', 'xato', 'javobbirlik', [`Son ${y.birlik} da chiqqan, birlik esa ${J.b} deb yozilgan.`, `Число получено в ${y.birlik}, а единица записана ${J.b}.`, `The number is in ${y.birlik}, but the unit says ${J.b}.`]);
      else if (oldXato || (hv !== null && band.some((b) => b.m === 'hisob' && (b.h === 'xato' || b.h === 'bogliq')) && [1, nisbat].some((k) => yaqin(vj, hv! * k, 0.01)))) qosh('javob', 'bogliq');
      else qosh('javob', 'xato', 'javob', ['Javob hisob natijasiga mos kelmayapti. Sonni ko‘chirishda yoki birlikni almashtirishda xato bor.', 'Ответ не совпадает с результатом вычисления. Ошибка при переписывании числа или переводе единицы.', 'The answer does not match your calculated result. Check how you copied the number or changed the unit.']);
    }
  }
  // 9. Xulosa: ma’nosi avtomatik baholanmaydi, faqat yozilgani tekshiriladi
  if (j.xulosa.trim().split(/\s+/).filter((x) => x.length > 1).length < 3) qosh('xulosa', bosh('xulosa') ? 'bosh' : 'xato', 'xulosa', ['Natija nimani anglatishini bir gap bilan yozing: javob hayotda bo‘lishi mumkinmi?', 'Напишите одним предложением, что означает результат и возможен ли он в жизни.', 'Write one sentence about what the result means and whether it is realistic.']); else qosh('xulosa', 'ok');

  const birinchi = band.find((b) => b.h === 'xato' || b.h === 'bosh') ?? null, yolXato = band.some((b) => b.h === 'xato' && ['formula', 'ifoda', 'qoyish', 'birlik', 'hisob'].includes(b.m));
  // qatorlar tartibi bo‘yicha birinchi muammo: keyingi izohlar («formulangiz to‘g‘ri, lekin…») oldingi qatorlar joyida bo‘lgandagina aytiladi
  return { band, birinchi, hammasi: !birinchi, javobTogri, tasodif: javobTogri && yolXato };
}
