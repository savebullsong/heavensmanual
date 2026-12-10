"""160차 파리: 오스만 양식 건물 조각을 굽는다 — 다른 거리 조각(street.py)과 같은 빛 · 같은 축척 · 같은 '구역 번호 × 16 + 음영' 방식.
  frbld  : 1층(가게 · 큰 아치 가게 · 대문 · 벽 · 카페 · 불탄 가게 · 판자 막은 가게) · 위층(창 · 귀족층 발코니 · 5층 발코니) · 처마 돌림띠 · 지붕창 (L/R)
  frprops: 굴뚝 · 파리 가로등 · 모리스 기둥 · 신문 가판대 · 네모로 다듬은 가로수 · 카페 테이블 · 불탄 차 · 뒤집힌 차 · 불탄 스쿠터 더미 · 바리케이드 (색 그대로)
사용법: python3 paris.py <출력폴더> [frbld] [frprops]"""
import sys, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
OUT0 = sys.argv[1]; WHAT0 = sys.argv[2:] or ['frbld', 'frprops', 'frground']
sys.argv = [sys.argv[0], OUT0, 'none']
from street import *  # noqa: F401,F403 — 장면 · 카메라 · 빛 · 재질 · 도형 · 굽기 도구
import street as S
import bmesh, bpy
import numpy as np
from mathutils import Vector, Matrix

# ───────── 도형 도우미 ─────────
def xprism(prof, x0, x1, m, name='xp'):
    """YZ 단면(prof = [(y, z), ...] 시계 방향)을 X 방향으로 x0..x1 만큼 밀어 낸 기둥"""
    me = bpy.data.meshes.new(name); n = len(prof)
    vs = [Vector((x0, y, z)) for y, z in prof] + [Vector((x1, y, z)) for y, z in prof]
    fs = [list(range(n))[::-1], list(range(n, 2 * n))] + [[k, (k + 1) % n, n + (k + 1) % n, n + k] for k in range(n)]
    me.from_pydata(vs, [], fs); me.update(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); S.col.objects.link(o)
    return o

def course(x0, x1, z0, z1, m, ch=.035, depth=.25):
    """1층 띠돌(refend): 위아래 모서리만 깎은 돌 줄 — 칸 경계에 세로 홈이 생기지 않게"""
    xprism([(depth, z0), (ch, z0), (0, z0 + ch), (0, z1 - ch), (ch, z1), (depth, z1)], x0, x1, m)

def rustic(x0, x1, z0, z1, m, step=.33):
    z = z0
    while z < z1 - .02:
        course(x0, x1, z, min(z1, z + step), m); z += step

def arch_fill(x0, x1, zs, ztop, m, y0=0., y1=.25, n=28):
    """반원 아치 위 벽 (x0..x1 이 아치 폭, zs = 아치 시작 높이) — 가는 세로 조각으로"""
    cx, r = (x0 + x1) / 2, (x1 - x0) / 2
    for k in range(n):
        a, b = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n
        xm = (a + b) / 2; h = zs + math.sqrt(max(0, r * r - (xm - cx) ** 2))
        if h < ztop: box(a, y0, h, b, y1, ztop, m, bevel=0)

def arch_glass(x0, x1, zs, m, y0, y1, n=20):
    cx, r = (x0 + x1) / 2, (x1 - x0) / 2
    for k in range(n):
        a, b = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n
        xm = (a + b) / 2; h = zs + math.sqrt(max(0, r * r - (xm - cx) ** 2))
        box(a, y0, zs - .01, b, y1, h, m, bevel=0)

def arch_band(x0, x1, zs, m, w=.07, y0=-.04, y1=0., n=22):
    """아치 둘레 쇠시리 (돌 테)"""
    cx, r = (x0 + x1) / 2, (x1 - x0) / 2 + w / 2
    for k in range(n):
        a0, a1 = math.pi * k / n, math.pi * (k + 1) / n
        p0 = (cx + r * math.cos(a0), zs + r * math.sin(a0)); p1 = (cx + r * math.cos(a1), zs + r * math.sin(a1))
        mx, mz = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2; L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
        o = box(mx - L / 2 - .004, y0, mz - w / 2, mx + L / 2 + .004, y1, mz + w / 2, m, bevel=0)
        o.rotation_euler = (0, -(a0 + a1) / 2 + math.pi / 2, 0); o.location = (0, 0, 0)
        bpy.context.view_layer.update()
        # 상자를 제자리에서 돌린다 (box 는 꼭짓점을 바로 놓으므로 원점 기준으로 돌면 엇나간다)
        me = o.data
        for v in me.vertices:
            p = Vector((v.co.x - mx, v.co.y, v.co.z - mz))
            ang = -((a0 + a1) / 2 - math.pi / 2)
            ca, sa = math.cos(ang), math.sin(ang)
            v.co = Vector((mx + p.x * ca + p.z * sa, p.y, mz - p.x * sa + p.z * ca))
        o.rotation_euler = (0, 0, 0)

def ringy(cx, cz, y, r, m, t=.012, n=10):
    """난간의 둥근 무늬 (작은 막대를 둥글게)"""
    for k in range(n):
        a = 2 * math.pi * k / n
        x, z = cx + r * math.cos(a), cz + r * math.sin(a)
        box(x - t, y - t, z - t, x + t, y + t, z + t, m, bevel=0)

