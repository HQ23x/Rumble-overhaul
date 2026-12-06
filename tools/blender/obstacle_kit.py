"""LVX obstacle kit — studio-quality replacements for the code-built hazard visuals.

Run:  blender -b --factory-startup -P tools/blender/obstacle_kit.py -- [out.glb] [preview.png]
Writes assets/models/props/lvx_obstacles.glb. Every piece matches the size / origin of the primitive it replaces in
src/lvx_mech*.js (game axes: y up), so the game only swaps geometry + material and keeps its own animation:
  O_SpringBase_Mush / O_SpringCap_Mush   glowcap mushroom (stem + spotted dome)      base centred, h .3 / cap centred
  O_SpringBase_Pad  / O_SpringCap_Pad    steel coil pad with chevron plate
  O_ButtonBase                           riveted ring the glowing button sits in   (r .9, h .16, centred)
  O_Vent                                 iron grate with bolts                       (1.2 x .14 x 1.2, origin bottom)
  O_Spike / O_SpikePlate                 bevelled steel spike (r .16 h .9 centred) / perforated plate (1 x .06 x 1)
  O_Crusher_Stone / O_Crusher_Metal      2.2 cube, origin bottom centre: carved block with teeth / piston head with stripes
  O_Ram                                  pendulum: bracket at the origin, chains, spiked iron-banded log centred at y -5.3, axis x
  O_Log / O_Barrel                       r 1, h 1 along y, centred (game scales to radius / length)
  O_Gear / O_Arm                         toothed hub (r .6, axis y) / riveted girder 1 m tall (game scales y = R)
  O_Icicle / O_Stalactite / O_Rivet      r .55 h 1.8 along +y, centred (the game flips them to point down)
"""
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = next((os.path.abspath(a) for a in argv if a.endswith('.glb')), os.path.join(ROOT, 'assets', 'models', 'props', 'lvx_obstacles.glb'))
PREVIEW = next((a for a in argv if a.endswith('.png')), None)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rnd = random.Random(11)

def lin(h):
    c = ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
MATS = {}
def mat(name, col, rough=.6, metal=0., emit=0.):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit
    MATS[name] = m; return m

# game (x, y, z) -> blender (x, -z, y)
def G(x, y, z): return Vector((x, -z, y))
def apply_all(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
def finish(ob, m, bevel=0., seg=2, smooth=True):
    ob.data.materials.clear(); ob.data.materials.append(m)
    if bevel:
        md = ob.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'ANGLE'
    apply_all(ob)
    for p in ob.data.polygons: p.use_smooth = smooth
    return ob
def cyl(r, h, n=24, at=(0, 0, 0), r2=None, axis='y'):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(0, 0, 0))
    ob = bpy.context.object
    if axis == 'x': ob.rotation_euler = (0, math.pi / 2, 0)
    elif axis == 'z': ob.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(rotation=True); ob.location = G(*at); bpy.ops.object.transform_apply(location=True); return ob
def box(sx, sy, sz, at=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=G(*at)); ob = bpy.context.object; ob.scale = (sx, sz, sy)
    bpy.ops.object.transform_apply(scale=True); return ob
def sphere(r, at=(0, 0, 0), sub=3, sq=1.):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=G(*at)); ob = bpy.context.object; ob.scale = (1, 1, sq)
    bpy.ops.object.transform_apply(scale=True); return ob
def join(obs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); ob = bpy.context.object; ob.name = name; ob.data.name = name
    return ob
def noise_disp(ob, amt, scale=1.5, seed=0):
    for v in ob.data.vertices:
        p = v.co; n = math.sin(p.x * 3.1 * scale + seed) * math.cos(p.y * 2.7 * scale) * math.sin(p.z * 3.3 * scale + 1.7)
        v.co = p + v.normal * n * amt

