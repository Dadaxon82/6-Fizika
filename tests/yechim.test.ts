import test from 'node:test'; import assert from 'node:assert/strict';
import { checkAnswer, UNITS } from '../src/yechim/birlik.ts';
import { hisobla, mathml, tahlil } from '../src/yechim/ifoda.ts';
import { qiymatlar, tashxis, tenglikHukmi, uz, type Masala, type Yechim } from '../src/yechim/tashxis.ts';
import { readdirSync } from 'node:fs';
const D = new URL('../src/content/yechim/', import.meta.url), Y: Record<string, Masala & { yangi: { ber: Masala['ber'] } }> = Object.assign({}, ...(await Promise.all(readdirSync(D).filter((f) => f.endsWith('.mjs')).map((f) => import(new URL(f, D).href)))).map((m) => m.default)); const M = (id: string): Masala => ({ ...Y[id], tol: 0.02 });
const B: Yechim = { berilgan: '', topish: '', birlik: '', formula: '', ifoda: '', qoyish: '', hisob: '', javob: '', xulosa: '' };
const m1: Yechim = { berilgan: 'm = 4 kg; g = 9,8 N/kg', topish: 'P', birlik: '', formula: 'P = m·g', ifoda: '', qoyish: 'P = 4 kg · 9,8 N/kg', hisob: '39,2', javob: '39,2 N', xulosa: 'Sumka yerda 40 N ga yaqin tortadi.' };
const m3: Yechim = { berilgan: 'P=58,8 N, g=9,8 N/kg', topish: 'massa', birlik: '', formula: 'P = mg', ifoda: 'm = P/g', qoyish: '58,8 : 9,8', hisob: '6', javob: '6 kg', xulosa: 'Tarvuz olti kilogramm ekan' };
const kod = (id: string, j: Partial<Yechim>, asos: Yechim) => { const t = tashxis(M(id), { ...asos, ...j }); return `${t.birinchi?.m ?? '-'}/${t.birinchi?.kod ?? 'zor'}`; };

