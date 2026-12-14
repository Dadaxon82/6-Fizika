"""6-sinf «Tabiiy fanlar» darsligi tuzilmasi: rasmiy dastur (12 bob, 86 mavzu, 4 chorak), xalqaro standartlar.
Mavzu mazmuni: gen/mazmun/bNN.py; testlar (har mavzuga 4 ta, javob kaliti bilan): gen/testlar.json."""
import json, os, importlib

HERE = os.path.dirname(__file__)

# (bob raqami, nomi, birinchi mavzu, oxirgi mavzu, Cambridge Lower Secondary Science yo'nalishi)
BOBLAR = [
    (1, "Tabiatni o‘rganish", 1, 4, "Thinking and Working Scientifically"),
    (2, "Modda va uning xossalari", 5, 15, "Chemistry: Materials and their structure; Properties of materials; Changes to materials"),
    (3, "Tirik organizmlar xilma-xilligi", 16, 20, "Biology: Structure and function; Ecosystems"),
    (4, "Tirik organizmlarning tuzilishi", 21, 29, "Biology: Structure and function; Life processes"),
    (5, "Ekologiya va barqaror rivojlanish", 30, 35, "Biology: Ecosystems; Earth and Space: Planet Earth; Cycles on Earth"),
    (6, "Quyosh sistemasi va koinot", 36, 40, "Earth and Space: Earth in space"),
    (7, "Geografik xaritalar", 41, 45, "Earth and Space: Planet Earth; Thinking and Working Scientifically"),
    (8, "Yer qobiqlari", 46, 53, "Earth and Space: Planet Earth; Cycles on Earth"),
    (9, "Mening Vatanim", 54, 58, "Earth and Space: Planet Earth; Science in Context"),
    (10, "Harakat va kuch", 59, 70, "Physics: Forces and energy"),
    (11, "Energiya", 71, 79, "Physics: Light and sound; Forces and energy"),
    (12, "Elektr va magnit hodisalar", 80, 86, "Physics: Electricity and magnetism"),
]
# chorak: (raqam, birinchi mavzu, oxirgi mavzu)
CHORAK = [(1, 1, 20), (2, 21, 40), (3, 41, 62), (4, 63, 86)]
HOURS = 102  # haftasiga 3 soat × 34 hafta: 86 mavzu + 12 BSB + 4 CHSB