M_STEEL = mat('Steel', 0xb8bcc4, .32, .85); M_DARK = mat('Iron', 0x34363c, .55, .7); M_BRASS = mat('Brass', 0xd8a848, .35, .9)
M_WOOD = mat('Wood', 0x7a5232, .8); M_WOOD2 = mat('WoodDark', 0x553a24, .85); M_STONE = mat('Stone', 0x8c8478, .9)
M_STONE2 = mat('StoneDark', 0x5e584f, .9); M_RED = mat('MushRed', 0xd8382c, .45); M_CREAM = mat('MushCream', 0xf2e6c8, .6)
M_SPOT = mat('MushSpot', 0xfff6e0, .5); M_GLOWB = mat('GlowCyan', 0x6ae8ff, .3, 0, 2.0); M_YEL = mat('Hazard', 0xf2c21a, .5)
M_ICE = mat('Ice', 0xcfeeff, .08); M_CRYS = mat('Crystal', 0x9a7cff, .15, 0, .8); M_ROPE = mat('Rope', 0xb08a58, .9)

pieces = []
# ---- spring: glowcap mushroom
st = cyl(.42, .3, 20, (0, 0, 0), .32); noise_disp(st, .02); finish(st, M_CREAM, .03)
ring = cyl(.85, .08, 24, (0, -.12, 0), .8); finish(ring, M_WOOD2, .02)
pieces.append(join([st, ring], 'O_SpringBase_Mush'))
dome = sphere(.82, (0, -.05, 0), 3, .55)
bm = bmesh.new(); bm.from_mesh(dome.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.05], context='VERTS'); bm.to_mesh(dome.data); bm.free()
finish(dome, M_RED, 0); dome.modifiers.new('s', 'SOLIDIFY').thickness = .08; apply_all(dome)
under = cyl(.8, .04, 24, (0, -.06, 0)); finish(under, M_CREAM, .01)
spots = []
for k in range(9):
    a = k * 2.399; rr_ = .25 + .5 * ((k * .37) % 1); h = math.sqrt(max(0, 1 - (rr_ / .82) ** 2)) * .82 * .55 - .05
    s = sphere(.09 + .04 * (k % 3), (math.cos(a) * rr_, h + .01, math.sin(a) * rr_), 2, .35); finish(s, M_SPOT); spots.append(s)
pieces.append(join([dome, under] + spots, 'O_SpringCap_Mush'))
# ---- spring: steel coil pad
base = cyl(.85, .12, 28, (0, -.09, 0)); finish(base, M_DARK, .03)
coil = []
for k in range(3):
    bpy.ops.mesh.primitive_torus_add(major_radius=.55, minor_radius=.05, location=G(0, -.02 + k * .07, 0)); t = bpy.context.object; finish(t, M_STEEL); coil.append(t)
pieces.append(join([base] + coil, 'O_SpringBase_Pad'))
plate = cyl(.72, .14, 28); finish(plate, M_DARK, .03)
chev = []
for k in range(4):
    a = k * math.pi / 2; b_ = box(.5, .03, .12, (math.cos(a) * .38, .075, math.sin(a) * .38)); b_.rotation_euler = (0, 0, -a); bpy.ops.object.transform_apply(rotation=True); finish(b_, M_YEL); chev.append(b_)
pieces.append(join([plate] + chev, 'O_SpringCap_Pad'))
# ---- button base
bb = cyl(.9, .16, 32, (0, 0, 0), .84); finish(bb, M_DARK, .03)
rv = []
for k in range(8):
    a = k * math.pi / 4; s = sphere(.05, (math.cos(a) * .76, .08, math.sin(a) * .76), 1); finish(s, M_BRASS); rv.append(s)
