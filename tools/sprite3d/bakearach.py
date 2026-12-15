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
    'spider': dict(H=.3, BL=.68, SPAN=.72, LEG=.5, FRONT=.16),   # 198차 유리거미: 다리가 더 길고 높이 선다
    'crab': dict(H=.3, BL=.56, SPAN=.66, LEG=.42, FRONT=.16),
    'tick': dict(H=.24, BL=.62, SPAN=.58, LEG=.42, FRONT=.12),     # 60차 9층 초침충 → 198차 시간을 낭비한 벌레 (더 크고 · 앞다리 낫)
    'bell': dict(H=.5, BL=.6, SPAN=.74, LEG=.5, FRONT=.12),   # 60차 9층 필드 보스 템록
    'rot': dict(H=.2, BL=.74, SPAN=.5, LEG=.3, FRONT=.1),     # 60차 3단계 10층 부패충
    'locust': dict(H=.24, BL=.92, SPAN=.46, LEG=.36, FRONT=.12, N=3),   # 164차 파리 필드 보스 사막메뚜기 (다리 여섯)
    'ashmaw': dict(H=.22, BL=.98, SPAN=.6, LEG=.4, FRONT=.14),    # 183차 1층 재충 (잿불 지네귀)
    'pactmaw': dict(H=.16, BL=.8, SPAN=.3, LEG=.2, FRONT=.1),  # 183차 3층 계약충 (봉랍 얼굴의 기생 악마)
    'rotmaw': dict(H=.17, BL=1.1, SPAN=.36, LEG=.22, FRONT=.12),
    'gator': dict(H=.13, BL=.9, SPAN=.34, LEG=.18, FRONT=.46, N=2, TL=1.05),   # 187차 뉴욕 필드 보스 하수구 흰 악어 (네 다리 · 긴 꼬리 · 긴 주둥이)  # 183차 10층 부패충 (사람 얼굴의 썩은 구더기 악마) — b-rw-rotworm-u를 다시 굽는다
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
    if ANIMAL == 'gator':   # 187차 악어: 몸통 · 긴 주둥이(위턱 head · 아래턱 jaw) · 꼬리 셋 · 옆으로 벌린 짧은 다리 넷 (앞 l0 · 뒤 l1)
        TL = k['TL']
        B['head'] = ((0, yf, H * 1.02), (0, yf - k['FRONT'], H * .78), 'chest')
        B['jaw'] = ((0, yf + .02, H * .8), (0, yf - k['FRONT'] * .96, H * .5), 'head')
        B['t1'] = ((0, yb * .9, H * .98), (0, yb * .9 + TL * .34, H * .8), 'hips')
        B['t2'] = ((0, yb * .9 + TL * .34, H * .8), (0, yb * .9 + TL * .68, H * .6), 't1')
        B['t3'] = ((0, yb * .9 + TL * .68, H * .6), (0, yb * .9 + TL, H * .4), 't2')
        for side, s_ in ((1, 'L'), (-1, 'R')):
            for i, (y, kn, ft) in enumerate(((yf * .72, (.2, -.02, H * .78), (.27, -.09, 0)), (yb * .72, (.21, .03, H * .82), (.3, .1, 0)))):
                base = V((side * .1, y, H * .92))
                knee = V((side * kn[0], y + kn[1], kn[2]))
                foot = V((side * ft[0], y + ft[1], .012))
                B[f'l{i}a.{s_}'] = (tuple(base), tuple(knee), 'chest' if i == 0 else 'hips')
                B[f'l{i}b.{s_}'] = (tuple(knee), tuple(foot), f'l{i}a.{s_}')
        return B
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
            if ANIMAL == 'tick' and i == 0:   # 198차 시간을 낭비한 벌레: 앞다리 둘은 땅을 딛지 않고 낫처럼 치켜든다 (시계바늘 낫)
                knee = base + V((side * .13, -.08, H * 1.6))
                foot = knee + V((side * .03, -.3, -H * .75))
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
    """198차 유리거미 (6층 거울 미궁): 남의 얼굴로 살던 자 — 깨진 유리 배 속에 사람의 얼굴 하나가 안에서 유리를 누르고 있다(입을 벌린 채).
    배에는 깨진 거울 조각이 가시처럼 삐죽삐죽 박혔고, 속빛이 일렁인다. 머리가슴엔 붉은 눈이 열둘(셋째 줄까지), 낫 같은 독니 둘은 핏빛.
    다리는 길고 가는 거울 바늘 — 무릎마다 유리 가시, 끝은 깨진 유리 송곳. 구역: 유리 몸 9 · 속빛 12 · 다리 14 · 가시 · 금 10 · 눈 6 · 독니 15 · 얼굴 1"""
    glass, core, legm, spike, eye, fang, face = rm('gown', .05, .95, .2), rm('crest', .2, .8), rm('metal', .2, .85, .9), rm('bandage', .1, .9), rm('eye', .1, .8), rm('dark', .4, .4), rm('skin', .6, .2)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    rnd = __import__('random').Random(66)
    P = Part('sp.body')
    ac = V((0, yb * .55, H * 1.3))
    blob(P, ac, (.22, .28, .2), glass, None, segs=18, rings=14)   # 배 (유리 공)
    blob(P, ac, (.14, .18, .12), core, None, segs=12, rings=8)    # 속빛
    # 안에서 유리를 누르는 사람 얼굴 — 배 꼭대기(위에서 내려다보는 쪽)에 눌려 비친다 · 입을 벌리고 두 손바닥을 유리에 댔다
    fc = ac + V((0, .03, .19))
    blob(P, fc, (.1, .122, .05), face, None, segs=14, rings=9)
    for sx in (1, -1):
        blob(P, fc + V((sx * .04, -.04, .04)), (.026, .028, .014), fang, None, segs=8, rings=5)   # 꺼진 눈
        blob(P, fc + V((sx * .13, -.03, -.025)), (.042, .05, .022), face, None, segs=8, rings=5)  # 유리에 댄 손바닥
        for f_ in range(3):
            blob(P, fc + V((sx * (.12 + f_ * .02), -.09, -.02)), (.009, .024, .011), face, None, segs=5, rings=3)   # 손가락
    blob(P, fc + V((0, .008, .045)), (.012, .018, .012), face, None, segs=6, rings=4)   # 코
    blob(P, fc + V((0, .058, .038)), (.03, .038, .014), fang, None, segs=8, rings=5)   # 벌린 입
    # 깨져 뚫린 구멍 — 속빛이 새어 나온다
    hc_ = ac + V((.12, .12, .1))
    blob(P, hc_, (.06, .06, .05), core, None, segs=10, rings=7)
    for k in range(16):   # 박힌 거울 조각 (가시)
        a = rnd.uniform(0, math.tau); el = rnd.uniform(-.2, 1.2)
        n = V((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el) * 1.25, math.sin(el))).normalized()
        q = ac + V((n.x * .21, n.y * .27, n.z * .19))
        if n.z > .62 and abs(n.x) < .5: continue   # 얼굴 자리는 비워 둔다
        limb(P, q - n * .01, q + n * rnd.uniform(.1, .2), [(0, .03, .008), (1, .001, .001)], spike, None, segs=3)
    for k in range(9):   # 배의 금
        a = k / 9 * math.tau
        limb(P, ac + V((math.cos(a) * .21, math.sin(a) * .26, .06)), ac + V((math.cos(a + .5) * .15, math.sin(a + .5) * .2, .18)), [(0, .005, .005), (1, .003, .003)], spike, None, segs=3)
    blob(P, V((0, yf * .35, H * 1.08)), (.15, .16, .11), glass, None, segs=14, rings=10)   # 머리가슴
    for k in range(5):   # 머리가슴의 거울 가시
        a = -1 + k * .5
        q = V((math.sin(a) * .1, yf * .35 + .02, H * 1.08 + math.cos(a) * .08))
        limb(P, q, q + V((math.sin(a) * .05, .02, .07)), [(0, .014, .005), (1, .001, .001)], spike, None, segs=3)
    ob = finish(P); bind(ob, arm, body_w, subsurf=1)
    P = Part('sp.face')
    for k in range(12):   # 눈 열둘 (세 줄 · 가운데 둘이 크다)
        row, col = k // 4, k % 4
        x = (col - 1.5) * .03; z = H * (1.17 - row * .05)
        r = .022 if (row == 0 and col in (1, 2)) else .014
        blob(P, V((x * 1.2, yf * .35 - .14 + row * .01, z)), (r, r * .65, r), eye, None, segs=6, rings=4)
    for sx in (1, -1):   # 낫 같은 독니 (굽어 안으로)
        a0 = V((sx * .045, yf * .35 - .13, H * 1.0)); a1 = a0 + V((sx * .015, -.06, -.08)); a2 = a1 + V((-sx * .03, -.02, -.07))
        limb(P, a0, a1, [(0, .026, .026), (1, .016, .016)], fang, None, segs=6); limb(P, a1, a2, [(0, .016, .016), (1, .002, .002)], fang, None, segs=6)
    ob = finish(P); bind(ob, arm, lambda co: {'head': 1.0}, subsurf=0)
    P = Part('sp.legs')
    leg8(P, [legm], .017, spike)
    for s_ in 'LR':   # 다리 끝의 깨진 유리 송곳
        for i in range(4):
            b1 = bv(f'l{i}b.{s_}', 1)
            limb(P, b1 + V((0, 0, .05)), b1, [(0, .012, .004), (1, .001, .001)], spike, None, segs=3)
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
    """198차 시간을 낭비한 벌레 (9층 · 예전 초침충): 남의 시간을, 제 시간을 허투루 쓴 자가 벌레가 된 것.
    배는 금 간 모래시계 — 유리 두 알 속 검은 모래가 위에서 아래로 새고, 놋쇠 기둥이 비틀려 있다. 등은 녹슨 톱니가 드러난 놋쇠 판.
    머리는 사람의 해골 — 움푹 꺼진 눈구멍 속 붉은 불씨, 턱 대신 길게 뻗은 시침 · 분침 두 쌍. 앞다리 둘은 낫처럼 치켜든 시계바늘(톱날),
    뒤의 여섯 다리는 가늘고 긴 초침. 구역: 놋쇠 14 · 유리 9 · 모래 · 어둠 15 · 톱니 12 · 바늘 13 · 뼈 10 · 눈 6"""
    brass, glass, dark, gear, hand, bone, eye = rm('metal', .4, .7, .85), rm('gown', .05, .9), rm('dark', .6, .2), rm('crest', .35, .75, .85), rm('wood', .35, .7, .85), rm('bandage', .6, .2), rm('eye', .1, .9)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    rnd = __import__('random').Random(198)
    P = Part('tk.body')
    # 모래시계 배: 유리 알 둘 (뒤쪽이 아래 · 앞쪽이 위로 기울었다) · 가는 목 · 놋쇠 받침 둘 · 비틀린 기둥 넷
    c0, c1 = V((0, yb * .78, H * 1.05)), V((0, yb * .22, H * 1.45))
    blob(P, c0, (.12, .13, .12), glass, None, segs=16, rings=12)
    blob(P, c1, (.1, .11, .1), glass, None, segs=16, rings=12)
    limb(P, c0 + (c1 - c0) * .45, c0 + (c1 - c0) * .55, [(0, .03, .03), (1, .03, .03)], glass, None, segs=10)
    blob(P, c0 + V((0, 0, -.03)), (.09, .1, .07), dark, None, segs=12, rings=8)   # 아래 알에 쌓인 검은 모래
    limb(P, c1 + V((0, 0, -.06)), c0 + V((0, 0, .02)), [(0, .006, .006), (1, .006, .006)], dark, None, segs=5)   # 새는 모래 줄기
    blob(P, c1 + V((0, 0, .035)), (.05, .055, .03), dark, None, segs=10, rings=6)   # 위 알에 남은 모래 (거의 다 샜다)
    for c, r in ((c0 + V((0, .1, -.08)), .12), (c1 + V((0, -.08, .09)), .1)):
        limb(P, c + V((0, 0, -.012)), c + V((0, 0, .012)), [(0, r, r * 1.05), (1, r, r * 1.05)], brass, None, segs=14, caps=(True, True))
    for k in range(4):   # 비틀린 놋쇠 기둥 (위 받침 ↔ 아래 받침)
        a = k / 4 * math.tau + .4
        p0 = c0 + V((0, .1, -.08)) + V((math.cos(a) * .11, math.sin(a) * .11, 0)); p1 = c1 + V((0, -.08, .09)) + V((math.cos(a + .6) * .09, math.sin(a + .6) * .09, 0))
        m = (p0 + p1) / 2 + V((math.cos(a + 1.2) * .03, math.sin(a + 1.2) * .03, 0))
        limb(P, p0, m, [(0, .008, .008), (1, .007, .007)], brass, None, segs=5); limb(P, m, p1, [(0, .007, .007), (1, .008, .008)], brass, None, segs=5)
    for k in range(5):   # 유리의 금
        a = rnd.uniform(0, math.tau); q = c0 + V((math.cos(a) * .12, math.sin(a) * .13, rnd.uniform(-.05, .08)))
        limb(P, q, q + V((rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(-.05, .05))), [(0, .004, .004), (1, .002, .002)], bone, None, segs=3)
    # 등 · 가슴: 놋쇠 판 겹 · 드러난 톱니
    blob(P, V((0, yf * .2, H * 1.18)), (.12, .13, .08), brass, None, segs=14, rings=8)
    for k in range(3):
        g0 = V(((k - 1) * .06, yf * .2 + (k % 2) * .03, H * 1.18 + .07))
        limb(P, g0 + V((0, 0, -.008)), g0 + V((0, 0, .008)), [(0, .035, .035), (1, .035, .035)], gear, None, segs=12, caps=(True, True))
        for t in range(8):
            a = t / 8 * math.tau
            blob(P, g0 + V((math.cos(a) * .04, math.sin(a) * .04, 0)), (.008, .008, .008), gear, None, segs=4, rings=3)
    for k in range(6):   # 등의 녹 · 쇳가시
        a = rnd.uniform(-1.2, 1.2); q = V((math.sin(a) * .1, yf * .2 + rnd.uniform(-.08, .08), H * 1.2 + math.cos(a) * .06))
        limb(P, q, q + V((math.sin(a) * .04, rnd.uniform(-.02, .02), .05)), [(0, .01, .01), (1, .001, .001)], hand, None, segs=4)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    # 머리: 사람 해골 (앞으로 숙였다) · 눈구멍의 붉은 불 · 이빨 · 바늘 턱 두 쌍
    P = Part('tk.head')
    hc = V((0, yf * .72, H * 1.12))
    blob(P, hc, (.088, .094, .082), bone, None, segs=14, rings=10)
    blob(P, hc + V((0, -.055, -.035)), (.05, .04, .03), bone, None, segs=10, rings=6)   # 위턱
    for sx in (1, -1):
        blob(P, hc + V((sx * .03, -.06, .012)), (.024, .016, .024), dark, None, segs=8, rings=6)   # 눈구멍
        blob(P, hc + V((sx * .03, -.074, .012)), (.009, .006, .009), eye, None, segs=6, rings=4)   # 불씨
    blob(P, hc + V((0, -.083, -.012)), (.012, .006, .014), dark, None, segs=6, rings=4)   # 콧구멍
    for k in range(6):   # 이빨
        blob(P, hc + V(((k - 2.5) * .012, -.084, -.045)), (.005, .004, .009), bone, None, segs=4, rings=3)
    for sx in (1, -1):   # 턱 대신 시침 · 분침 (끝이 뾰족한 화살)
        for ln, dz in ((.2, -.04), (.14, -.02)):
            a0 = hc + V((sx * .03, -.07, -.05 + dz * .3)); a1 = a0 + V((sx * .05, -ln, dz))
            limb(P, a0, a1, [(0, .014, .006), (.7, .02, .006), (.85, .006, .004), (1, .001, .001)], hand, None, segs=4)
    ob = finish(P); bind(ob, arm, lambda co: {'head': 1.0}, subsurf=0)
    # 다리: 앞 둘은 톱날 낫 (넓은 시계바늘 · 톱니 날) · 뒤 여섯은 가늘고 긴 초침
    P = Part('tk.legs')
    for s_ in 'LR':
        for i in range(4):
            a0, a1 = bv(f'l{i}a.{s_}', 0), bv(f'l{i}a.{s_}', 1)
            b1 = bv(f'l{i}b.{s_}', 1)
            if i == 0:
                limb(P, a0, a1, [(0, .022, .016), (1, .02, .014)], brass, None, segs=6)
                blob(P, a1, (.024, .024, .024), gear, None, segs=8, rings=5)
                limb(P, a1, b1, [(0, .016, .036), (.3, .014, .06), (.75, .01, .048), (1, .002, .003)], hand, None, segs=4)
                dv = (b1 - a1)
                for t in range(6):   # 낫 안쪽 톱니
                    q = a1 + dv * (.2 + t * .12)
                    limb(P, q, q + V((0, .025, -.02)), [(0, .006, .006), (1, .001, .001)], hand, None, segs=3)
            else:
                limb(P, a0, a1, [(0, .014, .008), (1, .012, .007)], hand, None, segs=5)
                blob(P, a1, (.014, .014, .014), gear, None, segs=6, rings=4)
                limb(P, a1, b1, [(0, .012, .006), (.6, .016, .006), (1, .001, .001)], hand, None, segs=5)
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


