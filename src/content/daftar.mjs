/** Mashq daftari va masalalar daftari yig‘uvchisi. Mazmun: src/content/mashq/b<bob>.mjs, src/content/masala/b<bob>.mjs (kaliti «bob-mavzu»). */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { sec, table, call, quiz, calc, open, card } from './lib.mjs'; import { formulaT, rasm } from './yig.mjs'; import { Y } from './tarjima.mjs';
const D = path.dirname(fileURLToPath(import.meta.url)), BIR = new Set([...fs.readFileSync(path.join(D, '../yechim/birlik.ts'), 'utf8').match(/const UNITS[^=]*= \{(.*)\};/)[1].matchAll(/(?:'([^']+)'|([\wа-я‘²³°%]+)): \[/g)].map((m) => m[1] ?? m[2]));
const uz = (x) => String(x).replace('.', ',').replace('-', '−').replace(/^(−?\d+)(?=\d{3}(,|$))/, '$1 ');
/** «0,15 · 9,8» ko‘rinishidagi sonli ifodani hisoblaydi; harf aralashsa null. */
const son = (s) => { const t = s.replace(/≈.*$/, '').replace(/(\d)\s(?=\d{3}(?!\d))/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/\s/g, ''); return /^[\d.*/+\-()]+$/.test(t) ? Function(`return (${t})`)() : null; };
/** Hisob bandi: N(savol, javob, birlik, berilgan, qonun, son qo‘yilgani, tekshirish, chetlanish?) */
export const N = (ask, ans, unit, given, law, sub, check, tol) => ({ ask, ans, unit, given, law, sub, check, tol });
/** Ochiq savol: namuna javob bo‘lmasa, o‘qituvchi baholaydi. */
export const S = (ask, javob = '') => ({ ask, javob });
/** Topshiriq kartasi: shart va bandlar. Shart satr yoki {t, foto, jad}. */
export const V = (shart, ...b) => ({ shart, b });
function qur(T, tur) {
  const [, b, m] = T.k.split('.'), pr = T.pr ?? `m${b}-${m}-`, KOD = `F6-${b.padStart(2, '0')}${m.padStart(2, '0')}`; let c = 0, k = 0, hn = 0; const kalit = [];
  const xato = (t) => { throw new Error(`${T.k} ${tur}: ${t}`); };
  const band = (x) => { c++; if (x.javob !== undefined) return open(`${pr}h${tur}${c}o`, x.ask, x.javob); hn++;
    if (!BIR.has(x.unit)) xato(`birlik noma’lum: ${x.unit} — ${x.ask}`); if (!x.check || typeof x.ans !== 'number') xato(`to‘liq emas: ${x.ask}`); const v = son(x.sub); if (v === null) xato(`ifoda hisoblanmaydi: ${x.sub}`); const tol = x.tol ? x.tol / Math.abs(x.ans || 1) : 0.02; if (Math.abs(v - x.ans) > Math.max(Math.abs(x.ans) * Math.min(tol, 0.02), 1e-9)) xato(`${x.sub} = ${v}, javob ${x.ans}`);
    const natija = `${Math.abs(v - x.ans) > 1e-9 ? '≈ ' : ''}${uz(x.ans)} ${x.unit === 'marta' ? 'marta' : x.unit}`; kalit.push(`${tur.toUpperCase()}${k}: ${natija}`);
    return calc({ id: `${pr}h${tur}${c}`, ask: x.ask, ans: x.ans, unit: x.unit, tol, given: x.given, find: x.ask.replace(/<[^>]+>/g, '').replace(/^[a-d]\)\s*/, '').replace(/\?$/, ''), si: 'Kattaliklar bir xil birlikdami, tekshiring; kerak bo‘lsa, avval o‘tkazing.', law: x.law, express: 'Noma’lumni bir tomonda qoldiring.', sub: x.sub, result: natija, check: x.check }); };
  const shart = (s) => (typeof s === 'string' ? s : `${s.t}`), suratlar = new Set(), bir = (f) => { const n = JSON.stringify(f[0]); if (suratlar.has(n)) xato('surat takrorlangan: ' + n); suratlar.add(n); return rasm(...f); }, ich = (s) => (typeof s === 'string' ? '' : `${s.foto ? bir(s.foto) : ''}${s.jad ? table(...s.jad) : ''}`);
  const karta = (v, chip) => { k++; return card(`${KOD}-${tur === 'm' ? 'M' : 'S'}${k}`, [chip], shart(v.shart), ich(v.shart) + v.b.map((x, i) => band(v.b.length > 1 ? { ...x, ask: `<b>${'abcd'[i]})</b> ${x.ask}` } : x)).join('')); };
  const savol = ([q, a, v, w, x]) => { if (v.length !== 4 || x.length !== 3) xato('savol: ' + q); let j = 0; return [q, '', a, v, w, Object.fromEntries([0, 1, 2, 3].filter((i) => i !== a).map((i) => [i, x[j++]]))]; };
  return { bir, b, m, pr, KOD, karta, savol, kalit, xato, get k() { return k; }, get hn() { return hn; } };
}
const tur = { a: ['a', 'tayanch'], b: ['g', 'o‘rta'], c: ['v', 'murakkab'], h: ['g', 'hayotiy vaziyat'], t: ['c', 'tadqiqot'] };
export function mashqYig(T, X) {
  const Q = qur(T, 'm'), d = T.dars({ H: () => '', O: () => '', KOD: '', pr: '', lab: '' }), f = `mavzu-6-${Q.b}-${Q.m}.html`; let n = 0; const s = (id, t, h) => sec(`${Q.pr}q-${id}`, ++n, t, h); if (X.A.length !== 3 || X.M.length < 2 || X.quiz.length !== 3 || X.H.length < 2) Q.xato('band soni');
  const bosh = Q.bir(X.foto), amaliy = X.A.map((v) => Q.karta(v, tur.a)).join(''), mur = X.M.map((v) => Q.karta(v, tur.c)).join(''), hay = X.H.map((v) => Q.karta(v, tur.h)).join('');
  const secs = [
    s('maqsad', 'Ushbu mashqda', `<p>${Y(`${X.maqsad} Mashq uch pog‘onadan iborat: <b>diqqat</b>, <b>amaliy</b> va <b>murakkab</b> vazifa. So‘ng hayotiy vaziyat beriladi.`, (t) => [`${t(X.maqsad)} Упражнения идут в три ступени: <b>разминка</b>, <b>практика</b> и <b>сложные задания</b>. Затем даётся жизненная ситуация.`, `${t(X.maqsad)} The exercises have three levels: <b>warm-up</b>, <b>practice</b> and <b>challenge</b>. Then comes a real-life situation.`])}</p>${bosh}<p>Javobni birligi bilan yozing. Kasr uchun vergul ham, nuqta ham mos.</p>`),
    s('tushuncha', 'Tayanch tushunchalar', `${table(['Tushuncha', 'Ma’nosi'], d.tushuncha)}${formulaT(...d.bog)}`),
    s('diqqat', 'Diqqatingizni jamlang!', `<p>${X.diqqat}</p>${quiz(Q.pr + 'mq', X.quiz.map((q, i) => { const z = Q.savol(q); z[1] = ['bilish', 'bilish', 'tushunish'][i]; return z; }))}`),
    s('amaliy', 'Amaliy vazifa', amaliy), s('murakkab', 'Murakkab vazifa', mur),
    s('hayot', Y(`Hayotiy vaziyat: ${X.vaziyat}`, (t) => [`Жизненная ситуация: ${t(X.vaziyat)}`, `Real-life situation: ${t(X.vaziyat)}`]), `<p class="muted">Quyidagi savollar PISA va TIMSS yo‘nalishlariga o‘xshatib tuzilgan mualliflik vazifalari, rasmiy savollar emas.</p>${hay}`),
    s('eslatma', 'Eslatma', `${call('ok', 'Esda tuting', X.esla)}<p><a class="btn secondary" href="${f}#${Q.pr}lab">Laboratoriyaga qaytish</a></p>`)];
  return { secs, soni: Q.k, kalit: Q.kalit, f: `mashq-6-${Q.b}-${Q.m}.html` };
}
export function masalaYig(T, X) {
  const Q = qur(T, 's'), f = `mavzu-6-${Q.b}-${Q.m}.html`; let n = 0; const s = (id, t, h) => sec(`${Q.pr}z-${id}`, ++n, t, h); if (X.A.length !== 4 || X.B.length !== 4 || X.C.length !== 3) Q.xato('band soni');
  const bosh = Q.bir(X.foto), A = X.A.map((v) => Q.karta(v, tur.a)).join(''), B = X.B.map((v) => Q.karta(v, tur.b)).join(''), C = X.C.map((v) => Q.karta(v, tur.c)).join(''), TT = Q.karta(X.T, tur.t);
  const secs = [
    s('yol', 'Masalani qanday yechamiz?', `${bosh}<p>${Y(`<b>Namuna.</b> ${X.namuna[0]}`, (t) => [`<b>Образец.</b> ${t(X.namuna[0])}`, `<b>Worked example.</b> ${t(X.namuna[0])}`])}</p><ol class="steps8">${X.namuna[1].map((x) => `<li>${x}</li>`).join('')}</ol>${call('info', 'Tartib', 'Avval shartni o‘qib, berilganini yozing. Javobni taxmin qiling, keyin hisoblang. Oxirida birlikni va javob hayotda bo‘lishi mumkinligini tekshiring.')}`),
    s('a', 'A daraja: tayanch masalalar', A), s('b', 'B daraja: ikki qadamli masalalar', B), s('c', 'C daraja: murakkab masalalar', C), s('t', 'Tadqiqot masalasi', TT),
    s('ozim', 'O‘zimni tekshiraman', `<ul>${['Hamma javobda birlik bormi?', 'Qaysi masalada yordam ochdim? Uni ertaga yordamsiz qayta yechaman.', 'Bitta masalaning sonlarini o‘zgartirib, do‘stimga beraman.'].map((x) => `<li>${x}</li>`).join('')}</ul><p><a class="btn secondary" href="${f}#${Q.pr}nazariya">Nazariyaga qaytish</a></p>`)];
  return { secs, soni: Q.k, kalit: Q.kalit, f: `masala-6-${Q.b}-${Q.m}.html` };
}
export const yukla = async (papka) => { const r = {}, d = path.join(D, papka); if (fs.existsSync(d)) for (const x of fs.readdirSync(d)) Object.assign(r, (await import(pathToFileURL(path.join(d, x)))).default); return r; };
