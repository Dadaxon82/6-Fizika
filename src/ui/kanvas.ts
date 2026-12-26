/** Dinamik 2D modellar (HTML5 Canvas): «itarish», «tushish», «gildirak». Har biri: taxmin → boshlash → pauza → natija. */
import { WORLDS, type WorldId } from '../physics/weight.ts';
import { fallen, fallTime, pushed, pushTime, rolled } from '../physics/motion.ts';
import { toNew } from './page.ts';
import { kanvasSoz } from './uch.ts';
import yolYer from '../../public/kn/yol_yer.webp'; import yolOy from '../../public/kn/yol_oy.webp'; import mYer from '../../public/kn/manzara_yer.webp'; import mOy from '../../public/kn/manzara_oy.webp'; import mMars from '../../public/kn/manzara_mars.webp';
import arava from '../../public/kn/arava.webp'; import gisht from '../../public/kn/gisht.webp'; import disk from '../../public/kn/gildirak.webp'; import velo from '../../public/kn/velo.webp'; import tosh from '../../public/kn/tosh.webp';

/* Fon va jismlar — Blender’da chizilgan tasvirlar (blender/figuralar.py); harakat esa faqat fizik modeldan olinadi. */
const FT = new Map<string, HTMLImageElement>();
/** Sahifa yonidagi fotosurat (foto-<nom>.jpg): canvas foni uchun. */
export const surat = (nom: string): HTMLImageElement => { let i = FT.get(nom); if (!i) { i = new Image(); i.onload = () => dispatchEvent(new Event('f6-rasm')); i.src = `foto-${nom}.jpg`; FT.set(nom, i); } return i; };
export const KN: Record<string, () => Model> = {};
const load = (src: string): HTMLImageElement => { const i = new Image(); i.src = src; return i; };
let IMG: Record<'yolYer' | 'yolOy' | 'yer' | 'oy' | 'mars' | 'arava' | 'gisht' | 'disk' | 'velo' | 'tosh', HTMLImageElement>;

const f = (n: number, d = 2) => n.toFixed(d).replace('.', ',');
const W = Object.keys(WORLDS) as WorldId[], CH = 300;
let CW = 720; // chizmaning mantiqiy eni: telefonda torayadi, yozuv esa kichraymaydi
export const cw = () => CW; export const ch = () => CH;
export const narrow = () => CW < 560;
export type Ctx = CanvasRenderingContext2D;
export interface Model { tag: string; ask: string; opts: string[]; right: number; why: string; ctl: string; read: (root: HTMLElement) => void; end: () => number; draw: (c: Ctx, t: number) => void; out: (t: number) => string }

