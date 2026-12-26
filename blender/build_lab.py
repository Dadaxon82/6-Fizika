"""6.7.1 laboratoriyasi: shtativ, dinamometr, yuklar, shayinli tarozi, sinf xonasi.
Ishga tushirish:  python blender/build_lab.py      (pip install bpy pillow; Python 3.13)
Natija: blender/laboratoriya.blend, public/lab.glb, --render bilan public/lab-render.jpg
O'lchov birligi: metr. Z — yuqoriga."""
import bpy, math, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
TEX = os.path.join(HERE, 'tekstura'); PUB = os.path.join(ROOT, 'public')
rng = np.random.default_rng(671)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene; col = scene.collection

# ---------- teksturalar ----------
def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default(sz)

PX = 30                      # piksel / mm
SC_W, SC_H = 16, 124         # shkala plastinkasi, mm
SC_TOP = 12                  # plastinka yuqorisidan 0 belgisigacha, mm
MM_PER_N = 20                # 5 N = 100 mm
def make_scale():
    im = Image.new('RGB', (SC_W*PX, SC_H*PX), (250, 250, 246)); d = ImageDraw.Draw(im)
    f, fu = font(5*PX), font(int(4.2*PX))
    for i in range(51):
        y = (SC_TOP + i*MM_PER_N/10)*PX
        L, w = ((6.4, 17) if i % 10 == 0 else (5, 13) if i % 5 == 0 else (3.6, 11))
        d.rectangle([0, y-w/2, L*PX, y+w/2], fill=(18, 20, 26))
        if i % 10 == 0:
            d.text((13.1*PX, y), str(i//10), font=f, fill=(18, 20, 26), anchor='mm')
    d.text((13.1*PX, 4.6*PX), 'N', font=fu, fill=(180, 30, 30), anchor='mm')
    im.save(os.path.join(TEX, 'shkala.png'))
def fbm(h, w, sx, sy, octv=5):
    out = np.zeros((h, w)); a = 1
    for o in range(octv):
        gh, gw = max(2, int(sy*2**o)), max(2, int(sx*2**o))
        g = (rng.random((gh, gw))*255).astype('uint8')
        out += a*np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC), float)/255; a *= .5
    return (out-out.min())/(out.max()-out.min())
def make_wood():
    h = w = 1024
    g = fbm(h, w, 2, 26, 5); fine = fbm(h, w, 5, 190, 3)
    ring = .5+.5*np.sin(g*34)
    t = (.55*ring+.3*fine+.15*g)[..., None]
    c = np.array([148, 98, 58])*(1-t)+np.array([206, 158, 108])*t
    for k in range(4): c[k*256:k*256+3] *= .72; c[k*256+3:(k+1)*256] *= 1+(rng.random()-.5)*.12
    Image.fromarray(np.clip(c, 0, 255).astype('uint8')).save(os.path.join(TEX, 'yogoch.jpg'), quality=88)
    r = 105+75*(1-ring*.5-fine*.5)
    rm = np.zeros((h, w, 3), 'uint8'); rm[..., 1] = np.clip(r, 0, 255)     # G = g'adir-budurlik
    Image.fromarray(rm).save(os.path.join(TEX, 'yogoch_rm.jpg'), quality=85)
def make_wall():
    n = fbm(512, 512, 60, 60, 3)[..., None]
    Image.fromarray(np.clip(np.array([214, 219, 216])*(.965+.05*n), 0, 255).astype('uint8')).save(os.path.join(TEX, 'devor.jpg'), quality=85)
def make_rock():
    n = fbm(512, 512, 8, 8, 6)[..., None]
    Image.fromarray(np.clip(np.array([70, 68, 66])*(1-n)+np.array([176, 170, 160])*n, 0, 255).astype('uint8')).save(os.path.join(TEX, 'tosh.jpg'), quality=85)
make_scale(); make_wood(); make_wall(); make_rock()

