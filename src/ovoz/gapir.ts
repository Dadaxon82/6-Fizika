/** Ovozli o‘qish. Tartib: tayyor yozuv (mp3) → brauzerning shu tildagi ovozi → faqat subtitr. Bir vaqtda bitta ovoz eshitiladi. */
import { TILLAR, type Til } from '../ui/uch.ts';
import { store } from '../ui/page.ts';
/** [subtitr, aytilishi, boshlanishi s, tugashi s, bo‘lak raqami: sahifa bloki yoki animatsiya bosqichi]. Yozuvi yo‘q gapda vaqtlar 0. */
type Gap = [string, string, number, number, number?];
interface Guruh { f: string; c: Record<string, Gap[]> }
/** Sahifa ichidagi ro‘yxat (build.mjs yozadi): shu mavzuning gaplari va mp3 fayllari. `f` bo‘sh bo‘lsa, yozuv hali yo‘q. */
const M: Record<string, Record<string, Guruh>> = {};
if (typeof document !== 'undefined') document.querySelectorAll('script[data-ovoz]').forEach((s) => Object.assign(M, JSON.parse(s.textContent!)));
export type Usul = 'yozuv' | 'brauzer' | 'matn';
/** `qism` — i-bo‘lakning x ulushi (0…1) o‘qildi: animatsiya shunga bog‘lanadi. */
export interface Tinglovchi { gap?: (matn: string, i: number, n: number) => void; qism?: (i: number, x: number) => void; ulush?: (q: number) => void; usul?: (u: Usul) => void; tugadi?: (oxirigacha: boolean) => void }
export const gaplari = (k: string, t: Til): Gap[] => bor(k, t) ?? [];
/** Shu matnning tayyor yozuvi bormi (brauzer ovozi hisobga olinmaydi)? */
export const yozuvli = (k: string, t: Til): boolean => !!M[k.slice(0, k.lastIndexOf('/'))]?.[TILLAR[t]]?.f;
const bor = (k: string, t: Til): Gap[] | null => { const i = k.lastIndexOf('/'); return M[k.slice(0, i)]?.[TILLAR[t]]?.c[k.slice(i + 1)] ?? null; };
export const matni = (k: string, t: Til): string => (bor(k, t) ?? []).map((g) => g[0]).join(' ');
export const uzunligi = (k: string, t: Til): number => { const g = bor(k, t); return g ? g[g.length - 1][3] - g[0][2] || g.reduce((x, y) => x + oqish(y[0]), 0) : 0; };
export const jimmi = (): boolean => store.get('jim') === '1';
export const jimlik = (v: boolean): void => { store.set('jim', v ? '1' : '0'); if (v) hozir?.jim(); };

const fayllar = new Map<string, HTMLAudioElement>();
const fayl = (f: string): HTMLAudioElement => { let a = fayllar.get(f); if (!a) { a = new Audio(); a.preload = 'auto'; a.src = f; fayllar.set(f, a); } return a; };
const singan = new Set<string>();
/** Tovushsiz o‘qish tezligi, s. */
const oqish = (s: string) => Math.max(1.6, 0.5 + s.split(/\s+/).length * 0.42);

