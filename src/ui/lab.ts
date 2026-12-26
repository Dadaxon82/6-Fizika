import { balanceTilt, slope, WORLDS, type WorldId } from '../physics/weight.ts';
import { Experiment, loadMass, STONE_KG, toCsv, type LoadId, type Reading } from '../physics/state.ts';
import { LabScene, type View } from '../scene/scene.ts';
import { flatSvg } from '../scene/flat.ts';
import { ayt, jimmi, jimlik, matni, type Oqim } from '../ovoz/gapir.ts';
import { QADAMLAR } from './korsatma.ts';
import { store, toNew } from './page.ts';
import { T, uchTil } from './uch.ts';
import glb from '../../public/lab.glb';

const f = (n: number, d = 2) => n.toFixed(d).replace('.', ',').replace('-', '−');
const num = (s: string) => (s.trim() ? Number(s.trim().replace(',', '.').replace(/\s*(N|g)$/i, '')) : NaN);
const COLOR: Record<WorldId, string> = { yer: '#3b82f6', oy: '#d97706', mars: '#e11d48' };
const W = Object.keys(WORLDS) as WorldId[];
const HYP = ['Yerdagidan ko‘proq cho‘zadi', 'Yerdagidek cho‘zadi', 'Yerdagidan kamroq cho‘zadi'];