pieces.append(join([bb] + rv, 'O_ButtonBase'))
# ---- vent grate
frame = box(1.2, .14, 1.2, (0, .07, 0)); finish(frame, M_DARK, .03)
bars = []
for k in range(5): b_ = box(.08, .05, 1.0, (-.4 + k * .2, .145, 0)); finish(b_, M_STEEL, .01); bars.append(b_)
glow = box(1.0, .02, 1.0, (0, .1, 0)); finish(glow, mat('VentGlow', 0xff6a20, .5, 0, 3.0))
bolts = [finish(sphere(.045, (x, .145, z), 1), M_BRASS) for x in (-.52, .52) for z in (-.52, .52)]
pieces.append(join([frame, glow] + bars + bolts, 'O_Vent'))
# ---- spike + plate
sp = cyl(.16, .9, 8, (0, 0, 0), .0); finish(sp, M_STEEL, .012, 1, False)
collar = cyl(.2, .1, 8, (0, -.42, 0)); finish(collar, M_DARK, .01)
pieces.append(join([sp, collar], 'O_Spike'))
pl = box(1, .06, 1, (0, .03, 0)); finish(pl, M_DARK, .008)
pieces.append(join([pl], 'O_SpikePlate'))
# ---- crushers (2.2 cube, origin bottom centre)
cs = box(2.2, 2.0, 2.2, (0, 1.2, 0)); noise_disp(cs, .03, 2); finish(cs, M_STONE, .06)
band = box(2.3, .25, 2.3, (0, 1.65, 0)); finish(band, M_DARK, .02)
teeth = [finish(cyl(0., .4, 4, (x, .2, z), .16), M_STONE2, .01) for x in (-.8, -.27, .27, .8) for z in (-.8, 0, .8)]
eyes = [finish(box(.38, .22, .06, (x, 1.25, 1.12)), mat('CrushEye', 0xff5a2a, .4, 0, 2.5)) for x in (-.5, .5)]
brow = finish(box(1.5, .14, .12, (0, 1.45, 1.12)), M_STONE2, .02)
pieces.append(join([cs, band, brow] + teeth + eyes, 'O_Crusher_Stone'))
cm = box(2.2, 1.6, 2.2, (0, 1.0, 0)); finish(cm, M_DARK, .05)
stripes = []
for k in range(6):
    for zf in (1.12, -1.12):
        s_ = box(.22, .55, .04, (-.85 + k * .34, .45, zf)); s_.rotation_euler = (0, .6, 0); bpy.ops.object.transform_apply(rotation=True); finish(s_, M_YEL if k % 2 == 0 else M_DARK); stripes.append(s_)
rod = cyl(.35, .8, 20, (0, 2.2, 0)); finish(rod, M_STEEL, .02)
pieces.append(join([cm, rod] + stripes, 'O_Crusher_Metal'))
# ---- pendulum ram: bracket, chains, spiked banded log (axis x) centred at y -5.3
br = box(.6, .3, .6, (0, 0, 0)); finish(br, M_DARK, .03)
links = []
for side in (-.45, .45):
    for k in range(9):
        bpy.ops.mesh.primitive_torus_add(major_radius=.13, minor_radius=.035, location=G(side, -.35 - k * .5, 0)); t = bpy.context.object
        t.rotation_euler = (math.pi / 2, 0, (k % 2) * math.pi / 2) ; bpy.ops.object.transform_apply(rotation=True); finish(t, M_DARK); links.append(t)
log = cyl(.55, 1.6, 20, (0, -5.3, 0), axis='x'); noise_disp(log, .02, 3); finish(log, M_WOOD, .03)
bands = [finish(cyl(.6, .12, 20, (x, -5.3, 0), axis='x'), M_DARK, .01) for x in (-.6, 0, .6)]
spikes = []
for k in range(10):
    a = k * 2 * math.pi / 10; x = -.3 if k % 2 else .3
    s_ = cyl(.09, .45, 6, (0, 0, 0), 0.); s_.rotation_euler = (0, 0, 0)
    s_.matrix_world = Matrix.Translation(G(x, -5.3 + math.sin(a) * .72, math.cos(a) * .72)) @ Matrix.Rotation(-a + math.pi / 2, 4, 'X')
    bpy.ops.object.transform_apply(location=True, rotation=True); finish(s_, M_STEEL, 0, 1, False); spikes.append(s_)
