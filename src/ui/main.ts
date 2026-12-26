import { alphabet, initPage } from './page.ts';
import { mountLab } from './lab.ts';
import { mountSinab } from './sinab.ts';
import { mountCanvases } from './kanvas.ts';
import { mountNatija } from './natija.ts';
import { LABS } from '../lab/royxat.ts';
import { mountLabUy } from '../lab/motor.ts';
import { language } from './til.ts';
import { tarjima } from './uch.ts';
import { mountKonikma } from './konikma.ts';
import { mountMasala3d } from '../lab/masala3d.ts';
import { mountOqish } from '../ovoz/oqish.ts';
/* Bitta hujjatli nusxada (ko‘rish sahifasi) bo‘limlar manzildagi # orqali almashadi. */
function router(): void {
  const pages = [...document.querySelectorAll<HTMLElement>('[data-page]')]; if (!pages.length) return;
  const show = () => { const id = location.hash.slice(1), el = id ? document.getElementById(id) : null, p = el?.closest<HTMLElement>('[data-page]') ?? pages[0]; pages.forEach((x) => { x.hidden = x !== p; }); document.querySelectorAll('.nav-links a').forEach((a) => a.toggleAttribute('aria-current', (a as HTMLAnchorElement).hash === '#' + p.id)); if (el && el !== p) el.scrollIntoView(); else scrollTo(0, 0); dispatchEvent(new Event('f6-sahifa')); };
  addEventListener('hashchange', show); show();
}
function start(): void {
  tarjima();
  const lab = document.getElementById('lab7'); if (lab) mountLab(lab);
  const sinab = document.getElementById('sinab-lab'); if (sinab) mountSinab(sinab);
  document.querySelectorAll<HTMLElement>('[data-lab]').forEach((x) => { const L = LABS[x.dataset.lab!]; if (L) mountLabUy(x, L); else console.error('laboratoriya yo‘q: ' + x.dataset.lab); });
  mountOqish(); mountMasala3d(); mountCanvases(); mountNatija(); mountKonikma(); initPage(); language(); alphabet(); router(); document.documentElement.style.visibility = '';
  // animatsiyalar joylashgach balandlik o‘zgaradi: havoladagi bo‘limga qayta o‘tiladi
  const goal = location.hash && !document.querySelector('[data-page]') ? document.getElementById(location.hash.slice(1)) : null; if (goal) requestAnimationFrame(() => goal.scrollIntoView({ behavior: 'instant' }));
}
/* Fayldan ochilganda (file://) Chromium sahifaning dastlabki onlarida localStorage o‘rniga bo‘sh xotira berishi mumkin va u sahifa yopilguncha
   bo‘shligicha qoladi (o‘lchandi: darhol o‘qilsa ~10 %, 50 ms dan keyin 0). Shuning uchun birinchi murojaat kechiktiriladi, sahifa shu paytda yashirin. */
if (location.protocol === 'file:') setTimeout(start, 120); else start();
