"""6-sinf «Tabiiy fan» elektron darsligi sahifalarini generatsiya qilish:  python gen/build.py .
Tuzilma, shablonlar va dizayn: «Umumiy fizika» elektron darsligi (github.com/Dadaxon82/Umumiy-fizika) asosida."""
import os, sys, re
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from mavzular import BOBLAR, STD, MAVZU, LABS
from alifbo import html_to_new

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
NM, NB = len(MAVZU), len(LABS)
HOURS = 68  # 2 soat × 34 hafta


def fix_math(html):
    f = lambda m: m.group(0).replace("<", "\\lt ")
    return re.sub(r"\\\(.*?\\\)", f, html, flags=re.S)


SCRIPT_RE = re.compile(r"(<script\b.*?</script>|<style\b.*?</style>)", re.S)


def esc_bare_lt(html):
    parts = SCRIPT_RE.split(html)
    return "".join(p if i % 2 else re.sub(r"<(?=[\s\d=])", "&lt;", p) for i, p in enumerate(parts))


def write(name, html):
    html = html_to_new(esc_bare_lt(fix_math(html)))
    path = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)


def strip_tags(s):
    return re.sub(r"<[^>]+>|\\\(|\\\)|\\[a-zA-Z]+|[{}$]", "", s)


def pager(prev, nxt):
    p = card_link(prev[0], "← Oldingi", prev[1], "") if prev else "<span></span>"
    n = card_link(nxt[0], "Keyingi →", nxt[1], "").replace('class="card"', 'class="card next"') if nxt else "<span></span>"
    return f'<nav class="pager" aria-label="Sahifalar">{p}{n}</nav>'


def bob_of(n):
    return next(b for b in BOBLAR if b[2] <= n <= b[3])


def std_chips(codes):
    return "".join(f'<span class="chip g" title="{STD[c]}">{c}</span>' for c in codes)


TODO = '<div class="callout warn"><b>Tayyorlanmoqda</b>Bu bo‘lim mazmuni keyingi bosqichda yoziladi.</div>'


def todo(plan):
    """Bo'sh bo'lim: nima yozilishi rejalashtirilgani ko'rsatiladi."""
    return f'<p class="muted">Rejada: {plan}</p>{TODO}'