const HTML = `
<div class="v3" id="tajriba"><div class="v3-head"><b>Virtual laboratoriya: massa va og‘irlik</b><div class="v3-tags"><span class="v3-tag">ideal model</span><span class="v3-tag" id="lb-att" data-tayyor>1-urinish</span></div></div>
<div class="bosqich" role="group" aria-label="Ish bosqichi"><button type="button" class="secondary" data-bosqich="1"><b>1-bosqich.</b> Tizim tushuntiradi</button><button type="button" class="secondary" data-bosqich="2"><b>2-bosqich.</b> O‘zim bajaraman</button></div>
<div class="korsat" id="lb-demo" data-tayyor><p class="korsat-n" id="lb-demo-n"></p><p class="korsat-t" id="lb-demo-t" aria-live="polite"></p><div class="korsat-p" aria-hidden="true"><i id="lb-demo-p"></i></div><div class="v3-bar"><button type="button" class="v3-btn wide on" id="lb-demo-go" disabled></button><button type="button" class="v3-btn wide" id="lb-demo-stop"></button><button type="button" class="v3-btn wide" id="lb-demo-prev"></button><button type="button" class="v3-btn wide" id="lb-demo-next"></button><button type="button" class="v3-btn wide" data-ovozli id="lb-ovoz"></button></div><div class="qadamlar" id="lb-demo-q" role="group"></div><p class="muted kichik" id="lb-demo-u" role="status"></p></div>
<div id="lb-vazifa" hidden><p><b>Endi o‘zingiz bajaring.</b> Bajarilgan ish belgilanadi. Farazingiz to‘g‘rimi, shu o‘lchovlar ko‘rsatadi.</p><ul class="vazifa" id="lb-vazifa-l"></ul></div>
<div class="lab-modes" role="group" aria-label="Asbob"><button type="button" class="secondary" data-mode="dinamometr" aria-pressed="true">Dinamometr: og‘irlik</button><button type="button" class="secondary" data-mode="tarozi" aria-pressed="false">Shayinli tarozi: massa</button></div>
<details class="lab-hint" id="lb-hint"><summary>Yordam: keyingi qadamni eslatish</summary><p class="lab-next" id="lb-next" role="status"></p></details>
<div class="v3-grid"><div class="lab-left"><div class="v3-stage" id="lb-stage" tabindex="0" role="application" aria-label="Laboratoriya sahnasi. Strelkalar kamerani buradi, plus va minus yaqinlashtiradi, nol boshlang‘ich ko‘rinishga qaytaradi."><p class="v3-nogl" id="lb-wait">3D jihozlar yuklanmoqda…</p><div class="flat" id="lb-flat" hidden></div></div>
<div class="v3-cam"><button type="button" class="v3-btn" data-shot="umumiy">Umumiy</button><button type="button" class="v3-btn" data-shot="yaqin">Shkala</button><button type="button" class="v3-btn" id="lb-2d" aria-pressed="false">2D</button><button type="button" class="v3-btn" id="lb-full" aria-label="To‘liq ekran" title="To‘liq ekran">⛶</button></div></div>
<div class="v3-side"><div class="v3-ctl">
<fieldset class="seg"><legend>Joy</legend>${W.map((w, i) => `<label><input type="radio" name="lb-world" value="${w}"${i ? '' : ' checked'}><span>${WORLDS[w].name}</span></label>`).join('')}</fieldset>
<div data-for="dinamometr"><button type="button" class="v3-btn wide" id="lb-mount">1. Shtativga osish</button>
<div class="v3-row"><label for="lb-zero">2. Nol vinti: <output id="lb-zero-o"></output></label><input id="lb-zero" type="range" min="-0.3" max="0.3" step="0.02" value="0"></div></div>
<fieldset class="seg"><legend>Yuk</legend>${[0, 1, 2, 3, 4, 'tosh'].map((l) => `<label><input type="radio" name="lb-load" value="${l}"${l ? '' : ' checked'}><span>${l === 'tosh' ? 'tosh' : l ? l + '00 g' : 'yo‘q'}</span></label>`).join('')}</fieldset>
<div class="v3-row" data-for="tarozi" hidden><label for="lb-et">O‘ng pallaga tarozi toshlari: <output id="lb-et-o">0 g</output></label><input id="lb-et" type="range" min="0" max="450" step="50" value="0"></div></div>
<div class="v3-bar" data-for="dinamometr"><button type="button" class="v3-btn wide on" id="lb-start">Boshlash</button><button type="button" class="v3-btn wide" id="lb-pause" disabled>To‘xtatish</button><button type="button" class="v3-btn wide" id="lb-reset">Qayta boshlash</button></div>
<div class="v3-read" data-for="dinamometr"><span>Tajriba vaqti</span><b id="lb-time">0,0 s</b><span>Ko‘rsatkich holati</span><b id="lb-phase">tayyor</b><span>Shkala bo‘lim qiymati</span><b>0,1 N</b></div>
<form class="ans-row" data-for="dinamometr" id="lb-form"><label class="u" for="lb-val">O‘qiganim, N</label><input id="lb-val" type="text" inputmode="decimal" autocomplete="off" placeholder="masalan: 1,5"><button class="primary" type="submit">Jadvalga yozish</button></form>
<div data-for="tarozi" hidden><p class="fbk info" id="lb-tilt" role="status"></p><button type="button" class="v3-btn wide on" id="lb-bal">Kuzatuvni yozish</button><ul id="lb-ballist" class="muted"></ul></div>
<p class="v3-status" id="lb-msg" role="status"></p></div></div></div>
<h3>Jadval va grafik</h3><p class="muted">Jadvalda faqat o‘zingiz o‘qigan qiymatlar turadi. Satr ustiga borsangiz, grafikdagi nuqtasi ajraladi. Kamida uch xil massani o‘lchang.</p>
<div class="two lab-out"><div class="tw"><table class="t" id="lb-table"><thead><tr><th>Urinish</th><th>Joy</th><th>Massa, kg</th><th>Og‘irlik, N</th><th>Tekshiruv</th></tr></thead><tbody></tbody></table></div><div><svg class="v3-graph" id="lb-graph" viewBox="0 0 460 330" role="img" aria-label="Og‘irlikning massaga bog‘lanish grafigi. Qiymatlar yonidagi jadvalda berilgan."></svg></div></div>
<div class="v3-bar lab-tools"><button type="button" class="v3-btn wide" id="lb-check">O‘lchovlarni tekshirish</button><button type="button" class="v3-btn wide" id="lb-line" aria-pressed="false">Model chizig‘i</button><button type="button" class="v3-btn wide" id="lb-csv">CSV saqlash</button><button type="button" class="v3-btn wide" id="lb-copy">CSV nusxalash</button><button type="button" class="v3-btn wide" id="lb-clear">Jadvalni tozalash</button></div>
<p class="v3-status" id="lb-out" role="status"></p>`;

