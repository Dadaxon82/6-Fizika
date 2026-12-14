"""6-sinf «Tabiiy fanlar» elektron darsligi sahifalarini generatsiya qilish:  python gen/build.py .
Tuzilma: rasmiy dastur (12 bob, 86 mavzu). Shablonlar va dizayn: «Umumiy fizika» elektron darsligi (github.com/Dadaxon82/Umumiy-fizika) asosida."""
import os, sys, re, glob, random
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from mavzular import BOBLAR, CHORAK, HOURS, STD, mavzular
from alifbo import html_to_new

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
M = mavzular()
NM = len(M)
PRACT = [m for m in M if m["kind"] != "nazariy"]
KIND_NAME = {"nazariy": "Nazariy dars", "amaliy": "Amaliy mashg‘ulot", "loyiha": "Loyiha ishi"}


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


def cap(s):
    return s[0].upper() + s[1:]


def pager(prev, nxt):
    p = card_link(prev[0], "← Oldingi", prev[1], "") if prev else "<span></span>"
    n = card_link(nxt[0], "Keyingi →", nxt[1], "").replace('class="card"', 'class="card next"') if nxt else "<span></span>"
    return f'<nav class="pager" aria-label="Sahifalar">{p}{n}</nav>'


def bob(n):
    return next(b for b in BOBLAR if b[2] <= n <= b[3])


def chorak(n):
    return next(c[0] for c in CHORAK if c[1] <= n <= c[2])


def std_chips(codes):
    return "".join(f'<span class="chip g" title="{STD[c]}">{c}</span>' for c in codes)


TODO = '<div class="callout warn"><b>Tayyorlanmoqda</b>Bu bo‘lim mazmuni keyingi bosqichda yoziladi.</div>'


def tex(s):
    return re.sub(r"\$(.+?)\$", r"\\(\1\\)", s)


def quiz_items(m):
    """Rasmiy test to'plamidagi 4 ta savol; variantlar aralashtiriladi (to'g'ri javob har doim A bo'lib qolmasligi uchun)."""
    rnd = random.Random(500 + m["n"]); out = []
    for q, opts, a in m["quiz"]:
        idx = list(range(len(opts))); rnd.shuffle(idx)
        out.append((tex(q), [tex(opts[i]) for i in idx], idx.index(a), ""))
    return out


LESSON_5E = table(["Vaqt", "Bosqich", "Faoliyat"], [
    ["0–5", "Qiziqtirish (Engage)", "Muammoli savol yoki qisqa namoyish; oldingi bilimni aniqlash"],
    ["5–15", "Tadqiq qilish (Explore)", "Juftlikda tajriba yoki virtual model bilan ishlash, kuzatishlarni yozish"],
    ["15–27", "Tushuntirish (Explain)", "Asosiy mazmun: o‘quvchilar kuzatishidan qoidaga o‘tish, tayanch tushunchalar"],
    ["27–38", "Chuqurlashtirish (Elaborate)", "Hayotiy vaziyatga qo‘llash, xato tasavvurlarni muhokama qilish"],
    ["38–45", "Baholash (Evaluate)", "«O‘zingizni tekshiring» testi, chiqish kartochkasi, uy vazifasi"],
])
LESSON_PRACT = table(["Vaqt", "Bosqich", "Faoliyat"], [
    ["0–7", "Kirish", "Maqsad, xavfsizlik qoidalari, bashoratni daftarga yozish"],
    ["7–30", "Bajarish", "Guruhlarda tartib bo‘yicha ishlash, o‘lchash va kuzatish natijalarini jadvalga yozish"],
    ["30–40", "Tahlil", "Natijalarni guruhlararo solishtirish, bashorat bilan taqqoslash, xulosa"],
    ["40–45", "Baholash", "Test va nazorat savollari; ish joyini tartibga keltirish"],
])
SAFETY = ["Ishni o‘qituvchi ruxsati bilan boshlang va ko‘rsatmaga amal qiling.", "Shisha, issiq suv va o‘tkir asboblar bilan ehtiyot bo‘ling.", "Moddalarni tatib ko‘rmang; ish tugagach qo‘lingizni yuving va jihozlarni joyiga qaytaring."]


