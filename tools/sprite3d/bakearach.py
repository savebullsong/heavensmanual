"""59차: 여덟 다리 짐승(6층 유리거미 · 7층 필드 보스 바르그)을 사람과 같은 방식으로 굽는다 — bakeanimal.py에서 뼈대만 바꿨다.
원래 설명: 네발짐승(떠돌이 개 · 검은 염소)을 사람과 같은 방식으로 굽는다 — 3D 몸 → 도트, 구역 팔레트(L = 구역×16 + 음영).
사용법: python3 bakeanimal.py '{"animal":"dog","scale":2}' <출력폴더>
출력: b-dg-dog-u.png/json (개) · b-gt-goat-u.png/json (염소). 게임은 사람 몸과 똑같이 읽는다 (sprites.ts MON16).
구역: 털 3 · 배·가슴의 밝은 털 9 · 얼룩 12 · 코·발바닥·발굽 15 · 눈 6 · 뿔 13 · 혀·입속 1 · 긴 털(염소 수염·치마털) 4"""
import sys, os, json, math, time, random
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
TMP = f'/tmp/bakearach_{os.getpid()}'; os.makedirs(TMP, exist_ok=True)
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

# ───────── 59차 뼈대: 몸통(배 hips · 머리가슴 chest · 머리 head) + 다리 여덟(넓적 a · 종아리 b) — 앞 = -Y, 왼쪽 = +X ─────────
SIZES = {
    'spider': dict(H=.27, BL=.62, SPAN=.62, LEG=.45, FRONT=.14),
    'crab': dict(H=.3, BL=.56, SPAN=.66, LEG=.42, FRONT=.16),
    'tick': dict(H=.2, BL=.5, SPAN=.5, LEG=.36, FRONT=.1),     # 60차 9층 초침충
    'bell': dict(H=.5, BL=.6, SPAN=.74, LEG=.5, FRONT=.12),   # 60차 9층 필드 보스 템록
    'rot': dict(H=.2, BL=.74, SPAN=.5, LEG=.3, FRONT=.1),     # 60차 3단계 10층 부패충
    'locust': dict(H=.24, BL=.92, SPAN=.46, LEG=.36, FRONT=.12, N=3),   # 164차 파리 필드 보스 사막메뚜기 (다리 여섯)
}
K = SIZES[ANIMAL]
CRAB = ANIMAL == 'crab'
NL = K.get('N', 4)
def arach_bones(k):
    H, BL = k['H'], k['BL']
    yb, yf = BL * .5, -BL * .5
    B = {
        'hips': ((0, yb * .9, H), (0, 0, H), None),
        'chest': ((0, 0, H), (0, yf * .7, H * .98), 'hips'),
        'head': ((0, yf * .7, H * .98), (0, yf - k['FRONT'], H * .9), 'chest'),
    }
    if ANIMAL == 'locust':   # 164차 메뚜기: 가슴에 붙은 다리 셋 — 앞다리는 앞으로 · 가운뎃다리는 옆으로 · 굵은 뒷다리는 무릎을 등 위로 높이 세우고 발은 뒤로
        legs = [  # (가슴 위 자리 y, 무릎 · 발의 (옆, 앞뒤, 높이))
            (yf * .5, (.12, -.1, H * .3), (.2, -.2, 0)),
            (yf * .3, (.16, .02, H * .25), (.27, .08, 0)),
            (yf * .12, (.1, .34, H * .62), (.16, .56, 0)),
        ]
        for side, s_ in ((1, 'L'), (-1, 'R')):
            for i, (y, kn, ft) in enumerate(legs):
                base = V((side * .07, y, H * .95))
                knee = base + V((side * kn[0], kn[1], kn[2]))
                foot = V((side * ft[0], y + ft[1], .012))
                B[f'l{i}a.{s_}'] = (tuple(base), tuple(knee), 'chest')
                B[f'l{i}b.{s_}'] = (tuple(knee), tuple(foot), f'l{i}a.{s_}')
        return B
    n = 4
    for side, s in ((1, 'L'), (-1, 'R')):
        for i in range(n):
            y = yf * .55 + (yb * .55 - yf * .55) * i / (n - 1)   # 앞다리부터 뒷다리까지 머리가슴 옆에 줄지어
            if CRAB: y = yf * .6 + (yb * .3 - yf * .6) * i / (n - 1)
            ang = math.radians(-50 + i * 33)   # 앞다리는 앞으로, 뒷다리는 뒤로 뻗는다
            out = V((side * math.cos(ang), math.sin(ang) * .8, 0)).normalized()
            base = V((side * .06 * (1.6 if CRAB else 1), y * .6, H))
            knee = base + out * k['SPAN'] * .55 + V((0, 0, H * (.9 if not CRAB else .45)))
            foot = base + out * k['SPAN'] + V((0, 0, -H + .012))
            B[f'l{i}a.{s}'] = (tuple(base), tuple(knee), 'chest')
            B[f'l{i}b.{s}'] = (tuple(knee), tuple(foot), f'l{i}a.{s}')
        if CRAB:   # 바르그의 집게발 둘 (앞쪽으로 접혀 든다)
            cb = V((side * .2, yf * .75, H * 1.05))
            ce = cb + V((side * .14, -.16, .08))
            ct = ce + V((-side * .05, -.26, -.02))
            B[f'claw.{s}'] = (tuple(cb), tuple(ce), 'chest')
            B[f'pincer.{s}'] = (tuple(ce), tuple(ct), f'claw.{s}')
    return B
