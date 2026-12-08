# Information temporary composition — three crafted objects on an elliptical carousel, seamless 8 s loop (192 f @ 24). Blender 5.x / Cycles.
# Render only the moving frames (holds reuse their first frame in assemble.sh):
#   python scene.py -- out=<dir> spp=8 frames=1,35-65,99-129,163-192 (comma list)   then FRAMES=<dir> ./assemble.sh
import bpy, math, sys, os
from mathutils import Vector
args = dict(a.split('=') for a in sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else {}
OUT = args.get('out', '/tmp/info_test'); W = int(args.get('w', 1440)); H = int(args.get('h', 600)); SPP = int(args.get('spp', 24))
FS, FE = int(args.get('fs', 1)), int(args.get('fe', 1))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.fps = 24; sc.frame_start, sc.frame_end = FS, FE
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.cycles.max_bounces = 4; sc.cycles.glossy_bounces = 2; sc.cycles.diffuse_bounces = 2; sc.cycles.transmission_bounces = 2; sc.cycles.adaptive_threshold = 0.03; sc.render.use_persistent_data = True
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0.18

def mat(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; build(nt, nt.nodes['Principled BSDF']); return m
def lathe(name, profile, segs=128, loop=False):
    # profile: list of (r, z) from bottom centre to top centre
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    rings = []
    for (r, z) in profile:
        ring = [bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)]; rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(segs): bm.faces.new((a[i], a[(i + 1) % segs], b[(i + 1) % segs], b[i]))
    if loop:  # closed thin wall (e.g. an open lampshade): join last ring back to the first, no caps
        a, b = rings[-1], rings[0]
        for i in range(segs): bm.faces.new((a[i], a[(i + 1) % segs], b[(i + 1) % segs], b[i]))
    else: bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    sub = ob.modifiers.new('s', 'SUBSURF'); sub.levels = 1; sub.render_levels = 1
    return ob
def smooth_profile(pts, n=6):
    # Catmull-Rom through the control points (keeps first/last exact)
    P = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in range(n):
            u = t / n; u2, u3 = u * u, u * u * u
            out.append(tuple(0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3) for j in (0, 1)))
    out.append(pts[-1]); return out

