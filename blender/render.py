"""Sahnani Cycles bilan suratga oladi: python blender/render.py <chiqish.jpg> <hero|shkala|yon|tarozi> [namuna] [kenglik]
Holat: Yerda (9,8 N/kg) 300 g yuk, ko'rsatkich 2,94 N."""
import bpy, sys, os, math
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); out, view = sys.argv[1], sys.argv[2]
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 48; W = int(sys.argv[4]) if len(sys.argv) > 4 else 1280
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'laboratoriya.blend')); O = bpy.data.objects; s = bpy.context.scene
F = .3*9.8; ext = F/50
O['D_prujina'].data.shape_keys.key_blocks['chozilish'].value = ext/.1; O['Osma'].location.z -= ext
bpy.context.view_layer.update()
hook = O['Yuk_nuqtasi'].matrix_world.translation; base = hook.z-O['Yuk_1_tepa'].location.z
O['Yuk_1'].location = (hook.x, hook.y, base)
for i in (2, 3): O[f'Yuk_{i}'].location = (hook.x, hook.y, base+.01+(i-2)*.0122)
def light(kind, loc, tgt, e, size, c):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = c
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new('l', d); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('AREA', (-1.1, -1.3, 1.6), (.1, 0, .2), 38, .9, (1, .95, .88)); light('AREA', (.1, 1.05, .75), (.1, -.2, .1), 14, 1.1, (.8, .9, 1)); light('AREA', (1.5, -.6, 1.3), (.1, 0, .2), 9, 1, (1, 1, 1))
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .8, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
CAM = {'hero': ((.0, -1.12, .52), (.2, 0, .29), 33), 'shkala': ((.06, -.34, .46), (.06, 0, .45), 50), 'yon': ((-.75, -.7, .55), (.05, 0, .32), 42), 'tarozi': ((.46, -.75, .3), (.46, 0, .17), 42)}
p, t, lens = CAM[view]; c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_start = .01; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
s.render.engine = 'CYCLES'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.transparent_max_bounces = 12; s.render.resolution_x = W; s.render.resolution_y = W*9//16
s.view_settings.view_transform = 'AgX'; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 90; s.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
