/** node tools/son-tekshir.mjs [k …] — tarjimadagi sonlar o‘zbekcha matndagi sonlarga mosligini tekshiradi (surilib ketgan qatorlarni topadi). */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = 'src/content/til/', K = process.argv.slice(2), F = K.length ? K.map((k) => k + '.mjs') : fs.readdirSync(D);
const S = (x) => (x.replace(/<a [^>]*>|\$\d/g, '').match(/\d+(?:[.,]\d+)?/g) ?? []).map((a) => a.replace('.', ',')).sort().join(' ');
let jami = 0;
for (const f of F) for (const [k, v] of Object.entries((await import(pathToFileURL(path.resolve(D + f)))).default)) v.forEach((x, i) => { if (S(k) !== S(x)) { jami++; console.log(`${f} ${['ru', 'en'][i]}: «${k.slice(0, 90).replace(/\n/g, ' ')}» → «${x.slice(0, 90).replace(/\n/g, ' ')}» [${S(k)} | ${S(x)}]`); } });
console.log(jami, 'farq');
