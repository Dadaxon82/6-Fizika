/** Bosqichli yechim tuzilmasini qisqa yozish: X('d', 'a-b', 'cm', 'd=farq|разность|difference; a=…', { a: [63, 'cm'], b: 59 }, [48, 41], 'yangi shart|…|…', { hosil, javob, nomYangi, ortiqcha }).
 * Birlik yozilmagan berilgan son oldingisining birligini oladi. Uch tilli matn «|» bilan ajratiladi. */
export const uch = (s) => { const x = s.split('|').map((y) => y.trim()); if (x.length !== 3) throw new Error('uch til kerak: ' + s); return x; };
const noml = (s) => Object.fromEntries(s.split(';').map((x) => { const i = x.indexOf('='); return [x.slice(0, i).trim(), uch(x.slice(i + 1))]; }));
export const X = (top, ifoda, birlik, nom, ber, yangi, shart, { nomYangi, javob = birlik, ...q } = {}) => {
  let b = birlik; const B = Object.fromEntries(Object.entries(ber).map(([k, v]) => { if (Array.isArray(v)) b = v[1]; return [k, Array.isArray(v) ? v : [v, b]]; })), N = noml(nom); for (const k of [top, ...Object.keys(B), ...Object.keys(q.hosil ?? {})]) if (!N[k]) throw new Error(`${k} nomi yo‘q: ${nom}`);
  return { top, ifoda, ber: B, birlik, javob, nom: N, ...q, yangi: { ber: Object.fromEntries(Object.entries(B).map(([k, v], i) => [k, [yangi[i], ...v.slice(1)]])), shart: uch(shart) }, ...(nomYangi ? { nomYangi: noml(nomYangi) } : {}) };
};