# ---------- materiallar (PBR) ----------
def mat(name, color, metal=0., rough=.5, alpha=1., tex=None, rmtex=None, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough; b.inputs['Alpha'].default_value = alpha
    if alpha < 1: m.surface_render_method = 'BLENDED'
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, tex)); nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if rmtex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, rmtex)); t.image.colorspace_settings.name = 'Non-Color'
        s = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs[0], s.inputs[0]); nt.links.new(s.outputs[1], b.inputs['Roughness'])
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1
    return m
STEEL = mat('Polat', (.62, .63, .65), 1, .24); IRON = mat('Choyan_boyoq', (.035, .05, .075), .1, .42)
BRASS = mat('Jez', (.78, .56, .23), 1, .27); SPRING = mat('Prujina_polat', (.5, .51, .54), 1, .3)
RED = mat('Qizil_plastik', (.75, .03, .03), 0, .35); BLACK = mat('Qora_plastik', (.02, .02, .025), 0, .4)
CLEAR = mat('Shaffof_quvur', (.86, .94, 1.), 0, .05, .07); SCALE = mat('Shkala', (1, 1, 1), 0, .55, tex='shkala.png')
WOOD = mat('Yogoch', (1, 1, 1), 0, .5, tex='yogoch.jpg', rmtex='yogoch_rm.jpg'); WALL = mat('Devor', (1, 1, 1), 0, .9, tex='devor.jpg')
WHITE = mat('Oq_boyoq', (.86, .87, .87), 0, .45); FLOOR = mat('Pol', (.30, .32, .33), 0, .7); ROCK = mat('Tosh_sirti', (1, 1, 1), 0, .92, tex='tosh.jpg')
VIEW = mat('Oyna_manzara', (.45, .65, .9), 0, 1, emit=(.45, .65, .9)); STRING = mat('Ip', (.82, .78, .68), 0, .9); INK = mat('Yozuv', (.05, .04, .03), 0, .6)

# ---------- geometriya yordamchilari ----------
def obj(name, verts, faces, m, parent=None, loc=(0, 0, 0), smooth=True, bevel=0, seg=3, uvs=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in verts], [], faces); me.validate(); me.update()
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.data.materials.append(m); o.location = loc
    if parent: o.parent = parent
    if uvs is not None:
        u = me.uv_layers.new(name='UVMap')
        for i, l in enumerate(me.loops): u.data[i].uv = uvs[l.vertex_index] if isinstance(uvs, list) else uvs(me.vertices[l.vertex_index].co, me.polygons, i)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40)
        bpy.ops.object.modifier_apply(modifier='b')
    if smooth: bpy.ops.object.shade_auto_smooth(angle=math.radians(38)); [bpy.ops.object.modifier_apply(modifier=x.name) for x in list(o.modifiers)]
    o.select_set(False); return o
def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); col.objects.link(o); o.location = loc; o.empty_display_size = .02
    if parent: o.parent = parent
    return o
def lathe(name, prof, m, n=48, axis='z', **k):
    """prof: [(r, z)...]; r=0 nuqtalari o'qda."""
    v, f, rows = [], [], []
    for r, z in prof:
        if r < 1e-9: rows.append([len(v)]); v.append((0, 0, z))
        else:
            rows.append(list(range(len(v), len(v)+n))); v += [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z) for i in range(n)]
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            j = (i+1) % n
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: f.append((a[0], b[j], b[i]))
            elif len(b) == 1: f.append((a[i], a[j], b[0]))
            else: f.append((a[i], a[j], b[j], b[i]))
    if axis == 'x': v = [(z, x, y) for x, y, z in v]
    if axis == 'y': v = [(y, z, x) for x, y, z in v]
    o = obj(name, v, f, m, **k); return o
def cyl(name, r, z0, z1, m, n=40, c=.0004, **k):
    s = 1 if z1 > z0 else -1; c = min(c, abs(z1-z0)/3, r/2)
    return lathe(name, [(0, z0), (r-c, z0), (r, z0+s*c), (r, z1-s*c), (r-c, z1), (0, z1)], m, n, **k)