export const seg = (name: string, legend: string, o: [string, string][]) => `<fieldset class="seg"><legend>${legend}</legend>${o.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset>`;
export const val = (r: HTMLElement, n: string) => r.querySelector<HTMLInputElement>(`[name="${n}"]:checked`)!.value;
/** Tasvir ustida har qanday fonda o‘qiladigan yozuv: oq harf, qora hoshiya. */
export function text(c: Ctx, s: string, x: number, y: number, size = 15, align: CanvasTextAlign = 'left', bold = false): void { c.font = `${bold ? 700 : 600} ${size}px Inter,Arial,sans-serif`; c.textAlign = align; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#0b1222d9'; const z = toNew(kanvasSoz(s, c.canvas)); c.strokeText(z, x, y); c.fillStyle = '#fff'; c.fillText(z, x, y); }
/** Fonni to‘rtburchakka cho‘zmasdan, o‘rtasidan qirqib joylaydi. */
export function cover(c: Ctx, i: HTMLImageElement, x: number, y: number, w: number, h: number): void { if (!i.naturalWidth) return; const k = Math.max(w / i.naturalWidth, h / i.naturalHeight), sw = w / k, sh = h / k; c.drawImage(i, (i.naturalWidth - sw) / 2, (i.naturalHeight - sh) / 2, sw, sh, x, y, w, h); }
export function spin(c: Ctx, i: HTMLImageElement, x: number, y: number, size: number, a: number): void { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(i, -size / 2, -size / 2, size, size); c.restore(); }

const TRACK = 5, F = 10, M1 = 10, M2 = 20;
let world: WorldId = 'yer';
const way = (t: number, m: number): string => { const T = pushTime(TRACK, F, m); return t >= T ? `5 m ni ${f(T, 1)} s da o‘tdi` : `${f(pushed(t, TRACK, F, m), 1)} m yurdi`; };
function push(): Model {
  const cart = (c: Ctx, top: number, s: number, m: number, name: string) => {
    const L = narrow() ? 52 : 76, y = top + 124, x0 = L + 50, k = (CW - x0 - 30) / TRACK, x = x0 + s * k - L / 2, R = 0.13 * L; cover(c, world === 'oy' ? IMG.yolOy : IMG.yolYer, 0, top, CW, 150);
    for (let i = 0; i <= TRACK; i++) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + i * k, y); c.lineTo(x0 + i * k, y + 6); c.stroke(); text(c, i === TRACK ? '5 m' : String(i), x0 + i * k, y + 21, 13, 'center'); }
    c.fillStyle = '#0007'; c.beginPath(); c.ellipse(x, y, L * 0.52, 3.5, 0, 0, 7); c.fill(); c.drawImage(m === M2 ? IMG.gisht : IMG.arava, x - 0.6 * L, y - 0.82 * L, 1.2 * L, 0.8 * L); for (const w of [-0.3, 0.3]) spin(c, IMG.disk, x + w * L, y - R, (2 * R) / 0.97, (s * k) / R);
    const hx = x - 0.56 * L, hy = y - 0.62 * L; c.strokeStyle = c.fillStyle = '#e11d48'; c.lineWidth = 5; c.beginPath(); c.moveTo(hx - 34, hy); c.lineTo(hx - 10, hy); c.stroke(); c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 13, hy - 7); c.lineTo(hx - 13, hy + 7); c.fill();
    text(c, name, 10, top + 22, narrow() ? 13 : 15, 'left', true); if (s >= TRACK) text(c, `${f(pushTime(TRACK, F, m), 1)} s`, CW - 10, top + (narrow() ? 42 : 22), 16, 'right', true);
  };
  return { tag: 'ishqalanishsiz model', ask: 'Ikkala aravacha bir xil 10 N kuch bilan itariladi. G‘ishtli aravacha ikki marta katta massaga ega. Tajriba Oyga ko‘chirilsa, g‘ishtli aravacha bo‘shiga yetib oladimi?', opts: ['Ha, Oyda ikkalasi teng yuradi', 'Yo‘q, Oyda ham orqada qoladi', 'Oyda u oldinga o‘tib ketadi'], right: 1,
    why: 'Oyda og‘irlik kamaydi, massa esa o‘zgarmadi. Shuning uchun yo‘lakni o‘tish vaqti Yerdagidek chiqdi: 3,2 s va 4,5 s.', ctl: seg('kn-itarish', 'Joy', [['yer', 'Yer'], ['oy', 'Oy']]), read: (r) => { world = val(r, 'kn-itarish') as WorldId; }, end: () => pushTime(TRACK, F, M2),
    draw: (c, t) => { cart(c, 0, pushed(t, TRACK, F, M1), M1, `Bo‘sh aravacha: massa ${M1} kg, og‘irlik ${f(M1 * WORLDS[world].g, 0)} N`); cart(c, 150, pushed(t, TRACK, F, M2), M2, `G‘ishtli aravacha: massa ${M2} kg, og‘irlik ${f(M2 * WORLDS[world].g, 0)} N`); },
    out: (t) => `Vaqt ${f(t, 1)} s. Bo‘sh aravacha: ${way(t, M1)}; g‘ishtli aravacha: ${way(t, M2)}.` };
}
function fall(): Model {
  let h = 1.5;
  return { tag: 'havo hisobga olinmagan', ask: 'Uchta bir xil tosh bir xil balandlikdan bir vaqtda qo‘yib yuborildi. Qaysi joydagi tosh oxirgi bo‘lib tushadi?', opts: ['Yerdagi', 'Oydagi', 'Marsdagi'], right: 1,
    why: 'Oy 1 kg jismni atigi 1,62 N kuch bilan tortadi, shuning uchun tosh sekinroq tezlashadi. Lekin u baribir tushadi: Oyda tortish kuchi bor.', ctl: seg('kn-tushish', 'Balandlik', [['1.5', '1,5 m'], ['1', '1 m'], ['0.5', '0,5 m']]), read: (r) => { h = Number(val(r, 'kn-tushish')); }, end: () => fallTime(h, WORLDS.oy.g)!,
    draw: (c, t) => { const y0 = 262, k = 126, P = CW / 3;
      W.forEach((w, i) => { const g = WORLDS[w].g, x = (i + 0.5) * P + (i ? 0 : 12), y = y0 - (h - fallen(t, h, g)) * k - 15, T = fallTime(h, g)!; cover(c, IMG[w], i * P, 0, P, CH); if (i) { c.fillStyle = '#fff'; c.fillRect(i * P - 1, 0, 2, CH); }
        for (const m of [0, 0.5, 1, 1.5]) { c.strokeStyle = '#ffffff88'; c.lineWidth = 1; c.beginPath(); c.moveTo(i * P + (i ? 6 : 48), y0 - m * k); c.lineTo((i + 1) * P - 6, y0 - m * k); c.stroke(); if (!i) text(c, `${f(m, 1)} m`, 6, y0 - m * k + 5, 13); }
        c.fillStyle = '#0006'; c.beginPath(); c.ellipse(x, y0, 15, 4, 0, 0, 7); c.fill(); c.drawImage(IMG.tosh, x - 18, y - 18, 36, 36); text(c, WORLDS[w].name, x, 22, 16, 'center', true); text(c, `${f(g, w === 'oy' ? 2 : 1)} N/kg`, x, 41, 13, 'center'); if (t >= T) text(c, `${f(T)} s`, x, y0 + 24, 16, 'center', true); }); },
    out: (t) => `Vaqt ${f(t)} s. ` + W.map((w) => `${WORLDS[w].name}: ${t >= fallTime(h, WORLDS[w].g)! ? `${f(fallTime(h, WORLDS[w].g)!)} s da tushdi` : 'havoda'}`).join('; ') + '.' };
}
function gildirak(): Model {
  let d = 0.6; const n = 0.5, T = 6;
  return { tag: 'sirpanishsiz', ask: 'G‘ildirak har 2 sekundda bir marta aylanadi. Teng vaqt ichida velosiped teng yo‘l bosadimi?', opts: ['Ha, har safar bir xil', 'Yo‘q, borgan sari ko‘proq', 'Yo‘q, borgan sari kamroq'], right: 0,
    why: 'Bir aylanishda bosilgan yo‘l g‘ildirak aylanasining uzunligiga teng. Aylanish bir tekis bo‘lsa, belgilar orasi ham teng chiqadi.', ctl: seg('kn-gildirak', 'G‘ildirak diametri', [['0.6', '60 cm'], ['0.4', '40 cm']]), read: (r) => { d = Number(val(r, 'kn-gildirak')); }, end: () => T,
    draw: (c, t) => { cover(c, IMG.yolYer, 0, 0, CW, CH); const k = (CW - 100) / rolled(T, 0.6, n), y = 246, x0 = 50, s = rolled(t, d, n), r = (d / 2) * k, a = 2 * Math.PI * n * t + Math.PI / 2, x = x0 + s * k;
      for (let i = 0; i * 2 <= t + 1e-9; i++) { const m = x0 + rolled(i * 2, d, n) * k; c.fillStyle = '#e11d48'; c.fillRect(m - 2, y, 4, 10); text(c, `${f(rolled(i * 2, d, n))} m`, m, y + 27, 14, 'center', true); text(c, `${i * 2} s`, m, y + 45, 13, 'center'); }
      c.fillStyle = '#0006'; c.beginPath(); c.ellipse(x, y, r * 0.7, 3, 0, 0, 7); c.fill(); spin(c, IMG.velo, x, y - r, (2 * r) / 0.96, a); c.fillStyle = '#e11d48'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + r * Math.cos(a), y - r + r * Math.sin(a), narrow() ? 4 : 6, 0, 7); c.fill(); c.stroke(); text(c, 'Qizil nuqta — g‘ildirakdagi bo‘r belgisi', 12, 26, narrow() ? 13 : 15); },
    out: (t) => `Vaqt ${f(t, 1)} s. Bosilgan yo‘l ${f(rolled(t, d, n))} m, aylanishlar soni ${f(t * n, 1)}.` };
}

