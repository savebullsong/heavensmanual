"""160차 파리: 그랑 팔레 — 색 그대로 구운 큰 그림 (낮 · 밤).
축척은 압축(실제 240 m 정면 → 게임 40칸). 놓는 자리: 블렌더 원점 = 게임 칸 (i0, j0) 바닥, +X = +i(동쪽 · 윈스턴 처칠 길 쪽 정면), -Y = +j(남쪽 · 센 강 쪽).
  보이는 두 면: +X 정면(쌍기둥 열주 · 가운데 큰 문 · 양 끝 모서리 위 청동 사두마차) · -Y 남쪽 끝(유리 신랑 끝 반달 유리벽).
  지붕: 유리 원통 천장(녹회색 쇠뼈대) · 가운데 유리 돔 + 깃대(삼색기).
사용법: python3 gp.py <출력폴더> [day] [night]"""
import sys, os, math, random, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
OUT0 = sys.argv[1]; WHAT0 = sys.argv[2:] or ['day', 'night']
sys.argv = [sys.argv[0], OUT0, 'none']
from street import *  # noqa
import street as S
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image

TILE = S.T
NI, NJ = 26, 40
D, L = NI * TILE, NJ * TILE                 # X 깊이 40 m · Y 길이 61.6 m (캐릭터 m)
CY = -L / 2
NIGHT = False

def smat(name, base, scale=3.0, contrast=.1): return color_mat(name, base, 'noise', scale, contrast, .9)

def limb(p0, p1, r0, r1, m, seg=8):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; ln = d.length
    if ln < 1e-4: return None
    me = bpy.data.meshes.new('lb'); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=ln)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('lb', me); S.col.objects.link(o)
    o.location = (p0 + p1) / 2; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for pg in me.polygons: pg.use_smooth = True
    return o

def vault_mesh(x0, x1, y0, y1, zs, m, seg=28, axis='Y'):
    """반원 원통 천장 (axis 방향으로 뻗는다): x0..x1 폭 (axis='Y') 또는 y0..y1 폭 (axis='X')"""
    me = bpy.data.meshes.new('vt'); bm = bmesh.new()
    if axis == 'Y':
        c, r = (x0 + x1) / 2, (x1 - x0) / 2
        A = [bm.verts.new((c + r * math.cos(math.pi * k / seg), y0, zs + r * math.sin(math.pi * k / seg))) for k in range(seg + 1)]
        B = [bm.verts.new((c + r * math.cos(math.pi * k / seg), y1, zs + r * math.sin(math.pi * k / seg))) for k in range(seg + 1)]
    else:
        c, r = (y0 + y1) / 2, (y1 - y0) / 2
        A = [bm.verts.new((x0, c + r * math.cos(math.pi * k / seg), zs + r * math.sin(math.pi * k / seg))) for k in range(seg + 1)]
        B = [bm.verts.new((x1, c + r * math.cos(math.pi * k / seg), zs + r * math.sin(math.pi * k / seg))) for k in range(seg + 1)]
    for k in range(seg): bm.faces.new([A[k], A[k + 1], B[k + 1], B[k]])
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('vt', me); S.col.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    return o

def half_disc(cx, y, zs, r, m, seg=28, thick=.15, axis='Y'):
    """원통 천장 끝의 반달 판 (유리벽)"""
    me = bpy.data.meshes.new('hd'); bm = bmesh.new()
    pts = [(cx + r * math.cos(math.pi * k / seg), zs + r * math.sin(math.pi * k / seg)) for k in range(seg + 1)]
    if axis == 'Y':
        F = [bm.verts.new((u, y, z)) for u, z in pts]; Bk = [bm.verts.new((u, y + thick, z)) for u, z in pts]
    else:
        F = [bm.verts.new((y, u, z)) for u, z in pts]; Bk = [bm.verts.new((y - thick, u, z)) for u, z in pts]
    bm.faces.new(F); bm.faces.new(Bk[::-1])
    for k in range(seg): bm.faces.new([F[k], F[k + 1], Bk[k + 1], Bk[k]])
    bm.faces.new([F[-1], F[0], Bk[0], Bk[-1]])
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('hd', me); S.col.objects.link(o)
    return o

