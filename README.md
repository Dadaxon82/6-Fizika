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

## 3.0.0 namunasi: 7.1-mavzu
`dist/mavzu-6-7-1.html`, `mashq-6-7-1.html`, `masala-6-7-1.html` — uch til, ovozli 3D namoyish, har masalaga 3D sahna, yechimni qadamlab tekshirish. Qolgan 39 mavzu hali oldingi ko‘rinishda.
- Sinov: `node tests/v3.mjs`, `node tests/til.mjs`, `node tests/sahna.mjs <papka>`
- Ovoz: matn `src/content/ovoz`, yig‘ish `python3 tools/ovoz.py <wav papkasi>` → `public/ovoz/*.mp3` va `src/ovoz/manifest.json`. Ovoz sintez qilingan.
- Tarjima: `src/content/til/7-1.mjs`

## Papkalar
- `src/physics` — hisob va tajriba holati (chizishdan mustaqil); `src/scene` — 3D va 2D ko‘rinish; `src/ui` — interfeys
- `src/content/mavzular` — mavzular; `src/content/mashq` — mashq daftari; `src/content/masala` — masalalar daftari (har bobga bitta fayl)
- `blender` — sahna, uni yaratadigan skript, teksturalar; `public/lab.glb` — eksport
- `tests` — hisob va brauzer sinovlari; `docs` — sifat hisoboti va qamrov jadvali

Yangi mavzu: `src/content/mavzular/<bob>-<n>.mjs` (laboratoriyasi `src/lab` da). Mashq va masalalar shu mavzu kaliti bilan `mashq/b<bob>.mjs` va `masala/b<bob>.mjs` ga yoziladi. Yig‘ishda har hisobning arifmetikasi va birligi avtomatik tekshiriladi.
Daftarlar sinovi: `node tests/daftar.mjs mashq|masala 1-1,1-2`.