def box(name, sx, sy, sz, m, loc=(0, 0, 0), bevel=.002, uvscale=None, **k):
    x, y, z = sx/2, sy/2, sz/2
    # har bir yoq alohida cho'qqilar bilan emas — UV proyeksiya
    v = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    f = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    o = obj(name, v, f, m, loc=loc, bevel=bevel, **k)
    if uvscale: project_uv(o, uvscale)
    return o
def project_uv(o, s):
    me = o.data; u = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        ax = max(range(3), key=lambda i: abs(p.normal[i]))
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            a, b = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax]; u.data[li].uv = (a/s+.5, b/s+.5)
def tube(name, pts, r, m, sides=10, closed=False, ref=None, **k):
    """Egri chiziq bo'ylab doiraviy kesimli sim."""
    P = np.array(pts, float); n = len(P)
    T = np.roll(P, -1, 0)-np.roll(P, 1, 0) if closed else np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    up = np.array(ref if ref is not None else (0, 1, 0), float); v, f = [], []
    prev = None
    for p, t in zip(P, T):
        a = (np.cross(t, up) if prev is None else prev-t*np.dot(prev, t)); a /= np.linalg.norm(a); prev = a; b = np.cross(t, a)
        v += [tuple(p+r*(math.cos(q)*a+math.sin(q)*b)) for q in np.arange(sides)*2*math.pi/sides]
    for i in range(n if closed else n-1):
        i2 = (i+1) % n
        for j in range(sides):
            j2 = (j+1) % sides; f.append((i*sides+j, i*sides+j2, i2*sides+j2, i2*sides+j))
    if not closed: f += [tuple(range(sides))[::-1], tuple((n-1)*sides+j for j in range(sides))]
    return obj(name, v, f, m, **k)
def arc(cx, cz, r, a0, a1, n=24, y=0):
    return [(cx+r*math.cos(a), y, cz+r*math.sin(a)) for a in np.linspace(math.radians(a0), math.radians(a1), n)]
def label(name, s, size, m, parent, loc, rot=(0, 0, 0)):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = s; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .00004; cu.resolution_u = 2
    o = bpy.data.objects.new(name, cu); col.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.clear(); me.materials.append(m); o.parent = parent; o.location = loc; o.rotation_euler = rot; return o

# ---------- xona ----------
room = empty('Xona')
box('Stol_ustki', 1.5, .7, .032, WOOD, (.12, .02, -.016), .004, 1.6, parent=room)
for i, (x, y) in enumerate([(-.58, -.28), (.82, -.28), (-.58, .32), (.82, .32)]): box(f'Stol_oyoq_{i}', .045, .045, .73, IRON, (x, y, -.397), .003, parent=room)
box('Pol_sirt', 5, 4, .02, FLOOR, (.1, 0, -.772), 0, parent=room)
Y = 1.15; wx0, wx1, wz0, wz1 = -.62, .86, .1, 1.0
for n, (x0, x1, z0, z1) in {'chap': (-2.4, wx0, -.76, 2), 'ong': (wx1, 2.6, -.76, 2), 'past': (wx0, wx1, -.76, wz0), 'yuqori': (wx0, wx1, wz1, 2)}.items():
    box('Devor_'+n, x1-x0, .12, z1-z0, WALL, ((x0+x1)/2, Y, (z0+z1)/2), 0, 1., parent=room)
w = .05
for n, (sx, sz, x, z) in {'p': (wx1-wx0, w, (wx0+wx1)/2, wz0+w/2), 'y': (wx1-wx0, w, (wx0+wx1)/2, wz1-w/2), 'c': (w, wz1-wz0-2*w, wx0+w/2, (wz0+wz1)/2), 'o': (w, wz1-wz0-2*w, wx1-w/2, (wz0+wz1)/2), 'm': (w*.8, wz1-wz0-2*w, (wx0+wx1)/2, (wz0+wz1)/2)}.items():
    box('Rom_'+n, sx, .07, sz, WHITE, (x, Y-.01, z), .004, parent=room)