def column(x, y, z0, h, r, m, cap):
    cyl(Vector((x, y, z0 + .25)), 'Z', .5, r * 1.35, cap, 12)                       # 받침
    cyl(Vector((x, y, z0 + .5 + (h - 1.2) / 2)), 'Z', h - 1.2, r, m, 14)             # 몸
    box(x - r * 1.5, y - r * 1.5, z0 + h - .7, x + r * 1.5, y + r * 1.5, z0 + h - .35, cap, bevel=.03)  # 이오니아 머리 (소용돌이 판)
    for s in (-1, 1): cyl(Vector((x + s * r * 1.35, y, z0 + h - .55)), 'Y', r * 2.6, .17, cap, 10)
    box(x - r * 1.6, y - r * 1.6, z0 + h - .35, x + r * 1.6, y + r * 1.6, z0 + h, cap, bevel=.02)

def horse(base, yaw, m, rear=0.0, s=1.0):
    """말 한 마리 (몸통 · 목 · 머리 · 다리 넷 · 꼬리) — rear > 0 이면 앞발을 든다"""
    R = Matrix.Rotation(yaw, 3, 'Z')
    def P(x, y, z): v = R @ Vector((x * s, y * s, z * s)); return Vector(base) + v
    body0, body1 = P(-.75, 0, 1.25 + rear * .15), P(.75, 0, 1.25 + rear * .55)
    limb(body0, body1, .42 * s, .38 * s, m, 10)
    sphere(body0, .43 * s, m); sphere(body1, .4 * s, m)
    neck = P(1.2, 0, 2.05 + rear * .6); limb(body1, neck, .3 * s, .2 * s, m)
    head = P(1.55, 0, 2.0 + rear * .5); limb(neck, head, .2 * s, .13 * s, m)
    for side in (-.22, .22):
        limb(P(-.65, side, 1.1), P(-.75, side, 0), .13 * s, .08 * s, m)
        if rear > 0: limb(P(.65, side, 1.2 + rear * .5), P(1.05, side, 1.3 + rear * .7), .12 * s, .08 * s, m)
        else: limb(P(.65, side, 1.1), P(.75, side, 0), .13 * s, .08 * s, m)
    limb(P(-1.0, 0, 1.4), P(-1.35, 0, .7), .12 * s, .06 * s, m)

def quadriga(base, yaw, m, s=1.0):
    """청동 사두마차: 말 넷이 앞발을 들고 · 뒤에 전차 · 위에 팔을 든 사람"""
    R = Matrix.Rotation(yaw, 3, 'Z')
    for k, dy in enumerate((-1.05, -.35, .35, 1.05)):
        horse(Vector(base) + R @ Vector((.6 * s, dy * s, 0)), yaw + (dy * .12), m, rear=.6 + .25 * (k % 2), s=s * .95)
    c = Vector(base) + R @ Vector((-1.4 * s, 0, 0))
    box(c.x - .6 * s, c.y - .7 * s, c.z + .3 * s, c.x + .6 * s, c.y + .7 * s, c.z + 1.4 * s, m, bevel=.08)
    for dy in (-.75, .75): cyl(c + R @ Vector((0, dy * s, .55 * s)), 'Y', .1 * s, .55 * s, m, 14)
    fig = c + Vector((0, 0, 1.4 * s))
    limb(fig, fig + Vector((0, 0, 1.5 * s)), .28 * s, .22 * s, m)
    sphere(fig + Vector((0, 0, 1.75 * s)), .2 * s, m)
    limb(fig + Vector((0, 0, 1.35 * s)), fig + R @ Vector((.6 * s, .3 * s, 2.5 * s)), .09 * s, .06 * s, m)
    limb(fig + Vector((0, 0, 1.35 * s)), fig + R @ Vector((.3 * s, -.6 * s, 2.3 * s)), .09 * s, .06 * s, m)

