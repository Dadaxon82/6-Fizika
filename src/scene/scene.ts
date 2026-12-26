import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SPRING_K, type WorldId } from '../physics/weight.ts';
import type { LoadId } from '../physics/state.ts';

/** GLB ichida boshqariladigan qismlar. Birortasi topilmasa, 3D sahna ochilmaydi va 2D rejim ishga tushadi. */
export const REQUIRED = ['Dinamometr', 'Nol_vinti', 'D_prujina', 'Osma', 'Yuk_nuqtasi', 'Yuk_1', 'Yuk_1_tepa', 'Yuk_2', 'Yuk_3', 'Yuk_4', 'Tosh', 'Tosh_tepa',
  'Etalon_1', 'Etalon_2', 'Etalon_3', 'Etalon_4', 'Etalon_50', 'Shayin', 'Palla_chap', 'Palla_ong', 'Palla_chap_ust', 'Palla_ong_ust', 'Oyna_manzara'];

export interface View { mode: 'dinamometr' | 'tarozi'; mounted: boolean; shownN: number; zeroScrew: number; load: LoadId; loaded: boolean; world: WorldId; tilt: number; etalon: number }
export type Shot = 'umumiy' | 'shkala' | 'tarozi';
const DISK_H = 0.0122, HANGER_BASE = 0.01;
const SHOTS: Record<Shot, [THREE.Vector3Tuple, THREE.Vector3Tuple]> = {
  umumiy: [[0.0, 0.53, 1.3], [0.155, 0.27, 0]], shkala: [[0.05, 0.455, 0.29], [0.06, 0.455, 0]], tarozi: [[0.42, 0.33, 0.72], [0.455, 0.19, -0.03]],
};