test('ifoda: ustunlik, vergul, birlik, √, daraja', () => {
  const h = (s: string, u: string[] = []) => hisobla(tahlil(s, [], u));
  assert.equal(h('2 + 3 · 4'), 14); assert.equal(h('(2+3)·4'), 20); assert.equal(h('12 : 3 : 2'), 2); assert.equal(h('−3² + 1'), -8); assert.equal(h('√(9+16)'), 5);
  assert.ok(Math.abs(h('58,8 N : 9,8 N/kg', ['N', 'N/kg', 'kg']) - 6) < 1e-9); assert.equal(h('1 470 · 2'), 2940); assert.equal(h('5 x 2'), 10); assert.match(mathml(tahlil('P/g', ['P', 'g'])), /mfrac/);
});
test('ifoda: kod sifatida ishga tushmaydi', () => { for (const s of ['alert(1)', 'constructor', '__proto__', 'm=>1', '1;2', '`x`', '9'.repeat(500)]) assert.throws(() => tahlil(s, ['m']), s); });
test('tenglik: teng kuchli yozuvlar qabul, notog‘risi rad', () => {
  const y = M('m1'); for (const s of ['P = m·g', 'P=mg', 'm·g = P', 'g = P/m', 'm = P : g', 'P : m = g', 'P − m·g = 0'.replace(' = 0', ' + m·g = m·g')]) assert.equal(tenglikHukmi(s, y).h, 'togri', s);
  for (const s of ['P = m : g', 'P = m + g', 'm = P·g', 'P = g']) assert.equal(tenglikHukmi(s, y).h, 'notogri', s); assert.equal(tenglikHukmi('m = m', y).h, 'bosh'); assert.equal(tenglikHukmi('F = m·a', y).h, 'tushunmadim');
});
test('har masala: tuzilma hisobi va to‘liq to‘g‘ri yechim', () => {
  for (const [id, y0] of Object.entries(Y)) for (const ber of [y0.ber, y0.yangi.ber]) {
    const y = { ...M(id), ber }, q = qiymatlar(y), k = (b: string) => (b === y.birlik ? 1 : UNITS[y.birlik][1] / UNITS[b][1]), sub = y.ifoda.replace(/[a-zA-Z]\d?/g, (n) => uz(q[n], 8));
    const j: Yechim = { berilgan: Object.entries(ber).map(([n, [v, b]]) => `${n} = ${uz(v, 8)} ${b}`).join('; '), topish: y.top, birlik: Object.values(ber).filter((x) => x[2]).map(([v, b, h]) => `${uz(v)} ${b} = ${uz(v * UNITS[b][1] / UNITS[h!][1])} ${h}`).join('; '), formula: `${y.top} = ${y.ifoda}`, ifoda: '', qoyish: sub, hisob: uz(q[y.top]), javob: `${uz(q[y.top] * k(y.javob))} ${y.javob}`, xulosa: 'Natija hayotda bo‘lishi mumkin.' };
    const t = tashxis(y, j); assert.ok(t.hammasi, `${id}: ${JSON.stringify(t.birinchi)}`);
  }
});
test('tashxis: birinchi muhim xato', () => {
  assert.equal(kod('m1', {}, m1), '-/zor'); assert.equal(kod('m3', {}, m3), '-/zor');
  assert.equal(kod('m1', {}, B), 'berilgan/bosh'); assert.equal(kod('m1', { berilgan: 'm = 5 kg; g = 9,8 N/kg' }, m1), 'berilgan/berilgan'); assert.equal(kod('m1', { berilgan: 'm = 4; g = 9,8 N/kg' }, m1), 'berilgan/berilgan');
  assert.equal(kod('m1', { topish: 'm' }, m1), 'topish/topish'); assert.equal(kod('m1', { formula: 'P = m : g' }, m1), 'formula/formula'); assert.equal(kod('m1', { formula: 'F = m·a' }, m1), 'formula/tushunmadim');
  assert.equal(kod('m3', { ifoda: 'm = P·g' }, m3), 'ifoda/ifoda'); assert.equal(kod('m3', { formula: 'P = mg', ifoda: '' }, m3), 'ifoda/bosh'); assert.equal(kod('m3', { qoyish: '9,8 : 58,8' }, m3), 'qoyish/amal');
  assert.equal(kod('m1', { qoyish: '4 · 1,62' }, m1), 'qoyish/joy'); assert.equal(kod('m1', { hisob: '36,2' }, m1), 'hisob/hisob'); assert.equal(kod('m1', { javob: '39,2 kg' }, m1), 'javob/javobbirlik'); assert.equal(kod('m1', { javob: '39,2' }, m1), 'javob/javobbirlik'); assert.equal(kod('m1', { xulosa: 'ok' }, m1), 'xulosa/xulosa');
});
test('tashxis: gramm, kattalik birligi', () => {
  const m2: Yechim = { ...m1, berilgan: 'm=150 g; g=9,8 N/kg', birlik: '150 g = 0,15 kg', qoyish: '0,15 · 9,8', hisob: '1,47', javob: '1,5 N' };
  assert.equal(kod('m2', {}, m2), '-/zor'); assert.equal(kod('m2', { birlik: '150 g = 1,5 kg' }, m2), 'birlik/birlik'); assert.equal(kod('m2', { birlik: '' }, m2), 'birlik/birlik'); assert.equal(kod('m2', { birlik: '150 g = 0,15 kg', qoyish: '150 · 9,8', hisob: '1470', javob: '1470 N' }, m2), 'qoyish/birlik');
  const t = tashxis(M('hs7'), { ...B, berilgan: 'F = 5,1 N; F0 = 0,2 N; g = 9,8 N/kg', topish: 'm', formula: 'm = (F − F₀) : g', qoyish: '(5,1 − 0,2) : 9,8', hisob: '0,5', javob: '0,5 kg', xulosa: 'Yarim kilogramm yuk osilgan' }); assert.ok(t.hammasi, JSON.stringify(t.birinchi));
});
test('tashxis: bog‘liq xato qayta sanalmaydi, tasodifiy to‘g‘ri javob yo‘lni yashirmaydi', () => {
  const t = tashxis(M('m1'), { ...m1, qoyish: '4 · 1,62', hisob: '6,48', javob: '6,48 N' }); assert.deepEqual(t.band.filter((b) => b.h === 'xato').map((b) => b.m), ['qoyish']); assert.equal(t.band.find((b) => b.m === 'hisob')!.h, 'bogliq'); assert.equal(t.band.find((b) => b.m === 'javob')!.h, 'bogliq');
  const z = tashxis(M('m1'), { ...m1, formula: 'P = m : g' }); assert.ok(z.tasodif && z.javobTogri && !z.hammasi); assert.equal(z.birinchi!.m, 'formula');
  const u = tashxis(M('hs5'), { ...B, berilgan: 'P₁ = 1470 N; g₁ = 9,8 N/kg; g₂ = 1,62 N/kg', topish: 'P₂', formula: 'm = P₁ : g₁', ifoda: 'P₂ = m · g₂', qoyish: '150 · 1,62', hisob: '243', javob: '243 N', xulosa: 'Oyda olti marta kam' }); assert.ok(u.hammasi, JSON.stringify(u.birinchi));
});
test('birlik ruscha va inglizcha yozilsa ham taniladi', () => {
  for (const [j, v, b] of [['4,9 Н', 4.9, 'N'], ['1700 м', 1700, 'm'], ['9 дней', 9, 'kun'], ['9 days', 9, 'kun'], ['8 шт.', 8, 'ta'], ['6,3 мм', 6.3, 'mm'], ['340 м/с', 340, 'm/s']] as const) assert.ok(checkAnswer(j, v, b, 0.01).ok, j);
  const j: Yechim = { ...B, berilgan: 'v = 340 м/с; t = 5 с', topish: 's', formula: 's = v·t', qoyish: '340 м/с · 5 с', hisob: '1700', javob: '1700 м', xulosa: 'Молния почти в двух километрах' }; const t = tashxis(M('m1-1-hm1'), j); assert.ok(t.hammasi, JSON.stringify(t.birinchi));
});
