import { forceAt, pointer, settleTime, weight, WORLDS, type WorldId } from './weight.ts';

export type Phase = 'tayyor' | 'ishlamoqda' | 'pauza' | 'tinch';
export type LoadId = 0 | 1 | 2 | 3 | 4 | 'tosh';
export const STONE_KG = 0.25;
export const loadMass = (l: LoadId): number => (l === 'tosh' ? STONE_KG : l / 10);

export interface Reading { id: number; attempt: number; world: WorldId; load: LoadId; mass: number | null; value: number; actual: number }
/** Nolning boshlang‘ich siljishlari, N. Tasodifiy emas: urinish raqami bo‘yicha takrorlanadi, natija qayta hosil qilinadi. */
const ZERO_SHIFTS = [0.2, -0.14, 0.1, -0.22, 0.16];

/** Tajriba holati. Vaqt faqat advance() orqali o‘tadi; ekran kadrlari natijaga ta’sir qilmaydi. */
export class Experiment {
  attempt = 1; world: WorldId = 'yer'; load: LoadId = 0; phase: Phase = 'tayyor';
  time = 0; mounted = false; zeroScrew = 0; hypothesis = ''; readings: Reading[] = [];
  private nextId = 1;

  get zeroShift(): number { return ZERO_SHIFTS[(this.attempt - 1) % ZERO_SHIFTS.length] + this.zeroScrew; }
  get zeroOk(): boolean { return Math.abs(this.zeroShift) < 0.011; }
  get mass(): number { return loadMass(this.load); }
  get g(): number { return WORLDS[this.world].g; }
  get theory(): number { return weight(this.mass, this.g); }
  /** Prujinadagi haqiqiy kuch, N */
  get force(): number {
    if (!this.mounted || this.load === 0 || this.phase === 'tayyor') return 0;
    return this.phase === 'tinch' ? this.theory : forceAt(this.time, this.mass, this.g);
  }
  /** Ko‘rsatkich turgan joy, N */
  get shown(): number { return pointer(this.force, this.zeroShift); }

  mount(): void { this.mounted = true; }
  setWorld(w: WorldId): void { if (w !== this.world) { this.world = w; this.toReady(); } }
  setLoad(l: LoadId): void { if (l !== this.load) { this.load = l; this.toReady(); } }
  setZero(v: number): void { this.zeroScrew = Math.max(-0.3, Math.min(0.3, v)); }
  toReady(): void { this.phase = 'tayyor'; this.time = 0; }

  start(): string | null {
    if (!this.mounted) return 'Avval dinamometrni shtativga osing.';
    if (this.load === 0) return 'Avval yukni tanlang.';
    this.time = 0; this.phase = 'ishlamoqda'; return null;
  }
  toggle(): void { if (this.phase === 'ishlamoqda') this.phase = 'pauza'; else if (this.phase === 'pauza') this.phase = 'ishlamoqda'; }
  advance(dt: number): void {
    if (this.phase !== 'ishlamoqda' || !(dt > 0)) return;
    const end = settleTime(this.mass, this.g);
    this.time = Math.min(end, this.time + dt);
    if (this.time >= end) this.phase = 'tinch';
  }
  /** Harakatni kamaytirish rejimi: tebranishni ko‘rsatmasdan yakuniy holat. */
  finish(): void { if (this.phase === 'ishlamoqda') this.advance(settleTime(this.mass, this.g)); }

  record(value: number): Reading | string {
    if (!Number.isFinite(value) || value < 0 || value > 5) return 'Qiymat 0 dan 5 N gacha bo‘lgan son bo‘lsin.';
    if (this.phase !== 'tinch') return 'Ko‘rsatkich tinchlangandan keyin yozing: hozir u qimirlayapti yoki yuk osilmagan.';
    const r: Reading = { id: this.nextId++, attempt: this.attempt, world: this.world, load: this.load, mass: this.load === 'tosh' ? null : this.mass, value, actual: this.shown };
    this.readings.push(r); return r;
  }
  /** Yangi urinish: asbob holati boshlang‘ich qiymatlarga qaytadi, oldingi qaydlar o‘z urinish raqami bilan qoladi. */
  reset(): void { this.attempt++; this.world = 'yer'; this.load = 0; this.mounted = false; this.zeroScrew = 0; this.toReady(); }
  remove(id: number): void { this.readings = this.readings.filter((r) => r.id !== id); }
  clear(): void { this.readings = []; this.nextId = 1; }
}

export function toCsv(rows: Reading[]): string {
  const f = (n: number) => String(n).replace('.', ',');
  return '\uFEFF' + ['urinish;joy;yuk;massa_kg;oqilgan_ogirlik_N',
    ...rows.map((r) => [r.attempt, WORLDS[r.world].name, r.load === 'tosh' ? 'tosh' : 'yuklar', r.mass === null ? '' : f(+r.mass.toFixed(2)), f(r.value)].join(';'))].join('\r\n') + '\r\n';
}