def railing(x0, x1, y, z0, z1, m, rings=True, bars=.075):
    """주철 난간: 아래 · 위 가로대 + 세로 살 + 둥근 무늬"""
    box(x0, y - .018, z1 - .03, x1, y + .018, z1 + .012, m, bevel=0)       # 손잡이
    box(x0, y - .012, z0, x1, y + .012, z0 + .025, m, bevel=0)              # 아래 가로대
    box(x0, y - .01, z1 - .16, x1, y + .01, z1 - .14, m, bevel=0)           # 위 띠
    n = max(2, int((x1 - x0) / bars))
    for k in range(n + 1):
        x = x0 + (x1 - x0) * k / n
        box(x - .008, y - .008, z0, x + .008, y + .008, z1, m, bevel=0)
    if rings:
        k = 0; x = x0 + .16
        while x < x1 - .1:
            ringy(x, (z0 + z1 - .16) / 2, y, .07, m)
            x += .26; k += 1

def french_window(m, x0, x1, z0, z1, y=.11):
    """키 큰 프랑스 창: 깊숙한 유리 · 흰 창틀(가운데 맞닿는 두 짝 · 윗창 · 가로 살)"""
    box(x0, y, z0, x1, y + .04, z1, m['glass'], bevel=0)
    f = m['frame']; t = .028
    for xx in (x0 + t / 2, x1 - t / 2, (x0 + x1) / 2 - .012, (x0 + x1) / 2 + .012):
        box(xx - t / 2, y - .02, z0, xx + t / 2, y, z1, f, bevel=0)
    for zz in (z0 + t / 2, z1 - t / 2, z1 - (z1 - z0) * .22):
        box(x0, y - .02, zz - t / 2, x1, y, zz + t / 2, f, bevel=0)
    for zz in (z0 + (z1 - z0) * .27, z0 + (z1 - z0) * .52):
        box(x0, y - .015, zz - .009, x1, y, zz + .009, f, bevel=0)
    box(x0, y - .03, z0, x1, y, z0 + .09, f, bevel=0)                         # 아래 판

def opening_wall(m, H, x0, x1, z0, z1, d=.25):
    """벽에 네모 구멍(x0..x1 · z0..z1)을 내고 둘레를 벽으로"""
    w = m['wall']
    if x0 > 0: box(0, 0, 0, x0, d, H, w, bevel=0)
    if x1 < T: box(x1, 0, 0, T, d, H, w, bevel=0)
    if z0 > 0: box(x0, 0, 0, x1, d, z0, w, bevel=0)
    if z1 < H: box(x0, 0, z1, x1, d, H, w, bevel=0)
    box(x0, .17, z0, x1, d, z1, m['dark'], bevel=0)                          # 창 안쪽 어둠

def surround(m, x0, x1, z0, z1, w=.065):
    t = m['trim']
    box(x0 - w, -.035, z0, x0, 0, z1 + w, t, bevel=.006); box(x1, -.035, z0, x1 + w, 0, z1 + w, t, bevel=.006)
    box(x0 - w, -.035, z1, x1 + w, 0, z1 + w, t, bevel=.006)

# ───────── 위층 (U ≈ 2.04 m) ─────────
WX0, WX1 = .43, T - .43
def up_fr(kind, m):
    H = U; z0, z1 = .05, 1.6
    opening_wall(m, H, WX0, WX1, z0, z1)
    french_window(m, WX0, WX1, z0, z1)
    surround(m, WX0, WX1, z0, z1)
    t = m['trim']
    xprism([(.0, H - .09), (-.05, H - .07), (-.06, H - .03), (-.03, H), (0, H)], 0, T, t)   # 층 띠
    if kind == 'frnoble':
        # 귀족층(2층): 돌 발코니 판 + 받침 돌 + 이어지는 주철 난간 + 창 위 세모 박공
        xprism([(0, -.1), (-.38, -.1), (-.5, -.04), (-.52, .02), (-.5, .07), (0, .07)], 0, T, t)
        for cx in (.2, T - .2):
            xprism([(0, -.42), (-.08, -.4), (-.36, -.12), (-.42, -.1), (0, -.1)], cx - .06, cx + .06, t)
        railing(0, T, -.46, .07, .66, m['metal'])
        xprism([(0, z1 + .12), (-.11, z1 + .12), (-.13, z1 + .16), (0, z1 + .16)], WX0 - .14, WX1 + .14, t)
        cx = (WX0 + WX1) / 2; hw = (WX1 - WX0) / 2 + .14; zt = z1 + .16
        me = bpy.data.meshes.new('ped'); vs = []
        for y in (0, -.11):
            vs += [Vector((cx - hw, y, zt)), Vector((cx + hw, y, zt)), Vector((cx, y, zt + .27))]
        me.from_pydata(vs, [], [[0, 1, 2], [5, 4, 3], [0, 3, 4, 1], [1, 4, 5, 2], [2, 5, 3, 0]]); me.materials.append(t)
        o = bpy.data.objects.new('ped', me); S.col.objects.link(o)
        for cx2 in (WX0 - .1, WX1 + .1):
            box(cx2 - .035, -.12, z1 + .02, cx2 + .035, 0, z1 + .13, t, bevel=.004)        # 박공 받침
    elif kind == 'frtop':
        # 5층: 이어지는 발코니(얇은 판) + 난간 + 창 위 가는 처마
        xprism([(0, -.06), (-.3, -.06), (-.36, -.02), (-.36, .05), (0, .05)], 0, T, t)
        for cx in (.25, T - .25):
            xprism([(0, -.3), (-.26, -.08), (-.3, -.06), (0, -.06)], cx - .05, cx + .05, t)
        railing(0, T, -.33, .05, .6, m['metal'])
        xprism([(0, z1 + .1), (-.08, z1 + .1), (-.09, z1 + .14), (0, z1 + .14)], WX0 - .1, WX1 + .1, t)
    else:
        # 보통 층(1 · 3 · 4층): 창마다 얕은 난간 + 창 위 쇠시리 처마
        xprism([(0, -.02), (-.12, -.02), (-.13, .04), (0, .04)], WX0 - .08, WX1 + .08, t)
        railing(WX0 - .05, WX1 + .05, -.1, .04, .55, m['metal'], rings=True, bars=.06)
        xprism([(0, z1 + .09), (-.09, z1 + .09), (-.1, z1 + .14), (0, z1 + .14)], WX0 - .12, WX1 + .12, t)
        for cx2 in (WX0 - .09, WX1 + .09):
            box(cx2 - .03, -.09, z1 + .01, cx2 + .03, 0, z1 + .09, t, bevel=.004)
    return H