def build_ashmaw():
    """183차 1층 재충 — 벌레라기보다 악마: 지네처럼 긴 몸을 덮은 숯 판갑 여섯 겹, 판 사이 틈마다 꺼지지 않는 잿불,
    등 위로 활처럼 치켜든 꼬리 끝의 불붙은 독침, 머리는 불에 그을린 사람 해골 — 빈 눈구멍에서 불빛, 해골 턱 옆으로 낫 같은 큰턱 둘,
    이마엔 타다 남은 뿔 셋. 구역: 판갑 3 · 배 4 · 잿불 12 · 해골 10 · 눈불 6 · 큰턱 14 · 다리 13 · 다리 끝·뿔 15"""
    plate, under, ember, skull, eye, jaw, legm, tip = rm('top', .75, .15), rm('bottom', .8, .1), rm('crest', .3, .7), rm('bandage', .7, .15), rm('eye', .15, .8), rm('metal', .4, .5, .4), rm('wood', .6, .2), rm('dark', .5, .3)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    rnd = random.Random(183)
    P = Part('am.body')
    n = 6
    for k in range(n):   # 뒤에서 앞으로 겹친 판갑 (앞쪽이 조금 높고 크다)
        t = k / (n - 1)
        y = yb * .95 + (yf * .55 - yb * .95) * t
        rx, ry, rz = .15 + .05 * t, .115, .1 + .03 * t
        c = V((0, y, H * 1.15 + .03 * t))
        blob(P, c + V((0, 0, -rz * .45)), (rx * .85, ry * .9, rz * .55), under, None, segs=12, rings=6)
        blob(P, c, (rx, ry, rz), plate, None, segs=16, rings=8)
        limb(P, c + V((0, ry * .7, -rz * .3)), c + V((0, ry * .98, rz * .45)), [(0, rx * .95, .022), (1, rx * .85, .016)], ember, None, segs=12)   # 판 사이 잿불 틈
        for q in range(2):   # 판 위의 갈라진 불 자국
            a = rnd.uniform(-1.1, 1.1)
            blob(P, c + V((math.sin(a) * rx * .7, rnd.uniform(-.05, .05), rz * .93)), (.02, .045, .01), ember, None, segs=6, rings=3)
        for sx in (1, -1): limb(P, c + V((sx * rx * .5, 0, rz * .75)), c + V((sx * rx * .75, -.03, rz * 1.7 + .03 * t)), [(0, .022, .026), (1, .002, .002)], tip, None, segs=5)   # 등뼈 가시 (두 줄)
    # 꼬리: 엉덩이에서 등 위로 활처럼 — 끝에 불붙은 독침
    pts = [V((0, yb * 1.0, H * 1.1)), V((0, yb * 1.3, H * 1.9)), V((0, yb * 1.2, H * 3.0)), V((0, yb * .85, H * 3.7)), V((0, yb * .5, H * 3.7))]
    for k in range(len(pts) - 1):
        r0, r1 = .085 - k * .014, .07 - k * .014
        limb(P, pts[k], pts[k + 1], [(0, r0, r0), (1, r1, r1)], plate, None, segs=10)
        blob(P, pts[k + 1], (r1 * 1.15, r1 * 1.15, r1 * 1.15), ember if k % 2 else plate, None, segs=8, rings=5)
    limb(P, pts[-1], pts[-1] + V((0, -.2, -.16)), [(0, .045, .045), (.6, .026, .026), (1, .002, .002)], ember, None, segs=8)
    # 머리: 그을린 사람 해골
    hc = V((0, yf * .84, H * 1.45))
    blob(P, hc, (.13, .135, .13), skull, None, segs=18, rings=12)
    blob(P, hc + V((0, -.07, -.09)), (.09, .075, .05), skull, None, segs=14, rings=7)   # 위턱
    for sx in (1, -1):
        blob(P, hc + V((sx * .05, -.112, .02)), (.035, .02, .032), tip, None, segs=10, rings=6)   # 눈구멍
        blob(P, hc + V((sx * .05, -.122, .02)), (.018, .012, .018), eye, None, segs=8, rings=5)   # 눈불
        j0 = hc + V((sx * .09, -.09, -.08)); j1 = j0 + V((sx * .14, -.15, -.03)); j2 = j1 + V((-sx * .11, -.14, .02))
        limb(P, j0, j1, [(0, .035, .028), (1, .026, .02)], jaw, None, segs=8)
        limb(P, j1, j2, [(0, .026, .02), (1, .002, .002)], jaw, None, segs=8)
        for q in range(3): limb(P, j1 + (j2 - j1) * (q / 3), j1 + (j2 - j1) * (q / 3) + V((-sx * .025, -.01, 0)), [(0, .008, .008), (1, .001, .001)], jaw, None, segs=3)   # 큰턱 안쪽 톱니
    for k, (dx, dz, tilt) in enumerate(((0, .12, 0), (.08, .09, .5), (-.08, .09, -.5))):   # 타다 남은 뿔 셋
        r0 = hc + V((dx, .0, dz)); r1 = r0 + V((math.sin(tilt) * .1, .05, .17))
        limb(P, r0, r1, [(0, .028, .028), (1, .002, .002)], tip, None, segs=6)
        blob(P, r0 + (r1 - r0) * .35, (.02, .02, .02), ember, None, segs=6, rings=4)
    for k in range(5):   # 이빨
        blob(P, hc + V(((k - 2) * .022, -.15, -.085)), (.01, .008, .018), skull, None, segs=5, rings=3)
    ob = finish(P); bind(ob, arm, body_w, subsurf=0)
    P = Part('am.legs')
    for s_ in 'LR':
        for i in range(4):
            a0, a1 = bv(f'l{i}a.{s_}', 0), bv(f'l{i}a.{s_}', 1)
            b1 = bv(f'l{i}b.{s_}', 1)
            limb(P, a0, a1, [(0, .042, .042), (1, .03, .03)], legm, None, segs=8)
            blob(P, a1, (.034, .034, .034), ember, None, segs=8, rings=5)
            limb(P, a1, b1, [(0, .03, .03), (.6, .02, .02), (1, .002, .002)], tip, None, segs=8)
            limb(P, a1, a1 + V((0, 0, .12)), [(0, .018, .018), (1, .001, .001)], tip, None, segs=4)   # 무릎 가시
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)