class Oqim {
  private i = -1; private t0 = 0; private otgan = 0; private raf = 0; private yop = false; private to = false; private jami: number; private G: Gap[]; private usul: Usul = 'matn'; private a: HTMLAudioElement | null = null; private kut = 0; private ovozi: SpeechSynthesisVoice | undefined;
  constructor(k: string, private L: Til, private q: Tinglovchi) {
    this.G = bor(k, L) ?? []; this.jami = this.G.reduce((s, g) => s + this.uz(g), 0); const g = M[k.slice(0, k.lastIndexOf('/'))]?.[TILLAR[L]];
    if (!this.G.length) { queueMicrotask(() => this.tugat(true)); return; }
    if (!jimmi() && g?.f && !singan.has(g.f)) this.yozuv(g.f); else this.zaxira();
    this.raf = requestAnimationFrame(this.yur);
  }
  private uz = (g: Gap) => (g[3] > g[2] ? Math.max(0.3, g[3] - g[2]) : oqish(g[0]));
  private yozuv(f: string): void {
    this.usul = 'yozuv'; this.q.usul?.('yozuv'); const a = (this.a = fayl(f)), xato = () => { if (this.yop || this.usul !== 'yozuv') return; singan.add(f); a.pause(); this.a = null; this.zaxira(); };
    const bosh = () => { if (this.yop || this.usul !== 'yozuv') return; a.currentTime = this.G[Math.max(0, this.i)][2]; a.play().then(() => { if (this.yop || this.to) a.pause(); }, (e: Error) => { if (e.name !== 'AbortError') xato(); }); };
    a.onerror = xato; a.muted = false; if (a.error) { xato(); return; } if (a.readyState >= 1) bosh(); else { a.addEventListener('loadedmetadata', bosh, { once: true }); a.load(); }
    this.kut = window.setTimeout(() => { if (!this.yop && !this.to && this.usul === 'yozuv' && a.readyState < 2) xato(); }, 6000); this.gapga(0);
  }
  private zaxira(): void {
    const kod = TILLAR[this.L], V = 'speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(kod)) : undefined; const i = Math.max(0, this.i);
    this.ovozi = jimmi() ? undefined : V; this.usul = this.ovozi ? 'brauzer' : 'matn'; this.q.usul?.(this.usul); this.i = -1; this.gapga(i);
  }
  private gapga(i: number): void {
    if (i >= this.G.length) { this.tugat(true); return; } if (i === this.i) return; this.i = i; this.t0 = performance.now(); this.otgan = 0; const g = this.G[i]; this.q.gap?.(g[0], i, this.G.length);
    if (this.usul === 'brauzer') { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(g[1]); u.voice = this.ovozi!; u.lang = this.ovozi!.lang; u.rate = 0.95; const k = i; u.onend = () => { if (!this.yop && !this.to && this.i === k) this.gapga(k + 1); }; u.onerror = (e) => { if (!this.yop && this.i === k && e.error !== 'interrupted' && e.error !== 'canceled') { this.usul = 'matn'; this.q.usul?.('matn'); } }; speechSynthesis.speak(u); }
  }
  private yur = (): void => {
    if (this.yop) return; this.raf = requestAnimationFrame(this.yur); if (this.to) return; let ich: number; const g = this.G[this.i]; if (!g) return;
    if (this.usul === 'yozuv') { const t = this.a!.currentTime; if (t < this.G[0][2] - 0.3 || this.a!.paused) return; if (t >= this.G[this.G.length - 1][3] - 0.02 || this.a!.ended) { this.gapga(this.G.length); return; } const n = this.G.findIndex((x) => t < x[3]); if (n > this.i) this.gapga(n); ich = Math.max(0, t - this.G[this.i][2]); }
    else { const s = this.otgan + (performance.now() - this.t0) / 1000, L = oqish(g[0]); if (this.usul === 'matn' && s >= L) { this.gapga(this.i + 1); return; } ich = Math.min(1, s / L) * this.uz(g); }
    if (this.q.qism) { const b = this.G[this.i][4] ?? 0; let o = 0, j = 0; this.G.forEach((x, k) => { if ((x[4] ?? 0) !== b) return; const u = this.uz(x); j += u; o += k < this.i ? u : k === this.i ? Math.min(u, ich) : 0; }); this.q.qism(b, o / j); } let o = 0; for (let k = 0; k < this.i; k++) o += this.uz(this.G[k]); this.q.ulush?.(Math.min(1, (o + ich) / this.jami));
  };
  pauza(): void { if (this.to) return; this.to = true; this.otgan += (performance.now() - this.t0) / 1000; if (this.usul === 'yozuv') this.a?.pause(); else if (this.usul === 'brauzer') speechSynthesis.pause(); }
  davom(): void { if (!this.to) return; this.to = false; this.t0 = performance.now(); if (this.usul === 'yozuv') void this.a?.play().catch(() => { this.a = null; this.zaxira(); }); else if (this.usul === 'brauzer') speechSynthesis.resume(); }
  get toxtagan(): boolean { return this.to; }
  /** Ovozni o‘chirish: subtitr shu gapdan davom etadi. */
  jim(): void { if (this.usul === 'yozuv') this.a?.pause(); if (this.usul === 'brauzer') speechSynthesis.cancel(); if (this.usul !== 'matn') this.zaxira(); }
  tugat(oxir: boolean): void { if (this.yop) return; this.yop = true; cancelAnimationFrame(this.raf); clearTimeout(this.kut); if (this.usul === 'yozuv') this.a?.pause(); if (this.usul === 'brauzer') speechSynthesis.cancel(); if (hozir === this) hozir = null; if (oxir) this.q.ulush?.(1); this.q.tugadi?.(oxir); }
}
export type { Oqim };
let hozir: Oqim | null = null;
/** Foydalanuvchi amalidan (tugma) chaqiriladi. Oldingi ovoz to‘xtaydi. */
export function ayt(kalit: string, t: Til, q: Tinglovchi = {}): Oqim { hozir?.tugat(false); const o = new Oqim(kalit, t, q); hozir = o; return o; }
export const toxta = (): void => hozir?.tugat(false);
if (typeof addEventListener === 'function') { addEventListener('pagehide', toxta); addEventListener('f6-sahifa', toxta); if ('speechSynthesis' in window) speechSynthesis.getVoices(); }