# --- Materials
def knit(nt, b):
    b.inputs['Base Color'].default_value = (0.075, 0.11, 0.19, 1); b.inputs['Roughness'].default_value = 0.9
    b.inputs['Sheen Weight'].default_value = 0.6; b.inputs['Sheen Tint'].default_value = (0.6, 0.7, 0.9, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Z'
    wv.inputs['Scale'].default_value = 55; wv.inputs['Distortion'].default_value = 2.0
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 400
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[0].default_value = 0.35
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(wv.outputs['Fac'], mx.inputs[1]); nt.links.new(nz.outputs['Fac'], mx.inputs[2])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6; bump.inputs['Distance'].default_value = 0.008
    nt.links.new(mx.outputs[0], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
def glow_top(nt, b):
    b.inputs['Base Color'].default_value = (0.008, 0.009, 0.012, 1); b.inputs['Roughness'].default_value = 0.12
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); cmb = nt.nodes.new('ShaderNodeCombineXYZ')
    ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs['X'], cmb.inputs['X']); nt.links.new(sep.outputs['Y'], cmb.inputs['Y'])
    nt.links.new(cmb.outputs[0], ln.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (1.0, 0.42, 0.78, 1); e[1].position = 0.3; e[1].color = (0, 0, 0, 1)
    x = e.new(0.13); x.color = (0.32, 0.45, 1.0, 1)
    nt.links.new(ln.outputs['Value'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 4
def glaze(nt, b):
    b.inputs['Base Color'].default_value = (0.62, 0.17, 0.07, 1); b.inputs['Roughness'].default_value = 0.18
    b.inputs['Coat Weight'].default_value = 0.6; b.inputs['Coat Roughness'].default_value = 0.05
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.5; nz.inputs['Detail'].default_value = 8
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.22, 0.04, 0.012, 1); ramp.color_ramp.elements[1].color = (0.42, 0.1, 0.025, 1)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MIX'
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    # pale drip glaze towards the top
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); top = nt.nodes.new('ShaderNodeMapRange'); top.inputs['From Min'].default_value = 1.12; top.inputs['From Max'].default_value = 1.26
    nt.links.new(sep.outputs['Z'], top.inputs['Value']); add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'
    nz2 = nt.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 9; nt.links.new(tc.outputs['Object'], nz2.inputs['Vector'])
    m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = 0.05; nt.links.new(nz2.outputs['Fac'], m2.inputs[0])
    nt.links.new(top.outputs['Result'], add.inputs[0]); nt.links.new(m2.outputs[0], add.inputs[1])
    mx.inputs[2].default_value = (0.78, 0.72, 0.6, 1); nt.links.new(add.outputs[0], mx.inputs[0]); nt.links.new(ramp.outputs['Color'], mx.inputs[1])
    nt.links.new(mx.outputs[0], b.inputs['Base Color'])
def walnut(nt, b):
    # v2: straight vertical grain (bands along X, distorted) instead of concentric rings, plus fine pore noise.
    b.inputs['Roughness'].default_value = 0.42; b.inputs['Coat Weight'].default_value = 0.25; b.inputs['Coat Roughness'].default_value = 0.25
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 0.12)
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 5.5
    wv.inputs['Distortion'].default_value = 7; wv.inputs['Detail'].default_value = 6; wv.inputs['Detail Scale'].default_value = 1.5
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; nz.inputs['Detail'].default_value = 4
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[0].default_value = 0.22
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.07, 0.034, 0.016, 1); ramp.color_ramp.elements[1].color = (0.19, 0.1, 0.045, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], wv.inputs['Vector']); nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(wv.outputs['Fac'], mx.inputs[1]); nt.links.new(nz.outputs['Fac'], mx.inputs[2]); nt.links.new(mx.outputs[0], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.05; nt.links.new(mx.outputs[0], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
def linen(nt, b):
    # warm oat linen, slightly translucent so the bulb glows through the shade
    b.inputs['Base Color'].default_value = (0.04, 0.085, 0.05, 1); b.inputs['Roughness'].default_value = 0.9
    b.inputs['Subsurface Weight'].default_value = 0.0
    b.inputs['Sheen Weight'].default_value = 0.2; b.inputs['Sheen Tint'].default_value = (0.6, 0.8, 0.6, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord'); w1 = nt.nodes.new('ShaderNodeTexWave'); w1.wave_type = 'BANDS'; w1.bands_direction = 'Z'; w1.inputs['Scale'].default_value = 140
    w2 = nt.nodes.new('ShaderNodeTexWave'); w2.wave_type = 'RINGS'; w2.rings_direction = 'Z'; w2.inputs['Scale'].default_value = 140
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'
    for w in (w1, w2): nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    nt.links.new(w1.outputs['Fac'], mx.inputs[0]); nt.links.new(w2.outputs['Fac'], mx.inputs[1])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.25; bump.inputs['Distance'].default_value = 0.004
    nt.links.new(mx.outputs[0], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    # translucency: mix in a translucent BSDF
    out = nt.nodes['Material Output']; tr = nt.nodes.new('ShaderNodeBsdfTranslucent'); tr.inputs['Color'].default_value = (0.9, 0.7, 0.4, 1)
    mix = nt.nodes.new('ShaderNodeMixShader'); mix.inputs[0].default_value = 0.12
    nt.links.new(b.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
def brass(nt, b):
    b.inputs['Base Color'].default_value = (0.78, 0.6, 0.32, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0.28
    b.inputs['Anisotropic'].default_value = 0.6
def stoneware(nt, b):
    b.inputs['Base Color'].default_value = (0.018, 0.018, 0.017, 1); b.inputs['Roughness'].default_value = 0.5
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 120; nz.inputs['Detail'].default_value = 6
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.15; nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
def steel(nt, b):
    b.inputs['Base Color'].default_value = (0.82, 0.82, 0.8, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = 0.24
    b.inputs['Anisotropic'].default_value = 0.7

# --- Objects (units: 1 ≈ 20 cm)
carousel = bpy.data.objects.new('carousel', None); bpy.context.collection.objects.link(carousel)
def place(objs, ang, R=1.22):
    root = bpy.data.objects.new('slot', None); bpy.context.collection.objects.link(root); root.parent = carousel
    root.location = (R * math.sin(ang), -R * math.cos(ang), 0)
    for o in objs: o.parent = root
    return root
# 1 table lamp (v2, Stage 16 — replaces a knit speaker that read as a commercial smart speaker):
#   dark stoneware base + brushed-brass stem + open linen shade lit from inside by a warm bulb.
lbase = lathe('lamp_base', smooth_profile([(0, 0), (0.36, 0), (0.4, 0.03), (0.41, 0.09), (0.36, 0.15), (0.12, 0.2), (0.07, 0.24), (0, 0.24)], 4)); lbase.data.materials.append(mat('stoneware', stoneware))
stem = lathe('lamp_stem', [(0, 0.22), (0.032, 0.22), (0.032, 1.12), (0, 1.12)]); stem.modifiers.clear(); stem.data.materials.append(mat('brass', brass))
shade = lathe('lamp_shade', [(0.555, 0.9), (0.58, 0.9), (0.355, 1.5), (0.33, 1.5)], 160, loop=True); shade.data.materials.append(mat('linen', linen))
bulb = bpy.data.lights.new('bulb', 'POINT'); bulb.energy = 70; bulb.color = (1, 0.78, 0.52); bulb.shadow_soft_size = 0.08
bulb_o = bpy.data.objects.new('bulb', bulb); bpy.context.collection.objects.link(bulb_o); bulb_o.location = (0, 0, 1.12)
lamp = [lbase, stem, shade, bulb_o]
# 2 vase: belly + neck + lip
vase = lathe('vase', smooth_profile([(0, 0), (0.24, 0), (0.3, 0.03), (0.47, 0.3), (0.52, 0.55), (0.44, 0.86), (0.21, 1.06), (0.16, 1.18), (0.19, 1.3), (0.21, 1.33), (0.15, 1.33), (0.12, 1.2), (0.0, 1.2)], 5)); vase.data.materials.append(mat('glaze', glaze))
# 3 mill: walnut body with waist + steel knob
mill = lathe('mill', smooth_profile([(0, 0), (0.3, 0), (0.33, 0.04), (0.33, 0.35), (0.24, 0.7), (0.22, 0.95), (0.29, 1.3), (0.31, 1.45), (0.27, 1.5), (0, 1.5)], 5)); mill.data.materials.append(mat('walnut', walnut))
knob = lathe('knob', smooth_profile([(0, 1.5), (0.12, 1.5), (0.13, 1.56), (0.07, 1.62), (0.09, 1.66), (0, 1.68)], 4)); knob.data.materials.append(mat('steel', steel))
band = lathe('band', [(0, 0.0), (0.335, 0.0), (0.335, 0.06), (0, 0.06)]); band.modifiers.clear(); band.data.materials.append(bpy.data.materials['steel'])
slots = [place(lamp, 0), place([vase], 2 * math.pi / 3), place([mill, band, knob], 4 * math.pi / 3)]
# ground shadow catcher
bpy.ops.mesh.primitive_plane_add(size=30); g = bpy.context.active_object; g.is_shadow_catcher = True
# --- Lights
def area(name, loc, size, energy, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = energy; l.color = color; o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o)
    o.location = loc; d = Vector((0, 0, 0.6)) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return o
area('key', (-3.6, -3.4, 4.6), 3.5, 420, (1, 0.96, 0.9)); area('fill', (4.4, -3.0, 2.2), 5, 120, (0.9, 0.94, 1)); area('rim', (0.5, 4.8, 3.8), 3, 260)
# --- Camera
# Stage 21: lens / camera height / look-at / depth are parameters so the same scene renders the portrait (small) cut:
#   python scene.py -- w=960 h=960 rx=0.95 ry=1.3 lens=70 camz=4.2 lookz=0.55 ...  (front object large, two behind)
cam = bpy.data.cameras.new('cam'); cam.lens = float(args.get('lens', 82)); co = bpy.data.objects.new('cam', cam); bpy.context.collection.objects.link(co); sc.camera = co
co.location = (0, -12.6, float(args.get('camz', 2.5))); co.rotation_euler = (Vector((0, 0, float(args.get('lookz', 0.66)))) - co.location).to_track_quat('-Z', 'Y').to_euler()
# --- Animation: 3 × (hold 34 f, move 30 f) = 192 f (8 s @ 24), seamless: frame 193 == frame 1
for k in range(4):
    f0 = 1 + k * 64
    for f in ([f0] if k == 3 else [f0, f0 + 34]):
        carousel.rotation_euler = (0, 0, -k * 2 * math.pi / 3); carousel.keyframe_insert('rotation_euler', index=2, frame=f)
# Elliptical carousel (wider row, same depth): sample the eased carousel angle, then key each slot on an ellipse.
RX, RY = float(args.get('rx', 2.2)), float(args.get('ry', 1.22))
BASE = [0, 2 * math.pi / 3, 4 * math.pi / 3]
ang = {}
for f in range(1, 194):
    sc.frame_set(f); ang[f] = carousel.rotation_euler.z
carousel.animation_data_clear(); carousel.rotation_euler = (0, 0, 0)
for f in range(1, 194):
    for s_, b_ in zip(slots, BASE):
        t = b_ + ang[f]; s_.location = (RX * math.sin(t), -RY * math.cos(t), 0); s_.keyframe_insert('location', frame=f)
sc.render.filepath = OUT + '/f_'
FRAMES = [int(x) for x in args['frames'].split(',')] if 'frames' in args else list(range(FS, FE + 1))
for f in FRAMES:
    sc.frame_set(f); sc.render.filepath = OUT + '/f_%04d.png' % f; bpy.ops.render.render(write_still=True)
