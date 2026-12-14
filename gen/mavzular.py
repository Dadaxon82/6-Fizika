"""6-sinf «Tabiiy fan» darsligi tuzilmasi: boblar, mavzular, laboratoriya ishlari va xalqaro standartlar.
Mazmun (nazariya, misollar, testlar) keyingi bosqichda har bir mavzu lug'atiga qo'shiladi."""

# (rim raqami, bob nomi, birinchi mavzu, oxirgi mavzu, Cambridge Lower Secondary Science yo'nalishi)
BOBLAR = [
    ("I", "Tabiatni ilmiy o‘rganish", 1, 5, "Thinking and Working Scientifically"),
    ("II", "Modda va uning tuzilishi", 6, 10, "Chemistry: Materials and their structure; Properties of materials"),
    ("III", "Harakat va kuch", 11, 17, "Physics: Forces and energy"),
    ("IV", "Energiya va issiqlik", 18, 21, "Physics: Forces and energy; Earth and Space: Planet Earth"),
    ("V", "Tovush va yorug‘lik", 22, 25, "Physics: Light and sound"),
    ("VI", "Elektr va magnetizm", 26, 28, "Physics: Electricity and magnetism"),
    ("VII", "Yer va koinot", 29, 31, "Earth and Space: Earth in space"),
]

# NGSS (Middle School) talablari va ilmiy-muhandislik amaliyotlari (SEP) — qisqa o'zbekcha mazmuni
STD = {
    "SEP-1": "Savol qo‘yish va muammoni aniqlash",
    "SEP-2": "Model yaratish va undan foydalanish",
    "SEP-3": "Tadqiqotni rejalashtirish va o‘tkazish",
    "SEP-4": "Ma’lumotlarni tahlil qilish va talqin qilish",
    "SEP-5": "Matematik va hisoblash tafakkuridan foydalanish",
    "MS-PS1-1": "Atom va molekulalar tuzilishini model orqali tasvirlash",
    "MS-PS1-4": "Issiqlik berilganda yoki olinganda zarralar harakati, temperatura va modda holati o‘zgarishini modellashtirish",
    "MS-PS2-2": "Jism harakatining o‘zgarishi unga ta’sir etuvchi kuchlar va massasiga bog‘liqligini tadqiq qilish",
    "MS-PS2-3": "Elektr va magnit kuchlari kattaligi nimalarga bog‘liqligi haqida savol qo‘yish",
    "MS-PS2-4": "Tortishish kuchi jismlar massasiga bog‘liqligini dalillar bilan asoslash",
    "MS-PS2-5": "Jismlar bir-biriga tegmasdan ta’sirlashishini (maydonlar) tajribada ko‘rsatish",
    "MS-PS3-1": "Kinetik energiyaning massa va tezlikka bog‘liqligini grafik orqali tahlil qilish",
    "MS-PS3-2": "Jismlar orasidagi masofa o‘zgarganda potensial energiya o‘zgarishini modellashtirish",
    "MS-PS3-3": "Issiqlik uzatishni kamaytiruvchi yoki ko‘paytiruvchi qurilmani loyihalash",
    "MS-PS3-4": "Modda turi, massasi va berilgan energiya bilan temperatura o‘zgarishi orasidagi bog‘liqlikni tajribada aniqlash",
    "MS-PS3-5": "Jism kinetik energiyasi o‘zgarganda energiya uzatilishini dalillar bilan tushuntirish",
    "MS-PS4-1": "To‘lqin amplitudasi va energiyasini sodda model bilan tasvirlash",
    "MS-PS4-2": "Yorug‘likning qaytishi, yutilishi va turli muhitlardan o‘tishini modellashtirish",
    "MS-ESS1-1": "Yer–Quyosh–Oy tizimi modeli orqali kun-tun, fasllar, Oy fazalari va tutilishlarni tushuntirish",
    "MS-ESS1-2": "Quyosh sistemasidagi harakatlarda tortishish kuchining rolini modellashtirish",
    "MS-ESS1-3": "Quyosh sistemasi jismlarining o‘lchamlari va xossalarini ma’lumotlar asosida tahlil qilish",
    "MS-ESS3-3": "Inson faoliyatining atrof-muhitga ta’sirini kamaytirish usulini loyihalash",
    "MS-ETS1-1": "Muhandislik masalasining mezon va cheklovlarini aniqlash",
}

