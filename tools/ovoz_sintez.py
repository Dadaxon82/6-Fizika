"""Ovoz yozuvlarini yaratish: python tools/ovoz_sintez.py <bob-mavzu|umumiy> <til> <wav papkasi> [bo‘lak/jami]
O‘zbekcha: Abduqayum/uzbek-tts-natural-speech-chatterbox (MIT); ruscha va inglizcha: Supertone/supertonic-3, F1 (OpenRAIL). Modellar $TTS papkasida: uz/, cb/, st/ (README «Ovoz» bo‘limi).
Har bir yozuv nutqni taniydigan dastur (asr-uz/, asr-x/) bilan matnga solishtiriladi; mos kelmasa boshqa urug‘ bilan qayta o‘qiladi, eng yaxshisi olinadi. Tayyor yozuv qayta yaratilmaydi: yomon chiqqanini o‘chirib, URINISH=7 OSTONA=.95 bilan qayta ishga tushiring."""
import difflib, hashlib, json, os, pathlib, re, subprocess, sys, time, unicodedata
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
def sozda(S):  # tanigich sonni raqam bilan yozadi («23,8»): matn bilan solishtirish uchun so‘zga aylantiriladi
    if not any(re.search(r'\d|[%°=+]', x) for x in S): return S
    r = subprocess.run(['node', '--input-type=module', '-e', "import { ogzaki } from './tools/son.mjs'; let s = ''; for await (const c of process.stdin) s += c; console.log(JSON.stringify(JSON.parse(s).map((x) => { try { return ogzaki(x, process.argv[1]); } catch { return x; } })))", til], input=json.dumps(S), cwd=TUR, capture_output=True, text=True); return json.loads(r.stdout) if r.returncode == 0 else S