BONES = arach_bones(K)
arm = make_armature(BONES)
def bv(n, end):
    a, b, _ = BONES[n]; return V(a if end == 0 else b)
body_w = autow({n: (V(a), V(b)) for n, (a, b, _) in BONES.items()}, ['hips', 'chest', 'head'], power=4)

def leg8(P, mats, thick, spike=None):
    """다리 여덟: 넓적다리(위로 솟은 무릎) · 종아리(땅으로), 마디마다 혹"""
    for s in 'LR':
        for i in range(4):
            a0, a1 = bv(f'l{i}a.{s}', 0), bv(f'l{i}a.{s}', 1)
            b1 = bv(f'l{i}b.{s}', 1)
            m = mats[i % len(mats)]
            limb(P, a0, a1, [(0, thick * 1.2, thick * 1.2), (1, thick * .9, thick * .9)], m, None, segs=8)
            blob(P, a1, (thick * 1.05, thick * 1.05, thick * 1.05), m, None, segs=8, rings=6)
            limb(P, a1, b1, [(0, thick * .9, thick * .9), (.7, thick * .55, thick * .55), (1, thick * .15, thick * .15)], m, None, segs=8)
            if spike is not None:
                limb(P, a1, a1 + V((0, 0, thick * 3.2)), [(0, thick * .5, thick * .5), (1, thick * .05, thick * .05)], spike, None, segs=4)
def leg_w():
    names = [n for n in BONES if n.startswith('l')]
    w = autow({n: (bv(n, 0), bv(n, 1)) for n in names}, names, power=10)
    return w

def build_spider():
    """6층 유리거미: 몸통이 금 간 유리 공 — 안에서 서늘한 빛이 일렁인다. 다리는 가늘고 긴 거울 바늘, 무릎마다 유리 가시.
    머리가슴엔 붉은 눈 여덟, 큰 독니 둘. 구역: 유리 몸 9 · 속빛 12 · 다리 14 · 가시 10 · 눈 6 · 독니 15 · 금 15"""
    glass, core, legm, spike, eye, fang = rm('gown', .05, .95, .2), rm('crest', .2, .8), rm('metal', .2, .85, .9), rm('bandage', .1, .9), rm('eye', .2, .5), rm('dark', .4, .4)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    P = Part('sp.body')
    blob(P, V((0, yb * .55, H * 1.25)), (.2, .25, .18), glass, None, segs=16, rings=12)   # 배 (유리 공)
    blob(P, V((0, yb * .55, H * 1.25)), (.12, .16, .1), core, None, segs=10, rings=8)    # 속빛 (겉 유리 안쪽)
    blob(P, V((0, yf * .35, H * 1.05)), (.13, .14, .1), glass, None, segs=14, rings=10)   # 머리가슴
    for k in range(6):   # 배의 금 (가는 선)
        a = k / 6 * math.tau
        limb(P, V((math.cos(a) * .19, yb * .55 + math.sin(a) * .23, H * 1.3)), V((math.cos(a + .5) * .13, yb * .55 + math.sin(a + .5) * .17, H * 1.48)), [(0, .006, .006), (1, .004, .004)], fang, None, segs=3)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('sp.face')
    for k in range(8):   # 눈 여덟 (두 줄)
        x = (k % 4 - 1.5) * .026; z = H * (1.12 if k < 4 else 1.06)
        blob(P, V((x * 1.3, yf * .35 - .125, z)), (.016, .01, .016), eye, None, segs=6, rings=4)
    for sx in (1, -1):   # 독니
        limb(P, V((sx * .04, yf * .35 - .12, H * .98)), V((sx * .03, yf * .35 - .18, H * .7)), [(0, .02, .02), (1, .004, .004)], fang, None, segs=6)
    ob = finish(P); bind(ob, arm, lambda co: {'head': 1.0}, subsurf=0)
    P = Part('sp.legs')
    leg8(P, [legm], .018, spike)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)

