/** Umumiy sahifa mantiqi: kun/tun, menyu, alifbo, mundarija, 7 qadam, test, javob tekshirgich, rubrika, saqlash. */
import { checkAnswer } from '../yechim/birlik.ts';
import { mountYechim, qaydi, type MasalaX, type Qayd } from '../yechim/maydon.ts';
import { T } from './uch.ts';
export { checkAnswer };
const D = document, H = D.documentElement;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = D) => [...r.querySelectorAll<T>(s)];
const mem = new Map<string, string>(); // xotira yopiq bo‘lsa, natijalar sahifa yopilguncha turadi
export const store = {
  get(k: string): string | null { try { return localStorage.getItem('f6-' + k) ?? mem.get(k) ?? null; } catch { return mem.get(k) ?? null; } },
  set(k: string, v: string): void { mem.set(k, v); try { localStorage.setItem('f6-' + k, v); } catch { /* xotira yopiq */ } if (k.startsWith('n-')) dispatchEvent(new Event('f6-natija')); },
  keys(): string[] { const s = new Set(mem.keys()); try { for (const k of Object.keys(localStorage)) if (k.startsWith('f6-')) s.add(k.slice(3)); } catch { /* xotira yopiq */ } return [...s]; },
  del(k: string): void { mem.delete(k); try { localStorage.removeItem('f6-' + k); } catch { /* xotira yopiq */ } },
};

