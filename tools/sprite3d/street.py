"""거리 조각들을 굽는다: 건물 면 조각(1층·위층·옥상 난간, 왼쪽/오른쪽 면), 바닥 타일, 차, 소품.
건물 조각은 캐릭터처럼 '구역 번호 × 16 + 음영'으로 구워 게임에서 건물마다 색을 입힌다.
사용법: python3 street.py <출력폴더> [bld|ground|cars|props ...]"""
import sys, os, json, math, random, time
import bpy, bmesh, addon_utils
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
WHAT = sys.argv[2:] or ['bld', 'ground', 'cars', 'props']
TMP = f'/tmp/street_{os.getpid()}'; os.makedirs(TMP, exist_ok=True)
MPP = .034; SS = 2
T = 32 * MPP / math.sqrt(.5)          # 타일 한 변 (캐릭터 축척 m) ≈ 1.539
ZP = .866 / MPP                         # 높이 1m 당 화면 px
GPX, UPX, PPX = 100, 52, 20             # 1층 · 위층 · 난간 높이 (px)
G, U, PH = GPX / ZP, UPX / ZP, PPX / ZP
sc = bpy.context.scene; col = sc.collection
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.dither_intensity = 0
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
world = bpy.data.worlds.new('w'); sc.world = world
bgn = world.node_tree.nodes['Background']; bgn.inputs[0].default_value = (.5, .56, .68, 1); bgn.inputs[1].default_value = .65
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d); col.objects.link(cam); sc.camera = cam
ROT = Matrix.Rotation(math.radians(45), 3, 'Z') @ Matrix.Rotation(math.radians(60), 3, 'X')
UP = ROT @ Vector((0, 1, 0)); FWD = ROT @ Vector((0, 0, -1)); RIGHT = ROT @ Vector((1, 0, 0))
def frame(W, H, ax, ay, anchor=Vector((0, 0, 0))):
    """W×H 그림에서 anchor(세계 좌표)가 (ax, ay) 픽셀에 오도록 카메라를 둔다"""
    sc.render.resolution_x = W * SS; sc.render.resolution_y = H * SS
    cam_d.ortho_scale = max(W, H) * MPP
    off = UP * ((ay - H / 2) * MPP) - RIGHT * ((ax - W / 2) * MPP)
    cam.matrix_world = Matrix.Translation(anchor + off - FWD * 60) @ ROT.to_4x4()
def sun(direction, energy, color, angle):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = energy; d.color = color; d.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', d); col.objects.link(o)
    o.rotation_euler = Vector(direction).normalized().to_track_quat('-Z', 'Y').to_euler()
sun(-(-RIGHT * .75 + (-FWD) * .55 + Vector((0, 0, 1.1))), 3.4, (1, .96, .9), 4)
sun(-(RIGHT * .6 + FWD * .9 + Vector((0, 0, .6))), .9, (.75, .85, 1), 10)

def engine(kind, samples=12):
    if kind == 'cycles':
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = False
        sc.cycles.max_bounces = 3; sc.cycles.filter_width = 1.5
    else:
        sc.render.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading
        sh.light = 'FLAT'; sh.color_type = 'MATERIAL'; sh.show_shadows = False; sh.show_cavity = False; sh.show_object_outline = False
        sc.display.render_aa = 'OFF'