def build_crab():
    """7층 필드 보스 바르그, 침몰한 감옥: 넓고 납작한 등딱지의 거대한 갑각류 — 등에 녹슨 철창 감옥 한 칸과 닻을 지고 다닌다.
    등딱지엔 따개비, 거대한 집게발 둘, 눈자루 끝의 작은 푸른 눈. 구역: 등딱지 3 · 배·다리 4 · 따개비 10 · 철창 14 · 녹 13 · 눈 6 · 집게 끝 15 · 물빛 12"""
    shell, under, barn, iron, rust, eye, tip, glow = rm('top', .55, .35), rm('bottom', .6, .3), rm('bandage', .7, .2), rm('metal', .45, .6, .8), rm('wood', .8, .15), rm('eye', .2, .5), rm('dark', .5, .3), rm('crest', .2, .8)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    rnd = __import__('random').Random(79)
    P = Part('vg.body')
    blob(P, V((0, 0, H * 1.05)), (.4, .32, .14), shell, None, segs=20, rings=12)   # 넓은 등딱지
    for k in range(14):   # 등딱지 가장자리 가시
        a = k / 14 * math.tau
        limb(P, V((math.cos(a) * .37, math.sin(a) * .29, H * 1.05)), V((math.cos(a) * .45, math.sin(a) * .35, H * 1.1)), [(0, .025, .02), (1, .003, .003)], shell, None, segs=4)
    blob(P, V((0, 0, H * .85)), (.28, .22, .08), under, None, segs=16, rings=8)
    for k in range(18):   # 따개비
        a = rnd.uniform(0, math.tau); r = rnd.uniform(.08, .3)
        blob(P, V((math.cos(a) * r, math.sin(a) * r * .75, H * 1.14 + (1 - r / .34) * .05)), (.025, .025, .02), barn, None, segs=6, rings=4)
    for sx in (1, -1):   # 눈자루
        limb(P, V((sx * .06, yf * .55, H * 1.1)), V((sx * .08, yf * .62, H * 1.32)), [(0, .014, .014), (1, .01, .01)], under, None, segs=6)
        blob(P, V((sx * .08, yf * .62, H * 1.34)), (.02, .02, .02), eye, None, segs=6, rings=4)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('vg.cage')   # 등에 진 철창 감옥 한 칸 + 비스듬히 꽂힌 닻
    c0 = V((0, .05, H * 1.16)); hgt = .36; w = .15
    for k in range(10):
        a = k / 10 * math.tau
        p0 = c0 + V((math.cos(a) * w, math.sin(a) * w * .8, 0))
        limb(P, p0, p0 + V((0, 0, hgt)), [(0, .013, .013), (1, .013, .013)], iron if k % 3 else rust, None, segs=3)
    for z in (0.0, hgt):
        loft_ring = [(c0 + V((0, 0, z)), V((0, -1, 0)), V((1, 0, 0)), w + .01, w * .8 + .01), (c0 + V((0, 0, z + .02)), V((0, -1, 0)), V((1, 0, 0)), w + .01, w * .8 + .01)]
        rig.loft(P, loft_ring, rust, None, segs=14, caps=(False, False))
    for k in range(5):   # 꼭대기 둥근 쇠 지붕살
        a = k / 5 * math.pi
        limb(P, c0 + V((math.cos(a) * w, math.sin(a) * w * .8, hgt + .02)), c0 + V((0, 0, hgt + .1)), [(0, .01, .01), (1, .008, .008)], iron, None, segs=4)
        limb(P, c0 + V((-math.cos(a) * w, -math.sin(a) * w * .8, hgt + .02)), c0 + V((0, 0, hgt + .1)), [(0, .01, .01), (1, .008, .008)], iron, None, segs=4)
    a0 = V((.2, .16, H * 1.1)); a1 = a0 + V((.06, .08, .48))
    limb(P, a0, a1, [(0, .016, .016), (1, .016, .016)], iron, None, segs=6)   # 닻 자루
    limb(P, a0 + V((-.1, -.02, .02)), a0 + V((.12, .03, .03)), [(0, .014, .014), (.5, .018, .018), (1, .014, .014)], iron, None, segs=6)   # 닻 팔
    for sx in (-1, 1):
        limb(P, a0 + V((sx * .11, sx * .025, .025)), a0 + V((sx * .13, sx * .03, .1)), [(0, .016, .016), (1, .002, .002)], iron, None, segs=4)
    rig_ring = a1 + V((0, 0, .03))
    for k in range(10):
        q0, q1 = k / 10 * math.tau, (k + 1) / 10 * math.tau
        limb(P, rig_ring + V((math.cos(q0) * .04, 0, math.sin(q0) * .04)), rig_ring + V((math.cos(q1) * .04, 0, math.sin(q1) * .04)), [(0, .008, .008), (1, .008, .008)], iron, None, segs=3, caps=(False, False))
    ob = finish(P); bind(ob, arm, lambda co: {'hips': .5, 'chest': .5}, subsurf=0)
    P = Part('vg.legs')
    leg8(P, [under, shell], .042)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)
    for s in 'LR':   # 거대한 집게발
        P = Part(f'vg.claw.{s}')
        cb, ce = bv(f'claw.{s}', 0), bv(f'claw.{s}', 1)
        pt = bv(f'pincer.{s}', 1)
        limb(P, cb, ce, [(0, .065, .065), (1, .08, .08)], shell, None, segs=10)
        blob(P, ce + (pt - ce) * .38, (.13, .16, .1), shell, None, segs=14, rings=9)
        sd = 1 if s == 'L' else -1
        limb(P, ce + (pt - ce) * .5 + V((sd * .03, 0, .03)), pt + V((sd * .03, -.04, .05)), [(0, .06, .05), (1, .008, .008)], tip, None, segs=6)
        limb(P, ce + (pt - ce) * .5 + V((-sd * .03, 0, -.03)), pt + V((-sd * .04, -.02, -.04)), [(0, .05, .045), (1, .007, .007)], tip, None, segs=6)
        for k in range(3):
            blob(P, ce + (pt - ce) * (.2 + k * .15) + V((0, 0, .06)), (.016, .016, .012), barn, None, segs=6, rings=4)
        ob = finish(P); bind(ob, arm, autow({n: (bv(n, 0), bv(n, 1)) for n in (f'claw.{s}', f'pincer.{s}')}, [f'claw.{s}', f'pincer.{s}'], power=8), subsurf=0)