# NGSS (Middle School) talablari va ilmiy-muhandislik amaliyotlari (SEP) — qisqa o'zbekcha mazmuni
STD = {
    "SEP-1": "Savol qo‘yish va muammoni aniqlash",
    "SEP-2": "Model yaratish va undan foydalanish",
    "SEP-3": "Tadqiqotni rejalashtirish va o‘tkazish",
    "SEP-4": "Ma’lumotlarni tahlil qilish va talqin qilish",
    "SEP-5": "Matematik va hisoblash tafakkuridan foydalanish",
    "SEP-6": "Tushuntirish yaratish va yechim loyihalash",
    "MS-PS1-1": "Atom va molekulalar tuzilishini model orqali tasvirlash",
    "MS-PS1-2": "Moddalar o‘zaro ta’siridan oldin va keyingi xossalarini taqqoslab, kimyoviy reaksiya bo‘lganini aniqlash",
    "MS-PS1-3": "Tabiiy resurslardan olingan materiallar va ularning jamiyatga ta’sirini o‘rganish",
    "MS-PS1-4": "Issiqlik berilganda yoki olinganda zarralar harakati, temperatura va modda holati o‘zgarishini modellashtirish",
    "MS-PS2-1": "Ikki jism ta’sirlashganda kuchlar juft bo‘lishini (Nyutonning 3-qonuni) masalada qo‘llash",
    "MS-PS2-2": "Jism harakatining o‘zgarishi unga ta’sir etuvchi kuchlar va massasiga bog‘liqligini tadqiq qilish",
    "MS-PS2-3": "Elektr va magnit kuchlari kattaligi nimalarga bog‘liqligi haqida savol qo‘yish",
    "MS-PS2-4": "Tortishish kuchi jismlar massasiga bog‘liqligini dalillar bilan asoslash",
    "MS-PS2-5": "Jismlar bir-biriga tegmasdan ta’sirlashishini (maydonlar) tajribada ko‘rsatish",
    "MS-PS3-1": "Kinetik energiyaning massa va tezlikka bog‘liqligini grafik orqali tahlil qilish",
    "MS-PS3-2": "Jismlar orasidagi masofa o‘zgarganda potensial energiya o‘zgarishini modellashtirish",
    "MS-PS3-3": "Issiqlik uzatishni kamaytiruvchi yoki ko‘paytiruvchi qurilmani loyihalash",
    "MS-PS3-4": "Modda turi, massasi va berilgan energiya bilan temperatura o‘zgarishi orasidagi bog‘liqlikni aniqlash",
    "MS-PS3-5": "Energiya bir jismdan boshqasiga uzatilishini dalillar bilan tushuntirish",
    "MS-PS4-2": "Yorug‘likning qaytishi, yutilishi va turli muhitlardan o‘tishini modellashtirish",
    "MS-LS1-1": "Tirik organizmlar hujayralardan tuzilganini dalillar bilan ko‘rsatish",
    "MS-LS1-2": "Hujayra va uning qismlari vazifasini model orqali tushuntirish",
    "MS-LS1-3": "Organizm o‘zaro ta’sirlashuvchi sistemalardan iborat ekanini asoslash",
    "MS-LS1-6": "Fotosintezning moddalar aylanishi va energiya oqimidagi rolini tushuntirish",
    "MS-LS1-7": "Oziq moddalar organizmda qayta o‘zgarib, o‘sish va energiya uchun ishlatilishini modellashtirish",
    "MS-LS1-8": "Sezgi a’zolari ta’sirga javob berib, axborotni miyaga uzatishini tushuntirish",
    "MS-LS2-1": "Resurslar mavjudligi organizmlar va populyatsiyalarga ta’sirini tahlil qilish",
    "MS-LS2-2": "Ekosistemalardagi organizmlar o‘zaro munosabatlarining umumiy qonuniyatlarini tushuntirish",
    "MS-LS2-3": "Ekosistemada moddalar aylanishi va energiya oqimini modellashtirish",
    "MS-LS2-4": "Ekosistema tarkibiy qismlari o‘zgarishi populyatsiyalarga ta’sirini dalillar bilan asoslash",
    "MS-LS2-5": "Bioxilma-xillik va ekosistemalarni saqlash yechimlarini baholash",
    "MS-LS4-2": "Organizmlarni tuzilishidagi o‘xshashlik va farqlar asosida guruhlash",
    "MS-ESS1-1": "Yer–Quyosh–Oy tizimi modeli orqali kun-tun, fasllar, Oy fazalari va tutilishlarni tushuntirish",
    "MS-ESS1-2": "Quyosh sistemasidagi harakatlarda tortishish kuchining rolini modellashtirish",
    "MS-ESS1-3": "Quyosh sistemasi jismlarining o‘lchamlari va xossalarini ma’lumotlar asosida tahlil qilish",
    "MS-ESS2-1": "Yer moddalarining aylanishi va uni harakatga keltiruvchi energiyani modellashtirish",
    "MS-ESS2-2": "Geologik jarayonlar Yer yuzasini turli masshtabda o‘zgartirishini tushuntirish",
    "MS-ESS2-3": "Litosfera plitalarining harakatini dalillar (qazilmalar, tog‘ jinslari, materiklar shakli) bilan asoslash",
    "MS-ESS2-4": "Suvning tabiatda aylanishini Quyosh energiyasi va tortishish kuchi bilan modellashtirish",
    "MS-ESS2-5": "Havo massalari harakati ob-havo o‘zgarishiga olib kelishini dalillar bilan ko‘rsatish",
    "MS-ESS2-6": "Yerning notekis isishi atmosfera va okean aylanishi hamda iqlimni belgilashini modellashtirish",
    "MS-ESS3-1": "Tabiiy resurslarning notekis taqsimlanishini geologik jarayonlar bilan tushuntirish",
    "MS-ESS3-2": "Tabiiy ofatlar ma’lumotlarini tahlil qilib, ularni bashorat qilish va oqibatlarini kamaytirish",
    "MS-ESS3-3": "Inson faoliyatining atrof-muhitga ta’sirini kamaytirish usulini loyihalash",
    "MS-ESS3-4": "Aholi soni va iste’molning o‘sishi tabiiy tizimlarga ta’sirini asoslash",
    "MS-ESS3-5": "Global temperatura ko‘tarilishiga sabab bo‘luvchi omillarni dalillar bilan tushuntirish",
    "MS-ETS1-1": "Muhandislik masalasining mezon va cheklovlarini aniqlash",
    "MS-ETS1-2": "Bir nechta yechimni mezonlar asosida baholash",
}

TESTS = json.load(open(os.path.join(HERE, "testlar.json"), encoding="utf-8"))
KIND = {"Amaliy mashg'ulot": "amaliy", "Loyiha ishi": "loyiha", "": "nazariy"}


def _load():
    out = {}
    for b in BOBLAR:
        mod = importlib.import_module(f"mazmun.b{b[0]:02d}")
        out.update(mod.T)
    return out


def mavzular():
    """Har bir mavzu: rasmiy nomi va turi (testlar.json) + mazmun (mazmun/bNN.py). Mazmuni yozilmagan mavzu None bo'ladi."""
    C = _load()
    res = []
    for b in BOBLAR:
        for n in range(b[2], b[3] + 1):
            t = TESTS[str(n)]
            c = C.get(n)
            m = dict(n=n, bob=b[0], title=t["title"], kind=KIND[t["kind"]], quiz=[list(q) for q in t["quiz"]], c=c)
            if c:
                assert all(k in STD for k in c.get("s", [])), (n, c.get("s"))
                m["title"] = c.get("title", m["title"])
                m["kind"] = c.get("kind", m["kind"])
                for qi, a in c.get("fix", {}).items():  # javob kalitidagi xatolar tuzatiladi
                    m["quiz"][qi][2] = a
            res.append(m)
    return res


assert BOBLAR[0][2] == 1 and BOBLAR[-1][3] == 86 and all(a[3] + 1 == b[2] for a, b in zip(BOBLAR, BOBLAR[1:]))
assert sorted(int(k) for k in TESTS) == list(range(1, 87))
