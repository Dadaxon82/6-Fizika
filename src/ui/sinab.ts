/** Bosh sahifadagi «Sinab ko‘ring»: laboratoriyaning o‘sha sahnasi va fizik modeli, soddalashtirilgan boshqaruv bilan. */
import { extension, forceAt, settleTime, weight, WORLDS, type WorldId } from '../physics/weight.ts';
import { LabScene, type View } from '../scene/scene.ts';
import { flatSvg } from '../scene/flat.ts';
import type { LoadId } from '../physics/state.ts';
import glb from '../../public/lab.glb';

const f = (n: number, d = 2) => n.toFixed(d).replace('.', ',');
const W = Object.keys(WORLDS) as WorldId[], T_MAX = 4;
const COLOR: Record<WorldId, string> = { yer: '#3b82f6', oy: '#d97706', mars: '#e11d48' };
const HTML = `<div class="v3"><div class="v3-head"><b>Prujinali dinamometr: Yer, Oy, Mars</b><div class="v3-tags"><span class="v3-tag">ideal prujina</span><span class="v3-tag">havo qarshiligi yo‘q</span></div></div>
<div class="v3-grid"><div class="v3-stage" id="sn-stage" tabindex="0" role="application" aria-label="3D model. Strelkalar kamerani buradi, plus va minus yaqinlashtiradi."><p class="v3-nogl" id="sn-wait">3D model yuklanmoqda…</p><div class="flat" id="sn-flat" hidden></div><div class="v3-cam"><button type="button" class="v3-btn" data-key="-" aria-label="Uzoqlashtirish">−</button><button type="button" class="v3-btn" data-key="+" aria-label="Yaqinlashtirish">+</button><button type="button" class="v3-btn" data-key="0" aria-label="Boshlang‘ich ko‘rinish">⟲</button></div></div>
<div class="v3-side"><div class="v3-ctl"><fieldset class="seg"><legend>Joy</legend>${W.map((w, i) => `<label><input type="radio" name="sn-world" value="${w}"${i ? '' : ' checked'}><span>${WORLDS[w].name}</span></label>`).join('')}</fieldset><div class="v3-row"><label for="sn-m"><span>Yuk massasi</span> <output id="sn-mo"></output></label><input id="sn-m" type="range" min="100" max="400" step="100" value="300"></div></div>
<div class="v3-read"><span>Massa</span><b id="sn-r-m"></b><span>1 kg ga ta’sir qiluvchi kuch</span><b id="sn-r-g"></b><span>Og‘irlik</span><b id="sn-r-p"></b><span>Prujina cho‘zilishi</span><b id="sn-r-x"></b></div>
<div class="v3-bar"><button type="button" class="v3-btn wide on" id="sn-go">▶ Boshlash</button><button type="button" class="v3-btn wide" id="sn-reset">↺ Qayta boshlash</button></div></div></div>
<svg class="v3-graph" id="sn-graph" viewBox="0 0 460 260" role="img" aria-label="Dinamometr ko‘rsatkichining vaqtga bog‘lanish grafigi"></svg><svg class="v3-inset" id="sn-bars" viewBox="0 0 330 260" role="img" aria-label="Shu yukning Yer, Oy va Marsdagi og‘irligi"></svg></div>`;