def srgb2lin(v): return ((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92
def hexlin(h): return tuple(srgb2lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))

# ───────── 재질 ─────────
BREG = {'void': 0, 'wall': 1, 'trim': 2, 'glass': 3, 'frame': 4, 'metal': 5, 'dark': 6, 'inside': 7, 'shutter': 8,
        'awnA': 9, 'awnB': 10, 'ac': 11, 'wood': 12, 'roof': 13, 'plant': 14, 'accent': 15}
_m = {}
def node_mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def rmat(region, rough=.8, metal=0., bump=None, albedo=.8, glossy=False):
    """구역 재질: 흰 바탕 + (선택) 결 무늬. 색은 게임에서 입힌다"""
    key = (region, rough, metal, bump, albedo)
    if key in _m: return _m[key]
    m, N, L, b = node_mat(region)
    b.inputs['Base Color'].default_value = (albedo, albedo, albedo, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if bump:
        tc = N.new('ShaderNodeTexCoord')
        if bump == 'plaster':
            nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6; nz.inputs['Detail'].default_value = 6
            L.new(tc.outputs['Object'], nz.inputs['Vector'])
            mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
            mix.inputs[6].default_value = (albedo * .82, albedo * .82, albedo * .82, 1); mix.inputs[7].default_value = (albedo, albedo, albedo, 1)
            L.new(nz.outputs['Fac'], mix.inputs[0]); L.new(mix.outputs[2], b.inputs['Base Color'])
            bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .2
            L.new(nz.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
        elif bump in ('ribs', 'ribsY'):
            w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Z'; w.inputs['Scale'].default_value = 7
            L.new(tc.outputs['Object'], w.inputs['Vector'])
            bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .7
            L.new(w.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
        elif bump == 'stripes':
            sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
            add = N.new('ShaderNodeMath'); add.operation = 'ADD'
            L.new(sep.outputs['X'], add.inputs[0]); L.new(sep.outputs['Y'], add.inputs[1])
            pp = N.new('ShaderNodeMath'); pp.operation = 'PINGPONG'; pp.inputs[1].default_value = .26
            L.new(add.outputs[0], pp.inputs[0])
            gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .13
            L.new(pp.outputs[0], gt.inputs[0])
            m['stripe_node'] = True
            m.node_tree.nodes['Principled BSDF']['stripe'] = 1
            # 줄무늬 구역은 id 패스에서 따로 칠한다 (아래 stripe_id)
            m['stripes'] = 1
    m['rid'] = BREG[region]
    _m[key] = m
    return m

def idc(v):
    v = srgb2lin(v / 255); return (v, v, v, 1)
def set_ids():
    for m in _m.values():
        m.diffuse_color = idc(int(m['rid']) * 16 + 8)

# ───────── 도형 ─────────
def box(x0, y0, z0, x1, y1, z1, m, bevel=.012, name='b'):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector(((x0 + x1) / 2 + v.co.x * abs(x1 - x0), (y0 + y1) / 2 + v.co.y * abs(y1 - y0), (z0 + z1) / 2 + v.co.z * abs(z1 - z0)))
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    if bevel: bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 1
    return o
def cyl(c, axis, length, r, m, seg=12):
    me = bpy.data.meshes.new('c'); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=length)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('c', me); col.objects.link(o); o.location = c
    if axis == 'X': o.rotation_euler = (0, math.pi / 2, 0)
    if axis == 'Y': o.rotation_euler = (math.pi / 2, 0, 0)
    for p in me.polygons: p.use_smooth = True
    return o
def sphere(c, r, m, sz=1.0):
    me = bpy.data.meshes.new('s'); bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('s', me); col.objects.link(o); o.location = c; o.scale = (1, 1, sz)
    for p in me.polygons: p.use_smooth = True
    return o
def slab(pts, m, thick=.03):
    me = bpy.data.meshes.new('s'); me.from_pydata([Vector(p) for p in pts], [], [list(range(len(pts)))]); me.materials.append(m)
    o = bpy.data.objects.new('s', me); col.objects.link(o)
    s = o.modifiers.new('so', 'SOLIDIFY'); s.thickness = thick
    return o
def clear():
    for o in list(col.objects):
        if o.type == 'MESH': bpy.data.objects.remove(o, do_unlink=True)

M = lambda: dict(
    wall=rmat('wall', .9, bump='plaster'), trim=rmat('trim', .85, bump='plaster'), glass=rmat('glass', .08, albedo=.5), frame=rmat('frame', .35, .6),
    metal=rmat('metal', .45, .6, albedo=.6), dark=rmat('dark', .9, albedo=.5), inside=rmat('inside', .8), shutter=rmat('shutter', .4, .5, bump='ribs'),
    awnA=rmat('awnA', .85), awnB=rmat('awnB', .85), ac=rmat('ac', .5), wood=rmat('wood', .7, bump='ribs'), roof=rmat('roof', .95, bump='plaster'),
    plant=rmat('plant', .8), accent=rmat('accent', .8))

# ───────── 면 조각: 정면 = -Y, 칸 = X 0..T, 높이 0..H ─────────
def bay_wall(m, H, t=.25):
    box(0, 0, 0, T, t, H, m['wall'], bevel=0)
def window(m, x0, x1, z0, z1, grille=False, sill=True, recess=.06):
    box(x0 - .05, -.025, z0 - .05, x1 + .05, .01, z1 + .05, m['frame'], bevel=.004)
    box(x0, -.035 + recess, z0, x1, recess, z1, m['glass'], bevel=0)
    box((x0 + x1) / 2 - .015, -.045, z0, (x0 + x1) / 2 + .015, -.02, z1, m['frame'], bevel=0)
    if sill: box(x0 - .08, -.1, z0 - .09, x1 + .08, .0, z0 - .03, m['trim'])
    if grille:
        n = int((x1 - x0) / .11)
        for k in range(n + 1):
            bx = x0 + (x1 - x0) * k / n
            box(bx - .01, -.15, z0 - .04, bx + .01, -.13, z1 + .04, m['metal'], bevel=0)
        for z in (z0 - .04, (z0 + z1) / 2, z1 + .04):
            box(x0 - .03, -.16, z - .012, x1 + .03, -.12, z + .012, m['metal'], bevel=0)

def mod_upper(kind, m):
    H = U
    bay_wall(m, H)
    box(0, -.06, H - .1, T, .0, H, m['trim'], bevel=.005)          # 층 띠
    if kind == 'grille': window(m, .28, T - .28, .55, 1.55, grille=True)
    elif kind == 'ac':
        window(m, .55, T - .2, .6, 1.55)
        box(.06, -.42, .12, .78, -.06, .58, m['ac']); cyl(Vector((.42, -.43, .35)), 'Y', .02, .17, m['dark'])
        box(.1, -.4, .08, .74, -.06, .12, m['metal'], bevel=0)
    elif kind == 'plain': window(m, .3, T - .3, .5, 1.6)
    elif kind == 'balcony':
        box(.12, -.02, .1, T - .12, .04, 1.85, m['glass'], bevel=0)
        box(.05, -.04, .05, .14, .02, 1.9, m['frame'], bevel=0); box(T - .14, -.04, .05, T - .05, .02, 1.9, m['frame'], bevel=0)
        box(0, -.85, -.02, T, 0, .1, m['trim'])
        for k in range(12):
            x = .05 + k * (T - .1) / 11
            box(x - .01, -.83, .1, x + .01, -.81, .95, m['metal'], bevel=0)
        box(0, -.86, .93, T, -.8, .98, m['metal'], bevel=0)
        cyl(Vector((.35, -.55, .27)), 'Z', .34, .12, m['accent']); sphere(Vector((.35, -.55, .6)), .22, m['plant'], .9)
        if random.random() < .5: box(T - .5, -.6, .1, T - .2, -.3, .55, m['accent'])
    elif kind == 'curtain':
        box(0, -.03, 0, T, .0, H, m['glass'], bevel=0)
        for x in (0.0, T / 2, T):
            box(x - .025, -.07, 0, x + .025, -.02, H, m['frame'], bevel=0)
        box(0, -.07, H - .12, T, -.02, H - .04, m['frame'], bevel=0); box(0, -.07, .9, T, -.04, .95, m['frame'], bevel=0)
    elif kind == 'wall':
        box(.6, -.02, 1.0, .95, .0, 1.25, m['metal'], bevel=0)
    return H

def mod_ground(kind, m):
    H = G
    bay_wall(m, H)
    fas = (H - .75, H - .1)
    box(0, -.12, H - .12, T, 0, H, m['trim'], bevel=.006)
    if kind == 'shop':
        box(0, -.12, 0, .16, 0, H - .1, m['trim'], bevel=.006)              # 기둥
        box(.16, -.01, 0, T, .5, H - .8, m['inside'], bevel=0)
        box(.16, -.06, H - 1.9, T, -.01, H - .8, m['shutter'], bevel=0)
        box(.16, -.18, H - .92, T, .0, H - .78, m['trim'])
        for k in range(2):
            x = .4 + k * .6
            box(x, .2, 0, x + .45, .45, .5 + random.random() * .9, m['accent'])
            box(x + .05, .3, H - 1.15, x + .35, .36, H - 1.1, m['awnB'], bevel=0)
        # 차양 (줄무늬)
        slab([(0, 0, H - .78), (T, 0, H - .78), (T, -1.0, H - 1.18), (0, -1.0, H - 1.18)], m['awnA'])
        for k in range(5):
            x = k * T / 5 + T / 10
            slab([(x - .07, -.001, H - .779), (x + .07, -.001, H - .779), (x + .07, -1.001, H - 1.179), (x - .07, -1.001, H - 1.179)], m['awnB'], thick=.031)
        box(0, -1.02, H - 1.32, T, -.98, H - 1.16, m['awnA'], bevel=0)
    elif kind == 'glass':
        box(0, -.12, 0, .12, 0, H - .1, m['trim'], bevel=.006)
        box(.12, -.01, 0, T, .5, H - .8, m['inside'], bevel=0)
        box(.12, -.04, .05, T, .0, H - .8, m['glass'], bevel=0)
        for x in (.12, T / 2 + .06, T):
            box(x - .03, -.08, 0, x + .03, -.03, H - .78, m['frame'], bevel=0)
        box(.12, -.08, H - .86, T, -.03, H - .78, m['frame'], bevel=0); box(.12, -.08, 0, T, -.03, .08, m['frame'], bevel=0)
        box(0, -.5, H - .78, T, 0, H - .7, m['trim'])
    elif kind == 'closed':
        box(0, -.12, 0, .16, 0, H - .1, m['trim'], bevel=.006)
        box(.16, -.06, 0, T, -.01, H - .8, m['shutter'], bevel=0)
        box(.16, -.18, H - .92, T, .0, H - .78, m['trim'])
    elif kind == 'wall':
        window(m, .35, T - .35, 1.1, 2.3, grille=True)
        box(0, -.05, 0, T, 0, .35, m['trim'], bevel=0)
    elif kind == 'lobby':
        box(0, -.01, 0, T, .6, H - .4, m['inside'], bevel=0)
        box(0, -.04, .05, T, 0, H - .4, m['glass'], bevel=0)
        for x in (0.0, T / 2, T):
            box(x - .03, -.08, 0, x + .03, -.03, H - .38, m['frame'], bevel=0)
        box(0, -1.3, H - .5, T, 0, H - .32, m['trim'])
    elif kind in ('wood', 'wooddoor'):
        box(0, -.03, 0, T, 0, H - .1, m['wood'], bevel=0)
        for x in (0.0, T):
            box(x - .06, -.1, 0, x + .06, 0, H - .1, m['dark'])
        box(0, -.14, H - .55, T, 0, H - .1, m['dark'])
        if kind == 'wooddoor':
            box(.35, -.06, 0, T - .35, -.02, 2.4, m['dark'], bevel=0)
            box(.42, -.08, .05, T - .42, -.05, 2.3, m['wood'], bevel=0)
            box(.55, -.1, 1.35, T - .55, -.07, 2.0, m['inside'], bevel=0)
            box(T - .55, -.14, 1.1, T - .48, -.08, 1.2, m['frame'], bevel=0)
        else:
            box(.3, -.05, 1.0, T - .3, -.01, 2.3, m['dark'], bevel=0)
            box(.36, -.07, 1.06, T - .36, -.04, 2.24, m['inside'], bevel=0)
            for x in (.36 + (T - .72) / 3, .36 + 2 * (T - .72) / 3):
                box(x - .015, -.09, 1.06, x + .015, -.05, 2.24, m['dark'], bevel=0)
    return H

def mod_top(kind, m):
    H = PH
    if kind == 'curtain':
        box(0, -.03, 0, T, .3, H, m['frame'], bevel=.005)
        box(0, -.05, H - .08, T, .3, H + .02, m['trim'], bevel=.005)
    else:
        box(0, -.03, 0, T, .25, H - .1, m['wall'], bevel=0)
        box(0, -.08, H - .1, T, .3, H, m['trim'], bevel=.008)
    return H

# ───────── 굽기 ─────────
def decode_ids(shade_png, id_png, lref=.8):
    a = np.asarray(Image.open(shade_png).convert('RGBA'), dtype=np.float32) / 255
    b = np.asarray(Image.open(id_png).convert('RGBA'))
    H, W = a.shape[0] // SS, a.shape[1] // SS
    lum = a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114
    rid = np.where(b[..., 3] > 127, np.clip(np.round((b[..., 0].astype(np.float32) - 8) / 16), 0, 15), -1).astype(np.int16)
    blk = lambda x: x.reshape(H, SS, W, SS).transpose(0, 2, 1, 3).reshape(H, W, SS * SS)
    L, A, R = blk(lum), blk(a[..., 3]), blk(rid)
    counts = np.stack([(R == k).sum(-1) for k in range(16)], -1)
    maj = counts.argmax(-1); has = counts.max(-1) > 0
    sel = R == maj[..., None]
    shade = (L * sel).sum(-1) / np.maximum(1, sel.sum(-1))
    opaque = has & (maj > 0) & (A.mean(-1) >= .5)
    lvl = np.clip(np.round(shade / lref * 11), 0, 15).astype(np.uint8)
    return np.where(opaque, maj.astype(np.uint8) * 16 + lvl, 0).astype(np.uint8), np.where(opaque, 255, 0).astype(np.uint8)

def color_decode(png):
    a = np.asarray(Image.open(png).convert('RGBA'), dtype=np.float32)
    H, W = a.shape[0] // SS, a.shape[1] // SS
    pre = a.copy(); pre[..., :3] *= a[..., 3:4] / 255
    blk = pre.reshape(H, SS, W, SS, 4).mean((1, 3))
    al = blk[..., 3]
    rgb = np.where(al[..., None] > 0, blk[..., :3] / np.maximum(al[..., None], 1e-3) * 255, 0)
    out = np.zeros((H, W, 4), np.uint8); out[..., :3] = np.clip(rgb, 0, 255); out[..., 3] = np.where(al >= 128, 255, 0)
    return out

def pack(name, items, mode):
    """items: [(key, arr, anchor_x, anchor_y)] arr = (H,W,2) LA 또는 (H,W,4) RGBA"""
    rects = []
    for key, arr, ax, ay in items:
        A = arr[..., -1]; ys, xs = np.nonzero(A)
        if not len(xs): continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rects.append((key, arr[y0:y1, x0:x1], int(x0 - ax), int(y0 - ay)))
    AW = 1024 if mode == 'RGBA' else 512
    x = y = rh = 0; pos = {}
    for key, a, ox, oy in sorted(rects, key=lambda r: -r[1].shape[0]):
        h, w = a.shape[:2]
        if x + w > AW: x = 0; y += rh + 1; rh = 0
        pos[key] = (x, y); x += w + 1; rh = max(rh, h)
    img = np.zeros((y + rh + 1, AW, 2 if mode == 'LA' else 4), np.uint8); meta = {}
    for key, a, ox, oy in rects:
        px, py = pos[key]; h, w = a.shape[:2]
        img[py:py + h, px:px + w] = a
        meta[key] = [px, py, w, h, ox, oy]
    Image.fromarray(img, mode).save(f'{OUT}/{name}.png', optimize=True)
    json.dump(meta, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':'))
    print(f'[street] {name}: {len(rects)} pieces, {img.shape[1]}x{img.shape[0]}', flush=True)

def bake_modules():
    random.seed(3)
    jobs = []
    for kind in ('shop', 'glass', 'closed', 'wall', 'lobby', 'wood', 'wooddoor'): jobs.append(('g-' + kind, mod_ground, kind, GPX))
    for kind in ('grille', 'ac', 'plain', 'balcony', 'curtain', 'wall'): jobs.append(('u-' + kind, mod_upper, kind, UPX))
    for kind in ('parapet', 'curtain'): jobs.append(('p-' + kind, mod_top, kind, PPX))
    items = []
    for key, fn, kind, hpx in jobs:
        for face in ('L', 'R'):
            clear(); m = M()
            random.seed(hash(key) % 1000)
            fn(kind, m)
            if face == 'R':
                bpy.context.view_layer.update()  # 새로 만든 물체의 위치·회전을 matrix_world에 반영 (안 하면 원점으로 돌아간다)
                for o in col.objects:
                    if o.type == 'MESH':
                        o.matrix_world = Matrix.Rotation(math.radians(90), 4, 'Z') @ o.matrix_world
            W, H = 112, hpx + 64
            ax = 56 if face == 'L' else 40; ay = hpx + 20
            frame(W, H, ax, ay)
            engine('cycles'); sc.render.filepath = f'{TMP}/{key}-{face}_s.png'; bpy.ops.render.render(write_still=True)
            engine('workbench'); set_ids(); sc.render.filepath = f'{TMP}/{key}-{face}_i.png'; bpy.ops.render.render(write_still=True)
            L, A = decode_ids(f'{TMP}/{key}-{face}_s.png', f'{TMP}/{key}-{face}_i.png')
            items.append((f'{key}-{face}', np.stack([L, A], -1), ax, ay))
    # 지붕 타일 (구역 = roof)
    for v in range(3):
        clear(); m = M()
        box(-T, -T * 2, -.2, T * 2, T, 0, m['roof'], bevel=0)
        for o in col.objects: o.location.x += v * 3.7
        frame(64, 32, 32, 0, Vector((v * 3.7, 0, 0)) + Vector((0, 0, 0)))
        # 타일 한 칸 = X 0..T, Y -T..0 → 화면 마름모 (위 꼭짓점 = (0,0,0))
        engine('cycles'); sc.render.filepath = f'{TMP}/roof{v}_s.png'; bpy.ops.render.render(write_still=True)
        engine('workbench'); set_ids(); sc.render.filepath = f'{TMP}/roof{v}_i.png'; bpy.ops.render.render(write_still=True)
        L, A = decode_ids(f'{TMP}/roof{v}_s.png', f'{TMP}/roof{v}_i.png')
        mask = diamond_mask()
        items.append((f'roof-{v}', np.stack([np.where(mask, L, 0), np.where(mask, 255, 0)], -1).astype(np.uint8), 32, 0))
    pack('bld', items, 'LA')

def diamond_mask(W=64, H=32):
    yy, xx = np.mgrid[0:H, 0:W] + .5
    return (np.abs(xx - W / 2) / (W / 2) + np.abs(yy - H / 2) / (H / 2)) <= 1.0

# ───────── 바닥 타일 (색 그대로) ─────────
def color_mat(name, base, kind='noise', scale=8, contrast=.15, rough=.9, extra=None):
    m, N, L, b = node_mat(name)
    tc = N.new('ShaderNodeTexCoord')
    c0 = hexlin(base)
    if kind == 'brick':
        br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = .02
        br.inputs['Color1'].default_value = (*c0, 1); br.inputs['Color2'].default_value = (*[x * .86 for x in c0], 1)
        br.inputs['Mortar'].default_value = (*[x * .55 for x in c0], 1); br.inputs['Bias'].default_value = 0
        L.new(tc.outputs['Object'], br.inputs['Vector'])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 30
        L.new(tc.outputs['Object'], nz.inputs['Vector'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .25
        L.new(br.outputs['Color'], mx.inputs[6]); L.new(nz.outputs['Color'], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .4
        L.new(br.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    else:
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 10
        L.new(tc.outputs['Object'], nz.inputs['Vector'])
        rp = N.new('ShaderNodeValToRGB')
        rp.color_ramp.elements[0].color = (*[x * (1 - contrast) for x in c0], 1); rp.color_ramp.elements[1].color = (*[min(1, x * (1 + contrast)) for x in c0], 1)
        L.new(nz.outputs['Fac'], rp.inputs['Fac']); L.new(rp.outputs['Color'], b.inputs['Base Color'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25
        L.new(nz.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rough
    if kind == 'water': b.inputs['Roughness'].default_value = .1
    return m

def bake_ground():
    engine('cycles', 24)
    defs = {
        'walk': ('#b4a896', 'brick', 3.2, .1), 'road': ('#55565b', 'noise', 14, .12), 'cross': ('#55565b', 'noise', 14, .12),
        'soi': ('#64625f', 'noise', 9, .16), 'median': ('#8c897f', 'noise', 10, .12), 'park': ('#587a3e', 'noise', 22, .25),
        'lot': ('#7d776d', 'noise', 6, .1), 'water': ('#3d6a7a', 'water', 4, .12), 'block': ('#4a453f', 'noise', 8, .15),
    }
    items = []
    for t, (base, kind, scale, ct) in defs.items():
        clear()
        m = color_mat(t, base, 'brick' if kind == 'brick' else 'noise', scale, ct)
        for v in range(4):
            ox = v * 7.3
            box(ox - T * 2, -T * 3, -.3, ox + T * 3, T * 2, 0, m, bevel=0)
            frame(64, 32, 32, 0, Vector((ox, 0, 0)))
            sc.render.filepath = f'{TMP}/g-{t}{v}.png'; bpy.ops.render.render(write_still=True)
            rgba = color_decode(f'{TMP}/g-{t}{v}.png')
            mask = diamond_mask(); rgba[..., 3] = np.where(mask, 255, 0)
            items.append((f'{t}-{v}', rgba, 32, 0))
            clear()
    pack('ground', items, 'RGBA')

# ───────── 차 (두 방향: +i 쪽 = se, -i 쪽 = nw) ─────────
def paint(name, hexcol, rough=.35, metal=.3, emit=0):
    m, N, L, b = node_mat(name)
    b.inputs['Base Color'].default_value = (*hexlin(hexcol), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k in ('Coat Weight',):
        if k in b.inputs and metal: b.inputs[k].default_value = .4
    if emit: b.inputs['Emission Color'].default_value = (*hexlin(hexcol), 1); b.inputs['Emission Strength'].default_value = emit
    return m

def car_body(Lc, Wc, Hb, body, cab_from, cab_to, cab_h, glass, roofm=None, taxi_sign=None):
    """차 길이 방향 = +X, 바닥 중심 = 원점"""
    tire, rim, dark, light, red = paint('tire', '#151515', .9, 0), paint('rim', '#9a9da2', .3, .8), paint('dk', '#1d1f22', .6, 0), paint('hl', '#fff4d0', .2, 0, 2), paint('tl', '#d0302a', .3, 0, 1)
    box(-Lc / 2, -Wc / 2, .22, Lc / 2, Wc / 2, Hb, body, bevel=.06)
    box(-Lc / 2 + .05, -Wc / 2 + .02, .14, Lc / 2 - .05, Wc / 2 - .02, .3, dark, bevel=.03)
    x0, x1 = -Lc / 2 + cab_from, -Lc / 2 + cab_to
    me = bpy.data.meshes.new('cab')
    ins = .1
    v = [(x0, -Wc / 2 + .04, Hb), (x1, -Wc / 2 + .04, Hb), (x1, Wc / 2 - .04, Hb), (x0, Wc / 2 - .04, Hb),
         (x0 + .35, -Wc / 2 + ins, Hb + cab_h), (x1 - .25, -Wc / 2 + ins, Hb + cab_h), (x1 - .25, Wc / 2 - ins, Hb + cab_h), (x0 + .35, Wc / 2 - ins, Hb + cab_h)]
    f = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    me.from_pydata(v, [], f); me.materials.append(glass); me.materials.append(roofm or body)
    o = bpy.data.objects.new('cab', me); col.objects.link(o)
    me.polygons[1].material_index = 1
    for k in (2, 4): pass
    for wx in (-Lc / 2 + .62, Lc / 2 - .62):
        for wy in (-Wc / 2 + .02, Wc / 2 - .02):
            cyl(Vector((wx, wy, .3)), 'Y', .2, .3, tire); cyl(Vector((wx, wy + (-.01 if wy < 0 else .01), .3)), 'Y', .21, .17, rim)
    for wy in (-Wc / 2 + .22, Wc / 2 - .22):
        box(Lc / 2 - .02, wy - .14, .5, Lc / 2 + .02, wy + .14, .62, light, bevel=0)
        box(-Lc / 2 - .02, wy - .14, .52, -Lc / 2 + .02, wy + .14, .62, red, bevel=0)
    if taxi_sign: box(-.2, -.25, Hb + cab_h, .2, .25, Hb + cab_h + .14, taxi_sign)

def prism(profile, y0, y1, m, bevel=.05, seg=3, name='p'):
    """옆모습(x, z) 다각형을 너비(y0~y1)로 밀어 낸 몸통 — 모서리를 둥글게 깎는다 (88차 차 다시 만들기)"""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    a = [bm.verts.new((x, y0, z)) for x, z in profile]; b = [bm.verts.new((x, y1, z)) for x, z in profile]
    n = len(profile)
    bm.faces.new(a[::-1]); bm.faces.new(b)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    if bevel:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = seg; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(25)
    return o

def wheels(xs, Wc, r=.31, w=.22, rim_col='#b8bcc2'):
    tire, rim, hub, well = paint('tire', '#141414', .9, 0), paint('rim', rim_col, .25, .85), paint('hub', '#5a5e64', .4, .6), paint('well', '#0c0c0e', 1, 0)
    for wx in xs:
        for side in (-1, 1):
            y = side * (Wc / 2 - .08)
            cyl(Vector((wx, side * (Wc / 2 + .004), r + .02)), 'Y', .012, r + .07, well, seg=20)   # 바퀴집 그늘
            cyl(Vector((wx, y, r)), 'Y', w, r, tire, seg=20)
            cyl(Vector((wx, y + side * (w / 2 + .002), r)), 'Y', .02, r * .62, rim, seg=16)
            cyl(Vector((wx, y + side * (w / 2 + .012), r)), 'Y', .01, r * .22, hub, seg=10)

def car88(Lc, Wc, body, low, cab, roofm=None, glass=None, hood_z=.82, bumper='#2a2c30', sign=None, mirrors=True, plate=True, seams=None, xs=None, wr=.31, rim='#b8bcc2', chrome=True, roof_rails=False):
    """88차 승용차: 아래 몸통(옆모습) · 유리 실내 · 지붕판 · 기둥 · 범퍼 · 등 · 번호판 · 거울 · 문틈 · 바퀴집.
    low: 아래 몸통 옆모습 [(x, z)…] · cab: 유리 실내 옆모습 (안쪽으로 조금 들인다)"""
    glass = glass or paint('glass', '#24303c', .05, .2)
    dark, bump, hl, tl, white, chr_ = paint('dk', '#16181b', .7, 0), paint('bump', bumper, .55, .2), paint('hl', '#fff6dc', .15, 0, 2.2), paint('tl', '#d82a26', .3, 0, 1.2), paint('plate', '#f2f0e8', .6, 0), paint('chr', '#c8ccd2', .2, .9)
    hw = Wc / 2
    prism(low, -hw, hw, body, .07, 3, 'low')
    cw = hw - .09
    prism(cab, -cw, cw, glass, .05, 2, 'cab')
    # 지붕판: 유리 실내 맨 위를 차체 색으로 덮는다
    top = max(z for _, z in cab); xs_top = [x for x, z in cab if z >= top - .06]
    rx0, rx1 = min(xs_top), max(xs_top)
    prism([(rx0 - .02, top - .04), (rx1 + .02, top - .04), (rx1 - .02, top + .03), (rx0 + .02, top + .03)], -cw - .015, cw + .015, roofm or body, .03, 2, 'roof')
    # 기둥 (B · C): 옆 유리 위에 차체 색 띠
    base = min(z for _, z in cab)
    bx = (rx0 + rx1) / 2 - .05
    for side in (-1, 1):
        y0, y1 = (side * cw - .012, side * cw + .012) if side > 0 else (side * cw - .012, side * cw + .012)
        box(bx - .05, y0, base, bx + .05, y1, top, roofm or body, bevel=0)
        # 창 아래 크롬 띠
        if chrome: box(min(x for x, _ in cab) + .1, side * (hw + .004) - .006, base - .015, max(x for x, _ in cab) - .1, side * (hw + .004) + .006, base + .005, chr_, bevel=0)
    # 범퍼 · 그릴 · 등
    xf, xr = Lc / 2, -Lc / 2
    box(xf - .06, -hw + .03, .2, xf + .06, hw - .03, .42, bump, bevel=.03)
    box(xr - .06, -hw + .03, .2, xr + .06, hw - .03, .42, bump, bevel=.03)
    box(xf - .01, -.36, .46, xf + .03, .36, .6, dark, bevel=.01)                     # 그릴
    for side in (-1, 1):
        y = side * (hw - .2)
        box(xf - .02, y - .17, .5, xf + .035, y + .17, .62, hl, bevel=.01)             # 앞등
        box(xr - .035, y - .2, .52, xr + .02, y + .2, .64, tl, bevel=.01)              # 뒷등
    if plate:
        box(xf + .055, -.17, .26, xf + .075, .17, .37, white, bevel=0); box(xf + .07, -.12, .3, xf + .08, .12, .33, dark, bevel=0)
        box(xr - .075, -.17, .44, xr - .055, .17, .55, white, bevel=0); box(xr - .08, -.12, .48, xr - .07, .12, .51, dark, bevel=0)
    # 문틈 · 손잡이 · 옆 거울
    for side in (-1, 1):
        y = side * (hw + .003)
        for sx in (seams or []):
            box(sx - .008, y - .004, .32, sx + .008, y + .004, hood_z - .04, dark, bevel=0)
            box(sx - .2, y - .01, hood_z - .16, sx - .1, y + .01, hood_z - .12, chr_, bevel=0)
        box(.25 - Lc / 2 + .2, side * (hw + .002) - .004, .3, Lc / 2 - .25, side * (hw + .002) + .004, .34, dark, bevel=0)   # 문턱
        if mirrors:
            fx = max(x for x, _ in cab) - .2
            box(fx - .12, side * hw, base + .02, fx + .02, side * (hw + .14), base + .13, body, bevel=.02)
    if sign: box(-.2, -.26, top + .03, .2, .26, top + .2, sign, bevel=.02)
    if roof_rails:
        for side in (-1, 1): box(rx0 + .05, side * (cw - .1) - .03, top + .03, rx1 - .05, side * (cw - .1) + .03, top + .09, dark, bevel=.01)
    wheels(xs or (Lc / 2 - .72, -Lc / 2 + .72), Wc, wr, rim_col=rim)

def vehicle(model):
    glass = paint('glass', '#24303c', .05, .2)
    busy = model == 'taxi-paris-busy'   # 170차: 손님을 태운 파리 택시 — 지붕 불이 빨강 (빈 차는 초록)
    if busy: model = 'taxi-paris'
    if model.startswith('sedan') or model.startswith('taxi'):
        col_ = {'sedan-white': '#ecebe6', 'sedan-black': '#1c1f24', 'sedan-silver': '#aeb2b8', 'sedan-red': '#a82a28', 'sedan-blue': '#2c4c7c',
                'taxi-pink': '#e0569c', 'taxi-green': '#6ab43a', 'taxi-seoul': '#e8823a', 'taxi-hk': '#c4211c', 'taxi-paris': '#1c1f24', 'taxi-nyc': '#f2c21a', 'taxi-dubai': '#eee4c6'}[model]
        body = paint('body', col_, .3, .45)
        # 113차 홍콩 택시: 빨간 몸통 · 은빛 지붕
        roofm = paint('top', '#ecd23a', .3, .4) if model == 'taxi-green' else paint('top', '#cfd2d6', .25, .6) if model == 'taxi-hk' else paint('top', '#c8102e', .3, .45) if model == 'taxi-dubai' else None  # 230차 두바이 택시: 크림빛 몸통 · 붉은 지붕
        sign = paint('sign', '#eef2f4', .35, 0, 1.0) if model == 'taxi-paris' else paint('sign', '#f8f2d4', .4, 0, .8) if model.startswith('taxi') else None  # 164차 파리 택시: 검은 차 · 흰 표시등
        low = [(-1.78, .24), (1.8, .24), (1.82, .62), (1.6, .76), (.95, .84), (-1.2, .86), (-1.74, .82), (-1.82, .66)]
        cab = [(-1.18, .84), (.92, .84), (.32, 1.33), (-.66, 1.33)]
        car88(3.6, 1.56, body, low, cab, roofm, glass, seams=[-.18, .62], sign=sign)
        if model == 'taxi-paris':  # 표시등 앞의 초록 빈차 불 · 옆구리 은빛 몰딩 (170차: 손님이 타면 빨강)
            gl = paint('busy', '#ff3a2e', .2, 0, 2.4) if busy else paint('free', '#3ae06a', .2, 0, 2.4)
            box(.16, -.12, 1.4, .23, .12, 1.5, gl, bevel=0)
            mo = paint('mold', '#b8bcc2', .2, .9)
            for side in (-1, 1): box(-1.6, side * .785 - .004, .52, 1.6, side * .785 + .004, .56, mo, bevel=0)
        if model == 'taxi-nyc':  # 187차 뉴욕 옐로캡: 노란 몸통 · 옆구리 검은 줄 · 지붕 표시등 (흰 바탕)
            st = paint('st', '#161616', .5, .1)
            for side in (-1, 1): box(-1.7, side * .785 - .004, .56, 1.72, side * .785 + .004, .62, st, bevel=0)
            for side in (-1, 1): box(-.2, side * .785 - .005, .66, .5, side * .785 + .005, .78, paint('lg', '#1a1a1a', .5, .1), bevel=0)
        if model == 'taxi-green':  # 초록 · 노랑 두 색 택시: 창 아래 노란 띠
            y = paint('top', '#ecd23a', .3, .4)
            for side in (-1, 1): box(-1.7, side * .785 - .004, .7, 1.65, side * .785 + .004, .8, y, bevel=0)
    elif model.startswith('super'):   # 230차 두바이 슈퍼카: 낮고 넓은 쐐기꼴 · 큰 휠 · 옆구리 공기 흡입구 (주황 · 연두 · 금빛)
        col_ = {'super-orange': '#f0700a', 'super-lime': '#a8d20e', 'super-gold': '#d4a830'}[model]
        body = paint('body', col_, .2, .55)
        low = [(-2.22, .2), (2.26, .2), (2.32, .42), (2.05, .58), (1.25, .7), (-1.9, .78), (-2.26, .62)]
        cab = [(-1.0, .74), (.95, .7), (.28, 1.1), (-.58, 1.12)]
        car88(4.5, 1.94, body, low, cab, None, glass, hood_z=.7, seams=[-.2], xs=(2.25 - .78, -2.25 + .82), wr=.34, rim='#2a2c30', mirrors=True, plate=False)
        dk = paint('dk', '#141516', .5, .2)
        for side in (-1, 1): box(-1.2, side * .975 - .012, .34, -.45, side * .975 + .012, .6, dk, bevel=0)   # 옆구리 흡입구
        box(-2.28, -.7, .4, -2.2, .7, .5, paint('tl', '#d82a26', .3, 0, 1.4), bevel=0)   # 뒤 등 띠
        box(-2.0, -.85, .78, -1.7, .85, .82, dk, bevel=0)   # 뒤 날개
    elif model.startswith('hatch'):
        col_ = {'hatch-yellow': '#e8c22a', 'hatch-white': '#efeee8', 'hatch-mint': '#8ad0b8'}[model]
        body = paint('body', col_, .3, .45)
        low = [(-1.55, .24), (1.6, .24), (1.62, .6), (1.4, .74), (.85, .82), (-1.5, .86), (-1.58, .7)]
        cab = [(-1.5, .84), (.82, .84), (.22, 1.36), (-1.36, 1.38)]
        car88(3.2, 1.5, body, low, cab, None, glass, seams=[-.1], xs=(1.6 - .66, -1.6 + .66), wr=.29)
    elif model.startswith('suv'):
        col_ = {'suv-black': '#22252a', 'suv-white': '#ecebe6', 'suv-grey': '#6a6e74'}[model]
        body = paint('body', col_, .3, .45)
        low = [(-1.92, .3), (1.94, .3), (1.96, .74), (1.74, .96), (1.05, 1.02), (-1.88, 1.04), (-1.96, .82)]
        cab = [(-1.86, 1.0), (1.02, 1.0), (.55, 1.62), (-1.76, 1.64)]
        car88(3.9, 1.66, body, low, cab, None, glass, hood_z=1.0, seams=[-.5, .45], xs=(1.95 - .78, -1.95 + .78), wr=.37, roof_rails=True, rim='#8a8e96')
        for side in (-1, 1): box(-1.7, side * .835 - .01, .28, 1.7, side * .835 + .01, .4, paint('dk', '#16181b', .7, 0), bevel=0)   # 바퀴 사이 검은 덧판
    elif model.startswith('van'):
        body = paint('body', '#eeede8', .35, .3)
        low = [(-2.1, .28), (2.1, .28), (2.12, .7), (1.9, .92), (-2.1, .96)]
        cab = [(-2.08, .94), (1.85, .94), (1.35, 1.95), (-2.06, 1.96)]
        car88(4.2, 1.7, body, low, cab, None, glass, hood_z=.95, seams=[.9], xs=(2.1 - .8, -2.1 + .8), wr=.34, chrome=False)
        # 짐칸 옆면: 유리 대신 차체 (뒤 2/3) + 파란 띠
        for side in (-1, 1):
            box(-2.04, side * .762 - .015, .95, .55, side * .762 + .015, 1.93, body, bevel=0)
            box(-2.04, side * .855 - .006, .62, 1.9, side * .855 + .006, .7, paint('st', '#2a64b8', .4, .2), bevel=0)
    elif model == 'pickup':
        body = paint('body', '#c9c6be', .3, .45)
        low = [(-2.0, .3), (1.95, .3), (1.98, .72), (1.76, .9), (1.05, .96), (-.35, .98), (-.35, .9), (-2.0, .9)]
        cab = [(-.4, .96), (1.02, .96), (.55, 1.52), (-.36, 1.54)]
        car88(3.95, 1.62, body, low, cab, None, glass, hood_z=.96, seams=[.45], xs=(1.95 - .74, -2.0 + .78), wr=.34, rim='#9aa0a8')
        dark = paint('dk', '#2a2c30', .8, 0)
        box(-1.98, -.74, .9, -.45, .74, .94, dark, bevel=0)                                    # 짐칸 바닥
        for side in (-1, 1): box(-2.0, side * .81 - .04, .9, -.38, side * .81 + .04, 1.18, body, bevel=.02)   # 짐칸 벽
        box(-2.02, -.81, .9, -1.96, .81, 1.18, body, bevel=.02)                                # 뒷문
        box(-.46, -.8, .9, -.4, .8, 1.18, body, bevel=.02)
    elif model == 'tuktuk':
        body = paint('body', '#2b62b0', .35, .4); trim = paint('trim', '#e8c43a', .35, .5); seat = paint('seat', '#8a2a26', .7, 0); dark = paint('dk', '#1d1f22', .6, 0)
        chr_ = paint('chr', '#c8ccd2', .2, .9); tire = paint('tire', '#151515', .9, 0); hl = paint('hl', '#fff6dc', .15, 0, 2.2); roof = paint('roof', '#1c3e7a', .5, .1)
        vest = paint('vest', '#3a5a9a', .8, 0); skin = paint('skin', '#b88462', .6, 0)
        prism([(-1.05, .3), (.75, .3), (.8, .55), (.7, .64), (-1.05, .64)], -.66, .66, body, .05, 2, 'tb')
        prism([(.7, .3), (1.38, .3), (1.42, .5), (1.2, .78), (.7, .78)], -.32, .32, body, .05, 2, 'tf')
        for side in (-1, 1): box(-1.0, side * .665 - .006, .5, .72, side * .665 + .006, .56, chr_, bevel=0)
        box(-.98, -.56, .64, -.3, .56, .82, seat); box(-1.0, -.56, .82, -.9, .56, 1.12, seat)
        for x in (-1.0, .64):
            for y in (-.63, .63): box(x - .025, y - .025, .62, x + .025, y + .025, 1.74, chr_, bevel=0)
        prism([(-1.14, 1.72), (.86, 1.72), (.8, 1.86), (-1.08, 1.88)], -.74, .74, roof, .05, 2, 'troof')
        box(-1.15, -.75, 1.66, .87, .75, 1.73, trim, bevel=0)
        box(.6, -.6, .95, .66, .6, 1.66, glass, bevel=0)
        box(1.38, -.1, .52, 1.43, .1, .62, hl, bevel=0)
        box(.95, -.34, 1.0, 1.02, .34, 1.04, dark, bevel=0)                    # 핸들
        box(.45, -.18, .64, .85, .18, 1.25, vest, bevel=.06); sphere(Vector((.66, 0, 1.4)), .12, skin)   # 기사
        for (x, y) in ((-.7, -.64), (-.7, .64), (1.18, 0)): cyl(Vector((x, y, .25)), 'Y', .14, .25, tire); cyl(Vector((x, y + (.08 if y >= 0 else -.08), .25)), 'Y', .02, .14, chr_)
    elif model == 'moto':
        # 오토바이 택시: 바퀴 두 개, 가는 차체, 주황 조끼 기사
        body = paint('body', '#a12a2a'); dark = paint('dk', '#1d1f22', .6, 0); tire = paint('tire', '#151515', .9, 0); chrome = paint('chr', '#b8bcc2', .25, .9)
        vest = paint('vest', '#e8732a', .8, 0); skin = paint('skin', '#b88462', .6, 0); pants = paint('pants', '#2a2e38', .8, 0); helm = paint('helm', '#e9e7e2', .3, .1); shirt = paint('shirt', '#3a4a6a', .8, 0)
        for x in (.72, -.72):
            cyl(Vector((x, 0, .3)), 'Y', .09, .3, tire); cyl(Vector((x, 0, .3)), 'Y', .1, .13, chrome)
        box(-.55, -.11, .42, .5, .11, .62, body, bevel=.05)            # 차체
        box(-.75, -.12, .62, .1, .12, .7, dark, bevel=.04)              # 안장
        box(-.95, -.08, .45, -.6, .08, .55, dark, bevel=.02)            # 뒤 짐받이
        box(.55, -.05, .3, .62, .05, .95, chrome, bevel=0)              # 앞 포크
        box(.52, -.34, .95, .6, .34, 1.0, dark, bevel=0)                # 핸들
        box(.5, -.1, .72, .66, .1, .9, body, bevel=.03)                 # 앞 덮개
        box(.66, -.06, .78, .7, .06, .86, paint('hl', '#fff4d0', .2, 0, 2), bevel=0)
        # 기사: 앉은 자세
        box(-.42, -.2, .72, .05, .2, 1.32, vest, bevel=.07)
        box(-.38, -.18, 1.0, .02, .18, 1.3, shirt, bevel=.05)
        box(-.4, -.21, .9, .04, .21, 1.25, vest, bevel=.06)
        sphere(Vector((-.15, 0, 1.5)), .15, helm); sphere(Vector((-.12, 0, 1.45)), .1, skin)
        for y in (-.15, .15):
            box(-.3, y - .07, .66, .25, y + .07, .8, pants, bevel=.03)      # 허벅지
            box(.15, y - .06, .3, .27, y + .06, .76, pants, bevel=.03)      # 정강이
            box(-.05, y * 1.4 - .045, 1.12, .56, y * 1.4 + .045, 1.2, vest, bevel=.02)   # 팔
            sphere(Vector((.56, y * 2.2, .98)), .045, skin)
    elif model == 'bus-tour':
        # 164차 파리 2층 관광버스: 지붕 없는 위층 · 남색 아래층 · 크림빛 위층 난간 벽 · 금빛 띠 · 붉은 좌석 줄 · 앉은 관광객 몇 (상표 없이)
        navy = paint('body', '#1e2e5a', .35, .3); cream = paint('st', '#efe8d6', .4, .2); gold = paint('st2', '#d8a83a', .3, .5); seat = paint('seat', '#b8342c', .6, 0)
        dark = paint('dk', '#16181b', .7, 0); dest = paint('dest', '#ffb43a', .3, 0, 1.6); hl = paint('hl', '#fff6dc', .15, 0, 2.2); tl = paint('tl', '#d82a26', .3, 0, 1.2)
        prism([(-3.6, .34), (3.6, .34), (3.66, .9), (3.64, 2.5), (-3.62, 2.5)], -.96, .96, navy, .09, 3, 'bus')
        box(-3.64, -.975, .5, 3.64, .975, .7, cream, bevel=0)
        box(-3.64, -.975, 2.18, 3.64, .975, 2.34, gold, bevel=0)
        for x in range(6): box(-3.15 + x * 1.02, -.985, 1.05, -2.3 + x * 1.02, .985, 2.02, glass, bevel=0)
        box(3.58, -.86, 1.0, 3.67, .86, 2.08, glass, bevel=0)               # 아래층 앞 유리
        box(3.6, -.7, 2.12, 3.68, .7, 2.42, dest, bevel=0)                  # 행선지 판
        box(-3.6, -.96, 2.5, 3.62, .96, 2.56, cream, bevel=0)               # 위층 바닥
        for side in (-1, 1):
            box(-3.6, side * .96 - .05, 2.56, 3.6, side * .96 + .05, 3.28, cream, bevel=.02)   # 위층 난간 벽
            box(-3.6, side * .96 - .03, 3.28, 3.6, side * .96 + .03, 3.34, dark, bevel=0)      # 손잡이
            box(2.6, side * .985 - .01, .4, 3.2, side * .985 + .01, 2.02, dark, bevel=0)       # 앞문
            box(-.3, side * .985 - .01, .4, .3, side * .985 + .01, 2.02, dark, bevel=0)        # 가운데 문
            box(3.62, side * .62 - .14, .5, 3.68, side * .62 + .14, .66, hl, bevel=0)
            box(-3.68, side * .7 - .12, .6, -3.62, side * .7 + .12, .9, tl, bevel=0)
        box(-3.62, -.96, 2.56, -3.5, .96, 3.28, cream, bevel=.02)            # 뒤 벽
        box(3.5, -.96, 2.56, 3.62, .96, 3.05, cream, bevel=.02)              # 앞 벽
        box(3.52, -.9, 3.05, 3.58, .9, 3.6, glass, bevel=0)                  # 위층 앞 바람막이
        random.seed(164)
        skins, shirts = ['#f0c8a2', '#d29f72', '#9c6844', '#f0c8a2'], ['#c83a3a', '#2a6ad0', '#f2f0ea', '#e8c22a', '#3a9a5a', '#7a4ab8']
        for k in range(9):
            x = -2.95 + k * .64
            for y in (-.5, .5):
                box(x, y - .3, 2.56, x + .34, y + .3, 2.8, seat, bevel=.02)
                box(x - .02, y - .3, 2.8, x + .06, y + .3, 3.06, seat, bevel=.02)
                if random.random() < .3:
                    box(x + .06, y - .17, 2.8, x + .3, y + .17, 3.18, paint(f'sh{k}{y}', random.choice(shirts), .7, 0), bevel=.03)
                    sphere(Vector((x + .18, y, 3.32)), .13, paint(f'sk{k}{y}', random.choice(skins), .6, 0))
        wheels((2.35, -2.35), 1.9, .44, .3, rim_col='#9aa0a8')
    elif model == 'bus-hk':
        # 113차 홍콩 2층 버스: 크림색 몸통 · 빨간 띠 둘 · 위아래 두 줄 창 · 앞 위층 큰 창 · 행선지 판
        body = paint('body', '#efece2', .35, .3); red = paint('st', '#c4302a', .4, .2); navy = paint('st2', '#22407a', .4, .2)
        dark = paint('dk', '#16181b', .7, 0); dest = paint('dest', '#ffb43a', .3, 0, 1.6); hl = paint('hl', '#fff6dc', .15, 0, 2.2); tl = paint('tl', '#d82a26', .3, 0, 1.2)
        prism([(-3.6, .34), (3.6, .34), (3.66, .9), (3.64, 3.86), (3.48, 4.0), (-3.54, 4.0), (-3.62, 3.86)], -.96, .96, body, .09, 3, 'bus')
        box(-3.64, -.975, .5, 3.64, .975, .74, navy, bevel=0)
        box(-3.64, -.975, 2.1, 3.64, .975, 2.42, red, bevel=0)
        for x in range(6): box(-3.15 + x * 1.02, -.985, 1.2, -2.3 + x * 1.02, .985, 2.0, glass, bevel=0)
        for x in range(7): box(-3.38 + x * .99, -.985, 2.58, -2.56 + x * .99, .985, 3.55, glass, bevel=0)
        box(3.58, -.86, 1.0, 3.67, .86, 2.02, glass, bevel=0)              # 아래층 앞 유리
        box(3.56, -.88, 2.56, 3.66, .88, 3.6, glass, bevel=0)              # 위층 앞 창
        box(3.6, -.7, 2.12, 3.68, .7, 2.44, dest, bevel=0)                  # 행선지 판
        box(-3.67, -.6, 2.7, -3.6, .6, 3.4, glass, bevel=0)                 # 뒤 위층 창
        for side in (-1, 1):
            box(2.6, side * .985 - .01, .4, 3.2, side * .985 + .01, 2.0, dark, bevel=0)   # 앞문
            box(-.3, side * .985 - .01, .4, .3, side * .985 + .01, 2.0, dark, bevel=0)    # 가운데 문
            box(3.62, side * .62 - .14, .5, 3.68, side * .62 + .14, .66, hl, bevel=0)
            box(-3.68, side * .7 - .12, .6, -3.62, side * .7 + .12, .9, tl, bevel=0)
        box(-1.6, -.42, 4.0, .4, .42, 4.12, dark, bevel=.02)                # 지붕 냉방기
        wheels((2.35, -2.35), 1.9, .44, .3, rim_col='#9aa0a8')
    elif model.startswith('bus'):
        blue = model == 'bus-blue'
        body = paint('body', '#2a6ad0' if blue else '#e2dccc', .35, .3); stripe = paint('st', '#f2f0ea' if blue else '#b8342c', .4, .2)
        dark = paint('dk', '#16181b', .7, 0); dest = paint('dest', '#ffb43a', .3, 0, 1.6); hl = paint('hl', '#fff6dc', .15, 0, 2.2); tl = paint('tl', '#d82a26', .3, 0, 1.2)
        prism([(-3.6, .34), (3.6, .34), (3.66, .9), (3.62, 2.5), (3.5, 2.62), (-3.56, 2.62), (-3.62, 2.5)], -.96, .96, body, .09, 3, 'bus')
        box(-3.64, -.975, .78, 3.64, .975, 1.02, stripe, bevel=0)
        for x in range(6):
            box(-3.15 + x * 1.02, -.985, 1.36, -2.3 + x * 1.02, .985, 2.3, glass, bevel=0)
        box(3.58, -.86, 1.12, 3.67, .86, 2.36, glass, bevel=0)            # 앞 유리
        box(3.6, -.7, 2.38, 3.68, .7, 2.56, dest, bevel=0)                  # 행선지 판
        box(-3.67, -.6, 1.6, -3.6, .6, 2.3, glass, bevel=0)                 # 뒤 유리
        for side in (-1, 1):
            box(2.6, side * .985 - .01, .4, 3.2, side * .985 + .01, 2.3, dark, bevel=0)   # 앞문
            box(-.3, side * .985 - .01, .4, .3, side * .985 + .01, 2.3, dark, bevel=0)    # 가운데 문
            box(3.62, side * .62 - .14, .5, 3.68, side * .62 + .14, .66, hl, bevel=0)
            box(-3.68, side * .7 - .12, .6, -3.62, side * .7 + .12, .9, tl, bevel=0)
        box(-1.2, -.4, 2.62, .6, .4, 2.78, dark, bevel=.02)                 # 지붕 냉방기
        wheels((2.35, -2.35), 1.9, .44, .3, rim_col='#9aa0a8')

def bake_cars(only=None):
    engine('cycles', 24)
    models = only or ['sedan-white', 'sedan-black', 'sedan-silver', 'sedan-red', 'sedan-blue', 'taxi-pink', 'taxi-green', 'taxi-seoul', 'hatch-yellow', 'hatch-white', 'hatch-mint', 'suv-black', 'suv-white', 'van-white', 'pickup', 'tuktuk', 'moto', 'bus', 'bus-blue', 'taxi-hk', 'bus-hk']  # 88차: 차를 다시 만들고 (해치백 · SUV · 승합차 · 서울 택시 · 파란 버스) 더했다 · 113차 홍콩 택시 · 2층 버스
    items = []
    for mdl in models:
        for d, ang in (('se', 0), ('nw', 180)):
            clear(); vehicle(mdl)
            bpy.context.view_layer.update()  # 바퀴(원기둥) 회전·머리(구) 위치가 사라지지 않게
            for o in col.objects:
                if o.type == 'MESH': o.matrix_world = Matrix.Rotation(math.radians(ang), 4, 'Z') @ o.matrix_world
            ay = 150 if mdl.startswith('bus') else 100
            if mdl.startswith('bus'): frame(208, 200, 104, 150)  # 2층 버스는 키가 커서 그림을 위로 늘린다 · 113차: 1층 버스도 뒤 지붕 모서리가 잘려 있었다
            else: frame(208, 150, 104, 100)
            sc.render.filepath = f'{TMP}/{mdl}-{d}.png'; bpy.ops.render.render(write_still=True)
            items.append((f'{mdl}-{d}', color_decode(f'{TMP}/{mdl}-{d}.png'), 104, ay))  # 164차: 버스 기준점도 실제 바닥(150)으로 (전엔 100으로 적어 화면에서 50px 아래로 그려졌다)
    if only:  # 164차: 바뀐 차만 구워 기존 그림판에 끼운다 (나머지는 그대로)
        old = np.asarray(Image.open(f'{OUT}/cars.png').convert('RGBA')); meta = json.load(open(f'{OUT}/cars.json'))
        have = {k for k, *_ in items}
        for k, (x, y, w, h, ox, oy) in meta.items():
            if k in have: continue
            fix = 50 if k.startswith('bus') and FIXBUS else 0
            items.append((k, old[y:y + h, x:x + w].copy(), -ox, -oy + fix))
    pack('cars', items, 'RGBA')

# ───────── 소품 ─────────
def bake_props():
    engine('cycles', 24)
    items = []
    # 나무 (비 오는 나라의 넓은 잎 나무)
    for v in range(3):
        clear(); random.seed(10 + v)
        bark, leaf, leaf2 = paint('bark', '#5d4532', .9, 0), paint('leaf', '#3f6e34', .8, 0), paint('leaf2', '#557f3c', .8, 0)
        cyl(Vector((0, 0, 1.3)), 'Z', 2.6, .13, bark)
        for k in range(3):
            a = k * 2.1 + v
            o = cyl(Vector((math.cos(a) * .35, math.sin(a) * .35, 2.5)), 'Z', 1.1, .06, bark); o.rotation_euler = (math.cos(a) * .5, math.sin(a) * .5, 0)
        for k in range(14):
            a = random.random() * 6.28; r = random.random() * 1.2
            sphere(Vector((math.cos(a) * r, math.sin(a) * r, 3.0 + random.random() * 1.1)), .55 + random.random() * .35, leaf if k % 3 else leaf2, .7)
        frame(144, 200, 72, 180); sc.render.filepath = f'{TMP}/tree{v}.png'; bpy.ops.render.render(write_still=True)
        items.append((f'tree-{v}', color_decode(f'{TMP}/tree{v}.png'), 72, 180))
    # 가로등
    clear(); pole, lampm = paint('pole', '#4a4e54', .5, .6), paint('lamp', '#fff3d0', .2, 0, 3)
    cyl(Vector((0, 0, 2.6)), 'Z', 5.2, .06, pole); box(-.05, -.05, 5.1, .05, .9, 5.18, pole, bevel=0)
    box(-.12, .75, 4.98, .12, 1.15, 5.12, pole); box(-.1, .8, 4.95, .1, 1.1, 4.99, lampm, bevel=0)
    frame(96, 200, 48, 186); sc.render.filepath = f'{TMP}/lamp.png'; bpy.ops.render.render(write_still=True)
    items.append(('lamp-0', color_decode(f'{TMP}/lamp.png'), 48, 186))
    # BTS 기둥 (윗부분 받침까지)
    clear(); conc = color_mat('conc', '#a39f96', 'noise', 4, .08)
    box(-.55, -.55, 0, .55, .55, 6.5, conc, bevel=.04)
    box(-1.6, -.75, 6.5, 1.6, .75, 7.4, conc, bevel=.05)
    box(-.75, -.75, 0, .75, .75, .25, conc, bevel=.02)
    frame(160, 280, 80, 250); sc.render.filepath = f'{TMP}/pillar.png'; bpy.ops.render.render(write_still=True)
    items.append(('pillar-0', color_decode(f'{TMP}/pillar.png'), 80, 250))
    # BTS 고가 상판 한 칸 (+i 방향, 기둥 머리 위)
    clear(); conc3 = color_mat('deck', '#a7a39a', 'noise', 3, .08); dark3 = paint('rail', '#4a4d52', .5, .6); under = color_mat('under', '#7e7a72', 'noise', 3, .08)
    box(0, -1.35, 7.35, T, 1.35, 8.05, conc3, bevel=0)
    box(0, -1.2, 7.2, T, 1.2, 7.35, under, bevel=0)
    box(0, -1.35, 8.05, T, -1.2, 8.55, conc3, bevel=0); box(0, 1.2, 8.05, T, 1.35, 8.55, conc3, bevel=0)
    for y in (-.75, -.35, .35, .75): box(0, y - .03, 8.05, T, y + .03, 8.13, dark3, bevel=0)
    frame(112, 280, 40, 260); sc.render.filepath = f'{TMP}/deck.png'; bpy.ops.render.render(write_still=True)
    items.append(('deck-0', color_decode(f'{TMP}/deck.png'), 40, 260))
    # 노점 수레 (파라솔)
    clear(); cartm, um, um2, food, dark = paint('cart', '#8c8f94', .4, .6), paint('umb', '#c8402e', .8, 0), paint('umb2', '#efe6d0', .8, 0), paint('food', '#d9913a', .7, 0), paint('dk', '#2a2724', .7, 0)
    box(-.7, -.4, .5, .7, .4, 1.0, cartm); box(-.65, -.35, 1.0, .65, .35, 1.08, um2, bevel=0)
    for x in (-.4, -.05, .3): box(x, -.2, 1.08, x + .25, .2, 1.18, food)
    for x in (-.6, .6):
        cyl(Vector((x, .38, .25)), 'Y', .06, .25, dark)
    cyl(Vector((.0, .0, 1.6)), 'Z', 1.2, .025, dark)
    for k in range(8):
        a0, a1 = k * math.pi / 4, (k + 1) * math.pi / 4
        slab([(0, 0, 2.35), (math.cos(a0) * 1.15, math.sin(a0) * 1.15, 1.95), (math.cos(a1) * 1.15, math.sin(a1) * 1.15, 1.95)], um if k % 2 else um2, .02)
    frame(112, 112, 56, 86); sc.render.filepath = f'{TMP}/cart.png'; bpy.ops.render.render(write_still=True)
    items.append(('cart-0', color_decode(f'{TMP}/cart.png'), 56, 86))
    # 옥상 설비 (물탱크·실외기·계단실)
    clear(); tank, acm, fan, conc2 = paint('tank', '#3b77b3', .35, .2), paint('ac', '#e6e2d8', .5, 0), paint('fan', '#2b2b2b', .6, 0), color_mat('c2', '#9a958c', 'noise', 4, .1)
    cyl(Vector((0, 0, .9)), 'Z', 1.5, .55, tank); cyl(Vector((0, 0, 1.68)), 'Z', .08, .45, tank)
    for (x, y) in ((-.4, -.4), (.4, -.4), (-.4, .4), (.4, .4)): box(x - .04, y - .04, 0, x + .04, y + .04, .2, paint('leg', '#555555', .5, .5), bevel=0)
    frame(80, 96, 40, 80); sc.render.filepath = f'{TMP}/tank.png'; bpy.ops.render.render(write_still=True)
    items.append(('tank-0', color_decode(f'{TMP}/tank.png'), 40, 80))
    clear(); box(-.45, -.3, 0, .45, .3, .65, acm); cyl(Vector((0, -.31, .33)), 'Y', .02, .22, fan)
    frame(64, 64, 32, 48); sc.render.filepath = f'{TMP}/acbox.png'; bpy.ops.render.render(write_still=True)
    items.append(('acbox-0', color_decode(f'{TMP}/acbox.png'), 32, 48))
    clear(); box(-.9, -.9, 0, .9, .9, 2.1, conc2); box(-.95, -.95, 2.1, .95, .95, 2.2, conc2); box(-.35, -.92, 0, .35, -.88, 1.9, paint('door', '#5a4a3a', .7, 0), bevel=0)
    frame(112, 128, 56, 100); sc.render.filepath = f'{TMP}/stair.png'; bpy.ops.render.render(write_still=True)
    items.append(('stair-0', color_decode(f'{TMP}/stair.png'), 56, 100))
    pack('props', items, 'RGBA')

t0 = time.time()
if 'bld' in WHAT: bake_modules()
if 'ground' in WHAT: bake_ground()
FIXBUS = 'fixbus' in WHAT
if 'cars' in WHAT: bake_cars()
if 'carsnew' in WHAT: bake_cars([w for w in WHAT if w.startswith(('taxi-', 'bus-', 'sedan-', 'hatch-', 'suv-', 'van-', 'super-'))])
if 'props' in WHAT: bake_props()
print(f'[street] done {time.time() - t0:.0f}s', flush=True)
