/** Tarjima ishi: node tools/til.mjs royxat <k> — tarjimasi yo‘q bo‘laklarni raqamlab chiqaradi (yig‘ish + brauzerda bosib chiqish);
 * node tools/til.mjs yoz <k> <fayl> — «raqam¦ruscha¦inglizcha» qatorlarini src/content/til/<k>.mjs ga qo‘shadi. «u» bilan boshlangan raqam umumiy lug‘atga tushadi, «=matn¦ru¦en» — kaliti qo‘lda yozilgan qator. */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const [, , ish, k, fayl] = process.argv, D = 'src/content/til/', P = `node_modules/.til-${k}.json`, bor = async (n) => (fs.existsSync(D + n) ? (await import(pathToFileURL(path.resolve(D + n)))).default : {});
// Taxmin xulosasi ikki xil boshlanadi (tasdiqlandi / mos kelmadi, ikkalasi umumiy lug‘atda): izoh boshsiz saqlanadi, shunda ikkala holatda topiladi.
const boshsiz = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => { const m = k.match(/^Taxminingiz (?:tasdiqlandi|natijaga mos kelmadi)\. (.+)$/s); return m ? [m[1], v.map((x) => x.replace(/^[^.]*\. /, ''))] : [k, v]; }));
const yoz = (n, h, o0, o = boshsiz(o0)) => fs.writeFileSync(D + n, h + '\nexport default {\n' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: [${v.map((x) => JSON.stringify(x)).join(', ')}],`).join('\n') + '\n};\n'), bosh = (n) => fs.readFileSync(D + n, 'utf8').split('\nexport default')[0];
const BOSH = `/** ${k.replace('-', '.')} sahifalarining ruscha va inglizcha matni. Kalit — o‘zbekcha blokning HTML i yoki dastur yozuvi (sonlar o‘rnida #). Tekshiruv: MAVZU=${k} node tests/til.mjs */`;
if (ish === 'royxat') { // 3-argument berilsa, brauzersiz (faqat yig‘ish)
  if (!fs.existsSync(D + k + '.mjs')) yoz(k + '.mjs', BOSH, {}); const T = P + '.y', B = P + '.b'; fs.rmSync(T, { force: true }); fs.rmSync(B, { force: true });
  execFileSync('node', ['build.mjs'], { env: { ...process.env, TARJIMASIZ: T }, stdio: 'ignore' }); let X = fs.existsSync(T) ? JSON.parse(fs.readFileSync(T)) : [];
  const R = /\d+(?:[.,]\d+)?/g, brauzer = (...a) => { try { execFileSync('node', ['tests/til.mjs', B, ...a], { env: { ...process.env, MAVZU: k }, stdio: ['ignore', 'ignore', 'inherit'] }); } catch { /* tarjimasi yo‘q bo‘laklar bor */ } return Object.values(JSON.parse(fs.readFileSync(B))).flat(); };
  if (!fayl) { X = X.concat(brauzer()); const bor = new Set(X.map((x) => x.replace(R, '#'))); X = X.concat(brauzer('bos').map((x) => x.replace(R, '#')).filter((x) => !bor.has(x))); } // dastur yozuvida son o‘rniga #
  X = [...new Set(X.map((x) => x.replace(/^<b>[a-d]\)<\/b> /, '')))]; X = X.filter((x) => !X.includes(x + '?') && !X.includes(x + '.')); fs.writeFileSync(P, JSON.stringify(X)); X.forEach((x, i) => console.log(`${i}¦${x}`));
} else {
  const X = JSON.parse(fs.readFileSync(P)), M = { ...(await bor(k + '.mjs')) }, U = { ...(await bor('umumiy.mjs')) }; let u = 0;
  for (const l of fs.readFileSync(fayl, 'utf8').split('\n').filter((x) => x.trim())) { const [n, r, e, ...z] = l.split('¦'); if (!e || z.length) throw new Error('qator: ' + l); const um = n[0] === 'u', kl = n.replace(/^u/, ''), kalit = kl[0] === '=' ? kl.slice(1) : X[+kl]; if (!kalit) throw new Error('raqam: ' + l); (um ? U : M)[kalit] = [r, e]; u += um; }
  for (const o of [M, U]) for (const x of Object.values(o)) x.forEach((y, i) => { x[i] = y.replace(/\\n/g, '\n'); });
  yoz(k + '.mjs', BOSH, M); if (u) yoz('umumiy.mjs', bosh('umumiy.mjs'), U); console.log(Object.keys(M).length, 'bo‘lak');
}
