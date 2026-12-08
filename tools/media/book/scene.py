# My Book temporary page-turn sequence — Blender 5.x / Cycles CPU. Procedural hardback (boards, page blocks with a
# gutter dip, spine, four turning pages with real bending), textures from tools/media/book/art.html.
# Sequence (N frames): open on spread 1 → four page turns (spreads 2–5) → book closes → camera presents the cover.
#   python scene.py -- tex=<dir> out=<dir> w=1600 h=1000 spp=24 frames=0-111
import bpy, math, sys, os
args = dict(a.split('=') for a in sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else {}
TEX = args.get('tex', '/tmp/book/tex'); OUT = args.get('out', '/tmp/book/out')
W_PX, H_PX, SPP = int(args.get('w', 1600)), int(args.get('h', 1000)), int(args.get('spp', 24))
N = 112

# ---------- timeline (frame → state)
def ss(a, b, x):  # smoothstep
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def ease(t): return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, t)))
TURN0, TURN_LEN, TURN_GAP = 6, 16, 16          # page k (0..3) turns over [6+16k, 22+16k]
CLOSE0, CLOSE1 = 72, 96
PRES0, PRES1 = 90, 108
def state(f):
    turns = [ease((f - (TURN0 + TURN_GAP * k)) / TURN_LEN) for k in range(4)]
    c = ss(CLOSE0, CLOSE0 + 10, f)                      # gutter flattens early in the close
    psi = math.pi * ease((f - CLOSE0) / (CLOSE1 - CLOSE0))
    pres = ease((f - PRES0) / (PRES1 - PRES0))
    return turns, c, psi, pres

# ---------- dimensions (cm)
W, H = 14.0, 21.0            # page
OV = 0.35                    # board overhang
BT = 0.28                    # board thickness
TBK = 1.15                   # page-block thickness per side (open)
ZP = BT + TBK                # hinge pivot height
DIP, R = 0.62, 1.5           # gutter dip
HB = H + 2 * OV

def ztop(s, c): return ZP - DIP * (1 - c) * math.exp(-s / R)
def slope(s, c): return DIP * (1 - c) / R * math.exp(-s / R)

# ---------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = W_PX, H_PX
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0.3
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 2; sc.cycles.adaptive_threshold = 0.03
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 0.8

def img(name): return bpy.data.images.load(os.path.join(TEX, name + '.png'))
IM = {k: img(k) for k in ['cover', 'back', 'spine'] + [f'p{n}{s}' for n in range(1, 6) for s in 'LR']}

def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes['Principled BSDF']
def fibre(nt, b, strength=0.05):
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 90; nz.inputs['Detail'].default_value = 12
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = strength; bump.inputs['Distance'].default_value = 0.01
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
def paper_mat(name, front, back=None):
    """Printed paper. With `back`, the back face shows the second image (two-sided single-surface leaf; mirrored in u because the landed leaf lies flipped)."""
    m, nt, b = new_mat(name); b.inputs['Roughness'].default_value = 0.62
    uv = nt.nodes.new('ShaderNodeTexCoord')
    tf = nt.nodes.new('ShaderNodeTexImage'); tf.image = front; tf.interpolation = 'Cubic'; tf.extension = 'EXTEND'
    nt.links.new(uv.outputs['UV'], tf.inputs['Vector']); col = tf.outputs['Color']
    if back is not None:
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value[0] = 1; mp.inputs['Scale'].default_value[0] = -1
        tb = nt.nodes.new('ShaderNodeTexImage'); tb.image = back; tb.interpolation = 'Cubic'; tb.extension = 'EXTEND'
        nt.links.new(uv.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], tb.inputs['Vector'])
        geo = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        nt.links.new(geo.outputs['Backfacing'], mx.inputs['Factor']); nt.links.new(col, mx.inputs[6]); nt.links.new(tb.outputs['Color'], mx.inputs[7]); col = mx.outputs[2]
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = 0.08; b.inputs['Subsurface Radius'].default_value = (0.3, 0.3, 0.25)
    fibre(nt, b, 0.035); return m, nt
