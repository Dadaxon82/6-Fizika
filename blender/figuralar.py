"""Darslik rasmlari uchun hayotiy sahnalar: python blender/figuralar.py <chiqish papkasi> <sahna> [namuna]
Sahnalar: yer, dyn_yer, dyn_oy, paralaks, namuna_oy, namuna_yer, osmon, toshlar, kasb, daftar, yol_yer, yol_oy, manzara_yer, manzara_oy, manzara_mars, arava, gisht, gildirak, tosh, velo
Yer xaritasi: NASA Blue Marble (three-globe paketidan). Odamlar: Microsoft Rocketbox, MIT. Qolgan hammasi shu yerda yaratiladi."""
import bpy, sys, os, math, random
import numpy as np
from mathutils import Vector, noise
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); TX = HERE + '/tx/'
out, SC = sys.argv[1], sys.argv[2]; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 64
random.seed(7); rng = np.random.default_rng(7)
LAB = SC in ('dyn_yer', 'dyn_oy', 'namuna_yer', 'toshlar', 'kasb')
if LAB: bpy.ops.wm.open_mainfile(filepath=HERE + '/laboratoriya.blend')
else: bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; O = bpy.data.objects
def link(o): S.collection.objects.link(o); return o
def mat(name, col=(.8, .8, .8), rough=.7, metal=0, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m
def nodes(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def noisy(m, c1, c2, scale, detail=8, bump=.3, dist=.02, rough=.65):
    N, L, b = nodes(m); t = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
    k = N.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = dist
    L.new(t.outputs['Object'], n.inputs['Vector']); L.new(n.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); L.new(n.outputs[0], k.inputs['Height']); L.new(k.outputs['Normal'], b.inputs['Normal']); return m
def mesh(name, v, f, m, smooth=True):
    d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); d.update(); d.materials.append(m); d.polygons.foreach_set('use_smooth', [smooth] * len(d.polygons)); return link(O.new(name, d))
def box(name, c, s, m, bevel=.0):
    x, y, z = (a / 2 for a in s); o = mesh(name, [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False); o.location = c
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o
def lathe(name, prof, m, n=64, loc=(0, 0, 0)):
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]; f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    o = mesh(name, v, f, m); o.location = loc; return o
def tube(name, pts, r, m, cyclic=False):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    c.materials.append(m); return link(O.new(name, c))
def light(kind, loc, tgt, e, size=.5, c=(1, 1, 1)):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = c
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = size
    o = link(O.new('l', d)); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def cam(loc, tgt, lens=50, ortho=None, dof=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_start = .005; c.clip_end = 5000
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    o = link(O.new('c', c)); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof[0]; c.dof.aperture_fstop = dof[1]
def world(col, e=1):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = e; return w
def gradient(low, high, e=1, z1=.35):
    w = world(low, e); N, L = w.node_tree.nodes, w.node_tree.links; t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*low, 1); r.color_ramp.elements[1].color = (*high, 1); r.color_ramp.elements[1].position = z1
    L.new(t.outputs['Generated'], s.inputs[0]); L.new(s.outputs['Z'], r.inputs['Fac']); L.new(r.outputs['Color'], N['Background'].inputs[0]); return w
def clouds(w, scale=2.2, lo=.52, hi=.72):  # gradient() ustiga yumshoq bulutlar
    N, L = w.node_tree.nodes, w.node_tree.links; b = N['Background']; src = b.inputs[0].links[0].from_socket; t = N.new('ShaderNodeTexCoord'); m = N.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = (1, 1, 3.2); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .58
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = lo; r.color_ramp.elements[1].position = hi; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[7].default_value = (1, 1, 1, 1)
    L.new(t.outputs['Generated'], m.inputs[0]); L.new(m.outputs[0], n.inputs['Vector']); L.new(n.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], x.inputs[0]); L.new(src, x.inputs[6]); L.new(x.outputs[2], b.inputs[0])