# ───────── 1층 + 중이층 (G ≈ 3.93 m) ─────────
def ground_fr(kind, m):
    H = G; w, t = m['wall'], m['trim']
    P0, P1 = .13, T - .13                              # 기둥 사이 (가게 구멍 폭)
    top_band = lambda: xprism([(0, H - .14), (-.12, H - .12), (-.14, H - .05), (-.1, H), (0, H)], 0, T, t)
    if kind in ('frshop', 'frcafe', 'frburnt', 'frboard'):
        oz = 2.5                                       # 가게 구멍 높이
        rustic(0, P0, 0, H, w); rustic(P1, T, 0, H, w)
        rustic(P0, P1, 3.0, H - .14, w)
        box(P0, 0, oz, P1, .25, 3.0, w, bevel=0)      # 간판 띠 뒤 벽
        # 중이층 작은 창
        ex0, ex1, ez0, ez1 = .46, T - .46, 3.1, 3.66
        box(ex0 - .06, -.03, ez0 - .05, ex1 + .06, 0, ez1 + .05, t, bevel=.005)
        box(ex0, -.035, ez0, ex1, -.03, ez1, m['glass'], bevel=0)
        for xx in ((ex0 + ex1) / 2,):
            box(xx - .012, -.045, ez0, xx + .012, -.03, ez1, m['frame'], bevel=0)
        box(ex0, -.045, ez0 + .25, ex1, -.03, ez0 + .27, m['frame'], bevel=0)
        top_band()
        if kind == 'frboard':
            # 판자로 막은 가게: 합판(덧문 구역) 세 장 + 각목
            box(P0, .1, 0, P1, .25, oz, m['dark'], bevel=0)
            for k in range(3):
                a = P0 + (P1 - P0) * k / 3 + .01; b = P0 + (P1 - P0) * (k + 1) / 3 - .01
                box(a, -.04, .02, b, 0, oz - .05, m['shutter'], bevel=0)
            for zz in (.5, 1.6):
                box(P0 - .04, -.07, zz, P1 + .04, -.04, zz + .09, m['shutter'], bevel=.01)
            box(P0, -.03, oz - .02, P1, 0, oz + .42, m['accent'], bevel=0)    # 간판 띠
            return H
        if kind == 'frburnt':
            # 불탄 가게: 그을린 속 · 깨진 유리 조각 · 녹아내린 간판 · 위로 번진 그을음
            box(P0, .02, 0, P1, .9, oz, m['dark'], bevel=0)
            random.seed(7)
            for k in range(9):
                x = P0 + .03 + random.random() * (P1 - P0 - .2)
                zb = random.choice((0.04, oz - .05))
                hh = .12 + random.random() * .35
                dz = hh if zb < 1 else -hh
                slab([(x, -.005, zb), (x + .08 + random.random() * .12, -.005, zb), (x + .05, -.005, zb + dz)], m['glass'], .01)
            for xx in (P0 + .02, P1 - .02):
                box(xx - .025, -.03, 0, xx + .025, 0, oz, m['metal'], bevel=0)
            box(P0, -.05, oz - .03, P1, 0, oz + .02, m['metal'], bevel=0)
            box(P0, -.03, oz, P1, 0, oz + .42, m['dark'], bevel=0)
            random.seed(11)
            for k in range(7):                          # 그을음 혀 (벽에 붙은 얇은 검은 판)
                cx = P0 + (P1 - P0) * (k + .5) / 7 + (random.random() - .5) * .1
                hgt = .7 + random.random() * 1.1
                slab([(cx - .16, -.008, oz), (cx + .16, -.008, oz), (cx + .03, -.008, oz + hgt), (cx - .05, -.008, oz + hgt * .8)], m['dark'], .004)
            for k in range(6):                          # 무너진 잔해
                x = P0 + random.random() * (P1 - P0 - .2)
                box(x, -.5 + random.random() * .3, 0, x + .12 + random.random() * .18, -.2, .05 + random.random() * .12, m['dark'])
            return H
        # 보통 가게 · 카페: 깊숙한 통유리 + 검은 쇠틀 + 간판 띠
        box(P0, .2, 0, P1, .25, oz, m['inside'], bevel=0)
        box(P0, .16, .22, P1, .2, oz - .04, m['glass'], bevel=0)
        box(P0, .1, 0, P1, .2, .22, m['metal'], bevel=0)                    # 아래 굽
        for xx in (P0 + .02, (P0 + P1) / 2, P1 - .02):
            box(xx - .022, .12, 0, xx + .022, .17, oz, m['metal'], bevel=0)
        box(P0, .12, 1.95, P1, .17, 2.0, m['metal'], bevel=0)              # 윗창 가로대
        box(P0, .05, oz - .06, P1, .2, oz, m['metal'], bevel=0)
        box(P0, -.04, oz, P1, 0, oz + .42, m['accent'], bevel=0)            # 간판 띠 (글자는 게임에서)
        box(P0 - .02, -.06, oz + .42, P1 + .02, 0, oz + .47, t, bevel=.004)
        if kind == 'frcafe':
            # 카페 차양: 앞으로 뻗어 내려오는 천 + 늘어진 끝단
            slab([(P0 - .05, 0, oz - .02), (P1 + .05, 0, oz - .02), (P1 + .05, -1.15, oz - .5), (P0 - .05, -1.15, oz - .5)], m['awnA'], .03)
            box(P0 - .05, -1.17, oz - .74, P1 + .05, -1.13, oz - .48, m['awnA'], bevel=0)
            for xx in (P0 - .03, P1 + .03):
                box(xx - .01, -1.15, oz - .52, xx + .01, 0, oz - .49, m['metal'], bevel=0)
        return H
    if kind == 'frlux':
        # 큰 아치 가게 (1층 + 중이층을 꿰뚫는 높은 유리 아치) — 샹젤리제 큰 가게들
        rustic(0, P0, 0, H, w); rustic(P1, T, 0, H, w)
        zs = 2.65
        arch_fill(P0, P1, zs, H - .14, w)
        box(P0, .2, 0, P1, .25, zs + (P1 - P0) / 2, m['inside'], bevel=0)
        box(P0, .16, .2, P1, .2, zs, m['glass'], bevel=0)
        arch_glass(P0, P1, zs, m['glass'], .16, .2)
        box(P0, .1, 0, P1, .2, .2, m['metal'], bevel=0)
        for xx in (P0 + .02, (P0 + P1) / 2, P1 - .02):
            box(xx - .02, .12, 0, xx + .02, .16, zs + ((P1 - P0) / 2 if abs(xx - (P0 + P1) / 2) < .1 else .25), m['metal'], bevel=0)
        box(P0, .12, zs - .03, P1, .16, zs + .02, m['metal'], bevel=0)
        arch_band(P0, P1, zs, t)
        box((P0 + P1) / 2 - .07, -.07, zs + (P1 - P0) / 2 - .02, (P0 + P1) / 2 + .07, 0, zs + (P1 - P0) / 2 + .2, t, bevel=.005)  # 쐐기돌
        top_band()
        return H
    if kind == 'frdoor':
        # 마차 대문 (porte cochère): 둥근 아치 · 짙은 나무 두 짝 · 반달 창살
        D0, D1 = .2, T - .2; zs = 2.45
        rustic(0, D0, 0, H, w); rustic(D1, T, 0, H, w)
        arch_fill(D0, D1, zs, H - .14, w)
        r = (D1 - D0) / 2
        box(D0, .14, 0, D1, .25, zs + r, m['dark'], bevel=0)
        box(D0, .1, 0, D1, .14, zs, m['wood'], bevel=0)
        for xx in (D0 + .05, (D0 + D1) / 2 + .02):
            for (za, zb) in ((.15, 1.0), (1.15, 2.3)):
                box(xx, .07, za, xx + (D1 - D0) / 2 - .07, .1, zb, m['wood'], bevel=.008)
        box((D0 + D1) / 2 - .01, .06, 0, (D0 + D1) / 2 + .01, .1, zs, m['dark'], bevel=0)
        box(D0, .07, zs - .06, D1, .1, zs, m['wood'], bevel=0)
        arch_glass(D0, D1, zs, m['glass'], .12, .14)
        for k in range(5):                              # 반달 창살 (부챗살)
            a = math.pi * (k + 1) / 6
            x2, z2 = (D0 + D1) / 2 + r * math.cos(a), zs + r * math.sin(a)
            n = 8
            for q in range(n):
                xa = (D0 + D1) / 2 + (x2 - (D0 + D1) / 2) * q / n; za = zs + (z2 - zs) * q / n
                box(xa - .01, .1, za - .01, xa + .01, .12, za + .01, m['metal'], bevel=0)
        arch_band(D0, D1, zs, t)
        box((D0 + D1) / 2 - .08, -.08, zs + r - .02, (D0 + D1) / 2 + .08, 0, zs + r + .24, t, bevel=.006)
        top_band()
        return H
    # 벽: 띠돌 + 1층 큰 창 + 중이층 창
    rustic(0, T, 0, H - .14, w)
    for (z0, z1) in ((.85, 2.55), (3.05, 3.62)):
        box(WX0, -.04, z0, WX1, 0, z1, m['dark'], bevel=0)
        box(WX0, -.045, z0, WX1, -.04, z1, m['glass'], bevel=0)
        f = m['frame']
        for xx in (WX0 + .014, WX1 - .014, (WX0 + WX1) / 2):
            box(xx - .014, -.06, z0, xx + .014, -.045, z1, f, bevel=0)
        box(WX0, -.06, z0, WX1, -.045, z0 + .03, f, bevel=0); box(WX0, -.06, z1 - .03, WX1, -.045, z1, f, bevel=0)
        surround(m, WX0, WX1, z0, z1)
    box(WX0 - .1, -.1, .78, WX1 + .1, 0, .86, t)
    railing(WX0 - .02, WX1 + .02, -.08, .86, 1.3, m['metal'], rings=False)
    top_band()
    return H