def build_tick():
    """60차 9층 초침충: 놋쇠 딱정벌레 — 등딱지가 회중시계 뚜껑(가운데 시계판 · 숫자 눈금 · 멈춘 바늘), 다리는 끝이 뾰족한 시계바늘,
    머리엔 태엽 감는 꼭지 같은 더듬이 둘. 구역: 놋쇠 14 · 시계판 9 · 눈금·바늘 15 · 톱니 12 · 다리 13 · 눈 6"""
    brass, face, dark, gear, legm, eye = rm('metal', .35, .75, .85), rm('gown', .6, .15), rm('dark', .5, .3), rm('crest', .35, .75, .85), rm('wood', .4, .6, .8), rm('eye', .2, .6)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    P = Part('tk.body')
    blob(P, V((0, yb * .3, H * 1.25)), (.19, .23, .1), brass, None, segs=18, rings=10)   # 시계 뚜껑 등딱지
    c = V((0, yb * .3, H * 1.25 + .095))
    limb(P, c + V((0, 0, -.006)), c + V((0, 0, .006)), [(0, .13, .15), (1, .13, .15)], face, None, segs=20, caps=(True, True))
    for k in range(12):
        a = k / 12 * math.tau
        blob(P, c + V((math.cos(a) * .11, math.sin(a) * .125, .008)), (.008, .008, .004), dark, None, segs=4, rings=3)
    limb(P, c + V((0, 0, .01)), c + V((.0, -.1, .012)), [(0, .008, .006), (1, .003, .003)], dark, None, segs=3)
    limb(P, c + V((0, 0, .01)), c + V((.07, .03, .012)), [(0, .008, .006), (1, .003, .003)], dark, None, segs=3)
    blob(P, V((0, yf * .4, H * 1.1)), (.1, .1, .07), brass, None, segs=14, rings=8)   # 머리가슴
    for sx in (1, -1):
        blob(P, V((sx * .05, yf * .4 - .08, H * 1.15)), (.02, .015, .018), eye, None, segs=6, rings=4)
        a0 = V((sx * .03, yf * .4 - .06, H * 1.2)); a1 = a0 + V((sx * .05, -.1, .1))
        limb(P, a0, a1, [(0, .008, .008), (1, .006, .006)], brass, None, segs=4)
        limb(P, a1 + V((0, 0, -.012)), a1 + V((0, 0, .012)), [(0, .02, .02), (1, .02, .02)], gear, None, segs=10, caps=(True, True))
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('tk.legs')   # 시계바늘 다리 (납작하고 끝이 뾰족)
    for s_ in 'LR':
        for i in range(4):
            a0, a1 = bv(f'l{i}a.{s_}', 0), bv(f'l{i}a.{s_}', 1)
            b1 = bv(f'l{i}b.{s_}', 1)
            limb(P, a0, a1, [(0, .022, .01), (1, .018, .008)], legm, None, segs=6)
            blob(P, a1, (.018, .018, .018), gear, None, segs=6, rings=4)
            limb(P, a1, b1, [(0, .02, .008), (.6, .028, .008), (1, .002, .002)], legm, None, segs=6)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)