# ---------------- Mavzu sahifasi ----------------
def topic_page(m):
    n, c, k = m["n"], m["c"], m["kind"]
    b = bob(n)
    pr = k != "nazariy"
    S, toc = [], []

    def add(sid, title, body, cls=""):
        toc.append((sid, title)); S.append(sec(sid, len(S) + 1, title, body, cls))

    if not c:
        add("maqsad", "Bu mavzuda siz", TODO)
        add("mazmun", "Asosiy mazmun", TODO)
    elif pr:
        add("maqsad", "Ishning maqsadi" if k == "amaliy" else "Loyiha maqsadi", ul([cap(g) + "." for g in c["g"]]) + std_text(c))
        add("jihoz", "Kerakli jihozlar va materiallar", ul(c["tj"]["jih"]))
        add("nazariy", "Qisqacha nazariya", theory(c))
        add("bashorat", "Bashorat (gipoteza)", f'<p>{c["tj"].get("bash", "Ishni boshlashdan oldin javob bering: <i>natija qanday bo‘ladi va nima uchun?</i> Javobingizni daftarga yozing.")}</p>')
        add("tartib", "Bajarish tartibi", ul(c["tj"]["tar"], True))
        if c["tj"].get("jad"):
            add("jadval", "Natijalar jadvali", '<p class="muted">Jadvalni daftarga chizing va natijalaringizni yozing.</p>' + table(c["tj"]["jad"], [[""] * len(c["tj"]["jad"]) for _ in range(3)]))
        add("xulosa", "Xulosa", f'<p>{c["tj"].get("xul", "Bashoratingiz tasdiqlandimi? Natijaga nimalar ta’sir qilgan bo‘lishi mumkin? Ishni qanday yaxshilash mumkin?")}</p>')
        add("xavfsizlik", "Xavfsizlik qoidalari", ul(c["tj"].get("xv", []) + SAFETY))
    else:
        add("maqsad", "Bu mavzuda siz", ul([cap(g) + "." for g in c["g"]]) + std_text(c))
        terms = "".join(f'<span class="chip c">{t}</span>' for t in c["t"])
        add("tushunchalar", "Tayanch tushunchalar", f'<div class="chips">{terms}</div>')
        add("mazmun", "Asosiy mazmun", theory(c))
        add("hayot", "Hayotda va tabiatda", ul(c["hy"]))
        tj = f'<h3>Uyda bajariladigan tajriba</h3><p>{c["tj"]}</p>' if c.get("tj") else ""
        if c.get("ph"):
            tj += '<h3>Virtual laboratoriya (PhET, Kolorado universiteti)</h3>' + ul([f'<a href="https://phet.colorado.edu/en/simulations/{s}" target="_blank" rel="noopener"><span lang="en">{t}</span></a>' for t, s in c["ph"]])
        if tj:
            add("tajriba", "Tajriba va interaktiv model", tj)
        if c.get("ex"):
            add("misol", "Ishlangan misol", "".join(f'<div class="example"><div class="ex-h">{i+1}-misol</div><div class="ex-b"><p><b>Shart.</b> {s}</p><details><summary>Yechimni ko‘rsatish</summary><p>{y}</p></details></div></div>' for i, (s, y) in enumerate(c["ex"])))
        add("xatolar", "Xato tasavvurlar", table(["Noto‘g‘ri tasavvur", "To‘g‘ri tushuncha"], c["ms"]))
    add("test", "O‘zingizni tekshiring", quiz(quiz_items(m), f"t{n}"))
    if c:
        add("topshiriq", "Savol va topshiriqlar", ul(c["sv"], True))
    S.append(f'<section class="doc-sec teacher-note" id="oqituvchi"><h2>O‘qituvchi uchun: 45 daqiqalik dars rejasi</h2>{LESSON_PRACT if pr else LESSON_5E}</section>')
    toc.append(("oqituvchi", "O‘qituvchi uchun"))
    prev = (f"mavzu{n-1}.html", f"{n-1}-mavzu") if n > 1 else ("annotatsiya.html", "Darslik haqida")
    nxt = (f"mavzu{n+1}.html", f"{n+1}-mavzu") if n < NM else ("oqituvchi.html", "O‘qituvchi uchun")
    chips = [("c", f"{n}-mavzu"), ("a" if pr else "", KIND_NAME[k]), ("v", f"{b[0]}-bob. {b[1]}"), ("", f"{chorak(n)}-chorak")]
    desc = strip_tags(c["g"][0]) if c else m["title"]
    crumb = ("index.html#amaliy", "Amaliy mashg‘ulotlar") if pr else ("index.html#mavzular", "Mavzular")
    body = (head(f"{n}-mavzu: {strip_tags(m['title'])}", desc[:160]) + header(crumb[0]) + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), crumb, ("", f"{n}-mavzu")], f"{b[0]}-bob · {n}-mavzu", m["title"], "", chips)
            + (f'<div class="container" style="padding-top:1rem"><div class="chips">{std_chips(c["s"])}</div></div>' if c else "")
            + doc(toc, S, pager(prev, nxt)) + "</main>" + footer())
    write(f"mavzu{n}.html", body)