def build_pactmaw():
    """183차 3층 계약충 — 물건에 숨어드는 기생 악마: 땅에 똬리 튼 양피지빛 마디 몸(먹 글씨 줄 · 붉은 봉랍 점),
    앞쪽은 코브라처럼 곧추서 사람 키만큼 솟는다. 얼굴 자리엔 커다란 붉은 봉랍 — 가운데 찍힌 문장 · 테두리의 어두운 금,
    그 아래 둥근 칠성장어 입(뼈빛 이빨 고리), 가슴에서 뻗은 가는 팔 둘 끝은 펜촉 칼날. 구역: 몸 9 · 먹 15 · 봉랍 12 · 금테 14 · 이빨 10 · 팔 1 · 펜촉 13 · 눈 6"""
    hide, ink, wax, gold, tooth, armm, nib, eye = rm('gown', .85, .1), rm('dark', .5, .2), rm('crest', .35, .55), rm('metal', .35, .55, .7), rm('bandage', .5, .3), rm('skin', .7, .2), rm('wood', .3, .6, .8), rm('eye', .2, .7)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    rnd = random.Random(1833)
    P = Part('pm.body')
    # 뒤쪽: 땅에 똬리 튼 몸 (낮고 굵은 마디들)
    for k in range(11):   # 두 바퀴 감긴 똬리 (바깥 바퀴가 낮고 굵다)
        t = k / 10; a = t * math.tau * 1.6 + .6; r = .24 - .1 * t
        c = V((math.cos(a) * r, yb * .35 + math.sin(a) * r * 1.05, H * .9 + t * .1))
        rr = .105 - .03 * t
        blob(P, c, (rr, rr, rr * .8), hide, None, segs=14, rings=8)
        limb(P, c + V((0, 0, rr * .7)), c + V((0, 0, rr * .78)), [(0, rr * .7, .005), (1, rr * .7, .005)], ink, None, segs=12)   # 먹 글씨 띠
        if k % 2 == 0: blob(P, c + V((rnd.uniform(-.04, .04), rnd.uniform(-.04, .04), rr * .8)), (.026, .026, .01), wax, None, segs=8, rings=4)
    # 앞쪽: 곧추선 몸 (머리 뼈에 묶여 함께 흔들린다) — 아래는 굵고 위로 갈수록 가늘다
    col = [V((0, yf * .35, H * 1.1)), V((0, yf * .6, H * 3.0)), V((0, yf * .66, H * 4.8)), V((0, yf * .6, H * 6.2))]
    for k in range(len(col) - 1):
        r0, r1 = .12 - k * .02, .1 - k * .02
        limb(P, col[k], col[k + 1], [(0, r0, r0 * .85), (1, r1, r1 * .85)], hide, None, segs=12)
        for q in range(3):
            t = (q + .5) / 3; c = col[k] + (col[k + 1] - col[k]) * t
            limb(P, c - V((0, 0, .004)), c + V((0, 0, .004)), [(0, r0 + .003, r0 * .85 + .003), (1, r0 + .003, r0 * .85 + .003)], ink, None, segs=12)   # 마디 사이 먹줄
        blob(P, col[k + 1] + V((0, -.05, 0)), (.022, .01, .022), wax, None, segs=8, rings=4)   # 배 쪽 봉랍 단추
    top = col[-1]
    blob(P, top + V((0, .0, .06)), (.1, .09, .1), hide, None, segs=14, rings=8)   # 머리
    for sx in (1, -1):   # 코브라 같은 양피지 갓 (먹 글씨 · 찢긴 가장자리)
        for q in range(4):
            z0 = top.z - .08 + q * .07
            p0 = V((sx * .06, top.y + .01, z0)); p1 = V((sx * (.2 - abs(q - 1.5) * .025), top.y + .03, z0 + .02))
            limb(P, p0, p1, [(0, .006, .05), (1, .004, .03)], hide, None, segs=6)
            limb(P, p0 + (p1 - p0) * .3 + V((0, -.008, 0)), p0 + (p1 - p0) * .85 + V((0, -.008, 0)), [(0, .002, .006), (1, .002, .004)], ink, None, segs=3)
    fc = top + V((0, -.09, .07))
    limb(P, fc + V((0, .014, 0)), fc + V((0, -.014, 0)), [(0, .115, .115), (1, .108, .108)], wax, None, segs=22, caps=(True, True))   # 봉랍 얼굴
    limb(P, fc + V((0, -.014, 0)), fc + V((0, -.02, 0)), [(0, .117, .117), (1, .117, .117)], gold, None, segs=22, caps=(False, False))   # 금테
    for k in range(6):   # 봉랍에 찍힌 문장 (여섯 갈래)
        a = k / 6 * math.tau
        limb(P, fc + V((0, -.022, 0)), fc + V((math.cos(a) * .07, -.024, math.sin(a) * .07)), [(0, .008, .008), (1, .005, .005)], gold, None, segs=4)
    blob(P, fc + V((0, -.026, 0)), (.02, .008, .02), eye, None, segs=8, rings=4)   # 가운데 붉게 빛나는 한 점
    for k in range(5):   # 봉랍이 녹아 흘러내린 자국
        a = math.pi * (1.15 + k * .17)
        st = fc + V((math.cos(a) * .1, -.012, math.sin(a) * .1))
        limb(P, st, st + V((0, -.004, -.05 - (k % 2) * .04)), [(0, .012, .01), (1, .006, .006)], wax, None, segs=4)
    mc = top + V((0, -.08, -.08))   # 칠성장어 입
    limb(P, mc + V((0, .01, 0)), mc + V((0, -.025, 0)), [(0, .06, .055), (1, .068, .06)], ink, None, segs=16, caps=(True, False))
    for k in range(14):
        a = k / 14 * math.tau
        limb(P, mc + V((math.cos(a) * .062, -.025, math.sin(a) * .055)), mc + V((math.cos(a) * .028, -.04, math.sin(a) * .025)), [(0, .011, .011), (1, .001, .001)], tooth, None, segs=4)
    for sx in (1, -1):   # 긴 팔 둘 · 펜촉 칼날
        s0 = col[2] + V((sx * .08, -.02, .04)); e0 = s0 + V((sx * .16, -.12, -.1)); h0 = e0 + V((sx * .03, -.2, .14))
        limb(P, s0, e0, [(0, .03, .03), (1, .022, .022)], armm, None, segs=8)
        blob(P, e0, (.026, .026, .026), armm, None, segs=6, rings=4)
        limb(P, e0, h0, [(0, .022, .022), (1, .016, .016)], armm, None, segs=8)
        for f in (-1, 1): limb(P, h0, h0 + V((sx * .015 + f * .02, -.05, .02)), [(0, .008, .008), (1, .003, .003)], armm, None, segs=4)   # 마른 손가락
        limb(P, h0, h0 + V((sx * .015, -.26, .1)), [(0, .045, .01), (.5, .036, .008), (1, .001, .001)], nib, None, segs=6)   # 펜촉
        limb(P, h0 + V((0, -.04, .016)), h0 + V((0, -.15, .06)), [(0, .005, .012), (1, .002, .012)], ink, None, segs=3)   # 펜촉 가운데 홈
    ob = finish(P)
    hb = bv('head', 0)
    bind(ob, arm, lambda co: {'head': 1.0} if co.z > H * 1.6 or co.y < hb.y - .02 else body_w(co), subsurf=0)
    P = Part('pm.legs')   # 똬리 아래로 짧고 가는 마디 다리 (지네처럼)
    leg8(P, [ink, hide], .01, None)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)