# ───────── 처마 돌림띠 (난간 자리, PH ≈ 0.79 m) ─────────
def top_fr(kind, m):
    H = PH; t = m['trim']
    xprism([(.25, 0), (0, 0), (-.04, .03), (-.04, .14), (-.1, .17), (-.12, .3), (-.3, .36), (-.34, .44), (-.34, .5), (-.28, .52), (.25, .52)], 0, T, t)
    for k in range(6):                                 # 이빨 장식
        x = (k + .5) * T / 6
        box(x - .04, -.11, .17, x + .04, -.04, .27, t, bevel=0)
    box(0, -.2, .52, T, .25, .62, m['roof'], bevel=0)  # 처마 위 아연 홈통
    return H

# ───────── 지붕창 (망사르드 경사면에 박는다) ─────────
def dormer(m):
    """작은 지붕창: 아연 옆판 · 돌 테 · 작은 세모 박공 (망사르드 경사면 높이의 2/3쯤)"""
    t, r = m['trim'], m['roof']
    x0, x1 = .5, T - .5
    box(x0 - .07, .02, 0, x1 + .07, .75, .82, r, bevel=.006)                 # 아연 옆판 (몸통)
    box(x0 - .06, -.02, 0, x1 + .06, .06, .84, t, bevel=.005)                # 돌 테
    box(x0 + .03, -.03, .08, x1 - .03, .04, .74, m['dark'], bevel=0)
    box(x0 + .05, -.02, .1, x1 - .05, .02, .72, m['glass'], bevel=0)
    f = m['frame']
    box((x0 + x1) / 2 - .01, -.035, .1, (x0 + x1) / 2 + .01, -.015, .72, f, bevel=0)
    box(x0 + .05, -.035, .44, x1 - .05, -.015, .46, f, bevel=0)
    box(x0 - .1, -.05, .82, x1 + .1, .12, .88, t, bevel=.004)
    cx = (x0 + x1) / 2; hw = (x1 - x0) / 2 + .12
    for (y0, y1, mm, zb, h) in ((-.05, .78, r, .88, .2), (-.06, -.03, t, .89, .17)):
        me = bpy.data.meshes.new('dped'); vs = []
        for y in (y0, y1):
            vs += [Vector((cx - hw + (.02 if mm is t else 0), y, zb)), Vector((cx + hw - (.02 if mm is t else 0), y, zb)), Vector((cx, y, zb + h))]
        me.from_pydata(vs, [], [[0, 1, 2], [5, 4, 3], [0, 3, 4, 1], [1, 4, 5, 2], [2, 5, 3, 0]]); me.materials.append(mm)
        o = bpy.data.objects.new('dped', me); S.col.objects.link(o)
    return 1.1

