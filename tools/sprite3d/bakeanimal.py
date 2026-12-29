"""56차: 네발짐승(떠돌이 개 · 검은 염소)을 사람과 같은 방식으로 굽는다 — 3D 몸 → 도트, 구역 팔레트(L = 구역×16 + 음영).
사용법: python3 bakeanimal.py '{"animal":"dog","scale":2}' <출력폴더>
출력: b-dg-dog-u.png/json (개) · b-gt-goat-u.png/json (염소). 게임은 사람 몸과 똑같이 읽는다 (sprites.ts MON16).
구역: 털 3 · 배·가슴의 밝은 털 9 · 얼룩 12 · 코·발바닥·발굽 15 · 눈 6 · 뿔 13 · 혀·입속 1 · 긴 털(염소 수염·치마털) 4"""
import sys, os, json, math, time
import bpy, addon_utils
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
import rig, body
from rig import Part, limb, blob, finish, bind, make_armature, autow, rigid

job = json.loads(sys.argv[1]); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
ANIMAL = job.get('animal', 'dog')
TMP = f'/tmp/bakeanimal_{os.getpid()}'; os.makedirs(TMP, exist_ok=True)
SCALE = int(job.get('scale', 2))
CELL_W, CELL_H, FOOT = 96 * SCALE, 100 * SCALE, (48 * SCALE, 82 * SCALE)
MPP = .034 / SCALE; SS = 2; SAMPLES = int(job.get('samples', 12))
DIRS = {'se': 90, 'sw': 0, 'ne': 180, 'nw': 270, 's': 45, 'e': 135, 'n': 225, 'w': 315}
LREF = float(job.get('lref', .80))

# ── 장면: bake.py와 같은 카메라 · 빛 ──
sc = bpy.context.scene
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.dither_intensity = 0
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.resolution_x = CELL_W * SS; sc.render.resolution_y = CELL_H * SS
world = bpy.data.worlds.new('w'); sc.world = world
try:
    bg = world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .45, .55, 1); bg.inputs[1].default_value = .55
except Exception:
    world.use_nodes = True; bg = world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .45, .55, 1); bg.inputs[1].default_value = .55
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
rot = Matrix.Rotation(math.radians(45), 3, 'Z') @ Matrix.Rotation(math.radians(60), 3, 'X')
up = rot @ Vector((0, 1, 0)); fwd = rot @ Vector((0, 0, -1)); right = rot @ Vector((1, 0, 0))
cam_d.ortho_scale = max(CELL_W, CELL_H) * MPP
off_y = (FOOT[1] - CELL_H / 2) * MPP; off_x = (FOOT[0] - CELL_W / 2) * MPP
cam.matrix_world = Matrix.Translation(up * off_y - right * off_x - fwd * 30) @ rot.to_4x4()
def sun(direction, energy, color, angle):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = energy; d.color = color; d.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', d); sc.collection.objects.link(o)
    o.rotation_euler = Vector(direction).normalized().to_track_quat('-Z', 'Y').to_euler()
sun(-(-right * .75 + (-fwd) * .55 + Vector((0, 0, 1.1))), 3.6, (1, .96, .9), 6)
sun(-(right * .6 + fwd * .9 + Vector((0, 0, .6))), 2.2, (.75, .85, 1), 10)

def engine(kind):
    if kind == 'cycles':
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False
        sc.cycles.max_bounces = 3; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.5
        sc.render.use_persistent_data = True
    else:
        sc.render.engine = 'BLENDER_WORKBENCH'
        sh = sc.display.shading
        sh.light = 'FLAT'; sh.color_type = 'MATERIAL'
        sh.show_shadows = False; sh.show_cavity = False; sh.show_object_outline = False
        try: sh.show_specular_highlight = False
        except Exception: pass
        sc.display.render_aa = 'OFF'

V = Vector
rm = body.rmat

# ───────── 뼈대 (앞 = -Y, 왼쪽 = +X) ─────────
def quad_bones(k):
    """k: 몸 크기 값 — L 몸통 길이 · H 어깨 높이 · W 다리 사이 반폭 · N 목 길이 · HD 머리 길이"""
    L, H, W, N = k['L'], k['H'], k['W'], k['N']
    yb, yf = L * .5, -L * .5
    B = {
        'hips': ((0, yb, H * .98), (0, yb * .2, H * 1.0), None),
        'chest': ((0, yb * .2, H * 1.0), (0, yf, H * 1.02), 'hips'),
        'neck': ((0, yf, H * 1.06), (0, yf - N * .45, H + N * .8), 'chest'),
        'head': ((0, yf - N * .45, H + N * .8), (0, yf - N * .45 - k['HD'], H + N * .75), 'neck'),
        'tail': ((0, yb + .01, H * 1.02), (0, yb + k['T'], H * 1.02 - k['T'] * .35), 'hips'),
    }
    for side, s in ((1, 'L'), (-1, 'R')):
        x = side * W
        B[f'fthigh.{s}'] = ((x, yf + .03, H * .92), (x, yf + .01, H * .5), 'chest')
        B[f'fshin.{s}'] = ((x, yf + .01, H * .5), (x, yf + .02, H * .07), f'fthigh.{s}')
        B[f'fpaw.{s}'] = ((x, yf + .02, H * .07), (x, yf - .04, .015), f'fshin.{s}')
        B[f'bthigh.{s}'] = ((x * .95, yb - .02, H * .92), (x * .95, yb + .06, H * .5), 'hips')
        B[f'bshin.{s}'] = ((x * .95, yb + .06, H * .5), (x * .95, yb - .01, H * .08), f'bthigh.{s}')
        B[f'bpaw.{s}'] = ((x * .95, yb - .01, H * .08), (x * .95, yb - .06, .015), f'bshin.{s}')
    return B

SIZES = {
    'dog': dict(L=.5, H=.4, W=.072, N=.15, HD=.2, T=.15),
    'goat': dict(L=.6, H=.48, W=.095, N=.17, HD=.22, T=.1),
    'wolf': dict(L=.8, H=.6, W=.09, N=.2, HD=.28, T=.3),   # 60차 8층 그림자늑대 → 198차 더 크게 (다리 · 몸 · 머리)
    'pup': dict(L=.36, H=.24, W=.068, N=.08, HD=.13, T=.1),   # 340차 루카의 날개 달린 짐승 — 강아지 몸집(머리가 크고 다리가 짧다)
    'stag': dict(L=.74, H=.66, W=.1, N=.3, HD=.26, T=.08),   # 60차 8층 필드 보스 오르넬
}
K = SIZES[ANIMAL]
BONES = quad_bones(K)
if ANIMAL == 'pup':   # 340차: 날개(안쪽 · 바깥쪽) 두 쌍 · 제 몸보다 긴 꼬리 네 마디 · 귀 두 짝
    _H, _yb, _yf = K['H'], K['L'] * .5, -K['L'] * .5
    _t = [(0, _yb + .01, _H * 1.06), (0, _yb + .12, _H * 1.3), (0, _yb + .235, _H * 1.42), (0, _yb + .345, _H * 1.36), (0, _yb + .44, _H * 1.5)]
    BONES['tail'] = (_t[0], _t[1], 'hips')
    for q in (1, 2, 3): BONES[f'tail{q}'] = (_t[q], _t[q + 1], 'tail' if q == 1 else f'tail{q - 1}')
    for _sx, _s in ((1, 'L'), (-1, 'R')):
        _r, _e, _w = (_sx * .05, _yf + .13, _H * 1.27), (_sx * .105, _yf + .17, _H * 1.27 + .15), (_sx * .15, _yf + .30, _H * 1.27 + .2)
        BONES[f'wing.{_s}'] = (_r, _e, 'chest'); BONES[f'wtip.{_s}'] = (_e, _w, f'wing.{_s}')
        _h1 = BONES['head'][0]; BONES[f'ear.{_s}'] = ((_sx * .07, _h1[1] - .01, _h1[2] + .085), (_sx * .115, _h1[1] - .005, _h1[2] - .01), 'head')