def build_rotmaw():
    """183차 10층 부패충 — 연회의 썩은 것을 먹고 불어난 구더기 악마: 땅에 깔린 사람 몸 서넛만 한 누런 구더기 배
    (얇은 살갗을 안에서 밀어내는 얼굴 · 손바닥 혹들, 검게 썩어 들어간 반점과 핏줄, 터진 곳의 연둣빛 즙, 등줄기의 검은 갈고리 혹),
    그 앞쪽이 사람의 상반신처럼 곧추선다 — 갈빗대가 드러난 마른 가슴, 땅에 닿을 듯 긴 팔 끝의 검은 갈고리 손톱,
    팽팽하게 늘어난 사람 얼굴(눈은 꿰매 감겼고 이마 · 뺨에 작은 눈 여섯, 입 자리엔 갈고리 엄니 둘).
    배 밑으로는 짧고 굵은 손가락 같은 다리 여덟. 구역: 배 9 · 혹 7 · 반점 4 · 즙 12 · 갈빗대 10 · 살갗(가슴·얼굴·팔) 1 · 핏줄·엄니·손톱 15 · 눈 6 · 다리 13"""
    belly, bulge, spot, ooze, bone, face, dark, eye, legm = rm('gown', .45, .35), rm('apron', .8, .1), rm('bottom', .85, .1), rm('crest', .25, .65), rm('bandage', .65, .2), rm('skin', .55, .3), rm('dark', .5, .3), rm('eye', .15, .8), rm('wood', .55, .25)
    H, BL = K['H'], K['BL']
    yb, yf = BL * .5, -BL * .5
    rnd = random.Random(1832)
    P = Part('rm.body')
    segs_ = [(yb * 1.02, .14, .12), (yb * .7, .23, .19), (yb * .35, .28, .23), (yb * .0, .27, .22), (yf * .3, .2, .17)]
    for k, (y, rx, rz) in enumerate(segs_):
        c = V((0, y, rz * 1.05))
        blob(P, c, (rx, rx * .82, rz), belly, None, segs=18, rings=12)
        limb(P, c + V((0, rx * .78, -rz * .5)), c + V((0, rx * .8, rz * .6)), [(0, rx * .9, .01), (1, rx * .75, .008)], spot, None, segs=14)   # 마디 사이 검은 주름
        for q in range(5 if 0 < k < 4 else 2):   # 썩어 들어간 반점
            a = rnd.uniform(0, math.tau); el = rnd.uniform(-.1, .9)
            blob(P, c + V((math.cos(a) * rx * .9 * math.cos(el), math.sin(a) * rx * .72 * math.cos(el), math.sin(el) * rz * .92)), (.05, .05, .03), spot, None, segs=8, rings=5)
        for q in range(3):   # 검은 핏줄
            a = rnd.uniform(0, math.tau)
            p0 = c + V((math.cos(a) * rx * .96, math.sin(a) * rx * .78, rnd.uniform(0, .5) * rz)); p1 = c + V((math.cos(a + .7) * rx * .9, math.sin(a + .7) * rx * .72, rnd.uniform(.4, .95) * rz))
            limb(P, p0, p1, [(0, .009, .009), (1, .005, .005)], dark, None, segs=3)
        if 0 < k < 4:   # 살갗을 안에서 밀어내는 얼굴 · 손바닥 혹
            for q in range(2):
                a = rnd.uniform(-1.0, 1.0)
                p0 = c + V((math.sin(a) * rx * .8, rnd.uniform(-.05, .05), math.cos(a) * rz * .82))
                blob(P, p0, (.065, .055, .06), bulge, None, segs=10, rings=6)
                blob(P, p0 + V((math.sin(a) * .045, -.03, .02)), (.022, .014, .016), dark, None, segs=6, rings=4)   # 벌린 입 자국
                for f in range(4): limb(P, p0 + V(((f - 1.5) * .022, .02, .03)), p0 + V(((f - 1.5) * .03, .035, .11)), [(0, .012, .012), (1, .007, .007)], bulge, None, segs=4)
        if k in (1, 3):   # 터진 곳의 즙
            sx = 1 if k == 1 else -1
            blob(P, c + V((rx * .9 * sx, 0, rz * .2)), (.04, .04, .045), ooze, None, segs=8, rings=5)
            limb(P, c + V((rx * .93 * sx, 0, rz * .1)), c + V((rx * 1.02 * sx, 0, -rz * .9)), [(0, .018, .018), (1, .006, .006)], ooze, None, segs=4)
        if k < 4:   # 등줄기의 검은 갈고리 혹
            limb(P, c + V((0, 0, rz * .85)), c + V((0, .06, rz * 1.5)), [(0, .034, .034), (.6, .018, .018), (1, .002, .002)], dark, None, segs=6)
    # 곧추선 상반신 (머리 뼈에 묶여 함께 흔들린다)
    sb = V((0, yf * .42, .2)); sh = V((0, yf * .62, .62)); hc = V((0, yf * .66, .84))
    limb(P, sb, sh, [(0, .15, .12), (.5, .11, .09), (1, .13, .085)], face, None, segs=14)   # 마른 몸통
    for k in range(5):   # 드러난 갈빗대
        t = .3 + k * .13; c = sb + (sh - sb) * t
        for sx in (1, -1): limb(P, c + V((0, -.1, 0)), c + V((sx * .12, -.03, -.02)), [(0, .012, .012), (1, .008, .008)], bone, None, segs=4)
    for sx in (1, -1):   # 땅에 닿을 듯 긴 팔 · 검은 갈고리 손톱
        s0 = sh + V((sx * .12, 0, -.02)); e0 = s0 + V((sx * .12, -.12, -.2)); h0 = e0 + V((sx * .02, -.16, -.22))
        blob(P, s0, (.05, .05, .045), face, None, segs=8, rings=5)
        limb(P, s0, e0, [(0, .042, .042), (1, .03, .03)], face, None, segs=8)
        blob(P, e0, (.032, .032, .032), face, None, segs=6, rings=4)
        limb(P, e0, h0, [(0, .03, .03), (1, .024, .024)], face, None, segs=8)
        for f in range(3):
            q0 = h0 + V((sx * (f - 1) * .02, -.02, 0)); q1 = q0 + V((sx * (f - 1) * .02, -.08, -.03)); q2 = q1 + V((0, .02, -.05))
            limb(P, q0, q1, [(0, .012, .012), (1, .009, .009)], dark, None, segs=4)
            limb(P, q1, q2, [(0, .009, .009), (1, .001, .001)], dark, None, segs=4)
    blob(P, hc, (.13, .12, .14), face, None, segs=20, rings=14)   # 팽팽하게 늘어난 사람 얼굴
    blob(P, hc + V((0, -.105, .0)), (.03, .03, .04), face, None, segs=8, rings=5)   # 코
    for sx in (1, -1):
        blob(P, hc + V((sx * .05, -.1, .035)), (.032, .02, .02), dark, None, segs=8, rings=5)   # 움푹 꺼진 눈두덩
        limb(P, hc + V((sx * .075, -.115, .035)), hc + V((sx * .028, -.12, .035)), [(0, .005, .005), (1, .005, .005)], bone, None, segs=3)   # 꿰맨 실
        for q in range(3): limb(P, hc + V((sx * (.036 + q * .015), -.12, .05)), hc + V((sx * (.036 + q * .015), -.12, .02)), [(0, .003, .003), (1, .003, .003)], bone, None, segs=3)
        for (dx, dz) in ((.1, .085), (.11, -.02), (.045, .12)):   # 작은 눈 여섯
            blob(P, hc + V((sx * dx, -.085 + abs(dx) * .25, dz)), (.016, .01, .016), eye, None, segs=6, rings=4)
        f0 = hc + V((sx * .05, -.1, -.07)); f1 = f0 + V((sx * .05, -.09, -.12)); f2 = f1 + V((-sx * .06, -.03, .05))   # 갈고리 엄니
        limb(P, f0, f1, [(0, .026, .026), (1, .018, .018)], dark, None, segs=6)
        limb(P, f1, f2, [(0, .018, .018), (1, .002, .002)], dark, None, segs=6)
    limb(P, hc + V((-.045, -.115, -.04)), hc + V((.045, -.115, -.04)), [(0, .01, .006), (1, .01, .006)], dark, None, segs=6)   # 꿰맨 입
    for q in range(5): limb(P, hc + V(((q - 2) * .018, -.117, -.025)), hc + V(((q - 2) * .018, -.117, -.055)), [(0, .003, .003), (1, .003, .003)], bone, None, segs=3)
    for k in range(6):   # 머리 둘레의 구더기 관 (작은 흰 구더기들이 고개를 든다)
        a = k / 6 * math.pi + math.pi * .0
        r0 = hc + V((math.cos(a) * .11, .02, .1 + math.sin(a) * .03)); r1 = r0 + V((math.cos(a) * .03, .01, .07))
        limb(P, r0, r1, [(0, .02, .02), (1, .012, .012)], bulge, None, segs=5)
    ob = finish(P)
    hb = bv('head', 0)
    bind(ob, arm, lambda co: {'head': 1.0} if co.z > .34 or co.y < hb.y - .04 else body_w(co), subsurf=0)
    P = Part('rm.legs')   # 배 밑의 짧고 굵은 손가락 다리 — 마디마다 옹이 · 끝에 누런 손톱
    for s_ in 'LR':
        for i in range(4):
            a0, a1 = bv(f'l{i}a.{s_}', 0), bv(f'l{i}a.{s_}', 1)
            b1 = bv(f'l{i}b.{s_}', 1)
            limb(P, a0, a1, [(0, .04, .04), (1, .032, .032)], legm, None, segs=8)
            blob(P, a1, (.036, .036, .036), legm, None, segs=8, rings=5)
            limb(P, a1, b1, [(0, .03, .03), (.85, .024, .024), (1, .012, .012)], legm, None, segs=8)
            blob(P, b1 + V((0, -.01, .01)), (.022, .024, .012), bone, None, segs=6, rings=4)   # 손톱
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)

