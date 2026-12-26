/** «Natijalarim»: test, reja bandi, laboratoriya va masala natijalarini shu qurilmadagi yozuvlardan yig‘adi. */
import { store, toNew } from './page.ts';
type Row = ['quiz' | 'reja' | 'lab' | 'sub' | 'rub', string, number];
const NOM: Record<string, string> = { kirish: 'Kirish savollari', nazariya: 'Nazariya savollari', test: 'Nazorat testi', 'q-diqqat': 'Mashq testi', reja: 'Reja bandlari', lab: 'Laboratoriya: to‘g‘ri o‘lchovlar', sub: 'Hisoblash topshiriqlari', rub: 'O‘zini baholash, ball' };

export function mountNatija(): void {
  const jad = [...document.querySelectorAll<HTMLElement>('.natija')]; if (!jad.length) return;
  const out = document.getElementById('nt-out')!;
  const count = (p: string) => store.keys().filter((k) => k.startsWith(p)).length;
  const data = (t: HTMLElement) => (JSON.parse(t.dataset.rows!) as Row[]).map(([k, id, n]) => {
    const raw = k === 'quiz' ? store.get('n-quiz-' + id) : k === 'lab' || k === 'rub' ? store.get(`n-${k}${id ? '-' + id : ''}`) : String((k === 'sub' && !id ? store.keys().filter((x) => /^n-sub-(?!m\d)/.test(x) || /^n-sub-m\d$/.test(x)).length : count(`n-${k}-${id}`)) || '');
    const [a, b] = k === 'lab' ? (raw ?? '0/0').split('/').map(Number) : [Number(raw || 0), n];
    return { nom: NOM[k === 'quiz' ? id.replace(/^m\d+-\d+-/, '') : k] ?? 'Savollar', val: raw ? `${a} / ${b}` : '—', holat: !raw ? 'Boshlanmagan' : a >= b ? 'Bajarildi' : 'Davom etmoqda' };
  });
  const draw = () => jad.forEach((t) => { const d = data(t), n = d.filter((r) => r.holat === 'Bajarildi').length; t.querySelector('tbody')!.innerHTML = d.map((r) => `<tr><td>${r.nom}</td><td>${r.val}</td><td>${r.holat}</td></tr>`).join(''); t.closest('details')!.querySelector('[data-jami]')!.textContent = `${n}/${d.length}`; });
  draw(); addEventListener('f6-natija', draw); addEventListener('storage', draw); // boshqa oynada yechilgan masala ham darrov ko‘rinadi
  document.getElementById('nt-print')!.addEventListener('click', () => print());
  const csv = () => toNew('\ufeff' + [['Mavzu', 'Ish', 'Natija', 'Holat'], ...jad.flatMap((t) => data(t).map((r) => [t.closest('details')!.querySelector('b')!.textContent!, r.nom, r.val, r.holat]))].map((r) => r.join(';')).join('\r\n') + '\r\n');
  const cb = document.getElementById('nt-csv')!, framed = window.self !== window.top;
  if (framed) { cb.textContent = 'CSV nusxalash'; document.getElementById('nt-print')!.remove(); } // ko‘rish oynasi yuklash va chop etishni taqiqlaydi
  cb.addEventListener('click', async () => {
    if (framed) { try { await navigator.clipboard.writeText(csv()); out.textContent = 'CSV nusxalandi: jadval dasturiga qo‘ying.'; } catch { out.textContent = 'Brauzer nusxalashga ruxsat bermadi.'; } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })); a.download = 'natijalarim.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  let sure = 0; document.getElementById('nt-wipe')!.addEventListener('click', () => {
    if (Date.now() - sure > 4000) { sure = Date.now(); out.textContent = 'Hamma natija o‘chadi. Tasdiqlash uchun yana bir marta bosing.'; return; }
    store.keys().filter((k) => k.startsWith('n-')).forEach((k) => store.del(k)); sure = 0; out.textContent = 'Natijalar tozalandi.'; draw();
  });
}