arm = make_armature(BONES)
def bv(n, end):
    a, b, _ = BONES[n]; return V(a if end == 0 else b)
LEG_NAMES = [n for n in BONES if n[1:] .startswith(('thigh', 'shin', 'paw'))]
body_w = autow({n: (V(a), V(b)) for n, (a, b, _) in BONES.items()}, ['hips', 'chest', 'neck'], power=4)

def leg(P, s, front, fur, dark, thick):
    """다리 하나: 넓적다리 · 정강이 · 발 (뒷다리는 발목이 뒤로 꺾인다)"""
    pre = 'f' if front else 'b'
    t0, t1 = bv(f'{pre}thigh.{s}', 0), bv(f'{pre}thigh.{s}', 1)
    s0, s1 = bv(f'{pre}shin.{s}', 0), bv(f'{pre}shin.{s}', 1)
    p0, p1 = bv(f'{pre}paw.{s}', 0), bv(f'{pre}paw.{s}', 1)
    names = [f'{pre}thigh.{s}', f'{pre}shin.{s}', f'{pre}paw.{s}']
    bones = {n: (bv(n, 0), bv(n, 1)) for n in names}
    w = autow(bones, names, power=8)
    th = thick * (1.25 if not front else 1.0)
    limb(P, t0 + V((0, 0, .04)), t1, [(0, th * 1.3, th * 1.6), (.45, th * 1.1, th * 1.25), (1, th * .72, th * .8)], fur, None, segs=10)
    limb(P, s0, s1, [(0, th * .7, th * .76), (.6, th * .56, th * .6), (1, th * .52, th * .56)], fur, None, segs=8)
    blob(P, s0, (th * .62, th * .66, th * .62), fur, None, segs=8, rings=6)   # 무릎 · 발목 이음
    blob(P, (p0 + p1) / 2 + V((0, 0, .004)), (th * .55, th * .85, th * .42), dark if ANIMAL in ('goat', 'stag') else fur, None, segs=10, rings=6)
    if ANIMAL in ('dog', 'wolf', 'pup'):   # 발가락 끝 · 발톱은 어둡게
        blob(P, p1 + V((0, .006, .006)), (th * .5, th * .3, th * .22), dark, None, segs=8, rings=5)
    return w

def build_dog():
    fur, belly, spot, dark, eye, tongue = rm('top', .85, .1), rm('gown', .85, .1), rm('crest', .85, .1), rm('dark', .4, .3), rm('eye', .2, .4), rm('skin', .5, .2)
    H, L = K['H'], K['L']
    yb, yf = L * .5, -L * .5
    # 몸통: 엉덩이 → 잘록한 허리(갈비가 비친다) → 깊은 가슴
    P = Part('dog.body')
    limb(P, V((0, yb + .06, H * 1.0)), V((0, yf - .06, H * 1.03)), [(0, .055, .065), (.12, .078, .092), (.38, .064, .082), (.62, .076, .108), (.82, .084, .122), (1, .06, .085)], fur, None, segs=14)
    limb(P, V((0, yb - .06, H * .93)), V((0, yf + .02, H * .9)), [(0, .03, .03), (.5, .045, .06), (1, .05, .075)], belly, None, segs=10)   # 배 · 가슴 아래 밝은 털
    for k in range(4):   # 마른 갈비 줄 (옆구리에 비치는 등뼈 아래 줄무늬)
        y = .02 - k * .045
        for sx in (1, -1):
            blob(P, V((sx * .062, y, H * .97)), (.006, .012, .045), fur, None, segs=6, rings=5)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    # 얼룩 (얼룩이 털빛일 때만 다른 색 — 다른 털빛은 같은 색으로 칠한다)
    P = Part('dog.spots')
    blob(P, V((.05, .1, H * 1.04)), (.04, .07, .05), spot, None, segs=10, rings=7)
    blob(P, V((-.04, -.12, H * 1.06)), (.05, .05, .055), spot, None, segs=10, rings=7)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    # 목 · 머리
    P = Part('dog.head')
    n0, n1 = bv('neck', 0), bv('neck', 1)
    limb(P, n0 + V((0, .03, -.02)), n1, [(0, .065, .085), (1, .05, .058)], fur, None, segs=10)
    hc = bv('head', 0) + V((0, -.02, .005))
    blob(P, hc, (.078, .084, .072), fur, None, segs=14, rings=10)
    sn0, sn1 = hc + V((0, -.05, -.018)), hc + V((0, -.15, -.036))
    limb(P, sn0, sn1, [(0, .046, .042), (.7, .033, .03), (1, .027, .024)], fur, None, segs=10)
    blob(P, sn1 + V((0, -.004, .006)), (.018, .012, .013), dark, None, segs=8, rings=5)   # 코
    limb(P, sn0 + V((0, .0, -.018)), sn1 + V((0, .01, -.016)), [(0, .02, .01), (1, .014, .007)], belly, None, segs=8)   # 아래턱
    for sx in (1, -1):
        blob(P, hc + V((sx * .04, -.058, .024)), (.013, .009, .011), eye, None, segs=8, rings=5)
        # 반쯤 선 세모 귀 (끝이 살짝 접힌다)
        e0 = hc + V((sx * .04, .014, .05)); e1 = e0 + V((sx * .025, .012, .06))
        limb(P, e0, e1, [(0, .028, .012), (.6, .018, .008), (1, .005, .004)], fur, None, segs=6)
    blob(P, sn1 + V((0, .03, -.024)), (.009, .016, .004), tongue, None, segs=6, rings=4)   # 혀끝 (헐떡일 때 보인다)
    ob = finish(P)
    hw = lambda co: {'head': 1.0} if co.y < n1.y + .03 else {'neck': .6, 'head': .4}
    bind(ob, arm, hw, subsurf=1)
    # 다리 넷
    for s in ('L', 'R'):
        for front in (True, False):
            P = Part(f'dog.leg.{front}.{s}')
            w = leg(P, s, front, fur, dark, .04)
            ob = finish(P); bind(ob, arm, w, subsurf=1)
    # 꼬리: 말려 올라간다
    P = Part('dog.tail')
    t0, t1 = bv('tail', 0), bv('tail', 1)
    mid = (t0 + t1) / 2 + V((0, .0, -.01))
    limb(P, t0, mid, [(0, .022, .024), (1, .018, .02)], fur, None, segs=8)
    limb(P, mid, t1 + V((0, .01, .03)), [(0, .018, .02), (1, .007, .008)], fur, None, segs=8)   # 끝이 살짝 들린다
    ob = finish(P); bind(ob, arm, rigid('tail'), subsurf=1)

