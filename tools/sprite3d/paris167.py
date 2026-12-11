"""167차 파리 폭력 시위 구역 — 전쟁터 소품을 굽는다 (frprops와 같은 빛 · 같은 축척 · 색 그대로) → frwar 그림 묶음
  vauban-0/1   : 경찰 쇠 울타리 한 칸 (0 = 타일 i 방향으로 늘어선 줄 · 1 = j 방향)
  policevan-0/1: 진압 경찰 승합차 (짙은 남색 · 창에 쇠 그물 · 지붕 파란 경광등 · 옆구리 삼색 띠, 글자 없음) (0 = i 방향 · 1 = j 방향)
  carflip-0    : 뒤집혀 불탄 차
  dumpfire-0   : 불탄 쓰레기 컨테이너 (뚜껑이 녹아 열린)
  rubble-0/1   : 깨진 보도블록 · 벽돌 · 유리 조각 · 넘어진 고깔 (밟고 지나가는 바닥 잔해)
  sandbag-0    : 모래주머니 · 판자 · 철조망 바리케이드 (골목 막기)
축: 세계 +X = 타일 +i (화면 오른쪽 아래), 세계 -Y = 타일 +j (화면 왼쪽 아래). 한 칸 ≈ 1.54 m
사용법: python3 paris167.py <출력폴더>"""
import sys, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
OUT0 = sys.argv[1]
sys.argv = [sys.argv[0], OUT0, 'none']
from street import *  # noqa: F401,F403
import street as S
import bpy
from mathutils import Vector, Matrix
import paris as PR  # car_shell · render_item

render_item = PR.render_item
TL = S.T  # 한 칸 (m)

def rot_all(yaw):
    bpy.context.view_layer.update()
    for o in S.col.objects:
        if o.type == 'MESH': o.matrix_world = Matrix.Rotation(yaw, 4, 'Z') @ o.matrix_world

def vauban(galv, foot, refl):
    """쇠 울타리 한 칸: 길이 = 한 칸 (이웃 칸과 이어진다) · 높이 1.1 m · 위아래 관 · 세로 살 · 평발 둘 · 반사띠"""
    L = TL * .98; h0, h1 = .16, 1.1
    cyl(Vector((0, 0, h1)), 'X', L, .045, galv, 10)   # 게임에서 잘 보이게 실제보다 굵게
    cyl(Vector((0, 0, h0)), 'X', L, .04, galv, 10)
    for x in (-L / 2 + .03, L / 2 - .03): cyl(Vector((x, 0, (h0 + h1) / 2)), 'Z', h1 - h0 + .08, .042, galv, 10)
    n = 11
    for k in range(1, n):
        x = -L / 2 + k * L / n
        cyl(Vector((x, 0, (h0 + h1) / 2)), 'Z', h1 - h0, .018, galv, 6)
    for x in (-L / 2 + .18, L / 2 - .18):
        box(x - .025, -.32, 0, x + .025, .32, .03, foot, bevel=0)
        box(x - .012, -.012, .03, x + .012, .012, h0, galv, bevel=0)
    box(-.32, -.004, .55, .32, .004, .72, refl, bevel=0)  # 흰 판 (글자 없는 경찰 표지판 자리)
    box(-.32, -.006, .6, .32, .006, .66, paint('vbl', '#22357a', .5, 0), bevel=0)

