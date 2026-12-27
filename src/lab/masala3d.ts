/** Masala sahnalari uchun bitta umumiy WebGL chizgich: sahifada bir vaqtda faqat bitta sahna ishlaydi, qolganlari surat holatida turadi. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ayt, jimmi, matni, uzunligi, type Oqim } from '../ovoz/gapir.ts';
import { T, soz, uchTil, type Tarjimon, type Uch } from '../ui/uch.ts';
import { Kit } from './kit.ts';
import { SAHNA71 } from './masala71.ts';
import { SAHNA11, YOZUV11 } from './masala11.ts';
import { SAHNA12, YOZUV12 } from './masala12.ts';
import { SAHNA21, YOZUV21 } from './masala21.ts';
import { SAHNA22, YOZUV22 } from './masala22.ts';
import { SAHNA23, YOZUV23 } from './masala23.ts';
import { SAHNA24, YOZUV24 } from './masala24.ts';
import { SAHNA31, YOZUV31 } from './masala31.ts';
import { SAHNA32, YOZUV32 } from './masala32.ts';
import { SAHNA33, YOZUV33 } from './masala33.ts';
import { SAHNA34, YOZUV34 } from './masala34.ts';
import { SAHNA35, YOZUV35 } from './masala35.ts';
import { SAHNA36, YOZUV36 } from './masala36.ts';
import { SAHNA41, YOZUV41 } from './masala41.ts';
import { SAHNA42, YOZUV42 } from './masala42.ts';
import { SAHNA43, YOZUV43 } from './masala43.ts';
import { SAHNA44, YOZUV44 } from './masala44.ts';
import { SAHNA51, YOZUV51 } from './masala51.ts';
import { SAHNA52, YOZUV52 } from './masala52.ts';
import { SAHNA53, YOZUV53 } from './masala53.ts';
import { SAHNA61, YOZUV61 } from './masala61.ts';
import { SAHNA62, YOZUV62 } from './masala62.ts';
import { SAHNA72, YOZUV72 } from './masala72.ts';
import { SAHNA73, YOZUV73 } from './masala73.ts';
import { SAHNA74, YOZUV74 } from './masala74.ts';
import { SAHNA81, YOZUV81 } from './masala81.ts';
import { SAHNA82, YOZUV82 } from './masala82.ts';
import { SAHNA83, YOZUV83 } from './masala83.ts';
import { SAHNA84, YOZUV84 } from './masala84.ts';
import { SAHNA91, YOZUV91 } from './masala91.ts';
import { SAHNA92, YOZUV92 } from './masala92.ts';
import { SAHNA93, YOZUV93 } from './masala93.ts';
import { SAHNA101, YOZUV101 } from './masala101.ts';
import { SAHNA102, YOZUV102 } from './masala102.ts';
import { SAHNA103, YOZUV103 } from './masala103.ts';
import { SAHNA104, YOZUV104 } from './masala104.ts';
import { SAHNA105, YOZUV105 } from './masala105.ts';
import { SAHNA111, YOZUV111 } from './masala111.ts';
import { SAHNA112, YOZUV112 } from './masala112.ts';
import { SAHNA113, YOZUV113 } from './masala113.ts';
type V3 = [number, number, number];
export interface MasalaSahna { kadr: [number, V3, V3][]; davr: number; alt: Uch; quri: (k: Kit) => (q: number, t: number) => void }
export const SAHNALAR: Record<string, MasalaSahna> = { ...SAHNA71, ...SAHNA11, ...SAHNA12, ...SAHNA21, ...SAHNA22, ...SAHNA23, ...SAHNA24, ...SAHNA31, ...SAHNA32, ...SAHNA33, ...SAHNA34, ...SAHNA35, ...SAHNA36, ...SAHNA41, ...SAHNA42, ...SAHNA43, ...SAHNA44, ...SAHNA51, ...SAHNA52, ...SAHNA53, ...SAHNA61, ...SAHNA62, ...SAHNA72, ...SAHNA73, ...SAHNA74, ...SAHNA81, ...SAHNA82, ...SAHNA83, ...SAHNA84, ...SAHNA91, ...SAHNA92, ...SAHNA93, ...SAHNA101, ...SAHNA102, ...SAHNA103, ...SAHNA104, ...SAHNA105, ...SAHNA111, ...SAHNA112, ...SAHNA113 };
const JOY: Record<string, Uch> = { Toshkent: ['Toshkent', 'Ташкент', 'Tashkent'], Oy: ['Oy', 'Луна', 'Moon'], ...YOZUV11, ...YOZUV12, ...YOZUV21, ...YOZUV22, ...YOZUV23, ...YOZUV24, ...YOZUV31, ...YOZUV32, ...YOZUV33, ...YOZUV34, ...YOZUV35, ...YOZUV36, ...YOZUV41, ...YOZUV42, ...YOZUV43, ...YOZUV44, ...YOZUV51, ...YOZUV52, ...YOZUV53, ...YOZUV61, ...YOZUV62, ...YOZUV72, ...YOZUV73, ...YOZUV74, ...YOZUV81, ...YOZUV82, ...YOZUV83, ...YOZUV84, ...YOZUV91, ...YOZUV92, ...YOZUV93, ...YOZUV101, ...YOZUV102, ...YOZUV103, ...YOZUV104, ...YOZUV105, ...YOZUV111, ...YOZUV112, ...YOZUV113 };
const kam = matchMedia('(prefers-reduced-motion: reduce)');

class Chizgich {
  r: THREE.WebGLRenderer; cam = new THREE.PerspectiveCamera(34, 1.6, 0.02, 40); c: OrbitControls; env: THREE.Texture; kit: Kit | null = null; yangila: ((q: number, t: number) => void) | null = null; erkin = false; private S: MasalaSahna | null = null; private a = new THREE.Vector3(); private b = new THREE.Vector3();
  constructor() {
    const r = (this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })); r.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.95; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const p = new THREE.PMREMGenerator(r); this.env = p.fromScene(new RoomEnvironment(), 0.03).texture; p.dispose(); r.domElement.setAttribute('aria-hidden', 'true'); r.domElement.style.touchAction = 'pan-y pinch-zoom';
    const c = (this.c = new OrbitControls(this.cam, r.domElement)); c.enablePan = false; c.enableDamping = !kam.matches; c.maxPolarAngle = 1.55; c.addEventListener('start', () => { this.erkin = true; });
  }
  och(S: MasalaSahna, host: HTMLElement, t: Tarjimon): void { this.yop(); const k = (this.kit = new Kit()), s = k.scene;
    // sahnadagi yozuvlar tanlangan tilda: birlik, o‘nli belgi va joy nomlari
    k.tilda((x) => x.split(': ').map((q) => (JOY[q] ? t(JOY[q]) : uchTil(host) ? soz(q) : q)).join(': ')); s.background = new THREE.Color(0xaeb6b8); s.environment = this.env; s.environmentIntensity = 0.55; const q = new THREE.DirectionalLight(0xfff1dd, 2.5); q.position.set(-1.4, 2.3, 1.8); q.castShadow = true; q.shadow.mapSize.set(1024, 1024); q.shadow.bias = -0.0004; q.shadow.normalBias = 0.002; q.shadow.radius = 4; Object.assign(q.shadow.camera, { left: -1.8, right: 1.8, top: 1.9, bottom: -1.5, near: 0.2, far: 8 }); s.add(q, q.target); this.S = S; this.erkin = false; this.yangila = S.quri(k); host.prepend(this.r.domElement); this.olcham(host); }
  yop(): void { const s = this.kit?.scene; if (!s) return; s.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) { for (const v of Object.values(x)) if (v instanceof THREE.Texture && v !== this.env) v.dispose(); x.dispose(); } }); if (s.background instanceof THREE.Texture) s.background.dispose(); this.kit = null; this.yangila = null; }
  olcham(h: HTMLElement): void { const w = h.clientWidth, b = h.clientHeight; if (!w || !b) return; this.r.setSize(w, b); this.cam.aspect = w / b; this.cam.updateProjectionMatrix(); this.c.minDistance = 0.2; this.c.maxDistance = 6; }
  kadr(q: number): void { if (this.erkin) return; const K = this.S!.kadr; let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++; const [q0, d0, g0] = K[i], [q1, d1, g1] = K[Math.min(K.length - 1, i + 1)], x = q1 > q0 ? Math.max(0, Math.min(1, (q - q0) / (q1 - q0))) : 0, e = x * x * (3 - 2 * x); this.b.set(...g0).lerp(this.a.set(...g1), e); this.c.target.copy(this.b); this.cam.position.set(...d0).lerp(this.a.set(...d1), e); if (this.cam.aspect < 1.3) this.cam.position.sub(this.b).multiplyScalar(Math.min(1.5, 1.3 / this.cam.aspect)).add(this.b); }
  chiz(q: number, t: number): void { this.yangila!(q, t); this.kadr(q); this.c.update(); this.r.render(this.kit!.scene, this.cam); }
}
let C: Chizgich | null = null, singan = false, faol: Sahifacha | null = null;

class Sahifacha {
  private q = 0; private t = 0; private oldin = 0; private raf = 0; private yur = false; private oqim: Oqim | null = null; private S: MasalaSahna; private st: HTMLElement; private L; private tr; private kalit: string; kor = 0;
  constructor(private el: HTMLElement) {
    const kod = el.dataset.sahna!; this.S = SAHNALAR[kod]; this.kalit = el.dataset.ovoz!; this.L = uchTil(el); const t = (this.tr = T(el));
    el.dataset.tayyor = ''; el.innerHTML = `<div class="ms-st" tabindex="0" role="img" aria-label="${t(this.S.alt)}"><img src="sahna-${kod}.jpg" alt="" loading="lazy" width="960" height="540"></div><p class="ms-sub" aria-live="polite" hidden></p><div class="ms-b"><button type="button" class="primary" data-ayt>${t('🔊 Ovozli shartni tinglash', '🔊 Прослушать условие', '🔊 Listen to the problem')}</button><button type="button" class="secondary" data-pz hidden></button><button type="button" class="secondary" data-qayta>${t('↻ Animatsiya', '↻ Анимация', '↻ Animation')}</button><span class="ms-u muted" role="status"></span></div>`;
    this.st = el.querySelector('.ms-st')!; const b = (s: string) => el.querySelector<HTMLButtonElement>(s)!;
    b('[data-ayt]').addEventListener('click', () => this.gapir()); b('[data-qayta]').addEventListener('click', () => { this.oqim?.tugat(false); this.och(); this.boshla(); });
    b('[data-pz]').addEventListener('click', () => { const o = this.oqim; if (!o) return; if (o.toxtagan) o.davom(); else o.pauza(); this.pz(); });
    this.st.addEventListener('keydown', (e) => { if (faol !== this || !C) return; const s = new THREE.Spherical().setFromVector3(C.cam.position.clone().sub(C.c.target)); if (e.key === 'ArrowLeft') s.theta -= 0.15; else if (e.key === 'ArrowRight') s.theta += 0.15; else if (e.key === '+' || e.key === '=') s.radius *= 0.88; else if (e.key === '-') s.radius *= 1.13; else if (e.key === '0') { C.erkin = false; this.uygot(); return; } else return; e.preventDefault(); C.erkin = true; C.cam.position.setFromSpherical(s).add(C.c.target); this.uygot(); });
  }
  private pz(): void { const b = this.el.querySelector<HTMLButtonElement>('[data-pz]')!, o = this.oqim; b.hidden = !o; if (o) b.textContent = o.toxtagan ? this.tr('▶ Davom ettirish', '▶ Продолжить', '▶ Resume') : this.tr('❚❚ Pauza', '❚❚ Пауза', '❚❚ Pause'); }
  och(): boolean {
    if (faol === this) return true; if (singan) return false; faol?.yop();
    try { C ??= new Chizgich(); C.och(this.S, this.st, this.tr); } catch { singan = true; this.el.querySelector('.ms-u')!.textContent = this.tr('3D ochilmadi, o‘rniga surat ko‘rsatilmoqda.', '3D не открылось, показано изображение.', '3D is not available, a picture is shown instead.'); return false; }
    faol = this; this.st.classList.add('yoq'); this.q = kam.matches ? 1 : 0; this.uygot(); return true;
  }
  /** Boshqa sahna ochilganda: oxirgi kadr surat bo‘lib qoladi. */
  yop(): void { this.oqim?.tugat(false); this.yur = false; cancelAnimationFrame(this.raf); this.raf = 0; if (C?.kit) { C.chiz(this.q, this.t); const i = this.st.querySelector('img')!; i.src = C.r.domElement.toDataURL('image/jpeg', 0.85); C.r.domElement.remove(); C.yop(); } this.st.classList.remove('yoq'); if (faol === this) faol = null; }
  boshla(): void { if (kam.matches) { this.q = 1; this.uygot(); return; } this.q = 0; this.yur = true; if (C) C.erkin = false; this.uygot(); }
  gapir(): void {
    this.och(); if (C && faol === this) C.erkin = false; const sub = this.el.querySelector<HTMLElement>('.ms-sub')!, u = this.el.querySelector('.ms-u')!; sub.hidden = false; this.yur = false; this.q = 0; u.textContent = '';
    const o = ayt(this.kalit, this.L, { gap: (m) => { sub.textContent = m; }, ulush: (q) => { if (!kam.matches) this.q = q; this.uygot(); }, usul: (x) => { u.textContent = x === 'yozuv' ? '' : x === 'brauzer' ? this.tr('Brauzer ovozi', 'Голос браузера', 'Browser voice') : jimmi() ? this.tr('Ovoz o‘chirilgan, matn ko‘rsatilmoqda', 'Звук выключен, показан текст', 'Sound is off, text only') : this.tr('Bu qurilmada ovoz ochilmadi, matn ko‘rsatilmoqda', 'Звук на этом устройстве не открылся, показан текст', 'Sound is not available here, text only'); }, tugadi: () => { this.oqim = null; this.pz(); sub.textContent = matni(this.kalit, this.L); this.q = Math.max(this.q, 0.999); } });
    this.oqim = o; this.pz();
  }
  uygot(): void { if (!this.raf && faol === this) { this.oldin = 0; this.raf = requestAnimationFrame(this.kadr); } }
  private kadr = (n: number): void => { this.raf = 0; if (faol !== this || !C) return; const dt = this.oldin ? Math.min(0.1, (n - this.oldin) / 1000) : 0; this.oldin = n; this.t += dt; if (this.yur) { this.q = Math.min(1, this.q + dt / this.davr()); if (this.q >= 1) this.yur = false; } C.chiz(this.q, this.t); if (this.kor > 0.05 && !document.hidden) this.raf = requestAnimationFrame(this.kadr); };
  private davr(): number { return Math.max(this.S.davr, uzunligi(this.kalit, this.L)); }
  olcham(): void { if (faol === this) { C?.olcham(this.st); this.uygot(); } }
  get holat() { return { q: this.q, faol: faol === this }; }
  /** Sinov: berilgan ulushdagi kadrni chizib, surat qaytaradi. */
  surat(q: number, w = 960, h = 540): string { this.och(); this.yur = false; this.q = q; C!.erkin = false; C!.r.setPixelRatio(1); C!.r.setSize(w, h, false); C!.cam.aspect = w / h; C!.cam.updateProjectionMatrix(); C!.chiz(q, 1); return C!.r.domElement.toDataURL('image/jpeg', 0.86); }
}
export function mountMasala3d(): void {
  const E = [...document.querySelectorAll<HTMLElement>('[data-sahna]')].filter((e) => SAHNALAR[e.dataset.sahna!]); if (!E.length) return; const M = new Map(E.map((e) => [e, new Sahifacha(e)])); let kut = 0;
  const io = new IntersectionObserver((x) => { for (const e of x) { const s = M.get(e.target as HTMLElement)!; s.kor = e.isIntersecting ? e.intersectionRatio : 0; if (s.kor > 0.05) s.uygot(); } clearTimeout(kut); kut = window.setTimeout(() => { const y = [...M.values()].reduce((a, b) => (b.kor > a.kor ? b : a)); if (y.kor > 0.6 && !y.holat.faol && !band()) { if (y.och()) y.boshla(); } }, 350); }, { threshold: [0, 0.06, 0.3, 0.6, 0.9] });
  const band = () => !!faol && faol.kor > 0.6; const ro = new ResizeObserver((x) => x.forEach((e) => M.get((e.target as HTMLElement).closest<HTMLElement>('[data-sahna]')!)?.olcham()));
  E.forEach((e) => { const s = e.querySelector('.ms-st')!; io.observe(s); ro.observe(s); }); 
  // IntersectionObserver nishoni .ms-st, xaritadagi kalit esa tashqi element
  E.forEach((e) => M.set(e.querySelector<HTMLElement>('.ms-st')!, M.get(e)!));
  Object.assign(window, { __sahna: Object.fromEntries(E.map((e) => [e.dataset.sahna!, M.get(e)!])) });
}