SITP = -26
def build_pup():
    """340차 루카의 날개 달린 짐승: 크림색 강아지 — 큰 머리 · 짧은 주둥이 · 늘어진 밤색 귀 · 통통한 다리(흰 양말) · 복슬복슬한 가슴털 ·
    깃이 층층이 겹친 흰 날개(깃 끝은 연한 금빛) · 제 몸보다 긴 꼬리와 밤색 붓털. 예전 그림은 점을 네모로 쌓아 각이 졌다"""
    from rig import loft
    fur, white, spot, dark, eye, tongue = rm('top', .9, .08), rm('gown', .9, .08), rm('crest', .9, .08), rm('dark', .35, .45), rm('eye', .12, .7), rm('skin', .5, .2)
    feather, tipm = rm('bottom', .8, .1), rm('wood', .8, .1)
    H, L = K['H'], K['L']; yb, yf = L * .5, -L * .5
    # 몸통: 둥근 엉덩이 → 통통한 배 → 복슬한 가슴
    P = Part('pup.body')
    limb(P, V((0, yb + .035, H * 1.02)), V((0, yf - .02, H * 1.1)), [(0, .05, .055), (.14, .084, .09), (.4, .088, .092), (.7, .092, .1), (.9, .086, .098), (1, .06, .07)], fur, None, segs=16)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('pup.belly')
    limb(P, V((0, yb - .06, H * .8)), V((0, yf + .03, H * .84)), [(0, .04, .034), (.5, .06, .05), (1, .06, .06)], white, None, segs=12)
    blob(P, V((0, yf - .015, H * .98)), (.072, .05, .088), white, None, segs=14, rings=10)   # 가슴털
    for sx, z, r in ((.035, .84, .03), (-.03, .8, .03), (0, .74, .028)): blob(P, V((sx, yf - .045, H * z)), (r, r * .8, r * 1.3), white, None, segs=8, rings=6)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('pup.spots')   # 등과 엉덩이의 밤색 얼룩
    blob(P, V((.03, yb - .015, H * 1.2)), (.07, .078, .055), spot, None, segs=12, rings=8)
    blob(P, V((-.062, .0, H * 1.12)), (.036, .06, .05), spot, None, segs=10, rings=7)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    # 목 · 머리 (머리가 몸통만큼 크다)
    P = Part('pup.head')
    n0, n1 = bv('neck', 0), bv('neck', 1)
    limb(P, n0 + V((0, .04, -.02)), n1 + V((0, -.01, .02)), [(0, .07, .08), (1, .068, .07)], fur, None, segs=12)
    hc = bv('head', 0) + V((0, -.035, .035))
    blob(P, hc, (.106, .1, .098), fur, None, segs=18, rings=13)
    blob(P, hc + V((0, -.06, .03)), (.026, .05, .062), white, None, segs=10, rings=8)   # 이마에서 콧등으로 내려오는 흰 줄
    blob(P, hc + V((0, -.092, -.032)), (.052, .05, .038), white, None, segs=14, rings=9)   # 짧고 둥근 주둥이
    for sx in (1, -1): blob(P, hc + V((sx * .05, -.062, -.04)), (.036, .036, .03), white, None, segs=10, rings=7)   # 볼
    blob(P, hc + V((0, -.143, -.018)), (.021, .013, .015), dark, None, segs=10, rings=6)   # 코
    blob(P, hc + V((0, -.128, -.062)), (.016, .012, .01), tongue, None, segs=8, rings=5)
    for sx in (1, -1):
        blob(P, hc + V((sx * .05, -.081, .012)), (.021, .013, .024), eye, None, segs=10, rings=7)   # 크고 동그란 눈
        blob(P, hc + V((sx * .052 - .006, -.0935, .021)), (.0075, .004, .008), white, None, segs=6, rings=4)   # 눈의 빛
        if sx > 0: blob(P, hc + V((sx * .055, -.05, .035)), (.044, .045, .044), spot, None, segs=10, rings=8)   # 한쪽 눈 둘레만 밤색
    ob = finish(P)
    hw = lambda co: {'head': 1.0} if co.y < n1.y + .05 or co.z > H * 1.42 else {'neck': .6, 'head': .4}
    bind(ob, arm, hw, subsurf=1)
    for sx, s in ((1, 'L'), (-1, 'R')):   # 늘어진 귀
        P = Part(f'pup.ear.{s}')
        a, b = bv(f'ear.{s}', 0), bv(f'ear.{s}', 1)
        limb(P, a + V((-sx * .012, .01, .008)), b + V((sx * .004, 0, -.02)), [(0, .034, .016), (.35, .046, .02), (.75, .042, .019), (1, .018, .011)], spot, None, segs=10)
        ob = finish(P); bind(ob, arm, rigid(f'ear.{s}'), subsurf=1)
        for front in (True, False):
            P = Part(f'pup.leg.{front}.{s}')
            w = leg(P, s, front, fur, dark, .041)
            pre = 'f' if front else 'b'; p0, p1 = bv(f'{pre}paw.{s}', 0), bv(f'{pre}paw.{s}', 1)
            blob(P, (p0 + p1) / 2 + V((0, -.004, .01)), (.034, .044, .026), white, None, segs=12, rings=8)   # 흰 양말
            limb(P, p0 + V((0, 0, .045)), p0 + V((0, 0, -.004)), [(0, .027, .028), (1, .03, .032)], white, None, segs=10)
            ob = finish(P); bind(ob, arm, w, subsurf=1)
            if not front: ob['stand'] = 1   # 앉은 장면에서는 접은 뒷다리로 바꾼다
        # 앉은 뒷다리: 둥근 넓적다리 + 앞으로 뻗은 발 (세상 기준으로 놓고 몸 기울기만큼 되돌린다)
        P = Part(f'pup.sitleg.{s}')
        Rb = Matrix.Rotation(math.radians(-SITP), 3, 'X'); hp = bv('hips', 0)
        at = lambda x, y, z: hp + Rb @ V((x, y, z))
        for k in range(5):   # 넓적다리: 겹친 둥근 덩이 (기울여도 납작해지지 않게)
            t = k / 4; blob(P, at(sx * (.06 + .012 * math.sin(t * 3.1)), -.01 - .1 * t, -.02 - .02 * t), (.044, .056 - .012 * t, .07 - .016 * t), fur, None, segs=12, rings=9)
        limb(P, at(sx * .078, -.02, -.083), at(sx * .084, -.135, -.086), [(0, .024, .02), (.5, .024, .02), (1, .026, .022)], fur, None, segs=10)
        blob(P, at(sx * .085, -.145, -.082), (.032, .036, .026), white, None, segs=12, rings=8)
        blob(P, at(sx * .085, -.176, -.09), (.02, .009, .01), dark, None, segs=8, rings=5)
        ob = finish(P); bind(ob, arm, rigid('hips'), subsurf=1); ob['sit'] = 1; ob.hide_render = True
    # 꼬리 네 마디 + 붓털
    names = ['tail', 'tail1', 'tail2', 'tail3']
    tw = autow({n: (bv(n, 0), bv(n, 1)) for n in names}, names, power=5)
    P = Part('pup.tail')
    for q, n in enumerate(names):
        r0, r1 = (.026, .024, .022, .021)[q], (.024, .022, .021, .026)[q]
        limb(P, bv(n, 0), bv(n, 1), [(0, r0, r0), (.5, (r0 + r1) / 2, (r0 + r1) / 2), (1, r1, r1)], fur, None, segs=10)
    e = bv('tail3', 1); d = (e - bv('tail3', 0)).normalized()
    limb(P, e - d * .03, e + d * .1, [(0, .026, .028), (.35, .045, .047), (.7, .034, .036), (1, .006, .006)], spot, None, segs=12)
    blob(P, e + d * .062, (.024, .024, .024), white, None, segs=8, rings=6)
    ob = finish(P); bind(ob, arm, tw, subsurf=1)
    # 날개: 앞전(뼈) 위로 짧은 덮깃 세 줄, 뒤로 긴 칼깃 — 한 장씩 겹친다
    def blade(P, a, d, ln, w, nrm, m, tip=None):
        d = d.normalized(); v = d.cross(nrm).normalized(); u = v.cross(d).normalized()
        prof = [(0, .45), (.2, .9), (.6, 1.0), (.85, .74), (1, .22)]
        loft(P, [(a + d * ln * t + u * (.010 * math.sin(t * math.pi)), u, v, w * k, .011) for t, k in prof], m, None, 8)
        if tip: loft(P, [(a + d * ln * t + u * (.010 * math.sin(t * math.pi) + .003), u, v, w * k, .0075) for t, k in ((.72, .9), (.86, .74), (1.03, .2))], tip, None, 8)
    for sx, s in ((1, 'L'), (-1, 'R')):
        r, el, wt = bv(f'wing.{s}', 0), bv(f'wing.{s}', 1), bv(f'wtip.{s}', 1)
        nrm = V((sx * .95, -.1, .12)).normalized()
        P = Part(f'pup.wing.{s}')
        limb(P, r + V((0, 0, -.02)), el, [(0, .03, .03), (.6, .026, .026), (1, .024, .024)], feather, None, segs=8)
        for k in range(5):   # 안쪽 칼깃
            t = .1 + k * .2; a = r + (el - r) * t
            blade(P, a, V((sx * .16, .92, -.34 + .1 * k)), .16 + .02 * k, .037, nrm, feather, tipm)
        for k in range(4): a = r + (el - r) * (.2 + k * .22); blade(P, a + nrm * .012, V((sx * .1, .85, -.2 + .08 * k)), .085, .027, nrm, white)
        ob = finish(P); bind(ob, arm, rigid(f'wing.{s}'), subsurf=1)
        P = Part(f'pup.wtip.{s}')
        limb(P, el, wt, [(0, .024, .024), (1, .012, .012)], feather, None, segs=8)
        for k in range(6):   # 바깥 칼깃 (끝으로 갈수록 길고 위로 선다)
            t = .06 + k * .185; a = el + (wt - el) * t
            blade(P, a, V((sx * (.2 + .03 * k), .8, .0 + .16 * k)), .215 + .014 * k - (.02 if k == 5 else 0), .036, nrm, feather, tipm)
        for k in range(4): a = el + (wt - el) * (.1 + k * .24); blade(P, a + nrm * .012, V((sx * .16, .82, .06 + .12 * k)), .1, .026, nrm, white)
        ob = finish(P); bind(ob, arm, rigid(f'wtip.{s}'), subsurf=1)

