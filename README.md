# 6-Fizika — 6-sinf «Tabiiy fan» interaktiv elektron darsligi

6-sinf Tabiiy fanidan maktab o'quvchilari uchun xalqaro talablar (NGSS, Cambridge Lower Secondary Science, PISA) asosida elektron darslik.
Tuzilma, sahifa shablonlari va dizayn [Umumiy-fizika](https://github.com/Dadaxon82/Umumiy-fizika) darsligidan olingan.

## Tarkibi

| Bo‘lim | Fayllar |
|---|---|
| Bosh sahifa: boblar, mavzular, laboratoriyalar, standartlar matritsasi | `index.html` |
| 31 ta mavzu, 7 bob (shablon: maqsad, tushunchalar, mazmun, tajriba, misol, xato tasavvurlar, test, topshiriqlar, 5E dars rejasi) | `mavzu1.html` … `mavzu31.html` |
| Laboratoriyaga kirish (xavfsizlik, o‘lchash, hisobot) | `laboratoriya.html` |
| 13 ta laboratoriya ishi (maqsad, jihozlar, bashorat, tartib, jadval, xulosa, xavfsizlik, baholash) | `lab1.html` … `lab13.html` |
| Darslik haqida va xalqaro standartlar | `annotatsiya.html` |
| O‘qituvchi uchun: 68 soatlik taqvim-mavzu reja | `oqituvchi.html` |

## Qanday yangilanadi

Sahifalar qo‘lda tahrir qilinmaydi — ular generatordan hosil bo‘ladi:

```
python gen/build.py .        # sahifalarni qayta yaratish
python tools/check_pages.py .  # ichki havolalarni tekshirish
```

Mavzular, laboratoriyalar va standartlar ro‘yxati: `gen/mavzular.py`. Sahifa shablonlari: `gen/build.py`, umumiy qism (sarlavha, menyu, footer): `gen/common.py`.