// ---------- alifbo: manba matn o‘/g‘/sh/ch bilan yoziladi, sahifada har doim ö/ğ/ş/ç ko‘rinadi (qoida: Fizika 7 js/alifbo.js, MIT) ----------
const KEEP = new Set(['http', 'https', 'mishap', 'chrome', 'search', 'blender', 'three.js']);
export const toNew = (s: string): string => s.replace(/[A-Za-zÀ-ž‘ʻ'`’]+/g, (w) => KEEP.has(w.toLowerCase()) ? w : w.replace(/([oOgG])[‘ʻ'`]/g, (_, c: string) => ({ o: 'ö', O: 'Ö', g: 'ğ', G: 'Ğ' })[c]!).replace(/SH|Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/CH|Ch/g, 'Ç').replace(/ch/g, 'ç'));
/** Kanvas, 3D yorliq va CSV matni: ruscha yoki inglizcha sahifada harflar almashtirilmaydi. */
export const yozuv = (s: string): string => (['ru', 'en'].includes(store.get('til') ?? '') && D.querySelector('[data-uch]') ? s : toNew(s));
const SKIP = '[lang=en],script,style,textarea,.notranslate';
function convert(n: Node): void {
  if (n.nodeType === 3) { if (!n.parentElement?.closest(SKIP)) { const v = toNew(n.nodeValue!); if (v !== n.nodeValue) n.nodeValue = v; } return; }
  if (!(n instanceof Element)) return; const skip = n.matches(SKIP); if (skip && !n.matches('textarea:not(.notranslate)')) return;
  for (const a of ['aria-label', 'title', 'placeholder', 'alt']) { const v = n.getAttribute(a); if (v) { const w = toNew(v); if (w !== v) n.setAttribute(a, w); } }
  if (!skip) n.childNodes.forEach(convert);
}
export function alphabet(): void {
  convert(D.body); D.title = toNew(D.title);
  new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'characterData') convert(m.target); else m.addedNodes.forEach(convert); })).observe(D.body, { childList: true, subtree: true, characterData: true });
}

/** Bosqichli yordam: har bosishda bittadan. */
function yordam(s: HTMLElement, sana?: () => void): void {
  const t = T(s), h = $$('.hints li', s), hb = s.querySelector<HTMLButtonElement>('[data-hint]'); let k = 0;
  hb?.addEventListener('click', () => { h[0].parentElement!.hidden = false; if (k < h.length) { h[k++].hidden = false; sana?.(); } hb.textContent = k < h.length ? t(`Yordam (${h.length - k})`, `Подсказка (${h.length - k})`, `Hint (${h.length - k})`) : t('Yordam tugadi', 'Подсказок больше нет', 'No more hints'); hb.disabled = k >= h.length; });
}
export function initPage(): void {
  // kun / tun (fayldan ochilganda mavzu shu yerda tiklanadi)
  H.dataset.theme = store.get('mavzu') ?? H.dataset.theme ?? 'light';
  $$('.theme-btn').forEach((b) => b.addEventListener('click', () => { const t = H.dataset.theme === 'light' ? 'dark' : 'light'; H.dataset.theme = t; store.set('mavzu', t); dispatchEvent(new Event('f6-mavzu')); }));
  // menyu
  const mb = D.querySelector<HTMLElement>('.menu-toggle'), nav = D.querySelector<HTMLElement>('.nav-links');
  const menu = (o: boolean) => { nav?.classList.toggle('open', o); if (mb) { mb.setAttribute('aria-expanded', String(o)); mb.textContent = o ? '✕' : '☰'; } };
  mb?.addEventListener('click', () => menu(!nav!.classList.contains('open'))); nav?.addEventListener('click', () => menu(false));
  // mundarija
  const links = $$<HTMLAnchorElement>('.toc a'), map = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { map.get(e.target.id)?.closest('ol')!.querySelectorAll('a').forEach((l) => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); } }), { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const el = D.getElementById(id); if (el) io.observe(el); });
  // nusxa
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => { const t = b.textContent; try { await navigator.clipboard.writeText(D.getElementById(b.dataset.copy!)!.textContent!); b.textContent = 'Nusxalandi ✓'; } catch { b.textContent = 'Qo‘lda belgilang'; } setTimeout(() => { b.textContent = t; }, 1800); }));
  // maydonlarni saqlash
  $$<HTMLInputElement>('main input[id],main textarea[id],main select[id]').filter((i) => !i.closest('#lab7,.lab-uy')).forEach((i) => { const k = 'j-' + i.id, v = store.get(k); if (v !== null) { if (i.type === 'radio') i.checked = v === '1'; else i.value = v; } i.addEventListener('change', () => { if (i.type === 'radio') $$<HTMLInputElement>(`input[name="${i.name}"]`).forEach((r) => store.set('j-' + r.id, r.checked ? '1' : '0')); else store.set(k, i.value); }); });
  // 7 qadam
  $$('.reja').forEach((r) => {
    const tabs = $$('[role=tab]', r), panes = $$('.step-pane', r); let cur = 0;
    const go = (i: number, focus = false) => { cur = Math.max(0, Math.min(tabs.length - 1, i)); tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === cur)); t.tabIndex = k === cur ? 0 : -1; if (k < cur) t.classList.add('done'); }); panes.forEach((p, k) => { p.hidden = k !== cur; }); $$<HTMLButtonElement>('[data-step]', r).forEach((b) => { b.disabled = Number(b.dataset.step) < 0 ? cur === 0 : cur === tabs.length - 1; }); if (focus) tabs[cur].focus();
      const back = r.querySelector<HTMLElement>('.tx-back'); if (cur === 4 && back) { const s = r.querySelector<HTMLInputElement>('input[type=radio]:checked'); back.textContent = !s ? 'Taxmin hali tanlanmagan: 2-qadamga qayting.' : (s.value === r.dataset.tx ? 'Taxminingiz tasdiqlandi. ' : 'Taxminingiz natijaga mos kelmadi, bu tadqiqotda odatiy hol. ') + r.dataset.txe; } };
    tabs.forEach((t, i) => t.addEventListener('click', () => go(i))); r.querySelector('[role=tablist]')!.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'ArrowRight') go(cur + 1, true); else if (k === 'ArrowLeft') go(cur - 1, true); });
    $$('[data-step]', r).forEach((b) => b.addEventListener('click', () => { go(cur + Number(b.dataset.step)); if (cur === tabs.length - 1) store.set('n-reja-' + r.id, '1'); })); go(0);
    $$('[data-xato]', r).forEach((b) => b.addEventListener('click', () => { const o = b.closest('.step-pane')!.querySelector<HTMLElement>('.fbk')!, ok = b.dataset.xato === '0'; o.hidden = false; o.className = 'fbk ' + (ok ? 'ok' : 'no'); o.textContent = (ok ? 'To‘g‘ri, bu fikr xato. ' : 'Yana o‘ylab ko‘ring: fikr xato. ') + o.dataset.why; }));
  });
  // test
  $$('.quiz').forEach((z) => {
    const qs = $$('.q', z), out = z.querySelector<HTMLElement>('.quiz-result')!;
    const key = 'n-quiz-' + z.closest('section')!.id; z.querySelector('[data-check]')!.addEventListener('click', () => { let ok = 0, n = 0; qs.forEach((q) => { q.classList.remove('right', 'wrong'); const s = q.querySelector<HTMLInputElement>('input:checked'); $$('.ow', q).forEach((w) => { w.hidden = w.dataset.o !== s?.value; }); if (!s) return; n++; const r = s.value === q.dataset.a; if (r) ok++; q.classList.add(r ? 'right' : 'wrong'); }); if (n) store.set(key, String(Math.max(ok, Number(store.get(key) ?? 0)))); out.textContent = n < qs.length ? `Javob berilgan: ${n}/${qs.length}. To‘g‘ri: ${ok} ta.` : `Natija: ${ok}/${qs.length}. ` + (ok === qs.length ? 'Endi topshiriqlarga o‘ting.' : 'Qizil savollarning izohini o‘qing va qayta urinib ko‘ring.'); });
    z.querySelector('[data-reset-quiz]')!.addEventListener('click', () => { qs.forEach((q) => q.classList.remove('right', 'wrong')); $$<HTMLInputElement>('input', z).forEach((i) => { i.checked = false; store.set('j-' + i.id, '0'); }); out.textContent = ''; });
  });
  // hisob topshiriqlari
  $$('.sub[data-ans]').forEach((s) => {
    if (s.dataset.yechim) {
      const y = JSON.parse(s.dataset.yechim) as MasalaX, belgila = (f: (q: Qayd) => void) => { const q = qaydi(y.id); f(q); store.set('n-yech-' + y.id, JSON.stringify(q)); }; mountYechim(s.querySelector<HTMLElement>('.yech-j')!, y);
      s.querySelector('details.sol')!.addEventListener('toggle', (e) => { if ((e.target as HTMLDetailsElement).open) belgila((q) => { q.s = 1; }); }); yordam(s, () => belgila((q) => { q.y++; })); return;
    }
    const i = s.querySelector<HTMLInputElement>('input')!, o = s.querySelector<HTMLElement>('.fbk')!; const run = () => { const r = checkAnswer(i.value, Number(s.dataset.ans), s.dataset.unit!, Number(s.dataset.tol)); o.hidden = false; o.className = 'fbk ' + (r.ok ? 'ok' : 'no'); o.textContent = r.msg; s.classList.toggle('done', r.ok); if (r.ok) store.set('n-sub-' + i.id, '1'); };
    s.querySelector('[data-check-ans]')!.addEventListener('click', run); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
    yordam(s);
  });
  // rubrika: har yo‘qotilgan ball uchun keyingi amal
  $$('.rub').forEach((r) => { const sel = $$<HTMLSelectElement>('select', r), out = r.querySelector<HTMLElement>('.rub-out')!; const upd = () => { const v = sel.map((s) => s.value); if (v.includes('')) { out.textContent = 'To‘rt mezonning hammasini baholang.'; return; } store.set(r.dataset.id ? 'n-rub-' + r.dataset.id : 'n-rub', String(v.reduce((a, b) => a + Number(b), 0))); out.innerHTML = `<b>Jami: ${v.reduce((a, b) => a + Number(b), 0)} / 8 ball.</b> ` + (v.every((x) => x === '2') ? 'Keyingi savolingizni yozing va yangi tajriba rejalang.' : sel.filter((s) => s.value !== '2').map((s) => s.dataset['h' + s.value]).join(' ')); }; sel.forEach((s) => s.addEventListener('change', upd)); upd(); });
}