def build():
    random.seed(2)
    st = smat('st', '#d6cdbb', 2.5, .1)
    st2 = smat('st2', '#c7bda9', 3, .1)
    st3 = smat('st3', '#e3dbca', 2, .06)
    bronze = paint('bronze', '#3e4a42', .45, .7)
    steel = paint('steel', '#56675f', .5, .6)
    if NIGHT:
        glass = paint('glass', '#ffd9a0', .2, 0, 1.6)
        glass2 = paint('glass2', '#ffe4b8', .2, 0, 2.2)
    else:
        glass = paint('glass', '#a9bcc6', .12, .55)
        glass2 = paint('glass2', '#bccbd2', .12, .5)
    zinc = paint('zinc', '#7f8b95', .5, .4)
    # ── 신랑 (유리 원통 천장): X 5..30 · Y 전체 (앞뒤 3 m 안쪽)
    nx0, nx1 = 5.0, 30.5; zs = 11.0; ny0, ny1 = -2.0, -L + 2.0
    box(nx0 - .6, ny1, 0, nx0, ny0, zs, st2, bevel=0); box(nx1, ny1, 0, nx1 + .6, ny0, zs, st2, bevel=0)
    box(nx0 - .9, ny1 + .02, zs - .5, nx1 + .9, ny0 - .02, zs + .06, st3, bevel=.03)
    vault_mesh(nx0, nx1, ny0, ny1, zs, glass)
    r = (nx1 - nx0) / 2; c = (nx0 + nx1) / 2
    for k in range(0, 23):                                 # 쇠 아치 갈비
        y = ny0 - k * (ny0 - ny1) / 22
        for q in range(36):
            a0, a1 = math.pi * q / 36, math.pi * (q + 1) / 36
            limb((c + (r + .05) * math.cos(a0), y, zs + (r + .05) * math.sin(a0)), (c + (r + .05) * math.cos(a1), y, zs + (r + .05) * math.sin(a1)), .09, .09, steel, 6)
    for q in range(1, 12):                                 # 세로 도리
        a = math.pi * q / 12
        limb((c + (r + .06) * math.cos(a), ny0, zs + (r + .06) * math.sin(a)), (c + (r + .06) * math.cos(a), ny1, zs + (r + .06) * math.sin(a)), .05, .05, steel, 6)
    # 남쪽 끝 반달 유리벽 (부챗살 쇠틀)
    half_disc(c, ny1 - .05, zs, r, glass2, thick=.2)
    for q in range(1, 10):
        a = math.pi * q / 10
        limb((c, ny1 - .12, zs), (c + r * math.cos(a), ny1 - .12, zs + r * math.sin(a)), .07, .07, steel, 6)
    for rr in (r * .45, r * .78):
        for q in range(24):
            a0, a1 = math.pi * q / 24, math.pi * (q + 1) / 24
            limb((c + rr * math.cos(a0), ny1 - .12, zs + rr * math.sin(a0)), (c + rr * math.cos(a1), ny1 - .12, zs + rr * math.sin(a1)), .06, .06, steel, 6)
    # 신랑 남쪽 끝 돌 정면 (아치 문 셋)
    box(nx0 - .9, ny1 - 1.2, 0, nx1 + .9, ny1, zs, st, bevel=.03)
    for k, x in enumerate((c - 7.5, c, c + 7.5)):
        w = 2.4 if k != 1 else 3.2
        box(x - w, ny1 - 1.25, 0, x + w, ny1 - 1.1, 6.5 if k != 1 else 8.2, paint(f'gd{k}', '#2a2b2c', .6, .3) if not NIGHT else paint(f'gd{k}', '#ffcf88', .4, 0, 1.2), bevel=0)
        box(x - w - .3, ny1 - 1.45, 6.5 if k != 1 else 8.2, x + w + .3, ny1 - 1.2, (6.5 if k != 1 else 8.2) + .5, st3, bevel=.02)
    box(nx0 - 1.1, ny1 - 1.5, zs - .9, nx1 + 1.1, ny1 - .9, zs - .3, st3, bevel=.02)
    # ── 가운데 유리 돔 (신랑 한가운데) + 등 + 깃대
    dz = zs + r - 1.5
    cyl(Vector((c, CY, dz + 1.2)), 'Z', 2.4, 6.2, st3, 40)
    for q in range(20):
        a = 2 * math.pi * q / 20
        box(c + 6.25 * math.cos(a) - .25, CY + 6.25 * math.sin(a) - .25, dz, c + 6.25 * math.cos(a) + .25, CY + 6.25 * math.sin(a) + .25, dz + 2.4, st, bevel=0)
    o = sphere(Vector((c, CY, dz + 2.4)), 6.0, glass2); o.scale = (1, 1, .82)
    for q in range(16):
        a = 2 * math.pi * q / 16
        for t in range(10):
            b0, b1 = math.pi / 2 * t / 10, math.pi / 2 * (t + 1) / 10
            limb((c + 6.05 * math.cos(b0) * math.cos(a), CY + 6.05 * math.cos(b0) * math.sin(a), dz + 2.4 + 6.05 * .82 * math.sin(b0)),
                 (c + 6.05 * math.cos(b1) * math.cos(a), CY + 6.05 * math.cos(b1) * math.sin(a), dz + 2.4 + 6.05 * .82 * math.sin(b1)), .07, .07, steel, 6)
    top = dz + 2.4 + 6.0 * .82
    cyl(Vector((c, CY, top + .5)), 'Z', 1.0, .9, steel, 16); sphere(Vector((c, CY, top + 1.1)), .7, steel)
    cyl(Vector((c, CY, top + 4.5)), 'Z', 7, .06, steel, 8)
    for k, colr in enumerate(('#1f3f8f', '#f2f2f0', '#c8252e')):
        box(c - .02, CY + .1 + k * 1.0, top + 6.0, c + .02, CY + 1.1 + k * 1.0, top + 7.4, paint(f'fl{k}', colr, .8, 0), bevel=0)
    # ── 서쪽 낮은 돌 날개 (발견의 전당 쪽 · 거의 가려진다)
    box(0, -L + 1, 0, nx0 - .6, -1, 12.5, st2, bevel=.03)
    # ── 동쪽 정면 (윈스턴 처칠 길): 기단 · 쌍기둥 열주 · 엔타블러처 · 난간 · 가운데 큰 문 · 양 끝 모서리 탑
    fx0, fx1 = nx1 + .6, D                        # 정면 몸통 깊이
    H1 = 13.5
    YA, YB = -L + 1.5, -1.5                                                         # 긴 상자는 양 끝 탑 속에 묻는다 (면이 겹치면 검게 탄다)
    box(fx0, YA, 0, fx1 - 1.6, YB, H1 - .25, st2, bevel=0)                          # 열주 뒤 벽
    box(fx1 - 1.7, YA + .1, 0, fx1 + .3, YB - .1, 1.8, st, bevel=.03)                # 기단
    for k in range(3): box(fx1 + .3 + k * .45, -L * .5 - 6.5 + k * .4, 0, fx1 + .75 + k * .45, -L * .5 + 6.5 - k * .4, .45 * (3 - k), st3, bevel=.02)  # 가운데 계단
    # 열주 뒤 벽 창 (두 층)
    for y in [-(k + .5) * L / 28 for k in range(28)]:
        if abs(y - CY) < 7.5: continue
        for (z0, z1) in ((2.6, 6.4), (7.6, 10.6)):
            box(fx1 - 1.65, y - .55, z0, fx1 - 1.55, y + .55, z1, paint('win', '#2a3038', .3, .3) if not NIGHT else paint('winN', '#ffcf8a', .4, 0, 1.3), bevel=0)
            box(fx1 - 1.7, y - .7, z1, fx1 - 1.5, y + .7, z1 + .3, st3, bevel=0)
    # 쌍기둥
    for k in range(14):
        y0 = -(k + .5) * L / 14
        if abs(y0 - CY) < 7.5 or y0 > -4.0 or y0 < -L + 4.0: continue
        for dy in (-.6, .6): column(fx1 - .5, y0 + dy, 1.8, 9.2, .38, st, st3)
    # 엔타블러처 · 프리즈 · 처마 · 난간
    box(fx1 - 1.8, YA + .2, 11.0, fx1 + .2, YB - .2, 12.2, st3, bevel=.03)
    box(fx1 - 1.9, YA + .3, 12.25, fx1 + .45, YB - .3, 12.7, st, bevel=.03)
    for k in range(int((YB - YA) / .55)):
        y = YB - .3 - k * .55
        box(fx1 - .1, y - .12, 12.75, fx1 + .25, y + .12, 13.38, st3, bevel=0)      # 난간 동자
    box(fx1 - 1.95, YA + .4, 13.42, fx1 + .3, YB - .4, 13.7, st, bevel=.02)
    # 가운데 큰 문 (튀어나온 문간: 높은 아치 · 위에 조각 무리)
    py0, py1 = CY - 7.5, CY + 7.5
    box(fx1 - 1.6, py0, 0, fx1 + 1.4, py1, 18.0, st, bevel=.04)
    for s in (-1, 1):
        for dy in (-1.0, 0.0):
            column(fx1 + 1.0, CY + s * (5.0 + dy * 1.4), 1.8, 11.2, .42, st, st3)
    # 아치 (어두운 문 · 위 반원) — 면에 붙인 어두운 판
    dark = paint('dkp', '#1f2224', .7, .2) if not NIGHT else paint('dkpN', '#ffc77a', .4, 0, 1.6)
    box(fx1 + 1.38, CY - 3.2, 1.8, fx1 + 1.45, CY + 3.2, 10.5, dark, bevel=0)
    for q in range(16):
        a0, a1 = math.pi * q / 16, math.pi * (q + 1) / 16
        ya, yb = CY + 3.2 * math.cos(a0), CY + 3.2 * math.cos(a1)
        zt = 10.5 + 3.2 * math.sin((a0 + a1) / 2)
        box(fx1 + 1.38, min(ya, yb), 10.4, fx1 + 1.45, max(ya, yb), zt, dark, bevel=0)
    for q in range(20):                                    # 아치 테
        a0, a1 = math.pi * q / 20, math.pi * (q + 1) / 20
        limb((fx1 + 1.5, CY + 3.55 * math.cos(a0), 10.5 + 3.55 * math.sin(a0)), (fx1 + 1.5, CY + 3.55 * math.cos(a1), 10.5 + 3.55 * math.sin(a1)), .22, .22, st3, 8)
    box(fx1 - 1.7, py0 - .2, 15.0, fx1 + 1.65, py1 + .2, 15.8, st3, bevel=.03)
    box(fx1 - 1.7, py0 - .3, 17.7, fx1 + 1.75, py1 + .3, 18.3, st3, bevel=.03)
    for s in (-1, 1):                                       # 문 위 양쪽: 받침돌 위 청동 날개 여신 (팔을 든)
        bx, by = fx1 + .4, CY + s * 5.6
        box(bx - .9, by - 1.0, 18.3, bx + .9, by + 1.0, 19.3, st3, bevel=.03)
        limb((bx, by, 19.3), (bx, by, 21.2), .38, .26, bronze); sphere(Vector((bx, by, 21.5)), .26, bronze)
        limb((bx, by, 20.9), (bx + .5, by - s * .3, 22.4), .1, .07, bronze)
        for w in (-1, 1): slab([(bx - .1, by, 20.9), (bx - .5, by + w * 1.2, 22.5), (bx - .3, by + w * .9, 20.3)], bronze, .06)
    # 양 끝 모서리 탑 + 청동 사두마차
    for yc in (-2.2, -L + 2.2):
        box(fx0 - .3, yc - 3.4, 0, fx1 + .9, yc + 3.4, 16.2, st, bevel=.04)
        box(fx0 - .4, yc - 3.55, 15.6, fx1 + 1.05, yc + 3.55, 16.4, st3, bevel=.03)
        for dy in (-2.2, 2.2): column(fx1 + .55, yc + dy, 1.8, 11.2, .4, st, st3)
        box(fx1 + .88, yc - 1.4, 3.2, fx1 + .95, yc + 1.4, 10.2, dark, bevel=0)
        box(fx1 - 2.5, yc - 2.5, 16.4, fx1 + .3, yc + 2.5, 17.4, st2, bevel=.03)     # 마차 받침
        quadriga((fx1 - 1.1, yc, 17.4), 0.0 if yc > CY else 0.0, bronze, s=1.25)
    box(nx1 + .02, YA + .3, H1 - .25, fx0 + .02, YB - .3, H1 - .2, zinc, bevel=0)      # 신랑과 정면 사이 홈통
    return top + 8