box('Deraza_tokcha', wx1-wx0+.12, .2, .03, WHITE, ((wx0+wx1)/2, Y-.12, wz0-.012), .005, parent=room)
obj('Oyna_manzara', [(wx0, Y+.05, wz0), (wx1, Y+.05, wz0), (wx1, Y+.05, wz1), (wx0, Y+.05, wz1)], [(0, 1, 2, 3)], VIEW, parent=room, smooth=False, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])

# ---------- shtativ ----------
HX, HZ = .06, .56                       # dinamometr osiladigan nuqta
st = empty('Shtativ'); RX = -.13
box('Shtativ_asos', .22, .14, .02, IRON, (RX+.045, 0, .0105), .005, parent=st, seg=4)
cyl('Shtativ_ustun', .006, .02, .66, STEEL, parent=st, loc=(RX, 0, 0), c=.0015)
cyl('Shtativ_gayka', .012, .02, .029, STEEL, 6, parent=st, loc=(RX, 0, 0))
box('Qisqich', .03, .034, .036, IRON, (RX, .002, HZ+.022), .004, parent=st)
cyl('Qisqich_vint', .0035, 0, .03, STEEL, parent=st, loc=(RX, -.012, HZ+.022), axis='y', n=20).rotation_euler = (0, 0, math.pi)
box('Qisqich_quloq', .022, .004, .009, STEEL, (RX, -.043, HZ+.022), .0015, parent=st)
cyl('Shtativ_qol', .005, 0, HX-RX+.028, STEEL, parent=st, loc=(RX-.018, 0, HZ+.022), axis='x', c=.001)
tube('Osma_ilgak', [(HX, 0, HZ+.018)]+[(HX+x, y, HZ+z) for x, y, z in arc(0, .0075, .0075, 90, -200, 30)], .0013, STEEL, parent=st)

# ---------- dinamometr (nol nuqtasi: yuqori halqa ichining tepasi) ----------
dy = empty('Dinamometr', (HX, 0, HZ))
Z0 = -.052                              # 0 N belgisi (ko'rsatkich qirrasi)
tube('D_halqa', arc(0, -.0075, .0075, 0, 360, 36)[:-1], .0012, STEEL, closed=True, parent=dy, ref=(0, 1, 0))
v = empty('Nol_vinti', (0, 0, -.019), dy)
prof = [(0, .004), (.0052, .004), (.0062, .003), (.0062, -.004), (0, -.004)]; lathe('Nol_vinti_bosh', prof, BRASS, 24, parent=v)
for i in range(18):
    a = i*2*math.pi/18; o = box(f'Nv_{i}', .0009, .0009, .0062, BRASS, (.0062*math.cos(a), .0062*math.sin(a), -.0005), 0, parent=v, smooth=False)