def FM():
    """파리 석회석: 벽 결(울퉁불퉁)을 약하게 — 매끈한 돌 (오른쪽 면 자글거림 줄이기)"""
    m = M()
    for key in ('wall', 'trim'):
        for n in m[key].node_tree.nodes:
            if n.type == 'BUMP': n.inputs['Strength'].default_value = .05
            if n.type == 'MIX' and n.data_type == 'RGBA': n.inputs[6].default_value = (.74, .74, .74, 1)
    return m

def bake_frbld():
    random.seed(3)
    jobs = []
    for kind in ('frshop', 'frlux', 'frdoor', 'frwall', 'frcafe', 'frburnt', 'frboard'): jobs.append(('g-' + kind, ground_fr, kind, GPX))
    for kind in ('frwin', 'frnoble', 'frtop'): jobs.append(('u-' + kind, up_fr, kind, UPX))
    jobs.append(('p-frcorn', top_fr, 'frcorn', PPX))
    jobs.append(('dm-fr', lambda k, m: dormer(m), 'dm', 30))
    items = []
    for key, fn, kind, hpx in jobs:
        for face in ('L', 'R'):
            clear(); m = FM()
            random.seed(hash(key) % 1000)
            fn(kind, m)
            bpy.context.view_layer.update()
            if face == 'R':
                for o in S.col.objects:
                    if o.type == 'MESH':
                        o.matrix_world = Matrix.Rotation(math.radians(90), 4, 'Z') @ o.matrix_world
            W, H = 112, hpx + 64
            ax = 56 if face == 'L' else 40; ay = hpx + 20
            frame(W, H, ax, ay)
            engine('cycles', 16); sc.render.filepath = f'{S.TMP}/{key}-{face}_s.png'; bpy.ops.render.render(write_still=True)
            engine('workbench'); set_ids(); sc.render.filepath = f'{S.TMP}/{key}-{face}_i.png'; bpy.ops.render.render(write_still=True)
            L, A = decode_ids(f'{S.TMP}/{key}-{face}_s.png', f'{S.TMP}/{key}-{face}_i.png')
            items.append((f'{key}-{face}', np.stack([L, A], -1), ax, ay))
            print(f'[paris] {key}-{face}', flush=True)
    S.OUT = OUT0
    pack('frbld', items, 'LA')

# ───────── 소품 (색 그대로) ─────────
def render_item(items, key, W, H, ax, ay, samples=24):
    engine('cycles', samples)
    frame(W, H, ax, ay); sc.render.filepath = f'{S.TMP}/{key}.png'; bpy.ops.render.render(write_still=True)
    items.append((key, color_decode(f'{S.TMP}/{key}.png'), ax, ay)); print(f'[paris] {key}', flush=True)