export function mountSinab(root: HTMLElement): void {
  root.innerHTML = HTML;
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const stage = $('#sn-stage'), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let world: WorldId = 'yer', load: LoadId = 3, t = 0, state: 'tayyor' | 'yuradi' | 'tinch' = 'tayyor', scene: LabScene | null = null, flat = false;
  const mass = () => Number(load) / 10, end = () => Math.max(settleTime(mass(), WORLDS[world].g), 0.5);
  const now = () => (state === 'tayyor' ? 0 : state === 'tinch' ? weight(mass(), WORLDS[world].g) : forceAt(t, mass(), WORLDS[world].g));
  const view = (): View => ({ mode: 'dinamometr', mounted: true, shownN: now(), zeroScrew: 0, load, loaded: state !== 'tayyor', world, tilt: 0, etalon: 0 });

  const X = (s: number) => 52 + s * 96, Y = (n: number) => 218 - n * 40;
  function draw(): void {
    const g = WORLDS[world].g, p = now();
    $('#sn-mo').textContent = `${Number(load) * 100} g`; $('#sn-r-m').textContent = `${f(mass(), 1)} kg`; $('#sn-r-g').textContent = `${f(g, world === 'oy' ? 2 : 1)} N`;
    $('#sn-r-p').textContent = `${f(p)} N`; $('#sn-r-x').textContent = `${f(extension(Math.max(0, p)).metres * 1000, 0)} mm`;
    let s = ''; for (let i = 0; i <= 4; i++) s += `<path d="M52 ${Y(i)}H436" class="gl"/><text x="44" y="${Y(i) + 4}" text-anchor="end">${i}</text><path d="M${X(i)} 58V218" class="gl"/><text x="${X(i)}" y="236" text-anchor="middle">${i}</text>`;
    s += `<text x="16" y="24">P, N</text><text x="436" y="254" text-anchor="end">t, s</text>`;
    if (state !== 'tayyor') { const to = state === 'tinch' ? T_MAX : Math.min(t, T_MAX); let d = ''; for (let k = 0; k <= to + 1e-9; k += 0.02) d += `${d ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(k > end() ? weight(mass(), g) : forceAt(k, mass(), g)).toFixed(1)}`; s += `<path d="${d}" fill="none" stroke="${COLOR[world]}" stroke-width="2.4"/>`; }
    $('#sn-graph').innerHTML = s;
    $('#sn-bars').innerHTML = W.map((w, i) => { const v = weight(mass(), WORLDS[w].g), x = 40 + i * 95; return `<rect x="${x}" y="${218 - v * 40}" width="60" height="${v * 40}" rx="5" fill="${COLOR[w]}" opacity="${w === world ? 1 : 0.45}"/><text x="${x + 30}" y="${210 - v * 40}" text-anchor="middle">${f(v)} N</text><text x="${x + 30}" y="240" text-anchor="middle">${WORLDS[w].name}</text>`; }).join('') + '<path d="M24 218H310" class="ax"/>';
    if (flat) $('#sn-flat').innerHTML = flatSvg(view());
  }
  const start = () => { t = 0; state = reduced ? 'tinch' : 'yuradi'; draw(); };
  root.querySelectorAll<HTMLInputElement>('[name=sn-world]').forEach((i) => i.addEventListener('change', () => { world = i.value as WorldId; if (state !== 'tayyor') start(); else draw(); }));
  $<HTMLInputElement>('#sn-m').addEventListener('input', (e) => { load = (Number((e.target as HTMLInputElement).value) / 100) as LoadId; if (state !== 'tayyor') start(); else draw(); });
  $('#sn-go').addEventListener('click', start); $('#sn-reset').addEventListener('click', () => { t = 0; state = 'tayyor'; scene?.shot('umumiy'); draw(); });
  root.querySelectorAll<HTMLElement>('[data-key]').forEach((b) => b.addEventListener('click', () => scene?.key(b.dataset.key!)));
  stage.addEventListener('keydown', (e) => { if (e.target === stage && scene?.key(e.key)) e.preventDefault(); });

  let last = 0, seen = false, raf = 0, frames = 0, slow = 0;
  const tick = (ms: number) => {
    raf = 0; const dt = Math.min(0.25, last ? (ms - last) / 1000 : 0); last = ms;
    if (state === 'yuradi') { t += dt; if (t >= Math.max(end(), T_MAX)) state = 'tinch'; draw(); }
    if (!flat) scene?.update(view(), dt);
    if (scene && frames < 90) { frames++; if (dt > 0.045) slow++; if (frames === 90 && slow > 60) scene.setQuality(true); }
    if (seen) raf = requestAnimationFrame(tick);
  };
  const boot = async () => {
    try { if (new URLSearchParams(location.search).has('2d')) throw new Error('2D'); scene = await LabScene.create(stage, glb); scene.onPick = () => start(); }
    catch { flat = true; stage.classList.add('is-flat'); $('#sn-flat').hidden = false; $('.v3-cam').hidden = true; }
    $('#sn-wait').remove(); draw(); Object.assign(window, { __sinab: { probe: () => scene?.probe(), view } });
  };
  let booted = false; const io = new IntersectionObserver((x) => { seen = x[x.length - 1].isIntersecting; if (seen && !booted) { booted = true; void boot(); } if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { rootMargin: '200px' }); io.observe(root);
  new ResizeObserver(() => scene?.resize()).observe(stage);
  draw();
}