def terrain(kind, unit=1.0, flat=.6, back=None, yolak=False):
    """Notekis sirt: unit — sahna masshtabi (1 = metrlar). Markazdagi flat radius ichida tekis. back = (masofa, balandlik): uzoqdagi tog‘lar."""
    n = 260; u = np.linspace(-1, 1, n); u = np.sign(u) * np.abs(u) ** 2.2 * 40; X, Yy = np.meshgrid(u, u); Z = np.zeros_like(X)
    amp = {'oy': .05, 'mars': .06, 'yer': .05}[kind]
    for i in range(n):
        for j in range(n): Z[i, j] = amp * noise.fractal(Vector((X[i, j] * .5, Yy[i, j] * .5, 3.3)), .9, 2.1, 5) * min(3, 1 + math.hypot(X[i, j], Yy[i, j]) / 9)
    if kind == 'oy':
        for _ in range(170):
            r = min(3.5, .1 * (1 / rng.random()) ** .75); a, q = rng.random() * 6.283, 1.0 + 24 * rng.random() ** .8 + r; cx, cy = q * math.cos(a), q * math.sin(a); d = np.hypot(X - cx, Yy - cy) / r
            Z += np.where(d < 1, (d * d - 1) * .22 * r, 0) + .07 * r * np.exp(-((d - 1.05) / .2) ** 2)
    R = np.hypot(X, Yy); k = np.clip((R - flat) / (flat * 1.2), 0, 1); Z = Z * k * k * (3 - 2 * k)
    if yolak: Z *= np.clip((np.abs(Yy + 2.4) - 2.6) / 1.5, 0, 1)
    v = [(X[i, j] * unit, Yy[i, j] * unit, Z[i, j] * unit) for i in range(n) for j in range(n)]; f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)]
    m = mat('sirt', rough=.95, Specular_IOR_Level=.1)
    C = {'oy': ((.10, .10, .10), (.24, .235, .23)), 'mars': ((.22, .085, .035), (.45, .20, .09)), 'yer': ((.035, .06, .015), (.10, .13, .035))}[kind]
    noisy(m, *C, scale=3 / unit, detail=12, bump=.9, dist=.03 * unit, rough=.75); g = mesh('sirt', v, f, m)
    if kind != 'yer':  # toshlar
        rk = []
        for q in range(5): 
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.object; s0 = Vector((rng.random() * 50, 0, 0))
            for vv in o.data.vertices: vv.co *= 1 + .45 * noise.fractal(vv.co * .9 + s0, 1, 2, 5)
            o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.hide_render = True; rk.append(o.data)
        for _ in range(900):
            a, q = rng.random() * 6.283, flat * 1.3 + 22 * rng.random() ** 1.7; x, y = q * math.cos(a), q * math.sin(a); i, j = np.abs(u - y).argmin(), np.abs(u - x).argmin(); s = min(.45, .012 * (1 / rng.random()) ** .8) * unit * (1.5 if kind == 'mars' else 1)
            if (yolak and -7 < y < .5) or (s > .16 * unit and q < 4.2): continue
            o = link(O.new('t', rk[int(rng.integers(5))])); o.location = (x * unit, y * unit, Z[i, j] * unit + s * .25); o.scale = (s, s * (.7 + .5 * rng.random()), s * (.5 + .4 * rng.random())); o.rotation_euler = (0, 0, rng.random() * 6.28)
    if back:
        D, H = back; nn, kk = 400, 40; v = []
        for b in range(kk):
            for a in range(nn): x = (a / nn - .5) * 5 * D; y = D + b * D * .035; t = b / kk; h = H * math.sin(min(1, t * 1.6) * 1.57) * (.55 + .75 * noise.ridged_multi_fractal(Vector((x / D * 2.2, y / D * 2.2, 1.7)), .9, 2.1, 7, .9, 2) * .5) if kind != 'oy' else H * math.sin(min(1, t * 1.6) * 1.57) * (.5 + .5 * noise.fractal(Vector((x / D * 1.3, y / D, 5)), 1, 2, 4)); v.append((x, y, h - .02 * D))
        f = [(b * nn + a, b * nn + a + 1, (b + 1) * nn + a + 1, (b + 1) * nn + a) for b in range(kk - 1) for a in range(nn - 1)]
        c = {'oy': ((.12, .12, .12), (.2, .2, .195)), 'mars': ((.42, .22, .12), (.52, .29, .17)), 'yer': ((.10, .17, .19), (.30, .38, .42))}[kind]; mesh('tog', v, f, noisy(mat('tog', rough=1, Specular_IOR_Level=0), *c, scale=9 / D, bump=.4, dist=.02 * D))
    return g
