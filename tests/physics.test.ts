import test from 'node:test';
import assert from 'node:assert/strict';
import { balanceTilt, extension, forceAt, massFromWeight, pointer, settleTime, slope, weight, SPRING_K, DAMPING, START_FRACTION } from '../src/physics/weight.ts';
import { Experiment, loadMass, toCsv } from '../src/physics/state.ts';
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b} (±${e})`);

// Etalon qiymatlar qo‘lda hisoblangan (kalkulyatorsiz ko‘paytma), dastur funksiyasidan olinmagan.
const TABLE: [string, number, number, number][] = [
  ['Yer 100 g', 0.1, 9.8, 0.98], ['Yer 200 g', 0.2, 9.8, 1.96], ['Yer 300 g', 0.3, 9.8, 2.94], ['Yer 400 g', 0.4, 9.8, 3.92],
  ['Oy 100 g', 0.1, 1.62, 0.162], ['Oy 200 g', 0.2, 1.62, 0.324], ['Oy 300 g', 0.3, 1.62, 0.486], ['Oy 400 g', 0.4, 1.62, 0.648],
  ['Mars 100 g', 0.1, 3.7, 0.37], ['Mars 200 g', 0.2, 3.7, 0.74], ['Mars 300 g', 0.3, 3.7, 1.11], ['Mars 400 g', 0.4, 3.7, 1.48],
  ['tosh Yer', 0.25, 9.8, 2.45], ['tosh Oy', 0.25, 1.62, 0.405]];
for (const [n, m, g, p] of TABLE) test(`og‘irlik: ${n} → ${p} N`, () => near(weight(m, g), p));

test('chegara: massa 0 → 0 N; 5 N dan oshsa asbob to‘xtaydi', () => {
  assert.equal(weight(0, 9.8), 0);
  assert.deepEqual(extension(5), { metres: 0.1, overload: false });
  assert.deepEqual(extension(5.88), { metres: 0.1, overload: true });
  near(extension(2.94).metres, 0.0588);
});
test('noto‘g‘ri kirish: manfiy massa, NaN rad etiladi', () => {
  assert.throws(() => weight(-0.1, 9.8), RangeError); assert.throws(() => weight(NaN, 9.8), RangeError);
  assert.throws(() => forceAt(-1, 0.1, 9.8), RangeError);
});
test('og‘irlikdan massa; g = 0 da bo‘lish yo‘q', () => { near(massFromWeight(2.45, 9.8)!, 0.25); assert.equal(massFromWeight(0, 0), null); });
test('grafik qiyaligi g ga teng, teng massada null', () => { near(slope(0.1, 0.98, 0.4, 3.92)!, 9.8); assert.equal(slope(0.2, 1, 0.2, 2), null); });

/** Mustaqil etalon: m·x″ = −k·x − 2βm·x′ + m·g ni RK4 bilan yechish. */
function rk4(m: number, g: number, tEnd: number, dt: number): number {
  let x = (START_FRACTION * m * g) / 50, v = 0; const n = Math.round(tEnd / dt);
  const acc = (x: number, v: number) => (-50 * x) / m - 2 * 1.6 * v + g;
  for (let i = 0; i < n; i++) {
    const a1 = acc(x, v), v2 = v + a1 * dt / 2, a2 = acc(x + v * dt / 2, v2), v3 = v + a2 * dt / 2, a3 = acc(x + v2 * dt / 2, v3), v4 = v + a3 * dt, a4 = acc(x + v3 * dt, v4);
    x += dt * (v + 2 * v2 + 2 * v3 + v4) / 6; v += dt * (a1 + 2 * a2 + 2 * a3 + a4) / 6;
  }
  return 50 * x;
}
test('tebranish: analitik yechim RK4 bilan mos, qadam kichrayganda barqaror', () => {
  assert.equal(SPRING_K, 50); assert.equal(DAMPING, 1.6);
  for (const [m, g] of [[0.1, 9.8], [0.4, 9.8], [0.4, 1.62]]) for (const t of [0.1, 0.5, 1, 2]) {
    near(forceAt(t, m, g), rk4(m, g, t, 0.001), 1e-6);
    near(rk4(m, g, t, 0.002), rk4(m, g, t, 0.001), 1e-5);
  }
});
test('tebranish 5 N dan oshmaydi va tinchlanish vaqtidan keyin 0,01 N ichida', () => {
  for (const m of [0.1, 0.2, 0.3, 0.4]) { const T = settleTime(m, 9.8);
    for (let t = 0; t < 8; t += 0.005) { const f = forceAt(t, m, 9.8); assert.ok(f <= 5); if (t >= T) near(f, m * 9.8, 0.01 + 1e-9); } }
});
test('tebranish davri g ga bog‘liq emas, massa bilan ortadi', () => {
  const period = (m: number, g: number) => { const p = m * g; const c: number[] = []; for (let t = 0; c.length < 3; t += 1e-4) if ((forceAt(t, m, g) - p) * (forceAt(t + 1e-4, m, g) - p) < 0) c.push(t); return c[2] - c[0]; };
  near(period(0.4, 9.8), period(0.4, 1.62), 2e-4); assert.ok(period(0.4, 9.8) > period(0.1, 9.8) * 1.9);
});
test('har yuk o‘ziga teng tarozi toshi bilan aniq muvozanatda (0,1·3 yaxlitlash xatosi yo‘q)', () => { for (const l of [1, 2, 3, 4, 'tosh'] as const) assert.equal(balanceTilt(loadMass(l), (l === 'tosh' ? 250 : l * 100) / 1000, 1.62), 0); });
test('tarozi: teng massa → 0°, natija g ga bog‘liq emas, g = 0 da ishlamaydi', () => {
  for (const g of [9.8, 1.62, 3.7]) assert.equal(balanceTilt(0.3, 0.3, g), 0);
  assert.equal(balanceTilt(0.3, 0.25, 9.8), balanceTilt(0.3, 0.25, 1.62)); assert.ok(balanceTilt(0.3, 0.25, 9.8)! > 2);
  assert.equal(balanceTilt(0.4, 0, 9.8), 10); assert.equal(balanceTilt(0.3, 0.3, 0), null);
});

const ready = () => { const e = new Experiment(); e.mount(); e.setZero(-0.2); return e; };
test('holat: osilmagan yoki yuksiz boshlanmaydi', () => { const e = new Experiment(); assert.match(e.start()!, /shtativ/); e.mount(); assert.match(e.start()!, /yuk/); });
test('holat: pauzada vaqt o‘tmaydi, davom ettiriladi, tinchlanadi', () => {
  const e = ready(); e.setLoad(3); assert.equal(e.start(), null); e.advance(0.4); e.toggle(); e.advance(5); assert.equal(e.time, 0.4); assert.equal(e.phase, 'pauza');
  e.toggle(); e.advance(100); assert.equal(e.phase, 'tinch'); near(e.shown, 2.94);
});
test('kadr tezligi (15, 60, 144) natijani o‘zgartirmaydi', () => {
  const r = [15, 60, 144].map((fps) => { const e = ready(); e.setLoad(4); e.start(); for (let i = 0; i < fps; i++) e.advance(1 / fps); return e.shown; });
  near(r[0], r[1]); near(r[1], r[2]); near(r[0], forceAt(1, 0.4, 9.8), 1e-9);
});
test('nol siljishi ko‘rsatishga qo‘shiladi, vint bilan yo‘qoladi', () => {
  const e = new Experiment(); e.mount(); near(e.shown, 0.2); e.setLoad(1); e.start(); e.advance(99); near(e.shown, 1.18); e.setZero(-0.2); near(e.shown, 0.98); assert.ok(e.zeroOk);
  assert.equal(pointer(9, 0), 5);
});
test('qayd: qimirlab turganda va noto‘g‘ri sonda rad etiladi; reset urinishni ajratadi', () => {
  const e = ready(); e.setLoad(2); e.start(); assert.equal(typeof e.record(1.9), 'string'); e.advance(99); assert.equal(typeof e.record(NaN), 'string'); assert.equal(typeof e.record(7), 'string');
  assert.equal(typeof e.record(2), 'object'); e.reset(); assert.equal(e.attempt, 2); assert.deepEqual([e.load, e.world, e.mounted, e.time, e.phase], [0, 'yer', false, 0, 'tayyor']);
  assert.equal(e.readings.length, 1); assert.equal(e.readings[0].attempt, 1);
});
test('CSV: sarlavha, vergulli kasr, noma’lum massa bo‘sh', () => {
  const e = ready(); e.setLoad(3); e.start(); e.advance(99); e.record(2.9); e.setLoad('tosh'); e.start(); e.advance(99); e.record(2.45);
  assert.equal(toCsv(e.readings), '\uFEFFurinish;joy;yuk;massa_kg;oqilgan_ogirlik_N\r\n1;Yer;yuklar;0,3;2,9\r\n1;Yer;tosh;;2,45\r\n');
});
import { fallen, fallTime, pushed, pushTime, rolled } from '../src/physics/motion.ts';
test('tushish vaqti: qo‘lda hisoblangan 1,5 m (Yer 0,553 s; Mars 0,900 s; Oy 1,361 s), g = 0 da tushmaydi', () => {
  near(fallTime(1.5, 9.8)!, 0.5533, 1e-4); near(fallTime(1.5, 3.7)!, 0.9005, 1e-4); near(fallTime(1.5, 1.62)!, 1.3608, 1e-4); assert.equal(fallTime(1.5, 0), null); assert.equal(fallTime(0, 9.8), 0);
  assert.equal(fallen(9, 1.5, 9.8), 1.5); assert.throws(() => fallen(-1, 1, 9.8), RangeError);
});
test('tushish mustaqil sonli yechim bilan mos', () => { let v = 0, s = 0; const dt = 1e-5; for (let t = 0; t < 0.4 - dt / 2; t += dt) { s += v * dt + (9.8 * dt * dt) / 2; v += 9.8 * dt; } near(s, fallen(0.4, 5, 9.8), 1e-4); });
test('itarish: 10 N, 5 m — 10 kg uchun 3,162 s; 20 kg uchun 4,472 s; yo‘lak oxirida to‘xtaydi', () => {
  near(pushTime(5, 10, 10), 3.1623, 1e-4); near(pushTime(5, 10, 20), 4.4721, 1e-4); assert.equal(pushed(60, 5, 10, 10), 5); near(pushed(2, 5, 10, 20), 1); assert.throws(() => pushed(1, 5, 10, 0), RangeError);
});
test('g‘ildirak: diametri 0,6 m bir aylanishda 1,885 m; teng vaqtda teng yo‘l', () => { near(rolled(1, 0.6, 1), 1.88496, 1e-5); near(rolled(3, 0.6, 1) - rolled(2, 0.6, 1), rolled(1, 0.6, 1), 1e-9); assert.equal(rolled(5, 0.6, 0), 0); });