def build_goat():
    fur, shag, hornm, dark, eye, mouth = rm('top', .9, .08), rm('bottom', .95, .05), rm('wood', .55, .3), rm('dark', .4, .3), rm('crest', .25, .4), rm('skin', .5, .2)
    H, L = K['H'], K['L']
    yb, yf = L * .5, -L * .5
    P = Part('goat.body')   # 통통한 배 · 높은 어깨 · 엉덩이는 각지게
    limb(P, V((0, yb + .07, H * .98)), V((0, yf - .07, H * 1.02)), [(0, .07, .08), (.12, .1, .11), (.4, .115, .125), (.65, .11, .13), (.85, .1, .13), (1, .07, .09)], fur, None, segs=14)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    # 배 아래로 늘어진 긴 털: 옆구리에서 배 아래까지 한 겹 치맛자락 (끝이 들쭉날쭉)
    P = Part('goat.shag')
    for sx in (1, -1):
        rings = []
        for k in range(10):
            y = yb + .02 - k * (L + .04) / 9
            rings.append(V((sx * .1, y, H * .98)))
        for k, c in enumerate(rings):
            ln = .1 + (.03 if k % 2 else 0) + (.02 if k in (3, 6) else 0)
            limb(P, c, c + V((sx * .02, 0, -ln - .06)), [(0, .03, .05), (.6, .028, .045), (1, .012, .02)], shag, None, segs=6)
    limb(P, V((0, yb - .04, H * .86)), V((0, yf + .06, H * .84)), [(0, .07, .05), (.5, .095, .07), (1, .08, .06)], shag, None, segs=12)   # 배 아래 털
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    # 목 · 머리 · 수염 · 뿔
    P = Part('goat.head')
    n0, n1 = bv('neck', 0), bv('neck', 1)
    limb(P, n0 + V((0, .03, -.02)), n1, [(0, .07, .09), (1, .05, .06)], fur, None, segs=10)
    hc = bv('head', 0) + V((0, -.02, .0))
    blob(P, hc, (.062, .082, .066), fur, None, segs=14, rings=10)
    sn0, sn1 = hc + V((0, -.06, -.022)), hc + V((0, -.155, -.07))
    limb(P, sn0, sn1, [(0, .048, .048), (.7, .036, .036), (1, .03, .028)], fur, None, segs=10)
    blob(P, sn1 + V((0, -.006, .006)), (.02, .01, .012), dark, None, segs=8, rings=5)   # 코
    limb(P, sn1 + V((0, .03, -.022)), sn1 + V((0, .05, -.14)), [(0, .028, .024), (.6, .02, .016), (1, .006, .005)], shag, None, segs=8)   # 수염
    for sx in (1, -1):
        blob(P, hc + V((sx * .036, -.04, .02)), (.011, .007, .008), eye, None, segs=8, rings=5)   # 노란 눈
        blob(P, hc + V((sx * .043, -.042, .02)), (.003, .006, .002), dark, None, segs=6, rings=4)   # 가로로 찢어진 눈동자
        e0 = hc + V((sx * .045, .02, .03)); e1 = e0 + V((sx * .08, .02, -.02))   # 옆으로 뻗은 귀
        limb(P, e0, e1, [(0, .012, .022), (.6, .01, .018), (1, .004, .006)], fur, None, segs=6)
        # 뒤로 휘어 감기는 뿔 (마디가 있다)
        pts = [hc + V((sx * .025, .0, .05))]
        for k in range(1, 8):
            a = k / 7 * math.pi * 1.05
            pts.append(hc + V((sx * (.03 + k * .012), .03 + math.sin(a) * .13, .07 + (1 - math.cos(a)) * .065 - k * .008)))
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            r0, r1 = .033 * (1 - k / 8), .033 * (1 - (k + 1) / 8)
            limb(P, a, b, [(0, r0, r0), (1, max(.004, r1), max(.004, r1))], hornm, None, segs=8)
            if k < 5: blob(P, b, (r1 * 1.12, r1 * 1.12, r1 * .5), hornm, None, segs=8, rings=4)
    blob(P, sn1 + V((0, .01, -.025)), (.016, .01, .005), mouth, None, segs=6, rings=4)
    ob = finish(P)
    hw = lambda co: {'head': 1.0} if co.y < n1.y + .03 else {'neck': .6, 'head': .4}
    bind(ob, arm, hw, subsurf=1)
    for s in ('L', 'R'):
        for front in (True, False):
            P = Part(f'goat.leg.{front}.{s}')
            w = leg(P, s, front, fur, dark, .048)
            ob = finish(P); bind(ob, arm, w, subsurf=1)
    P = Part('goat.tail')   # 짧게 치켜든 꼬리
    t0, t1 = bv('tail', 0), bv('tail', 1)
    limb(P, t0, t1 + V((0, -.02, .05)), [(0, .022, .026), (1, .01, .012)], fur, None, segs=8)
    ob = finish(P); bind(ob, arm, rigid('tail'), subsurf=1)


