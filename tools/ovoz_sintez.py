"""Ovoz yozuvlarini yaratish: python tools/ovoz_sintez.py <bob-mavzu|umumiy> <til> <wav papkasi> [bo‘lak/jami]
O‘zbekcha: Abduqayum/uzbek-tts-natural-speech-chatterbox (MIT); ruscha va inglizcha: Supertone/supertonic-3, F1 (OpenRAIL). Modellar $TTS papkasida: uz/, cb/, st/ (README «Ovoz» bo‘limi).
Har bir yozuv nutqni taniydigan dastur (asr-uz/, asr-x/) bilan matnga solishtiriladi; mos kelmasa boshqa urug‘ bilan qayta o‘qiladi, eng yaxshisi olinadi. Tayyor yozuv qayta yaratilmaydi: yomon chiqqanini o‘chirib, URINISH=7 OSTONA=.95 bilan qayta ishga tushiring."""
import difflib, hashlib, json, os, pathlib, re, subprocess, sys, unicodedata
import numpy as np, soundfile as sf
k, til, chiq = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]); b, jami = map(int, (sys.argv[4] if len(sys.argv) > 4 else '1/1').split('/'))
TTS = pathlib.Path(os.environ.get('TTS', '/opt/tts')); TUR = pathlib.Path(__file__).resolve().parent.parent; N = int(os.environ.get('N', '2')); D = chiq / til; D.mkdir(parents=True, exist_ok=True)
matn = json.loads(subprocess.run(['node', '-e', f"import('./src/content/tarjima.mjs').then(async (m) => console.log(JSON.stringify(m.ovozMatni('{k}', await m.papka('ovoz')))))"], cwd=TUR, capture_output=True, text=True, check=True).stdout)
H = {f'{g}/{id}/{n}': x for g, T in matn.items() for id, G in T.get(til, {}).items() for n, x in enumerate(G)}
# matni o‘zgarmagan guruhning mp3 i tayyor: qayta yaratilmaydi (HAMMASI=1 — baribir yaratish)
MAN = TUR / f'src/ovoz/manifest/{k}.json'; man = json.loads(MAN.read_text('utf8')) if MAN.exists() and not os.environ.get('HAMMASI') else {}
def matni(X):
    r = {}
    for i, x in X: r[i] = (r.get(i, '') + ' ' + x).strip()
    return r
def tayyor(g): c = man.get(g, {}).get(til, {}).get('c'); return c is not None and matni([(i, x[1]) for i, G in c.items() for x in G]) == matni([(q[len(g) + 1:].rsplit('/', 1)[0], x[1]) for q, x in H.items() if q.rsplit('/', 2)[0] == g])
eski = {g for g in {q.rsplit('/', 2)[0] for q in H} if tayyor(g)}; H = {q: x for q, x in H.items() if q.rsplit('/', 2)[0] not in eski}
nom = lambda m: D / f"{hashlib.sha1(m.encode()).hexdigest()[:16]}.wav"
(chiq / f'{k}-{til}.json').write_text(json.dumps({q: {'f': str(nom(x[1])), 'y': x[0], 'm': x[1], **({'b': x[2]} if len(x) > 2 else {})} for q, x in H.items()}, ensure_ascii=False), 'utf8')
ish = sorted({x[1] for x in H.values()}); ish = [m for i, m in enumerate(ish) if i % jami == b - 1 and not nom(m).exists()]

