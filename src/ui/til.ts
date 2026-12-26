/** Til almashtirgich (UZ / RU / EN). Tarjima bor joylar: sarlavha, bosh sahifa, «Natijalarim», pastki qator va til fayli bor mavzular (data-uch). Boshqa sahifalarda eslatma chiqadi. */
import { store } from './page.ts';
import { LUGAT } from './lugat.ts';
import { soz } from './uch.ts';
const ESLATMA = ['', 'Эта страница пока доступна только на узбекском языке.', 'This page is available only in Uzbek for now.'];
const UNIT: Record<string, string> = { N: 'Н', kg: 'кг', g: 'г', mm: 'мм' };

export function language(): void {
  const L = Math.max(0, ['uz', 'ru', 'en'].indexOf(store.get('til') ?? 'uz')), code = ['uz', 'ru', 'en'][L];
  document.querySelectorAll<HTMLElement>('[data-lang]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.lang === code)); b.addEventListener('click', () => { if (b.dataset.lang !== code) { store.set('til', b.dataset.lang!); location.reload(); } }); });
  if (!L) return;
  const map = new Map(LUGAT.map((r) => [r[0], r[L]])), missing = new Set<string>();
  const tr = (s: string): string | null => {
    const k = s.trim(); if (!k) return null; let m: RegExpMatchArray | null;
    const hit = map.get(k)
      ?? ((m = k.match(/^(\d+) mavzu · (\d+) soat$/)) ? (L === 1 ? `Тем: ${m[1]} · часов: ${m[2]}` : `${m[1]} topics · ${m[2]} hours`)
        : (m = k.match(/^· (\d+) soat$/)) ? (L === 1 ? `· ${m[1]} ч` : `· ${m[1]} h`)
        : (m = k.match(/^(\d+)-BOB\. (.+)$/)) && map.has(m[2]) ? `${L === 1 ? 'ГЛАВА' : 'CHAPTER'} ${m[1]}. ${map.get(m[2])}`
        : (m = k.match(/^(\d+\.\d) (mavzu|mashq daftari|masalalar daftari)$/)) ? `${m[1]} ${{ mavzu: ['тема', 'topic'], 'mashq daftari': ['тетрадь упражнений', 'exercise book'], 'masalalar daftari': ['сборник задач', 'problem book'] }[m[2]]![L - 1]}`
        : (m = k.match(/^Tayyor: (\d+) \/ (\d+) mavzu$/)) ? (L === 1 ? `Готово тем: ${m[1]} из ${m[2]}` : `Ready: ${m[1]} of ${m[2]} topics`)
        : (m = k.match(/^Tayyor (mavzular|3D laboratoriyalar): (\d+)$/)) ? (L === 1 ? `${m[1] === 'mavzular' ? 'Готовые темы' : 'Готовые 3D-лаборатории'}: ${m[2]}` : `${m[1] === 'mavzular' ? 'Topics ready' : '3D labs ready'}: ${m[2]}`)
        : L === 1 && (m = k.match(/^([\d,]+) (N|kg|g|mm)$/)) ? `${m[1]} ${UNIT[m[2]]}`
        : L === 1 && k === 'P, N' ? 'P, Н' : L === 1 && k === 't, s' ? 't, с' : L === 2 && /^\d+,\d+( (N|kg))?$/.test(k) ? k.replace(',', '.') : null);
    if (hit) return s.replace(k, () => hit);
    if (/[a-z‘]{4}/i.test(k) && ![...map.values()].includes(k)) missing.add(k);
    return null;
  };
  const walk = (n: Node): void => {
    if (n.nodeType === 3) { const v = tr(n.nodeValue!); if (v !== null && v !== n.nodeValue) n.nodeValue = v; return; }
    if (!(n instanceof Element) || n.matches('.lang-switch,[data-uch]')) return;
    for (const a of ['aria-label', 'title']) { const v = n.getAttribute(a), w = v && tr(v); if (w) n.setAttribute(a, w); }
    n.childNodes.forEach(walk);
  };
  const home = document.getElementById('sinab-lab'), res = document.getElementById('natija');
  const parts = [document.querySelector('.site-header'), document.querySelector('.footer'), ...[home, res].map((e) => e?.closest('[data-page]') ?? e?.closest('main'))].filter((e): e is Element => !!e);
  const mo = new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); }));
  parts.forEach((p) => { p.classList.add('notranslate'); (p as HTMLElement).lang = code; walk(p); mo.observe(p, { childList: true, subtree: true, characterData: true }); });
  document.title = tr(document.title) ?? (document.querySelector('main > [data-uch]') ? soz(document.title) : document.title);
  // tarjimasi yo‘q sahifada eslatma
  const note = document.querySelector<HTMLElement>('.til-eslatma')!; note.textContent = ESLATMA[L]; note.lang = code;
  const upd = () => { const cur = document.querySelector('[data-page]:not([hidden])') ?? document.querySelector('main'); note.hidden = parts.some((p) => p === cur) || !!cur?.querySelector('[data-uch]'); };
  upd(); addEventListener('f6-sahifa', upd); Object.assign(window, { __tarjimasiz: missing });
}