def edge_mat():
    m, nt, b = new_mat('edges'); b.inputs['Roughness'].default_value = 0.85
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.bands_direction = 'Z'
    wv.inputs['Scale'].default_value = 1.6; wv.inputs['Distortion'].default_value = 0.4; wv.inputs['Detail'].default_value = 1
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (0.80, 0.77, 0.70, 1); ramp.color_ramp.elements[1].color = (0.94, 0.92, 0.87, 1)
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(wv.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m
def cloth_mat(name, image=None, rgb=(0.016, 0.03, 0.06)):
    m, nt, b = new_mat(name); b.inputs['Roughness'].default_value = 0.72; b.inputs['Sheen Weight'].default_value = 0.3
    if image is not None:
        uv = nt.nodes.new('ShaderNodeTexCoord'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = image; t.interpolation = 'Cubic'
        nt.links.new(uv.outputs['UV'], t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*rgb, 1)
    fibre(nt, b, 0.12); return m

M_EDGE = edge_mat(); M_CLOTH = cloth_mat('cloth')
M_COVER = cloth_mat('cover', IM['cover']); M_BACK = cloth_mat('backc', IM['back']); M_SPINE = cloth_mat('spine', IM['spine'])
M_LTOP, _ = paper_mat('ltop', IM['p1L'])
M_RTOP, RTOP_NT = paper_mat('rtop', IM['p1R'])
RTOP_TEX = [n for n in RTOP_NT.nodes if n.type == 'TEX_IMAGE'][0]
# leaf k: front = spread k right page, back = spread k+1 left page
M_LEAF = [paper_mat(f'leaf{k}', IM[f'p{k + 1}R'], IM[f'p{k + 2}L'])[0] for k in range(4)]

book = bpy.data.objects.new('book', None); sc.collection.objects.link(book)
def mesh_obj(name, verts, faces, uvs=None, mats=(), mat_idx=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    for m in mats: me.materials.append(m)
    if mat_idx:
        for p, i in zip(me.polygons, mat_idx): p.material_index = i
    if uvs is not None:
        uvl = me.uv_layers.new();
        for p in me.polygons:
            for li in p.loop_indices: uvl.data[li].uv = uvs[me.loops[li].vertex_index]
    if smooth: me.shade_smooth()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.parent = book; return ob
def set_verts(ob, verts):
    flat = [c for v in verts for c in v]; ob.data.vertices.foreach_set('co', flat); ob.data.update()

# ---------- geometry builders (side = +1 right, -1 left; local coords before closing)
NX, NY = 48, 2
def sgrid(n=NX):  # denser near the gutter
    return [W * (i / n) ** 1.6 for i in range(n + 1)]
SG = sgrid()
def block_verts(side, c):
    top = [(side * s, -H / 2 + H * j / NY, ztop(s, c)) for j in range(NY + 1) for s in SG]
    bot = [(side * s, -H / 2 + H * j / NY, BT) for j in range(NY + 1) for s in SG]
    return top + bot
def block_topo(side):
    n = NX + 1; T = lambda i, j: j * n + i; B = lambda i, j: (NY + 1) * n + j * n + i
    faces, mi = [], []
    for j in range(NY):
        for i in range(NX):
            f = (T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)); faces.append(f if side > 0 else f[::-1]); mi.append(0)
    for i in range(NX):  # head/tail
        for (j, flip) in ((0, False), (NY, True)):
            f = (T(i, j), B(i, j), B(i + 1, j), T(i + 1, j)); f = f[::-1] if flip else f; faces.append(f if side > 0 else f[::-1]); mi.append(1)
    for j in range(NY):  # fore-edge
        f = (T(NX, j), T(NX, j + 1), B(NX, j + 1), B(NX, j)); faces.append(f[::-1] if side > 0 else f); mi.append(1)
    uvs = [((s / W) if side > 0 else 1 - s / W, j / NY) for j in range(NY + 1) for s in SG] * 2
    return faces, mi, uvs
def board_verts(side):
    xs = [0, side * (W + OV)]; ys = [-HB / 2, HB / 2]; zs = [0, BT]
    return [(x, y, z) for z in zs for y in ys for x in xs]
def board_topo(side, outer_mat):
    # verts index: z*4 + y*2 + x
    v = lambda x, y, z: z * 4 + y * 2 + x
    faces = [(v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)),   # top (inside)
             (v(0, 1, 0), v(1, 1, 0), v(1, 0, 0), v(0, 0, 0)),   # bottom (outer cover)
             (v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)), (v(1, 1, 0), v(0, 1, 0), v(0, 1, 1), v(1, 1, 1)),
             (v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)), (v(0, 1, 0), v(0, 0, 0), v(0, 0, 1), v(0, 1, 1))]
    if side < 0: faces = [f[::-1] for f in faces]
    # cover art: u from the hinge (0) to the fore-edge (1); for the left board after the flip this reads correctly
    uvs = [(x, y) for z in (0, 1) for y in (0, 1) for x in (0, 1)]
    return faces, [0, 1, 0, 0, 0, 0], uvs

LNY, LNS = 12, 64
def leaf_points(w, c, eps_rest, eps_land):
    """Bent leaf: integrate direction phi(s) from the gutter; w=0 lies on the right block, w=1 on the left."""
    pts = []; ds = W / LNS
    for j in range(LNY + 1):
        y = -H / 2 + H * j / LNY; yn = -y / (H / 2)          # near (camera-side) corner leads the curl
        lag = 1.05 * math.sin(math.pi * w) * (1 + 0.45 * yn)
        x, z = 0.0, ztop(0, c) + eps_rest + (eps_land - eps_rest) * w
        row = [(x, y, z)]
        for i in range(LNS):
            s = (i + 0.5) * ds; pr = math.atan(slope(s, c))
            phi = (1 - w) * pr + w * (math.pi - pr) - lag * (s / W) ** 1.25
            x += math.cos(phi) * ds; z += math.sin(phi) * ds; row.append((x, y, z))
        pts.extend(row)
    return pts
def leaf_topo():
    n = LNS + 1; faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(LNY) for i in range(LNS)]
    uvs = [(i / LNS, j / LNY) for j in range(LNY + 1) for i in range(n)]
    return faces, uvs