def build_wolf():
    """198차 그림자늑대 (8층 검은 사냥숲): 사람 키만 한 검은 늑대 — 굶주려 등뼈 마디와 갈비가 가죽 밖으로 드러났고,
    목덜미 · 등줄기 · 다리에서 검은 털끝이 불길처럼 연기로 피어오른다. 머리는 길고 뼈가 비치는 주둥이, 두 줄로 난 이빨이 귀밑까지 찢어진 입에 가득,
    서늘한 흰 눈 아래로 빛이 눈물처럼 번진다. 발톱은 길고 검다. 구역: 털 3 · 배 9 · 연기 털 끝 12 · 코·발톱 15 · 눈 6 · 뼈 · 이빨 10 · 입속 1"""
    fur, belly, smoke, dark, eye, bone, mouth = rm('top', .9, .05), rm('gown', .9, .05), rm('crest', .9, .05), rm('dark', .4, .3), rm('eye', .1, .9), rm('bandage', .55, .2), rm('skin', .5, .2)
    H, L = K['H'], K['L']
    yb, yf = L * .5, -L * .5
    rnd = __import__('random').Random(198)
    P = Part('wolf.body')   # 굶주린 몸: 엉덩이는 마르고 가슴은 깊다 · 허리가 잘록하다
    limb(P, V((0, yb + .06, H * .98)), V((0, yf - .06, H * 1.06)), [(0, .06, .07), (.12, .082, .092), (.38, .062, .08), (.62, .09, .128), (.82, .105, .15), (1, .075, .105)], fur, None, segs=14)
    limb(P, V((0, yb - .06, H * .9)), V((0, yf + .02, H * .88)), [(0, .03, .03), (.5, .042, .055), (1, .05, .075)], belly, None, segs=10)
    for k in range(6):   # 가죽 밖으로 드러난 갈비 (양옆)
        y = yf * .16 + k * .055
        for sx in (1, -1):
            limb(P, V((sx * .075, y, H * 1.1)), V((sx * .118, y + .012, H * .92)), [(0, .016, .012), (.5, .019, .014), (1, .009, .008)], bone, None, segs=5)
            limb(P, V((sx * .118, y + .012, H * .92)), V((sx * .08, y + .02, H * .82)), [(0, .009, .008), (1, .004, .004)], bone, None, segs=4)
    for k in range(9):   # 등뼈 마디
        y = yb - k * (L * .95) / 8
        blob(P, V((0, y, H * (1.1 + (.04 if k > 5 else 0)))), (.022, .02, .018), bone, None, segs=6, rings=4)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('wolf.smoke')   # 목덜미 · 등줄기에서 피어오르는 검은 불길 털 (끝은 연기)
    for k in range(26):
        y = yb - k * (L + .14) / 25
        h0 = V((rnd.uniform(-.04, .04), y, H * (1.1 + (.08 if k > 15 else 0))))
        up = .1 + rnd.uniform(0, .09) + (.06 if k > 15 else 0)
        mid = h0 + V((rnd.uniform(-.03, .03), .03, up * .55))
        limb(P, h0, mid, [(0, .034, .022), (1, .02, .014)], fur, None, segs=5)
        limb(P, mid, mid + V((rnd.uniform(-.05, .05), .05, up * .55)), [(0, .02, .014), (1, .003, .003)], smoke, None, segs=5)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('wolf.head')
    n0, n1 = bv('neck', 0), bv('neck', 1)
    limb(P, n0 + V((0, .03, -.02)), n1, [(0, .09, .11), (1, .066, .074)], fur, None, segs=10)
    hc = bv('head', 0) + V((0, -.02, .005))
    blob(P, hc, (.09, .095, .08), fur, None, segs=14, rings=10)
    blob(P, hc + V((0, -.03, .03)), (.06, .06, .04), bone, None, segs=10, rings=6)   # 털이 빠져 드러난 이마뼈
    sn0, sn1 = hc + V((0, -.05, -.015)), hc + V((0, -.23, -.04))
    limb(P, sn0, sn1, [(0, .052, .046), (.7, .034, .028), (1, .024, .02)], fur, None, segs=10)
    limb(P, sn0 + V((0, -.02, .022)), sn1 + V((0, .02, .014)), [(0, .02, .01), (1, .012, .006)], bone, None, segs=6)   # 주둥이 위 뼈 등선
    blob(P, sn1 + V((0, -.004, .006)), (.019, .013, .014), dark, None, segs=8, rings=5)
    jw0, jw1 = sn0 + V((0, .02, -.05)), sn1 + V((0, .03, -.075))   # 크게 벌린 아래턱
    limb(P, jw0, jw1, [(0, .03, .014), (1, .017, .008)], fur, None, segs=8)
    blob(P, (sn0 + sn1) / 2 + V((0, .01, -.04)), (.026, .07, .012), mouth, None, segs=8, rings=5)
    for k in range(6):   # 위 · 아래 두 줄 이빨 (귀밑까지 찢어진 입)
        q = sn0 + (sn1 - sn0) * (.15 + k * .14)
        for sx in (1, -1):
            limb(P, q + V((sx * .024, 0, -.012)), q + V((sx * .026, 0, -.05)), [(0, .009, .009), (1, .001, .001)], bone, None, segs=4)
            qj = jw0 + (jw1 - jw0) * (.15 + k * .14)
            limb(P, qj + V((sx * .016, 0, .006)), qj + V((sx * .016, 0, .028)), [(0, .005, .005), (1, .001, .001)], bone, None, segs=4)
    for sx in (1, -1):
        blob(P, hc + V((sx * .046, -.066, .03)), (.024, .014, .016), eye, None, segs=8, rings=5)
        limb(P, hc + V((sx * .05, -.07, .02)), hc + V((sx * .06, -.04, -.05)), [(0, .006, .004), (1, .001, .001)], eye, None, segs=4)   # 눈물처럼 번진 빛
        e0 = hc + V((sx * .045, .016, .06)); e1 = e0 + V((sx * .025, .03, .11))
        limb(P, e0, e1, [(0, .034, .012), (.6, .022, .008), (1, .003, .003)], fur, None, segs=6)
    ob = finish(P)
    hw = lambda co: {'head': 1.0} if co.y < n1.y + .03 else {'neck': .6, 'head': .4}
    bind(ob, arm, hw, subsurf=1)
    for s in ('L', 'R'):
        for front in (True, False):
            P = Part(f'wolf.leg.{front}.{s}')
            w = leg(P, s, front, fur, dark, .05)
            pre = 'f' if front else 'b'
            p1 = bv(f'{pre}paw.{s}', 1)
            for k in range(3):   # 긴 검은 발톱
                limb(P, p1 + V(((k - 1) * .016, .004, .01)), p1 + V(((k - 1) * .02, -.045, -.004)), [(0, .007, .007), (1, .001, .001)], dark, None, segs=4)
            sh = bv(f'{pre}shin.{s}', 0)   # 다리에서도 연기
            limb(P, sh, sh + V((0, .05, .06)), [(0, .02, .014), (1, .003, .003)], smoke, None, segs=4)
            ob = finish(P); bind(ob, arm, w, subsurf=1)
    P = Part('wolf.tail')   # 처진 굵은 꼬리 (끝이 연기 불길)
    t0, t1 = bv('tail', 0), bv('tail', 1)
    mid = (t0 + t1) / 2 + V((0, .0, -.05))
    limb(P, t0, mid, [(0, .03, .034), (1, .042, .042)], fur, None, segs=8)
    limb(P, mid, t1 + V((0, .02, -.1)), [(0, .042, .042), (.6, .034, .032), (1, .006, .006)], smoke, None, segs=8)
    for k in range(3):
        q = mid + (t1 - mid) * (.3 + k * .25)
        limb(P, q, q + V((0, .04, .08)), [(0, .016, .012), (1, .002, .002)], smoke, None, segs=4)
    ob = finish(P); bind(ob, arm, rigid('tail'), subsurf=1)

