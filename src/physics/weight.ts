/** 6.7.1 fizik modeli. Chizish kodiga bog‘liq emas; hamma funksiya sof (bir xil kirish — bir xil natija).
 *
 *  Tenglamalar:  P = m·g;   Δl = P/k;   x(t) — so‘nuvchi tebranishning analitik yechimi.
 *  Farazlar: yuk tinch osiladi; prujina ideal (Guk qonuni); ilgak va prujina massasi hamda
 *  havoning itarish kuchi hisobga olinmaydi; g laboratoriya ichida o‘zgarmas.
 *  Amal qilish oralig‘i: 0 ≤ m, 0 ≤ P ≤ 5 N (asbob chegarasi). */

export type WorldId = 'yer' | 'oy' | 'mars';
/** g, N/kg. Yer 9,8; Oy 1,62; Mars 3,7 — NASA NSSDC Planetary Fact Sheet. */
export const WORLDS: Record<WorldId, { name: string; at: string; g: number }> = {
  yer: { name: 'Yer', at: 'Yerda', g: 9.8 },
  oy: { name: 'Oy', at: 'Oyda', g: 1.62 },
  mars: { name: 'Mars', at: 'Marsda', g: 3.7 },
};

export const RANGE_N = 5;        // dinamometrning yuqori chegarasi, N
export const DIVISION_N = 0.1;   // bo‘lim qiymati, N
export const SPRING_K = 50;      // bikrlik, N/m (5 N → 0,100 m)
export const DAMPING = 1.6;      // so‘nish koeffitsiyenti β, 1/s
export const START_FRACTION = 0.75; // yuk qo‘l bilan muvozanat holatining 75 % gacha tushirib qo‘yiladi
export const SETTLED_N = 0.01;   // tebranish shu qiymatdan kichik bo‘lsa, ko‘rsatkich «tinch»

function check(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} manfiy bo‘lmagan son bo‘lishi kerak: ${value}`);
}

/** Tinch jismning og‘irligi, N. */
export function weight(massKg: number, g: number): number {
  check(massKg, 'Massa'); check(g, 'g');
  return massKg * g;
}

/** Og‘irlikdan massani topish. g = 0 bo‘lsa bo‘lish bajarilmaydi. */
export function massFromWeight(weightN: number, g: number): number | null {
  check(weightN, 'Og‘irlik'); check(g, 'g');
  return g === 0 ? null : weightN / g;
}

/** Prujina cho‘zilishi, m; asbob chegarasidan oshsa to‘xtatgichda qoladi. */
export function extension(forceN: number): { metres: number; overload: boolean } {
  check(forceN, 'Kuch');
  return { metres: Math.min(forceN, RANGE_N) / SPRING_K, overload: forceN > RANGE_N };
}

/** Yuk qo‘yib yuborilgandan t sekund o‘tgach prujinadagi kuch, N (analitik yechim). */
export function forceAt(t: number, massKg: number, g: number): number {
  check(t, 'Vaqt');
  const p = weight(massKg, g);
  if (massKg === 0) return 0;
  const wd = Math.sqrt(SPRING_K / massKg - DAMPING ** 2);
  const a = (START_FRACTION - 1) * p;
  return p + a * Math.exp(-DAMPING * t) * (Math.cos(wd * t) + (DAMPING / wd) * Math.sin(wd * t));
}

/** Tebranish SETTLED_N dan kichrayadigan vaqt (o‘rovchi egri chiziq bo‘yicha), s. */
export function settleTime(massKg: number, g: number): number {
  if (massKg === 0) return 0;
  const wd = Math.sqrt(SPRING_K / massKg - DAMPING ** 2);
  const amp = (1 - START_FRACTION) * weight(massKg, g) * Math.hypot(1, DAMPING / wd);
  return Math.max(0, Math.log(amp / SETTLED_N) / DAMPING);
}

/** Teng yelkali tarozi og‘ish burchagi, gradus (chap palla pastga — musbat).
 *  tan θ = (m₁ − m₂)·L/(M·h): g surat va maxrajda qisqaradi, shuning uchun natija g ga bog‘liq emas.
 *  To‘xtatgich ±10°. g = 0 da yelkani qaytaruvchi moment yo‘q — null. */
export function balanceTilt(leftKg: number, rightKg: number, g: number): number | null {
  check(leftKg, 'Chap yuk'); check(rightKg, 'O‘ng yuk'); check(g, 'g');
  if (g === 0) return null;
  const L = 0.13, M = 0.15, h = 0.55;
  const tilt = (Math.atan(((leftKg - rightKg) * L) / (M * h)) * 180) / Math.PI;
  return Math.max(-10, Math.min(10, tilt));
}

/** Shkaladagi ko‘rsatish: haqiqiy kuch + nol siljishi, N. */
export const pointer = (forceN: number, zeroShift: number): number => Math.max(-0.3, Math.min(RANGE_N, forceN + zeroShift));

/** Ikki nuqta orasidagi qiyalik (N/kg). Massalar teng bo‘lsa null. */
export function slope(m1: number, p1: number, m2: number, p2: number): number | null {
  return m1 === m2 ? null : (p2 - p1) / (m2 - m1);
}