def std_text(c):
    return f'<p class="muted">Xalqaro talablar: {"; ".join(f"<b>{s}</b> — {STD[s]}" for s in c["s"])}.</p>'


def theory(c):
    h = "".join(f"<h3>{t}</h3>{x}" for t, x in c["th"])
    if c.get("f"):
        h += f'<div class="formula">{c["f"]}</div>'
    return h


# ---------------- Laboratoriya (amaliy mashg'ulotlar) ----------------
def lab_intro_page():
    toc = [("nega", "Nega tajriba?"), ("xavfsizlik", "Xavfsizlik qoidalari"), ("olchash", "To‘g‘ri o‘lchash"), ("hisobot", "Hisobot tuzilishi"), ("royxat", "Amaliy mashg‘ulotlar")]
    S = [sec("nega", 1, "Nega tajriba o‘tkazamiz?", '<p>Fan kuzatish va tajribaga tayanadi. Amaliy mashg‘ulotda siz olim kabi ishlaysiz: savol qo‘yasiz, natijani bashorat qilasiz, o‘lchaysiz, ma’lumotlarni jadval va grafikka joylaysiz va xulosa chiqarasiz. Loyiha ishida esa muammoga yechim — model, qurilma yoki mahsulot yaratasiz.</p>'),
         sec("xavfsizlik", 2, "Umumiy xavfsizlik qoidalari", ul(["Ishni faqat o‘qituvchi ruxsati bilan boshlang.", "Ish joyida ovqatlanmang va ichmang; moddalarni tatib ko‘rmang.", "Issiq jismlar, shisha va elektr jihozlari bilan ehtiyot bo‘ling.", "Biror narsa singan yoki to‘kilgan bo‘lsa, darhol o‘qituvchiga ayting.", "Ish tugagach, jihozlarni joyiga qaytaring va qo‘lingizni yuving."], True)),
         sec("olchash", 3, "Qanday to‘g‘ri o‘lchanadi?", ul(["Avval asbobning o‘lchash chegarasi va bo‘lim qiymatini aniqlang.", "Ko‘zingizni shkalaga tik qarating.", "O‘lchashni kamida 3 marta takrorlang va o‘rtacha qiymatni oling.", "Har bir sondan keyin birligini yozing."])),
         sec("hisobot", 4, "Hisobot tuzilishi", ul(["Ish nomi va maqsadi", "Bashorat (gipoteza)", "Jihozlar", "Natijalar jadvali (birliklar bilan) va zarur bo‘lsa grafik", "Xulosa: bashorat tasdiqlandimi, xatolik manbalari"], True)),
         sec("royxat", 5, f"{len(PRACT)} ta amaliy mashg‘ulot va loyiha ishi", ul([f'<a href="mavzu{m["n"]}.html">{m["n"]}-mavzu. {m["title"]}</a> <span class="muted">— {KIND_NAME[m["kind"]]}</span>' for m in PRACT]))]
    body = (head("Amaliy mashg‘ulotlarga kirish", "Xavfsizlik qoidalari, to‘g‘ri o‘lchash va hisobot tuzilishi") + header("index.html#amaliy") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("index.html#amaliy", "Amaliy mashg‘ulotlar"), ("", "Kirish")], f"Amaliy mashg‘ulotlar · {len(PRACT)} ta", "Amaliy mashg‘ulot va loyihalarga kirish", "Xavfsizlik, to‘g‘ri o‘lchash va hisobot yozish qoidalari.")
            + doc(toc, S, pager(("index.html", "Bosh sahifa"), (f"mavzu{PRACT[0]['n']}.html", f"{PRACT[0]['n']}-mavzu"))) + "</main>" + footer())
    write("laboratoriya.html", body)


