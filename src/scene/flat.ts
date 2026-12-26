import type { View } from './scene.ts';
/** Xuddi shu holat asosidagi 2D ko‘rinish: WebGL bo‘lmaganda yoki o‘quvchi tanlaganda. */
export function flatSvg(v: View): string {
  if (v.mode === 'tarozi') {
    const a = -v.tilt, r = (a * Math.PI) / 180, L = 150, cx = 280, cy = 90;
    const pan = (s: number, g: number, txt: string) => { const x = cx + s * L * Math.cos(r), y = cy + s * L * Math.sin(r); return `<path d="M${x} ${y}L${x - 50} ${y + 130}H${x + 50}Z" fill="none" stroke="#64748b" stroke-width="1.5"/><path d="M${x - 56} ${y + 130}q56 26 112 0z" fill="#c79a3c" stroke="#7c5a14"/>${g > 0 ? `<rect x="${x - 24}" y="${y + 130 - 12 - g / 9}" width="48" height="${12 + g / 9}" rx="4" fill="#d9ad4e" stroke="#7c5a14"/>` : ''}<text x="${x}" y="${y + 172}" text-anchor="middle">${txt}</text>`; };
    const lg = v.load === 'tosh' ? 250 : v.load * 100;
    return `<svg viewBox="0 0 560 330" role="img" aria-label="Shayinli tarozining 2D ko‘rinishi"><path d="M272 90h16l4 200h-24z" fill="#a87f2c"/><rect x="200" y="290" width="160" height="18" rx="4" fill="#8a5a33"/><g transform="rotate(${a} ${cx} ${cy})"><path d="M130 86L280 78L430 86V94L280 100L130 94Z" fill="#c79a3c" stroke="#7c5a14"/><path d="M278 92h4l-2 110z" fill="#111827"/></g><path d="M250 204a118 118 0 0 0 60 0" fill="none" stroke="#64748b" stroke-width="2"/><path d="M280 205v12" stroke="#dc2626" stroke-width="3"/>${pan(-1, lg, v.load === 'tosh' ? 'tosh: ? g' : `yuk: ${lg} g`)}${pan(1, v.etalon, `tarozi toshlari: ${v.etalon} g`)}</svg>`;
  }
  const y = (n: number) => 50 + n * 44; let t = '';
  for (let i = 0; i <= 50; i++) { const L = i % 10 === 0 ? 34 : i % 5 === 0 ? 25 : 16; t += `<path d="M232 ${y(i / 10)}h${L}" stroke="#111827" stroke-width="${i % 10 ? 1.2 : 2.2}"/>`; if (i % 10 === 0) t += `<text class="rn" x="330" y="${y(i / 10) + 6}" text-anchor="middle" style="font-size:17px">${i / 10}</text>`; }
  const p = y(v.shownN); let s = `M291 30`; for (let i = 0; i <= 28; i++) s += `L${i % 2 ? 283 : 299} ${30 + ((p - 36) * (i + 0.5)) / 29}`;
  const hung = v.loaded && v.load !== 0;
  return `<svg viewBox="0 0 560 330" role="img" aria-label="Dinamometr shkalasining 2D ko‘rinishi"><rect x="222" y="16" width="132" height="272" rx="10" fill="#f8fafc" stroke="#64748b" stroke-width="2"/><text class="rn" x="330" y="34" text-anchor="middle" style="font-size:15px;fill:#b91c1c">N</text>${t}<path d="${s}L291 ${p - 3}" fill="none" stroke="#475569" stroke-width="2"/><rect x="232" y="${p - 1.5}" width="86" height="3" fill="#dc2626"/><path d="M291 ${p}V${Math.min(318, p + 60)}" stroke="#475569" stroke-width="2" clip-path="inset(0)"/><text x="380" y="80">${v.mounted ? 'Shtativga osilgan' : 'Hali osilmagan'}</text><text x="380" y="106">${hung ? (v.load === 'tosh' ? 'Yuk: noma’lum tosh' : `Yuk: ${v.load * 100} g`) : 'Ilgakda yuk yo‘q'}</text></svg>`;
}
