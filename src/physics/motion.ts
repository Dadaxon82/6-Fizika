/** Nazariya animatsiyalarining fizik modeli (chizishdan mustaqil, hamma funksiya sof).
 *  Tushish:   s = g·t²/2, havosiz, tinch holatdan.
 *  Itarish:   s = (F/m)·t²/2, ishqalanishsiz, o‘zgarmas kuch, tinch holatdan. g bu yerda qatnashmaydi.
 *  G‘ildirak: s = π·d·n·t, sirpanishsiz, n — bir sekunddagi aylanishlar soni. */
const ok = (v: number, nom: string, zero = false): void => { if (!Number.isFinite(v) || v < 0 || (!zero && v === 0)) throw new RangeError(`${nom} noto‘g‘ri: ${v}`); };
/** h metrdan tushish vaqti, s; g = 0 bo‘lsa jism tushmaydi (null). */
export function fallTime(h: number, g: number): number | null { ok(h, 'Balandlik', true); ok(g, 'g', true); return g === 0 ? null : Math.sqrt((2 * h) / g); }
/** t vaqtda pastga bosilgan yo‘l, m; yerga tekkach to‘xtaydi. */
export function fallen(t: number, h: number, g: number): number { ok(t, 'Vaqt', true); ok(h, 'Balandlik', true); ok(g, 'g', true); return Math.min(h, (g * t * t) / 2); }
/** s metr yo‘lni o‘tish vaqti, s. */
export function pushTime(s: number, force: number, mass: number): number { ok(s, 'Yo‘l', true); ok(force, 'Kuch'); ok(mass, 'Massa'); return Math.sqrt((2 * s * mass) / force); }
/** Aravachaning t vaqtdagi yo‘li, m; yo‘lak oxirida to‘xtaydi. */
export function pushed(t: number, track: number, force: number, mass: number): number { ok(t, 'Vaqt', true); ok(track, 'Yo‘lak'); ok(force, 'Kuch'); ok(mass, 'Massa'); return Math.min(track, ((force / mass) * t * t) / 2); }
/** Sirpanmay dumalagan g‘ildirak markazining yo‘li, m. */
export function rolled(t: number, diameter: number, turnsPerSecond: number): number { ok(t, 'Vaqt', true); ok(diameter, 'Diametr'); ok(turnsPerSecond, 'Aylanish', true); return Math.PI * diameter * turnsPerSecond * t; }