export function mountLab(root: HTMLElement): void {
  root.innerHTML = HTML;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!, all = <T extends HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const own = new Experiment(); let e = own; let mode: View['mode'] = 'dinamometr', etalon = 0, scene: LabScene | null = null, flat = false, checked = false, line = false;
  let demo = true, qadam = 0, yuradi = false, burash: number | null = null, oqim: Oqim | null = null, aytildi = false, nolBor = false, togri = false; const palla = new Set<string>();
  const stage = $('#lb-stage'), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const say = (t: string, bad = false) => { const m = $('#lb-msg'); m.textContent = t; m.classList.toggle('bad', bad); };
  const view = (): View => ({ mode, mounted: e.mounted, shownN: e.mounted ? e.shown : Math.max(-0.3, e.zeroShift), zeroScrew: e.zeroScrew, load: e.load, loaded: mode === 'tarozi' || (e.mounted && e.phase !== 'tayyor'), world: e.world, tilt: balanceTilt(mode === 'tarozi' ? e.mass : 0, mode === 'tarozi' ? etalon / 1000 : 0, e.g)!, etalon });

  function sync(): void {
    all('[data-for]').forEach((x) => { x.hidden = x.dataset.for !== mode; }); all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    all<HTMLInputElement>('[name=lb-world]').forEach((i) => { i.checked = i.value === e.world; }); all<HTMLInputElement>('[name=lb-load]').forEach((i) => { i.checked = i.value === String(e.load); });
    const mb = $<HTMLButtonElement>('#lb-mount'); mb.disabled = e.mounted; mb.textContent = e.mounted ? '1. Shtativga osilgan ✓' : '1. Shtativga osish';
    const z = $<HTMLInputElement>('#lb-zero'); z.disabled = !e.mounted; z.value = String(e.zeroScrew); $('#lb-zero-o').textContent = e.zeroScrew === 0 ? 'burilmagan' : `${e.zeroScrew > 0 ? 'pastga' : 'yuqoriga'} ${Math.round(Math.abs(e.zeroScrew) / 0.02)} qadam`;
    $('#lb-et-o').textContent = `${etalon} g`; $<HTMLInputElement>('#lb-et').value = String(etalon); $('#lb-att').textContent = T(root)(`${e.attempt}-urinish`, `попытка ${e.attempt}`, `attempt ${e.attempt}`);
    const p = $<HTMLButtonElement>('#lb-pause'); p.disabled = e.phase !== 'ishlamoqda' && e.phase !== 'pauza'; p.textContent = e.phase === 'pauza' ? 'Davom ettirish' : 'To‘xtatish';
    $('#lb-phase').textContent = { tayyor: 'tayyor', ishlamoqda: 'qimirlayapti', pauza: 'pauza', tinch: 'tinch, o‘qish mumkin' }[e.phase];
    const t = view().tilt; $('#lb-tilt').textContent = !e.mass && !etalon ? 'Ikkala palla bo‘sh.' : t === 0 ? 'Muvozanat: mil o‘rtadagi belgida turibdi.' : t > 0 ? 'Chap palla (yuk) pastda.' : 'O‘ng palla (tarozi toshlari) pastda.';
    $('#lb-next').innerHTML = '<b>Keyingi qadam.</b> ' + (mode === 'tarozi' ? (e.load === 0 ? 'Chap pallaga qo‘yiladigan yukni tanlang.' : t !== 0 ? 'Mil o‘rtaga kelguncha o‘ng pallaga tarozi toshlarini qo‘shing.' : 'Kuzatuvni yozing, so‘ng joyni almashtirib, muvozanat saqlanishini tekshiring.')
      : !e.mounted ? 'Dinamometrni shtativga osing.' : e.phase === 'tayyor' && !e.zeroOk ? '«Shkala» ko‘rinishini oching va vint bilan ko‘rsatkichni 0 belgisiga keltiring.' : e.load === 0 ? 'Yukni tanlang.' : e.phase === 'tayyor' ? '«Boshlash»ni bosing: yuk ilgakka osiladi.' : e.phase === 'tinch' ? 'Shkalani o‘qing va qiymatni jadvalga yozing.' : e.phase === 'pauza' ? 'Tajriba to‘xtab turibdi. «Davom ettirish»ni bosing.' : 'Ko‘rsatkich tinchlanishini kuting.');
    if (flat) $('#lb-flat').innerHTML = flatSvg(view()); vazifa();
  }

  // ---------- 2-bosqich: o‘quvchi bajargan ishlar ----------
  function vazifa(): void {
    if (demo) return; if (e.mounted && e.zeroOk) nolBor = true;
    const son = (w: WorldId) => new Set(e.readings.filter((r) => r.world === w && r.load !== 'tosh').map((r) => r.load)).size, Y4 = son('yer'), O = son('oy');
    const L: [string, boolean, string][] = [['Dinamometrni osdim va nolini sozladim', nolBor, ''], ['Yerda 4 xil yukni o‘lchadim', Y4 >= 4, `${Y4}/4`], ['Oyda 4 xil yukni o‘lchadim', O >= 4, `${O}/4`], ['Tarozida 3 joyda muvozanatni yozdim', palla.size >= 3, `${palla.size}/3`], ['O‘lchovlarni tekshirdim, xato qolmadi', togri, '']];
    $('#lb-vazifa-l').innerHTML = L.map(([t, ok, n]) => `<li class="${ok ? 'ok' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> ${t}${n ? ` <b>${n}</b>` : ''}<span class="sr">${ok ? ' — bajarildi' : ' — hali bajarilmadi'}</span></li>`).join('');
  }

  function table(): void {
    $('#lb-table tbody').innerHTML = e.readings.length ? e.readings.map((r) => `<tr tabindex="0" data-id="${r.id}"><td>${r.attempt}</td><td>${WORLDS[r.world].name}</td><td>${r.mass === null ? 'tosh: ?' : f(r.mass, 1)}</td><td>${String(r.value).replace('.', ',')}</td><td>${checked ? verdict(r) : '—'} <button type="button" class="row-x" data-del="${r.id}" aria-label="Bu qaydni o‘chirish" title="O‘chirish">×</button></td></tr>`).join('') : '<tr><td colspan="5">Hali o‘lchov yo‘q.</td></tr>';
    graph();
  }
  function verdict(r: Reading): string {
    if (Math.abs(r.value - r.actual) > 0.0501) return '✗ shkalani qayta o‘qing';
    return Math.abs(r.actual - loadMass(r.load) * WORLDS[r.world].g) > 0.011 ? '△ o‘qish to‘g‘ri, lekin nol sozlanmagan' : '✓ bo‘lim aniqligida to‘g‘ri';
  }
  const X = (m: number) => 58 + m * 860, Y = (p: number) => 280 - p * 60;
  function graph(): void {
    let s = ''; for (let i = 0; i <= 4; i++) s += `<path d="M${X(i / 10)} 40V280" class="gl"/><text x="${X(i / 10)}" y="298" text-anchor="middle">${f(i / 10, 1)}</text><path d="M58 ${Y(i)}H402" class="gl"/><text x="48" y="${Y(i) + 4}" text-anchor="end">${i}</text>`;
    s += '<path d="M58 34V280H410" class="ax"/><text x="234" y="320" text-anchor="middle">Massa m, kg</text><text x="58" y="22" text-anchor="middle">Og‘irlik P, N</text>';
    W.forEach((w, i) => { s += mark(w, 260 + i * 62, 18, '') + `<text x="${270 + i * 62}" y="22">${WORLDS[w].name}</text>`; });
    if (line) W.forEach((w) => { s += `<path d="M${X(0)} ${Y(0)}L${X(0.4)} ${Y(0.4 * WORLDS[w].g)}" stroke="${COLOR[w]}" stroke-width="1.8" stroke-dasharray="6 5"/>`; });
    e.readings.forEach((r) => { if (r.mass !== null && r.value <= 4.1) s += mark(r.world, X(r.mass), Y(r.value), `data-id="${r.id}"`); });
    $('#lb-graph').innerHTML = s;
  }
  const mark = (w: WorldId, x: number, y: number, at: string) => `<path ${at} class="pt" fill="${COLOR[w]}" d="${w === 'yer' ? `M${x - 5.5} ${y}a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0` : w === 'oy' ? `M${x - 5} ${y - 5}h10v10h-10z` : `M${x} ${y - 6.5}l6.5 11h-13z`}"/>`;
  const hi = (id: string | undefined) => root.querySelectorAll('[data-id]').forEach((x) => x.classList.toggle('hi', !!id && (x as HTMLElement).dataset.id === id));
  for (const ev of ['pointerover', 'focusin']) $('.lab-out').addEventListener(ev, (x) => hi((x.target as Element).closest<HTMLElement>('[data-id]')?.dataset.id));

  $('#lb-table').addEventListener('click', (x) => { const b = (x.target as Element).closest<HTMLElement>('[data-del]'); if (b) { e.remove(Number(b.dataset.del)); togri = false; table(); vazifa(); $('#lb-out').textContent = 'Qayd o‘chirildi.'; } });
  // ---------- boshqaruv ----------
  const setLoad = (l: LoadId) => { e.setLoad(l); say(''); sync(); };
  const setMode = (m: View['mode']) => { mode = m; e.toReady(); scene?.shot(m === 'tarozi' ? 'tarozi' : 'umumiy'); say(''); sync(); };
  const mountDyn = () => { if (!e.mounted) { e.mount(); say('Dinamometr osildi. Endi nol holatini tekshiring.'); sync(); } };
  all('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode as View['mode'])));
  all<HTMLInputElement>('[name=lb-world]').forEach((i) => i.addEventListener('change', () => { e.setWorld(i.value as WorldId); say(`${WORLDS[e.world].at}: 1 kg jismga ${f(e.g, e.world === 'oy' ? 2 : 1)} N kuch ta’sir qiladi.`); sync(); }));
  all<HTMLInputElement>('[name=lb-load]').forEach((i) => i.addEventListener('change', () => setLoad(i.value === 'tosh' ? 'tosh' : (Number(i.value) as LoadId))));
  $('#lb-mount').addEventListener('click', mountDyn);
  $<HTMLInputElement>('#lb-zero').addEventListener('input', (x) => { e.setZero(Math.round(Number((x.target as HTMLInputElement).value) * 50) / 50); sync(); });
  $<HTMLInputElement>('#lb-et').addEventListener('input', (x) => { etalon = Number((x.target as HTMLInputElement).value); sync(); });
  $('#lb-start').addEventListener('click', () => { const er = e.start(); say(er ?? '', !!er); if (!er && reduced) e.finish(); sync(); });
  $('#lb-pause').addEventListener('click', () => { e.toggle(); sync(); });
  $('#lb-reset').addEventListener('click', () => { e.reset(); etalon = 0; checked = false; scene?.shot('umumiy'); say(`${e.attempt}-urinish boshlandi. Oldingi natijalar jadvalda qoldi.`); table(); sync(); });
  $<HTMLFormElement>('#lb-form').addEventListener('submit', (x) => {
    x.preventDefault(); const i = $<HTMLInputElement>('#lb-val'), r = e.record(num(i.value));
    if (typeof r === 'string') { say(r, true); return; } i.value = ''; checked = togri = false; say('Yozildi. Boshqa massa yoki boshqa joyni tanlang.'); table(); vazifa();
  });
  $('#lb-bal').addEventListener('click', () => { const t = view().tilt, li = document.createElement('li'); if (e.load === 0) { $('#lb-tilt').textContent = 'Avval yukni tanlang.'; return; } if (t === 0) palla.add(e.world); li.textContent = `${WORLDS[e.world].at}: ${e.load === 'tosh' ? 'tosh' : loadMass(e.load) * 1000 + ' g yuk'} va ${etalon} g tarozi toshi — ${t === 0 ? 'muvozanat' : 'muvozanat yo‘q'}`; $('#lb-ballist').append(li); vazifa(); });
  $('#lb-check').addEventListener('click', () => {
    const o = $('#lb-out'); if (e.readings.length < 3) { o.textContent = 'Tekshirishdan oldin kamida uchta o‘lchovni jadvalga yozing.'; return; }
    checked = true; table(); const wrong = e.readings.filter((r) => !verdict(r).startsWith('✓')).length; store.set('n-lab', `${e.readings.length - wrong}/${e.readings.length}`);
    togri = !wrong; vazifa();
    if (wrong) { o.textContent = `${wrong} ta qaydda xato bor. Uni × bilan o‘chirib, qayta o‘lchang. Qiyalik shundan keyin hisoblanadi.`; return; }
    const q: string[] = [];
    for (const w of W) { const r = e.readings.filter((k) => k.world === w && k.mass !== null).sort((a, b) => a.mass! - b.mass!); if (r.length > 1) { const s = slope(r[0].mass!, r[0].value, r[r.length - 1].mass!, r[r.length - 1].value); if (s !== null) q.push(`${WORLDS[w].name}: ${f(s, 1)} N/kg`); } }
    const saved = (document.getElementById('faraz-tanlov') as HTMLSelectElement | null)?.value; const h = saved ? ` Farazingiz: «400 g yuk Oyda prujinani ${HYP[Number(saved)].toLowerCase()}». Jadval uni tasdiqlaydimi?` : '';
    o.textContent = (q.length ? `Siz o‘qigan nuqtalardan grafik qiyaligi — ${q.join('; ')}. Bu 1 kg massaga to‘g‘ri keladigan og‘irlik.` : 'Grafik qiyaligini topish uchun bir joyda kamida ikki xil massani o‘lchang.') + h;
  });
  $('#lb-line').addEventListener('click', (x) => { if (e.readings.length < 3) { $('#lb-out').textContent = 'Model chizig‘i uchta o‘lchovdan keyin ochiladi: avval o‘zingiz xulosa qiling.'; return; } line = !line; (x.currentTarget as HTMLElement).setAttribute('aria-pressed', String(line)); graph(); });
  if (window.self !== window.top) $('#lb-csv').remove(); // ko‘rish oynasi fayl yuklashni taqiqlaydi: u yerda «nusxalash» qoladi
  else $('#lb-csv').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toNew(toCsv(e.readings))], { type: 'text/csv' })); a.download = 'massa-va-ogirlik.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); $('#lb-out').textContent = 'CSV fayl saqlandi.'; });
  $('#lb-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(toNew(toCsv(e.readings))); $('#lb-out').textContent = 'CSV nusxalandi: jadval dasturiga qo‘ying.'; } catch { $('#lb-out').textContent = 'Brauzer nusxalashga ruxsat bermadi.'; } });
  let sure = 0; $('#lb-clear').addEventListener('click', () => { if (Date.now() - sure > 4000) { sure = Date.now(); $('#lb-out').textContent = 'Hamma o‘lchov o‘chadi. Tasdiqlash uchun yana bir marta bosing.'; return; } e.clear(); checked = line = false; $('#lb-line').setAttribute('aria-pressed', 'false'); $('#lb-out').textContent = 'Jadval tozalandi.'; togri = false; table(); vazifa(); });
  // tosh massasini tekshirish (sahifadagi topshiriq)
  document.getElementById('tosh-form')?.addEventListener('submit', (x) => { x.preventDefault(); const v = num((document.getElementById('tosh-javob') as HTMLInputElement).value), o = document.getElementById('tosh-out')!; o.hidden = false; const ok = Math.abs(v - STONE_KG * 1000) <= 12.5; o.className = 'fbk ' + (ok ? 'ok' : 'no'); o.textContent = ok ? 'To‘g‘ri. Toshning massasi 250 g atrofida. Tarozida 200 g va 50 g tosh bilan tekshiring.' : Number.isNaN(v) ? 'Javobni grammda, son bilan yozing.' : Math.abs(v - 0.25) < 0.02 ? 'Bu kilogrammdagi qiymat. Grammga o‘tkazing.' : 'Mos kelmadi. Toshning Yerdagi og‘irligini o‘lchang va uni 9,8 N/kg ga bo‘ling.'; });

  // ---------- 1-bosqich: tizim bajarib tushuntiradi. Alohida Experiment ishlatiladi, o‘quvchining qaydlariga tegmaydi ----------
  const L = uchTil(root), t = T(root), kalit = (i: number) => `7-1-lab/l${i + 1}`;
  const jim = () => { const o = oqim; oqim = null; o?.tugat(false); };
  /** Qadamni ovoz va subtitr bilan aytadi; ovoz tugagach, tajriba ham tinchlangan bo‘lsa, keyingi qadamga o‘tiladi. */
  const gapir = () => { jim(); aytildi = false; const u = $('#lb-demo-u'); u.textContent = ''; const o: Oqim = ayt(kalit(qadam), L, { gap: (m) => { $('#lb-demo-t').textContent = m; }, usul: (x) => { u.textContent = x === 'yozuv' ? '' : x === 'brauzer' ? t('Brauzer ovozi ishlatilmoqda.', 'Используется голос браузера.', 'Using the browser voice.') : jimmi() ? t('Ovoz o‘chirilgan: matn vaqt bilan almashadi.', 'Звук выключен: текст сменяется по времени.', 'Sound is off: the text advances by itself.') : t('Bu qurilmada ovoz ochilmadi: faqat matn ko‘rsatilmoqda.', 'Звук на этом устройстве не открылся: показан только текст.', 'Sound is not available on this device: text only.'); }, tugadi: (oxir) => { if (oqim !== o) return; oqim = null; aytildi = oxir; $('#lb-demo-t').textContent = matni(kalit(qadam), L); if (qadam === QADAMLAR.length - 1 || !oxir) { yuradi = false; if (!oxir && e.phase === 'ishlamoqda') e.toggle(); if (oxir) store.set('d-lab', '1'); chiz(); } } }); oqim = o; };
  const bajar = (i: number, tez: boolean) => { // tez: oldingi qadamlar natijasi animatsiyasiz tiklanadi
    const a = QADAMLAR[i].amal; burash = null;
    if (a === 'osish') e.mount(); else if (a === 'nol') { const k = Math.round(-e.zeroShift * 50) / 50; if (tez) e.setZero(k); else burash = k; }
    else if (a === 'yuk') { e.setLoad(1); e.start(); if (tez) e.finish(); } else if (a === 'oqish') e.finish();
    else if (a === 'yozish') { e.record(1); $<HTMLInputElement>('#lb-val').value = '1,0'; } else if (a === 'palla') { mode = 'tarozi'; e.toReady(); e.setLoad(1); } else if (a === 'tosh') etalon = 100;
  };
  const chiz = () => {
    const q = QADAMLAR[qadam], oxir = qadam === QADAMLAR.length - 1; $('#lb-demo-n').textContent = t(`Ovozli namoyish: ${qadam + 1}/${QADAMLAR.length}`, `Показ с голосом: ${qadam + 1}/${QADAMLAR.length}`, `Narrated demo: ${qadam + 1}/${QADAMLAR.length}`); if (!oqim) $('#lb-demo-t').textContent = matni(kalit(qadam), L); $('#lb-demo-p').style.width = `${((qadam + 1) / QADAMLAR.length) * 100}%`;
    $<HTMLButtonElement>('#lb-demo-prev').disabled = qadam === 0; $('#lb-demo-prev').textContent = t('← Oldingi', '← Назад', '← Back'); $('#lb-demo-stop').textContent = t('■ To‘xtatish', '■ Стоп', '■ Stop'); $<HTMLButtonElement>('#lb-demo-stop').disabled = !yuradi && qadam === 0; $('#lb-demo-next').textContent = oxir ? t('O‘zim bajaraman →', 'Сделаю сам →', 'I’ll do it myself →') : t('Keyingi →', 'Далее →', 'Next →');
    $('#lb-demo-go').textContent = yuradi ? t('❚❚ Pauza', '❚❚ Пауза', '❚❚ Pause') : oqim?.toxtagan ? t('▶ Davom ettirish', '▶ Продолжить', '▶ Resume') : oxir ? t('↻ Boshidan ko‘rish', '↻ Смотреть сначала', '↻ Watch again') : t('▶ Ovozli tushuntirish', '▶ Слушать объяснение', '▶ Play the explanation');
    $('#lb-ovoz').textContent = jimmi() ? t('🔇 Ovoz o‘chiq', '🔇 Звук выключен', '🔇 Sound is off') : t('🔊 Ovoz yoniq', '🔊 Звук включён', '🔊 Sound is on'); $('#lb-ovoz').setAttribute('aria-pressed', String(!jimmi()));
    all('#lb-demo-q button').forEach((b, i) => { if (i === qadam) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    all('.korsatildi').forEach((x) => x.classList.remove('korsatildi')); if (q.hi) { const x = $(q.hi); (x.matches('input') ? x.parentElement! : x).classList.add('korsatildi'); }
    if (oxir && store.get('lab-korsatma') !== '1') { store.set('lab-korsatma', '1'); bosqichlar(); }
  };
  const otish = (i: number) => { // istalgan qadamga o‘tish: holat boshidan qayta quriladi, shuning uchun har safar bir xil chiqadi
    e = new Experiment(); e.attempt = 2; mode = 'dinamometr'; etalon = 0; checked = line = false; $<HTMLInputElement>('#lb-val').value = ''; say('');
    for (let k = 0; k < i; k++) bajar(k, true); qadam = i; bajar(i, reduced); jim(); aytildi = false;
    scene?.shot(QADAMLAR[i].shot); table(); sync(); $('#lb-att').textContent = t('ko‘rsatma', 'показ', 'demo'); if (yuradi) gapir(); chiz();
  };
  const bosqichlar = () => { const b2 = $<HTMLButtonElement>('[data-bosqich="2"]'), ochiq = store.get('lab-korsatma') === '1'; b2.disabled = !ochiq; b2.title = ochiq ? '' : 'Avval ko‘rsatmani oxirigacha ko‘ring'; all('[data-bosqich]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.bosqich === '1') === demo))); };
  const bosqich = (d: boolean) => {
    demo = d; yuradi = false; burash = null; jim(); $('#lb-demo').hidden = !d; $('#lb-vazifa').hidden = d; $('#lb-hint').hidden = d; for (const s of ['.v3-side', '.lab-modes', '.lab-out', '.lab-tools']) $(s).inert = d; root.firstElementChild!.classList.toggle('demo', d); bosqichlar();
    if (d) { otish(0); return; } e = own; mode = 'dinamometr'; etalon = 0; checked = line = false; $<HTMLInputElement>('#lb-val').value = ''; $('#lb-out').textContent = ''; $('#lb-line').setAttribute('aria-pressed', 'false'); all('.korsatildi').forEach((x) => x.classList.remove('korsatildi')); scene?.shot('umumiy'); say(''); table(); sync();
  };
  all('[data-bosqich]').forEach((b) => b.addEventListener('click', () => { if ((b.dataset.bosqich === '1') !== demo) bosqich(!demo); }));
  $('#lb-demo-go').addEventListener('click', () => {
    if (yuradi) { yuradi = false; oqim?.pauza(); if (e.phase === 'ishlamoqda') e.toggle(); }
    else if (oqim?.toxtagan) { yuradi = true; if (e.phase === 'pauza') e.toggle(); oqim.davom(); }
    else { yuradi = true; otish(qadam === QADAMLAR.length - 1 ? 0 : qadam); }
    sync(); $('#lb-att').textContent = t('ko‘rsatma', 'показ', 'demo'); chiz();
  });
  $('#lb-demo-stop').addEventListener('click', () => { yuradi = false; otish(0); });
  $('#lb-demo-prev').addEventListener('click', () => otish(Math.max(0, qadam - 1)));
  $('#lb-demo-next').addEventListener('click', () => { if (qadam === QADAMLAR.length - 1) bosqich(false); else otish(qadam + 1); });
  $('#lb-demo-q').setAttribute('aria-label', t('Sahnani tanlash', 'Выбор сцены', 'Choose a scene')); $('#lb-demo-q').innerHTML = QADAMLAR.map((_, i) => `<button type="button" aria-label="${t(`${i + 1}-sahna`, `Сцена ${i + 1}`, `Scene ${i + 1}`)}">${i + 1}</button>`).join('');
  all('#lb-demo-q button').forEach((b, i) => b.addEventListener('click', () => otish(i)));
  $('#lb-ovoz').addEventListener('click', () => { jimlik(!jimmi()); chiz(); }); addEventListener('pagehide', jim);

  // ---------- ko‘rinish ----------
  const setFlat = (v: boolean) => { flat = v; $('#lb-flat').hidden = !v; stage.classList.toggle('is-flat', v); $('#lb-2d').setAttribute('aria-pressed', String(v)); sync(); };
  $('#lb-2d').addEventListener('click', () => { if (scene) setFlat(!flat); });
  all('[data-shot]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.shot === 'yaqin') { if (mode === 'dinamometr' && !e.mounted) { say('Shkalani yaqindan ko‘rish uchun avval dinamometrni osing.', true); return; } scene?.shot(mode === 'tarozi' ? 'tarozi' : 'shkala'); } else scene?.shot('umumiy'); }));
  stage.addEventListener('keydown', (x) => { if (x.target === stage && scene?.key(x.key)) x.preventDefault(); });
  const box = $('#tajriba'), full = $('#lb-full');
  const setFull = (on: boolean) => { box.classList.toggle('full', on); document.documentElement.classList.toggle('noscroll', on); full.setAttribute('aria-label', on ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'); full.textContent = on ? '✕' : '⛶'; requestAnimationFrame(() => scene?.resize()); };
  full.addEventListener('click', async () => { const on = !box.classList.contains('full'); if (!on && document.fullscreenElement) { await document.exitFullscreen(); return; } setFull(on); if (on) try { await box.requestFullscreen(); } catch { /* cheklangan brauzer: ish maydoni sahifaga kengaydi */ } });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });
  document.addEventListener('keydown', (x) => { if (x.key === 'Escape' && box.classList.contains('full') && !document.fullscreenElement) setFull(false); });

  let last = 0, seen = false, raf = 0, slow = 0, frames = 0;
  const tick = (now: number) => {
    raf = 0; const dt = Math.min(0.25, last ? (now - last) / 1000 : 0); last = now; const ph = e.phase; e.advance(dt);
    if (demo && burash !== null) { const d = burash - e.zeroScrew, s = Math.min(Math.abs(d), 0.06 * dt); e.setZero(e.zeroScrew + Math.sign(d) * s); if (Math.abs(burash - e.zeroScrew) < 1e-6) { e.setZero(burash); burash = null; } sync(); $('#lb-att').textContent = t('ko‘rsatma', 'показ', 'demo'); }
    if (demo && yuradi && aytildi && burash === null && e.phase !== 'ishlamoqda' && qadam < QADAMLAR.length - 1) otish(qadam + 1); $('#lb-time').textContent = `${f(e.time, 1)} s`; if (ph !== e.phase) sync();
    if (flat) { if (e.phase === 'ishlamoqda') $('#lb-flat').innerHTML = flatSvg(view()); } else scene?.update(view(), dt);
    if (scene && !flat && frames < 90) { frames++; if (dt > 0.045) slow++; if (frames === 90 && slow > 60) { scene.setQuality(true); say('Qurilma sekin ishlayapti: soya va tiniqlik kamaytirildi, hisob o‘zgarmadi.'); } }
    if (seen) raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver((x) => { seen = x[x.length - 1].isIntersecting; if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { rootMargin: '100px' }).observe(stage);
  new ResizeObserver(() => scene?.resize()).observe(stage);
  const boot = async () => {
    try {
      if (new URLSearchParams(location.search).has('2d')) throw new Error('2D rejim manzil orqali tanlandi.');
      scene = await LabScene.create(stage, glb); $('#lb-wait').remove(); scene.onPick = (w) => { if (demo) return; if (w === 'Dinamometr') { if (mode === 'tarozi') setMode('dinamometr'); mountDyn(); } else if (w === 'Tarozi') { if (mode !== 'tarozi') setMode('tarozi'); } else setLoad(w === 'Tosh' ? 'tosh' : (Number(w.slice(4)) as LoadId)); };
    } catch (er) { $('#lb-wait')?.remove(); $<HTMLButtonElement>('#lb-2d').disabled = true; say(`3D sahna ochilmadi (${(er as Error).message}). Tajriba shu fizik model bilan 2D ko‘rinishda ishlaydi.`); setFlat(true); }
    $<HTMLButtonElement>('#lb-demo-go').disabled = false; if (demo) scene?.shot(QADAMLAR[qadam].shot);
    Object.assign(window, { __lab: { get exp() { return e; }, probe: () => scene?.probe() } });
  };
  const near = new IntersectionObserver((x) => { if (x.some((k) => k.isIntersecting)) { near.disconnect(); void boot(); } }, { rootMargin: '900px' }); near.observe(stage); near.observe(root);
  bosqich(store.get('lab-korsatma') !== '1');
}
