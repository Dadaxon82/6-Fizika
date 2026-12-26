/** Mustaqil yechim maydoni: 9 qator, formula klaviaturasi, «Bajardim, tekshir», bosqichma-bosqich izoh, o‘xshash yangi vaziyat. */
import { ayt, jimmi, jimlik, matni } from '../ovoz/gapir.ts';
import { store } from '../ui/page.ts';
import { T, uchTil, type Uch } from '../ui/uch.ts';
import { UNITS } from './birlik.ts';
import { hisobla, mathml, tahlil, tenglik } from './ifoda.ts';
import { korinish, MAYDON, qiymatlar, tashxis, uz, type Masala, type Maydon, type Yechim } from './tashxis.ts';
export interface MasalaX extends Masala { id: string; yangi?: { ber: Masala['ber']; shart: Uch }; nomYangi?: Record<string, Uch> }
/** Saqlanadigan natija: urinish, yordam, yechim ochilgani, bajarilgani, to‘g‘ri qatorlar, xatolar soni, yangi vaziyat. */
export interface Qayd { a: number; y: number; s: number; ok: number; b: string[]; x: Record<string, number>; q: number }
export const qaydi = (id: string): Qayd => { try { return { a: 0, y: 0, s: 0, ok: 0, b: [], x: {}, q: 0, ...(JSON.parse(store.get('n-yech-' + id) ?? '{}') as Partial<Qayd>) }; } catch { return { a: 0, y: 0, s: 0, ok: 0, b: [], x: {}, q: 0 }; } };
export const QATOR: Record<Maydon, Uch> = {
  berilgan: ['Berilgan', 'Дано', 'Given'], topish: ['Topish kerak', 'Найти', 'Find'], birlik: ['Birliklarni moslashtirish', 'Перевод единиц', 'Convert the units'], formula: ['Formula yoki tenglama', 'Формула или уравнение', 'Formula or equation'],
  ifoda: ['Noma’lumni ifodalash', 'Выразить неизвестное', 'Isolate the unknown'], qoyish: ['Sonlarni qo‘yish', 'Подстановка чисел', 'Substitute the numbers'], hisob: ['Hisoblash', 'Вычисление', 'Calculate'], javob: ['Javob va birlik', 'Ответ и единица', 'Answer and unit'], xulosa: ['Xulosa', 'Вывод', 'Conclusion'],
};
const NAMUNA: Record<Maydon, Uch> = {
  berilgan: ['belgi = son birlik; …', 'обозначение = число единица; …', 'symbol = number unit; …'], topish: ['qaysi kattalik? masalan: P', 'какая величина? например: P', 'which quantity? for example P'], birlik: ['kerak bo‘lmasa, bo‘sh qoldiring', 'если не нужно, оставьте пустым', 'leave empty if not needed'], formula: ['harflar bilan, = belgisi bilan', 'буквами, со знаком =', 'in letters, with an = sign'],
  ifoda: ['formula tayyor bo‘lsa, bo‘sh qoldiring', 'если формула уже готова, оставьте пустым', 'leave empty if already isolated'], qoyish: ['harflar o‘rniga sonlar', 'числа вместо букв', 'numbers instead of letters'], hisob: ['natija', 'результат', 'result'], javob: ['son va birlik', 'число и единица', 'number and unit'], xulosa: ['natija nimani anglatadi?', 'что означает результат?', 'what does the result mean?'],
};
const BELGI = { ok: '✓', xato: '✗', bosh: '○', bogliq: '↳', shartmas: '–' } as const;
const FORMULALI: readonly Maydon[] = ['formula', 'ifoda', 'qoyish'];
const sensor = matchMedia('(pointer: coarse)');