# ---------------- Mavzu sahifalari ----------------
def topic_page(m):
    n = m["n"]
    r, bname = bob_of(n)[:2]
    labs = [b for b in LABS if b["topic"] == n]
    toc = [("maqsad", "Maqsad"), ("tushunchalar", "Tayanch tushunchalar"), ("mazmun", "Asosiy mazmun"), ("hayot", "Hayotda va tabiatda"),
           ("tajriba", "Tajriba va interaktiv model"), ("misol", "Ishlangan misol"), ("xatolar", "Xato tasavvurlar"),
           ("test", "O‘zingizni tekshiring"), ("topshiriq", "Savol va topshiriqlar"), ("oqituvchi", "O‘qituvchi uchun")]
    S = []
    S.append(sec("maqsad", 1, "Bu mavzuda siz", ul([o[0].upper() + o[1:] + "." for o in m["out"]]) +
                 f'<p class="muted">Xalqaro talablar: {"; ".join(f"<b>{c}</b> — {STD[c]}" for c in m["std"])}.</p>'))
    terms = "".join(f'<span class="chip c">{t}</span>' for t in m["terms"])
    S.append(sec("tushunchalar", 2, "Tayanch tushunchalar", f'<div class="chips">{terms}</div><h3>Eslang</h3>{todo("oldingi mavzu va boshlang‘ich sinf bilimlari bilan bog‘lovchi 2–3 savol.")}'))
    S.append(sec("mazmun", 3, "Asosiy mazmun", todo("qisqa matn, rasm va chizmalar, asosiy qoida yoki formula (ramkada).")))
    S.append(sec("hayot", 4, "Hayotda va tabiatda", todo("O‘zbekiston tabiati, maishiy texnika va kasblardan misollar.")))
    tj = ""
    if labs:
        tj += "<h3>Laboratoriya ishi</h3>" + ul([f'<a href="lab{b["n"]}.html">{b["n"]}-laboratoriya ishi. {b["title"]}</a>' for b in labs])
    if m["phet"]:
        tj += '<h3>Virtual laboratoriya (PhET, Kolorado universiteti)</h3>' + ul([f'<a href="https://phet.colorado.edu/en/simulations/{s}" target="_blank" rel="noopener"><span lang="en">{t}</span></a>' for t, s in m["phet"]])
    tj += "<h3>Uyda bajariladigan tajriba</h3>" + todo("xavfsiz, uydagi buyumlar bilan bajariladigan 1 ta tajriba.")
    S.append(sec("tajriba", 5, "Tajriba va interaktiv model", tj))
    S.append(sec("misol", 6, "Ishlangan misol", todo("bosqichma-bosqich yechilgan 1–2 ta masala («Berilgan — Topish — Yechish»).")))
    S.append(sec("xatolar", 7, "Xato tasavvurlar", todo("o‘quvchilarda ko‘p uchraydigan 2–3 ta noto‘g‘ri tasavvur va to‘g‘ri tushuncha.")))
    S.append(sec("test", 8, "O‘zingizni tekshiring", todo("5 savolli test (javob va izoh bilan).")))
    S.append(sec("topshiriq", 9, "Savol va topshiriqlar", todo("Bloom darajalari bo‘yicha: bilish, tushunish, qo‘llash, tahlil va ijodiy (PISA uslubidagi) topshiriq.")))
    S.append(f'<section class="doc-sec teacher-note" id="oqituvchi"><h2>O‘qituvchi uchun: 45 daqiqalik dars (5E modeli)</h2>{LESSON_5E}</section>')
    prev = (f"mavzu{n-1}.html", f"{n-1}-mavzu") if n > 1 else ("annotatsiya.html", "Darslik haqida")
    nxt = (f"mavzu{n+1}.html", f"{n+1}-mavzu") if n < NM else ("laboratoriya.html", "Laboratoriya ishlari")
    chips = [("c", f"{n}-mavzu"), ("", "1 dars soati"), ("v", f"{r}. {bname}")]
    body = (head(f"{n}-mavzu: {strip_tags(m['title'])}", strip_tags(m["out"][0])[:160]) + header("index.html#mavzular") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("index.html#mavzular", "Mavzular"), ("", f"{n}-mavzu")], f"{r} bob · {n}-mavzu", m["title"], "", chips)
            + f'<div class="container" style="padding-top:1rem"><div class="chips">{std_chips(m["std"])}</div></div>' + doc(toc, S, pager(prev, nxt)) + "</main>" + footer())
    write(f"mavzu{n}.html", body)


LESSON_5E = table(["Vaqt", "Bosqich", "Faoliyat"], [
    ["0–5", "Qiziqtirish (Engage)", "Muammoli savol yoki qisqa namoyish; oldingi bilimni aniqlash"],
    ["5–15", "Tadqiq qilish (Explore)", "Juftlikda tajriba yoki virtual model bilan ishlash, kuzatishlarni yozish"],
    ["15–27", "Tushuntirish (Explain)", "Asosiy mazmun: o‘quvchilar kuzatishidan qoidaga o‘tish, tayanch tushunchalar"],
    ["27–38", "Chuqurlashtirish (Elaborate)", "Ishlangan misol, hayotiy vaziyatga qo‘llash, xato tasavvurlarni muhokama qilish"],
    ["38–45", "Baholash (Evaluate)", "«O‘zingizni tekshiring» testi, chiqish kartochkasi, uy vazifasi"],
])