def grass(n, r, h, unit=1, hole=0, yolak=False):
    ms = [mat(f'ot{i}', c, .6, Specular_IOR_Level=.25, Subsurface_Weight=.0) for i, c in enumerate([(.07, .15, .025), (.11, .19, .04), (.17, .21, .06)])]; cl = []
    for q in range(6):
        v, f = [], []
        for _ in range(46):
            a, p = random.random() * 6.28, random.random() ** .6 * .09; x, y = p * math.cos(a), p * math.sin(a); H = h * random.uniform(.5, 1.1); t = random.random() * 6.28; dx, dy = math.cos(t), math.sin(t); w = .0028; l = random.uniform(.1, .6) * H; b = len(v)
            for s in range(4): z = s / 3; ww = w * (1 - z * .9); ox = l * z * z; v += [(x + ox * dx - ww * dy, y + ox * dy + ww * dx, z * H), (x + ox * dx + ww * dy, y + ox * dy - ww * dx, z * H)]
            f += [(b + 2 * s, b + 2 * s + 1, b + 2 * s + 3, b + 2 * s + 2) for s in range(3)]
        o = mesh('ot', v, f, ms[q % 3]); o.hide_render = True; cl.append(o.data)
    for _ in range(n):
        a, p = random.random() * 6.28, hole + r * random.random() ** .75
        if yolak and -1.5 < p * math.sin(a) < .32: continue
        o = link(O.new('g', cl[random.randrange(6)])); k = unit * random.uniform(.8, 1.4) * (1 + p / r); o.location = (p * math.cos(a) * unit, p * math.sin(a) * unit, 0); o.scale = (k, k, k); o.rotation_euler = (0, 0, random.random() * 6.28)
def earth(r, loc, lon=62, lat=24, em=0):
    n, k = 128, 64; v = [(r * math.cos(a) * math.sin(b), r * math.sin(a) * math.sin(b), r * math.cos(b)) for b in (math.pi * j / k for j in range(k + 1)) for a in (2 * math.pi * i / n for i in range(n + 1))]; f = [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(k) for i in range(n)]
    m = mat('Yer', rough=.75); N, L, b = nodes(m); c = N.new('ShaderNodeTexImage'); c.image = bpy.data.images.load(TX + 'earth-blue-marble.jpg'); w = N.new('ShaderNodeTexImage'); w.image = bpy.data.images.load(TX + 'earth-water.png'); w.image.colorspace_settings.name = 'Non-Color'; t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TX + 'earth-topology.png'); t.image.colorspace_settings.name = 'Non-Color'
    k1 = N.new('ShaderNodeBump'); k1.inputs['Distance'].default_value = .012 * r; k1.inputs['Strength'].default_value = .7; rr = N.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .8; rr.inputs[4].default_value = .42
    # bulut: ikki qatlamli burama shovqin
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / r, 1 / r, 1.8 / r); n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 2.6; n1.inputs['Detail'].default_value = 14; n1.inputs['Roughness'].default_value = .62; n1.inputs['Distortion'].default_value = .9; rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .5; rp.color_ramp.elements[1].position = .74
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (.9, .93, .96, 1); L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], n1.inputs['Vector']); L.new(n1.outputs[0], rp.inputs['Fac']); L.new(rp.outputs['Color'], mx.inputs[0]); L.new(c.outputs['Color'], mx.inputs[6]); L.new(mx.outputs[2], b.inputs['Base Color'])
    L.new(t.outputs['Color'], k1.inputs['Height']); L.new(k1.outputs['Normal'], b.inputs['Normal']); L.new(w.outputs['Color'], rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness'])
    if em: L.new(mx.outputs[2], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = em
    o = mesh('Yer', v, f, m); uv = o.data.uv_layers.new(); 
    for l in o.data.loops: i, j = l.vertex_index % (n + 1), l.vertex_index // (n + 1); uv.data[l.index].uv = (i / n, 1 - j / k)
    # uzunlik a = lon + 180° (tekstura chap cheti −180°); kamera −Y tomondan qaraydi
    from mathutils import Matrix
    o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(lat), 4, 'X') @ Matrix.Rotation(math.radians(-90 - (lon + 180)), 4, 'Z')
    h = mat('atm'); N, L, _ = nodes(h); N.clear(); outn = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.12, .38, 1, 1); tr = N.new('ShaderNodeBsdfTransparent'); ms = N.new('ShaderNodeMixShader'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; pr = N.new('ShaderNodeValToRGB'); E = pr.color_ramp.elements; E[0].position = 0; E[0].color = (0, 0, 0, 1); E[1].position = .55; E[1].color = (.06, .06, .06, 1); z = E.new(.76); z.color = (.42, .42, .42, 1); z = E.new(.97); z.color = (0, 0, 0, 1)
    e.inputs[1].default_value = 1.1; L.new(lw.outputs['Facing'], pr.inputs['Fac']); L.new(pr.outputs['Color'], ms.inputs[0]); L.new(tr.outputs[0], ms.inputs[1]); L.new(e.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], outn.inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=r * 1.03, location=loc); a = bpy.context.object; a.data.materials.append(h); a.data.polygons.foreach_set('use_smooth', [True] * len(a.data.polygons)); a.visible_shadow = False; return o