def van(navy, white):
    """진압 경찰 승합차: 길이 = +X · 바닥 가운데 = 원점"""
    Lc, Wc = 5.4, 2.05
    tire, rim, dark, glass = paint('vt', '#141414', .9, 0), paint('vr', '#6a6e74', .4, .6), paint('vdk', '#121418', .7, 0), paint('vgl', '#1a2430', .08, .2)
    grill = paint('vgr', '#2a2c30', .5, .7)
    x0, x1 = Lc / 2 - .55, Lc / 2 - 1.3
    box(-Lc / 2, -Wc / 2, .38, x1, Wc / 2, 2.55, navy, bevel=.08)                      # 짐칸
    box(x1 - .05, -Wc / 2, .38, Lc / 2, Wc / 2, 1.35, navy, bevel=.1)                  # 보닛 · 운전석 아래
    hw = Wc / 2                                                                           # 운전석: 비스듬한 앞유리 쐐기
    me = bpy.data.meshes.new('cab')
    me.from_pydata([Vector((x1, -hw, 1.35)), Vector((x0, -hw, 1.35)), Vector((x1, -hw, 2.5)), Vector((x1, hw, 1.35)), Vector((x0, hw, 1.35)), Vector((x1, hw, 2.5))], [], [[0, 1, 2], [3, 5, 4], [1, 4, 5, 2], [0, 2, 5, 3]]); me.materials.append(navy)
    o = bpy.data.objects.new('cab', me); S.col.objects.link(o)
    me = bpy.data.meshes.new('ws')
    me.from_pydata([Vector((x0 + .01, -hw + .1, 1.42)), Vector((x0 + .01, hw - .1, 1.42)), Vector((x1 + .08, hw - .1, 2.4)), Vector((x1 + .08, -hw + .1, 2.4))], [], [[0, 1, 2, 3]]); me.materials.append(glass)
    o = bpy.data.objects.new('ws', me); S.col.objects.link(o)
    for y in (-hw - .005, hw + .005):                                                     # 옆 유리 (세모)
        me = bpy.data.meshes.new('sw'); me.from_pydata([Vector((x1 + .08, y, 1.45)), Vector((x0 - .12, y, 1.45)), Vector((x1 + .08, y, 2.32))], [], [[0, 1, 2]]); me.materials.append(glass)
        o = bpy.data.objects.new('sw', me); S.col.objects.link(o)
    box(-Lc / 2 + .02, -Wc / 2 - .02, .22, Lc / 2 - .02, Wc / 2 + .02, .48, dark, bevel=.04)  # 범퍼 · 아래
    for y in (-1, 1):                                                                    # 옆 창 · 쇠 그물
        for k in range(3):
            xa = -Lc / 2 + .5 + k * 1.15
            box(xa, y * (Wc / 2 + .005) - .003, 1.55, xa + .9, y * (Wc / 2 + .005) + .003, 2.2, glass, bevel=0)
            for q in range(7): box(xa + q * .14, y * (Wc / 2 + .02) - .004, 1.55, xa + q * .14 + .02, y * (Wc / 2 + .02) + .004, 2.2, grill, bevel=0)
            for q in range(4): box(xa, y * (Wc / 2 + .02) - .004, 1.58 + q * .18, xa + .9, y * (Wc / 2 + .02) + .004, 1.6 + q * .18, grill, bevel=0)
        for k, colr in enumerate(('#24418f', '#f2f0ea', '#c8252e')):                      # 삼색 띠
            box(-Lc / 2 + .1, y * (Wc / 2 + .01) - .004, 1.0 + k * .09, Lc / 2 - .1, y * (Wc / 2 + .01) + .004, 1.08 + k * .09, paint(f'vs{k}', colr, .6, 0), bevel=0)
        box(-Lc / 2 + .1, y * (Wc / 2 + .01) - .004, .62, Lc / 2 - .1, y * (Wc / 2 + .01) + .004, .9, white, bevel=0)
    box(Lc / 2 - .02, -.7, .6, Lc / 2 + .04, .7, 1.1, grill, bevel=0)                    # 앞 방호망
    for k in range(6): box(Lc / 2 + .04, -.7 + k * .28, .6, Lc / 2 + .07, -.66 + k * .28, 1.1, grill, bevel=0)
    for x in (-Lc / 2 + .9, Lc / 2 - 1.0):                                               # 바퀴
        for y in (-Wc / 2 + .12, Wc / 2 - .12):
            cyl(Vector((x, y, .38)), 'Y', .3, .38, tire, 18); cyl(Vector((x, y + (.16 if y > 0 else -.16), .38)), 'Y', .02, .2, rim, 12)
    box(-.7, -.42, 2.55, .7, .42, 2.62, dark, bevel=.02)                                 # 지붕 경광등
    for k, x in enumerate((-.55, -.18, .18, .55)):
        box(x - .15, -.38, 2.62, x + .15, .38, 2.8, paint(f'vb{k}', '#3a7aff' if k % 2 == 0 else '#9ac0ff', .1, 0, 6 if k % 2 == 0 else 3), bevel=.02)
    box(Lc / 2 - .1, -Wc / 2 + .2, .95, Lc / 2 + .01, -Wc / 2 + .45, 1.1, paint('vhl', '#fff6dc', .15, 0, 2.5), bevel=0)
    box(Lc / 2 - .1, Wc / 2 - .45, .95, Lc / 2 + .01, Wc / 2 - .2, 1.1, paint('vhl2', '#fff6dc', .15, 0, 2.5), bevel=0)

def rubble(seed):
    random.seed(seed)
    stone, stone2, brick, glassm, ash = paint('rs', '#8a8478', .95, 0), paint('rs2', '#6e6a62', .95, 0), paint('rb', '#9a4a32', .9, 0), paint('rg', '#bcd4dc', .05, .1), paint('ra', '#3a3632', .95, 0)
    for k in range(16):
        x, y = (random.random() - .5) * 1.3, (random.random() - .5) * 1.3
        s = .08 + random.random() * .06
        o = box(x - s, y - s, 0, x + s, y + s, s * 1.4, stone if k % 3 else stone2, bevel=.01)
        o.rotation_euler = (random.random() * .5, random.random() * .5, random.random() * 3)
    for k in range(4):
        x, y = (random.random() - .5) * 1.1, (random.random() - .5) * 1.1
        o = box(x - .11, y - .055, 0, x + .11, y + .055, .07, brick, bevel=.005); o.rotation_euler = (0, random.random() * .4, random.random() * 3)
    for k in range(10):
        x, y = (random.random() - .5) * 1.3, (random.random() - .5) * 1.3
        box(x, y, 0, x + .05 + random.random() * .08, y + .03, .005, glassm, bevel=0)
    for k in range(6):
        x, y = (random.random() - .5) * 1.3, (random.random() - .5) * 1.3
        box(x, y, 0, x + .2 + random.random() * .2, y + .12, .01, ash, bevel=0)
    if seed % 2:  # 넘어진 공사 고깔
        cone_o = paint('cone', '#e8641e', .6, 0); wh = paint('cw', '#f2f0ea', .5, 0)
        o = cyl(Vector((.25, -.15, .14)), 'X', .55, .12, cone_o, 12); o.rotation_euler = (0, math.pi / 2, .7)
        o2 = cyl(Vector((.25, -.15, .14)), 'X', .1, .125, wh, 12); o2.rotation_euler = (0, math.pi / 2, .7)