# n, sarlavha, "Bu mavzuda siz ..." natijalari, tayanch tushunchalar, standartlar, PhET [(nom, slug)]
M = [
    (1, "Tabiiy fanlar nimani o‘rganadi", ["tabiat jismlari, moddalar va hodisalarni farqlaysiz", "fizika, kimyo, biologiya va geografiya qanday bog‘liqligini misollarda tushuntirasiz"], ["tabiat", "jism", "modda", "hodisa"], ["SEP-1"], []),
    (2, "Ilmiy tadqiqot usuli", ["kuzatish, gipoteza, tajriba va xulosa bosqichlarini ajratasiz", "bog‘liq va bog‘liq bo‘lmagan o‘zgaruvchilarni aniqlab, adolatli tajriba rejalaysiz"], ["kuzatish", "gipoteza", "tajriba", "o‘zgaruvchi", "xulosa"], ["SEP-1", "SEP-3"], []),
    (3, "Fizik kattaliklar va o‘lchov birliklari (SI)", ["fizik kattalik, uning birligi va o‘lchov asbobini bog‘laysiz", "o‘lchov asbobining bo‘lim qiymatini topasiz"], ["fizik kattalik", "birlik", "SI", "bo‘lim qiymati"], ["SEP-5"], []),
    (4, "Uzunlik, yuza va hajmni o‘lchash", ["chizg‘ich va menzurka bilan to‘g‘ri o‘lchaysiz", "to‘g‘ri shakldagi jismlar yuzasi va hajmini hisoblaysiz"], ["uzunlik", "yuza", "hajm", "menzurka", "litr"], ["SEP-3", "SEP-5"], []),
    (5, "Massa va vaqtni o‘lchash. O‘lchash xatoligi", ["tarozi va sekundomer bilan o‘lchaysiz", "nima uchun o‘lchashni bir necha marta takrorlash kerakligini tushuntirasiz"], ["massa", "kilogramm", "vaqt", "sekundomer", "xatolik"], ["SEP-3", "SEP-4"], []),
    (6, "Moddaning zarrachaviy tuzilishi", ["moddalar mayda zarrachalardan tuzilganini dalillar bilan tushuntirasiz", "atom va molekulani sodda model bilan tasvirlaysiz"], ["atom", "molekula", "zarracha modeli"], ["MS-PS1-1", "SEP-2"], []),
    (7, "Moddaning qattiq, suyuq va gaz holatlari", ["uch holatdagi zarrachalar joylashuvi va harakatini taqqoslaysiz", "shakl va hajmning saqlanishini zarracha modeli bilan izohlaysiz"], ["qattiq jism", "suyuqlik", "gaz", "holat"], ["MS-PS1-4"], [("States of Matter: Basics", "states-of-matter-basics")]),
    (8, "Diffuziya va zarrachalarning harakati", ["diffuziyani kundalik hayotdan misollar bilan tushuntirasiz", "diffuziya tezligi temperaturaga bog‘liqligini tajribada ko‘rsatasiz"], ["diffuziya", "issiqlik harakati", "temperatura"], ["MS-PS1-4", "SEP-3"], [("Diffusion", "diffusion")]),
    (9, "Zichlik", ["zichlikni \\(\\rho = m/V\\) formula bilan hisoblaysiz", "jism suvda cho‘kishi yoki suzishini zichlik orqali bashorat qilasiz"], ["zichlik", "kg/m³", "g/sm³"], ["SEP-4", "SEP-5"], [("Density", "density")]),
    (10, "Erish, qaynash va kondensatsiya", ["holat o‘zgarishlarini temperatura–vaqt grafigida ko‘rsatasiz", "erish va qaynash paytida temperatura nega o‘zgarmasligini zarracha modeli bilan tushuntirasiz"], ["erish", "qotish", "bug‘lanish", "qaynash", "kondensatsiya"], ["MS-PS1-4", "SEP-4"], [("States of Matter: Basics", "states-of-matter-basics")]),
    (11, "Mexanik harakat va tezlik", ["harakatni sanoq jismiga nisbatan tavsiflaysiz", "tezlikni \\(v = s/t\\) bilan hisoblab, yo‘l–vaqt grafigini o‘qiysiz"], ["harakat", "trayektoriya", "yo‘l", "tezlik"], ["SEP-4", "SEP-5"], []),
    (12, "Kuch. Kuchlarning turlari va o‘lchanishi", ["kuch jism harakatini yoki shaklini o‘zgartirishini misollarda ko‘rsatasiz", "dinamometr bilan kuchni nyutonlarda o‘lchab, teng ta’sir etuvchi kuchni topasiz"], ["kuch", "nyuton", "dinamometr", "teng ta’sir etuvchi kuch"], ["MS-PS2-2"], [("Forces and Motion: Basics", "forces-and-motion-basics")]),
    (13, "Og‘irlik kuchi va vazn", ["massa va og‘irlik kuchini farqlaysiz", "og‘irlik kuchini \\(F = mg\\) bilan hisoblaysiz"], ["tortishish", "og‘irlik kuchi", "vazn", "massa"], ["MS-PS2-4"], [("Gravity Force Lab: Basics", "gravity-force-lab-basics")]),
    (14, "Elastiklik kuchi", ["deformatsiya turlarini ajratasiz", "prujina cho‘zilishi kuchga proporsionalligini tajribada aniqlaysiz"], ["deformatsiya", "prujina", "elastiklik kuchi"], ["MS-PS2-2", "SEP-4"], [("Hooke’s Law", "hookes-law")]),
    (15, "Ishqalanish kuchi", ["ishqalanish turlarini va uning foyda-zararini misollarda ko‘rsatasiz", "ishqalanish sirt turiga bog‘liqligini tajribada tekshirasiz"], ["ishqalanish", "tinchlikdagi ishqalanish", "sirpanish", "moylash"], ["MS-PS2-2", "SEP-3"], [("Friction", "friction")]),
    (16, "Bosim. Suyuqlik va gazlarda bosim", ["bosimni \\(p = F/S\\) bilan hisoblaysiz", "suyuqlik bosimi chuqurlik bilan ortishini va atmosfera bosimini tushuntirasiz"], ["bosim", "paskal", "atmosfera bosimi"], ["SEP-5"], [("Under Pressure", "under-pressure")]),
    (17, "Arximed kuchi va jismlarning suzishi", ["suyuqlikka botirilgan jismga itarib chiqaruvchi kuch ta’sir etishini ko‘rsatasiz", "suzish shartini zichliklar orqali tushuntirasiz"], ["Arximed kuchi", "suzish", "cho‘kish"], ["MS-PS2-2", "SEP-3"], [("Buoyancy: Basics", "buoyancy-basics")]),
    (18, "Energiya va uning turlari", ["kinetik va potensial energiyani farqlaysiz", "energiya bir turdan boshqasiga aylanishini misollarda ko‘rsatasiz"], ["energiya", "kinetik energiya", "potensial energiya", "joul"], ["MS-PS3-1", "MS-PS3-2", "MS-PS3-5"], [("Energy Skate Park: Basics", "energy-skate-park-basics")]),
    (19, "Temperatura va issiqlik", ["temperatura va issiqlik miqdorini farqlaysiz", "termometr bilan o‘lchab, isish grafigini tuzasiz"], ["temperatura", "termometr", "Selsiy shkalasi", "issiqlik miqdori"], ["MS-PS3-4", "SEP-4"], []),
    (20, "Issiqlik uzatish usullari", ["issiqlik o‘tkazuvchanlik, konveksiya va nurlanishni ajratasiz", "issiqlikni saqlovchi idishni loyihalaysiz"], ["issiqlik o‘tkazuvchanlik", "konveksiya", "nurlanish", "izolyator"], ["MS-PS3-3", "MS-ETS1-1"], [("Energy Forms and Changes", "energy-forms-and-changes")]),
    (21, "Energiya manbalari va energiyani tejash", ["qayta tiklanuvchi va tiklanmaydigan manbalarni taqqoslaysiz", "maktab yoki uyda energiyani tejash rejasini tuzasiz"], ["energiya manbai", "quyosh energiyasi", "qayta tiklanuvchi energiya"], ["MS-ESS3-3", "MS-ETS1-1"], []),
    (22, "Tovush: hosil bo‘lishi va tarqalishi", ["tovush jismlarning tebranishidan hosil bo‘lishini ko‘rsatasiz", "tovush balandligi va qattiqligini chastota va amplituda bilan bog‘laysiz"], ["tebranish", "chastota", "amplituda", "aks-sado"], ["MS-PS4-1"], [("Waves Intro", "waves-intro")]),
    (23, "Yorug‘lik manbalari. Yorug‘likning to‘g‘ri chiziq bo‘ylab tarqalishi", ["tabiiy va sun’iy yorug‘lik manbalarini ajratasiz", "soya va yarimsoya hosil bo‘lishini chizmada tushuntirasiz"], ["yorug‘lik manbai", "nur", "soya", "yarimsoya"], ["MS-PS4-2", "SEP-2"], []),
    (24, "Yorug‘likning qaytishi va sinishi", ["qaytish burchagi tushish burchagiga tengligini tajribada ko‘rsatasiz", "yorug‘lik bir muhitdan ikkinchisiga o‘tganda sinishini misollarda tushuntirasiz"], ["ko‘zgu", "qaytish", "sinish", "linza"], ["MS-PS4-2", "SEP-3"], [("Bending Light", "bending-light")]),
    (25, "Yorug‘lik va rang", ["oq yorug‘lik ranglardan iboratligini prizma yordamida tushuntirasiz", "jismlar rangini yorug‘likning yutilishi va qaytishi bilan izohlaysiz"], ["spektr", "prizma", "kamalak", "rang"], ["MS-PS4-2"], [("Color Vision", "color-vision")]),
    (26, "Elektrlanish. Elektr zaryadlari", ["jismlar ishqalanganda elektrlanishini tajribada ko‘rsatasiz", "bir xil va har xil ishorali zaryadlarning ta’sirlashishini tushuntirasiz"], ["elektr zaryadi", "elektrlanish", "tortishish", "itarilish"], ["MS-PS2-3", "MS-PS2-5"], [("Balloons and Static Electricity", "balloons-and-static-electricity")]),
    (27, "Elektr toki va oddiy elektr zanjiri", ["zanjir elementlari va ularning shartli belgilarini bilasiz", "o‘tkazgich va izolyatorlarni tajribada ajratasiz"], ["elektr toki", "tok manbai", "o‘tkazgich", "izolyator", "kalit"], ["MS-PS2-3", "SEP-3"], [("Circuit Construction Kit: DC", "circuit-construction-kit-dc")]),
    (28, "Magnitlar va Yerning magnit maydoni", ["magnit qutblarining ta’sirlashishini ko‘rsatasiz", "kompas Yerning magnit maydoni tufayli ishlashini tushuntirasiz"], ["magnit", "qutb", "magnit maydon", "kompas"], ["MS-PS2-5", "SEP-2"], []),
    (29, "Quyosh sistemasi", ["sayyoralarni Quyoshdan uzoqligi va o‘lchami bo‘yicha taqqoslaysiz", "sayyoralar orbitada tortishish kuchi tufayli harakatlanishini tushuntirasiz"], ["Quyosh", "sayyora", "yo‘ldosh", "orbita"], ["MS-ESS1-2", "MS-ESS1-3"], [("Gravity and Orbits", "gravity-and-orbits")]),
    (30, "Kun va tun. Fasllar", ["kun va tun almashinuvini Yerning o‘z o‘qi atrofida aylanishi bilan tushuntirasiz", "fasllar Yer o‘qining og‘ishi bilan bog‘liqligini modelda ko‘rsatasiz"], ["Yer o‘qi", "sutka", "yil", "fasl"], ["MS-ESS1-1", "SEP-2"], []),
    (31, "Oy fazalari va tutilishlar", ["Oy fazalarini Yer–Quyosh–Oy modeli bilan tushuntirasiz", "Quyosh va Oy tutilishlarini farqlaysiz"], ["Oy fazasi", "Quyosh tutilishi", "Oy tutilishi"], ["MS-ESS1-1", "SEP-2"], []),
]
MAVZU = [dict(n=n, title=t, out=o, terms=tr, std=s, phet=p) for n, t, o, tr, s, p in M]

