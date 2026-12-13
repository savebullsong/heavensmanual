"""우주새 상점 안을 굽는다: 방 배경(낮·밤), 카운터, 매달린 등, 유황앵무(볏 내림·세움).
게임의 방 좌표(타일 i, j, 높이 px)와 똑같이 놓는다. 원점(0,0,0) = 방 뒤 구석.
사용법: python3 shop.py <출력폴더>"""
import sys, os, json, math, random
import bpy, bmesh, addon_utils
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
TMP = f'/tmp/shop_{os.getpid()}'; os.makedirs(TMP, exist_ok=True)
MPP = .034; SS = 2
T = 32 * MPP / math.sqrt(.5); ZP = .866 / MPP
RW, RD, WH = 14, 12, 80   # 170차: 1.5배
sc = bpy.context.scene; col = sc.collection
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.dither_intensity = 0
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 4; sc.cycles.filter_width = 1.5
world = bpy.data.worlds.new('w'); sc.world = world
bgn = world.node_tree.nodes['Background']; bgn.inputs[0].default_value = (.45, .42, .4, 1); bgn.inputs[1].default_value = .35
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d); col.objects.link(cam); sc.camera = cam
ROT = Matrix.Rotation(math.radians(45), 3, 'Z') @ Matrix.Rotation(math.radians(60), 3, 'X')
UP = ROT @ Vector((0, 1, 0)); FWD = ROT @ Vector((0, 0, -1)); RIGHT = ROT @ Vector((1, 0, 0))
RM = [MPP]   # 80차: 그리는 해상도 (앵무새만 2배로 굽는다 — 세계 크기는 그대로)
def frame(W, H, ax, ay):
    sc.render.resolution_x = W * SS; sc.render.resolution_y = H * SS
    cam_d.ortho_scale = max(W, H) * RM[0]
    off = UP * ((ay - H / 2) * RM[0]) - RIGHT * ((ax - W / 2) * RM[0])
    cam.matrix_world = Matrix.Translation(off - FWD * 60) @ ROT.to_4x4()
def G(i, j, zpx=0.0): return Vector((i * T, -j * T, zpx / ZP))

def lin(h): return tuple((((int(h[k:k + 2], 16) / 255) + .055) / 1.055) ** 2.4 for k in (1, 3, 5))
_m = {}
def mat(name, hexcol, rough=.7, metal=0., emit=0., tex=None, scale=6., glass=False):
    key = (name, hexcol, rough, metal, emit, tex, scale)
    if key in _m: return _m[key]
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    c = lin(hexcol)
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if glass:
        b.inputs['Transmission Weight'].default_value = .9; b.inputs['Roughness'].default_value = .05
    if emit:
        b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emit
    if tex:
        tc = N.new('ShaderNodeTexCoord')
        if tex == 'planks':
            br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = .008
            br.offset = .37; br.squash = 3.5; br.squash_frequency = 1
            br.inputs['Color1'].default_value = (*c, 1); br.inputs['Color2'].default_value = (*[x * .78 for x in c], 1); br.inputs['Mortar'].default_value = (*[x * .45 for x in c], 1)
            br.inputs['Brick Width'].default_value = 1.6; br.inputs['Row Height'].default_value = .2
            L.new(tc.outputs['Object'], br.inputs['Vector']); L.new(br.outputs['Color'], b.inputs['Base Color'])
        else:
            nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8
            L.new(tc.outputs['Object'], nz.inputs['Vector'])
            rp = N.new('ShaderNodeValToRGB')
            k = .3 if tex == 'damask' else .14
            rp.color_ramp.elements[0].color = (*[x * (1 - k) for x in c], 1); rp.color_ramp.elements[1].color = (*[min(1, x * (1 + k)) for x in c], 1)
            L.new(nz.outputs['Fac'], rp.inputs['Fac']); L.new(rp.outputs['Color'], b.inputs['Base Color'])
    _m[key] = m
    return m
def imgmat(path, strength=1.0):
    m = bpy.data.materials.new('img')
    try: m.use_nodes = True
    except Exception: pass
    N, L = m.node_tree.nodes, m.node_tree.links
    for n in list(N):
        if n.type != 'OUTPUT_MATERIAL': N.remove(n)
    it = N.new('ShaderNodeTexImage'); it.image = bpy.data.images.load(path); it.interpolation = 'Closest'
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = strength
    L.new(it.outputs['Color'], em.inputs['Color']); L.new(em.outputs['Emission'], N['Material Output'].inputs['Surface'])
    return m

def gbox(i0, i1, j0, j1, z0, z1, m, bevel=.008):
    a, b = G(i0, j1, z0), G(i1, j0, z1)
    me = bpy.data.meshes.new('b'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector(((a.x + b.x) / 2 + v.co.x * abs(b.x - a.x), (a.y + b.y) / 2 + v.co.y * abs(b.y - a.y), (a.z + b.z) / 2 + v.co.z * abs(b.z - a.z)))
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('b', me); col.objects.link(o)
    if bevel: bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 1
    return o
def cylw(p, axis, length, r, m, seg=14):
    me = bpy.data.meshes.new('c'); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=length)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('c', me); col.objects.link(o); o.location = p
    if axis == 'X': o.rotation_euler = (0, math.pi / 2, 0)
    if axis == 'Y': o.rotation_euler = (math.pi / 2, 0, 0)
    for f in me.polygons: f.use_smooth = True
    return o
def rod(a, b, r, m, seg=8):
    d = b - a; o = cylw((a + b) / 2, 'Z', d.length, r, m, seg)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.normalized().to_track_quat('Z', 'Y')
    return o
def ball(p, r, m, s=(1, 1, 1)):
    me = bpy.data.meshes.new('s'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('s', me); col.objects.link(o); o.location = p; o.scale = s
    for f in me.polygons: f.use_smooth = True
    return o
def torus(p, R, r, m):
    me = bpy.data.meshes.new('t'); bm = bmesh.new()
    seg, sides = 18, 8
    verts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; ring = []
        for k in range(sides):
            b = 2 * math.pi * k / sides
            ring.append(bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))))
        verts.append(ring)
    for i in range(seg):
        for k in range(sides):
            bm.faces.new([verts[i][k], verts[(i + 1) % seg][k], verts[(i + 1) % seg][(k + 1) % sides], verts[i][(k + 1) % sides]])
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('t', me); col.objects.link(o); o.location = p
    for f in me.polygons: f.use_smooth = True
    return o
def tag(objs, layer):
    for o in objs: o['layer'] = layer
def new_objs(fn):
    before = set(col.objects); fn(); return [o for o in col.objects if o not in before]