# ---------------- Darslik haqida ----------------
def std_matrix():
    rows = []
    for r, name, a, z, cam in BOBLAR:
        codes = sorted({s for m in M if a <= m["n"] <= z and m["c"] for s in m["c"]["s"]})
        rows.append([f"{r}. {name}", f"{a}–{z}", f'<span lang="en">{cam}</span>', ", ".join(codes) or "—"])
    return table(["Bob", "Mavzular", "Cambridge Lower Secondary Science", "NGSS (MS)"], rows)


def annot_page():
    toc = [("haqida", "Darslik haqida"), ("tuzilma", "Tuzilma"), ("standartlar", "Xalqaro standartlar"), ("kodlar", "Standartlar izohi"), ("adabiyot", "Manbalar")]
    S = [sec("haqida", 1, "Darslik haqida", f'<p>Ushbu interaktiv elektron darslik umumta’lim maktablarining 6-sinf o‘quvchilari uchun «Tabiiy fanlar» fanining amaldagi o‘quv dasturi asosida tuzilgan: {len(BOBLAR)} bob, {NM} mavzu, shundan {len(PRACT)} tasi amaliy mashg‘ulot va loyiha ishi. Yillik hajmi {HOURS} soat (haftasiga 3 soat).</p><p>Har bir mavzu tadqiqotga asoslangan ta’lim va 5E modeli asosida tuzilgan: o‘quvchi avval kuzatadi va tajriba qiladi, so‘ng qoidani o‘zi «kashf etadi». Har bir mavzuda 4 savolli test bor.</p>'),
         sec("tuzilma", 2, "Mavzu sahifasi tuzilmasi", '<h3>Nazariy dars</h3>' + ul(["Bu mavzuda siz (o‘quv natijalari) va xalqaro standart kodlari", "Tayanch tushunchalar", "Asosiy mazmun", "Hayotda va tabiatda", "Tajriba va interaktiv model", "Xato tasavvurlar", "O‘zingizni tekshiring (test)", "Savol va topshiriqlar", "O‘qituvchi uchun: 45 daqiqalik dars rejasi"], True)
             + '<h3>Amaliy mashg‘ulot va loyiha ishi</h3>' + ul(["Maqsad", "Jihozlar", "Qisqacha nazariya", "Bashorat", "Bajarish tartibi", "Natijalar jadvali", "Xulosa", "Xavfsizlik", "Test va savollar"], True)),
         sec("standartlar", 3, "Xalqaro standartlarga muvofiqlik", '<p>Mavzular <span lang="en">Next Generation Science Standards (NGSS, Middle School)</span>, <span lang="en">Cambridge Lower Secondary Science</span> va <span lang="en">PISA</span> tabiiy-ilmiy savodxonlik doirasi bilan solishtirilgan.</p>' + std_matrix()),
         sec("kodlar", 4, "Standartlar izohi", table(["Kod", "Talab mazmuni"], [[f"<b>{k}</b>", v] for k, v in STD.items()]) + '<p class="muted" style="font-size:.85rem">SEP — NGSS ilmiy va muhandislik amaliyotlari. MS-PS — fizika va kimyo, MS-LS — biologiya, MS-ESS — Yer va koinot haqidagi fanlar, MS-ETS — muhandislik.</p>'),
         sec("adabiyot", 5, "Manbalar", ul(["6-sinf «Tabiiy fanlar» o‘quv dasturi va mavzular bo‘yicha testlar to‘plami (4 chorak)."] + list(INTL.values())))]
    body = (head("Darslik haqida", f"6-sinf Tabiiy fanlar elektron darsligi: {NM} mavzu, {len(PRACT)} amaliy mashg‘ulot, xalqaro standartlarga muvofiqlik") + header("annotatsiya.html") + '<main id="main">'
            + hero([("index.html", "Bosh sahifa"), ("", "Darslik haqida")], "Annotatsiya", "Darslik haqida va xalqaro standartlar")
            + doc(toc, S, pager(("index.html", "Bosh sahifa"), ("mavzu1.html", "1-mavzu"))) + "</main>" + footer())
    write("annotatsiya.html", body)


