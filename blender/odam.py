"""Rocketbox (Microsoft, MIT) odam modellarini Cycles uchun yuklaydi va tabiiy tik turish holatiga keltiradi."""
import bpy, glob, os, math
from mathutils import Matrix, Vector
ROOT = os.environ.get('ROCKETBOX', '/home/user/microsoft/microsoft-rocketbox') + '/Assets/Avatars'

def material(tex, kind):
    m = bpy.data.materials.new(kind); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = .55 if kind == 'head' else .8
    pre = next(iter(glob.glob(f'{tex}/*_{kind}_color.tga')), None)
    if not pre: return m
    c = N.new('ShaderNodeTexImage'); c.image = bpy.data.images.load(pre); L.new(c.outputs['Color'], b.inputs['Base Color'])
    if kind == 'opacity': L.new(c.outputs['Alpha'], b.inputs['Alpha'])
    nm = pre.replace('_color', '_normal')
    if os.path.exists(nm):
        n = N.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(nm); n.image.colorspace_settings.name = 'Non-Color'; k = N.new('ShaderNodeNormalMap'); L.new(n.outputs['Color'], k.inputs['Color']); L.new(k.outputs['Normal'], b.inputs['Normal'])
    if kind == 'head': b.inputs['Subsurface Weight'].default_value = .08; b.inputs['Subsurface Radius'].default_value = (.01, .004, .002)
    return m

def odam(nom, arm=68, elbow=12):
    """nom: 'Adults/Male_Adult_07'. Oyoq kafti z=0 da, yuzi −Y ga qaragan ildiz obyekt qaytadi; balandligi metrda."""
    old = set(bpy.data.objects); d = f'{ROOT}/{nom}'; bpy.ops.import_scene.fbx(filepath=f"{d}/Export/{nom.split('/')[-1]}.fbx")
    new = [o for o in bpy.data.objects if o not in old]; rig = next(o for o in new if o.type == 'ARMATURE'); rig.animation_data_clear()
    for o in new:
        if o.type != 'MESH': continue
        for s in o.material_slots:
            n = s.material.name.lower(); s.material = material(f'{d}/Textures', 'head' if 'head' in n else 'opacity' if 'opacity' in n else 'body')
    bpy.context.view_layer.update()
    W = rig.matrix_world; B = next(b.name for b in rig.pose.bones if b.name.endswith(' L UpperArm'))[:-11]
    def turn(name, deg, axis):
        p = rig.pose.bones.get(name)
        if not p: print('suyak yo‘q', name); return
        h = W @ p.head; p.matrix = W.inverted() @ (Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h)) @ (W @ p.matrix); bpy.context.view_layer.update()
    def aim(name, child, target):
        a, b = W @ rig.pose.bones[name].head, W @ rig.pose.bones[child].head; q = (b - a).rotation_difference(Vector(target)); p = rig.pose.bones[name]
        p.matrix = W.inverted() @ (Matrix.Translation(a) @ q.to_matrix().to_4x4() @ Matrix.Translation(-a)) @ (W @ p.matrix); bpy.context.view_layer.update()
    for s in 'LR':
        x = 1 if (W @ rig.pose.bones[f'{B} {s} UpperArm'].head).x > (W @ rig.pose.bones[f'{B} Spine'].head).x else -1
        aim(f'{B} {s} UpperArm', f'{B} {s} Forearm', (x * .16, .03, -1)); aim(f'{B} {s} Forearm', f'{B} {s} Hand', (x * .06, -.16, -1))
    root = bpy.data.objects.new('odam', None); bpy.context.scene.collection.objects.link(root)
    dg = bpy.context.evaluated_depsgraph_get(); zs = []; xs = []; ys = []
    for o in new:
        if o.type == 'MESH':
            e = o.evaluated_get(dg)
            for v in e.data.vertices: c = e.matrix_world @ v.co; zs.append(c.z); xs.append(c.x); ys.append(c.y)
    print(nom, 'balandlik', max(zs) - min(zs), 'x', min(xs), max(xs), 'y', min(ys), max(ys))
    for o in new:
        if o.parent is None: o.parent = root; o.matrix_parent_inverse = Matrix.Translation((-(min(xs) + max(xs)) / 2, 0, -min(zs)))
    root['h'] = max(zs) - min(zs); return root