def oxshash(a, b): return difflib.SequenceMatcher(None, ''.join(sof(a)), ''.join(sof(b)), autojunk=False).ratio()
def qirq(w, sr):  # boshi va oxiridagi jimlik
    q = max(1, sr // 100); e = np.sqrt(np.convolve(w ** 2, np.ones(q) / q, 'same')); i = np.flatnonzero(e > max(.004, .02 * e.max())); return w[max(0, i[0] - sr // 25): i[-1] + sr // 12]

if til == 'uz':
    import torch; from safetensors.torch import load_file; torch.set_num_threads(N)
    import tqdm; import chatterbox.models.t3.t3 as t3m; t3m.tqdm = lambda x, **_: x
    from chatterbox.tts import ChatterboxTTS; from chatterbox.models.t3 import T3; from chatterbox.models.t3.modules.t3_config import T3Config; from chatterbox.models.s3gen import S3Gen; from chatterbox.models.voice_encoder import VoiceEncoder; from chatterbox.models.tokenizers import EnTokenizer
    ve = VoiceEncoder(); ve.load_state_dict(load_file(TTS / 'cb/ve.safetensors')); t3 = T3(T3Config(text_tokens_dict_size=2454)); t3.load_state_dict(load_file(TTS / 'uz/t3_finetuned_merged.safetensors')); s3 = S3Gen(); s3.load_state_dict(load_file(TTS / 'cb/s3gen.safetensors'), strict=False)
    E = ChatterboxTTS(t3.eval(), s3.eval(), ve.eval(), EnTokenizer(str(TTS / 'uz/tokenizer.json')), 'cpu'); E.prepare_conditionals(str(TTS / 'uz/reference_voice.wav')); SR = E.sr
    from transformers.cache_utils import DynamicCache; import torch.nn.functional as F; from chatterbox.tts import punc_norm
    # bfloat16: AMX/AVX512 li protsessorda tez; gaplar 16 talab birga o‘qiladi: bitta gapni alohida o‘qishdan bir necha barobar arzon
    B = torch.bfloat16; t3.tfmr.to(B); f2 = s3.flow.decoder.estimator.forward
    def oqim(*a, **q):
        with torch.autocast('cpu', B): return f2(*a, **q).float()
    s3.flow.decoder.estimator.forward = oqim; GEN = dict(E.conds.gen); GEN.update(prompt_token=GEN['prompt_token'][:, :100], prompt_token_len=torch.tensor([100]), prompt_feat=GEN['prompt_feat'][:, :200])
    @torch.inference_mode()
    def toplam(matnlar, urug, cfg=.5, temp=.8, min_p=.05, rep=2.0, top_p=1.0):
        """Bir nechta gapni birga o‘qiydi: har qator — bitta gap, CFG juftlari ketma-ket."""
        t3 = E.t3; hp = t3.hp; X = []; EOS = hp.stop_speech_token
        for m in matnlar:
            tt = E.tokenizer.text_to_tokens(punc_norm(re.sub('[‘’]', "'", m))); tt = F.pad(F.pad(torch.cat([tt, tt]), (1, 0), value=hp.start_text_token), (0, 1), value=hp.stop_text_token).long()
            e, _ = t3.prepare_input_embeds(t3_cond=E.conds.t3, text_tokens=tt, speech_tokens=hp.start_speech_token * torch.ones_like(tt[:, :1]), cfg_weight=cfg)
            b = t3.speech_emb(torch.tensor([[hp.start_speech_token]])) + t3.speech_pos_emb.get_fixed_embedding(0); X.append(torch.cat([e, torch.cat([b, b])], 1))
        n = len(X); L = max(x.size(1) for x in X); M = torch.zeros(2 * n, L, dtype=torch.long); I = torch.zeros(2 * n, L, X[0].size(2))
        for i, x in enumerate(X): I[2 * i:2 * i + 2, L - x.size(1):] = x; M[2 * i:2 * i + 2, L - x.size(1):] = 1
        past = DynamicCache(); pos = (M.cumsum(1) - 1).clamp(min=0); G = [[hp.start_speech_token] for _ in range(n)]; tirik = list(range(n)); g = torch.Generator().manual_seed(42 + urug)
        eng = [int(len(m) / 7 * 25) + 40 for m in matnlar]; oz = [int(len(m) / 26 * 25) for m in matnlar]
        for q in range(max(eng)):
            o = t3.tfmr(inputs_embeds=I.to(torch.bfloat16), attention_mask=M, position_ids=pos, past_key_values=past, use_cache=True, return_dict=True)
            z = t3.speech_head(o.last_hidden_state[:, -1].float()); z = z[0::2] + cfg * (z[0::2] - z[1::2])
            for r, i in enumerate(tirik):
                u = torch.tensor(sorted(set(G[i]))); v = z[r, u]; z[r, u] = torch.where(v < 0, v * rep, v / rep)
                if q < oz[i]: z[r, EOS] = -1e9
                if q >= eng[i]: z[r] = -1e9; z[r, EOS] = 0
            p = torch.softmax(z / temp, -1); p = torch.where(p < min_p * p.max(-1, keepdim=True).values, 0, p); k = torch.multinomial(p, 1, generator=g)
            for r, i in enumerate(tirik): G[i].append(int(k[r]))
            qol = [r for r in range(len(tirik)) if int(k[r]) != EOS]
            if not qol: break
            if len(qol) < len(tirik): J = torch.tensor([j for r in qol for j in (2 * r, 2 * r + 1)]); past.batch_select_indices(J); M = M[J]; pos = pos[J]; k = k[qol]; tirik = [tirik[r] for r in qol]
            e = t3.speech_emb(k) + t3.speech_pos_emb.get_fixed_embedding(q + 1); I = e.repeat_interleave(2, 0); M = torch.cat([M, torch.ones(M.size(0), 1, dtype=torch.long)], 1); pos = pos[:, -1:] + 1
        return [torch.tensor([y for y in x[1:] if y < 6561]) for x in G]
    def ovozlar(M, u):
        with torch.inference_mode():
            for s in toplam(M, u): yield E.watermarker.apply_watermark(s3.inference(speech_tokens=s, ref_dict=GEN, n_cfm_timesteps=5)[0].squeeze().numpy(), sample_rate=SR).astype('float32') if len(s) > 5 else np.zeros(SR, 'float32')
else:
    from supertonic import TTS as ST; E = ST(model='supertonic-3', model_dir=str(TTS / 'st'), auto_download=False, intra_op_num_threads=N); uslub = E.get_voice_style('F1'); SR = E.sample_rate
    def ovoz(m, u): np.random.seed(42 + u); return E.synthesize(m, voice_style=uslub, lang=til, total_steps=10 + 4 * u, speed=.98)[0].squeeze().astype('float32')
    def ovozlar(M, u): return (ovoz(m, u) for m in M)
from faster_whisper import WhisperModel; A = WhisperModel(str(TTS / ('asr-uz' if til == 'uz' else 'asr-x')), device='cpu', compute_type='int8', cpu_threads=N)
def eshit(w): n = round(len(w) * 16000 / SR); return ' '.join(s.text for s in A.transcribe(np.interp(np.arange(n) * SR / 16000, np.arange(len(w)), w).astype('float32'), language=til, beam_size=5, condition_on_previous_text=False)[0])
hisob = D / f'hisob-{b}.jsonl'; URINISH, OSTONA, K = int(os.environ.get('URINISH', '3')), float(os.environ.get('OSTONA', '.9')), 16 if til == 'uz' else 8
def baho(m, w, s):
    o = oxshash(m, s); tez = len(m) / (len(w) / SR)
    if not 6 < tez < 26: o -= .3
    if til == 'uz' and len(s) < .85 * len(m): o -= .1  # oxiri aytilmay qolgan
    return o
def tingla(M, W):
    """Tanigich har safar 30 s lik oyna hisoblaydi: yozuvlar bitta oynaga yig‘ilib, so‘zlar vaqti bo‘yicha ajratiladi. Past chiqqani alohida qayta tinglanadi."""
    r, g = [''] * len(W), []
    def yop():
        if not g: return
        X = np.concatenate([x for i in g for x in (W[i], np.zeros(int(.7 * SR), 'float32'))]); n = round(len(X) * 16000 / SR); T = np.cumsum([len(W[i]) / SR + .7 for i in g])
        for s in A.transcribe(np.interp(np.arange(n) * SR / 16000, np.arange(len(X)), X).astype('float32'), language=til, beam_size=1, condition_on_previous_text=False, word_timestamps=True)[0]:
            for q in s.words or []: r[g[min(int(np.searchsorted(T, (q.start + q.end) / 2)), len(g) - 1)]] += q.word
        g.clear()
    for i, w in enumerate(W):
        if g and sum(len(W[x]) / SR + .7 for x in g) + len(w) / SR > 28: yop()
        g.append(i)
    yop(); r = sozda(r); past = [i for i in range(len(M)) if baho(M[i], W[i], r[i]) < OSTONA]
    for i, s in zip(past, sozda([eshit(W[i]) for i in past])): r[i] = max(r[i], s, key=lambda x: baho(M[i], W[i], x))
    return r
ENG, qol = {}, sorted(ish, key=len)
for u in range(URINISH):  # avval hammasi bir marta, keyin faqat yomon chiqqanlari yana birga
    for q in range(0, len(qol), K):
        M = qol[q:q + K]; t0 = time.time(); W = [qirq(w, SR) if np.abs(w).max() > .01 else w for w in ovozlar([m if re.search(r'[.!?…]["»”]?$', m) else m + '.' for m in M], u)]
        t1 = time.time(); S = tingla(M, W); print(f'  sintez {t1 - t0:.0f} s, tinglash {time.time() - t1:.0f} s, nutq {sum(map(len, W)) / SR:.0f} s')
        for m, w, s in zip(M, W, S):
            o = float(baho(m, w, s))
            if m in ENG and o <= ENG[m]: continue
            ENG[m] = o; sf.write(nom(m), w * min(.95 / max(np.abs(w).max(), 1e-6), .09 / max(np.sqrt((w ** 2).mean()), 1e-6)), SR)
            with hisob.open('a') as f: f.write(json.dumps({'m': m, 'eshitildi': s.strip(), 'o': round(o, 3), 's': round(len(w) / SR, 2)}, ensure_ascii=False) + '\n')
            print(f'{u + 1}-urinish {len(ENG)}/{len(ish)} {o:.2f} {m[:60]}', flush=True)
    qol = [m for m in qol if ENG[m] < OSTONA]
    if not qol: break