# ---------------- Laboratoriya sahifalari ----------------
SAFETY = {
    "olchash": ["Shisha idishlar (menzurka, stakan) bilan ehtiyot bo‘ling; singan shishani qo‘l bilan yig‘mang."],
    "issiq": ["Issiq suv va isitgichni faqat o‘qituvchi ruxsati bilan ishlating; idishni qisqich yoki qo‘lqop bilan ushlang.", "Isitgichni suvsiz yoqmang, shnurining butunligini tekshiring."],
    "kuch": ["Yuklarni ehtiyotkorlik bilan osing; prujinani haddan tashqari cho‘zmang.", "Suv to‘kilsa, darhol arting — sirpanib ketmang."],
    "yoruglik": ["Lazer nurini hech qachon ko‘zga va boshqa o‘quvchiga yo‘naltirmang.", "Lampa qiziydi: uni sovigandan keyin siljiting."],
    "elektr": ["Faqat batareyadan (4,5 V gacha) foydalaning; rozetkaga hech narsa ulamang.", "Magnitlarni telefon va bank kartasidan uzoqda saqlang; temir qipiqlarini ko‘zga tegizmang."],
}


def lab_page(b):
    n, t = b["n"], b["topic"]
    toc = [("maqsad", "Ishning maqsadi"), ("jihoz", "Kerakli jihozlar"), ("nazariy", "Qisqacha nazariya"), ("bashorat", "Bashorat"), ("tartib", "Bajarish tartibi"),
           ("jadval", "Natijalar jadvali"), ("xulosa", "Xulosa"), ("savollar", "Nazorat savollari"), ("xavfsizlik", "Xavfsizlik"), ("baho", "Baholash")]
    empty = [[""] * len(b["cols"]) for _ in range(3)]
    S = [sec("maqsad", 1, "Ishning maqsadi", f'<p>{b["goal"]}</p><p class="muted">Nazariy asos: <a href="mavzu{t}.html">{t}-mavzu. {MAVZU[t-1]["title"]}</a>.</p>'),
         sec("jihoz", 2, "Kerakli jihozlar", ul(b["equip"])),
         sec("nazariy", 3, "Qisqacha nazariya", todo("tajriba uchun zarur 3–5 jumlali nazariya va formula.")),
         sec("bashorat", 4, "Bashorat (gipoteza)", '<p>Tajribadan oldin javob bering: <i>natija qanday bo‘ladi va nima uchun?</i> Javobingizni daftarga yozing — tajribadan keyin uni tekshirasiz.</p>'),
         sec("tartib", 5, "Bajarish tartibi", todo("raqamlangan qadamlar va qurilma rasmi.")),
         sec("jadval", 6, "Natijalar jadvali", '<p class="muted">Jadvalni daftarga chizing va o‘lchagan qiymatlaringizni yozing.</p>' + table(b["cols"], empty)),
         sec("xulosa", 7, "Xulosa", '<p>Bashoratingiz tasdiqlandimi? Natijaga nimalar ta’sir qilgan bo‘lishi mumkin (o‘lchash xatoligi, sharoit)? Tajribani qanday yaxshilash mumkin?</p>'),
         sec("savollar", 8, "Nazorat savollari", todo("3–5 ta savol.")),
         sec("xavfsizlik", 9, "Xavfsizlik qoidalari", ul(SAFETY[b["area"]] + ["Ishni o‘qituvchi ruxsati bilan boshlang; tugagach, jihozlarni joyiga qaytaring."])),
         sec("baho", 10, "Baholash mezonlari", LAB_RUBRIC)]
    prev = (f"lab{n-1}.html", f"{n-1}-laboratoriya") if n > 1 else ("laboratoriya.html", "Laboratoriyaga kirish")
    nxt = (f"lab{n+1}.html", f"{n+1}-laboratoriya") if n < NB else ("oqituvchi.html", "O‘qituvchi uchun")
    chips = [("c", f"L{n}"), ("", "1 dars soati"), ("a", f"{t}-mavzu")]
    body = (head(f"{n}-laboratoriya ishi: {strip_tags(b['title'])}", strip_tags(b["goal"])[:160]) + header("index.html#laboratoriya") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("index.html#laboratoriya", "Laboratoriya"), ("", f"L{n}")], f"{n}-laboratoriya ishi", b["title"], "", chips)
            + doc(toc, S, pager(prev, nxt)) + "</main>" + footer())
    write(f"lab{n}.html", body)