def build_locust():
    """164차 파리 필드 보스 사막메뚜기 (떼를 이룬 무리 빛깔): 노란 몸 · 검은 무늬 · 등에 접은 갈색 점박이 앞날개 · 큰 겹눈 · 짧은 더듬이 ·
    톱니 줄무늬의 굵은 뒷다리 · 큰턱. 구역: 몸 3 · 검은 무늬 15 · 앞날개 9 · 날개 점 12 · 다리 13 · 뒷다리 줄무늬 4 · 눈 6 · 큰턱 14"""
    bodym, blk, wing, spot, legm, stripe, eye, jaw = rm('top', .55, .25), rm('dark', .5, .2), rm('gown', .4, .35), rm('crest', .6, .1), rm('wood', .5, .25), rm('bottom', .5, .2), rm('eye', .12, .8), rm('metal', .4, .4, .3)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    P = Part('lc.body')
    # 배: 뒤로 가늘어지는 긴 몸 · 마디마다 검은 띠
    a0, a1 = V((0, .02, H * 1.0)), V((0, yb * 1.02, H * .86))
    limb(P, a0, a1, [(0, .085, .08), (.35, .08, .075), (.75, .06, .055), (1, .025, .02)], bodym, None, segs=14)
    for k in range(1, 7):
        t = k / 7; c = a0 + (a1 - a0) * t; r = (.085 - .06 * t)
        limb(P, c - V((0, .006, 0)), c + V((0, .006, 0)), [(0, r + .004, r * .95 + .004), (1, r + .004, r * .95 + .004)], blk, None, segs=14)
    # 가슴 (앞가슴등판: 안장 모양 · 옆에 검은 무늬)
    blob(P, V((0, yf * .3, H * 1.02)), (.09, .15, .09), bodym, None, segs=16, rings=10)
    blob(P, V((0, yf * .35, H * 1.1)), (.085, .12, .06), bodym, None, segs=16, rings=8)
    for sx in (1, -1):
        blob(P, V((sx * .075, yf * .35, H * 1.05)), (.02, .09, .035), blk, None, segs=8, rings=6)
    # 머리 · 겹눈 · 더듬이 · 큰턱
    hc = V((0, yf * .82, H * 1.0))
    blob(P, hc, (.075, .085, .095), bodym, None, segs=16, rings=10)
    for sx in (1, -1):
        blob(P, hc + V((sx * .06, -.005, .035)), (.03, .038, .045), eye, None, segs=10, rings=7)
        r0 = hc + V((sx * .03, -.06, .07)); r1 = r0 + V((sx * .07, -.16, .12))
        limb(P, r0, r1, [(0, .008, .008), (1, .005, .005)], blk, None, segs=5)
        blob(P, hc + V((sx * .025, -.085, -.06)), (.022, .02, .025), jaw, None, segs=8, rings=5)
    blob(P, hc + V((0, -.07, -.035)), (.04, .02, .04), blk, None, segs=8, rings=5)
    # 앞날개: 가슴 뒤에서 배 끝 너머까지 등에 겹쳐 접혔다 (갈색 · 검은 점)
    for sx in (1, -1):
        w0, w1 = V((sx * .028, yf * .15, H * 1.16)), V((sx * .045, yb * 1.12, H * 1.03))
        limb(P, w0, w1, [(0, .03, .01), (.2, .055, .012), (.85, .05, .012), (1, .015, .008)], wing, None, segs=10)
        for t, dx in ((.25, .01), (.4, -.012), (.55, .014), (.68, -.008), (.8, .01), (.9, -.004)):
            c = w0 + (w1 - w0) * t
            blob(P, c + V((sx * dx, 0, .011)), (.012, .018, .004), spot, None, segs=6, rings=3)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('lc.legs')
    for s_ in 'LR':
        for i in range(NL):
            a0, a1 = bv(f'l{i}a.{s_}', 0), bv(f'l{i}a.{s_}', 1)
            b1 = bv(f'l{i}b.{s_}', 1)
            if i == 2:   # 뒷다리: 굵고 납작한 넓적다리 · 톱니 줄무늬 · 가는 종아리에 가시
                limb(P, a0, a1, [(0, .03, .035), (.35, .045, .05), (.8, .03, .032), (1, .016, .018)], legm, None, segs=10)
                for k in range(1, 6):
                    c = a0 + (a1 - a0) * (k / 6.2)
                    blob(P, c + V((0, 0, 0)) + (V((1 if s_ == 'L' else -1, 0, 0)) * .028), (.008, .02, .012), stripe, None, segs=6, rings=4)
                blob(P, a1, (.018, .018, .018), blk, None, segs=8, rings=5)
                limb(P, a1, b1, [(0, .012, .012), (.8, .009, .009), (1, .005, .005)], legm, None, segs=6)
                for k in range(1, 5):
                    c = a1 + (b1 - a1) * (k / 5.0)
                    limb(P, c, c + V((0, .03, .02)), [(0, .004, .004), (1, .001, .001)], blk, None, segs=3)
            else:
                limb(P, a0, a1, [(0, .014, .014), (1, .011, .011)], legm, None, segs=6)
                blob(P, a1, (.012, .012, .012), legm, None, segs=6, rings=4)
                limb(P, a1, b1, [(0, .01, .01), (.85, .008, .008), (1, .004, .004)], legm, None, segs=6)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)