# ───────── 창밖 풍경 (낮·밤) ─────────
def sky_png(night):
    W, H = 160, 64; rng = random.Random(9)
    a = np.zeros((H, W, 3))
    top, low = (np.array([15, 20, 40]), np.array([29, 36, 64])) if night else (np.array([127, 176, 220]), np.array([200, 222, 236]))
    for y in range(H): a[y] = top + (low - top) * (y / H)
    x = 0
    while x < W:
        bw = rng.randint(7, 16); bh = rng.randint(14, 54)
        colb = np.array([26, 32, 54]) if night else np.array([110, 118, 134])
        a[H - bh:, x:x + bw] = colb
        if night:
            for _ in range(bh // 3):
                if rng.random() < .5: a[H - bh + rng.randint(2, max(3, bh - 3)), min(W - 1, x + rng.randint(1, max(2, bw - 2)))] = (242, 213, 138)
        x += bw + rng.randint(1, 3)
    p = f'{TMP}/sky_{int(night)}.png'; Image.fromarray(a.astype(np.uint8)).save(p); return p

# ───────── 방 (170차: 1.5배 · 열린 카운터 · 물건 종류별 진열) ─────────
# 자리 (타일 i, j): 뒤 벽(j = 0) — 칼 걸이판 0.5~3.6 · 총 진열장 3.9~10 · 냉장고 10.45~13.85
#                  왼쪽 벽(i = 0) — 방어구 마네킹 둘 · 시계 · 창과 긴 의자 · 액자 · 우산꽂이
#                  바닥 — 섬 카운터 4.3~9.4 · 과자 진열대 · 무기 유리장 · 탄약 상자와 총 거치대 · 옷걸이 둘 · 보관 우리 · 볏짚
COUNTER = dict(x0=4.3, x1=9.4, y0=2.4, y1=2.95, h=24)
SHELF = dict(x0=3.9, x1=10.0, d=.55, h=66, levels=[5, 19, 33, 47, 61])
WIN = (5.0, 6.8, 30, 62)          # 왼쪽 벽 창 (j0, j1, z0, z1)
FRAME = (7.55, 9.05, 21, 58)      # 왼쪽 벽 액자 (지옥에서는 게임이 그 자리에 그림을 덮는다)
DX0, DX1 = 1.0, 2.2               # 남서 벽 문 (i)
LAMPS = ((5.3, 2.0), (8.5, 2.0), (12.1, 4.7), (4.6, 9.95))
GONDOLA = dict(x0=11.0, x1=13.4, y0=2.2, y1=2.85, h=40)
VITRINE = dict(x0=10.9, x1=13.4, y0=4.4, y1=4.95, h=31)
ARMS = dict(x0=10.9, x1=13.75, y0=6.2, y1=6.9)
RACKS = ((4.45, 6.35, 3.3), (6.65, 8.55, 3.3))   # 184차: 옷걸이 둘을 오른쪽으로 돌려(북동-남서 · j를 따라) 양탄자 왼쪽 선(i 3.6)에 나란히 (j0, j1, 가운데 i)

def gbox_at(p, sx, sy, sz, m, band=None):
    me = bpy.data.meshes.new('i'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((p.x + v.co.x * sx, p.y + v.co.y * sy, p.z + sz / 2 + v.co.z * sz))
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('i', me); col.objects.link(o)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .008; bv.segments = 1
    if band:
        b = gbox_at(p + Vector((0, -.002, sz * .35)), sx * 1.01, sy * 1.01, sz * .18, band)
    return o

def icon_png(kind):
    """벽 표지판 그림 (어두운 놋쇠판 위 밝은 그림) — 글자 없이 그림으로만"""
    W = H = 24; a = np.zeros((H, W, 3), np.uint8); a[:] = (40, 28, 18)
    ink = (236, 214, 150)
    def P(x, y, w=1, h=1):
        a[max(0, y):min(H, y + h), max(0, x):min(W, x + w)] = ink
    if kind == 'sword':
        for k in range(14): P(5 + k, 18 - k, 2, 2)
        P(4, 15, 6, 1); P(8, 13, 1, 6); P(3, 19, 3, 2)
    elif kind == 'gun':
        P(3, 9, 18, 3); P(14, 8, 4, 1); P(4, 12, 4, 6); P(10, 12, 3, 4); P(19, 8, 2, 1)
    elif kind == 'bottle':
        P(10, 3, 4, 3); P(9, 6, 6, 2); P(7, 8, 10, 13); P(8, 12, 8, 4); a[12:16, 8:16] = (40, 28, 18); P(9, 13, 6, 2)
    elif kind == 'shield':
        P(6, 4, 12, 2); P(5, 6, 14, 8); P(6, 14, 12, 3); P(8, 17, 8, 2); P(10, 19, 4, 2); a[8:16, 11:13] = (40, 28, 18)
    p = f'{TMP}/icon_{kind}.png'; Image.fromarray(a).save(p); return p

def plaque(i0, i1, j0, j1, z0, z1, kind):
    """벽에 붙인 작은 그림 표지판 (테두리 놋쇠)"""
    brass = mat('plbrass', '#b8903e', .35, .8)
    gbox(i0, i1, j0, j1, z0 - 1, z1 + 1, brass)
    if i1 - i0 > j1 - j0:   # 뒤 벽(j 면)에 붙음
        gbox(i0 + .06, i1 - .06, j1, j1 + .012, z0, z1, imgmat(icon_png(kind), .9), bevel=0)
    else:                   # 왼쪽 벽(i 면)에 붙음
        gbox(i1, i1 + .012, j0 + .06, j1 - .06, z0, z1, imgmat(icon_png(kind), .9), bevel=0)

def room(night):
    floor = mat('floor', '#5e3e29', .55, tex='planks', scale=2.2)
    dark = mat('dark', '#2a1a10', .7); wood = mat('wood', '#4b3120', .55, tex='noise', scale=14); woodl = mat('woodl', '#7a5434', .5, tex='noise', scale=14)
    paper = mat('paper', '#26403e', .9, tex='damask', scale=30); brass = mat('brass', '#c9a23e', .3, .9)
    rug = mat('rug', '#7a2a26', .95, tex='noise', scale=20); rugb = mat('rugb', '#c9a23e', .9); rugd = mat('rugd', '#5a1a1c', .95)
    gbox(0, RW, 0, RD, -10, 0, floor, bevel=0)
    # 양탄자 (손님 쪽 가운데) · 가운데에 별 무늬 (우주새의 바닥)
    gbox(3.6, 9.8, 4.4, 8.6, 0, .6, rugb, bevel=0); gbox(3.7, 9.7, 4.5, 8.5, .6, 1.0, rug, bevel=0); gbox(4.6, 8.8, 5.3, 7.7, 1.0, 1.2, rugd, bevel=0)
    star = mat('rugstar', '#d8b24a', .8)
    pat = mat('rugpat', '#c9a23e', .85)
    x = 3.95
    while x < 9.5: gbox(x, x + .1, 4.62, 4.72, 1.0, 1.15, pat, bevel=0); gbox(x, x + .1, 8.28, 8.38, 1.0, 1.15, pat, bevel=0); x += .3
    y = 4.9
    while y < 8.2: gbox(3.82, 3.92, y, y + .1, 1.0, 1.15, pat, bevel=0); gbox(9.48, 9.58, y, y + .1, 1.0, 1.15, pat, bevel=0); y += .3
    cx, cy = 6.7, 6.5
    for k in range(8):
        a = k * math.pi / 4; L = .9 if k % 2 == 0 else .45
        gbox(cx + math.cos(a) * L - .06, cx + math.cos(a) * L + .06, cy + math.sin(a) * L - .06, cy + math.sin(a) * L + .06, 1.2, 1.35, star, bevel=0)
    ball(G(cx, cy, 1.3), .12, star, (1, 1, .12))
    # 두 뒤 벽 · 아래 나무판 · 위 몰딩
    gbox(-.25, RW, -.25, 0, 0, WH, paper, bevel=0)
    gbox(0, RW, -.05, .02, 0, 24, wood, bevel=0); gbox(0, RW, -.05, .05, 24, 27, woodl); gbox(0, RW, -.05, .06, WH - 5, WH, wood)
    gbox(-.25, 0, -.25, RD, 0, WH, paper, bevel=0)
    gbox(-.05, .02, 0, RD, 0, 24, wood, bevel=0); gbox(-.05, .05, 0, RD, 24, 27, woodl); gbox(-.05, .06, 0, RD, WH - 5, WH, wood)
    for k in range(int(RW / .75)): gbox(.1 + k * .75, .7 + k * .75, .02, .05, 4, 20, dark, bevel=.004)
    for k in range(int(RD / .75)): gbox(.02, .05, .1 + k * .75, .7 + k * .75, 4, 20, dark, bevel=.004)
    # 벽지의 작은 금빛 별 (비현실의 가게)
    rs = random.Random(170); gstar = mat('wstar', '#b8903e', .5, .6)
    for _ in range(90):
        if rs.random() < .55:
            i = .3 + rs.random() * (RW - .6); z = 30 + rs.random() * 42; ball(G(i, .015, z), .018, gstar, (1, .3, 1))
        else:
            j = .3 + rs.random() * (RD - .6); z = 30 + rs.random() * 42; ball(G(.015, j, z), .018, gstar, (.3, 1, 1))
    # 창 (왼쪽 벽)
    j0, j1, z0, z1 = WIN
    sky = imgmat(sky_png(night), 1.0 if not night else .9)
    for (a, b, c, d) in ((j0 - .08, j0, z0 - 2, z1 + 2), (j1, j1 + .08, z0 - 2, z1 + 2), (j0 - .08, j1 + .08, z1, z1 + 2.5), (j0 - .08, j1 + .08, z0 - 3, z0)):
        gbox(-.02, .06, a, b, c, d, dark)
    gbox(-.02, .04, (j0 + j1) / 2 - .03, (j0 + j1) / 2 + .03, z0, z1, dark); gbox(-.02, .04, j0, j1, 50, 51.5, dark)
    gbox(.0, .12, j0 - .12, j1 + .12, z0 - 2, z0, woodl)
    gbox(.0, .01, j0, j1, z0, z1, sky, bevel=0)
    # 창 아래 긴 의자 · 의자 위 방석
    gbox(.05, .58, j0 + .1, j1 - .1, 9, 12, woodl); gbox(.08, .55, j0 + .15, j0 + .25, 0, 9, wood); gbox(.08, .55, j1 - .25, j1 - .15, 0, 9, wood)
    gbox(.1, .5, j0 + .3, j0 + .9, 12, 14, mat('cush', '#5a1a1c', .9))
    # 액자 (왼쪽 벽 · 지옥에서는 게임이 덮는다)
    f0, f1, fz0, fz1 = FRAME
    gbox(-.02, .05, f0, f1, fz0, fz1, dark)
    gbox(.05, .07, f0 + .1, f1 - .1, fz0 + 3, fz1 - 3, mat('pic', '#24323c', .8, tex='noise', scale=20), bevel=0)
    for k in range(5):   # 그림: 밤하늘을 나는 새 (우주새)
        ball(G(.08, f0 + .3 + k * .22, fz0 + 18 + (k % 2) * 6), .03, mat('picstar', '#e8dcc0', .6), (.3, 1, 1))
    ball(G(.08, (f0 + f1) / 2, fz0 + 26), .1, mat('picb', '#ece9e0', .8), (.3, 1.4, .8)); ball(G(.08, (f0 + f1) / 2 + .1, fz0 + 28), .05, mat('picc', '#e8c23a', .7), (.3, 1, 1))
    # 앞쪽 두 벽 (잘라 낸 낮은 벽) · 남서 벽 문
    low = 14
    for (a0, a1) in ((-.12, DX0), (DX1, RW + .12)):
        gbox(a0, a1, RD, RD + .14, -10, low, paper, bevel=0); gbox(a0, a1, RD - .02, RD + .16, low, low + 2.5, woodl)
    gbox(RW, RW + .14, -.12, RD, -10, low, paper, bevel=0); gbox(RW - .02, RW + .16, -.12, RD + .16, low, low + 2.5, woodl)
    for x in (DX0 - .06, DX1): gbox(x, x + .06, RD - .04, RD + .18, -10, low + 8, wood)
    gbox(DX0, DX1, RD - .02, RD + .2, -1, .5, brass, bevel=0)
    gbox(DX0 + .02, DX0 + .1, RD - 1.1, RD - .02, 0, low + 6, mat('door', '#6b4429', .55, tex='noise', scale=16))
    ball(G(DX0 + .12, RD - .9, 10), .03, brass)
    if not night: gbox(DX0 + .05, DX1 - .05, RD - .9, RD - .05, .05, .2, mat('sunlit', '#f2dca8', .9, emit=.35), bevel=0)
    gbox(DX0 + .08, DX1 - .08, RD - 1.25, RD - .35, 0, .8, mat('matb', '#b08a3a', .9), bevel=0)
    gbox(DX0 + .13, DX1 - .13, RD - 1.2, RD - .4, .8, 1.0, mat('mat', '#7a2a26', .95, tex='noise', scale=12), bevel=0); gbox(DX0 + .3, DX1 - .3, RD - 1.02, RD - .58, 1.0, 1.15, mat('matd', '#4a1416', .95), bevel=0)
    ball(G(1.6, RD - .05, low + 13), .045, brass)
    # 벽시계 (바늘은 게임이 그린다)
    cylw(G(.04, 4.65, 68), 'X', .03, .16, brass); cylw(G(.06, 4.65, 68), 'X', .02, .13, mat('face', '#e8dcc0', .6))
    # 뒤 벽 왼쪽: 칼 · 둔기 걸이판
    board = mat('board', '#6e5236', .8, tex='noise', scale=30)
    gbox(.5, 3.6, .0, .05, 26, 76, board); gbox(.46, 3.64, -.01, .06, 25, 26.5, dark); gbox(.46, 3.64, -.01, .06, 75.5, 77, dark)
    blades_on_board()
    plaque(1.8, 2.3, .0, .06, 79, 87, 'sword')
    # 왼쪽 벽: 방패 · 우주새 깃발 · 마네킹 둘
    shields_and_mannequins()
    plaque(.0, .06, 2.5, 3.0, 79, 87, 'shield')
    # 총 진열장 (카운터 뒤)
    gun_shelves()
    plaque(6.7, 7.2, .0, .06, 72, 80, 'gun')
    # 냉장고 둘
    fridges(night)
    plaque(11.9, 12.4, .0, .06, 79, 87, 'bottle')
    # 우산꽂이 (문 옆) · 선인장 화분 (마네킹과 창 사이)
    um = G(.45, RD - .55, 0)
    cylw(um + Vector((0, 0, .25)), 'Z', .5, .13, mat('umb', '#3a3f46', .4, .5))
    rod(um + Vector((-.03, 0, .3)), um + Vector((-.08, .02, .95)), .02, mat('uh', '#14100c', .5)); rod(um + Vector((.04, 0, .3)), um + Vector((.07, -.03, .9)), .025, mat('ur', '#5a1a1c', .6))
    pt = G(.45, 4.5, 0)
    cylw(pt + Vector((0, 0, .2)), 'Z', .4, .2, mat('pot', '#8a4a2e', .8))
    rnd = random.Random(3); leaf = mat('leaf', '#3f6a34', .7); leaf2 = mat('leaf2', '#5a8a44', .7)
    for k in range(16):
        a = rnd.random() * 6.28; d = .05 + rnd.random() * .28
        ball(pt + Vector((math.cos(a) * d, math.sin(a) * d, .55 + rnd.random() * .6)), .12 + rnd.random() * .06, leaf if k % 3 else leaf2, (1, 1, .6))

def blades_on_board():
    wood = mat('wbat', '#c49a66', .45); metal = mat('steel', '#a8b0ba', .22, .9); dark = mat('wdk', '#2a2420', .6); handle = mat('handle', '#8a6238', .5)
    gold = mat('gold', '#c9a23e', .3, .8); y = .07
    P = lambda i, z: G(i, y, z)
    rod(P(.75, 32), P(.8, 72), .03, wood); rod(P(.75, 32), P(.76, 38), .022, dark)                    # 야구 배트
    rod(P(1.05, 31), P(1.05, 73), .022, metal)                                                         # 쇠파이프
    rod(P(1.35, 38), P(1.35, 66), .018, handle); gbox(1.25, 1.5, y - .02, y + .02, 63, 69, metal)      # 손도끼
    rod(P(1.7, 30), P(1.7, 72), .012, metal); gbox(1.6, 1.8, y - .02, y + .02, 37, 38.5, gold); rod(P(1.7, 30), P(1.7, 37), .018, dark)   # 장검
    rod(P(2.0, 36), P(2.12, 74), .01, metal); gbox(1.96, 2.06, y - .02, y + .02, 38, 39.5, gold); rod(P(1.98, 30), P(2.0, 37), .016, mat('tsuka', '#1c1a2a', .7))   # 일본도
    rod(P(2.35, 34), P(2.35, 60), .016, handle); gbox(2.27, 2.5, y - .02, y + .02, 56, 66, metal)     # 마체테 (넓은 날)
    rod(P(2.65, 50), P(2.65, 64), .01, metal); rod(P(2.65, 44), P(2.65, 50), .016, dark)               # 단검
    rod(P(2.88, 52), P(2.88, 64), .012, metal); rod(P(2.88, 46), P(2.88, 52), .016, dark)              # 식칼
    rod(P(2.76, 30), P(2.76, 40), .014, handle); gbox(2.68, 2.86, y - .02, y + .02, 39, 42, metal)     # 장도리
    rod(P(3.2, 28), P(3.25, 76), .014, handle); gbox(3.18, 3.3, y - .02, y + .02, 72, 78, metal)       # 창
    gbox(3.05, 3.45, y - .01, y + .04, 30, 33, mat('gun', '#1e2024', .4, .5)); gbox(3.05, 3.12, y - .01, y + .04, 26, 30, mat('gun', '#1e2024', .4, .5))   # 권총
    for i in (.78, 1.05, 1.35, 1.7, 2.05, 2.35, 2.65, 2.88, 3.22):
        ball(P(i, 74), .015, mat('peg', '#2a1a10', .6))

def mannequin(c, kind):
    """사람 크기 갑옷 받침대: 둥근 받침 · 기둥 · 몸통 · 어깨 · 팔 · 머리"""
    stand = mat('stand', '#5a3d26', .6); skin = mat('mq', '#c9b48a', .55)
    cylw(c + Vector((0, 0, .035)), 'Z', .07, .34, mat('pedestal', '#3a2416', .5))
    cylw(c + Vector((0, 0, .075)), 'Z', .012, .33, mat('pedb', '#c9a23e', .3, .8))
    cylw(c + Vector((0, 0, .5)), 'Z', .85, .03, stand)
    up = Vector((0, 0, 1))
    legm = mat('plate', '#5e646c', .5, .6) if kind == 'plate' else mat('pants', '#2a2e26', .85)
    for sd in (-1, 1):   # 다리 (정강이받이 · 바지)
        rod(c + Vector((sd * .1, 0, .1)), c + Vector((sd * .11, 0, .9)), .075, legm)
        ball(c + Vector((sd * .1, -.03, .12)), .08, mat('bootm', '#2a1e14', .6), (1, 1.5, .6))
    if kind == 'plate':   # 판금 갑옷 · 어깨받이 · 허리 비늘 · 투구 (깃털)
        steel = mat('plate', '#5e646c', .5, .6); trim = mat('ptrim', '#c9a23e', .35, .8); dk = mat('pdk', '#2a2c30', .5, .6)
        ball(c + up * .98, .2, steel, (1.15, .85, .55))                       # 허리
        for k in range(5): gbox_at(c + Vector((-.2 + k * .1, -.02, .74)), .09, .3, .16, steel)   # 허리 비늘
        ball(c + up * 1.24, .27, steel, (1.05, .75, 1.15))                     # 가슴판
        gbox_at(c + Vector((0, -.2, 1.02)), .05, .03, .42, trim)               # 가운데 금줄
        for sd in (-1, 1):
            ball(c + Vector((sd * .3, 0, 1.44)), .13, steel, (1, .95, .75))    # 어깨받이
            rod(c + Vector((sd * .33, 0, 1.38)), c + Vector((sd * .37, -.03, .98)), .065, steel)
            ball(c + Vector((sd * .37, -.03, .96)), .07, dk)                   # 장갑
        ball(c + up * 1.7, .15, steel, (1, 1.05, 1.1))                         # 투구
        gbox_at(c + Vector((0, -.14, 1.66)), .2, .04, .035, mat('slit', '#0c0c0e', .5))
        rod(c + up * 1.84, c + Vector((0, .1, 1.98)), .025, mat('plume', '#8a1a1c', .8))
    else:                 # 방탄 조끼 · 전술 헬멧 · 고글 · 탄창 주머니
        vest = mat('vest', '#3a4236', .8); pouch = mat('pouch', '#4a5240', .8); slv = mat('sleeve', '#2a2e26', .85)
        ball(c + up * .98, .19, mat('pants', '#2a2e26', .85), (1.1, .8, .55))
        ball(c + up * 1.24, .27, vest, (1.05, .75, 1.15))
        for sd in (-1, 0, 1): gbox_at(c + Vector((sd * .13, -.2, 1.04)), .11, .06, .14, pouch)
        for sd in (-1, 1):
            ball(c + Vector((sd * .28, 0, 1.42)), .1, slv)
            rod(c + Vector((sd * .31, 0, 1.38)), c + Vector((sd * .35, -.03, .98)), .06, slv)
            ball(c + Vector((sd * .35, -.03, .96)), .055, mat('glove', '#1a1a1c', .7))
        ball(c + up * 1.6, .11, skin, (1, 1, 1.15))
        ball(c + up * 1.71, .15, mat('helm', '#2b2f26', .4, .2), (1, 1, .82))
        gbox_at(c + Vector((0, -.13, 1.66)), .2, .04, .045, mat('visor', '#7fa6c2', .1, .3))

def shields_and_mannequins():
    wood = mat('shw', '#6a4a2a', .6, tex='noise', scale=20); iron = mat('shi', '#4a4e55', .35, .8); red = mat('shr', '#7a1e1e', .8)
    # 둥근 방패 (j 1.9) · 연 모양 방패 (j 3.4) — 마네킹 뒤 벽 위쪽
    c1 = G(.05, 1.75, 60); cylw(c1, 'X', .05, .5, wood); cylw(c1 + Vector((.03, 0, 0)), 'X', .04, .13, iron); torus(c1 + Vector((.03, 0, 0)), .48, .025, iron).rotation_euler = (0, math.pi / 2, 0)
    gbox(.02, .08, 3.3, 3.95, 50, 74, red); gbox(.02, .08, 3.4, 3.85, 46, 50, red); gbox(.08, .09, 3.6, 3.66, 46, 74, mat('shg', '#c9a23e', .3, .8), bevel=0); gbox(.08, .09, 3.35, 3.9, 62, 64, mat('shg', '#c9a23e', .3, .8), bevel=0)
    # 우주새 깃발 (두 방패 사이 위) — 남색 바탕에 흰 새 · 금빛 별
    gbox(.03, .06, 2.35, 3.05, 40, 76, mat('banner', '#1e2a4a', .9)); gbox(.03, .065, 2.35, 3.05, 38, 40, mat('bfr', '#c9a23e', .4, .7))
    ball(G(.07, 2.7, 62), .06, mat('bbird', '#ece9e0', .7), (.3, 1.5, .9)); ball(G(.07, 2.78, 64), .025, mat('bcrest', '#e8c23a', .6), (.3, 1, 1))
    for k in range(3): ball(G(.07, 2.55 + k * .15, 52), .015, mat('bstar', '#e8c23a', .5, .5), (.3, 1, 1))
    mannequin(G(1.0, 2.0, 0), 'plate')
    mannequin(G(1.0, 3.5, 0), 'tactical')

def rifle(p, along, z, scale=1.0, kind=0):
    """벽에 가로로 건 소총: along = 총구 방향(단위 벡터), p = 가운데. 0 돌격소총 · 1 저격총 · 2 산탄총"""
    blk = mat('gunb', '#1c1e22', .45, .55); wd = mat('gunw', '#6a4228', .5); mt = mat('gunm', '#3a3e44', .35, .8)
    up = Vector((0, 0, 1)); s = scale
    q = lambda d, h: p + along * d * s + up * h * s
    if kind == 2: stock = wd
    else: stock = blk if kind == 0 else wd
    rod(q(-.32, -.01), q(-.16, .0), .028 * s, stock)                       # 개머리
    rod(q(-.16, .0), q(.08, .0), .03 * s, blk)                              # 몸통
    rod(q(.08, .005), q(.42 if kind == 1 else .32, .005), .01 * s, mt)      # 총열
    if kind == 0: rod(q(-.02, -.02), q(.0, -.1), .018 * s, blk)            # 탄창
    if kind == 1: rod(q(-.08, .04), q(.06, .04), .014 * s, mt)             # 조준경
    if kind == 2: rod(q(.1, -.012), q(.26, -.012), .016 * s, wd)           # 펌프
    rod(q(-.1, -.015), q(-.09, -.06), .012 * s, blk)                        # 손잡이

def gun_shelves():
    S = SHELF
    dark = mat('sd', '#24170f', .7); board = mat('sb', '#5a3d26', .55, tex='noise', scale=20); edge = mat('se', '#7a5434', .5)
    gbox(S['x0'], S['x1'], 0, .04, 0, S['h'], dark, bevel=0)
    bays = [S['x0'], 5.95, 8.0, S['x1']]
    for z in S['levels'][:3]:
        gbox(S['x0'], S['x1'], 0, S['d'], z - 2, z, board); gbox(S['x0'], S['x1'], S['d'] - .03, S['d'], z - 3, z, edge)
    # 위 두 줄은 총을 건 판 (선반 없이 걸이못)
    gbox(S['x0'], S['x1'], .04, .07, 36, S['h'], mat('gunboard', '#8a6a48', .8, tex='noise', scale=30), bevel=0)
    for xx in [S['x0'] + .2 + k * .25 for k in range(int((S['x1'] - S['x0']) / .25))]:
        for zz in range(39, 65, 5): ball(G(xx, .075, zz), .012, mat('pegh', '#5a4026', .8))
    for xb in bays: gbox(xb - .05, xb + .05, 0, S['d'] + .02, 0, S['h'] + 2, mat('post', '#4a301e', .6))
    gbox(S['x0'] - .08, S['x1'] + .08, 0, .32, S['h'] + 2, S['h'] + 7, board)
    along = Vector((1, 0, 0)); along = (G(1, 0, 0) - G(0, 0, 0)).normalized()
    # 1번 칸 · 2번 칸: 소총 두 줄 (가로로)
    for bay, kinds in ((0, (0, 1, 0)), (1, (2, 0, 1))):
        a, b = bays[bay] + .55, bays[bay + 1] - .55
        for row, z in enumerate((57, 48)):
            n = 2
            for k in range(n):
                x = a - .15 + (b - a + .3) * (k + .5) / n
                rifle(G(x, .12, z), along, z, 1.9, kinds[(k + row) % 3])
        # 권총: 맨 위 선반에 받침대째 늘어놓는다
        for k in range(4):
            x = a - .2 + (b - a + .4) * (k + .5) / 4
            gbox_at(G(x, .4, S['levels'][2]), .3, .2, .02, mat('pstand', '#5a1a1c', .9))
            gbox_at(G(x + .02, .4, S['levels'][2] + 1.5), .24, .06, .09, mat('pist', '#1e2024', .4, .5)); gbox_at(G(x - .07, .4, S['levels'][2] + .8), .07, .06, .12, mat('pist', '#1e2024', .4, .5))
    # 3번 칸: 방어구 (헬멧 · 장갑 · 군화 · 접은 옷)
    helm = mat('helm2', '#2b2f36', .3, .2); olive = mat('olive', '#4a5236', .9); navy = mat('navy', '#2f3c55', .9); boot = mat('boot', '#5a3a22', .6)
    a, b = bays[2] + .25, bays[3] - .2
    for k in range(4):
        x = a + (b - a) * (k + .5) / 4
        ball(G(x, .2, 57), .13, helm, (1, 1, .8))
        if k % 2 == 0: gbox_at(G(x + .2, .14, 42), .34, .06, .3, mat('hvest', '#3a4236', .8))
        gbox_at(G(x, .4, 33), .26, .2, .05, olive); gbox_at(G(x, .4, 35), .26, .2, .05, navy); gbox_at(G(x, .4, 37), .26, .2, .05, olive)
        gbox_at(G(x - .06, .4, 19), .1, .26, .2, boot); gbox_at(G(x + .06, .4, 19), .1, .26, .2, boot)
        ball(G(x, .42, 7), .06, mat('glovesh', '#2a1e14', .7), (1.3, 1, .6))
    # 아래 세 줄: 탄약 상자 · 탄띠 · 수류탄
    ammo = mat('ammo', '#4a5a34', .8); ammo2 = mat('ammo2', '#6a5030', .8); brassb = mat('shell', '#c9a23e', .3, .8); gren = mat('gren', '#4a5236', .6, .2)
    for bay in (0, 1):
        a, b = bays[bay] + .2, bays[bay + 1] - .15
        x = a + .2
        while x < b - .1:
            gbox_at(G(x, .4, S['levels'][1]), .22, .16, .1, ammo if int(x * 7) % 2 else ammo2, mat('ammoband', '#d8c890', .7))
            gbox_at(G(x, .4, S['levels'][1] + 4.2), .18, .13, .08, ammo2 if int(x * 7) % 2 else ammo, mat('ammoband', '#d8c890', .7)); x += .3
        x = a + .2
        while x < b - .1:
            ball(G(x, .42, S['levels'][0] + 4), .06, gren, (1, 1, 1.25)); gbox_at(G(x, .42, S['levels'][0] + 7.5), .03, .03, .03, mat('pin', '#8a929c', .3, .8)); x += .26
    for z in S['levels'][:3]:
        x = S['x0'] + .4
        while x < S['x1']:
            gbox(x, x + .08, S['d'] + .005, S['d'] + .01, z - 2.6, z - 1, mat('tag', '#e8e2d0', .8), bevel=0); x += .7

def fridges(night):
    frame = mat('frf', '#2a2e34', .35, .6); inner = mat('fri', '#dfeaf2', .4, emit=(1.4 if night else 1.0))
    shelfm = mat('frs', '#9aa6b2', .3, .7); handle = mat('frh', '#c9ced6', .25, .9)
    rs = random.Random(12)
    cols = ['#c0302a', '#2f6fb8', '#e8c23a', '#3f8a4a', '#e8e4da', '#7a2a5a', '#f08a2a', '#1e1e22']
    for (x0, x1) in ((10.45, 12.1), (12.2, 13.85)):
        gbox(x0, x1, 0, .06, 0, 74, frame); gbox(x0, x0 + .07, 0, .8, 0, 74, frame); gbox(x1 - .07, x1, 0, .8, 0, 74, frame)
        gbox(x0, x1, 0, .8, 66, 74, frame); gbox(x0, x1, 0, .8, 0, 6, frame)
        gbox(x0 + .07, x1 - .07, .06, .09, 6, 66, inner, bevel=0)
        for xx in (x0 + .07, x1 - .09): gbox(xx, xx + .02, .06, .76, 6, 66, mat('fris', '#b8c8d4', .5, emit=.35), bevel=0)
        gbox(x0, x1, .78, .82, 68, 74, mat('frtop', '#c9a23e', .4, emit=.6))   # 위 불빛 띠
        xm = (x0 + x1) / 2
        gbox(xm - .025, xm + .025, .76, .84, 4, 68, frame)                     # 가운데 문틀
        for xx in (x0 + .02, x1 - .06): gbox(xx, xx + .04, .76, .84, 4, 68, frame)
        gbox(x0, x1, .76, .84, 4, 7, frame); gbox(x0, x1, .76, .84, 65, 68, frame)
        for xx in (xm - .1, xm + .06): gbox(xx, xx + .04, .84, .88, 28, 46, handle)
        for z in (20, 34, 48):
            gbox(x0 + .08, x1 - .08, .1, .7, z - 1, z, shelfm, bevel=0)
        for z in (6, 20, 34, 48):
            x = x0 + .16
            while x < x1 - .12:
                c = cols[rs.randrange(len(cols))]
                if z == 48 or rs.random() < .35:   # 캔
                    cylw(G(x, .5, z + 5.5), 'Z', .27, .045, mat('can' + c, c, .3, .4))
                else:                               # 병
                    cylw(G(x, .5, z + 6), 'Z', .3, .04, mat('bot' + c, c, .2, .1)); cylw(G(x, .5, z + 12.2), 'Z', .05, .02, mat('botcap', '#e8e4da', .5))
                x += .14
        glint = mat('frgl', '#ffffff', .2, emit=.5)
        for k in range(3):   # 유리 문의 비스듬한 반사
            xa = x0 + .2 + k * .5
            rod(G(xa, .85, 12 + k * 4), G(xa + .22, .85, 40 + k * 4), .006, glint)

def counter():
    """170차: 섬 카운터 — 양 끝이 열려 있고, 앞면 왼쪽은 유리 진열(권총 · 칼 · 탄약), 오른쪽 끝에 앵무새 횃대"""
    wood = mat('cw', '#3f2819', .55, tex='noise', scale=12); top = mat('ct', '#7a5434', .4, tex='planks', scale=4); dark = mat('cd', '#22160e', .7); panel = mat('cp', '#4b3120', .55)
    C = COUNTER
    gbox(C['x0'], C['x1'], C['y0'], C['y1'], 0, C['h'] - 2, wood)
    gbox(C['x0'] - .05, C['x1'] + .05, C['y0'] - .04, C['y1'] + .07, C['h'] - 2.5, C['h'], top)
    gbox(C['x0'], C['x1'], C['y1'] - .01, C['y1'] + .02, 0, 3, dark, bevel=0)
    xg = C['x0'] + 2.2   # 왼쪽 유리 진열 끝
    glow = mat('cglow', '#4a1014', .95, emit=.12); gold = mat('cgold', '#c9a23e', .3, .8)
    gbox(C['x0'] + .1, xg, C['y1'] - .02, C['y1'] + .005, 5, 20, glow, bevel=0)
    x = C['x0'] + .15
    while x < xg - .3:
        gbox_at(G(x + .15, C['y1'] + .01, 9), .16, .02, .04, mat('cpist', '#1e2024', .4, .5)); gbox_at(G(x + .05, C['y1'] + .01, 6.5), .04, .02, .05, mat('cpist', '#1e2024', .4, .5))
        for k in range(4): cylw(G(x + .3 + k * .03, C['y1'] + .01, 15), 'Z', .06, .01, gold)
        x += .55
    for (a, b) in ((C['x0'] + .08, C['x0'] + .12), (xg - .02, xg + .02)): gbox(a, b, C['y1'], C['y1'] + .04, 4, 21, gold)
    glint = mat('cglint', '#ffffff', .2, emit=.45)
    for k in range(2): rod(G(C['x0'] + .4 + k * 1.1, C['y1'] + .05, 7), G(C['x0'] + .62 + k * 1.1, C['y1'] + .05, 18), .004, glint)
    gbox(C['x0'] + .08, xg + .02, C['y1'], C['y1'] + .04, 20, 21.5, gold); gbox(C['x0'] + .08, xg + .02, C['y1'], C['y1'] + .04, 3.5, 5, gold)
    x = xg + .15
    while x < C['x1'] - .6:
        gbox(x, x + .65, C['y1'], C['y1'] + .03, 6, 19, panel); x += .75
    gbox(C['x1'], C['x1'] + .03, C['y0'] + .08, C['y1'] - .08, 6, 19, panel)   # 오른쪽 끝면 판
    brass = mat('cbrass', '#c9a23e', .3, .9)
    at = lambda i, j=C['y0'] + .25: G(i, j, C['h'])
    # 금전등록기 (놋쇠) · 장부 · 종 · 사탕 병 · 돈 상자 · 횃대
    r0 = at(6.3)
    gbox_at(r0, .34, .26, .14, mat('reg', '#8a6a2a', .35, .8)); gbox_at(r0 + Vector((0, 0, .14)), .26, .18, .1, mat('reg2', '#a8862e', .3, .8))
    gbox_at(r0 + Vector((0, -.12, .02)), .3, .04, .04, mat('regk', '#e8dcc0', .6))
    gbox_at(at(5.0), .3, .2, .05, mat('ledger', '#2a1a12', .6)); gbox_at(at(5.0) + Vector((0, 0, .05)), .26, .17, .01, mat('pages', '#e8dcc0', .8))
    ball(at(7.4) + Vector((0, 0, .06)), .07, brass, (1, 1, .9)); cylw(at(7.4) + Vector((0, 0, .015)), 'Z', .03, .09, mat('bellbase', '#5a3d26', .6))
    cylw(at(8.1) + Vector((0, 0, .1)), 'Z', .2, .08, mat('jar2', '#9fb8c0', .15)); cylw(at(8.1) + Vector((0, 0, .21)), 'Z', .03, .075, mat('lid2', '#6b4a30', .6))
    for k in range(6): ball(at(8.1) + Vector((math.cos(k) * .04, math.sin(k) * .04, .05 + (k % 3) * .04)), .022, mat(f'candy{k%3}', ['#c94a5a', '#e0b437', '#5a9a6a'][k % 3], .3))
    p = at(PERCH[0])
    cylw(p + Vector((0, 0, .02)), 'Z', .04, .12, dark); rod(p, p + Vector((0, 0, .35)), .02, mat('perch', '#5a3d26', .6))
    rod(p + Vector((-.15, .1, .35)), p + Vector((.15, -.1, .35)), .022, mat('perch2', '#6b4a30', .6))

def gondola():
    """과자 진열대 (양면 · 세 칸) — 냉장고 앞"""
    D = GONDOLA; frame = mat('gf', '#5a3d26', .55, tex='noise', scale=14); edge = mat('ge', '#7a5434', .5)
    x0, x1, y0, y1, h = D['x0'], D['x1'], D['y0'], D['y1'], D['h']
    ym = (y0 + y1) / 2
    gbox(x0, x1, ym - .03, ym + .03, 2, h, mat('gback', '#3a2618', .7))
    for z in (2, 15, 28):
        gbox(x0, x1, y0, y1, z - 2, z, frame); gbox(x0, x1, y1 - .03, y1, z - 3, z, edge)
    for xx in (x0, x1 - .08): gbox(xx, xx + .08, y0, y1, 0, h + 2, frame)
    gbox(x0 - .04, x1 + .04, y0 - .02, y1 + .02, h, h + 3, edge)
    rs = random.Random(31)
    bagc = ['#d99a2b', '#c0302a', '#2f6fb8', '#3f8a4a', '#e8c23a', '#7a2a5a', '#f08a2a']
    for z in (2, 15, 28):
        x = x0 + .2
        while x < x1 - .15:
            c = bagc[rs.randrange(len(bagc))]
            if z == 28 or rs.random() < .5:
                ball(G(x, y1 - .18, z + 4), .09, mat('bag' + c, c, .5), (1, .55, 1.4))
            else:
                gbox_at(G(x, y1 - .18, z), .14, .1, .1, mat('box' + c, c, .6), mat('boxband', '#e8e2d0', .7))
            x += .2
    for z in (2, 15, 28):
        x = x0 + .3
        while x < x1:
            gbox(x, x + .08, y1 + .005, y1 + .01, z - 2.6, z - 1, mat('tag', '#e8e2d0', .8), bevel=0); x += .6

def vitrine():
    """무기 유리장: 나무 받침 + 유리 상자 (안에 붉은 천 · 권총 · 칼 · 탄약)"""
    D = VITRINE; x0, x1, y0, y1, h = D['x0'], D['x1'], D['y0'], D['y1'], D['h']
    base = mat('vb', '#3f2819', .5, tex='noise', scale=12); gold = mat('vg', '#c9a23e', .3, .8); velvet = mat('vv', '#6a1418', .95, emit=.08)
    gbox(x0, x1, y0, y1, 0, 18, base)
    x = x0 + .15
    while x < x1 - .5: gbox(x, x + .55, y1, y1 + .02, 4, 15, mat('vp', '#4b3120', .55)); x += .62
    gbox(x0 + .04, x1 - .04, y0 + .04, y1 - .04, 18, 19, velvet, bevel=0)
    for (a, b) in ((x0, x0 + .04), (x1 - .04, x1)):
        for (c, d) in ((y0, y0 + .04), (y1 - .04, y1)): gbox(a, b, c, d, 18, h, gold, bevel=0)
    for (c, d) in ((y0, y0 + .04), (y1 - .04, y1)): gbox(x0, x1, c, d, h - 1, h, gold, bevel=0)
    for (a, b) in ((x0, x0 + .04), (x1 - .04, x1)): gbox(a, b, y0, y1, h - 1, h, gold, bevel=0)
    pist = mat('vpist', '#1e2024', .35, .6); steel = mat('vsteel', '#c9ced6', .2, .9); hd = mat('vhd', '#2a1a12', .6); shell = mat('vshell', '#d8b24a', .3, .85)
    k = 0; x = x0 + .3; ym = (y0 + y1) / 2
    while x < x1 - .2:
        if k % 3 == 0:   # 권총
            gbox_at(G(x, ym, 19), .2, .07, .035, pist); gbox_at(G(x - .07, ym + .06, 19), .05, .1, .035, pist)
        elif k % 3 == 1:   # 칼
            gbox_at(G(x + .04, ym, 19), .22, .03, .01, steel); gbox_at(G(x - .1, ym, 19), .08, .04, .02, hd)
        else:   # 탄약 한 줄
            for q in range(5): cylw(G(x - .08 + q * .04, ym, 20.6), 'Z', .12, .012, shell)
        x += .36; k += 1
    gbox(x0 + .04, x1 - .04, y0 + .04, y1 - .04, 29, 30, mat('vglass', '#dff0f6', .05, emit=.04), bevel=0).hide_render = True

def arms():
    """탄약 상자 더미 + 세워 둔 총 거치대"""
    D = ARMS; x0, x1, y0, y1 = D['x0'], D['x1'], D['y0'], D['y1']
    crate = mat('cr', '#4a5634', .8, tex='noise', scale=10); band = mat('crb', '#2a2e22', .7); stencil = mat('crs', '#d8d0a0', .8)
    ym = (y0 + y1) / 2
    for (cx, z, sx) in ((11.35, 0, .8), (11.35, 9, .8), (12.05, 0, .55), (11.35, 18, .7)):
        gbox(cx - sx / 2, cx + sx / 2, ym - .3, ym + .3, z, z + 9, crate)
        gbox(cx - sx / 2 - .01, cx + sx / 2 + .01, ym - .31, ym + .31, z + 3.5, z + 5, band, bevel=0)
        gbox(cx - .1, cx + .1, ym + .3, ym + .31, z + 5.5, z + 7.5, stencil, bevel=0)
    # 뚜껑 열린 상자 (탄약이 보인다)
    gbox(11.95, 12.45, ym - .27, ym + .27, 9, 10, mat('crin', '#3a2a18', .8), bevel=0)
    for q in range(6):
        for r in range(3): cylw(G(12.0 + q * .075, ym - .17 + r * .17, 11.5), 'Z', .09, .018, mat('crshell', '#d8b24a', .3, .85))
    # 총 거치대 (A자 나무틀에 소총 다섯 자루를 세워 둔다)
    wd = mat('rk', '#6a4428', .55, tex='noise', scale=14)
    gbox(12.6, 13.7, y0 + .05, y1 - .05, 0, 3, wd)
    gbox(12.6, 13.7, ym - .04, ym + .04, 28, 31, wd)
    for xx in (12.62, 13.62): gbox(xx, xx + .06, ym - .04, ym + .04, 0, 31, wd)
    blk = mat('gunb', '#1c1e22', .45, .55); wood2 = mat('gunw', '#6a4228', .5); mt = mat('gunm', '#3a3e44', .35, .8)
    for k in range(5):
        x = 12.78 + k * .2
        b = G(x, ym + .1, 3); t = G(x, ym - .02, 40)
        rod(b, b + (t - b) * .25, .028, wood2 if k % 2 else blk); rod(b + (t - b) * .25, b + (t - b) * .55, .03, blk); rod(b + (t - b) * .55, t, .01, mt)
        if k % 2 == 0: rod(b + (t - b) * .4 + Vector((0, -.02, 0)), b + (t - b) * .4 + Vector((0, -.12, -.02)), .016, blk)

def clothes_rack(x0, x1, yc, seed, along_j=False):
    """옷걸이 (바퀴 달린 쇠 봉) 에 옷이 빽빽하게 · 184차 along_j: 봉이 j를 따라 (x0 · x1 = j 범위 · yc = 가운데 i)"""
    chrome = mat('rkc', '#c9ced6', .2, .95); blk = mat('rkw', '#1a1a1c', .5)
    GG = (lambda a, b, z=0.0: G(b, a, z)) if along_j else G
    bx = (lambda a0, a1, b0, b1, z0, z1, m, bevel=.008: gbox(b0, b1, a0, a1, z0, z1, m, bevel=bevel)) if along_j else gbox
    for xx in (x0, x1):
        rod(GG(xx, yc, 2), GG(xx, yc, 46), .018, chrome)
        rod(GG(xx, yc - .3, 2), GG(xx, yc + .3, 2), .016, chrome)
        for d in (-.3, .3): ball(GG(xx, yc + d, 1), .03, blk)
    rod(GG(x0, yc, 46), GG(x1, yc, 46), .015, chrome)
    rs = random.Random(seed)
    cols = ['#2a3a5a', '#5a1a1c', '#e8e4da', '#3a4a2e', '#c9a23e', '#1e1e22', '#7a5a8a', '#b84a2e', '#4a6a8a', '#8a7a62', '#2f5a4a', '#d8b8a0']
    n = int((x1 - x0) / .085)
    for k in range(n):
        x = x0 + .1 + k * (x1 - x0 - .2) / max(1, n - 1)
        c = cols[rs.randrange(len(cols))]
        L = 18 + rs.random() * 12   # 옷 길이 (px)
        w = .2 + rs.random() * .07
        tilt = (rs.random() - .5) * .04
        bx(x - .014 + tilt, x + .014 + tilt, yc - w, yc + w, 46 - 2 - L, 46 - 2, mat('cl' + c, c, .85, tex='noise', scale=26))
        rod(GG(x, yc - .08, 44.5), GG(x, yc, 46.5), .004, chrome); rod(GG(x, yc + .08, 44.5), GG(x, yc, 46.5), .004, chrome)
        if rs.random() < .4: bx(x - .016 + tilt, x + .016 + tilt, yc - w * .3, yc + w * .3, 46 - 2 - L * .55, 46 - 3, mat('cl2' + c, cols[(cols.index(c) + 3) % len(cols)], .85), bevel=0)

def rack_a(): clothes_rack(RACKS[0][0], RACKS[0][1], RACKS[0][2], 7, True)
def rack_b(): clothes_rack(RACKS[1][0], RACKS[1][1], RACKS[1][2], 8, True)

PERCH = (9.05, 2.65, 24 + 9)   # 170차: 섬 카운터 오른쪽 끝
def parrot(crest_up):
    """80차: 유황앵무를 다시 — 알 모양 몸 · 깃 겹친 날개 · 노란 속깃 꼬리 · 굽은 갈고리 부리 · 흰 눈테 · 뺨의 옅은 노랑 · 앞으로 휘는 볏 · 횃대를 쥔 발가락(앞 둘 · 뒤 둘)"""
    white = mat('pw', '#f1eee6', .82); cream = mat('pc', '#e8e1cf', .85); shade = mat('ps', '#d6d0c2', .9)
    yellow = mat('py', '#f0c632', .65); ylight = mat('pyl', '#f6dc6a', .7); cheek = mat('pk', '#efe0a2', .85)
    beak = mat('pb', '#2c2826', .35); beak2 = mat('pb2', '#4a4442', .4); foot = mat('pf', '#867b80', .7)
    eye = mat('pe', '#120e0c', .15); ring = mat('pr', '#e4ecf4', .5)
    p = G(*PERCH)
    face = (G(0, 1, 0) - G(0, 0, 0)).normalized() * .6 + (G(-1, 0, 0) - G(0, 0, 0)).normalized() * .4
    face.normalize()
    up = Vector((0, 0, 1)); side = Vector((-face.y, face.x, 0))
    def ell(c, r, m, sc, zdir):
        o = ball(c, r, m, sc); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = zdir.normalized().to_track_quat('Z', 'Y'); return o
    def taper(pts, r0, r1, m):
        n = len(pts) - 1
        for k in range(n):
            ra = r0 + (r1 - r0) * k / n; rb = r0 + (r1 - r0) * (k + 1) / n
            rod(pts[k], pts[k + 1], (ra + rb) / 2, m, 10); ball(pts[k + 1], rb, m)
        ball(pts[0], r0, m)
    lean = (up * .92 - face * .25).normalized()   # 몸은 살짝 앞으로 기울었다
    core = p + up * .17
    ell(core, .1, white, (1, .92, 1.5), lean)                       # 몸통 (알 모양)
    ell(core + face * .035 - up * .02, .085, cream, (1, .9, 1.25), lean)   # 가슴 · 배 (조금 노르스름)
    # 날개: 어깨에서 꼬리 쪽으로 내려가는 겹깃 (가장 바깥 깃은 조금 그늘)
    for sd in (-1, 1):
        sv = side * sd
        sh = core + up * .07 + sv * .07 - face * .02
        tip = core - up * .14 + sv * .055 - face * .1
        ell((sh + tip) / 2, .06, white, (.5, 1, 1.75), (sh - tip))
        for k in range(3):
            q = .35 + k * .22
            c = sh + (tip - sh) * q + sv * .012 - face * .01
            ell(c, .03, shade if k == 2 else white, (.45, .9, 1.9), (sh - tip))
    # 꼬리: 흰 겉깃 + 노란 속깃
    t0 = core - up * .1 - face * .07
    t1 = t0 - up * .12 - face * .08
    taper([t0, (t0 + t1) / 2, t1], .038, .02, white)
    taper([t0 - up * .01 + face * .012, t1 - up * .005 + face * .01], .024, .014, ylight)
    # 머리
    head = p + up * .335 + face * .035
    ball(head, .076, white)
    ball(head - up * .03 + face * .01, .065, white)               # 목
    for sd in (-1, 1):
        sv = side * sd
        ell(head + face * .012 + sv * .05 - up * .02, .026, cheek, (.6, 1, 1), sv)   # 뺨의 옅은 노랑
        er = head + face * .035 + sv * .052 + up * .01
        ell(er, .019, ring, (.5, 1, 1), sv)                       # 흰 눈테
        ball(er + sv * .008 + face * .002, .011, eye)
    # 부리: 위 부리는 굵게 나와 아래로 휘는 갈고리, 아래 부리는 짧고 둥글게
    b0 = head + face * .062 + up * .005
    taper([b0, b0 + face * .03 - up * .006, b0 + face * .046 - up * .03, b0 + face * .04 - up * .052], .03, .006, beak)
    ball(b0 + face * .018 - up * .03, .019, beak2, (1, 1, .8))
    # 볏: 일곱 깃 — 세우면 부채처럼 펼쳐져(앞쪽 깃은 짧게 앞으로, 뒤쪽 깃은 길게 위로) 끝이 앞으로 말리고, 내리면 뒤로 누워 끝만 살짝 들린다
    for k in range(7):
        q = k / 6                                   # 0 = 이마 쪽 · 1 = 뒤통수 쪽
        a = (k % 3 - 1) * .5
        base = head + up * (.05 + .012 * math.sin(q * math.pi)) + face * (.03 - .055 * q) + side * a * .022
        lat = side * a * .05
        if crest_up:
            th = math.radians(-28 + 70 * q)
            d = (up * math.cos(th) - face * math.sin(th)).normalized()
            L = .1 + .08 * math.sin(q * math.pi * .9)
            curl = face * (.03 + .03 * (1 - q))
            pts = [base, base + d * L * .4 + lat * .4, base + d * L * .8 + lat * .8 + curl * .4, base + d * L + lat + curl]
        else:
            L = .09 + .05 * q
            pts = [base, base - face * L * .45 + up * .012 + lat * .4, base - face * L * .85 + up * .025 + lat * .8, base - face * L + up * (.05 + .03 * q) + lat]
        taper(pts, .013, .004, yellow if k % 2 == 0 else ylight)
    # 발: 횃대를 감싸 쥔 발가락 (앞 둘 · 뒤 둘)
    for sd in (-1, 1):
        sv = side * sd
        ankle = p + up * .045 + sv * .032
        ball(ankle, .016, foot)
        for f, (dz, ff) in enumerate(((.0, 1), (.0, 1), (.0, -1), (.0, -1))):
            spread = sv * (.012 if f % 2 else -.004)
            t_mid = ankle + face * .028 * ff - up * .02 + spread
            t_end = t_mid + face * .012 * ff - up * .022
            taper([ankle, t_mid, t_end], .009, .005, foot)

def lamp():
    cord = mat('cord', '#14100c', .8); shade = mat('shade', '#7a5432', .6); trim = mat('ltrim', '#9a7048', .5, .3); bulb = mat('bulb', '#fff0c0', .2, emit=8)
    p = G(0, 0, 0)
    rod(p + Vector((0, 0, 60 / ZP)), p + Vector((0, 0, 140 / ZP)), .01, cord)
    me = bpy.data.meshes.new('shade'); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=18, radius1=.26, radius2=.08, depth=.2)
    bm.to_mesh(me); bm.free(); me.materials.append(shade)
    o = bpy.data.objects.new('shade', me); col.objects.link(o); o.location = p + Vector((0, 0, 56 / ZP))
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .012
    for f in me.polygons: f.use_smooth = True
    ball(p + Vector((0, 0, 52.5 / ZP)), .07, bulb)
    cylw(p + Vector((0, 0, 60.5 / ZP)), 'Z', .03, .08, trim)

# ───────── 굽기 ─────────
def color_decode(png):
    a = np.asarray(Image.open(png).convert('RGBA'), dtype=np.float32)
    H, W = a.shape[0] // SS, a.shape[1] // SS
    pre = a.copy(); pre[..., :3] *= a[..., 3:4] / 255
    blk = pre.reshape(H, SS, W, SS, 4).mean((1, 3)); al = blk[..., 3]
    rgb = np.where(al[..., None] > 0, blk[..., :3] / np.maximum(al[..., None], 1e-3) * 255, 0)
    out = np.zeros((H, W, 4), np.uint8); out[..., :3] = np.clip(rgb, 0, 255); out[..., 3] = np.where(al >= 128, 255, 0)
    return out
def lights(night):
    for o in [o for o in col.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o, do_unlink=True)
    def add(kind, loc, energy, color, size=1.0, rot=None):
        d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = color
        if kind == 'AREA': d.size = size
        if kind == 'POINT': d.shadow_soft_size = size
        o = bpy.data.objects.new('l', d); col.objects.link(o); o.location = loc
        if rot: o.rotation_euler = rot
    # 천장 쪽 부드러운 빛 (방 전체) · 매달린 등 넷 · 창빛 · 문빛 · 냉장고 앞 찬빛 · 진열장 빛
    add('AREA', G(RW / 2, RD / 2, 150) + Vector((0, 0, 1.5)), 1500 if not night else 760, (1, .92, .8), 13)
    for (i, j) in LAMPS: add('POINT', G(i, j, 50), 320, (1, .82, .55), .1)
    if not night: add('AREA', G(-1.5, (WIN[0] + WIN[1]) / 2, 46), 520, (.85, .92, 1), 1.6, (0, -math.pi / 2, 0))
    if not night: add('AREA', G(1.6, RD + 1.4, 34), 320, (1, .94, .82), 1.3, (math.radians(70), 0, 0))
    add('POINT', G(6.5, 8.5, 70), 90 if not night else 45, (1, .85, .65), .5)
    add('AREA', G(7.0, 2.4, 46), 620 if not night else 500, (1, .93, .82), 7, (math.radians(90), 0, 0))
    add('AREA', G(2.0, 2.2, 50), 260 if not night else 200, (1, .93, .82), 3, (math.radians(90), 0, 0))
    add('POINT', G(12.1, 1.6, 30), 90, (.8, .9, 1), .4)
    for xm in (11.27, 13.02): add('POINT', G(xm, .45, 40), 35, (.85, .93, 1), .3)
    bgn.inputs[1].default_value = .55 if not night else .3

def render(path, W=880, H=560, ax=410, ay=116):
    frame(W, H, ax, ay); sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    return color_decode(path)

meta = {}
def save(name, arr, ax, ay):
    A = arr[..., 3]; ys, xs = np.nonzero(A)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    Image.fromarray(arr[y0:y1, x0:x1], 'RGBA').save(f'{OUT}/{name}.png', optimize=True)
    meta[name] = [int(x0 - ax), int(y0 - ay), int(x1 - x0), int(y1 - y0)]

ONLY_PARROT = '--parrot' in sys.argv
ONLY_ROOM = '--room' in sys.argv   # 116차: 방(낮 · 밤)만 다시 굽는다
NO_PARROT = '--noparrot' in sys.argv   # 170차: 앵무새는 예전 그림을 옮겨 쓴다 (횃대 자리만큼 meta를 옮긴다)
if '--fast' in sys.argv: sc.cycles.samples = 12
if '--racks' in sys.argv:   # 184차: 옷걸이 둘만 다시 굽는다 (방 · 카운터 · 앵무새는 그대로)
    lights(False)
    for name, fn in (('shop-rack-a', rack_a), ('shop-rack-b', rack_b)):
        objs = new_objs(fn)
        save(name, render(f'{TMP}/{name}.png'), 410, 116)
        for o in objs: o.hide_render = True
    old = json.load(open(f'{OUT}/shop.json')); old.update(meta); json.dump(old, open(f'{OUT}/shop.json', 'w'))
    print('[shop] racks', meta, flush=True); sys.exit(0)
room_objs = [] if ONLY_PARROT else new_objs(lambda: room(False))
for night in (() if ONLY_PARROT else (False, True)):
    if night:
        for o in room_objs: bpy.data.objects.remove(o, do_unlink=True)
        room_objs = new_objs(lambda: room(True))
    lights(night)
    save(f'shop-room-{"night" if night else "day"}', render(f'{TMP}/room{int(night)}.png'), 410, 116)
if ONLY_ROOM:
    old = json.load(open(f'{OUT}/shop.json')); old.update(meta); json.dump(old, open(f'{OUT}/shop.json', 'w')); sys.exit(0)
for o in room_objs: o.hide_render = True
lights(False)
if ONLY_PARROT:
    meta.update(json.load(open(f'{OUT}/shop.json')))
else:
    # 바닥에 홀로 선 것들: 따로 구워 게임이 사람과 앞뒤를 맞춘다 (32px 띠)
    for name, fn in (('shop-counter', counter), ('shop-gondola', gondola), ('shop-vitrine', vitrine), ('shop-arms', arms), ('shop-rack-a', rack_a), ('shop-rack-b', rack_b)):
        objs = new_objs(fn)
        save(name, render(f'{TMP}/{name}.png'), 410, 116)
        for o in objs: o.hide_render = True
if NO_PARROT:
    old = json.load(open(f'{OUT}/shop.json'))
    OLD_PERCH = (8.35, 2.45)
    dx = ((PERCH[0] - PERCH[1]) - (OLD_PERCH[0] - OLD_PERCH[1])) * 32; dy = ((PERCH[0] + PERCH[1]) - (OLD_PERCH[0] + OLD_PERCH[1])) * 16
    for k in ('shop-parrot-0', 'shop-parrot-1'):
        v = list(old[k]); v[0] += dx; v[1] += dy; meta[k] = v
    meta['shop-lamp'] = old['shop-lamp']
    json.dump(meta, open(f'{OUT}/shop.json', 'w'))
    print('[shop] done', meta, flush=True); sys.exit(0)
sc.cycles.samples = 128
for up in (False, True):
    objs = new_objs(lambda: parrot(up))
    pc = G(*PERCH)
    bpy.context.view_layer.update()
    for o in objs: o.matrix_world = Matrix.Translation(pc) @ Matrix.Scale(1.7, 4) @ Matrix.Translation(-pc) @ o.matrix_world
    RM[0] = MPP / 2
    save(f'shop-parrot-{int(up)}', render(f'{TMP}/parrot{int(up)}.png', 1152, 800, 544, 220), 544, 220)
    RM[0] = MPP
    meta[f'shop-parrot-{int(up)}'] = [v / 2 for v in meta[f'shop-parrot-{int(up)}']]
    for o in objs: bpy.data.objects.remove(o, do_unlink=True)
sc.cycles.samples = 64
objs = new_objs(lamp)
frame(32, 128, 16, 120); sc.render.filepath = f'{TMP}/lamp.png'; bpy.ops.render.render(write_still=True)
save('shop-lamp', color_decode(f'{TMP}/lamp.png'), 16, 120)
json.dump(meta, open(f'{OUT}/shop.json', 'w'))
print('[shop] done', meta, flush=True)