def stars(w=1400, h=720, n=1500, cx=0, cy=0, ortho=5.4, y=30):
    im = np.zeros((h, w, 4), np.float32); im[..., 3] = 1; yy, xx = np.mgrid[0:h, 0:w]
    small = np.array([[max(0, noise.fractal(Vector((i / 26, j / 26, 9)), .8, 2, 6)) for i in range(w // 8)] for j in range(h // 8)], np.float32); neb = np.kron(small, np.ones((8, 8), np.float32))[:h, :w]; kern = np.hanning(33); kern /= kern.sum(); neb = np.apply_along_axis(lambda a: np.convolve(a, kern, 'same'), 0, np.apply_along_axis(lambda a: np.convolve(a, kern, 'same'), 1, np.pad(neb, ((0, h - neb.shape[0]), (0, w - neb.shape[1]))))); band = np.exp(-(((xx - w * .55) * .5 + (yy - h * .5)) / 190) ** 2)
    im[..., 0] = .0012 + .016 * neb * band; im[..., 1] = .002 + .014 * neb * band; im[..., 2] = .006 + .026 * neb * band
    for _ in range(n):
        x, q = int(rng.integers(1, w - 1)), int(rng.integers(1, h - 1)); b = min(1.4, .05 / rng.random() ** .8); c = np.array([1, .92, .84]) if rng.random() < .4 else np.array([.85, .92, 1]); im[q, x, :3] += b * c
        if b > .5: im[q - 1:q + 2, x - 1:x + 2, :3] += .22 * b * c
    i = bpy.data.images.new('st', w, h, float_buffer=True); i.pixels.foreach_set(im.ravel()); i.pack(); m = mat('st'); N, L, _ = nodes(m); N.clear(); t = N.new('ShaderNodeTexImage'); t.image = i; e = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); L.new(t.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0]); return plane('fon', cx, y, cy, ortho, ortho * h / w, m)
def plane(name, cx, y, cz, w, h, m):
    o = mesh(name, [(cx - w / 2, y, cz - h / 2), (cx + w / 2, y, cz - h / 2), (cx + w / 2, y, cz + h / 2), (cx - w / 2, y, cz + h / 2)], [(0, 1, 2, 3)], m, False); uv = o.data.uv_layers.new()
    for l, c in zip(uv.data, [(0, 0), (1, 0), (1, 1), (0, 1)]): l.uv = c
    return o
def photo(name, path, e=1, blur=0):
    from PIL import Image, ImageFilter
    if blur: p = '/tmp/w/o/_b.png'; Image.open(path).filter(ImageFilter.GaussianBlur(blur)).save(p); path = p
    m = mat(name); N, L, _ = nodes(m); N.clear(); t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); k = N.new('ShaderNodeEmission'); k.inputs[1].default_value = e; o = N.new('ShaderNodeOutputMaterial'); L.new(t.outputs[0], k.inputs[0]); L.new(k.outputs[0], o.inputs[0]); return m
def go(w, h, spp=None, film=False, exposure=0, look=None):
    s = S; s.render.engine = 'CYCLES'; s.cycles.samples = spp or SPP; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02; s.cycles.use_denoising = True; s.cycles.max_bounces = 8; s.cycles.transparent_max_bounces = 16; s.cycles.caustics_refractive = False; s.cycles.caustics_reflective = False; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = exposure
    try: s.view_settings.look = look or 'AgX - Medium High Contrast'
    except TypeError: pass
    s.render.film_transparent = film; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if film else 'RGB'; s.render.filepath = os.path.join(os.path.abspath(out), SC + '.png'); bpy.ops.render.render(write_still=True)

if SC == 'yer':
    from odam import odam
    earth(1, (0, 0, 0)); world((.02, .025, .04), .6); light('SUN', (-3, -5, 3), (0, 0, 0), 4.2, .01); light('SUN', (4, -6, 1), (0, 0, 0), 1.3, .05, (.7, .8, 1))
    for nom, a in (('Adults/Male_Adult_07', 0), ('Adults/Female_Adult_07', 90), ('Children/Male_Child_01', 225)):
        r = odam(nom); k = .235; r.scale = (k, k, k); t = math.radians(a); r.location = (math.sin(t) * .997, -.05, math.cos(t) * .997); r.rotation_euler = (0, t, 0)
    # markaz piksel (500, 385): ortho 5,4 → 259 px/birlik
    cx, cz = (700 - 500) / 259.26, (385 - 360) / 259.26; stars(cx=cx, cy=cz); cam((cx, -20, cz), (cx, 0, cz), ortho=5.4); go(1400, 720, exposure=.25)
elif SC in ('dyn_yer', 'dyn_oy'):
    oy = SC == 'dyn_oy'; F = .4 * (1.62 if oy else 9.8); ext = F / 50; O['D_prujina'].data.shape_keys.key_blocks['chozilish'].value = ext / .1; O['Osma'].location.z -= ext; bpy.context.view_layer.update()
    hook = O['Yuk_nuqtasi'].matrix_world.translation.copy(); base = hook.z - O['Yuk_1_tepa'].location.z; O['Yuk_1'].location = (hook.x, hook.y, base)
    for i in (2, 3, 4): O[f'Yuk_{i}'].location = (hook.x, hook.y, base + .01 + (i - 2) * .0122)
    keep = ('Dinamometr', 'Shtativ', 'Yuk_'); 
    def top(o):
        while o.parent: o = o.parent
        return o
    for o in list(O):
        if not top(o).name.startswith(keep): o.hide_render = True
    if oy: terrain('oy', .55, .45, back=(16, 1.3)); world((0, 0, 0)); light('SUN', (-3, -3.2, 2.1), (0, 0, 0), 5.5, .005, (1, .97, .92)); light('AREA', (1.2, -1.6, .2), (.05, 0, .3), 4, 1.5, (.9, .92, 1)); earth(.42, (-1.35, 17, 1.75), em=.4)
    else: terrain('yer', .55, .5, back=(16, 2.7)); grass(9000, 13, .16, .55, 0); w = gradient((.62, .78, .95), (.12, .32, .78), 1.0, .5); clouds(w); light('SUN', (-3, -3.2, 3.4), (0, 0, 0), 4, .02, (1, .95, .86))
    if os.environ.get('LUPA'): SC += '_lupa'; z = .487 if oy else .441; cam((.06, -1.5, z), (.06, 0, z), 840, dof=(1.5, 22)); go(400, 600, exposure=.45 if oy else .25); sys.exit()
    cam((.052, -1.5, .42), (.052, 0, .386), 126, dof=(1.5, 5)); go(720, 900, exposure=.45 if oy else .25)
elif SC == 'paralaks':
    from odam import odam
    P, d = 1.33, .1024; wall = photo('fon', '/tmp/w/o/render-hero.jpg', .9, 16); cx, cz = .56, 1.42; plane('fon', cx, 3, cz, 1.6, .9, wall)
    wh = mat('plastik', (.88, .88, .85), .35); ink = mat('siyoh', (.01, .01, .012), .5); red = mat('qizil', (.9, .02, .02), .35, Emission_Color=(.9, .02, .02, 1), Emission_Strength=.35); st = mat('polat', (.75, .76, .78), .22, 1); gl = mat('shisha', (1, 1, 1), .02, Transmission_Weight=1, IOR=1.05)
    box('plita', (-.028, .03, 1.42), (.056, .14, 1.2), wh, .004)
    for i in range(-5, 12): z = P - i * .04; box('b', (-.012 if (29 + i) % 5 else -.02, -.0405, z), (.024 if (29 + i) % 5 else .04, .002, .0035), ink)
    tube('prujina', [(d + .02 * math.cos(t), .02 * math.sin(t), P + .012 + t * .0042) for t in np.linspace(0, 2 * math.pi * 24, 900)], .0022, st); tube('tortqi', [(d, 0, P), (d, 0, .8)], .004, st); lathe('korsatkich', [(0, -.004), (.022, -.004), (.022, .004), (0, .004)], red, loc=(d, 0, P)); lathe('quvur', [(.045, .75), (.045, 2.2)], mat('shisha', (.9, .95, 1), .05, Alpha=.12), loc=(d, 0, 0))
    a = odam('Children/Male_Child_01'); b = odam('Adults/Male_Adult_07')
    for r, x, eye in ((a, .62, float(os.environ.get('E1', 1.325))), (b, 1.05, float(os.environ.get('E2', 1.70)))): r.rotation_euler = (0, 0, math.radians(-90)); r.location = (x + .085, 0, (P if r is a else P + .37) - eye)
    world((.75, .82, .9), .55); light('AREA', (-.6, -2, 2.6), (.6, 0, 1.4), 45, 1.4, (1, .96, .9)); light('AREA', (1.8, -1.4, 1.6), (.6, 0, 1.4), 12, 1, (.85, .92, 1)); cam((cx, -4, cz), (cx, 0, cz), ortho=1.4); go(1400, 760, exposure=.35)
elif SC in ('namuna_oy', 'namuna_yer'):
    gl = mat('shisha', (1, 1, 1), .0, Transmission_Weight=1, IOR=1.45); al = mat('qopqoq', (.8, .81, .83), .28, 1); rg = noisy(mat('tuproq', rough=1), (.045, .043, .04), (.13, .125, .12), 60, bump=1, dist=.004)
    J = (0, 0, 0) if SC == 'namuna_oy' else (.1, -.02, 0)
    lathe('banka', [(0, .001), (.055, .001), (.06, .006), (.06, .135), (.052, .142), (.052, .155), (.049, .155), (.049, .141), (.057, .134), (.057, .008), (.05, .004), (0, .004)], gl, 96, J)
    pr = [(0, .0045)] + [(.0565, .009)] + [(.0565, .078)] + [(r, .078 + .018 * (1 - r / .0565)) for r in np.linspace(.055, 0, 12)]; o = lathe('tuproq', pr, rg, 128, J)
    for v in o.data.vertices:
        if v.co.z > .077 and math.hypot(v.co.x, v.co.y) < .054: v.co.z += .004 * noise.fractal(v.co * 60, 1, 2, 5)
    lathe('qopqoq', [(0, .172), (.054, .172), (.057, .169), (.057, .143), (.0535, .143)], al, 96, J)
    if SC == 'namuna_oy': terrain('oy', .35, .5, back=(11, .9)); world((0, 0, 0)); light('SUN', (-3, -2.6, 2), (0, 0, 0), 5.5, .005, (1, .97, .92)); light('AREA', (.8, -1, .3), (0, 0, .1), 1.6, 1, (.9, .92, 1)); earth(.33, (1.95, 12, 1.5), em=.4); cam((0, -1.05, .2), (0, 0, .055), 55, dof=(1.05, 5))
    else:
        for o in O:
            if o.name.startswith(('Yuk_', 'Tosh', 'Etalon', 'Dinam', 'D_', 'Osma', 'Kors', 'Nol', 'Nv')): o.hide_render = True
        world((.75, .8, .9), .4); light('AREA', (-1.1, -1.3, 1.6), (.1, 0, .1), 34, .9, (1, .95, .88)); light('AREA', (.1, 1.05, .75), (.1, -.2, .1), 14, 1.1, (.8, .9, 1)); plane('manz', .1, 1.4, .22, 1.8, 1.8, photo('m', '/tmp/w/o/manzara_yer.png', 1.1)); O['Oyna_manzara'].hide_render = True; cam((J[0], J[1] - 1.05, .2), (J[0], J[1], .055), 55, dof=(1.05, 5))
    go(700, 640, exposure=.6 if SC == 'namuna_oy' else .3)
elif SC == 'osmon':
    from odam import odam
    r = odam('Children/Male_Child_01'); r.rotation_euler = (0, 0, math.radians(205)); r.location = (-.5, 0, 0); terrain('yer', 1, .5); grass(5000, 12, .2)
    w = gradient((.10, .16, .30), (.008, .014, .05), 1.0, .5); bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=2.3, location=(9.5, 40, 14.5)); mo = bpy.context.object; mm = mat('Oy', rough=1); noisy(mm, (.25, .25, .25), (.75, .74, .7), .7, bump=.3, dist=.1); N, L, b = nodes(mm); cr = next(n for n in N if n.type == 'VALTORGB'); L.new(cr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.5; mo.data.materials.append(mm); mo.data.polygons.foreach_set('use_smooth', [True] * len(mo.data.polygons))
    light('SUN', (4, -6, 6), (0, 0, 0), .5, .1, (.7, .8, 1)); light('AREA', (3, 3, 4), (-.5, 0, 1), 160, 1, (.8, .88, 1)); light('AREA', (-3, -3, 2.5), (-.5, 0, 1), 60, 2, (1, .85, .7)); cam((.15, -4.2, .9), (.2, 0, 1.25), 38); go(480, 360, exposure=.7)
elif SC == 'toshlar':
    world((.75, .8, .9), .4); light('AREA', (-1.1, -1.3, 1.6), (.2, 0, .1), 34, .9, (1, .95, .88)); light('AREA', (.1, 1.05, .75), (.1, -.2, .1), 14, 1.1, (.8, .9, 1)); cam((.17, -.62, .2), (.2, -.17, .022), 50, dof=(.49, 5)); go(480, 360, exposure=.3)
elif SC == 'kasb':
    from odam import odam
    r = odam('Professions/Business_Male_06'); r.location = (.12, .62, -.76); r.rotation_euler = (0, 0, math.radians(18)); world((.75, .8, .9), .45); light('AREA', (-1.1, -1.5, 1.7), (.2, .3, .6), 45, .9, (1, .95, .88)); light('AREA', (1.4, -.6, 1.4), (.2, .3, .6), 18, 1, (.85, .92, 1)); plane('manz', .1, 1.4, .6, 3, 1.7, photo('m', '/tmp/w/o/manzara_yer.png', 1.1)); O['Oyna_manzara'].hide_render = True; cam((.3, -1.9, .72), (.27, .3, .56), 58); go(480, 360, exposure=.3)
elif SC == 'daftar':
    wd = mat('yogoch', rough=.5); N, L, b = nodes(wd); t = N.new('ShaderNodeTexCoord'); m = N.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = (.6, 9, 1); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 9; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.12, .055, .022, 1); r.color_ramp.elements[1].color = (.34, .18, .08, 1); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72; L.new(t.outputs['Object'], m.inputs[0]); L.new(m.outputs[0], n.inputs['Vector']); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    box('stol', (0, 0, -.02), (4, 3, .04), wd); pp = mat('qogoz', (.86, .85, .80), .9); box('daftar', (0, 0, .006), (1.14, .60, .012), pp, .004); gr = mat('chiziq', (.22, .42, .66), .9)
    for i in range(1, 38): box('v', (-.57 + i * .03, 0, .0122), (.0009 if i % 5 else .0018, .598, .0002), gr)
    for i in range(1, 20): box('h', (0, -.30 + i * .03, .0122), (1.138, .0009 if i % 5 else .0018, .0002), gr)
    ye = mat('qalam', (.85, .42, .02), .4); w1 = mat('taxta', (.75, .5, .28), .7); q = lathe('qalam', [(0, 0), (.0015, .001), (.0035, .009)], mat('grafit', (.02, .02, .02), .4), 24); q2 = lathe('qalam2', [(.0035, .009), (.0095, .032)], w1, 24); q3 = lathe('qalam3', [(.0095, .032), (.0095, .34), (0, .34)], ye, 6)
    for a in (q, q2, q3): a.rotation_euler = (math.radians(90), 0, math.radians(-14)); a.location = (.635, .15, .01)
    world((.8, .85, .95), .5); light('AREA', (-1.2, 1.1, 1.3), (0, 0, 0), 60, .8, (1, .95, .87)); cam((0, 0, 3), (0, 0, 0), ortho=1.4); S.camera.rotation_euler = (0, 0, 0); go(1400, 760, exposure=.4)