def build_bell():
    """60차 9층 필드 보스 템록, 열세 번째 종: 시계탑에서 떨어져 나온 거대한 청동 종이 여덟 개의 쇠 다리 틀에 매달려 걷는다 —
    종 위의 지붕 틀과 톱니 뭉치, 종 아래로 흔들리는 시계추, 종 몸통의 금(열세 번째 줄), 틀 꼭대기의 녹슨 문자판.
    구역: 청동 종 14 · 녹청 12 · 쇠 틀·다리 13 · 톱니 9 · 금 15 · 시계추 10 · 문자판 4"""
    bronze, verd, iron, gear, crack, pend, dial = rm('metal', .4, .7, .85), rm('crest', .8, .1), rm('wood', .5, .5, .8), rm('gown', .35, .7, .85), rm('dark', .6, .2), rm('bandage', .4, .6, .85), rm('bottom', .7, .15)
    H, BL = K['H'], K['BL']
    P = Part('tb.frame')
    top = V((0, 0, H * 1.9))
    for k in range(6):   # 지붕 틀 (여섯 살)
        a = k / 6 * math.tau
        limb(P, V((math.cos(a) * .3, math.sin(a) * .3, H * 1.15)), top, [(0, .026, .026), (1, .018, .018)], iron, None, segs=5)
    limb(P, V((0, 0, H * 1.15 - .01)), V((0, 0, H * 1.15 + .01)), [(0, .33, .33), (1, .33, .33)], iron, None, segs=18, caps=(True, True))   # 테 받침
    limb(P, top, top + V((0, 0, .06)), [(0, .04, .04), (1, .03, .03)], iron, None, segs=8)
    for k in range(3):   # 꼭대기 톱니 뭉치
        c = top + V(((k - 1) * .06, .0, .04 + (k % 2) * .03))
        limb(P, c + V((0, -.01, 0)), c + V((0, .01, 0)), [(0, .05, .05), (1, .05, .05)], gear, None, segs=12, caps=(True, True))
    dc = top + V((0, -.06, .15))   # 녹슨 문자판
    limb(P, dc + V((0, .008, 0)), dc + V((0, -.008, 0)), [(0, .09, .09), (1, .09, .09)], dial, None, segs=16, caps=(True, True))
    for k in range(13):
        a = k / 13 * math.tau
        blob(P, dc + V((math.cos(a) * .072, -.01, math.sin(a) * .072)), (.006, .004, .008), crack, None, segs=4, rings=3)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('tb.bell')   # 매달린 종: 위가 둥글고 아래가 벌어진 입
    bc = V((0, 0, H * 1.12))
    rings = [(bc + V((0, 0, .06)), .16), (bc + V((0, 0, -.04)), .24), (bc + V((0, 0, -.2)), .28), (bc + V((0, 0, -.36)), .31), (bc + V((0, 0, -.44)), .39), (bc + V((0, 0, -.47)), .4)]
    rig.loft(P, [(c, V((0, -1, 0)), V((1, 0, 0)), r, r) for c, r in rings], bronze, None, segs=24, caps=(True, False))
    for k in range(10):   # 녹청 얼룩
        a = k / 10 * math.tau + .3
        z = -.1 - (k % 3) * .09
        rr = .25 + (k % 3) * .035
        blob(P, bc + V((math.cos(a) * rr, math.sin(a) * rr, z)), (.04, .04, .05), verd, None, segs=6, rings=4)
    pts = [bc + V((.0, -.25, -.05)), bc + V((.03, -.28, -.17)), bc + V((-.01, -.31, -.3)), bc + V((.02, -.39, -.44))]   # 종 몸통의 금
    for a, b in zip(pts, pts[1:]):
        limb(P, a, b, [(0, .008, .008), (1, .008, .008)], crack, None, segs=3)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('tb.pendulum')   # 종 아래로 흔들리는 시계추
    p0 = bc + V((0, 0, -.1))
    limb(P, p0, p0 + V((0, 0, -.36)), [(0, .014, .014), (1, .014, .014)], pend, None, segs=4)
    limb(P, p0 + V((0, -.012, -.4)), p0 + V((0, .012, -.4)), [(0, .09, .09), (1, .09, .09)], pend, None, segs=16, caps=(True, True))
    ob = finish(P); bind(ob, arm, lambda co: {'hips': 1.0}, subsurf=0)
    P = Part('tb.legs')
    leg8(P, [iron, iron], .045)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)
