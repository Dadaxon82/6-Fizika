/** Uch tilli sahifalar sinovi: node tests/til.mjs [ro‘yxat.json] — tarjimasi yo‘q matnlarni yig‘adi. Avval sahifa ochiladi, so‘ng tugmalar bosib chiqiladi. */
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(process.env.PW_ROOT + '/x.js'); const { chromium } = require('playwright');
const chiq = process.argv[2], hammasi = {};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let yomon = 0;
/** Sahifadagi hamma boshqaruvni ishlatadi: dastur chiqaradigan yozuvlar ham tekshirilsin. */
async function bosib(p, f) {
  const js = (fn, a) => p.evaluate(fn, a); await js(() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); });
  await js(() => { document.querySelectorAll('[data-hint]').forEach((b) => { for (let i = 0; i < 3; i++) b.click(); }); document.querySelectorAll('.quiz').forEach((z) => { z.querySelector('input').click(); z.querySelector('[data-check]').click(); }); });
  await p.waitForTimeout(100); await js(() => document.querySelectorAll('.quiz').forEach((z) => { z.querySelectorAll('.q').forEach((q) => q.querySelector(`input[value="${q.dataset.a}"]`)?.click()); z.querySelector('[data-check]').click(); }));
  await js(() => { if (window.__sahna) for (const x of Object.values(window.__sahna)) x.surat(0.5); }); // 3D sahnadagi yozuvlar ham tarjima qilinganmi
  if (!/mavzu/.test(f)) return;
  for (const v of ['5', '4,9 N', '49 N', '3 kg', '4 xx', '1 N', '']) { await js((v) => document.querySelectorAll('.sub[data-ans]').forEach((s) => { const i = s.querySelector('input'); if (!i) return; i.value = v; s.querySelector('button').click(); }), v); await p.waitForTimeout(60); }
  await js(() => { document.querySelectorAll('.reja').forEach((r) => { r.querySelectorAll('[role=tab]').forEach((t) => t.click()); r.querySelectorAll('[data-xato]').forEach((b) => b.click()); }); document.querySelectorAll('[data-copy]').forEach((b) => b.click()); });
  await p.waitForTimeout(100); await js(() => document.querySelectorAll('.reja').forEach((r) => { r.querySelectorAll('input[type=radio]').forEach((i) => { i.click(); r.querySelectorAll('[role=tab]')[4].click(); }); }));
  for (const v of ['1', '2']) { await js((v) => document.querySelectorAll('.rubrik select, .rub select, select[data-h0]').forEach((s) => { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }), v); await p.waitForTimeout(60); }
  // animatsiyalar
  const kn = p.locator('[data-kanvas]'); for (let i = 0; i < await kn.count(); i++) { const k = kn.nth(i); await k.scrollIntoViewIfNeeded(); await k.locator('[data-k=go]').click(); await k.locator('.opt-list input').first().check({ force: true }); await k.locator('[data-k=go]').click(); await p.waitForTimeout(150); await k.locator('[data-k=stop]').click(); await p.waitForTimeout(50); await k.locator('[data-k=stop]').click(); await p.waitForTimeout(5000); }
  if (!/6-7-1/.test(f)) return motor(p, js, f);
  // laboratoriya (7.1)
  await p.locator('#tajriba').scrollIntoViewIfNeeded(); await p.waitForFunction(() => window.__lab, null, { timeout: 60000 }); const L = (s) => js((s) => document.querySelector(s).click(), s), pick = (n, v) => js(([n, v]) => document.querySelector(`[name=${n}][value="${v}"]`).click(), [n, v]);
  for (let i = 0; i < 11; i++) { await L('#lb-demo-next'); await p.waitForTimeout(50); }
  await L('#lb-2d'); await L('#lb-start'); await p.waitForTimeout(50); await L('[data-shot=yaqin]'); await p.waitForTimeout(50); await L('#lb-mount'); await js(() => { const z = document.querySelector('#lb-zero'); for (const v of [0.1, -0.2]) { z.value = v; z.dispatchEvent(new Event('input', { bubbles: true })); } }); await p.waitForTimeout(50); await L('#lb-start'); await L('#lb-check'); await p.waitForTimeout(50); await L('#lb-line');
  const yoz = async (v) => { await js((v) => { const i = document.querySelector('#lb-val'); i.value = v; document.querySelector('#lb-form button').click(); }, v); await p.waitForTimeout(40); }; await yoz('9'); await yoz('1');
  for (const [w, l, v] of [['yer', '1', '1'], ['yer', '4', '3,9'], ['oy', '4', '0,65'], ['oy', '2', '0,9'], ['mars', '3', '1,1'], ['yer', 'tosh', '2,4']]) { await pick('lb-world', w); await pick('lb-load', l); await L('#lb-start'); await p.waitForTimeout(80); await L('#lb-pause'); await p.waitForTimeout(80); await L('#lb-pause'); await p.waitForFunction(() => __lab.exp.phase === 'tinch', null, { timeout: 60000 }); await yoz(v); }
  await js(() => { const h = document.querySelector('#faraz-tanlov'); h.value = '2'; }); await L('#lb-check'); await p.waitForTimeout(50); await L('[data-del="4"]'); await L('#lb-check'); await p.waitForTimeout(50); await L('#lb-line'); await L('#lb-copy'); await L('#lb-csv'); await p.waitForTimeout(50);
  for (const v of ['', '0,25', '100', '250']) { await js((v) => { document.querySelector('#tosh-javob').value = v; document.querySelector('#tosh-form').requestSubmit(); }, v); await p.waitForTimeout(40); }
  await L('[data-mode=tarozi]'); await L('#lb-bal'); for (const [w, l, et] of [['oy', '3', 0], ['oy', '3', 300], ['mars', 'tosh', 250], ['yer', '1', 200]]) { await pick('lb-world', w); await pick('lb-load', l); await js((v) => { const i = document.querySelector('#lb-et'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, et); await L('#lb-bal'); await p.waitForTimeout(60); }
  await L('#lb-full'); await p.waitForTimeout(60); await L('#lb-full'); await L('#lb-reset'); await p.waitForTimeout(60); await L('#lb-clear'); await p.waitForTimeout(40); await L('#lb-clear'); await p.waitForTimeout(80);
}
/** Umumiy laboratoriya dvigateli: namoyish, hamma boshqaruv, o‘lchash, xato va to‘g‘ri qaydlar, tekshirish. */
async function motor(p, js, f) {
  const X = (k) => js((k) => document.querySelector(`[data-lab] [data-x="${k}"]`)?.click(), k), kut = (n = 60) => p.waitForTimeout(n), [, b, m] = f.match(/6-(\d+)-(\d+)/), kod = `${b}-${m}`;
  await p.locator('[data-lab]').scrollIntoViewIfNeeded(); await kut(1500); await js(() => document.querySelectorAll('[data-lab] [data-shot]').forEach((x) => x.click()));
  for (let i = 0; i < 14 && !(await js(() => document.querySelector('[data-lab] [data-x=demo]').hidden)); i++) { await X('dnext'); await kut(); }
  const olcha = async (tog) => { await js(([kod, tog]) => { const F = document.querySelector('[data-lab] [data-x=form]'); F.querySelectorAll('[data-o]').forEach((i, k) => { const s = [...document.querySelectorAll('[data-lab] .flat text')].map((x) => x.textContent).filter((x) => /: [−\d]/.test(x))[k]; i.value = tog && s ? s.match(/: ([−\d.,]+)/)[1] : '1'; }); F.requestSubmit(); }, [kod, tog]); await kut(); };
  await X('check'); await kut(); await olcha(false); await js(() => { document.querySelector('[data-lab] [data-o]').value = 'x'; document.querySelector('[data-lab] [data-x=form]').requestSubmit(); }); await kut(); await X('d2'); await kut();
  const S = await js(() => [...document.querySelectorAll('[data-lab] [data-c]')].map((c) => [...c.querySelectorAll('input[type=radio]')].map((i) => i.name + '|' + i.value)).filter((x) => x.length)); const T = S.length ? S : [[null]];
  for (const G of T) for (const v of G) { if (v) await js((v) => { const [n, w] = v.split('|'); document.querySelector(`[name="${n}"][value="${w}"]`).click(); }, v); await kut(); await X('start'); await kut(300); for (let i = 0; i < 5; i++) { await X('pause'); await kut(); await olcha(i > 0); await X('pause'); await kut(500); } await X('reset'); await kut(); }
  await X('check'); await kut(); await js(() => { for (let i = 0; i < 99; i++) { const r = [...document.querySelectorAll('[data-lab] tbody tr')].find((x) => x.textContent.includes('✗')); if (!r) break; r.querySelector('[data-del]').click(); } }); await kut(); await X('check'); await kut(); await X('csv'); await kut(); await X('full'); await kut(); await X('full'); await X('clear'); await kut(); await X('clear'); await kut();
}
const M = (process.env.MAVZU ?? '7-1,1-1').split(','), F = M.flatMap((k) => ['mavzu', 'mashq', 'masala', ...(/data-uch/.test(fs.readFileSync(`dist/oqituvchi-6-${k}.html`, 'utf8')) ? ['oqituvchi'] : [])].map((t) => `${t}-6-${k}.html`));
await Promise.all((chiq ? ['ru'] : ['ru', 'en']).flatMap((til) => F.map((f) => [til, f])).map(async ([til, f]) => {
  const c = await b.newContext({ offline: true, viewport: { width: 1280, height: 860 } }); await c.addInitScript((t) => { try { localStorage.setItem('f6-til', t); } catch {} }, til);
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('file://' + path.resolve('dist', f)); await p.waitForFunction(() => window.__yoqTarjima, null, { timeout: 30000 }); await p.waitForTimeout(600);
  if (!chiq || process.argv[3]) await bosib(p, f);
  const yoq = await p.evaluate(() => document.querySelector('[data-uch] script[data-lugat]') ? [...window.__yoqTarjima] : ['TIL YOQILMADI']); hammasi[f] = yoq; if (yoq.length || errs.length) yomon++;
  console.log(`${yoq.length || errs.length ? 'O‘TMADI' : 'O‘TDI '} | ${til} | ${f} | tarjimasiz: ${yoq.length}`, yoq.slice(0, 20).join(' ¦ '), errs.join(' | ')); await c.close();
}));
await b.close(); if (chiq) fs.writeFileSync(chiq, JSON.stringify(hammasi, null, 1)); process.exit(yomon ? 1 : 0);
