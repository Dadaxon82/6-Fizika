/** Sahifa matnini o‘qib berish: har bo‘lim sarlavhasi ostida tinglash tugmasi, o‘qilayotgan abzas ajratib ko‘rsatiladi. Ovoz matni tools/oqish.mjs bilan shu sahifaning o‘zidan olinadi. */
import { ayt, gaplari, jimmi, type Oqim } from './gapir.ts';
import { T, uchTil } from '../ui/uch.ts';
const YOQ = '.quiz,.sub,.reja,.lab-uy,.lab7,#lab7,#lab-uy,details,table,[data-kanvas],.prompt-box,.rub,.ms,.konikma,.formula,.actions,.pager,.src-list,form,select,#adabiyot,[id$="-adabiyot"],.oqi,svg,.foto,.foto-qator,.foto-m,.muted';
/** Bo‘limdagi o‘qiladigan bloklar (tartib uch tilda bir xil). */
export const oqiladi = (s: Element): HTMLElement[] => [...s.querySelectorAll<HTMLElement>('h3,p,li,figcaption,.callout')].filter((x) => !x.closest(YOQ) && !(x.closest('.callout') && !x.matches('.callout') && !x.closest('.callout')!.querySelector('p,li')) && !(x.matches('.callout') && x.querySelector('p,li')) && !x.closest('.mcard') && !x.querySelector('a.btn,select,input') && !(x.closest('figure') && !x.closest('figcaption')) && !!matn(x)).filter((x, i, a) => x.tagName !== 'H3' || (!!a[i + 1] && a[i + 1].tagName !== 'H3'));
/** Blokning o‘qiladigan matni: surat muallifi va havola yozuvi o‘qilmaydi. */
export const matn = (x: Element): string => { const k = x.cloneNode(true) as Element; k.querySelectorAll('.muted,.lvl,a[href^="http"]').forEach((y) => y.remove()); k.querySelectorAll('p,li,br').forEach((y) => y.after(' ')); k.querySelectorAll('b').forEach((b) => { if (x.matches('.callout') && b === k.firstElementChild && !/[.!?:]$/.test(b.textContent!)) b.textContent += '. '; }); return k.textContent!.replace(/\s+/g, ' ').trim(); };
const guruh = (s: Element): string => { const k = s.closest<HTMLElement>('[data-uch]')!.dataset.uch!; return `${k}-${s.id.replace(new RegExp(`^m${k}-`), '')}`; };

export function mountOqish(): void {
  const B = [...document.querySelectorAll<HTMLElement>('[data-uch] section.doc-sec')]; Object.assign(window, { __oqish: () => Object.fromEntries(B.map((s) => [guruh(s), oqiladi(s).map(matn)])) });
  for (const s of B) {
    const kalit = guruh(s) + '/o', L = uchTil(s), t = T(s); if (!gaplari(kalit, L).length) continue;
    const el = document.createElement('div'); el.className = 'oqi'; el.dataset.tayyor = ''; el.innerHTML = '<button type="button" class="secondary" data-o="ayt"></button><button type="button" class="secondary" data-o="qayta" hidden></button><button type="button" class="secondary" data-o="stop" hidden></button><span class="muted kichik" role="status"></span>'; s.querySelector('h2')!.after(el);
    const b = (k: string) => el.querySelector<HTMLButtonElement>(`[data-o=${k}]`)!, u = el.querySelector('span')!; let o: Oqim | null = null;
    b('qayta').textContent = t('↻ Boshidan', '↻ Сначала', '↻ From the start'); b('stop').textContent = t('■ To‘xtatish', '■ Стоп', '■ Stop');
    const chiz = () => { b('ayt').textContent = !o ? t('🔊 Tinglash', '🔊 Слушать', '🔊 Listen') : o.toxtagan ? t('▶ Davom ettirish', '▶ Продолжить', '▶ Resume') : t('❚❚ Pauza', '❚❚ Пауза', '❚❚ Pause'); b('qayta').hidden = b('stop').hidden = !o; el.classList.toggle('faol', !!o); };
    const belgi = (i: number) => { const X = oqiladi(s); X.forEach((x, k) => x.classList.toggle('oqilmoqda', k === i)); };
    const boshla = () => { u.textContent = ''; const men: Oqim = ayt(kalit, L, { gap: (_m, i) => belgi(gaplari(kalit, L)[i][4] ?? -1), usul: (x) => { u.textContent = x === 'yozuv' ? '' : x === 'brauzer' ? t('Bu matnning yozuvi hali yo‘q, brauzer ovozi ishlatilmoqda.', 'Записи этого текста пока нет, используется голос браузера.', 'There is no recording of this text yet, so the browser voice is used.') : jimmi() ? t('Ovoz o‘chirilgan, matn belgilab boriladi.', 'Звук выключен, текст только выделяется.', 'Sound is off, the text is only highlighted.') : t('Ovoz ochilmadi, matn belgilab boriladi.', 'Звук не открылся, текст только выделяется.', 'Sound is not available, the text is only highlighted.'); }, tugadi: () => { if (o && o !== men) return; o = null; belgi(-1); chiz(); } }); o = men; chiz(); };
    b('ayt').addEventListener('click', () => { if (!o) boshla(); else { if (o.toxtagan) o.davom(); else o.pauza(); chiz(); } }); b('qayta').addEventListener('click', () => { o = null; boshla(); }); b('stop').addEventListener('click', () => o?.tugat(false)); chiz();
  }
}