elif SC in ('yol_yer', 'yol_oy'):
    oy = SC == 'yol_oy'
    if oy: terrain('oy', 1, 1.1, back=(26, 2.0), yolak=True); world((0, 0, 0)); light('SUN', (-3, -3, 2), (0, 0, 0), 4.6, .005, (1, .97, .92)); light('AREA', (3, -7, 3), (0, 2, 0), 130, 5, (.9, .92, 1))
    else:
        terrain('yer', 1, 1.1, back=(26, 3.6), yolak=True); grass(12000, 20, .11, yolak=True); w = gradient((.62, .78, .95), (.14, .34, .8), 1.0, .5); clouds(w); light('SUN', (-3, -3, 4), (0, 0, 0), 4, .02, (1, .95, .86))
        box('yol', (0, -.55, .02), (40, 1.5, .06), noisy(mat('beton', rough=.9), (.24, .235, .225), (.38, .37, .355), 7, bump=.25, dist=.01))
    if oy: box('yol', (0, -.55, .02), (40, 1.5, .06), noisy(mat('plita', rough=.8), (.20, .20, .205), (.30, .30, .31), 7, bump=.25, dist=.01))
    cam((0, -7.2, .85), (0, 0, .42), 41); go(1440, 300, exposure=.5 if oy else .35)