export function mountCanvases(): void {
  if (!document.querySelector('[data-kanvas]')) return;
  IMG = { yolYer: load(yolYer), yolOy: load(yolOy), yer: load(mYer), oy: load(mOy), mars: load(mMars), arava: load(arava), gisht: load(gisht), disk: load(disk), velo: load(velo), tosh: load(tosh) };
  document.querySelectorAll<HTMLElement>('[data-kanvas]').forEach((root) => {
    const id = root.dataset.kanvas!, m = ({ itarish: push, tushish: fall, gildirak, ...KN }[id] ?? (() => { throw new Error('animatsiya yo‘q: ' + id); }))(), T = root.dataset.nom ?? '';
    root.innerHTML = `<div class="v3 kn"><div class="v3-head"><b>${T}</b><div class="v3-tags"><span class="v3-tag">${m.tag}</span></div></div><p>${m.ask}</p><div class="opt-list">${m.opts.map((o, i) => `<label><input type="radio" name="kt-${id}" value="${i}"> <span>${o}</span></label>`).join('')}</div>${m.ctl}<canvas width="${CW}" height="${CH}" role="img" aria-label="${T}. Natija pastda matn bilan yoziladi."></canvas><div class="v3-bar"><button type="button" class="v3-btn wide on" data-k="go">▶ Boshlash</button><button type="button" class="v3-btn wide" data-k="stop" disabled>To‘xtatish</button><button type="button" class="v3-btn wide" data-k="reset">↺ Qayta boshlash</button></div><p class="v3-status" data-k="out" role="status"></p><p class="fbk info" data-k="why" hidden></p></div>`;
    const cv = root.querySelector('canvas')!, c = cv.getContext('2d')!, q = <E extends HTMLElement>(k: string) => root.querySelector<E>(`[data-k=${k}]`)!, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0, state: 'tayyor' | 'yuradi' | 'pauza' | 'tugadi' = 'tayyor', last = 0, raf = 0;
    const guess = () => root.querySelector<HTMLInputElement>(`[name="kt-${id}"]:checked`);
    const draw = () => { const dpr = Math.min(devicePixelRatio || 1, 2); CW = Math.max(340, Math.min(720, Math.round(cv.clientWidth) || 720)); const w = Math.round(CW * dpr), h = CH * dpr; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, CW, CH); m.draw(c, t); };
    const ui = () => { const s = q<HTMLButtonElement>('stop'); s.disabled = state !== 'yuradi' && state !== 'pauza'; s.textContent = state === 'pauza' ? 'Davom ettirish' : 'To‘xtatish'; const w = q('why'); w.hidden = state !== 'tugadi'; if (!w.hidden) w.textContent = (Number(guess()!.value) === m.right ? 'Taxminingiz tasdiqlandi. ' : 'Taxminingiz natijaga mos kelmadi. ') + m.why; if (state !== 'tayyor' && state !== 'yuradi') q('out').textContent = m.out(t); };
    const tick = (now: number) => { raf = 0; if (state !== 'yuradi') return; t = Math.min(m.end(), t + (last ? Math.min(0.1, (now - last) / 1000) : 0)); last = now; if (t >= m.end()) state = 'tugadi'; draw(); if (state === 'yuradi') raf = requestAnimationFrame(tick); else ui(); };
    const run = () => { last = 0; if (!raf) raf = requestAnimationFrame(tick); };
    const reset = () => { t = 0; state = 'tayyor'; q('out').textContent = ''; m.read(root); draw(); ui(); };
    q('go').addEventListener('click', () => { if (!guess()) { q('out').textContent = 'Avval taxminingizni tanlang.'; return; } reset(); if (reduced) { t = m.end(); state = 'tugadi'; draw(); ui(); return; } state = 'yuradi'; ui(); run(); });
    q('stop').addEventListener('click', () => { state = state === 'pauza' ? 'yuradi' : 'pauza'; ui(); if (state === 'yuradi') run(); });
    q('reset').addEventListener('click', reset); root.querySelectorAll('.seg input').forEach((i) => i.addEventListener('change', reset)); addEventListener('f6-rasm', () => { if (state !== 'yuradi') draw(); }); for (const i of Object.values(IMG)) i.addEventListener('load', () => { if (state !== 'yuradi') draw(); }); new ResizeObserver(() => { if (state !== 'yuradi') draw(); }).observe(cv); void document.fonts?.ready.then(draw);
    m.read(root); draw(); ui();
  });
}