def lights_night():
    for o in list(S.col.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o, do_unlink=True)
    bgn = S.world.node_tree.nodes['Background']; bgn.inputs[0].default_value = (.05, .07, .14, 1); bgn.inputs[1].default_value = .35
    for (pos, tgt, e) in (((D + 16, CY + 12, 1.5), (D, CY, 12), 16000), ((D + 16, CY - 18, 1.5), (D, CY - 12, 12), 12000), ((D * .5, -L - 16, 2), (D * .5, -L, 12), 9000)):
        ld = bpy.data.lights.new('sp', 'SPOT'); ld.energy = e; ld.color = (1, .84, .6); ld.spot_size = math.radians(75); ld.shadow_soft_size = 2
        o = bpy.data.objects.new('sp', ld); S.col.objects.link(o); o.location = pos
        o.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()

def render(tag, ztop):
    zpx = ztop * S.ZP
    left = NJ * 32 + 60; right = NI * 32 + 60
    W = int(left + right); H = int(zpx + (NI + NJ) * 16 + 140)
    ax, ay = int(left), int(zpx + 70)
    frame(W, H, ax, ay)
    # 큰 건물: 앞 모서리가 카메라(원점에서 60 m)보다 앞에 나와 잘렸다 — 정사영이니 카메라를 더 뒤로 물린다
    S.cam.matrix_world = Matrix.Translation(-S.FWD * 300) @ S.cam.matrix_world; S.cam_d.clip_end = 3000
    engine('cycles', int(os.environ.get('GP_SAMPLES', 32 if tag == 'day' else 48)))
    sc.render.filepath = f'{S.TMP}/gp_{tag}.png'; bpy.ops.render.render(write_still=True)
    rgba = color_decode(f'{S.TMP}/gp_{tag}.png')
    ys, xs = np.nonzero(rgba[..., 3])
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    Image.fromarray(rgba[y0:y1, x0:x1], 'RGBA').save(f'{OUT0}/gp-{tag}.png', optimize=True)
    return {'ax': int(ax - x0), 'ay': int(ay - y0), 'w': int(x1 - x0), 'h': int(y1 - y0)}

meta = {'ni': NI, 'nj': NJ}
if 'day' in WHAT0:
    clear(); ztop = build(); meta['z'] = ztop * S.ZP
    meta['day'] = render('day', ztop); print('[gp] day', meta['day'], flush=True)
if 'night' in WHAT0:
    clear(); NIGHT = True; S._m.clear() if hasattr(S, '_m') else None
    ztop = build(); lights_night(); meta['z'] = ztop * S.ZP
    meta['night'] = render('night', ztop); print('[gp] night', meta['night'], flush=True)
json.dump(meta, open(f'{OUT0}/gp.json', 'w'))
print('[gp] done', flush=True)