def build_stag():
    """60차 8층 필드 보스 오르넬, 검은 뿌리사슴: 거대한 검은 사슴 — 뿔 대신 하늘로 갈라져 뻗은 검은 나뭇가지(끝이 가늘게 갈라짐),
    네 다리마다 땅으로 늘어진 뿌리, 목덜미의 이끼 갈기, 빛 없는 호박색 눈. 구역: 털 3 · 배 4 · 가지 13 · 뿌리 15 · 이끼 12 · 눈 6 · 발굽 15"""
    fur, under, branch, root, moss, eye, dark = rm('top', .85, .08), rm('bottom', .9, .05), rm('wood', .8, .1), rm('dark', .8, .1), rm('crest', .95, .05), rm('eye', .1, .8), rm('dark', .4, .3)
    H, L = K['H'], K['L']
    yb, yf = L * .5, -L * .5
    rnd = __import__('random').Random(84)
    P = Part('stag.body')
    limb(P, V((0, yb + .07, H * .98)), V((0, yf - .07, H * 1.04)), [(0, .08, .09), (.12, .11, .12), (.4, .115, .13), (.65, .12, .15), (.85, .12, .15), (1, .08, .1)], fur, None, segs=14)
    limb(P, V((0, yb - .05, H * .88)), V((0, yf + .05, H * .86)), [(0, .05, .04), (.5, .08, .06), (1, .07, .055)], under, None, segs=10)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('stag.head')
    n0, n1 = bv('neck', 0), bv('neck', 1)
    limb(P, n0 + V((0, .03, -.02)), n1, [(0, .085, .11), (1, .055, .065)], fur, None, segs=10)
    for k in range(9):   # 목덜미 이끼 갈기
        q = n0 + (n1 - n0) * (k / 9) + V((0, .05, .03))
        limb(P, q, q + V((rnd.uniform(-.02, .02), .05, .03)), [(0, .025, .02), (1, .004, .004)], moss, None, segs=5)
    hc = bv('head', 0) + V((0, -.02, .0))
    blob(P, hc, (.065, .085, .07), fur, None, segs=14, rings=10)
    sn0, sn1 = hc + V((0, -.06, -.02)), hc + V((0, -.18, -.08))
    limb(P, sn0, sn1, [(0, .048, .05), (.7, .036, .036), (1, .03, .028)], fur, None, segs=10)
    blob(P, sn1 + V((0, -.006, .006)), (.02, .012, .014), dark, None, segs=8, rings=5)
    for sx in (1, -1):
        blob(P, hc + V((sx * .04, -.045, .02)), (.012, .008, .01), eye, None, segs=8, rings=5)
        e0 = hc + V((sx * .05, .02, .03)); e1 = e0 + V((sx * .09, .03, .02))
        limb(P, e0, e1, [(0, .014, .026), (.6, .012, .02), (1, .004, .006)], fur, None, segs=6)
        # 가지 뿔: 줄기에서 계속 갈라지는 검은 가지 (재귀)
        def branchy(p, d, r, depth):
            q = p + d
            limb(P, p, q, [(0, r, r), (1, r * .7, r * .7)], branch, None, segs=6)
            if depth == 0: return
            for t in (-1, 1):
                nd = V((d.x + t * .05 + sx * .03, d.y + t * .04, d.z * .9)) * .78
                branchy(q, nd, r * .7, depth - 1)
        branchy(hc + V((sx * .03, .01, .06)), V((sx * .07, .02, .16)), .022, 3)
    ob = finish(P)
    hw = lambda co: {'head': 1.0} if co.y < n1.y + .03 else {'neck': .6, 'head': .4}
    bind(ob, arm, hw, subsurf=0)
    for s in ('L', 'R'):
        for front in (True, False):
            P = Part(f'stag.leg.{front}.{s}')
            w = leg(P, s, front, fur, dark, .05)
            pre = 'f' if front else 'b'
            p1 = bv(f'{pre}paw.{s}', 1)
            for k in range(4):   # 발굽 둘레로 늘어진 뿌리
                a = k / 4 * math.tau + .4
                q0 = bv(f'{pre}shin.{s}', 1) + V((math.cos(a) * .03, math.sin(a) * .03, .04))
                limb(P, q0, p1 + V((math.cos(a) * .09, math.sin(a) * .09, -.01)), [(0, .012, .012), (1, .003, .003)], root, None, segs=5)
            ob = finish(P); bind(ob, arm, w, subsurf=0)
    P = Part('stag.tail')
    t0, t1 = bv('tail', 0), bv('tail', 1)
    limb(P, t0, t1 + V((0, .0, .03)), [(0, .03, .03), (1, .014, .014)], fur, None, segs=8)
    ob = finish(P); bind(ob, arm, rigid('tail'), subsurf=1)