BAHO = (table(["Tarkib", "Ulushi", "Mazmuni"], [["FB", "10%", "Formativ baholash: darsdagi muntazam joriy baholar"], ["BSB", "50%", "Bob bo‘yicha summativ baholash: bob tugagach, chorakda ikki martagacha"], ["CHSB", "40%", "Choraklik summativ baholash: chorak yakunida bir marta"]])
        + "<h3>Kunlik (formativ) baholash mezoni</h3>" + table(["Ball", "Mezon"], [
            ["9–10", "Darsda faol, savollarga aniq va to‘g‘ri javob beradi; guruh va juft ishda faol. Uyga vazifani to‘liq bajargan."],
            ["6–8", "Faol qatnashadi, fikrini qisman to‘g‘ri bayon etadi yoki javoblarda ikkilanadi. Uyga vazifada xato va kamchiliklar bor."],
            ["0–5", "Noto‘g‘ri fikr bildiradi, darsdagi faolligi sezilmaydi. Uyga vazifani qisman bajargan yoki bajarmagan."]])
        + '<p class="muted" style="font-size:.85rem">Me’yorlar o‘zgarishi mumkin: joriy o‘quv yili uchun rasmiy hujjatlarni tekshiring.</p>')


def teacher_page():
    rows, ends = [], {cz: ch for ch, ca, cz in CHORAK}
    for r, name, a, z, _ in BOBLAR:
        for m in M[a-1:z]:
            rows.append([f'<a href="mavzu{m["n"]}.html">{m["n"]}. {m["title"]}</a>', KIND_NAME[m["kind"]], "1"])
            if m["n"] in ends and m["n"] != z:  # chorak bob o'rtasida tugaydi
                rows.append([f"<b>{ends[m['n']]}-chorak summativ baholash (CHSB)</b>", "Nazorat", "1"])
        rows.append([f"<b>{r}-bob bo‘yicha summativ baholash (BSB)</b>", "Nazorat", "1"])
        if z in ends:
            rows.append([f"<b>{ends[z]}-chorak summativ baholash (CHSB)</b>", "Nazorat", "1"])
    used = sum(int(r[2]) for r in rows)
    assert used <= HOURS, used
    if used < HOURS:
        rows.append(["<b>Zaxira soatlar: takrorlash, ekskursiya</b>", "", str(HOURS - used)])
    toc = [("taqsimot", "Taqvim-mavzu reja"), ("dars", "Dars rejasi shablonlari"), ("baholash", "Baholash")]
    S = [sec("taqsimot", 1, f"Taqvim-mavzu reja ({HOURS} soat)", table(["Mavzu", "Turi", "Soat"], rows)),
         sec("dars", 2, "45 daqiqalik dars shablonlari", "<h3>Nazariy dars (5E modeli)</h3>" + LESSON_5E + "<h3>Amaliy mashg‘ulot</h3>" + LESSON_PRACT),
         sec("baholash", 3, "Baholash tizimi", BAHO)]
    body = (head("O‘qituvchi uchun", "Taqvim-mavzu reja, dars shablonlari va baholash tizimi") + header("oqituvchi.html") + '<main id="main">'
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
        cards = "".join(card_link(f"mavzu{m['n']}.html", f"{m['n']}-mavzu" + ("" if m["kind"] == "nazariy" else " · " + KIND_NAME[m["kind"]]), m["title"], (cap(m["c"]["g"][0]) + ".") if m["c"] else "Tayyorlanmoqda.") for m in M[a-1:z])
        mods += f'<h3 class="mod-h" style="margin:1.6rem 0 .8rem">{r}-bob. {name} <span class="muted" style="font-weight:500;font-size:.9rem">· {a}–{z}-mavzular · {chorak(a)}-chorak</span></h3><div class="grid grid-3">{cards}</div>'
    lab_cards = card_link("laboratoriya.html", "Kirish", "Xavfsizlik, o‘lchash va hisobot", "Amaliy mashg‘ulotlardan oldin o‘qiladi.")
    lab_cards += "".join(card_link(f"mavzu{m['n']}.html", f"{m['n']}-mavzu · {KIND_NAME[m['kind']]}", m["title"], f"{bob(m['n'])[0]}-bob. {bob(m['n'])[1]}") for m in PRACT)
    steps = [("1", "Qiziqtirish", "Muammoli savol yoki kutilmagan hodisa bilan boshlanadi."), ("2", "Tadqiq qilish", "O‘quvchi tajriba yoki virtual model bilan o‘zi kuzatadi."),
             ("3", "Tushuntirish", "Kuzatishlardan qoida va tushunchalarga o‘tiladi."), ("4", "Chuqurlashtirish", "Bilim hayotiy vaziyat va masalalarga qo‘llanadi."),
             ("5", "Baholash", "Test, savollar va chiqish kartochkasi bilan o‘zini tekshiradi.")]
    st = "".join(f'<article class="card"><span class="badge">QADAM {a}</span><h3>{b}</h3><p class="muted">{c}</p></article>' for a, b, c in steps)
    feats = [("lec", "#mavzular", "01", f"{NM} ta mavzu", f"{len(BOBLAR)} bob: modda, tirik organizmlar, ekologiya, koinot, Yer, harakat, energiya, elektr."),
             ("lab", "#amaliy", "02", f"{len(PRACT)} ta amaliy ish", "Amaliy mashg‘ulotlar va loyihalar: bashorat, o‘lchash, jadval va xulosa."),
             ("std", "#standartlar", "03", "Xalqaro talablar", "NGSS, Cambridge Lower Secondary va PISA bilan muvofiqlashtirilgan."),
             ("tch", "oqituvchi.html", "04", "O‘qituvchi uchun", f"{HOURS} soatlik taqvim-mavzu reja, dars shablonlari va baholash tizimi.")]
    fc = "".join(f'<a class="card feat" href="{h}"><span class="feat-ic">{FEAT_IC[i]}</span><div class="feat-head"><div class="feat-n">{n}</div><h3>{t}</h3></div><p>{d}</p></a>' for i, h, n, t, d in feats)
    html = head("Bosh sahifa", f"6-sinf Tabiiy fanlar — xalqaro talablar asosidagi interaktiv elektron darslik: {NM} mavzu, {len(PRACT)} amaliy mashg‘ulot.", body_cls="home") + header() + f"""<main id="main">
<section class="hero-lab"><div class="hero-photo" aria-hidden="true"><img src="img/hero-lab.webp" alt="" width="882" height="392" fetchpriority="high"></div><div class="container"><div class="eyebrow">Umumta’lim maktabi · 6-sinf · Tabiiy fanlar · {HOURS} soat</div><h1>Tabiatni kuzat, o‘lcha va kashf et.</h1></div></section>
<section class="intro"><div class="container"><p class="lead">Modda tuzilishidan Quyosh sistemasigacha, tirik hujayradan elektr zanjirigacha — 6-sinf o‘quvchilari uchun amaldagi o‘quv dasturi va xalqaro talablar asosida tuzilgan interaktiv elektron darslik. Har bir mavzuda tajriba, hayotiy misollar va o‘zini tekshirish testi bor.</p>
<div class="grid grid-4 feat-cards">{fc}</div></div></section>
<section id="model" class="section"><div class="container"><div class="section-head"><div class="eyebrow">O‘quv modeli · 5E</div><h2>Har bir dars besh qadamda</h2><p class="muted">Tadqiqotga asoslangan ta’lim: o‘quvchi avval kuzatadi va tajriba qiladi, so‘ng qoidani o‘zi kashf etadi.</p></div><div class="grid grid-3">{st}</div></div></section>
<section id="mavzular" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Mavzular</div><h2>{NM} ta mavzu — {len(BOBLAR)} bob</h2><p class="muted">Mavzular rasmiy dastur tartibida, chorak bo‘yicha joylashtirilgan.</p></div>{mods}</div></section>
<section id="amaliy" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Laboratoriya</div><h2>{len(PRACT)} ta amaliy mashg‘ulot va loyiha</h2><p class="muted">Har birida maqsad, jihozlar, bashorat, bajarish tartibi, natijalar jadvali, xulosa va xavfsizlik qoidalari.</p></div><div class="grid grid-3">{lab_cards}</div></div></section>
<section id="standartlar" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Xalqaro talablar</div><h2>NGSS, Cambridge va PISA bilan muvofiqlik</h2><p class="muted">Har bir mavzu sahifasida tegishli standart kodlari ko‘rsatilgan. To‘liq izoh: <a href="annotatsiya.html#standartlar">Darslik haqida</a>.</p></div>{std_matrix()}</div></section>
</main>""" + footer()
    write("index.html", html)


if __name__ == "__main__":
    for f in glob.glob(os.path.join(OUT, "mavzu*.html")) + glob.glob(os.path.join(OUT, "lab*.html")):
        os.remove(f)  # eski raqamlash bo'yicha qolgan sahifalar
    index_page(); annot_page(); teacher_page(); lab_intro_page()
    for m in M:
        topic_page(m)
    done = sum(1 for m in M if m["c"])
    print(f"Tayyor: {NM} mavzu ({done} tasi to‘liq), {len(PRACT)} amaliy/loyiha, 4 ta umumiy sahifa")