def car_shell(seed=0, yaw=.35):
    """불탄 세단: 보통 승용차(car88) 모양 그대로 · 몸통은 그을음과 녹 · 유리 · 등 · 바퀴는 타서 검게"""
    random.seed(seed)
    soot, soot2, rust, hole = paint('soot', '#232120', .92, .15), paint('soot2', '#2e2a28', .95, .05), paint('rust', '#6e3b22', .95, .05), paint('hole', '#0b0a09', 1, 0)
    rim = paint('rim', '#4b4744', .6, .5)
    glass = paint('cglass', '#0b0a09', 1, 0)
    low = [(-1.78, .24), (1.8, .24), (1.82, .62), (1.6, .76), (.95, .84), (-1.2, .86), (-1.74, .82), (-1.82, .66)]
    cab = [(-1.18, .84), (.92, .84), (.32, 1.33), (-.66, 1.33)]
    car88(3.6, 1.56, soot, low, cab, soot2, glass, seams=[-.18, .62], plate=False, mirrors=False, chrome=False)
    for o in list(S.col.objects):
        if o.type != 'MESH' or not o.data.materials: continue
        nm = o.data.materials[0].name
        if nm.startswith(('hl', 'tl', 'chr', 'bump', 'dk', 'plate')): o.data.materials[0] = hole if nm.startswith(('hl', 'tl')) else soot2
        if nm.startswith(('tire', 'rim', 'hub')): o.data.materials[0] = rim
    for k in range(14):                       # 녹 얼룩 · 터진 칠
        x = -1.7 + random.random() * 3.3; side = random.choice((-1, 1))
        y = side * (.78 + .004)
        box(x, y - .005, .3 + random.random() * .25, x + .15 + random.random() * .5, y + .005, .45 + random.random() * .3, rust, bevel=0)
    for k in range(5):
        x = -.6 + random.random() * .9
        box(x, -.45, 1.34, x + .2 + random.random() * .3, .45, 1.36, rust, bevel=0)
    bpy.context.view_layer.update()
    for o in S.col.objects:
        if o.type == 'MESH': o.matrix_world = Matrix.Rotation(yaw, 4, 'Z') @ o.matrix_world