{'dog': build_dog, 'goat': build_goat, 'wolf': build_wolf, 'stag': build_stag, 'pup': build_pup}[ANIMAL]()

# ───────── 자세 ─────────
REST = {n: arm.data.bones[n].matrix_local.to_3x3().inverted() for n in BONES}
AX = {'X': V((1, 0, 0)), 'Y': V((0, 1, 0)), 'Z': V((0, 0, 1))}
CONTACT = [(f'{p}paw.{s}', e, r) for p in 'fb' for s in 'LR' for e, r in (('tail', .012), ('head', .02))] + \
          [('hips', 'head', .09), ('chest', 'head', .1), ('chest', 'tail', .1), ('head', 'head', .06), ('head', 'tail', .05), ('neck', 'tail', .06)]
def pose(P, dirdeg):
    for pb in arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0)
    for bn, rots in P.items():
        if bn in ('pitch', 'roll') or bn.startswith('_'): continue
        q = Quaternion()
        for ax, deg in rots: q = q @ Quaternion((REST[bn] @ AX[ax]).normalized(), math.radians(deg))
        arm.pose.bones[bn].rotation_quaternion = q
    arm.rotation_euler = (math.radians(P.get('pitch', 0)), math.radians(P.get('roll', 0)), math.radians(dirdeg))
    arm.location = (0, 0, 0); bpy.context.view_layer.update()
    mw = arm.matrix_world; low = 9.0
    for ob in bpy.data.objects:   # 340차 앉은 뒷다리 바꿔 끼우기
        if 'stand' in ob or 'sit' in ob: ob.hide_render = ('sit' in ob) != bool(P.get('_sit'))
    for bn, end, r in CONTACT:
        if P.get('_sit') and bn[0] == 'b': continue
        pb = arm.pose.bones[bn]
        z = (mw @ (pb.tail if end == 'tail' else pb.head)).z - r
        low = min(low, z)
    arm.location = (0, 0, -low); bpy.context.view_layer.update()

GOAT = ANIMAL in ('goat', 'stag')   # 60차: 오르넬도 들이받는다
def legs(ph, amp=1.0):
    """종종걸음(대각선 다리가 함께): ph 0~1. 앞다리는 들 때 무릎(앞발목)이 뒤로, 뒷다리는 발목이 앞으로 접힌다"""
    out = {}
    for s, off in (('L', 0.0), ('R', .5)):
        for front, o2 in ((True, 0.0), (False, .5)):
            a = 2 * math.pi * (ph + off + o2)
            sw = math.sin(a) * amp; lift = max(0.0, math.cos(a)) * amp
            if front:
                out[f'fthigh.{s}'] = [('X', -24 * sw)]
                out[f'fshin.{s}'] = [('X', 42 * lift)]
                out[f'fpaw.{s}'] = [('X', 20 * lift)]
            else:
                out[f'bthigh.{s}'] = [('X', -22 * sw)]
                out[f'bshin.{s}'] = [('X', -30 * lift)]
                out[f'bpaw.{s}'] = [('X', 18 * lift)]
    return out
def tail(z, x=0): return {'tail': [('Z', z), ('X', x)]}
def merge(*ds):
    o = {}
    for d in ds:
        for k, v in d.items():
            if isinstance(v, (int, float)): o[k] = o.get(k, 0) + v
            else: o[k] = o.get(k, []) + v
    return o
ANIMS = {
    'idle': [merge(legs(0, 0), tail(8), {'neck': [('X', -4)]})],
    'walk': [merge(legs(k / 8), tail(14 * math.sin(k / 8 * 4 * math.pi)), {'neck': [('X', 3 * math.sin(k / 8 * 4 * math.pi))], 'hips': [('Z', 2 * math.sin(k / 8 * 2 * math.pi))]}) for k in range(8)],
    # 물기(개) · 들이받기(염소): 웅크렸다가 → 목을 쭉 뻗어 덤빈다 → 물러선다
    'punch': [
        merge(legs(.25, .25), {'neck': [('X', 16 if not GOAT else 30)], 'head': [('X', 0 if not GOAT else 25)], 'bthigh.L': [('X', 14)], 'bthigh.R': [('X', 14)], 'fthigh.L': [('X', 10)], 'fthigh.R': [('X', 10)]}, tail(0, 20)),
        merge(legs(.75, .35), {'neck': [('X', -22 if not GOAT else 42)], 'head': [('X', -14 if not GOAT else 30)], 'pitch': 0, 'fthigh.L': [('X', -30)], 'fthigh.R': [('X', -26)], 'bthigh.L': [('X', 22)], 'bthigh.R': [('X', 18)]}, tail(0, -10)),
        merge(legs(.5, .2), {'neck': [('X', -6 if not GOAT else 18)], 'head': [('X', -4 if not GOAT else 10)]}, tail(6)),
    ],
    'hit': [merge(legs(.1, .3), {'neck': [('X', -20)], 'head': [('X', -12)], 'hips': [('X', 4)]}, tail(0, -30))],
    # 쓰러짐: 옆으로 눕는다
    'fall': [
        merge(legs(0, 0), {'roll': 30, 'neck': [('X', -10)]}, tail(0, -20)),
        merge({'fthigh.L': [('X', -30)], 'bthigh.L': [('X', 20)], 'roll': 65, 'neck': [('X', 10)]}, tail(0, -30)),
        merge({'fthigh.L': [('X', -40)], 'fthigh.R': [('X', -25)], 'bthigh.L': [('X', 28)], 'bthigh.R': [('X', 15)], 'fshin.L': [('X', 20)], 'roll': 88, 'neck': [('X', 22)], 'head': [('X', 10)]}, tail(0, -40)),
    ],
}