def build_gator():
    """187차 뉴욕 필드 보스 — 하수구의 흰 악어 (뉴욕 도시 전설: 변기로 버려진 새끼 악어가 하수도에서 햇빛 없이 자라 하얗게 바랬다).
    상아빛 비늘 등 · 등줄기 따라 솟은 비늘판 세 줄 · 하수 이끼 얼룩 · 밝은 배 · 붉은 눈(색소 없는 눈) · 긴 주둥이와 삐져나온 이빨 · 굵은 꼬리 위 톱니 비늘.
    구역: 등 3 · 배 9 · 비늘판 12 · 이빨·발톱 10 · 눈 6 · 입속 1 · 콧구멍·틈 15 · 이끼 얼룩 7"""
    back, belly, scute, tooth, eye, mouth, dark, moss = rm('top', .7, .2), rm('gown', .75, .15), rm('crest', .6, .25), rm('bandage', .4, .5), rm('eye', .1, .9), rm('skin', .5, .3), rm('dark', .6, .2), rm('apron', .8, .1)
    H, BL, TL = K['H'], K['BL'], K['TL']
    yb, yf = BL * .5, -BL * .5
    rnd = random.Random(187)
    P = Part('ag.body')
    # 몸통: 납작하고 넓은 몸 (위 비늘 · 아래 밝은 배)
    a0, a1 = V((0, yf * 1.0, H * 1.0)), V((0, yb * .98, H * .98))
    limb(P, a0, a1, [(0, .1, .07), (.2, .15, .085), (.55, .17, .09), (.85, .14, .085), (1, .1, .075)], back, None, segs=16)
    limb(P, a0 + V((0, 0, -.035)), a1 + V((0, 0, -.035)), [(0, .09, .05), (.5, .155, .06), (1, .09, .05)], belly, None, segs=14)
    # 꼬리: 엉덩이에서 땅 가까이 가늘어지며 · 위로 톱니 비늘 두 줄이 하나로
    tp = [V((0, yb * .9, H * .98)), V((0, yb * .9 + TL * .34, H * .8)), V((0, yb * .9 + TL * .68, H * .6)), V((0, yb * .9 + TL, H * .4))]
    rads = [.1, .075, .05, .012]
    for k in range(3):
        limb(P, tp[k], tp[k + 1], [(0, rads[k], rads[k] * .9), (1, rads[k + 1], rads[k + 1] * .9)], back, None, segs=12)
        n = 5
        for q in range(n):
            c = tp[k] + (tp[k + 1] - tp[k]) * ((q + .5) / n); r = rads[k] + (rads[k + 1] - rads[k]) * ((q + .5) / n)
            for sx in ((1, -1) if k == 0 else (0,)):
                limb(P, c + V((sx * r * .45, 0, r * .7)), c + V((sx * r * .5, .01, r * .7 + .035 + r * .2)), [(0, .018, .03), (1, .003, .004)], scute, None, segs=4)
    # 등줄기 비늘판 세 줄 (몸통)
    for q in range(11):
        t = q / 10; y = yf * .9 + (yb * .95 - yf * .9) * t
        w = .17 * (1 - abs(t - .55) * .9)
        for sx in (-1, 0, 1):
            c = V((sx * w * .45, y, H * 1.0 + .07 + (0 if sx else .008)))
            blob(P, c, (.022, .03, .016), scute, None, segs=8, rings=4)
    # 하수 이끼 얼룩 (등 · 꼬리 위 군데군데)
    for q in range(14):   # 몸통 위
        t = rnd.uniform(0, 1); y = yf * .7 + (yb * .9 - yf * .7) * t
        blob(P, V((rnd.uniform(-.1, .1), y, H + .082)), (rnd.uniform(.03, .05), rnd.uniform(.035, .065), .014), moss, None, segs=8, rings=3)
    for q in range(6):   # 꼬리 위 (첫 마디 · 둘째 마디)
        t = rnd.uniform(0, .62); c = tp[0] + (tp[2] - tp[0]) * t; r = .1 - .05 * (t / .62)
        blob(P, c + V((rnd.uniform(-.3, .3) * r, 0, r * .86)), (r * .45, r * .8, .012), moss, None, segs=8, rings=3)
    ob = finish(P); bind(ob, arm, autow({n: (bv(n, 0), bv(n, 1)) for n in ('hips', 'chest', 't1', 't2', 't3')}, ['hips', 'chest', 't1', 't2', 't3'], power=6), subsurf=0)
    # 머리 (위턱): 납작하고 긴 주둥이 · 볼록한 눈두덩 · 콧구멍 혹 · 위 이빨
    P = Part('ag.head')
    h0, h1 = bv('head', 0), bv('head', 1)
    limb(P, h0 + V((0, .04, .0)), h1, [(0, .1, .06), (.3, .085, .045), (.75, .055, .03), (1, .045, .025)], back, None, segs=14)
    for sx in (1, -1):
        e = h0 + V((sx * .055, -.07, .055))
        blob(P, e, (.032, .036, .03), scute, None, segs=10, rings=6)
        blob(P, e + V((sx * .012, -.012, .014)), (.016, .018, .014), eye, None, segs=8, rings=5)
        blob(P, h1 + V((sx * .016, .02, .022)), (.012, .012, .01), dark, None, segs=6, rings=4)
        for q in range(6):   # 위 이빨 (주둥이 옆으로 삐져나온다)
            t = .25 + q * .12; c = h0 + (h1 - h0) * t
            r = .085 - .04 * t
            limb(P, c + V((sx * r * .92, 0, -.02)), c + V((sx * r * .98, 0, -.05)), [(0, .006, .006), (1, .001, .001)], tooth, None, segs=4)
    blob(P, h1 + V((0, .015, .018)), (.035, .03, .022), back, None, segs=10, rings=6)
    ob = finish(P); bind(ob, arm, rigid('head'), subsurf=0)
    # 아래턱 · 입속 · 아래 이빨
    P = Part('ag.jaw')
    j0, j1 = bv('jaw', 0), bv('jaw', 1)
    limb(P, j0, j1, [(0, .085, .035), (.5, .065, .028), (1, .04, .02)], belly, None, segs=12)
    limb(P, j0 + V((0, -.02, .018)), j1 + V((0, .02, .012)), [(0, .06, .01), (1, .03, .008)], mouth, None, segs=10)
    for sx in (1, -1):
        for q in range(6):
            t = .2 + q * .13; c = j0 + (j1 - j0) * t; r = .075 - .035 * t
            limb(P, c + V((sx * r * .85, 0, .015)), c + V((sx * r * .9, 0, .045)), [(0, .006, .006), (1, .001, .001)], tooth, None, segs=4)
    ob = finish(P); bind(ob, arm, rigid('jaw'), subsurf=0)
    # 다리 넷: 짧고 굵게 옆으로 벌린 팔꿈치 · 넓은 발 · 발톱
    P = Part('ag.legs')
    for s_ in 'LR':
        for i in range(2):
            a0, a1 = bv(f'l{i}a.{s_}', 0), bv(f'l{i}a.{s_}', 1)
            b1 = bv(f'l{i}b.{s_}', 1)
            th = .045 if i == 0 else .055
            limb(P, a0, a1, [(0, th * 1.1, th * 1.1), (1, th * .85, th * .85)], back, None, segs=10)
            blob(P, a1, (th * .9, th * .9, th * .9), back, None, segs=8, rings=6)
            limb(P, a1, b1, [(0, th * .8, th * .8), (1, th * .55, th * .5)], back, None, segs=10)
            sd = 1 if s_ == 'L' else -1
            blob(P, b1 + V((sd * .01, -.02, .006)), (.04, .05, .012), belly, None, segs=8, rings=4)
            for q in range(4):
                ang = math.radians(-60 + q * 35)
                d = V((math.sin(ang) * sd, -math.cos(ang), 0))
                limb(P, b1 + d * .03 + V((0, 0, .008)), b1 + d * .07 + V((0, 0, .004)), [(0, .007, .006), (1, .001, .001)], tooth, None, segs=4)
    ob = finish(P); bind(ob, arm, leg_w(), subsurf=0)