elif SC.startswith('manzara'):
    k = SC[8:]; terrain(k, 1, 1.4, back=(30, {'yer': 5.2, 'oy': 2.6, 'mars': 4.2}[k]))
    if k == 'yer': grass(9000, 22, .12, 1, 0); w = gradient((.62, .78, .95), (.12, .32, .78), 1.0, .5); clouds(w); light('SUN', (-3, -3, 4), (0, 0, 0), 4, .02, (1, .95, .86))
    elif k == 'oy': world((0, 0, 0)); light('SUN', (-3, -3, 2), (0, 0, 0), 5, .005, (1, .97, .92)); light('AREA', (3, -7, 3), (0, 2, 0), 130, 5, (.9, .92, 1)); earth(1.1, (3.0, 28, 7.6), em=.5)
    else: gradient((.72, .47, .31), (.46, .30, .20), .9, .6); light('SUN', (-3, -3, 2.6), (0, 0, 0), 3.4, .01, (1, .88, .76))
    cam((0, -4.6, 1.15), (0, 0, 1.0), 36); go(720, 720, exposure=.45 if k == 'oy' else .3)
elif SC in ('arava', 'gisht', 'gildirak', 'velo', 'tosh'):
    world((.7, .8, .95), .9); light('SUN', (-3, -4, 4), (0, 0, 0), 3.2, .03, (1, .95, .86)); ru = mat('rezina', (.015, .015, .017), .75); st = mat('polat', (.72, .73, .75), .25, 1); wd = noisy(mat('taxta', rough=.7), (.25, .13, .055), (.46, .27, .13), 5, bump=.15, dist=.004)
    if SC in ('arava', 'gisht'):  # 1 birlik = platforma uzunligi; g‘ildiraklar alohida rasm
        box('platforma', (0, 0, .05), (1, .55, .07), wd, .01); box('ramka', (0, -.24, .0), (.94, .04, .04), st, .005); tube('dasta', [(-.46, 0, .08), (-.50, 0, .30), (-.52, 0, .52)], .016, st); tube('dasta2', [(-.52, -.2, .52), (-.52, .2, .52)], .02, ru)
        for x in (-.3, .3): box('tayanch', (x, -.22, -.04), (.05, .03, .1), st, .004)
        if SC == 'gisht':
            for z in range(3):
                for i in range(4):
                    for j in range(2): box('g', (-.33 + i * .225 + (.0 if z % 2 else .012), -.13 + j * .25, .135 + z * .102), (.215, .235, .095), noisy(mat('gisht', rough=.95), (.30, .075, .035), (.50, .16, .08), 9, bump=.5, dist=.006), .008)
        cam((0, -6, .2), (0, 0, .2), ortho=1.2); go(480, 320, film=True)
    elif SC == 'gildirak':
        t = lambda n, R, r, m: tube(n, [(R * math.cos(a), 0, R * math.sin(a)) for a in np.linspace(0, 6.283, 96, endpoint=False)], r, m, True); t('shina', .40, .085, ru); g = lathe('disk', [(0, .06), (.12, .06), (.14, .03), (.30, .03), (.34, .05), (.34, 0)], st, 64); g.rotation_euler = (math.radians(90), 0, 0)
        for a in range(5): b = lathe('teshik', [(0, .036), (.045, .036)], ru, 32, (.22 * math.cos(a * 1.2566), -.0, .22 * math.sin(a * 1.2566))); b.rotation_euler = (math.radians(90), 0, 0)
        cam((0, -6, 0), (0, 0, 0), ortho=1.0); go(160, 160, film=True)
    elif SC == 'velo':  # g‘ildirak radiusi 0,48 (kadr 1,0)
        t = lambda n, R, r, m: tube(n, [(R * math.cos(a), 0, R * math.sin(a)) for a in np.linspace(0, 6.283, 128, endpoint=False)], r, m, True); t('shina', .457, .023, ru); t('halqa', .428, .011, st)
        for i in range(32): a = i * 2 * math.pi / 32; b = a + (.42 if i % 2 else -.42); tube('kegay', [(.03 * math.cos(b), (-1) ** (i // 2) * .03, .03 * math.sin(b)), (.425 * math.cos(a), 0, .425 * math.sin(a))], .0022, st)
        h = lathe('gupchak', [(0, -.04), (.034, -.04), (.034, -.03), (.018, -.028), (.018, .028), (.034, .03), (.034, .04), (0, .04)], st, 48); h.rotation_euler = (math.radians(90), 0, 0); cam((0, -6, 0), (0, 0, 0), ortho=1.0); go(400, 400, film=True)
    else:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=.42); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .16 * noise.fractal(v.co * 2.2 + Vector((4, 1, 2)), 1, 2, 6)
        o.data.materials.append(noisy(mat('tosh', rough=.95), (.17, .16, .145), (.38, .36, .33), 5, bump=.5, dist=.02)); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); cam((0, -6, 0), (0, 0, 0), ortho=1.0); go(200, 200, film=True)