LAB_RUBRIC = table(["Mezon", "Ball"], [
    ["Bashorat yozilgan va asoslangan", "1"], ["Tajriba xavfsiz va tartib bo‘yicha bajarilgan", "1"],
    ["Jadval to‘liq, birliklar ko‘rsatilgan", "1"], ["Xulosa natijaga tayanadi, xatolik manbalari aytilgan", "1"], ["Nazorat savollariga javob", "1"]])


def lab_intro_page():
    toc = [("nega", "Nega tajriba?"), ("xavfsizlik", "Xavfsizlik qoidalari"), ("olchash", "To‘g‘ri o‘lchash"), ("hisobot", "Hisobot tuzilishi"), ("royxat", "Laboratoriya ishlari")]
    S = [sec("nega", 1, "Nega tajriba o‘tkazamiz?", '<p>Fan kuzatish va tajribaga tayanadi. Laboratoriya ishida siz olim kabi ishlaysiz: savol qo‘yasiz, natijani bashorat qilasiz, o‘lchaysiz, ma’lumotlarni jadval va grafikka joylaysiz va xulosa chiqarasiz.</p>'),
         sec("xavfsizlik", 2, "Umumiy xavfsizlik qoidalari", ul(["Ishni faqat o‘qituvchi ruxsati bilan boshlang.", "Ish joyida ovqatlanmang va ichmang.", "Issiq jismlar, shisha va elektr jihozlari bilan ehtiyot bo‘ling.", "Biror narsa singan yoki to‘kilgan bo‘lsa, darhol o‘qituvchiga ayting.", "Ish tugagach, jihozlarni joyiga qaytaring va qo‘lingizni yuving."], True)),
         sec("olchash", 3, "Qanday to‘g‘ri o‘lchanadi?", ul(["Avval asbobning o‘lchash chegarasi va bo‘lim qiymatini aniqlang.", "Ko‘zingizni shkalaga tik qarating (parallaks xatosidan saqlaning).", "O‘lchashni kamida 3 marta takrorlang va o‘rtacha qiymatni oling.", "Har bir sondan keyin birligini yozing."])),
         sec("hisobot", 4, "Laboratoriya hisoboti tuzilishi", ul(["Ish nomi va maqsadi", "Bashorat (gipoteza)", "Jihozlar", "Natijalar jadvali (birliklar bilan) va zarur bo‘lsa grafik", "Xulosa: bashorat tasdiqlandimi, xatolik manbalari"], True)),
         sec("royxat", 5, f"{NB} ta laboratoriya ishi", ul([f'<a href="lab{b["n"]}.html">{b["n"]}. {b["title"]}</a> <span class="muted">— {b["topic"]}-mavzu</span>' for b in LABS], True))]
    body = (head("Laboratoriya ishlariga kirish", "Xavfsizlik qoidalari, to‘g‘ri o‘lchash va laboratoriya hisoboti tuzilishi") + header("index.html#laboratoriya") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("index.html#laboratoriya", "Laboratoriya"), ("", "Kirish")], f"Laboratoriya · {NB} ta ish", "Laboratoriya ishlariga kirish", "Xavfsizlik, to‘g‘ri o‘lchash va hisobot yozish qoidalari.")
            + doc(toc, S, pager(("index.html", "Bosh sahifa"), ("lab1.html", "1-laboratoriya"))) + "</main>" + footer())
    write("laboratoriya.html", body)


# ---------------- Darslik haqida ----------------
def std_matrix():
    rows = []
    for r, name, a, z, cam in BOBLAR:
        codes = sorted({c for m in MAVZU if a <= m["n"] <= z for c in m["std"]})
        rows.append([f"{r}. {name}", f"{a}–{z}", f'<span lang="en">{cam}</span>', ", ".join(codes)])
    return table(["Bob", "Mavzular", "Cambridge Lower Secondary Science", "NGSS (MS)"], rows)


