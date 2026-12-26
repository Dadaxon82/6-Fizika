"""Ovoz yozuvlarini darslikka yig‘ish: python3 tools/ovoz.py <bob-mavzu|umumiy> <wav papkasi> [til ...]
Har til va guruh (umumiy, 7-1-lab, ...) uchun bitta mp3 (dist/ovoz-<guruh>-<til>.mp3) va har gapning boshlanish/tugash vaqti (src/ovoz/manifest/<bob-mavzu>.json)."""
import json, subprocess, sys, pathlib
import numpy as np, soundfile as sf
SR = 24000; TUR = pathlib.Path(__file__).resolve().parent.parent; MAN = TUR / f'src/ovoz/manifest/{sys.argv[1]}.json'
src = pathlib.Path(sys.argv[2]); tillar = sys.argv[3:] or ['uz', 'ru', 'en']
man = json.loads(MAN.read_text('utf8')) if MAN.exists() else {}
def oqi(p):
    w, sr = sf.read(p, dtype='float32'); n = round(len(w) * SR / sr)
    return w if sr == SR else np.interp(np.arange(n) * sr / SR, np.arange(len(w)), np.convolve(w, np.ones(2) / 2, 'same') if sr > 1.5 * SR else w).astype('float32')
for til in tillar:
    H = json.loads((src / f'{sys.argv[1]}-{til}.json').read_text('utf8')); G = {}
    for k, r in H.items(): g, id, n = k.rsplit('/', 2); G.setdefault(g, {}).setdefault(id, []).append((int(n), r))
    for g, L in G.items():
        qism = [np.zeros(int(.3 * SR), 'float32')]; t = .3; c = {}
        for id, R in L.items():
            for n, r in sorted(R, key=lambda x: x[0]):
                w = oqi(r['f']); d = len(w) / SR; c.setdefault(id, []).append([r['y'], r['m'], round(t, 2), round(t + d + .12, 2), *([r['b']] if 'b' in r else [])]); z = np.zeros(int(.35 * SR), 'float32'); qism += [w, z]; t += d + len(z) / SR
            qism.append(np.zeros(int(.4 * SR), 'float32')); t += .4
        out = TUR / f'dist/ovoz-{g}-{til}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '32k', '-metadata', 'comment=Sintez qilingan ovoz (AI voice)', str(out)], input=np.concatenate(qism).tobytes(), check=True)
        man.setdefault(g, {})[til] = {'f': f'ovoz-{g}-{til}.mp3', 'c': c}; print(til, g, len(c), f'{t:.0f} s', out.stat().st_size // 1024, 'KB')
MAN.write_text(json.dumps(man, ensure_ascii=False, separators=(',', ':')), 'utf8')