export function mountYechim(root: HTMLElement, y: MasalaX, yangimi = false): void {
  const t = T(root), L = uchTil(root), kalit = y.id + (yangimi ? '-y' : ''), belgi = [...new Set([y.top, ...Object.keys(y.ber), ...Object.keys(y.hosil ?? {})])], birlik = [...new Set([...Object.values(y.ber).flatMap(([, b, h]) => (h ? [b, h] : [b])), y.birlik, y.javob])];
  const nomi = (n: string) => t((yangimi && y.nomYangi?.[n]) || y.nom[n] || [n, n, n]);
  const box = document.createElement('div'); box.className = 'yech-m'; box.dataset.tayyor = '';
  box.innerHTML = `<p class="yech-b"><b>${t('Belgilar', 'Обозначения', 'Symbols')}:</b> ${belgi.map((n) => `<span><i>${korinish(n)}</i> ${nomi(n)}</span>`).join('')}</p>
<div class="yech-q">${MAYDON.map((m, i) => `<div class="yq" data-m="${m}"><label for="y-${kalit}-${m}"><b>${i + 1}</b> ${t(QATOR[m])}</label><div><input type="text" id="y-${kalit}-${m}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t(NAMUNA[m])}" aria-describedby="y-${kalit}-${m}-x"><span class="yq-h" aria-hidden="true"></span>${FORMULALI.includes(m) ? '<output class="yq-f" aria-hidden="true"></output>' : ''}<p class="yq-x" id="y-${kalit}-${m}-x" hidden></p></div></div>`).join('')}</div>
<div class="tugmalar" role="toolbar" aria-label="${t('Formula klaviaturasi', 'Клавиатура формул', 'Formula keyboard')}"><div>${belgi.map((n) => `<button type="button" data-k="${korinish(n)}" class="b" title="${nomi(n)}"><i>${korinish(n)}</i></button>`).join('')}${['=', '·', ':', '+', '−', '(', ')'].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="/" aria-label="${t('Kasr', 'Дробь', 'Fraction')}" title="${t('Kasr', 'Дробь', 'Fraction')}"><sup>a</sup>⁄<sub>b</sub></button><button type="button" data-k="^" aria-label="${t('Daraja', 'Степень', 'Power')}" title="${t('Daraja', 'Степень', 'Power')}">xⁿ</button><button type="button" data-k="√(" aria-label="${t('Ildiz', 'Корень', 'Root')}" title="${t('Ildiz', 'Корень', 'Root')}">√</button></div>
<div class="ikki">${'1234567890'.split('').map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="${L === 2 ? '.' : ','}">${L === 2 ? '.' : ','}</button>${birlik.map((b) => `<button type="button" class="bir" data-k=" ${t(b === 'g' ? '1 g' : b).replace(/^1 /, '')}">${t(b === 'g' ? '1 g' : b).replace(/^1 /, '')}</button>`).join('')}<button type="button" data-k="; ">;</button><button type="button" data-o="1" aria-label="${t('O‘chirish', 'Стереть', 'Delete')}">⌫</button></div></div>
<div class="actions"><button type="button" class="primary" data-tek>${t('Bajardim, tekshir', 'Готово, проверить', 'Done, check it')}</button><button type="button" class="secondary" data-ovozli aria-pressed="${!jimmi()}"></button><button type="button" class="secondary" data-toza>${t('Tozalash', 'Очистить', 'Clear')}</button></div>
<div class="fbk" role="status" hidden></div>
<details class="qoral"><summary>${t('Qoralama va kalkulyator', 'Черновик и калькулятор', 'Scratch pad and calculator')}</summary><textarea class="mtext" rows="2" id="y-${kalit}-q" aria-label="${t('Qoralama', 'Черновик', 'Scratch pad')}" placeholder="${t('Bu yer tekshirilmaydi', 'Это поле не проверяется', 'This box is not checked')}"></textarea><div class="ans-row"><input type="text" data-kal autocomplete="off" aria-label="${t('Kalkulyator', 'Калькулятор', 'Calculator')}" placeholder="12,5 · 4"><output data-nat>= …</output></div></details>
<div class="keyin" hidden></div>`;
  root.append(box);
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => box.querySelector<E>(s)!, inp = (m: Maydon) => $<HTMLInputElement>(`#y-${CSS.escape(kalit)}-${m}`), out = $('.fbk'), tug = $('.tugmalar'); let faol = inp('berilgan');
  const nomlar = belgi, birliklar = Object.keys(UNITS);
  const chiz = (m: Maydon) => { const o = inp(m).parentElement!.querySelector('.yq-f'); if (!o) return; const p = tenglik(inp(m).value); try { if (!inp(m).value.trim() || p.some((x) => !x)) throw 0; const h = p.map((x) => mathml(tahlil(x, nomlar, m === 'qoyish' ? birliklar : []))).join('<mo>=</mo>'); o.innerHTML = /mfrac|msub|msqrt|msup/.test(h) ? `<math>${h}</math>` : ''; } catch { o.innerHTML = ''; } };
  const holat = (m: Maydon, h: keyof typeof BELGI | '', x = '') => { const q = inp(m).closest<HTMLElement>('.yq')!; q.dataset.h = h; q.querySelector('.yq-h')!.textContent = h ? BELGI[h] : ''; const p = q.querySelector<HTMLElement>('.yq-x')!; p.hidden = !x; p.textContent = x; inp(m).setAttribute('aria-invalid', String(h === 'xato')); };
  const oqi = (): Yechim => Object.fromEntries(MAYDON.map((m) => [m, inp(m).value])) as Yechim;
  for (const m of MAYDON) { const i = inp(m); i.value = store.get(`j-${i.id}`) ?? ''; chiz(m); i.addEventListener('focus', () => { faol = i; i.closest('.yq')!.after(tug); }); i.addEventListener('input', () => { store.set(`j-${i.id}`, i.value); holat(m, ''); chiz(m); }); i.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const n = MAYDON[MAYDON.indexOf(m) + 1]; if (n) inp(n).focus(); else tekshir(); }); }
  // klaviatura: yozuv joriy qatorning kursor turgan joyiga tushadi
  tug.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('button')) e.preventDefault(); });
  tug.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLButtonElement>('button'); if (!b) return; const i = faol, a = i.selectionStart ?? i.value.length, z = i.selectionEnd ?? a; if (b.dataset.o) i.setRangeText('', a === z ? Math.max(0, a - 1) : a, z, 'end'); else i.setRangeText(b.dataset.k!.startsWith(' ') && (!a || i.value[a - 1] === ' ') ? b.dataset.k!.trim() : b.dataset.k!, a, z, 'end'); i.dispatchEvent(new Event('input')); if (!sensor.matches) i.focus(); });
  const ob = $('[data-ovozli]'), ovozYoz = () => { const j = jimmi(); ob.textContent = j ? t('🔇 Ovoz o‘chiq', '🔇 Звук выключен', '🔇 Sound is off') : t('🔊 Ovozli izoh', '🔊 Голос включён', '🔊 Spoken feedback'); ob.setAttribute('aria-pressed', String(!j)); }; ovozYoz(); ob.addEventListener('click', () => { jimlik(!jimmi()); document.querySelectorAll('[data-ovozli]').forEach((x) => x.dispatchEvent(new Event('f6-jim'))); }); ob.addEventListener('f6-jim', ovozYoz);
  const kal = $<HTMLInputElement>('[data-kal]'), nat = $('[data-nat]'); kal.addEventListener('input', () => { try { const v = hisobla(tahlil(kal.value)); nat.textContent = Number.isFinite(v) ? '= ' + t(uz(v, 7)) : '= …'; } catch { nat.textContent = '= …'; } });
  const qor = $<HTMLTextAreaElement>(`#y-${CSS.escape(kalit)}-q`); qor.value = store.get('j-' + qor.id) ?? ''; qor.addEventListener('input', () => store.set('j-' + qor.id, qor.value));
  $('[data-toza]').addEventListener('click', () => { for (const m of MAYDON) { inp(m).value = ''; store.set(`j-${inp(m).id}`, ''); holat(m, ''); chiz(m); } out.hidden = true; inp('berilgan').focus(); });

  function tekshir(): void {
    const r = tashxis(y, oqi()), bosh = r.band.every((b) => b.h === 'bosh' || b.h === 'shartmas'), kod = r.hammasi ? 'zor' : bosh ? 'boshla' : r.tasodif ? 'tasodif' : r.birinchi!.h === 'bosh' && r.birinchi!.m !== 'xulosa' && r.birinchi!.m !== 'birlik' ? 'bosh' : r.birinchi!.kod!;
    for (const b of r.band) { const men = b === r.birinchi; holat(b.m, b.h === 'xato' && !men ? '' : b.h === 'bosh' && !men ? '' : b.h, men && !bosh ? (b.x ? t(b.x) : '') : b.h === 'bogliq' ? t('Bu qator oldingi xatoga bog‘liq, alohida xato hisoblanmaydi.', 'Эта строка зависит от предыдущей ошибки и отдельной ошибкой не считается.', 'This line depends on the earlier mistake, so it is not counted separately.') : ''); }
    const ok = r.band.filter((b) => b.h === 'ok'), key = 'umumiy/' + kod; out.hidden = false; out.className = 'fbk ' + (r.hammasi ? 'ok' : r.birinchi!.h === 'bosh' ? 'info' : 'no');
    out.innerHTML = `<b></b><p></p>`; out.querySelector('b')!.textContent = matni(key, L); out.querySelector('p')!.textContent = r.hammasi || !ok.length ? '' : t(`To‘g‘ri qatorlar: ${ok.length}. Ular saqlanadi, faqat belgilangan qatorni tuzating.`, `Верных строк: ${ok.length}. Они сохраняются, исправьте только отмеченную.`, `Correct lines: ${ok.length}. They stay as they are, so fix only the marked one.`);
    if (!jimmi()) ayt(key, L);
    if (!yangimi) { const q = qaydi(y.id); if (!bosh) q.a++; q.b = ok.map((b) => b.m); if (!r.hammasi && !bosh && r.birinchi!.h === 'xato') q.x[r.birinchi!.m] = (q.x[r.birinchi!.m] ?? 0) + 1; if (r.hammasi) { q.ok = 1; store.set('n-sub-' + y.id, '1'); } store.set('n-yech-' + y.id, JSON.stringify(q)); root.classList.toggle('done', r.hammasi); root.closest('.sub')?.classList.toggle('done', r.hammasi); }
    else if (r.hammasi) { const q = qaydi(y.id); q.q = 1; store.set('n-yech-' + y.id, JSON.stringify(q)); }
    if (r.hammasi) keyin(); else if (!bosh) inp(r.birinchi!.m).focus({ preventScroll: false });
  }
  $('[data-tek]').addEventListener('click', tekshir);
  function keyin(): void {
    const k = $('.keyin'); if (!k.hidden) return; k.hidden = false; k.innerHTML = `<p><label for="y-${kalit}-r">${t('Qaysi qadam eng ko‘p o‘ylantirdi va uni qanday yengdingiz?', 'Какой шаг заставил думать больше всего и как вы с ним справились?', 'Which step made you think the most, and how did you solve it?')}</label></p><textarea class="mtext" rows="2" id="y-${kalit}-r"></textarea>${y.yangi && !yangimi ? `<button type="button" class="secondary" data-yangi>${t('O‘xshash yangi vaziyat', 'Похожая новая ситуация', 'A similar new situation')} →</button><div class="yangi" hidden></div>` : ''}`;
    const r = k.querySelector('textarea')!; r.value = store.get('j-' + r.id) ?? ''; r.addEventListener('input', () => store.set('j-' + r.id, r.value));
    k.querySelector('[data-yangi]')?.addEventListener('click', (e) => { (e.currentTarget as HTMLElement).hidden = true; const d = k.querySelector<HTMLElement>('.yangi')!; d.hidden = false; const p = document.createElement('p'); p.className = 'cond'; p.innerHTML = `<b>${t('Yangi vaziyat.', 'Новая ситуация.', 'New situation.')}</b> `; p.append(t(y.yangi!.shart)); d.append(p); mountYechim(d, { ...y, ber: y.yangi!.ber }, true); d.querySelector('input')?.focus(); });
  }
  if (qaydi(y.id).ok && !yangimi) root.classList.add('done');
  Object.assign(box, { __namuna: () => namuna(y) });
}
/** Sinov va o‘qituvchi uchun: shu masalaning to‘liq to‘g‘ri yechimi. */
export function namuna(y: Masala): Yechim {
  const q = qiymatlar(y), k = (b: string) => (b === 'g' && y.birlik === 'kg' ? 1000 : 1);
  return { berilgan: Object.entries(y.ber).map(([n, [v, b]]) => `${korinish(n)} = ${uz(v, 8)} ${b}`).join('; '), topish: korinish(y.top), birlik: Object.values(y.ber).filter((x) => x[2]).map(([v, b, h]) => `${uz(v, 8)} ${b} = ${uz(v * (UNITS[b][1] / UNITS[h!][1]), 8)} ${h}`).join('; '), formula: `${korinish(y.top)} = ${y.ifoda.replace(/\*/g, '·').replace(/\d/g, (c) => korinish(c))}`, ifoda: '', qoyish: y.ifoda.replace(/[a-zA-Z]\d?/g, (n) => uz(q[n], 8)).replace(/\*/g, ' · ').replace(/\//g, ' : '), hisob: uz(q[y.top]), javob: `${uz(q[y.top] * k(y.javob))} ${y.javob}`, xulosa: 'Natija hayotda bo‘lishi mumkin.' };
}