R = .0115; TB = -.176
lathe('D_qopqoq', [(0, -.023), (.0095, -.023), (.0125, -.0245), (.0125, -.034), (0, -.034)], BLACK, parent=dy)
lathe('D_quvur', [(R, -.034), (R, TB)], CLEAR, 56, parent=dy)
lathe('D_quvur_ich', [(R-.0011, TB), (R-.0011, -.034)], CLEAR, 56, parent=dy)
lathe('D_ostki_halqa', [(.0022, TB+.004), (R-.0012, TB+.004), (R-.0012, TB), (.0125, TB), (.0125, TB-.005), (.0115, TB-.006), (.0022, TB-.006), (.0022, TB+.004)], BLACK, parent=dy)
top, bot = Z0+SC_TOP/1000, Z0+(SC_TOP-SC_H)/1000; hw = SC_W/2000; ys = .0045
obj('D_shkala', [(-hw, ys, bot), (hw, ys, bot), (hw, ys, top), (-hw, ys, top)], [(0, 1, 2, 3)], SCALE, parent=dy, smooth=False, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
box('D_shkala_orqa', SC_W/1000, .0008, SC_H/1000, WHITE, (0, ys+.0006, (top+bot)/2), 0, parent=dy, smooth=False)
# prujina: shape key 'chozilish' = 1 -> 100 mm cho'zilgan
TURNS, SEG, SID, RS, RW = 24, 14, 6, .0028, .00036; zt = -.034
def helix(L):
    n = TURNS*SEG+1; t = np.linspace(0, 1, n); a = 2*math.pi*TURNS*t
    return np.c_[RS*np.cos(a), RS*np.sin(a), zt-L*t]
def hverts(L):
    P = helix(L); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    A = P*[1, 1, 0]/RS; A -= T*(A*T).sum(1)[:, None]; A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(T, A)
    q = np.arange(SID)*2*math.pi/SID
    return (P[:, None]+RW*(np.cos(q)[None, :, None]*A[:, None]+np.sin(q)[None, :, None]*B[:, None])).reshape(-1, 3)
L0 = zt-Z0-.0012; n = TURNS*SEG+1
F = [(i*SID+j, i*SID+(j+1) % SID, (i+1)*SID+(j+1) % SID, (i+1)*SID+j) for i in range(n-1) for j in range(SID)]
sp = obj('D_prujina', hverts(L0), F, SPRING, parent=dy); sp.shape_key_add(name='Basis'); k = sp.shape_key_add(name='chozilish')
k.data.foreach_set('co', hverts(L0+.1).ravel())
# harakatlanuvchi qism
os_ = empty('Osma', (0, 0, Z0), dy)
lathe('Korsatkich', [(0, .0012), (.0066, .0012), (.0072, .0006), (.0072, 0), (.0066, -.0002), (0, -.0002)], RED, 40, parent=os_)
o = box('Korsatkich_til', .0145, .0014, .0007, RED, (0, .0034, .00035), 0, parent=os_, smooth=False)
cyl('Osma_sterjen', .0011, -.0002, -.139, STEEL, 16, parent=os_)
HK = -.139
tube('Osma_quyi_ilgak', [(0, 0, HK+.001), (0, 0, HK-.003)]+[(x, y, z+HK-.0115) for x, y, z in arc(0, 0, .0062, 75, -215, 28)], .0011, STEEL, parent=os_)
empty('Yuk_nuqtasi', (0, 0, HK-.0177), os_)     # yuk ilinadigan nuqta (ilgak ichining tubi)

# ---------- yuklar: 100 g osma + 3 ta 100 g kesikli disk (jez, 8500 kg/m3) ----------
RD, HD = .0175, .0122
def slotted(name, loc, slot=.0024):
    a0 = math.asin(slot/RD); an = np.linspace(a0, 2*math.pi-a0, 60)
    ring = [(RD*math.cos(a), RD*math.sin(a)) for a in an]; s = [(math.cos(a)*slot, math.sin(a)*slot) for a in np.linspace(-math.pi/2, math.pi/2, 9)]
    inner = [(-x, y) for x, y in s]          # kesikning yumaloq tubi (chapga)
    poly = ring+[(x, y) for x, y in inner]; m = len(poly)
    vs = [(x, y, 0) for x, y in poly]+[(x, y, HD) for x, y in poly]
    fs = [tuple(range(m))[::-1], tuple(range(m, 2*m))]+[(i, (i+1) % m, (i+1) % m+m, i+m) for i in range(m)]
    g = empty(name, loc); obj(name+'_disk', vs, fs, BRASS, parent=g, bevel=.0007, seg=2); label(name+'_t', '100 g', .0062, INK, g, (-.0095, 0, HD+.00005), (0, 0, math.pi/2)); return g
h = empty('Yuk_1', (.16, -.17, 0))     # nol nuqtasi: tagi
lathe('Yuk_1_tag', [(0, 0), (RD-.0007, 0), (RD, .0007), (RD, .0093), (RD-.0007, .01), (0, .01)], BRASS, 64, parent=h)
cyl('Yuk_1_ustun', .0019, .01, .086, BRASS, 20, parent=h)
tube('Yuk_1_ilgak', [(0, 0, .085)]+[(x, y, z+.0915) for x, y, z in arc(0, 0, .0055, -90, 200, 28)], .0011, STEEL, parent=h)
empty('Yuk_1_tepa', (0, 0, .0959), h)
for i in range(3): slotted(f'Yuk_{i+2}', (.21+i*.045, -.17, 0))
for i in range(4): slotted(f'Etalon_{i+1}', (.40+i*.045, -.24, 0))
g = empty('Etalon_50', (.58, -.24, 0)); lathe('Etalon_50_d', [(0, 0), (.0118, 0), (.0125, .0007), (.0125, .0113), (.0118, .012), (0, .012)], BRASS, parent=g); label('Etalon_50_t', '50 g', .006, INK, g, (0, 0, .01205))
# noma'lum tosh (~250 g, zichlik ~2700)
t = empty('Tosh', (.10, -.19, 0)); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); r = bpy.context.object; r.name = 'Tosh_tana'
co = np.array([v.co[:] for v in r.data.vertices]); dirs = rng.normal(size=(13, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]; dd = .8+.16*rng.random(13)
s = np.ones(len(co))
for d, e in zip(dirs, dd): p = co@d; s = np.minimum(s, np.where(p > e, e/np.maximum(p, 1e-6), 9))
co = co*s[:, None]*(1+.012*rng.normal(size=(len(co), 1)))*[.0325, .026, .0275]; co[:, 2] -= co[:, 2].min()
for q, c in zip(r.data.vertices, co): q.co = c
r.data.materials.append(ROCK); r.parent = t; project_uv(r, .06); bpy.ops.object.shade_auto_smooth(angle=.5); [bpy.ops.object.modifier_apply(modifier=x.name) for x in list(r.modifiers)]
ztop = co[:, 2].max()
tube('Tosh_ip', [(.0300*math.cos(a), 0, ztop/2+(ztop/2+.0012)*math.sin(a)) for a in np.linspace(0, 2*math.pi, 48, endpoint=False)], .0008, STRING, 6, closed=True, parent=t)
tube('Tosh_halqa', [(.007*math.cos(a), 0, ztop+.018+.018*math.sin(a)) for a in np.linspace(0, 2*math.pi, 40, endpoint=False)], .0008, STRING, 6, closed=True, parent=t)
empty('Tosh_tepa', (0, 0, ztop+.0352), t)

# ---------- shayinli tarozi ----------
bx = .46; tz = empty('Tarozi', (bx, .03, 0)); PZ = .30; ARM = .13
box('T_asos', .24, .13, .022, WOOD, (0, 0, .015), .004, .5, parent=tz)
for i, (x, y) in enumerate([(-.1, -.05), (.1, -.05), (-.1, .05), (.1, .05)]): cyl(f'T_oyoq_{i}', .008, 0, .005, BLACK, 20, parent=tz, loc=(x, y, 0))
lathe('T_ustun', [(0, .026), (.022, .026), (.022, .031), (.012, .036), (.0075, .05), (.0065, .16), (.0065, PZ-.03), (.010, PZ-.022), (.010, PZ-.012), (0, PZ-.012)], BRASS, parent=tz)
box('T_pichoq_tayanch', .012, .02, .012, STEEL, (0, 0, PZ-.008), .001, parent=tz)
sh = empty('Shayin', (0, 0, PZ), tz)
pro = [(-ARM-.008, .0035), (-ARM, .005), (-.05, .0095), (0, .0125), (.05, .0095), (ARM, .005), (ARM+.008, .0035), (ARM+.008, -.001), (ARM, -.0025), (0, -.004), (-ARM, -.0025), (-ARM-.008, -.001)]
m_ = len(pro); obj('Shayin_tana', [(x, -.003, z) for x, z in pro]+[(x, .003, z) for x, z in pro], [tuple(range(m_))[::-1], tuple(range(m_, 2*m_))]+[(i, (i+1) % m_, (i+1) % m_+m_, i+m_) for i in range(m_)], BRASS, parent=sh, bevel=.0008, seg=2)
cyl('Shayin_oq', .003, -.011, .011, STEEL, 20, parent=sh, axis='y')
obj('Shayin_mil', [(-.0014, -.012, 0), (.0014, -.012, 0), (0, -.012, -.135), (-.0014, -.0105, 0), (.0014, -.0105, 0), (0, -.0105, -.135)], [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], BLACK, parent=sh, smooth=False)
# mil shkalasi
A = np.radians(np.linspace(-16, 16, 25)); ri, ro = .128, .15
obj('T_shkala', [(r_*math.sin(a), -.0095, PZ-r_*math.cos(a)) for r_ in (ri, ro) for a in A], [(25+i, 25+i+1, i+1, i) for i in range(24)], WHITE, parent=tz, smooth=False)
for i in range(-6, 7):
    a = math.radians(i*2.5); L = .012 if i == 0 else .008 if i % 2 == 0 else .005
    c, s_ = math.cos(a), math.sin(a); w_ = .0004 if i else .0007
    q = [(rr*s_+e*c, -.0098, PZ-rr*c+e*s_) for rr, e in ((ro-.001, -w_), (ro-.001, w_), (ro-.001-L, w_), (ro-.001-L, -w_))]
    obj(f'T_belgi_{i}', q, [(0, 1, 2, 3)], RED if i == 0 else INK, parent=tz, smooth=False)
DROP = .185
for side, x in (('chap', -ARM), ('ong', ARM)):
    p = empty('Palla_'+side, (x, 0, 0), sh)      # nol: osilish nuqtasi
    tube(f'P_{side}_ilgak', arc(0, -.0055, .0055, 0, 360, 24)[:-1], .001, STEEL, closed=True, parent=p)
    for i in range(3):
        a = math.radians(90+120*i); tube(f'P_{side}_sim_{i}', [(0, 0, -.010), (.044*math.cos(a), .044*math.sin(a), -DROP+.006)], .0007, STEEL, 6, parent=p, ref=(.3, .5, .1))
    lathe(f'P_{side}_idish', [(0, -DROP), (.038, -DROP), (.045, -DROP+.005), (.0465, -DROP+.0075), (.0452, -DROP+.0075), (.0372, -DROP+.0012), (0, -DROP+.0012)], BRASS, 64, parent=p)
    empty(f'Palla_{side}_ust', (0, 0, -DROP+.0012), p)

bpy.context.view_layer.update()
# bitta materialga tegishli mayda qismlarni birlashtirish (chizish chaqiruvlarini kamaytirish)
def join(prefix, parent):
    objs = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == parent and o.name.startswith(prefix)]
    if len(objs) < 2: return
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
join('Nv_', v); join('Stol_oyoq', room); join('Devor_', room); join('Rom_', room); join('T_belgi', tz); join('T_oyoq', tz)
for o in bpy.data.objects:            # teksturali materiallarga UV bo'lishi shart
    if o.type == 'MESH' and not o.data.uv_layers and o.data.materials[0].name in ('Yogoch', 'Devor', 'Tosh_sirti'): project_uv(o, .5)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'laboratoriya.blend')); bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_mainfile()
bpy.ops.export_scene.gltf(filepath=os.path.join(PUB, 'lab.glb'), export_format='GLB', export_apply=False, export_morph=True, export_morph_normal=True, export_image_format='AUTO', export_yup=True, export_cameras=False, export_lights=False)
tri = sum(len(p.vertices)-2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
print('uchburchaklar:', tri, 'GLB:', os.path.getsize(os.path.join(PUB, 'lab.glb')))