{'spider': build_spider, 'crab': build_crab, 'tick': build_tick, 'bell': build_bell, 'rot': build_rot, 'locust': build_locust, 'ashmaw': build_ashmaw, 'pactmaw': build_pactmaw, 'rotmaw': build_rotmaw, 'gator': build_gator}[ANIMAL]()

# ───────── 자세 ─────────
REST = {n: arm.data.bones[n].matrix_local.to_3x3().inverted() for n in BONES}
AX = {'X': V((1, 0, 0)), 'Y': V((0, 1, 0)), 'Z': V((0, 0, 1))}
CONTACT = [(f'l{i}b.{s}', 'tail', .006) for i in range(NL) for s in 'LR' if not (ANIMAL == 'tick' and i == 0)] + [('hips', 'head', .05), ('chest', 'tail', .05)]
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

if ANIMAL == 'gator':   # 187차 악어: 다리는 대각선끼리 (팔꿈치를 옆으로 벌린 채) · 꼬리가 S자로 흔들린다 · 물기는 주둥이를 들어 아가리를 벌렸다가 덮친다
    def tail(ph, amp=1.0):
        a = 2 * math.pi * ph
        return {'t1': [('Z', 8 * amp * math.sin(a))], 't2': [('Z', 13 * amp * math.sin(a - .8))], 't3': [('Z', 19 * amp * math.sin(a - 1.6))]}
    def jaw(open_):
        return {'jaw': [('X', open_)]}
    ANIMS = {
        'idle': [merge(gait(0, 0), tail(.1, .25), jaw(5), {'head': [('X', -3)]})],
        'walk': [merge(gait(k / 8, 1.3), tail(k / 8), jaw(3), {'hips': [('Z', 4 * math.sin(k / 8 * 2 * math.pi))], 'chest': [('Z', -5 * math.sin(k / 8 * 2 * math.pi))]}) for k in range(8)],
        'punch': [
            merge(gait(.2, .25), tail(.3, .6), jaw(38), {'head': [('X', -18)], 'pitch': -5}),
            merge(gait(.7, .35), tail(.6, .8), jaw(2), {'head': [('X', 8)], 'pitch': 6}),
            merge(gait(.5, .2), tail(.8, .4), jaw(10), {'head': [('X', -2)]}),
        ],
        'hit': [merge(gait(.1, .3), tail(.25, 1.2), jaw(22), {'head': [('X', -14)], 'pitch': -4})],
        'fall': [
            merge({f'l{i}a.{s}': [('Y', (20 if s == 'L' else -20))] for i in range(2) for s in 'LR'}, tail(.2, 1.3), jaw(20), {'roll': 25}),
            merge({f'l{i}a.{s}': [('Y', (45 if s == 'L' else -45))] for i in range(2) for s in 'LR'}, tail(.4, .8), jaw(30), {'roll': 85}),
            merge({f'l{i}a.{s}': [('Y', (65 if s == 'L' else -65))] for i in range(2) for s in 'LR'}, {f'l{i}b.{s}': [('Y', (35 if s == 'L' else -35))] for i in range(2) for s in 'LR'}, tail(.5, .3), jaw(26), {'roll': 172}),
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

key = {'gator': 'b-ag-gator-u', 'spider': 'b-sp-glassspider-u', 'crab': 'b-vg-varg-u', 'tick': 'b-tk-tickbug-u', 'bell': 'b-tb-temrok-u', 'rot': 'b-rw-rotworm-u', 'locust': 'b-lc-locust-u', 'ashmaw': 'b-am-ashmaw-u', 'pactmaw': 'b-pm-pactmaw-u', 'rotmaw': 'b-rw-rotworm-u'}[ANIMAL]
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