def bake_frprops():
    items = []
    stone, stone2 = paint('chs', '#cfc2a8', .9, 0), paint('chs2', '#b8ab92', .9, 0)
    pot = paint('pot', '#b5603e', .8, 0); pot2 = paint('pot2', '#9a4f33', .8, 0)
    # 굴뚝 두 가지 (토기 굴뚝 머리가 줄줄이)
    for v, (n, wdt) in enumerate(((5, 1.3), (3, .8))):
        clear()
        box(-wdt / 2, -.28, 0, wdt / 2, .28, 1.1, stone, bevel=.02)
        box(-wdt / 2 - .05, -.33, 1.1, wdt / 2 + .05, .33, 1.18, stone2, bevel=.01)
        for k in range(n):
            x = -wdt / 2 + .15 + k * (wdt - .3) / max(1, n - 1)
            cyl(Vector((x, 0, 1.36)), 'Z', .36, .085, pot if k % 2 else pot2, 10)
            cyl(Vector((x, 0, 1.56)), 'Z', .06, .1, pot2, 10)
        render_item(items, f'chim-{v}', 80, 112, 40, 90)
    # 파리 가로등 (짙은 청록 쇠기둥 · 네모 등)
    clear(); iron, glassl = paint('iron', '#1f2a27', .45, .6), paint('lampg', '#fff1c8', .15, 0, 2.5)
    cyl(Vector((0, 0, .3)), 'Z', .6, .14, iron, 12)
    cyl(Vector((0, 0, 2.2)), 'Z', 3.6, .055, iron, 10)
    for z in (.62, 1.0, 3.95): cyl(Vector((0, 0, z)), 'Z', .06, .1, iron, 10)
    box(-.06, -.06, 3.95, .06, .06, 4.05, iron, bevel=0)
    for k in range(4): box(-.16, -.16, 4.05 + k * .001, .16, .16, 4.06, iron, bevel=0)
    box(-.13, -.13, 4.08, .13, .13, 4.5, glassl, bevel=0)
    for x in (-.14, .14):
        for y in (-.14, .14): box(x - .012, y - .012, 4.05, x + .012, y + .012, 4.52, iron, bevel=0)
    me = bpy.data.meshes.new('cap'); me.from_pydata([Vector((-.2, -.2, 4.52)), Vector((.2, -.2, 4.52)), Vector((.2, .2, 4.52)), Vector((-.2, .2, 4.52)), Vector((0, 0, 4.78))], [], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]]); me.materials.append(iron)
    o = bpy.data.objects.new('cap', me); S.col.objects.link(o)
    cyl(Vector((0, 0, 4.86)), 'Z', .12, .03, iron, 8)
    render_item(items, 'lampfr-0', 64, 176, 32, 160)
    # 모리스 기둥 (짙은 초록 원기둥 · 둥근 지붕 · 둘레 광고 띠)
    clear(); grn, cream, red2 = paint('mgr', '#24483a', .5, .3), paint('mcr', '#e8dcc0', .8, 0), paint('mrd', '#a3352a', .8, 0)
    cyl(Vector((0, 0, .15)), 'Z', .3, .62, grn, 24)
    cyl(Vector((0, 0, 1.55)), 'Z', 2.5, .55, grn, 24)
    random.seed(21)
    PC = ['#e8dcc0', '#c23b2e', '#e2b43a', '#2f5c8f', '#efe9dc', '#1f1f1f', '#d8865a', '#6b8f5a']
    for k in range(12):                       # 둘레에 붙인 공연 포스터 (기둥을 따라 돌아가며)
        a = 2 * math.pi * k / 12
        for row in range(2):
            c = paint(f'pst{k}{row}', PC[(k * 3 + row * 5) % len(PC)], .85, 0)
            o = box(-.13, -.012, -.5, .13, .012, .5, c, bevel=0)
            bpy.context.view_layer.update()
            o.matrix_world = Matrix.Translation((math.cos(a) * .56, math.sin(a) * .56, 1.05 + row * 1.0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ o.matrix_world
    cyl(Vector((0, 0, 2.85)), 'Z', .12, .66, grn, 24)
    sphere(Vector((0, 0, 2.92)), .58, grn, .55)
    cyl(Vector((0, 0, 3.35)), 'Z', .3, .05, grn, 8); sphere(Vector((0, 0, 3.52)), .08, grn)
    render_item(items, 'morris-0', 72, 136, 36, 112)
    # 신문 가판대 (초록 쇠 · 둥근 지붕 · 접은 덧문)
    clear(); kg, kr, pap = paint('kg', '#2a4a3c', .5, .3), paint('kr', '#36584a', .6, .2), paint('pap', '#d8d2c2', .9, 0)
    box(-.9, -.6, 0, .9, .6, 2.1, kg, bevel=.03)
    box(-.8, -.62, .7, .8, -.6, 1.9, pap, bevel=0)
    for k in range(8): box(-.78 + k * .2, -.64, .75 + (k % 3) * .38, -.62 + k * .2, -.62, 1.05 + (k % 3) * .38, paint(f'mag{k}', ['#b33a2e', '#2f5c8f', '#e0b23c', '#3d7a4a'][k % 4], .8, 0), bevel=0)
    box(-1.05, -.8, 2.1, 1.05, .8, 2.22, kr, bevel=.03)
    sphere(Vector((0, 0, 2.22)), .9, kr, .28)
    render_item(items, 'kiosk-0', 112, 128, 56, 100)
    # 네모로 다듬은 가로수 (샹젤리제 플라타너스 · 높은 줄기 위에 상자 꼴로 다듬은 연두 잎)
    for v in range(2):
        clear(); random.seed(40 + v)
        bark, lf, lf2, lf3 = paint('bk', '#6b6458', .9, 0), paint('lf', '#7da244', .85, 0), paint('lf2', '#93b852', .85, 0), paint('lf3', '#5f8634', .85, 0)
        cyl(Vector((0, 0, 1.9)), 'Z', 3.8, .13, bark)
        for k in range(3):
            a0 = k * 2.1 + v
            o = cyl(Vector((math.cos(a0) * .25, math.sin(a0) * .25, 3.7)), 'Z', .8, .06, bark); o.rotation_euler = (math.cos(a0) * .45, math.sin(a0) * .45, 0)
        box(-1.05, -1.05, 3.55, 1.05, 1.05, 5.25, lf3, bevel=.12)
        for k in range(150):
            u = [random.random() - .5 for _ in range(3)]
            ax_ = max(range(3), key=lambda q: abs(u[q])); u[ax_] = .5 if u[ax_] > 0 else -.5
            x, y, z = u[0] * 2.15, u[1] * 2.15, 4.4 + u[2] * 1.75
            sphere(Vector((x, y, z)), .19 + random.random() * .1, (lf, lf2, lf3)[k % 3], .9)
        render_item(items, f'treefr-{v}', 128, 224, 64, 200)
    # 샹젤리제 가로등: 짙은 쇠기둥 위 두 팔과 가운데 · 등 셋 (둘째 그림엔 삼색 깃발)
    for v in range(2):
        clear(); iron, glassl = paint('iron2', '#20282a', .45, .6), paint('lampg2', '#fff0c4', .15, 0, 2.5)
        cyl(Vector((0, 0, .35)), 'Z', .7, .17, iron, 14); cyl(Vector((0, 0, .8)), 'Z', .2, .12, iron, 12)
        cyl(Vector((0, 0, 3.0)), 'Z', 4.6, .06, iron, 10)
        for z in (.95, 2.2, 5.1): cyl(Vector((0, 0, z)), 'Z', .07, .09, iron, 10)
        for sgn in (-1, 1):
            for k in range(8):
                t0, t1 = k / 8, (k + 1) / 8
                p0 = Vector((0, sgn * .55 * t0, 4.9 + math.sin(t0 * math.pi) * .25)); p1 = Vector((0, sgn * .55 * t1, 4.9 + math.sin(t1 * math.pi) * .25))
                d = p1 - p0; o = cyl((p0 + p1) / 2, 'Z', d.length, .03, iron, 6); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        for (x, y) in ((0, -.58), (0, .58), (0, 0)):
            zb = 4.75 if y else 5.25
            box(x - .11, y - .11, zb, x + .11, y + .11, zb + .03, iron, bevel=0)
            box(x - .09, y - .09, zb + .03, x + .09, y + .09, zb + .34, glassl, bevel=0)
            me = bpy.data.meshes.new('lc'); me.from_pydata([Vector((x - .13, y - .13, zb + .34)), Vector((x + .13, y - .13, zb + .34)), Vector((x + .13, y + .13, zb + .34)), Vector((x - .13, y + .13, zb + .34)), Vector((x, y, zb + .52))], [], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [3, 2, 1, 0]]); me.materials.append(iron)
            o = bpy.data.objects.new('lc', me); S.col.objects.link(o)
        if v == 1:   # 세로 삼색 깃발 (파랑 · 하양 · 빨강)
            for k, colr in enumerate(('#24418f', '#f2f0ea', '#c8252e')):
                box(.08, -.42 + k * .28, 2.6, .1, -.14 + k * .28, 4.1, paint(f'tf{k}', colr, .8, 0), bevel=0)
            box(.06, -.44, 4.1, .12, .44, 4.14, iron, bevel=0)
        render_item(items, f'lampce-{v}', 80, 200, 40, 182)
    # 공원 벤치 (짙은 초록 나무 살 · 쇠 다리)
    clear(); wood, leg = paint('bw', '#2f4a36', .7, 0), paint('bl', '#1c1c1c', .5, .5)
    for k in range(4): box(-.85, -.22 + k * .1, .42, .85, -.15 + k * .1, .46, wood, bevel=.01)
    for k in range(3): box(-.85, .2, .55 + k * .14, .85, .24, .64 + k * .14, wood, bevel=.01)
    for x in (-.75, .75):
        box(x - .03, -.24, 0, x + .03, -.18, .44, leg, bevel=0); box(x - .03, .18, 0, x + .03, .24, .96, leg, bevel=0); box(x - .03, -.24, .4, x + .03, .24, .44, leg, bevel=0)
    render_item(items, 'benchfr-0', 96, 72, 48, 52)
    # 카페 테이블 (둥근 대리석 상판 + 등나무 의자 둘)
    clear(); marble, rat, rat2, legs = paint('mb', '#e9e4da', .3, 0), paint('rat', '#a8784a', .8, 0), paint('rat2', '#3b5a8a', .8, 0), paint('lg', '#2a2826', .4, .6)
    cyl(Vector((0, 0, .38)), 'Z', .76, .03, legs, 8); cyl(Vector((0, 0, .77)), 'Z', .03, .3, marble, 16)
    for s in (-1, 1):
        x = s * .55
        box(x - .2, -.2, .42, x + .2, .2, .47, rat2, bevel=.01)
        box(x + s * .18 - .03, -.2, .47, x + s * .18 + .03, .2, .92, rat, bevel=.01)
        for dx in (-.17, .17):
            for dy in (-.17, .17): cyl(Vector((x + dx, dy, .21)), 'Z', .42, .018, rat, 6)
    render_item(items, 'cafetable-0', 80, 72, 40, 52)
    # 불탄 차 · 뒤집힌 차
    clear(); car_shell(seed=3, yaw=.35); render_item(items, 'carburnt-0', 176, 112, 88, 72)
    clear(); car_shell(seed=5, yaw=-1.1); render_item(items, 'carburnt-1', 176, 112, 88, 72)
    # 불탄 스쿠터 더미
    clear(); random.seed(9)
    blk, rim, ash = paint('sb', '#1c1a19', .8, .3), paint('sr', '#3e3b38', .6, .5), paint('sa', '#57524d', .95, 0)
    for k in range(5):
        a = random.random() * math.pi; cx, cy = (random.random() - .5) * 1.4, (random.random() - .5) * 1.0
        objs = [box(-.6, -.1, .2, .6, .1, .32, blk, bevel=.02), cyl(Vector((-.5, 0, .2)), 'Y', .08, .2, rim), cyl(Vector((.5, 0, .2)), 'Y', .08, .2, rim),
                box(.45, -.04, .3, .5, .04, 1.0, blk, bevel=0), box(.42, -.3, .98, .5, .3, 1.02, blk, bevel=0)]
        bpy.context.view_layer.update()
        tilt = random.choice((0, math.pi / 2.3, -math.pi / 2.2))
        for o in objs: o.matrix_world = Matrix.Translation((cx, cy, .12 * k)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ o.matrix_world
    for k in range(10):
        x, y = (random.random() - .5) * 2, (random.random() - .5) * 1.6
        box(x, y, 0, x + .2 + random.random() * .3, y + .15, .04, ash, bevel=0)
    render_item(items, 'scootpile-0', 128, 96, 64, 64)
    # 바리케이드 (쓰레기통 · 나무 팔레트 · 카페 의자 · 공사 울타리)
    clear(); random.seed(13)
    bin_g, wood, fence, ch = paint('bg', '#3f6b45', .6, .1), paint('pw', '#9a7a52', .9, 0), paint('fn', '#c9cbc8', .5, .5), paint('ch', '#2a2a2a', .6, .3)
    cyl(Vector((-.7, 0, .45)), 'Z', .9, .3, bin_g, 14)
    o = cyl(Vector((.1, .1, .3)), 'Z', .9, .3, bin_g, 14); o.rotation_euler = (math.pi / 2, 0, .6)
    for k in range(3):
        box(-1.2 + k * .1, -.5 + k * .05, .1 * k, -.2 + k * .1, .5 + k * .05, .1 * k + .08, wood, bevel=0)
    for x in (-1.3, .8):
        box(x, -.05, 0, x + .7, .05, 1.1, fence, bevel=0)
        for k in range(8): box(x + k * .09, -.06, .05, x + k * .09 + .015, .06, 1.05, ch, bevel=0)
    render_item(items, 'barricade-0', 128, 96, 64, 70)
    S.OUT = OUT0
    pack('frprops', items, 'RGBA')

def bake_frground():
    engine('cycles', 24)
    defs = {'frwalk': ('#c6c3bb', 2.2, .06), 'frroad': ('#5a5958', 9.0, .14), 'frmedian': ('#9d9a92', 3.0, .08)}
    items = []
    for t, (base, scale, ct) in defs.items():
        clear()
        m = color_mat(t, base, 'brick', scale, ct)
        for v in range(4):
            ox = v * 7.3
            box(ox - T * 2, -T * 3, -.3, ox + T * 3, T * 2, 0, m, bevel=0)
            frame(64, 32, 32, 0, Vector((ox, 0, 0)))
            sc.render.filepath = f'{S.TMP}/g-{t}{v}.png'; bpy.ops.render.render(write_still=True)
            rgba = color_decode(f'{S.TMP}/g-{t}{v}.png')
            mask = diamond_mask(); rgba[..., 3] = np.where(mask, 255, 0)
            items.append((f'{t}-{v}', rgba, 32, 0))
            clear()
        print(f'[paris] {t}', flush=True)
    S.OUT = OUT0
    pack('frground', items, 'RGBA')

t0 = time.time()
if 'frground' in WHAT0: bake_frground()
if 'frbld' in WHAT0: bake_frbld()
if 'frprops' in WHAT0: bake_frprops()
print(f'[paris] done {time.time() - t0:.0f}s', flush=True)