if ANIMAL == 'pup':
    def wings(up, fold=0.0, tip=0.0):
        """up: 바깥으로 벌어진 정도(− = 벌린다) · fold: − = 등 뒤로 눕힌다 · tip: 끝 마디를 더 접는다(−)"""
        o = {}
        for s, k in (('L', 1), ('R', -1)): o[f'wing.{s}'] = [('Y', k * up), ('X', fold)]; o[f'wtip.{s}'] = [('X', tip)]
        return o
    def ptail(a, up=0.0): return {'tail': [('X', -up), ('Z', a)], 'tail1': [('Z', a * .8)], 'tail2': [('Z', a * .7)], 'tail3': [('Z', a * .6)]}
    def ears(x, y=0.0): return {'ear.L': [('X', x), ('Y', -y)], 'ear.R': [('X', x), ('Y', y)]}
    SIT = {'_sit': 1, 'pitch': SITP, 'fthigh.L': [('X', -SITP - 2)], 'fthigh.R': [('X', -SITP - 2)], 'neck': [('X', 8)], 'head': [('X', 16)]}
    W8 = lambda k, n: math.sin(k / 8 * n * 2 * math.pi)
    ANIMS = {
        'idle': [
            merge(legs(0, 0), wings(-12, -26, -8), ptail(9), ears(0)),
            merge(legs(0, 0), wings(-12, -29, -12), ptail(-11), ears(3), {'head': [('X', -3)]}),
            merge(legs(0, 0), wings(-4, 2, 6), ptail(-4, 10), ears(-6, 14), {'head': [('X', -6), ('Y', 9)]}),
            merge(legs(0, 0), wings(-12, -28, -10), ptail(13), ears(0), {'head': [('Y', 5)]}),
        ],
        'walk': [merge(legs(k / 8, 1.2), wings(-10 - 6 * W8(k, 2), -14 + 15 * W8(k, 2), 8 * W8(k, 2)), ptail(16 * W8(k, 1), 6), ears(-7 * W8(k, 2), 5 + 5 * W8(k, 2)),
                 {'neck': [('X', 4 * W8(k, 2))], 'hips': [('Z', 3 * W8(k, 1))]}) for k in range(8)],
        'hit': [merge(legs(.1, .3), wings(-20, 14, 14), ptail(0, -10), ears(-20, 10), {'neck': [('X', -14)], 'head': [('X', -8)]})],
        'sit': [merge(SIT, wings(-8, -14, -10), ptail(12, -14), ears(0)), merge(SIT, wings(-8, -10, -6), ptail(-14, -14), ears(2, 5), {'head': [('Y', 11), ('Z', 6)]})],
    }

def idmode(on):
    for m in body.all_rmats():
        m.diffuse_color = body.id_color(int(m['rid'])) if on else body.id_color(int(m['rid']))

def decode(shade_png, id_png):
    a = np.asarray(Image.open(shade_png).convert('RGBA'), dtype=np.float32) / 255
    b = np.asarray(Image.open(id_png).convert('RGBA'))
    H, W = a.shape[0] // SS, a.shape[1] // SS
    lum = (a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114)
    alpha = a[..., 3]
    rid = np.where(b[..., 3] > 127, np.clip(np.round((b[..., 0].astype(np.float32) - 8) / 16), 0, 15), -1).astype(np.int16)
    blk = lambda x: x.reshape(H, SS, W, SS).transpose(0, 2, 1, 3).reshape(H, W, SS * SS)
    L, A, R = blk(lum), blk(alpha), blk(rid)
    counts = np.stack([(R == k).sum(-1) for k in range(16)], -1)
    maj = counts.argmax(-1); has = counts.max(-1) > 0
    sel = (R == maj[..., None])
    shade = (L * sel).sum(-1) / np.maximum(1, sel.sum(-1))
    cover = A.mean(-1)
    opaque = has & (maj > 0) & (cover >= .45)
    lvl = np.clip(np.round(shade / LREF * 11), 0, 15).astype(np.uint8)
    val = (maj.astype(np.uint8) * 16 + lvl).astype(np.uint8)
    return np.where(opaque, val, 0).astype(np.uint8), np.where(opaque, 255, 0).astype(np.uint8)

def pack(key, items):
    rects = []
    for name, L, A in items:
        ys, xs = np.nonzero(A)
        if len(xs) == 0: rects.append((name, None)); continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rects.append((name, (x0, y0, x1 - x0, y1 - y0, L[y0:y1, x0:x1], A[y0:y1, x0:x1])))
    W = 512; x = y = rowh = 0; place = {}
    for name, r in sorted(rects, key=lambda t: -(t[1][3] if t[1] else 0)):
        if not r: place[name] = None; continue
        w, h = r[2], r[3]
        if x + w > W: x = 0; y += rowh + 1; rowh = 0
        place[name] = (x, y); x += w + 1; rowh = max(rowh, h)
    Ht = y + rowh + 1
    img = np.zeros((Ht, W, 2), np.uint8); meta = {}
    for name, r in rects:
        if not r: meta[name] = None; continue
        px, py = place[name]; x0, y0, w, h, L, A = r
        img[py:py + h, px:px + w, 0] = L; img[py:py + h, px:px + w, 1] = A
        meta[name] = [int(px), int(py), int(w), int(h), int(x0 - FOOT[0]), int(y0 - FOOT[1])]
    if SCALE > 1: meta['_px'] = [SCALE]
    Image.fromarray(img, 'LA').save(f'{OUT}/{key}.png', optimize=True)
    json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))

key = {'dog': 'b-dg-dog-u', 'goat': 'b-gt-goat-u', 'wolf': 'b-wf-shadowwolf-u', 'stag': 'b-st-ornel-u', 'pup': 'b-wp-wingpup-u'}[ANIMAL]
only = job.get('only')
if job.get('poses'): ANIMS = {k: [eval(v)] for k, v in job['poses'].items()}   # 340차 자세 고르기 (시험)
jobs = [(f'{an}-{dn}-{i}', P, dd) for dn, dd in DIRS.items() for an, lst in ANIMS.items() for i, P in enumerate(lst) if not only or f'{an}-{dn}-{i}' in only]
t0 = time.time()
engine('cycles')
for name, P, dd in jobs:
    pose(P, dd); sc.render.filepath = f'{TMP}/{name}_s.png'; bpy.ops.render.render(write_still=True)
engine('workbench')
for name, P, dd in jobs:
    pose(P, dd); sc.render.filepath = f'{TMP}/{name}_i.png'; bpy.ops.render.render(write_still=True)
items = []
for name, P, dd in jobs:
    L, Al = decode(f'{TMP}/{name}_s.png', f'{TMP}/{name}_i.png'); items.append((name, L, Al))
pack(key, items)
print(f'[bakeanimal] {key} {len(jobs)} frames {time.time() - t0:.0f}s', flush=True)