def build_rot():
    """60차 3단계 10층 부패충: 연회장 음식을 파먹다 불어난 구더기 딱정벌레 — 누렇게 부푼 마디진 배(검푸른 썩은 반점 · 터진 곳의 즙),
    작은 검은 머리에 집게 턱 둘, 짧고 가시 돋친 다리 여덟. 구역: 배 9 · 반점 7 · 등껍질 3 · 다리 15 · 턱 10 · 눈 6 · 즙 12"""
    belly, spot, shell, legm, jaw, eye, ooze = rm('gown', .5, .35), rm('apron', .85, .1), rm('top', .45, .4), rm('dark', .5, .3), rm('bandage', .45, .35), rm('eye', .2, .7), rm('crest', .3, .6)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    P = Part('rw.body')
    rnd = random.Random(10)
    segs_ = [(yb * .95, .1, .1), (yb * .62, .15, .13), (yb * .28, .17, .14), (-yb * .05, .16, .13), (yf * .3, .12, .1)]
    for k, (y, rx, rz) in enumerate(segs_):
        c = V((0, y, H * 1.15 + rz * .3))
        blob(P, c, (rx, rx * .9, rz), belly, None, segs=16, rings=10)
        blob(P, c + V((0, 0, rz * .55)), (rx * .8, rx * .55, rz * .5), shell, None, segs=12, rings=6)   # 등의 얇은 껍질 판
        for q in range(3):
            a = rnd.uniform(0, math.tau)
            blob(P, c + V((math.cos(a) * rx * .9, math.sin(a) * rx * .6, rnd.uniform(-.2, .6) * rz)), (.025, .025, .02), spot, None, segs=6, rings=4)
    blob(P, V((.1, yb * .3, H * 1.0)), (.03, .03, .02), ooze, None, segs=6, rings=4)   # 터진 곳의 즙
    hc = V((0, yf * .75, H * 1.05))
    blob(P, hc, (.07, .07, .06), legm, None, segs=12, rings=8)   # 작은 검은 머리
    for sx in (1, -1):
        blob(P, hc + V((sx * .04, -.05, .02)), (.014, .01, .012), eye, None, segs=6, rings=4)
        a0 = hc + V((sx * .03, -.06, -.02)); a1 = a0 + V((sx * .05, -.08, -.01)); a2 = a1 + V((-sx * .04, -.04, 0))
        limb(P, a0, a1, [(0, .016, .014), (1, .01, .009)], jaw, None, segs=5)
        limb(P, a1, a2, [(0, .01, .009), (1, .002, .002)], jaw, None, segs=4)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('rw.legs')
    leg8(P, [legm, legm], .018, spike=legm)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)


{'spider': build_spider, 'crab': build_crab, 'tick': build_tick, 'bell': build_bell, 'rot': build_rot, 'locust': build_locust}[ANIMAL]()