# n, sarlavha, mavzu, yo'nalish (xavfsizlik uchun), maqsad, jihozlar, jadval ustunlari
L = [
    (1, "Jismlarning o‘lchamlari va suyuqlik hajmini o‘lchash", 4, "olchash", "Chizg‘ich va menzurka yordamida jism o‘lchamlari va suyuqlik hajmini o‘lchashni, bo‘lim qiymatini aniqlashni o‘rganish.", ["chizg‘ich (bo‘lim qiymati 1 mm)", "menzurka (100 ml)", "to‘g‘ri burchakli brusok", "suv solingan idish"], ["№", "Uzunlik a, sm", "Eni b, sm", "Balandligi c, sm", "Hajm V, sm³"]),
    (2, "Jism massasini tarozida o‘lchash", 5, "olchash", "Elektron va richagli tarozida jism massasini o‘lchash va natijalarni taqqoslash.", ["elektron tarozi", "richagli tarozi va toshlar to‘plami", "turli jismlar (3–4 ta)"], ["№", "Jism", "Massa m₁, g (elektron)", "Massa m₂, g (richagli)", "Farq, g"]),
    (3, "Qattiq jism zichligini aniqlash", 9, "olchash", "Jism massasi va hajmini o‘lchab, uning zichligini aniqlash va jadvaldagi qiymat bilan taqqoslash.", ["tarozi", "menzurka", "suv", "ip", "turli moddalardan yasalgan jismlar"], ["№", "Massa m, g", "Hajm V, sm³", "Zichlik ρ, g/sm³", "Modda"]),
    (4, "Diffuziya tezligining temperaturaga bog‘liqligini kuzatish", 8, "issiq", "Sovuq va iliq suvda bo‘yoq tarqalishini kuzatib, diffuziya tezligi temperaturaga bog‘liqligini aniqlash.", ["ikkita shaffof stakan", "sovuq va iliq suv", "oziq-ovqat bo‘yog‘i yoki choy", "termometr", "sekundomer"], ["Stakan", "Temperatura t, °C", "To‘liq tarqalish vaqti τ, s", "Kuzatish"]),
    (5, "Muzning erishi va suvning qaynashi: temperatura–vaqt grafigi", 10, "issiq", "Muz eriyotgan va suv isiyotgan paytda temperaturani o‘lchab, holat o‘zgarishi grafigini tuzish.", ["muz bo‘laklari", "issiqbardosh idish", "elektr isitgich", "termometr (0–100 °C)", "sekundomer"], ["Vaqt τ, min", "Temperatura t, °C", "Modda holati"]),
    (6, "Prujina cho‘zilishini o‘rganish va dinamometr yasash", 14, "kuch", "Prujina cho‘zilishining osilgan yuk og‘irligiga bog‘liqligini o‘rganish va shkala chizib, oddiy dinamometr yasash.", ["prujina", "shtativ", "massasi 100 g li yuklar to‘plami", "chizg‘ich", "karton va qalam"], ["№", "Yuk og‘irligi F, N", "Cho‘zilish x, sm", "F/x, N/sm"]),
    (7, "Ishqalanish kuchining sirt turiga bog‘liqligini o‘rganish", 15, "kuch", "Brusokni turli sirtlarda tekis tortib, ishqalanish kuchi sirt turiga va bosish kuchiga bog‘liqligini aniqlash.", ["yog‘och brusok", "dinamometr", "yuklar", "turli sirtlar (taxta, qog‘oz, mato, qum qog‘oz)"], ["№", "Sirt turi", "Yuk soni", "Ishqalanish kuchi F, N"]),
    (8, "Suyuqlikka botirilgan jismga ta’sir etuvchi itarib chiqaruvchi kuchni aniqlash", 17, "kuch", "Jism og‘irligini havoda va suvda o‘lchab, Arximed kuchini aniqlash hamda uni siqib chiqarilgan suv og‘irligi bilan taqqoslash.", ["dinamometr", "jism (silindr) va ip", "to‘kilish idishi", "menzurka", "suv va tuzli suv"], ["Suyuqlik", "Havodagi og‘irlik P₁, N", "Suyuqlikdagi og‘irlik P₂, N", "Arximed kuchi F = P₁ − P₂, N"]),
    (9, "Issiqlikni saqlovchi idish loyihasi (STEM)", 20, "issiq", "Turli materiallarning issiqlik o‘tkazuvchanligini taqqoslash va issiq suvni eng uzoq saqlaydigan idishni loyihalash.", ["bir xil stakanlar", "izolyatsion materiallar (paxta, folga, qog‘oz, mato)", "iliq suv", "termometr", "sekundomer"], ["Material", "t₀, °C", "10 min dan keyin t, °C", "Sovish Δt, °C"]),
    (10, "Soya va yarimsoya hosil bo‘lishini o‘rganish", 23, "yoruglik", "Nuqtaviy va katta yorug‘lik manbalarida soya hosil bo‘lishini kuzatish, soya o‘lchami manba va to‘siqgacha masofaga bog‘liqligini aniqlash.", ["fonar yoki kichik lampa", "noshaffof to‘siq (shar, karton)", "ekran", "chizg‘ich"], ["№", "Manbadan to‘siqqacha masofa, sm", "Soya o‘lchami, sm", "Yarimsoya bormi?"]),
    (11, "Yassi ko‘zguda yorug‘likning qaytishini o‘rganish", 24, "yoruglik", "Tushish va qaytish burchaklarini o‘lchab, yorug‘likning qaytish qonunini tekshirish.", ["yassi ko‘zgu va tayanch", "lazer ko‘rsatkich yoki ingichka nur beruvchi fonar", "transportir", "oq qog‘oz"], ["№", "Tushish burchagi α, °", "Qaytish burchagi β, °", "α − β, °"]),
    (12, "Oddiy elektr zanjirini yig‘ish. O‘tkazgich va izolyatorlar", 27, "elektr", "Batareya, lampa va kalitdan zanjir yig‘ish, sxemasini chizish va turli moddalarning tok o‘tkazishini tekshirish.", ["batareya (4,5 V)", "lampa va patron", "kalit", "ulovchi simlar", "turli moddalar (mix, tanga, plastmassa, yog‘och, qalam grafiti)"], ["№", "Modda", "Lampa yondimi?", "O‘tkazgich / izolyator"]),
    (13, "Magnit maydon kuch chiziqlarini kuzatish va kompas yasash", 28, "elektr", "Temir qipiqlari yordamida magnit maydon chiziqlarini kuzatish va ignani magnitlab oddiy kompas yasash.", ["tayoqcha va taqasimon magnitlar", "temir qipiqlari", "karton varaq", "tikuv ignasi", "po‘kak va suv solingan idish"], ["Tajriba", "Kuzatish (chizma)", "Xulosa"]),
]
LABS = [dict(n=n, title=t, topic=tp, area=a, goal=g, equip=e, cols=c) for n, t, tp, a, g, e, c in L]

# Boblar mavzularni uzluksiz qamrab olishi va laboratoriyalar mavjud mavzuga bog'langani tekshiriladi
assert [m["n"] for m in MAVZU] == list(range(1, len(MAVZU) + 1))
assert BOBLAR[0][2] == 1 and BOBLAR[-1][3] == len(MAVZU) and all(a[3] + 1 == b[2] for a, b in zip(BOBLAR, BOBLAR[1:]))
assert all(1 <= b["topic"] <= len(MAVZU) for b in LABS) and all(s in STD for m in MAVZU for s in m["std"])
