/** Hamma laboratoriya: har sharoitda o‘lchov chekli va shkala ichida; etalon qiymatlar qo‘lda hisoblangan. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import type { Lab, P } from '../src/lab/tur.ts';
const soxta: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : soxta), apply: () => soxta, construct: () => soxta as object });
Object.assign(globalThis, { document: soxta, window: globalThis, matchMedia: () => ({ matches: true }), Image: class {} }); if (!('localStorage' in globalThis)) Object.assign(globalThis, { localStorage: soxta });
const r = await build({ entryPoints: ['src/lab/royxat.ts'], bundle: true, write: false, format: 'esm', loader: { '.webp': 'dataurl' }, logLevel: 'silent' });
const { LABS } = (await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'))) as { LABS: Record<string, Lab> };
const combo = (L: Lab): P[] => L.ctl.reduce<P[]>((a, c) => { const v = c.opts ? c.opts.map((o) => o[0]) : Array.from({ length: Math.round((c.max! - c.min!) / c.step!) + 1 }, (_, i) => c.min! + i * c.step!); return a.flatMap((p) => v.map((x) => ({ ...p, [c.id]: x }))); }, [{}]);
for (const [k, L] of Object.entries(LABS)) test(`${k}: o‘lchovlar chekli va shkala ichida`, () => { for (const p of combo(L)) { const T = L.davom ? L.davom(p) : 0; for (const t of [0, T / 2, T]) for (const o of L.olchov) { const v = o.f(p, t, 1); assert.ok(Number.isFinite(v) && v >= (o.min ?? 0) - 1e-9 && v <= o.max + 1e-9, `${k} ${o.id} ${JSON.stringify(p)} t=${t}: ${v} (0…${o.max})`); } } });
const q = (k: string, i: number, p: P, t: number, kut: number, e: number) => test(`etalon ${k} ${JSON.stringify(p)} → ${kut}`, () => { const v = LABS[k].olchov[i].f(p, t, 1); assert.ok(Math.abs(v - kut) <= e, `${v} ≠ ${kut}`); });
q('10-1', 0, { n: 'qumtosh', t: 24 }, 0, 227.9, 0.2); q('11-1', 0, { s: 'toshkent', f: 'iyun' }, 0, 14.98, 0.03); q('11-1', 0, { s: 'sidney', f: 'iyun' }, 0, 9.74, 0.03); q('11-1', 1, { s: 'oslo', f: 'dekabr' }, 0, 6.66, 0.02); q('11-1', 1, { s: 'kito', f: 'iyun' }, 0, 66.56, 0.01);
q('11-3', 0, { b: 45, y: 'shimol' }, 0, 14.64, 0.02); q('11-3', 1, { b: 270, y: 'shimol' }, 0, 22.15, 0.01);
test('11-2: Kepler III (T² = a³) 2 % aniqlikda, tezlik = 29,8/√a', () => { const D: Record<string, number> = { merkuriy: 0.387, venera: 0.723, yer: 1, mars: 1.524, yupiter: 5.203, saturn: 9.54, uran: 19.19, neptun: 30.07 }; for (const [n, a] of Object.entries(D)) { const p = { n, v: 'orbita' }, [T, v] = LABS['11-2'].olchov.map((o) => o.f(p, 0, 1)); assert.ok(Math.abs(T / a ** 1.5 - 1) < 0.02, n + T); assert.ok(Math.abs((v * Math.sqrt(a)) / 29.8 - 1) < 0.02, n + v); } });
for (const [k, L] of Object.entries(LABS)) test(`${k}: ovozdagi «‖» bo‘laklari sahna vaqtiga mos`, async () => { const m = (await import(`../src/content/ovoz/${k}.mjs`)).default as { lab: Record<string, string[]> }; Object.values(m.lab).forEach((T, i) => { const v = (L.korsat[i] as { vaqt?: number[] } | undefined)?.vaqt; if (v) for (const x of T) assert.equal(x.split('‖').length, v.length - 1, `${i + 1}-qadam`); }); });
