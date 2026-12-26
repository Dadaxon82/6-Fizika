/** Son va birlikni tekshirish: birliklar jadvali [kattalik turi, SI ga ko‘paytuvchi]. */
export const UNITS: Record<string, [string, number]> = { N: ['kuch', 1], kN: ['kuch', 1000], mN: ['kuch', 0.001], kg: ['massa', 1], g: ['massa', 0.001], t: ['massa', 1000], 'N/kg': ['g', 1], km: ['yo‘l', 1000], m: ['yo‘l', 1], marta: ['marta', 1], '%': ['ulush', 1], s: ['vaqt', 1], min: ['vaqt', 60], soat: ['vaqt', 3600], sutka: ['vaqt', 86400], cm: ['yo‘l', 0.01], mm: ['yo‘l', 0.001], '°C': ['harorat', 1], C: ['harorat', 1], J: ['energiya', 1], kJ: ['energiya', 1000], MJ: ['energiya', 1e6], W: ['quvvat', 1], kW: ['quvvat', 1000], V: ['kuchlanish', 1], A: ['tok', 1], mA: ['tok', 0.001], l: ['hajm', 1], ml: ['hajm', 0.001], 'm/s': ['tezlik', 1], 'km/s': ['tezlik', 1000], 'km/h': ['tezlik', 1 / 3.6], 'km/soat': ['tezlik', 1 / 3.6], 'kun': ['vaqt', 86400], 'yil': ['vaqt', 31557600], 'm²': ['yuza', 1], 'cm²': ['yuza', 1e-4], 'N·m': ['moment', 1], '°': ['burchak', 1], ta: ['ta', 1], MW: ['quvvat', 1e6], MWh: ['energiya', 3.6e9], 'kWh': ['energiya', 3.6e6], 'kW·soat': ['energiya', 3.6e6], 'so‘m': ['pul', 1], 'cm³': ['hajm', 0.001], 'm³': ['hajm', 1000], kkal: ['energiya', 4184], bar: ['bosim', 1], Pa: ['bosim', 1e-5], ppm: ['ppm', 1], 'ta/l': ['sanoq', 1], 'mkg/kg': ['iz', 1], mkm: ['yo‘l', 1e-6], 'g/l': ['konsentratsiya', 1], 'g/cm³': ['zichlik', 1000], 'kg/m³': ['zichlik', 1] };
export function checkAnswer(text: string, value: number, unit: string, tol: number): { ok: boolean; msg: string } {
  const m = text.trim().replace(/[\s\u00a0](?=\d{3}(\D|$))/g, '').replace(',', '.').match(/^([−-]?\d+(?:\.\d+)?)\s*([a-zA-Z°%²³·‘’'öÖ/]*)$/);
  if (!m) return { ok: false, msg: 'Javobni son va birlik bilan yozing, masalan: 4,9 N.' };
  const x = Number(m[1].replace('−', '-')), u = m[2].replace(/m2$/, 'm²').replace(/m3$/, 'm³').replace(/[’']/g, '‘').replace(/ö/g, 'o‘');
  if (unit !== 'marta' && !u) return { ok: false, msg: 'Birlik yozilmagan. Son qaysi birlikda ekanini ko‘rsating.' };
  const got = UNITS[u || 'marta'], need = UNITS[unit];
  if (!got) return { ok: false, msg: `«${u}» birligi tanilmadi.` };
  if (got[0] !== need[0]) return { ok: false, msg: need[0] === 'kuch' ? 'Kuch birligi — nyuton (N).' : need[0] === 'massa' ? 'Massa kilogrammda (kg) yoki grammda (g) yoziladi.' : 'Birlik so‘ralgan kattalikka mos emas.' };
  const a = x * got[1], b = value * need[1], r = a / b;
  if (Math.abs(a - b) <= Math.max(Math.abs(b) * tol, 1e-9)) return { ok: true, msg: 'To‘g‘ri. Son ham, birlik ham mos.' };
  for (const k of [10, 100, 1000]) if (Math.abs(r / k - 1) < tol + 1e-9 || Math.abs(r * k - 1) < tol + 1e-9) return { ok: false, msg: `Javob ${k} marta farq qilyapti. Birliklarni o‘tkazishni tekshiring.` };
  if (need[0] === 'kuch' && (Math.abs(r - 9.8 / 1.62) < 0.1 || Math.abs(r - 1.62 / 9.8) < 0.01)) return { ok: false, msg: 'Yer va Oy uchun g qiymatlari almashib qolgan.' };
  return { ok: false, msg: 'Hali to‘g‘ri emas. Yordamni oching yoki formulani so‘z bilan ayting.' };
}