function windowTexture(w: WorldId): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 624; const x = c.getContext('2d')!;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const grad = (stops: [number, string][], y0: number, y1: number) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; };
  const hills = (base: number, amp: number, fill: string) => {
    const p = [rnd() * 6, rnd() * 6, rnd() * 6]; x.fillStyle = fill; x.beginPath(); x.moveTo(0, 624);
    for (let i = 0; i <= 1024; i += 4) x.lineTo(i, base - amp * (0.5 * Math.sin(i / 170 + p[0]) + 0.3 * Math.sin(i / 71 + p[1]) + 0.12 * Math.sin(i / 23 + p[2])));
    x.lineTo(1024, 624); x.fill();
  };
  if (w === 'yer') {
    grad([[0, '#5b9bd8'], [1, '#d9ecf8']], 0, 460); x.fillRect(0, 0, 1024, 624);
    for (let i = 0; i < 26; i++) { const a = rnd() * 1024, b = 70 + rnd() * 150, r = 30 + rnd() * 60, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
    hills(400, 70, '#8fa9b8'); hills(450, 45, '#7c9a78'); hills(520, 26, '#5c8250');
  } else if (w === 'oy') {
    x.fillStyle = '#020308'; x.fillRect(0, 0, 1024, 624);
    const g = x.createRadialGradient(700, 130, 4, 712, 140, 46); g.addColorStop(0, '#cfe7ff'); g.addColorStop(0.5, '#3f7fc4'); g.addColorStop(1, '#0a2347'); x.fillStyle = g; x.beginPath(); x.arc(712, 140, 40, 0, 7); x.fill();
    hills(400, 60, '#77777a'); grad([[0, '#a5a5a5'], [1, '#6a6a6a']], 440, 624); x.fillRect(0, 440, 1024, 184);
    for (let i = 0; i < 60; i++) { const y = 450 + rnd() * 170, k = (y - 430) / 190, a = rnd() * 1024, r = (6 + rnd() * 34) * k; x.fillStyle = 'rgba(40,40,42,.35)'; x.beginPath(); x.ellipse(a, y, r, r * 0.3, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(225,225,225,.3)'; x.beginPath(); x.ellipse(a, y + r * 0.12, r * 0.9, r * 0.22, 0, 0, 7); x.fill(); }
  } else {
    grad([[0, '#b98f6f'], [1, '#e8c9a3']], 0, 450); x.fillRect(0, 0, 1024, 624); hills(400, 80, '#a5694a'); hills(460, 34, '#955539'); hills(530, 18, '#824429');
    for (let i = 0; i < 90; i++) { const y = 540 + rnd() * 80, r = 2 + rnd() * 9 * ((y - 520) / 90); x.fillStyle = i % 2 ? '#5f3322' : '#a0593b'; x.beginPath(); x.ellipse(rnd() * 1024, y, r, r * 0.6, 0, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t;
}

export class LabScene {
  private renderer: THREE.WebGLRenderer; private scene = new THREE.Scene(); private camera = new THREE.PerspectiveCamera(33, 1.6, 0.02, 20);
  private controls: OrbitControls; private n: Record<string, THREE.Object3D> = {}; private home = new Map<string, THREE.Vector3>();
  private hang = new THREE.Vector3(); private mountK = 0; private osmaY = 0; private spring!: THREE.Mesh; private windows = new Map<WorldId, THREE.Texture>();
  private world: WorldId | null = null; private from: THREE.Vector3[] = []; private to: THREE.Vector3[] = []; private camT = 1; private sun = new THREE.DirectionalLight(0xfff1dd, 2.3);
  private place = new Map<string, THREE.Vector3>(); private tilt = 0;
  /** «Shkala» ko‘rinishida ko‘z sathi ko‘rsatkichga ergashadi: paralaks xatosi bo‘lmasin. */
  private eye: number | null = null;
  onPick: (what: string) => void = () => {};
  readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private constructor(private host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const r = this.renderer; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.86; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; this.scene.environmentIntensity = 0.5; this.scene.background = new THREE.Color(0xaeb6b8);
    this.sun.position.set(-1.1, 1.75, 1.35); this.sun.target.position.set(0.15, 0.1, 0); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.0012; this.sun.shadow.radius = 4;
    Object.assign(this.sun.shadow.camera, { left: -0.85, right: 0.85, top: 0.8, bottom: -0.8, near: 0.3, far: 5 }); this.scene.add(this.sun, this.sun.target);
    r.domElement.setAttribute('aria-hidden', 'true'); host.prepend(r.domElement);
    this.controls = new OrbitControls(this.camera, r.domElement); const c = this.controls; c.enableDamping = !this.reduced; c.minDistance = 0.12; c.maxDistance = 1.6; c.maxPolarAngle = 1.62; c.minAzimuthAngle = -1.35; c.maxAzimuthAngle = 1.35; c.enablePan = false;
    c.addEventListener('start', () => { this.camT = 1; });
    r.domElement.style.touchAction = 'pan-y pinch-zoom';
    let down: [number, number] = [0, 0]; r.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    r.domElement.addEventListener('pointerup', (e) => { if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) this.pick(e); });
    this.shot('umumiy', true); this.resize();
  }

  static async create(host: HTMLElement, glb: Uint8Array): Promise<LabScene> {
    const s = new LabScene(host);
    try {
      // Teksturalarni <img> orqali ochish: ayrim muhitlar blob: manzilga fetch qilishni taqiqlaydi.
      const w = window as unknown as Record<string, unknown>, keep = w.createImageBitmap; w.createImageBitmap = undefined;
      let gltf; try { gltf = await new GLTFLoader().parseAsync(glb.slice().buffer, ''); } finally { w.createImageBitmap = keep; }
      s.setup(gltf.scene); return s;
    } catch (e) { s.dispose(); throw e; }
  }

  private setup(root: THREE.Group): void {
    root.traverse((o) => {
      this.n[o.name] = o;
      if (!(o instanceof THREE.Mesh)) return;
      const m = o.material as THREE.MeshStandardMaterial; o.castShadow = o.receiveShadow = true;
      if (m.map) m.map.anisotropy = 8;
      if (m.name === 'Shaffof_quvur') { m.depthWrite = false; m.envMapIntensity = 0.6; o.castShadow = o.receiveShadow = false; o.renderOrder = 2; }
      if (m.name === 'Oyna_manzara' || m.name === 'Devor') o.castShadow = false;
    });
    const missing = REQUIRED.filter((k) => !this.n[k]);
    if (missing.length) throw new Error('GLB faylida qismlar yetishmayapti: ' + missing.join(', '));
    this.scene.add(root); this.spring = this.n.D_prujina as THREE.Mesh; this.spring.frustumCulled = false;
    this.hang.copy(this.n.Dinamometr.position); this.osmaY = this.n.Osma.position.y;
    for (const k of ['Yuk_1', 'Yuk_2', 'Yuk_3', 'Yuk_4', 'Tosh', 'Etalon_1', 'Etalon_2', 'Etalon_3', 'Etalon_4', 'Etalon_50']) { this.home.set(k, this.n[k].position.clone()); this.place.set(k, this.n[k].position.clone()); }
  }

  shot(s: Shot, instant = false): void {
    this.eye = s === 'shkala' ? SHOTS.shkala[1][1] : null;
    const [p, t] = SHOTS[s]; const tp = new THREE.Vector3(...p), tt = new THREE.Vector3(...t);
    if (s !== 'shkala') { const k = Math.max(1, 1.45 / this.camera.aspect); tp.sub(tt).multiplyScalar(k).add(tt); }
    this.from = [this.camera.position.clone(), this.controls.target.clone()]; this.to = [tp, tt]; this.camT = 0;
    if (instant || this.reduced) { this.camera.position.copy(tp); this.controls.target.copy(tt); this.camT = 1; this.controls.update(); }
  }
  /** Klaviatura: kamera burilishi va masshtabi. Tajriba parametrlariga tegmaydi. */
  key(k: string): boolean {
    const o = this.camera.position.clone().sub(this.controls.target), s = new THREE.Spherical().setFromVector3(o);
    if (k === 'ArrowLeft') s.theta -= 0.12; else if (k === 'ArrowRight') s.theta += 0.12; else if (k === 'ArrowUp') s.phi -= 0.08; else if (k === 'ArrowDown') s.phi += 0.08;
    else if (k === '+' || k === '=') s.radius *= 0.88; else if (k === '-') s.radius *= 1.13; else if (k === '0') { this.shot('umumiy'); return true; } else return false;
    s.theta = THREE.MathUtils.clamp(s.theta, -1.35, 1.35); s.phi = THREE.MathUtils.clamp(s.phi, 0.25, 1.62); s.radius = THREE.MathUtils.clamp(s.radius, 0.12, 1.6);
    this.camT = 1; this.camera.position.copy(this.controls.target).add(o.setFromSpherical(s)); return true;
  }
  setQuality(low: boolean): void {
    this.renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2)); this.sun.shadow.mapSize.setScalar(low ? 1024 : 2048); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; this.resize();
  }
  private pick(e: PointerEvent): void {
    const b = this.renderer.domElement.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.params.Line = { threshold: 0.01 };
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.camera);
    let o: THREE.Object3D | null = ray.intersectObjects(this.scene.children, true)[0]?.object ?? null;
    while (o) { if (/^(Dinamometr|Yuk_[1-4]|Tosh|Tarozi)$/.test(o.name)) { this.onPick(o.name); return; } o = o.parent; }
  }

  update(v: View, dt: number): void {
    const ease = this.reduced ? 1 : 1 - Math.exp(-dt * 7);
    if (this.camT < 1) { this.camT = Math.min(1, this.camT + dt / 0.9); const k = this.camT * this.camT * (3 - 2 * this.camT); this.camera.position.lerpVectors(this.from[0], this.to[0], k); this.controls.target.lerpVectors(this.from[1], this.to[1], k); }
    if (this.world !== v.world) {
      this.world = v.world; if (!this.windows.has(v.world)) this.windows.set(v.world, windowTexture(v.world));
      const m = (this.n.Oyna_manzara as THREE.Mesh).material as THREE.MeshStandardMaterial; const t = this.windows.get(v.world)!;
      m.color.set(0); m.emissive.set(0xffffff); m.emissiveMap = t; m.emissiveIntensity = 1; m.needsUpdate = true;
    }
    // Dinamometr: stolda yotgan holatdan shtativga
    this.mountK += ((v.mounted ? 1 : 0) - this.mountK) * ease; if (Math.abs((v.mounted ? 1 : 0) - this.mountK) < 0.001) this.mountK = v.mounted ? 1 : 0;
    const d = this.n.Dinamometr, k = this.mountK, up = Math.sin(k * Math.PI) * 0.12;
    d.position.set(THREE.MathUtils.lerp(-0.27, this.hang.x, k), THREE.MathUtils.lerp(0.0135, this.hang.y, k) + up, THREE.MathUtils.lerp(0.13, this.hang.z, k)); d.rotation.set(0, 0, (1 - k) * (Math.PI / 2));
    const ext = v.shownN / SPRING_K; this.n.Osma.position.y = this.osmaY - ext; this.spring.morphTargetInfluences![0] = ext / 0.1; this.n.Nol_vinti.rotation.y = v.zeroScrew * 25;
    // Tarozi
    this.tilt += (v.tilt - this.tilt) * (this.reduced ? 1 : 1 - Math.exp(-dt * 3)); const a = THREE.MathUtils.degToRad(this.tilt);
    this.n.Shayin.rotation.z = a; this.n.Palla_chap.rotation.z = this.n.Palla_ong.rotation.z = -a;
    this.scene.updateMatrixWorld(true);
    // Yuklar: stolda, ilgakda yoki pallada
    const target = new Map<string, THREE.Vector3>(), P = (name: string) => this.n[name].getWorldPosition(new THREE.Vector3());
    if (v.load !== 0 && v.loaded) {
      const key = v.load === 'tosh' ? 'Tosh' : 'Yuk_1', base = v.mode === 'tarozi' ? P('Palla_chap_ust') : P('Yuk_nuqtasi').sub(this.n[key + '_tepa'].position);
      target.set(key, base); if (v.load !== 'tosh') for (let i = 2; i <= v.load; i++) target.set('Yuk_' + i, base.clone().add(new THREE.Vector3(0, HANGER_BASE + (i - 2) * DISK_H, 0)));
    }
    if (v.mode === 'tarozi') { const p = P('Palla_ong_ust'), h = Math.floor(v.etalon / 100); for (let i = 1; i <= h; i++) target.set('Etalon_' + i, p.clone().add(new THREE.Vector3(0, (i - 1) * DISK_H, 0))); if (v.etalon % 100) target.set('Etalon_50', p.clone().add(new THREE.Vector3(0, h * DISK_H, 0))); }
    for (const [name, home] of this.home) {
      const t = target.get(name) ?? home, o = this.n[name], was = this.place.get(name)!, dist = o.position.distanceTo(t);
      // ilingandan keyin ilgakka qat'iy ergashadi, yo'lda esa silliq ko'chadi
      if (dist < 0.004 || (o.userData.on && target.has(name))) { o.position.copy(t); o.userData.on = target.has(name); } else { o.userData.on = false; was.copy(o.position).lerp(t, ease); if (dist > 0.1) was.y += 0.25 * dt; o.position.copy(was); }
    }
    if (this.eye !== null && this.camT === 1) { const y = P('Osma').y, d = (y - this.eye) * ease; this.eye += d; this.controls.target.y += d; this.camera.position.y += d; }
    this.controls.update(); this.renderer.render(this.scene, this.camera);
  }
  resize(): void {
    const w = this.host.clientWidth || 600, h = this.host.clientHeight || Math.round(w / 1.55); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h);
  }
  /** Sinov uchun: ko‘rsatkichning 0 N belgisidan masofasi va shkaladagi mos kuch. */
  probe(): { pointerN: number; tris: number; calls: number; camera: number[] } {
    return { pointerN: (this.osmaY - this.n.Osma.position.y) * SPRING_K, tris: this.renderer.info.render.triangles, calls: this.renderer.info.render.calls, camera: this.camera.position.toArray() };
  }
  dispose(): void { this.controls?.dispose(); this.renderer.dispose(); this.renderer.domElement.remove(); }
}