def annot_page():
    toc = [("haqida", "Darslik haqida"), ("tuzilma", "Tuzilma"), ("standartlar", "Xalqaro standartlar"), ("kodlar", "Standartlar izohi"), ("adabiyot", "Manbalar")]
    S = [sec("haqida", 1, "Darslik haqida", f'<p>Ushbu interaktiv elektron darslik umumta’lim maktablarining 6-sinf o‘quvchilari uchun «Tabiiy fan» fanining fizika va astronomiyaga oid bo‘limlarini qamrab oladi. Darslik {NM} ta mavzu va {NB} ta laboratoriya ishidan iborat; yillik hajmi {HOURS} soat (haftasiga 2 soat).</p><p>Har bir mavzu tadqiqotga asoslangan ta’lim (inquiry-based learning) va 5E modeli asosida tuzilgan: o‘quvchi avval kuzatadi va tajriba qiladi, so‘ng qoidani o‘zi «kashf etadi».</p>'),
         sec("tuzilma", 2, "Mavzu va laboratoriya sahifasi tuzilmasi", '<h3>Mavzu sahifasi</h3>' + ul(["Bu mavzuda siz (o‘quv natijalari)", "Tayanch tushunchalar va «Eslang»", "Asosiy mazmun", "Hayotda va tabiatda", "Tajriba va interaktiv model (laboratoriya, PhET, uy tajribasi)", "Ishlangan misol", "Xato tasavvurlar", "O‘zingizni tekshiring (test)", "Savol va topshiriqlar (Bloom darajalari, PISA uslubi)", "O‘qituvchi uchun: 45 daqiqalik dars rejasi"], True)
             + '<h3>Laboratoriya sahifasi</h3>' + ul(["Maqsad", "Jihozlar", "Qisqacha nazariya", "Bashorat (gipoteza)", "Bajarish tartibi", "Natijalar jadvali", "Xulosa", "Nazorat savollari", "Xavfsizlik", "Baholash mezonlari"], True)),
         sec("standartlar", 3, "Xalqaro standartlarga muvofiqlik", '<p>Mavzular quyidagi xalqaro hujjatlar bilan solishtirilgan: <span lang="en">Next Generation Science Standards (NGSS, Middle School)</span>, <span lang="en">Cambridge Lower Secondary Science (Stage 7)</span> va <span lang="en">PISA</span> tabiiy-ilmiy savodxonlik doirasi.</p>' + std_matrix()),
         sec("kodlar", 4, "Standartlar izohi", table(["Kod", "Talab mazmuni"], [[f"<b>{k}</b>", v] for k, v in STD.items()]) + '<p class="muted" style="font-size:.85rem">SEP — NGSS ilmiy va muhandislik amaliyotlari (Science and Engineering Practices).</p>'),
         sec("adabiyot", 5, "Manbalar", ul(list(INTL.values())))]
    body = (head("Darslik haqida", f"6-sinf Tabiiy fan elektron darsligi: {NM} mavzu, {NB} laboratoriya ishi, xalqaro standartlarga muvofiqlik") + header("annotatsiya.html") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("", "Darslik haqida")], "Annotatsiya", "Darslik haqida va xalqaro standartlar")
            + doc(toc, S, pager(("index.html", "Bosh sahifa"), ("mavzu1.html", "1-mavzu"))) + "</main>" + footer())
    write("annotatsiya.html", body)