pieces.append(join([br, log] + links + bands + spikes, 'O_Ram'))
# ---- rollers (r 1, h 1 along y)
lg = cyl(1, 1, 22); noise_disp(lg, .03, 2.5); finish(lg, M_WOOD, .04)
ends = [finish(cyl(.86, .02, 22, (0, y, 0)), mat('LogEnd', 0xc8a070, .8)) for y in (-.505, .505)]
rings_ = [finish(cyl(r, .022, 22, (0, y, 0)), M_WOOD2) for y in (-.51, .51) for r in (.3, .6)]
pieces.append(join([lg] + ends + rings_, 'O_Log'))
ba = cyl(1, 1, 24, (0, 0, 0));
for v in ba.data.vertices:
    v.co.x *= 1 + .12 * (1 - (v.co.z * 2) ** 2); v.co.y *= 1 + .12 * (1 - (v.co.z * 2) ** 2)
finish(ba, M_WOOD, .03)
hoops = [finish(cyl(1.1, .07, 24, (0, y, 0), 1.1), M_DARK, .01) for y in (-.38, .38)]
pieces.append(join([ba] + hoops, 'O_Barrel'))
# ---- gear hub + arm
gh = cyl(.42, .4, 24); finish(gh, M_BRASS, .02)
teeth = []
for k in range(12):
    a = k * math.pi / 6; t = box(.16, .34, .2, (math.cos(a) * .5, 0, math.sin(a) * .5)); t.rotation_euler = (0, 0, -a); bpy.ops.object.transform_apply(rotation=True); finish(t, M_BRASS, .02); teeth.append(t)
axle = cyl(.14, .55, 12); finish(axle, M_DARK)
pieces.append(join([gh, axle] + teeth, 'O_Gear'))
gi = box(.16, 1, .16); finish(gi, M_DARK, .015)
rivs = [finish(sphere(.035, (.09, y, 0), 1), M_BRASS) for y in (-.4, -.2, 0, .2, .4)]
pieces.append(join([gi] + rivs, 'O_Arm'))
# ---- droppers (r .55, h 1.8, tip +y, centred)
ic = cyl(.55, 1.8, 9, (0, 0, 0), 0.); noise_disp(ic, .04, 2); finish(ic, M_ICE, .02)
ic2 = cyl(.2, .8, 7, (.3, -.4, .1), 0.); finish(ic2, M_ICE)
pieces.append(join([ic, ic2], 'O_Icicle'))
ca = cyl(.55, 1.8, 7, (0, 0, 0), .05); noise_disp(ca, .06, 2); finish(ca, M_STONE2, .03)
gems = [finish(cyl(.12, .5, 6, (math.cos(k * 2.1) * .3, -.5 + k * .2, math.sin(k * 2.1) * .3), 0.), M_CRYS) for k in range(4)]
pieces.append(join([ca] + gems, 'O_Stalactite'))
rvt = cyl(.22, 1.3, 12, (0, -.25, 0)); finish(rvt, M_STEEL, .02)
head = cyl(.55, .4, 20, (0, .7, 0), .45); finish(head, M_STEEL, .04)
pieces.append(join([rvt, head], 'O_Rivet'))

for i, o in enumerate(pieces): o.location = (0, 0, 0)
bpy.ops.object.select_all(action='DESELECT')
for o in pieces: o.select_set(True)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_yup=True, export_animations=False)
print('EXPORTED', OUT, os.path.getsize(OUT), [o.name for o in pieces])
if PREVIEW:
    for i, o in enumerate(pieces): o.location = ((i % 6) * 3 - 7.5, 0, -(i // 6) * 3 + 6 if o.name != 'O_Ram' else 9)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
    co.location = (0, -20, 6); co.rotation_euler = (math.radians(78), 0, 0); cam.lens = 30
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 4; so = bpy.data.objects.new('s', sun); scene.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(30))
    scene.world = bpy.data.worlds.new('w'); scene.world.use_nodes = True; scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.5, .6, .7, 1)
    scene.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    scene.render.resolution_x = 1200; scene.render.resolution_y = 700; scene.render.filepath = PREVIEW; bpy.ops.render.render(write_still=True)