def sof(s): return re.sub(r'[^\w ]|_', '', re.sub("[‘’ʻʼ'`]", '', unicodedata.normalize('NFC', s.lower().replace('ё', 'е')).replace('-', ' '))).split()
def oxshash(a, b): return difflib.SequenceMatcher(None, ''.join(sof(a)), ''.join(sof(b)), autojunk=False).ratio()
def qirq(w, sr):  # boshi va oxiridagi jimlik
    q = max(1, sr // 100); e = np.sqrt(np.convolve(w ** 2, np.ones(q) / q, 'same')); i = np.flatnonzero(e > max(.004, .02 * e.max())); return w[max(0, i[0] - sr // 25): i[-1] + sr // 12]

if til == 'uz':
    import torch; from safetensors.torch import load_file; torch.set_num_threads(N)
    import tqdm; import chatterbox.models.t3.t3 as t3m; t3m.tqdm = lambda x, **_: x
    from chatterbox.tts import ChatterboxTTS; from chatterbox.models.t3 import T3; from chatterbox.models.t3.modules.t3_config import T3Config; from chatterbox.models.s3gen import S3Gen; from chatterbox.models.voice_encoder import VoiceEncoder; from chatterbox.models.tokenizers import EnTokenizer
    ve = VoiceEncoder(); ve.load_state_dict(load_file(TTS / 'cb/ve.safetensors')); t3 = T3(T3Config(text_tokens_dict_size=2454)); t3.load_state_dict(load_file(TTS / 'uz/t3_finetuned_merged.safetensors')); s3 = S3Gen(); s3.load_state_dict(load_file(TTS / 'cb/s3gen.safetensors'), strict=False)
    E = ChatterboxTTS(t3.eval(), s3.eval(), ve.eval(), EnTokenizer(str(TTS / 'uz/tokenizer.json')), 'cpu'); E.prepare_conditionals(str(TTS / 'uz/reference_voice.wav')); SR = E.sr
    # bfloat16: AMX/AVX512 li protsessorda taxminan ikki baravar tez
    B = torch.bfloat16; t3.tfmr.to(B); f1, f2 = t3.tfmr.forward, s3.flow.decoder.estimator.forward
    def tana(*a, inputs_embeds=None, **q):
        r = f1(*a, inputs_embeds=inputs_embeds.to(B), **q); r.last_hidden_state = r.last_hidden_state.float()
        if r.hidden_states: r.hidden_states = tuple(x.float() for x in r.hidden_states)
        return r
    def oqim(*a, **q):
        with torch.autocast('cpu', B): return f2(*a, **q).float()
    t3.tfmr.forward = tana; s3.flow.decoder.estimator.forward = oqim
    def ovoz(m, u): torch.manual_seed(42 + u); return E.generate(re.sub("[‘’]", "'", m), repetition_penalty=2.0).squeeze().numpy().astype('float32')
else:
    from supertonic import TTS as ST; E = ST(model='supertonic-3', model_dir=str(TTS / 'st'), auto_download=False, intra_op_num_threads=N); uslub = E.get_voice_style('F1'); SR = E.sample_rate
    def ovoz(m, u): np.random.seed(42 + u); return E.synthesize(m, voice_style=uslub, lang=til, total_steps=10 + 4 * u, speed=.98)[0].squeeze().astype('float32')
from faster_whisper import WhisperModel; A = WhisperModel(str(TTS / ('asr-uz' if til == 'uz' else 'asr-x')), device='cpu', compute_type='int8', cpu_threads=N)
def eshit(w): n = round(len(w) * 16000 / SR); return ' '.join(s.text for s in A.transcribe(np.interp(np.arange(n) * SR / 16000, np.arange(len(w)), w).astype('float32'), language=til, beam_size=5, condition_on_previous_text=False)[0])
hisob = D / f'hisob-{b}.jsonl'
for i, m in enumerate(ish):
    eng = None
    for u in range(int(os.environ.get('URINISH', '3'))):
        w = qirq(ovoz(m if re.search(r'[.!?…]["»”]?$', m) else m + '.', u), SR); s = eshit(w); o = oxshash(m, s); tez = len(m) / (len(w) / SR)
        if not 6 < tez < 26: o -= .3
        if til == 'uz' and len(s) < .85 * len(m): o -= .1  # oxiri aytilmay qolgan
        if not eng or o > eng[0]: eng = (o, w, s)
        if o >= float(os.environ.get('OSTONA', '.9')): break
    w = eng[1]; w = w * min(.95 / np.abs(w).max(), .09 / np.sqrt((w ** 2).mean())); sf.write(nom(m), w, SR)
    with hisob.open('a') as f: f.write(json.dumps({'m': m, 'eshitildi': eng[2].strip(), 'o': round(float(eng[0]), 3), 's': round(len(w) / SR, 2)}, ensure_ascii=False) + '\n')
    print(f'{i + 1}/{len(ish)} {eng[0]:.2f} {m[:60]}', flush=True)