def teacher_page():
    rows, w = [], 0
    labs_by_topic = {b["topic"]: b for b in LABS}
    for r, name, a, z, _ in BOBLAR:
        for m in MAVZU[a-1:z]:
            rows.append([f'<a href="mavzu{m["n"]}.html">{m["n"]}. {m["title"]}</a>', "1"])
            if m["n"] in labs_by_topic:
                b = labs_by_topic[m["n"]]
                rows.append([f'<a href="lab{b["n"]}.html">L{b["n"]}. {b["title"]}</a>', "1"])
        rows.append([f"<b>{r} bob yakuni: takrorlash va nazorat</b>", "1"])
    used = len(rows)
    rows.append([f"<b>Zaxira soatlar: loyiha ishlari, ekskursiya, yillik takrorlash</b>", str(HOURS - used)])
    assert used <= HOURS
    toc = [("taqsimot", "Soatlar taqsimoti"), ("dars", "Dars rejasi shabloni"), ("baholash", "Baholash")]
    S = [sec("taqsimot", 1, f"Taqvim-mavzu reja ({HOURS} soat)", table(["Mavzu / ish", "Soat"], rows)),
         sec("dars", 2, "45 daqiqalik dars shabloni (5E modeli)", LESSON_5E),
         sec("baholash", 3, "Baholash", todo("formativ va summativ baholash, laboratoriya rubrikasi, bob nazorati namunalari."))]
    body = (head("O‘qituvchi uchun", "Taqvim-mavzu reja, 5E dars shabloni va baholash") + header("oqituvchi.html") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("", "O‘qituvchi uchun")], "Metodik qo‘llanma", "O‘qituvchi uchun")
            + doc(toc, S) + "</main>" + footer())
    write("oqituvchi.html", body)


# ---------------- Bosh sahifa ----------------
_IC = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
FEAT_IC = {
    "lec": _IC + '<path d="M24 7 41 14.5 24 22 7 14.5Z"/><path d="M7 14.5V19L24 26.5 41 19v-4.5"/><path d="M7 23.5V28L24 35.5 41 28v-4.5"/><path d="M7 32.5V37L24 44.5 41 37v-4.5"/></svg>',
    "lab": _IC + '<path d="M18 6h12M20.5 6v13L9.6 37.4A3.8 3.8 0 0 0 12.9 43h22.2a3.8 3.8 0 0 0 3.3-5.6L27.5 19V6"/><path d="M13.6 31h20.8"/></svg>',
    "std": _IC + '<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c5 5 7.5 11 7.5 18S29 37 24 42M24 6c-5 5-7.5 11-7.5 18S19 37 24 42"/></svg>',
    "tch": _IC + '<rect x="9" y="6" width="30" height="37" rx="4.5"/><path d="M15.5 16.5l2.6 2.6 4.6-5M27 16.5h6"/><path d="M15.5 26.5l2.6 2.6 4.6-5M27 26.5h6"/><path d="M16 36h17"/></svg>',
}


