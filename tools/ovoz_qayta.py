"""Matnga yomon mos kelgan yozuvlar (o‘xshashlik < 0,86): python tools/ovoz_qayta.py <bob-mavzu> <wav papkasi> [--hisob]. Odatda faylni o‘chiradi (qayta o‘qish uchun), --hisob bilan faqat ro‘yxat beradi."""
import json, pathlib, sys
k, W = sys.argv[1], pathlib.Path(sys.argv[2])
for til in [t for t in ['uz', 'ru', 'en'] if (W / f'{k}-{t}.json').exists()]:
    H = {r['m']: r['f'] for r in json.loads((W / f'{k}-{til}.json').read_text('utf8')).values()}; E = {}
    for f in (W / til).glob('hisob-*.jsonl'):
        for l in f.open():
            r = json.loads(l)
            if r['m'] in H: E[r['m']] = r if '--hisob' in sys.argv or r['m'] not in E or r['o'] > E[r['m']]['o'] else E[r['m']]
    yomon = [r for r in E.values() if r['o'] < .86]; print(til, len(H), 'yozuv,', len(yomon), 'past')
    for r in yomon: print(' ', r['o'], r['m'], '→', r['eshitildi']); '--hisob' in sys.argv or pathlib.Path(H[r['m']]).unlink(missing_ok=True)