# objects
f, mi, uv = block_topo(1); BR = mesh_obj('blockR', block_verts(1, 0), f, uv, (M_RTOP, M_EDGE), mi)
f, mi, uv = block_topo(-1); BL = mesh_obj('blockL', block_verts(-1, 0), f, uv, (M_LTOP, M_EDGE), mi)
f, mi, uv = board_topo(1, M_BACK); BDR = mesh_obj('boardR', board_verts(1), f, uv, (M_CLOTH, M_BACK), mi, smooth=False)
f, mi, uv = board_topo(-1, M_COVER); BDL = mesh_obj('boardL', board_verts(-1), f, uv, (M_CLOTH, M_COVER), mi, smooth=False)
for o in (BDR, BDL):
    bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = 0.06; bv.segments = 3; bv.limit_method = 'ANGLE'
lf, luv = leaf_topo()
LEAVES = []
for k in range(4):
    o = mesh_obj(f'leaf{k}', leaf_points(0, 0, 0.004, 0.004), lf, luv, (M_LEAF[k],))
    LEAVES.append(o)   # single surface: Backfacing selects the verso artwork
SPN_S = 16
def spine_verts(psi):
    a = (0.0, 0.0); px, pz = 0.0, -ZP
    b = (px * math.cos(psi) + pz * math.sin(psi), ZP + (-px * math.sin(psi) + pz * math.cos(psi)))
    dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz) or 1e-6
    nx, nz = -dz / L, dx / L
    if nx > 0: nx, nz = -nx, -nz
    bulge = 0.22 * L
    out = []
    for y in (-HB / 2, HB / 2):
        for i in range(SPN_S + 1):
            t = i / SPN_S; k = 4 * t * (1 - t)
            out.append((a[0] + dx * t + nx * bulge * k, y, a[1] + dz * t + nz * bulge * k))
    return out
sf = [(i, i + 1, SPN_S + 2 + i, SPN_S + 1 + i) for i in range(SPN_S)]
suv = [(1 - (j), i / SPN_S) for j in (0, 1) for i in range(SPN_S + 1)]
SP = mesh_obj('spine', spine_verts(0.0001), sf, suv, (M_SPINE,))
sd = SP.modifiers.new('solid', 'SOLIDIFY'); sd.thickness = 0.08

# floor (shadow catcher) and lights
bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); floor = bpy.context.object; floor.is_shadow_catcher = True
def area(name, loc, size, energy, rot):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'DISK'; l.size = size; l.energy = energy
    o = bpy.data.objects.new(name, l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o
area('key', (-26, -14, 46), 34, 34000, (math.radians(18), math.radians(-30), 0))
area('rim', (24, 30, 26), 20, 6000, (math.radians(-55), math.radians(35), 0))

cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 70; cam_d.sensor_fit = 'HORIZONTAL'; cam_d.sensor_width = 36
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
target = bpy.data.objects.new('target', None); sc.collection.objects.link(target)
tr = cam.constraints.new('TRACK_TO'); tr.target = target; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
C0, T0 = (0.0, -46.0, 88.0), (0.0, 3.4, 0.6)       # open spread
C1, T1 = (0.0, -41.0, 55.0), (0.0, -1.8, 2.0)       # cover
def lerp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))

def rot_left(p, psi):
    x, y, z = p; rx, rz = x, z - ZP
    return (rx * math.cos(psi) + rz * math.sin(psi), y, ZP + (-rx * math.sin(psi) + rz * math.cos(psi)))

def apply(f):
    turns, c, psi, pres = state(f)
    set_verts(BR, block_verts(1, c))
    set_verts(BL, [rot_left(p, psi) for p in block_verts(-1, c)])
    set_verts(BDL, [rot_left(p, psi) for p in board_verts(-1)])
    set_verts(SP, spine_verts(max(psi, 1e-4)))
    started = sum(1 for t in turns if t > 0)
    RTOP_TEX.image = IM[f'p{min(5, started + 1)}R']
    for k, (o, w) in enumerate(zip(LEAVES, turns)):
        o.hide_render = w <= 0
        if w <= 0: continue
        pts = leaf_points(w, c, 0.006, 0.006 + 0.01 * (k + 1))
        if w >= 1: pts = [rot_left(p, psi) for p in pts]
        set_verts(o, pts)
    # whole book: slide so the closed book is centred, slight turn to present the cover
    close_t = psi / math.pi
    book.location = (-(W + OV) / 2 * close_t, 0, 0)
    book.rotation_euler = (0, 0, math.radians(-7) * pres)
    cam.location = lerp(C0, C1, pres); target.location = lerp(T0, T1, pres)

def frames_arg(s):
    out = []
    for part in s.split(','):
        a, _, b = part.partition('-'); out += list(range(int(a), int(b or a) + 1))
    return out
os.makedirs(OUT, exist_ok=True)
for f in frames_arg(args.get('frames', '0')):
    apply(f); sc.render.filepath = os.path.join(OUT, f'f_{f:04d}.png'); bpy.ops.render.render(write_still=True)