def index_page():
    mods = ""
    for r, name, a, z, _ in BOBLAR:
        cards = "".join(card_link(f"mavzu{m['n']}.html", f"{m['n']}-mavzu", m["title"], m["out"][0][0].upper() + m["out"][0][1:] + ".") for m in MAVZU[a-1:z])
        mods += f'<h3 class="mod-h" style="margin:1.6rem 0 .8rem">{r}. {name} <span class="muted" style="font-weight:500;font-size:.9rem">· {a}–{z}-mavzular</span></h3><div class="grid grid-3">{cards}</div>'
    lab_cards = card_link("laboratoriya.html", "Kirish", "Xavfsizlik, o‘lchash va hisobot", "Laboratoriya ishlaridan oldin o‘qiladi.")
    lab_cards += "".join(card_link(f"lab{b['n']}.html", f"L{b['n']}", b["title"], f"{b['topic']}-mavzu · {bob_of(b['topic'])[1]}") for b in LABS)
    steps = [("1", "Qiziqtirish", "Muammoli savol yoki kutilmagan hodisa bilan boshlanadi."), ("2", "Tadqiq qilish", "O‘quvchi tajriba yoki virtual model bilan o‘zi kuzatadi."),
             ("3", "Tushuntirish", "Kuzatishlardan qoida va tushunchalarga o‘tiladi."), ("4", "Chuqurlashtirish", "Bilim hayotiy vaziyat va masalalarga qo‘llanadi."),
             ("5", "Baholash", "Test, savollar va chiqish kartochkasi bilan o‘zini tekshiradi.")]
    st = "".join(f'<article class="card"><span class="badge">QADAM {a}</span><h3>{b}</h3><p class="muted">{c}</p></article>' for a, b, c in steps)
    feats = [("lec", "#mavzular", "01", f"{NM} ta mavzu", f"{len(BOBLAR)} bob: modda, kuch, energiya, tovush va yorug‘lik, elektr, koinot."),
             ("lab", "#laboratoriya", "02", f"{NB} ta laboratoriya ishi", "Bashorat, o‘lchash, jadval va xulosa — olim kabi ishlash."),
             ("std", "#standartlar", "03", "Xalqaro talablar", "NGSS, Cambridge Lower Secondary va PISA bilan muvofiqlashtirilgan."),
             ("tch", "oqituvchi.html", "04", "O‘qituvchi uchun", f"{HOURS} soatlik taqvim-mavzu reja va 5E dars shabloni.")]
    fc = "".join(f'<a class="card feat" href="{h}"><span class="feat-ic">{FEAT_IC[i]}</span><div class="feat-head"><div class="feat-n">{n}</div><h3>{t}</h3></div><p>{d}</p></a>' for i, h, n, t, d in feats)
    html = head("Bosh sahifa", f"6-sinf Tabiiy fan — xalqaro talablar asosidagi interaktiv elektron darslik: {NM} mavzu, {NB} laboratoriya ishi.", body_cls="home") + header() + f"""<main id="main">
<section class="hero-lab"><div class="hero-photo" aria-hidden="true"><img src="img/hero-lab.webp" alt="" width="882" height="392" fetchpriority="high"></div><div class="container"><div class="eyebrow">Umumta’lim maktabi · 6-sinf · Tabiiy fan · {HOURS} soat</div><h1>Tabiatni kuzat, o‘lcha va kashf et.</h1></div></section>
<section class="intro"><div class="container"><p class="lead">Modda tuzilishidan Quyosh sistemasigacha — 6-sinf o‘quvchilari uchun xalqaro talablar asosida tuzilgan interaktiv elektron darslik. Har bir mavzuda tajriba, virtual model, hayotiy misollar va o‘zini tekshirish testi bor.</p>
<div class="grid grid-4 feat-cards">{fc}</div></div></section>
<section id="model" class="section"><div class="container"><div class="section-head"><div class="eyebrow">O‘quv modeli · 5E</div><h2>Har bir dars besh qadamda</h2><p class="muted">Tadqiqotga asoslangan ta’lim: o‘quvchi avval kuzatadi va tajriba qiladi, so‘ng qoidani o‘zi kashf etadi.</p></div><div class="grid grid-3">{st}</div></div></section>
<section id="mavzular" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Mavzular</div><h2>{NM} ta mavzu — {len(BOBLAR)} bob</h2><p class="muted">Mavzu sahifalari yagona shablon asosida tuzilgan; mazmun bosqichma-bosqich to‘ldiriladi.</p></div>{mods}</div></section>
<section id="laboratoriya" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Laboratoriya</div><h2>{NB} ta laboratoriya ishi</h2><p class="muted">Har birida maqsad, jihozlar, bashorat, bajarish tartibi, natijalar jadvali, xulosa va xavfsizlik qoidalari.</p></div><div class="grid grid-3">{lab_cards}</div></div></section>
<section id="standartlar" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Xalqaro talablar</div><h2>NGSS, Cambridge va PISA bilan muvofiqlik</h2><p class="muted">Har bir mavzu sahifasida tegishli standart kodlari ko‘rsatilgan. To‘liq izoh: <a href="annotatsiya.html#standartlar">Darslik haqida</a>.</p></div>{std_matrix()}</div></section>
</main>""" + footer()
    write("index.html", html)


if __name__ == "__main__":
    index_page()
    annot_page()
    teacher_page()
    lab_intro_page()
    for m in MAVZU:
        topic_page(m)
    for b in LABS:
        lab_page(b)
    print(f"Tayyor: {NM} mavzu, {NB} laboratoriya, 5 ta umumiy sahifa")
