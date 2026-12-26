# Sifat hisoboti, 25.12.2026

Holat: **qisman tayyor, foydalanuvchi ko‘rib chiqishi uchun**. Manbalar, litsenziyalar, model va cheklovlar: `dist/manbalar.html`.

## Hisob
| m, kg | Yer, N | Oy, N | Mars, N |
|---:|---:|---:|---:|
| 0,1 | 0,98 | 0,162 | 0,37 |
| 0,2 | 1,96 | 0,324 | 0,74 |
| 0,3 | 2,94 | 0,486 | 1,11 |
| 0,4 | 3,92 | 0,648 | 1,48 |

Tebranish analitik yechimi RK4 (qadam 1 ms) bilan 10⁻⁶ N ichida mos. 15, 60 va 144 kadr/s da natija bir xil.

## Topilgan va tuzatilgan xatolar
| Xato | Sabab | Tuzatish | Qayta sinov |
|---|---|---|---|
| Tarozi 300 g = 300 g da muvozanat ko‘rsatmadi | 3 × 0,1 kasr yaxlitlash xatosi | massa 3/10 ko‘rinishida; alohida test qo‘shildi | o‘tdi |
| Xato qayd qiyalikni −1,3 N/kg qildi | noto‘g‘ri o‘qilgan nuqta ham hisobga olingan | avval xato qaydni o‘chirish so‘raladi | o‘tdi |
| Shkala qiya ko‘rinishda paralaks berishi mumkin edi | kamera balandligi o‘zgarmas edi | «Shkala»da ko‘z sathi ko‘rsatkichga ergashadi | rasmda tekshirildi |
| Sahna oqargan, asbob tugmalar ostida | yorug‘lik va joylashuv | ton, kadr va tugmalar joyi o‘zgartirildi | rasmda tekshirildi |
| Sahifa boshqa oyna ichida ochilganda «3D laboratoriya» havolasidan keyin model yuklanmay turdi | yuklash faqat sahnaning o‘zi ko‘ringanda boshlanar edi | endi laboratoriya bo‘limi ko‘ringanda boshlanadi | o‘tdi |
| Bosh sahifa namuna saytga mos emas edi | rasmli sarlavha, qisqa menyu, bob tavsifi va 3D blok yo‘q | sarlavha, 6 bandli menyu, UZ/RU/EN, bob tavsiflari, «Sinab ko‘ring» va «Natijalarim» qo‘shildi | o‘tdi |
| Fayldan ochilganda saqlangan javoblar va til ba’zan ko‘rinmay qolardi | Chromium sahifa boshida bo‘sh localStorage beradi | xotiraga birinchi murojaat 120 ms kechiktirildi | o‘tdi |
| Kirishdagi yangilik eskiroq edi, Canvas animatsiya, paralaks va asbob rasmi yo‘q edi | prompt bilan solishtirishda aniqlandi | 08.12.2026 dagi manba, uchta Canvas model, 3- va 4-rasmlar, sakkiz yakuniy savol qo‘shildi | o‘tdi |
| Laboratoriya darhol o‘quvchiga ochilar edi | foydalanuvchi izohi, 25.12.2026 | 1-bosqichda tizim 10 qadamda bajarib tushuntiradi, 2-bosqichda o‘quvchi mustaqil ishlaydi | o‘tdi |
| Rasmlar oddiy chizma ko‘rinishida edi | foydalanuvchi izohi, 25.12.2026 | 6 ta rasm va 3 ta animatsiya foni hayotiy tasvirga almashtirildi (`blender/figuralar.py`, Rocketbox odamlari) | o‘tdi |

## Mashq va masalalar daftari
40 mavzuning har birida mashq daftari (tushunchalar, 3 savolli test, amaliy, murakkab va hayotiy vazifalar) va masalalar daftari (yechilgan namuna, A, B, C daraja va tadqiqot: 12 ta masala) bor. Yig‘ishda har hisobning arifmetikasi va birligi avtomatik tekshiriladi. `tests/daftar.mjs` har sahifada to‘g‘ri javob qabul qilinishini, noto‘g‘ri birlik rad etilishini, testni, 360 px ekranni va konsolni tekshiradi. Vaziyatlardagi sonlar o‘quv maqsadida tuzilgan, rasmiy statistika emas. Ekspert ko‘rigidan o‘tmagan.

## Hajm va tezlik
GLB 1,5 MB, 29 ming uchburchak, `app.js` 2,7 MB. Laboratoriya 2,1 s da ochildi: Chromium, dasturiy (videokartasiz) chizish, 4 yadroli server. Haqiqiy qurilmada o‘lchanmagan.

## Ochiq
Haqiqiy telefon va planshet; etalon fotosurat bilan solishtirish; amaldagi 6-sinf darsligi bilan solishtirish; ekspert va o‘quvchi sinovi. 15 mavzuning (8–11-boblar) tarjimasi va masala sahnalari, 37 mavzuning ovoz yozuvi (pastdagi jadval).

## Uch tilli va ovozli ko‘rinish, 26.12.2026
| | 1.1, 1.2, 7.1 | 2.1–6.2, 7.2–7.4 (22 mavzu) | 8–11-boblar (15 mavzu) |
|---|---|---|---|
| Uch sahifa × uch til | tayyor | tayyor | faqat o‘zbekcha |
| 3D sahnalar va bosqichli yechim | tayyor | tayyor | yo‘q |
| Ovoz yozuvi (uch til) | 48 tadan fayl | yo‘q, brauzer ovozi ishlaydi | yo‘q |

360 sahifa-til juftligidan 225 tasi (25 mavzu) uch tilli ko‘rinishda, shundan 27 tasida yozilgan ovoz bor. 90 ta juftlikning ruscha va inglizcha tarjimasi yo‘q (15 mavzu), ularning 45 ta o‘zbekcha sahifasi oldingi ko‘rinishda. `tests/hamma.mjs` 360 juftlikni tez tekshiradi: konsol xatosi, 320/360/1280 px da siljish, rasmlar, tarjimasiz yozuv.

1.1 bo‘yicha brauzer sinovi (Chromium, tarmoqsiz, dasturiy 3D):
- `tests/til.mjs`: tarjimasiz yozuv yo‘q (3D sahna ichidagi yozuvlar bilan birga).
- `tests/ovozli.mjs`: har tilda fayl shu tilniki, pauza, davom ettirish, boshidan, to‘xtatish, til almashganda to‘xtash; laboratoriyaning 7 sahnasi ovoz bilan yuradi, animatsiya vaqti gap bo‘lagiga mos; 16 ta hisobda xato topiladi, to‘g‘ri yechim qabul qilinadi; 320, 360, 740 va 1280 px da siljish yo‘q.
- Ovoz sintez qilingan. Har bo‘lak nutqni taniydigan dastur bilan matnga solishtirilgan. Odam to‘liq tinglab chiqmagan.

O‘qib berish test, jadval, «7 qadam» va masala shartidan tashqari matnni o‘qiydi (masala sharti alohida tugmada). Hajm: bitta mavzuning ovozi 13 MB. 40 mavzuda taxminan 0,5 GB, `public` va `dist` da ikki nusxa bo‘lgani uchun GitHub Pages ning 1 GB chegarasiga yaqinlashadi.
