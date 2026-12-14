# 6-Fizika — 6-sinf «Tabiiy fan» interaktiv elektron darsligi

6-sinf Tabiiy fanidan maktab o'quvchilari uchun xalqaro talablar (NGSS, Cambridge Lower Secondary Science, PISA) asosida elektron darslik.
Tuzilma, sahifa shablonlari va dizayn [Umumiy-fizika](https://github.com/Dadaxon82/Umumiy-fizika) darsligidan olingan.

## Tarkibi

Rasmiy 6-sinf «Tabiiy fanlar» o‘quv dasturi asosida: **12 bob, 86 mavzu, 4 chorak, 102 soat** (86 mavzu + 12 BSB + 4 CHSB).

| Bo‘lim | Fayllar |
|---|---|
| Bosh sahifa: boblar va choraklar, amaliy mashg‘ulotlar, standartlar matritsasi | `index.html` |
| 86 ta mavzu. Nazariy mavzu: maqsad, tushunchalar, mazmun, hayotda, tajriba va PhET modeli, ishlangan misol, xato tasavvurlar. Amaliy mashg‘ulot / loyiha: jihozlar, bashorat, tartib, jadval, xulosa, xavfsizlik. Har birida 4 savollik test, topshiriqlar va o‘qituvchi uchun dars rejasi | `mavzu1.html` … `mavzu86.html` |
| Amaliy mashg‘ulotlar va loyihalarga kirish (xavfsizlik, o‘lchash, hisobot) | `laboratoriya.html` |
| Darslik haqida va xalqaro standartlar (NGSS, Cambridge, PISA) | `annotatsiya.html` |
| O‘qituvchi uchun: 102 soatlik taqvim-mavzu reja, baholash (FB 10%, BSB 50%, CHSB 40%) | `oqituvchi.html` |

## Qanday yangilanadi

Sahifalar qo‘lda tahrir qilinmaydi — ular generatordan hosil bo‘ladi:

```
python gen/build.py .        # sahifalarni qayta yaratish
python tools/check_pages.py .  # ichki havolalarni tekshirish
```

Boblar va standartlar: `gen/mavzular.py`. Mavzular matni: `gen/mazmun/b01.py` … `b12.py` (har bob alohida fayl). Testlar: `gen/testlar.json`; javob kalitidagi xato mavzu faylida `fix` bilan tuzatiladi. Sahifa shablonlari: `gen/build.py`, umumiy qism (sarlavha, menyu, footer): `gen/common.py`.