def dumpster():
    blk, rust, ash, grn = paint('db', '#1e1c1a', .85, .3), paint('dr', '#6e3b22', .95, .05), paint('da', '#4a4640', .95, 0), paint('dg', '#24402c', .7, .2)
    box(-.85, -.55, .15, .85, .55, 1.2, blk, bevel=.04)
    box(-.86, -.56, .7, -.3, .56, 1.0, grn, bevel=0)      # 타다 남은 초록 칠
    for k in range(6): box(-.8 + k * .3, -.565, .3, -.7 + k * .3, -.555, 1.1, rust, bevel=0)
    o = box(-.85, -.55, 1.2, .85, .55, 1.26, blk, bevel=.02); o.matrix_world = Matrix.Translation((0, .55, 1.2)) @ Matrix.Rotation(-1.9, 4, 'X') @ Matrix.Translation((0, -.55, -1.2)) @ o.matrix_world
    for x in (-.65, .65):
        for y in (-.42, .42): cyl(Vector((x, y, .09)), 'Y', .06, .09, paint('dw', '#111111', .9, 0), 8)
    for k in range(8):
        x, y = (random.random() - .5) * 2.4, (random.random() - .5) * 1.8
        box(x, y, 0, x + .15 + random.random() * .3, y + .12, .03, ash, bevel=0)

def sandbags():
    random.seed(31)
    bag, bag2, plank, wire = paint('sb1', '#b8a47a', .95, 0), paint('sb2', '#a08c62', .95, 0), paint('sp', '#8a6a46', .9, 0), paint('sw', '#5a5a58', .5, .7)
    L = TL * .98
    for row in range(3):
        n = 4 - (row % 2)
        for k in range(n):
            x = -L / 2 + (k + .5 + (row % 2) * .5) * L / 4
            o = sphere(Vector((x, (random.random() - .5) * .05, .14 + row * .22)), .2, bag if (k + row) % 2 else bag2, .55); o.scale = (1.0, .65, .55)
    box(-L / 2, .25, 0, L / 2, .3, .9, plank, bevel=0)  # 뒤에 세운 판자
    for k in range(3):
        o = box(-L / 2 + .1 + k * .5, .22, .7, -L / 2 + .45 + k * .5, .3, .8, plank, bevel=0); o.rotation_euler = (0, .3 - k * .25, 0)
    for k in range(10):  # 철조망 고리
        a = k / 10 * L - L / 2
        cyl(Vector((a, -.05, .78)), 'Y', .02, .13, wire, 8)

def bake():
    items = []
    galv, foot, refl = paint('galv', '#8e9296', .5, .7), paint('vft', '#5a5e62', .6, .6), paint('vrf', '#eef0f2', .4, 0)
    for v, yaw in ((0, 0), (1, math.pi / 2)):
        clear(); vauban(galv, foot, refl); rot_all(yaw); render_item(items, f'vauban-{v}', 72, 72, 36, 50)
    navy, white = paint('vnv', '#1b2540', .35, .4), paint('vwh', '#e9ebef', .4, .2)
    for v, yaw in ((0, 0), (1, math.pi / 2)):
        clear(); van(navy, white); rot_all(yaw); render_item(items, f'policevan-{v}', 232, 176, 116, 120)
    clear(); PR.car_shell(seed=7, yaw=.25)
    bpy.context.view_layer.update()
    for o in S.col.objects:
        if o.type == 'MESH': o.matrix_world = Matrix.Translation((0, 0, 1.45)) @ Matrix.Rotation(math.pi, 4, 'X') @ o.matrix_world
    render_item(items, 'carflip-0', 176, 112, 88, 72)
    clear(); random.seed(5); dumpster(); rot_all(.4); render_item(items, 'dumpfire-0', 112, 96, 56, 64)
    for v in range(2):
        clear(); rubble(11 + v); render_item(items, f'rubble-{v}', 72, 56, 36, 32)
    for v, yaw in ((0, 0), (1, math.pi / 2)):
        clear(); sandbags(); rot_all(yaw); render_item(items, f'sandbag-{v}', 88, 72, 44, 50)
    S.OUT = OUT0
    pack('frwar', items, 'RGBA')

bake()