# ───────── 자세 ─────────
REST = {n: arm.data.bones[n].matrix_local.to_3x3().inverted() for n in BONES}
AX = {'X': V((1, 0, 0)), 'Y': V((0, 1, 0)), 'Z': V((0, 0, 1))}
CONTACT = [(f'l{i}b.{s}', 'tail', .006) for i in range(NL) for s in 'LR'] + [('hips', 'head', .05), ('chest', 'tail', .05)]
def pose(P, dirdeg):
    for pb in arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0)
    for bn, rots in P.items():
        if bn in ('pitch', 'roll', 'lift'): continue
        q = Quaternion()
        for ax, deg in rots: q = q @ Quaternion((REST[bn] @ AX[ax]).normalized(), math.radians(deg))
        arm.pose.bones[bn].rotation_quaternion = q
    arm.rotation_euler = (math.radians(P.get('pitch', 0)), math.radians(P.get('roll', 0)), math.radians(dirdeg))
    arm.location = (0, 0, 0); bpy.context.view_layer.update()
    mw = arm.matrix_world; low = 9.0
    for bn, end, r in CONTACT:
        pb = arm.pose.bones[bn]
        z = (mw @ (pb.tail if end == 'tail' else pb.head)).z - r
        low = min(low, z)
    arm.location = (0, 0, -low + P.get('lift', 0)); bpy.context.view_layer.update()

def gait(ph, amp=1.0):
    """네 다리씩 번갈아 (왼 0·2 + 오른 1·3 한 묶음): 넓적다리를 수평으로 앞뒤로 쓸고, 드는 쪽은 무릎을 든다"""
    out = {}
    for s, sd in (('L', 1), ('R', -1)):
        for i in range(NL):
            grp = (i + (0 if s == 'L' else 1)) % 2
            a = 2 * math.pi * (ph + grp * .5)
            sweep = math.sin(a) * 16 * amp; lift = max(0.0, math.cos(a)) * 18 * amp
            if ANIMAL == 'locust' and i == 2: sweep *= .4; lift *= .5   # 메뚜기 뒷다리는 걸을 때 조금만 움직인다
            out[f'l{i}a.{s}'] = [('Z', sweep * sd), ('Y', -lift * sd)]
            out[f'l{i}b.{s}'] = [('Y', lift * .4 * sd)]
    return out
def merge(*ds):
    o = {}
    for d in ds:
        for k, v in d.items():
            if isinstance(v, (int, float)): o[k] = o.get(k, 0) + v
            else: o[k] = o.get(k, []) + v
    return o
def claws(open_=0, raise_=0):
    if not CRAB: return {}
    o = {}
    for s, sd in (('L', 1), ('R', -1)):
        o[f'claw.{s}'] = [('X', raise_), ('Z', -sd * open_ * .5)]
        o[f'pincer.{s}'] = [('X', -raise_ * .6)]
    return o
ANIMS = {
    'idle': [merge(gait(0, 0), claws(0, 0), {'head': [('X', -3)]})],
    'walk': [merge(gait(k / 8), claws(0, 4 * math.sin(k / 8 * 2 * math.pi)), {'hips': [('Z', 3 * math.sin(k / 8 * 2 * math.pi))]}) for k in range(8)],
    # 물기(거미: 앞을 들고 독니로 내리찍기) · 집게로 내려치기(바르그)
    'punch': [
        merge(gait(.25, .3), claws(10, 30), {'pitch': -10, 'head': [('X', 12)]}),
        merge(gait(.75, .3), claws(25, -25), {'pitch': 8, 'head': [('X', -18)]}),
        merge(gait(.5, .2), claws(5, 5), {'pitch': 0}),
    ],
    'hit': [merge(gait(.1, .3), claws(0, 15), {'pitch': -6, 'head': [('X', -10)]})],
    # 쓰러짐: 다리를 배 쪽으로 오그리며 뒤집힌다
    'fall': [
        merge({f'l{i}a.{s}': [('Y', (20 if s == 'L' else -20))] for i in range(NL) for s in 'LR'}, claws(0, -10), {'roll': 20}),
        merge({f'l{i}a.{s}': [('Y', (45 if s == 'L' else -45))] for i in range(NL) for s in 'LR'}, claws(0, -20), {'roll': 70}),
        merge({f'l{i}a.{s}': [('Y', (70 if s == 'L' else -70))] for i in range(NL) for s in 'LR'}, {f'l{i}b.{s}': [('Y', (40 if s == 'L' else -40))] for i in range(NL) for s in 'LR'}, claws(0, -30), {'roll': 175}),
    ],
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

key = {'spider': 'b-sp-glassspider-u', 'crab': 'b-vg-varg-u', 'tick': 'b-tk-tickbug-u', 'bell': 'b-tb-temrok-u', 'rot': 'b-rw-rotworm-u', 'locust': 'b-lc-locust-u'}[ANIMAL]
only = job.get('only')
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
print(f'[bakearach] {key} {len(jobs)} frames {time.time() - t0:.0f}s', flush=True)
