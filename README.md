# Fizika 6. Hayot simfoniyasi — interaktiv 3D darslik (11 bob, 40 mavzu)

## Ochish
`dist/index.html` faylini ikki marta bosing. Internet, server va o‘rnatish kerak emas: shrift, 3D model va kutubxona ichida. `dist` papkasini fleshkaga yoki istalgan veb-serverga butunligicha ko‘chirsa bo‘ladi.

Birinchi tajriba: «3D laboratoriya» → «Shtativga osish» → «Shkala» → nol vintini surib, ko‘rsatkichni 0 ga keltirish → yuk tanlash → «Boshlash» → o‘qilgan sonni jadvalga yozish.

## O‘zgartirish va yig‘ish (Node.js 22.18+)
```
npm ci
npm run check      # tur tekshiruvi, hisob va laboratoriya testlari, yig‘ish
npm run serve      # http://localhost:8080
```
3D sahna: `pip install bpy pillow` (Python 3.13), `python blender/build_lab.py`, `python blender/render.py public/render-hero.jpg hero`. Yoki `blender/laboratoriya.blend` ni Blender 5.x da oching.
Brauzer sinovi: `npm i -D playwright`, so‘ng `node tests/browser.mjs desktop|mobil|sahifalar|flat`.

## Uch tilli mavzular: 11 bob, 40 mavzu
`dist/mavzu-6-<bob>-<mavzu>.html`, `mashq-…`, `masala-…` — uch til, ovozli 3D namoyish, har masalaga 3D sahna, yechimni qadamlab tekshirish. Bo‘lim matnini o‘qib berish tugmasi ham bor. Ruscha va inglizcha yozilgan ovoz hamma mavzuda bor. O‘zbekcha yozuvi hali tayyor bo‘lmagan mavzuda brauzer ovozi ishlaydi: ro‘yxatini `node build.mjs` chiqaradi.

Bitta mavzuni shu ko‘rinishga o‘tkazish (`<k>` — masalan `1-1`):
1. Ovoz matni `src/content/ovoz/<k>.mjs`, yechim qadamlari `src/content/yechim/<k>.mjs`, 3D sahnalar `src/lab/masala….ts`, tarjima `src/content/til/<k>.mjs` (umumiy so‘zlar `til/umumiy.mjs` da). Tarjimasi yo‘q bo‘laklarni `node build.mjs` sanaydi, ro‘yxati: `TARJIMASIZ=yoq.json node build.mjs`.
2. `node tools/oqish.mjs <k>` — sahifalardan o‘qib berish matnini oladi (`src/ovoz/oqish/<k>.json`).
3. `python tools/ovoz_sintez.py <k> <uz|ru|en> <wav papkasi>` — ovozni yaratadi va nutqni taniydigan dastur bilan solishtiradi, `python tools/ovoz.py <k> <wav papkasi>` — mp3 (`dist/ovoz-…`) va vaqtlar ro‘yxati (`src/ovoz/manifest/<k>.json`). Matn o‘zgarsa, eski yozuv ulanmaydi va yig‘ish ogohlantiradi.
4. `MAVZU=<k> node tests/sahna.mjs public` — sahnalarning boshlang‘ich suratlari, `node build.mjs`.
5. Sinov: `MAVZU=<k> node tests/til.mjs`, `MAVZU=<k> node tests/ovozli.mjs [oqish|lab|daftar|ekran]`; 7.1 uchun `node tests/v3.mjs`.

Ovoz modellari (bepul, kalitsiz, `$TTS` papkasida, standart `/opt/tts`): `uz/` — Abduqayum/uzbek-tts-natural-speech-chatterbox, `cb/` — ResembleAI/chatterbox (s3gen, ve), `st/` — Supertone/supertonic-3, tekshirish uchun `asr-uz/` — hostmepanda/whisper-large-v3-turbo-uzbek-ct2, `asr-x/` — Systran/faster-whisper-small. Paketlar: `pip install chatterbox-tts supertonic faster-whisper soundfile` (Python 3.11).

## Papkalar
- `src/physics` — hisob va tajriba holati (chizishdan mustaqil); `src/scene` — 3D va 2D ko‘rinish; `src/ui` — interfeys
- `src/content/mavzular` — mavzular; `src/content/mashq` — mashq daftari; `src/content/masala` — masalalar daftari (har bobga bitta fayl)
- `blender` — sahna, uni yaratadigan skript, teksturalar; `public/lab.glb` — eksport
- `tests` — hisob va brauzer sinovlari; `docs` — sifat hisoboti va qamrov jadvali

Yangi mavzu: `src/content/mavzular/<bob>-<n>.mjs` (laboratoriyasi `src/lab` da). Mashq va masalalar shu mavzu kaliti bilan `mashq/b<bob>.mjs` va `masala/b<bob>.mjs` ga yoziladi. Yig‘ishda har hisobning arifmetikasi va birligi avtomatik tekshiriladi.
Daftarlar sinovi: `node tests/daftar.mjs mashq|masala 1-1,1-2`.
