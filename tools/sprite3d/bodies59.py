"""59차 전용 몸: 염소대왕의 몸종 그레테 · 지옥 6층 거울 미궁 · 7층 사슬의 감옥해 사람꼴 몸들.
색은 게임이 입힌다 (구역: 살 1 · 머리 2 · 윗옷 3 · 아래 4 · 신 5 · 눈 6 · 앞치마 7 · 안감·깃 9 · 뼈·흰 것 10 · 빛 12 · 나무 13 · 금속 14 · 어둠 15)."""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth
from dreambodies import rmat, _spine_w, _head_tools, _skirt, _long_hair, _sleeves
from bodies43 import _hold


def _ring(P, c, r, m, n=10, tube=.004, axis='z', scale=1.0):
    """작은 고리 (열쇠 고리 · 족쇄 고리)"""
    for k in range(n):
        a0, a1 = k / n * math.tau, (k + 1) / n * math.tau
        if axis == 'z':
            p0, p1 = c + Vector((math.cos(a0) * r, math.sin(a0) * r, 0)), c + Vector((math.cos(a1) * r, math.sin(a1) * r, 0))
        else:
            p0, p1 = c + Vector((math.cos(a0) * r, 0, math.sin(a0) * r)), c + Vector((math.cos(a1) * r, 0, math.sin(a1) * r))
        limb(P, p0, p1, [(0, tube * scale, tube * scale), (1, tube * scale, tube * scale)], m, None, segs=4, caps=(False, False))


def _chain(P, p0, p1, m, link=.03, r=.007):
    """쇠사슬: 두 점 사이를 엇갈린 고리로 (고리마다 납작한 알)"""
    d = p1 - p0
    n = max(2, int(d.length / link))
    for k in range(n):
        c = p0 + d * ((k + .5) / n)
        rx, ry = (r * 1.6, r * .7) if k % 2 else (r * .7, r * 1.6)
        blob(P, c, (rx, ry, r * 1.9), m, None, segs=6, rings=4)


# ─────────────────────────── 그레테: 염소대왕의 몸종 (젊은 마녀) ───────────────────────────
def grete(self, g):
    """그레테: 젊은 마녀 같은 몸종. 챙 넓고 끝이 꺾인 검은 고깔모자(자줏빛 띠 · 은 버클), 허리까지 내려오는 검붉은 곱슬머리,
    목까지 채운 검은 드레스(바닥까지) 위에 흰 하녀 앞치마 · 흰 깃과 소맷부리, 두 발목엔 사슬로 이은 쇠 족쇄 (왼발에서 끊긴 긴 사슬이 땅에 끌린다).
    구역: 드레스 3 · 치마 4 · 신 5 · 앞치마 7 · 깃·소맷부리 9 · 모자 15 · 모자 띠 12 · 쇠 14 · 머리 2"""
    s, V = self.s, self.V
    dress = rmat('top', .8, .12); skirt = rmat('bottom', .8, .12); apron = rmat('apron', .7, .15); lace = rmat('gown', .7, .15)
    hat = rmat('dark', .75, .12); band = rmat('crest', .5, .35); iron = rmat('metal', .35, .7, .8); hm = rmat('hair', .5, .45)
    sw = _spine_w(s)
    self.legs(g, rmat('dark', .8, .1), rmat('shoe', .45, .45), foot=.82)
    self.torso(g, dress, dress, hem=0)
    self.head(g)
    self.arms(g, dress, 1.92, cuff=True, wide=.92); self.hands(g)
    # 60차: 치마는 종아리까지 — 발목의 족쇄와 사슬이 보이게
    table = [(1.0, .125, .1), (.82, .16, .125), (.56, .195, .15), (.42, .21, .16), (.3, .22, .166)]
    _skirt(self, g, table, skirt)
    # 앞치마: 가슴받이 + 허리에서 무릎 아래까지 (앞쪽 둘레만 덮는 천)
    from dreambodies import arcloft, _interp, gown_w
    P = Part(g + '.apron')
    mid = math.pi / 2
    rings = []
    for z in (1.0, .86, .7, .54, .4):
        rx, ry = _interp(table, z)
        rings.append((V(0, .01, z), (rx + .008) * s, (ry + .01) * s))
    arcloft(P, rings, apron, mid - .9, mid + .9, segs=12)
    ob = finish(P); gw = gown_w(self); bind(ob, self.arm, gw); self.add(g, ob)
    P = Part(g + '.bib')
    rings = []
    for z in (1.33, 1.2, 1.06):
        rx, ry, cy = self.torso_r(z, 1.0, .006)
        rings.append((Vector((0, cy, z * s)), rx, ry))
    arcloft(P, rings, apron, mid - .55, mid + .55, segs=8)
    self.torso_band(P, 1.02, apron, grow=1.03, h=.03, add=.01)   # 허리끈
    blob(P, V(0, .15, 1.02), (.05 * s, .02 * s, .03 * s), apron, None, segs=8, rings=5)   # 뒤의 나비매듭
    ob = finish(P); bind(ob, self.arm, sw); self.add(g, ob)
    # 흰 깃 (둥근 칼라)
    P = Part(g + '.collar')
    limb(P, V(0, .0, 1.42), V(0, .0, 1.5), [(0, .074 * s, .07 * s), (1, .06 * s, .057 * s)], lace, None, segs=14, caps=(False, False))
    for sx in (1, -1):
        blob(P, V(sx * .05, -.09, 1.43), (.05 * s, .02 * s, .03 * s), lace, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.44 * s, 1.5 * s), 'spine': 1 - smooth(co.z, 1.44 * s, 1.5 * s)}); self.add(g, ob)
    # 60차: 두 발목의 쇠 족쇄와 그 사이를 잇는 사슬 (걸을 때 두 발을 따라 늘어졌다 당겨진다) + 왼발에서 뒤로 끌리는 긴 사슬 — 염소대왕이 묶어 둔 몸종
    aL, aR = self.bones['shin.L'][1], self.bones['shin.R'][1]
    for side, ank in (('L', aL), ('R', aR)):
        P = Part(g + '.shackle' + side)
        c = ank + Vector((0, 0, .035 * s))
        _ring(P, c, .066 * s, iron, n=14, tube=.02)
        _ring(P, c + Vector((0, 0, .03 * s)), .064 * s, iron, n=14, tube=.016)
        blob(P, c + Vector((0, -.07 * s, .012 * s)), (.024 * s, .014 * s, .03 * s), iron, None, segs=6, rings=4)   # 자물통
        ob = finish(P); bind(ob, self.arm, rigid('shin.' + side), subsurf=0); self.add(g, ob)
    P = Part(g + '.hobble')
    pL, pR = aL + Vector((0, -.02 * s, .02 * s)), aR + Vector((0, -.02 * s, .02 * s))
    n = 9
    pts = []
    for k in range(n + 1):
        t = k / n
        q = pL.lerp(pR, t)
        q.z -= .04 * s * 4 * t * (1 - t)
        q.y -= .07 * s * 4 * t * (1 - t)
        pts.append(q)
    for q0, q1 in zip(pts, pts[1:]):
        _chain(P, q0, q1, iron, link=.034 * s, r=.016 * s)
    ob = finish(P)
    xl, xr = pL.x, pR.x
    def hob_w(co, xl=xl, xr=xr):
        t = min(1.0, max(0.0, (co.x - xl) / (xr - xl))) if abs(xr - xl) > 1e-6 else .5
        return {'shin.L': 1 - t, 'shin.R': t}
    bind(ob, self.arm, hob_w, subsurf=0); self.add(g, ob)
    # 뒤로 땅에 끌리는 긴 사슬 (끝은 끊겼다)
    P = Part(g + '.tether')
    p0 = aL + Vector((0, .03 * s, .01 * s))
    trail = [p0, p0 + Vector((.02 * s, .1 * s, -.05 * s)), p0 + Vector((.05 * s, .22 * s, -.07 * s)), p0 + Vector((.03 * s, .36 * s, -.075 * s)), p0 + Vector((.07 * s, .48 * s, -.075 * s))]
    for q0, q1 in zip(trail, trail[1:]):
        _chain(P, q0, q1, iron, link=.036 * s, r=.015 * s)
    ob = finish(P); bind(ob, self.arm, rigid('shin.L'), subsurf=0); self.add(g, ob)
    # 머리: 허리까지 오는 곱슬 (긴 머리 틀 + 굵은 웨이브 다발)
    _long_hair(self, g, hm, 1.0, front=True, width=1.06)
    hc0, hs = _head_tools(self)
    P = Part(g + '.curls')
    rnd = random.Random(59)
    for k in range(14):
        a = math.radians(-70 + k * 11)
        x, y = math.sin(a) * .11, .03 + math.cos(a) * .09
        z = rnd.uniform(1.18, 1.46)
        blob(P, V(x, y, z), (.03 * s, .03 * s, .05 * s), hm, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': .5, 'spine': .5}, subsurf=0); self.add(g, ob)
    # 고깔모자: 넓은 챙 + 높이 솟다 뒤로 꺾인 끝 + 자줏빛 띠 · 은 버클
    P = Part(g + '.hat')
    top = hs(V(0, .01, 1.73))
    loft(P, [(top + Vector((0, 0, -.005 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .25 * s, .23 * s),
             (top + Vector((0, 0, .012 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .245 * s, .225 * s)], hat, None, segs=24, caps=(True, True))
    pts = [top + Vector((0, 0, .01 * s)), top + Vector((0, .01 * s, .12 * s)), top + Vector((0, .03 * s, .22 * s)), top + Vector((0, .1 * s, .29 * s)), top + Vector((0, .17 * s, .28 * s))]
    rads = [.105, .08, .05, .025, .01]
    for (p0, p1), (r0, r1) in zip(zip(pts, pts[1:]), zip(rads, rads[1:])):
        limb(P, p0, p1, [(0, r0 * s, r0 * s * .95), (1, r1 * s, r1 * s * .95)], hat, None, segs=14)
    limb(P, top + Vector((0, 0, .02 * s)), top + Vector((0, 0, .045 * s)), [(0, .108 * s, .103 * s), (1, .1 * s, .096 * s)], band, None, segs=16, caps=(False, False))
    blob(P, top + Vector((0, -.105 * s, .032 * s)), (.018 * s, .008 * s, .014 * s), iron, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


# ─────────────────────────── 6층 거울 미궁 ───────────────────────────
def mimic(self, g):
    """모방귀: 얼굴 자리에 매끈한 타원 거울이 박힌 은빛 몸 — 마주 선 이의 모습을 비추며 따라 한다.
    가늘고 긴 팔다리, 허리에 감긴 잿빛 넝마, 손끝은 유리 갈퀴. 구역: 은빛 살 1 · 거울 얼굴 9 · 넝마 3·4 · 갈퀴 12 · 이음 15"""
    s, V = self.s, self.V
    chrome = rmat('skin', .15, .9, .6); glass = rmat('gown', .05, .95, .2); rag = rmat('top', .95, .05); rag2 = rmat('bottom', .95, .05)
    claw = rmat('crest', .1, .9); joint = rmat('dark', .6, .3)
    sw = _spine_w(s)
    self.legs(g, chrome, chrome, foot=.9, sole=False)
    self.torso(g, chrome, chrome, hem=0, grow=.85)
    self.arms(g, None); self.hands(g, chrome)
    self.head(g, face=False)
    P = Part(g + '.rag')
    rnd = random.Random(61)
    for k in range(16):
        a = k / 16 * math.tau
        z = rnd.uniform(.82, 1.02)
        p0 = V(math.cos(a) * .16, math.sin(a) * .12, 1.02)
        p1 = V(math.cos(a) * .19, math.sin(a) * .15, z - rnd.uniform(.08, .22))
        limb(P, p0, p1, [(0, .03 * s, .012 * s), (1, .018 * s, .008 * s)], rag if k % 2 else rag2, None, segs=4)
    ob = finish(P)
    from dreambodies import gown_w
    gw = gown_w(self)
    bind(ob, self.arm, lambda co: gw(co)); self.add(g, ob)
    for k in 'LR':   # 유리 갈퀴 넷
        def claws(P, c, d):
            n = d.normalized()
            for f in range(4):
                b0 = c + n * .04 * s + Vector(((f - 1.5) * .011 * s, -.01 * s, 0))
                limb(P, b0, b0 + n * .085 * s, [(0, .006 * s, .006 * s), (1, .001 * s, .001 * s)], claw, None, segs=4)
        _hold(self, g, k, 'claw', claws)
    P = Part(g + '.face')   # 얼굴 앞의 타원 거울 + 테 (금 간 자국 하나)
    hc0, hs = _head_tools(self)
    blob(P, hs(V(0, -.09, 1.62)), (.078 * s, .02 * s, .1 * s), glass, None, segs=16, rings=10)
    for k in range(18):
        a0, a1 = k / 18 * math.tau, (k + 1) / 18 * math.tau
        limb(P, hs(V(math.cos(a0) * .08, -.098, 1.62 + math.sin(a0) * .102)), hs(V(math.cos(a1) * .08, -.098, 1.62 + math.sin(a1) * .102)),
             [(0, .007 * s, .006 * s), (1, .007 * s, .006 * s)], joint, None, segs=4, caps=(False, False))
    limb(P, hs(V(-.02, -.112, 1.68)), hs(V(.03, -.112, 1.58)), [(0, .002 * s, .002 * s), (1, .002 * s, .002 * s)], joint, None, segs=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def shardknight(self, g):
    """파편기사: 깨진 거울 조각을 비늘처럼 겹쳐 박은 갑옷의 기사. 조각 사이 틈으로 서늘한 빛이 샌다.
    눈구멍 한 줄 뚫린 통투구, 어깨에 삐죽한 거울 파편 견갑, 무릎까지 오는 쇠사슬 자락. 구역: 갑옷 14 · 거울 조각 9 · 틈의 빛 12 · 사슬 자락 4 · 안쪽 3 · 검정 15"""
    s, V = self.s, self.V
    steel = rmat('metal', .35, .7, .85); mirror = rmat('gown', .05, .95, .3); light = rmat('crest', .2, .8); mail = rmat('bottom', .55, .45, .6)
    inner = rmat('top', .8, .1); dark = rmat('dark', .8, .1)
    sw = _spine_w(s)
    self.legs(g, steel, steel, foot=1.05, boot=True)
    self.torso(g, steel, steel, hem=0, grow=1.12)
    self.arms(g, steel, 1.95, cuff=True, wide=1.05); self.hands(g, steel)
    self.head(g, face=False)
    rnd = random.Random(62)
    P = Part(g + '.shards')   # 가슴 · 배의 거울 조각 비늘 (삼각 · 마름모 조각들이 겹친다)
    for i in range(20):
        z = rnd.uniform(1.02, 1.4); a = rnd.uniform(math.radians(-160), math.radians(-20))
        rx, ry, cy = self.torso_r(z, 1.14, .012)
        c = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s))
        sz = rnd.uniform(.032, .05) * s
        blob(P, c, (sz * 1.0, sz * .28, sz * 1.5), mirror if i % 4 else light, None, segs=4, rings=3)
    for z in (1.0, 1.2):
        self.torso_band(P, z, steel, grow=1.16, h=.02, add=.016)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.mail')   # 허리에서 무릎까지 쇠사슬 자락
    loft(P, [(V(0, .01, 1.0), Vector((0, -1, 0)), Vector((1, 0, 0)), .19 * s, .15 * s), (V(0, .01, .62), Vector((0, -1, 0)), Vector((1, 0, 0)), .23 * s, .18 * s)], mail, None, segs=18, caps=(False, False))
    ob = finish(P)
    from dreambodies import gown_w
    bind(ob, self.arm, gown_w(self)); self.add(g, ob)
    for k, sx in (('L', 1), ('R', -1)):   # 거울 파편 견갑 (위로 삐죽 솟은 조각 셋)
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.pauldron.{k}')
        blob(P, sh + Vector((sx * .015 * s, 0, .02 * s)), (.09 * s, .085 * s, .05 * s), steel, None, segs=12, rings=6, cut=lambda co, z0=sh.z - .02 * s: co.z < z0)
        for n in range(3):
            b0 = sh + Vector((sx * (.02 + n * .03) * s, (n - 1) * .03 * s, .05 * s))
            limb(P, b0, b0 + Vector((sx * .03 * s, 0, (.1 - n * .02) * s)), [(0, .016 * s, .006 * s), (1, .001 * s, .001 * s)], mirror, None, segs=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .6, 'spine': .4}, subsurf=0); self.add(g, ob)
    P = Part(g + '.helm')   # 통투구 · 눈구멍 한 줄의 빛 · 정수리 파편 볏
    hc0, hs = _head_tools(self); hk = self.hk
    blob(P, hs(V(0, .0, 1.63)), (.112 * s * hk, .122 * s * hk, .135 * s * hk), steel, None, segs=16, rings=10)
    limb(P, hs(V(-.07, -.117, 1.64)), hs(V(.07, -.117, 1.64)), [(0, .008 * s, .006 * s), (1, .008 * s, .006 * s)], light, None, segs=4)
    for n in range(5):
        b0 = hs(V(0, -.06 + n * .04, 1.74 - abs(n - 2) * .01))
        limb(P, b0, b0 + Vector((0, .01 * s, (.09 - abs(n - 2) * .02) * s)), [(0, .006 * s, .02 * s), (1, .001 * s, .002 * s)], mirror, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def lilmir(self, g):
    """층주 릴미르, 거울 미궁의 여주인: 큰 키, 바닥에 끌리는 드레스는 작은 거울 타일을 비늘처럼 꿰매 붙였다.
    등 뒤로 공작 꼬리처럼 펼쳐진 거울 파편 깃(관 대신), 얼굴은 금 간 도자기 가면 — 가면의 눈구멍마다 다른 눈.
    구역: 드레스 3 · 거울 9 · 테 14 · 가면 10 · 눈 12 · 검정 15 · 손 1"""
    s, V = self.s, self.V
    gown = rmat('top', .7, .2); mirror = rmat('gown', .05, .95, .3); rim = rmat('metal', .25, .75, .9); white = rmat('bandage', .25, .55)
    eye = rmat('crest', .2, .7); dark = rmat('dark', .9, .05)
    rnd = random.Random(63)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .5, .4), foot=1.0)
    skirt_w, rad = self.long_body(g, gown, hem=.04, flare=1.25, grow=1.04, cuff=mirror, sleeve_w=1.1)
    self.head(g, face=False); self.hands(g)
    P = Part(g + '.tiles')
    for i in range(70):   # 드레스 위의 거울 타일 (아래로 갈수록 크게)
        z = rnd.uniform(.08, 1.4); a = rnd.uniform(math.radians(-60), math.radians(240))
        if z > .98:
            rx, ry, cy = self.torso_r(z, 1.06, .006)
        else:
            r0, r1 = rad(z); rx, ry, cy = r0 * s * self.bw + .016, r1 * s + .02, .005 * s
        c = Vector((math.cos(a) * rx, cy - math.sin(a) * ry, z * s))
        sz = (.016 + (1.4 - z) * .012) * s
        blob(P, c, (sz, sz * .3, sz * 1.15), mirror if i % 4 else rim, None, segs=4, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: skirt_w(co) if co.z < 1.0 * s else _spine_w(s)(co), subsurf=0); self.add(g, ob)
    P = Part(g + '.fan')   # 등 뒤로 펼친 거울 파편 깃 (어깨 위에서 부채꼴로)
    base = V(0, .1, 1.42)
    for i in range(11):
        a = math.radians(-75 + i * 15)
        tip = base + Vector((math.sin(a) * .34 * s, .08 * s, math.cos(a) * .36 * s))
        limb(P, base, tip, [(0, .012 * s, .006 * s), (.7, .034 * s, .006 * s), (1, .002 * s, .002 * s)], mirror if i % 2 else rim, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.face')
    hc0, hs = _head_tools(self); hk = self.hk
    blob(P, hs(V(0, .02, 1.63)), (.104 * s * hk, .112 * s * hk, .13 * s * hk), dark, None, segs=14, rings=10, cut=lambda co: co.y < -.04 * s * hk)
    blob(P, hs(V(0, -.096, 1.615)), (.084 * s, .03 * s, .104 * s), white, None, segs=14, rings=10)
    for sx, zz in ((1, 1.64), (-1, 1.64), (.0, 1.68)):   # 가면의 눈 셋 (가운데 하나는 이마에)
        blob(P, hs(V(sx * .033, -.124, zz)), (.013 * s, .006 * s, .009 * s), eye, None, segs=8, rings=4)
    limb(P, hs(V(.025, -.127, 1.7)), hs(V(.045, -.126, 1.58)), [(0, .003 * s, .002 * s), (1, .003 * s, .002 * s)], dark, None, segs=3)   # 금
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def iren(self, g):
    """필드 보스 이렌, 거울의 쌍생자: 온몸이 수정 결정으로 된 사람 — 결정면이 빛을 꺾는다. 얼굴엔 매끈한 은빛 가면.
    가슴 한가운데 금 간 자리(본체의 표시), 어깨·팔꿈치·무릎에서 결정 가시가 돋는다. 구역: 결정 1 · 결정 면 9 · 은빛 가면 14 · 빛 12 · 어둠 15"""
    s, V = self.s, self.V
    crys = rmat('skin', .08, .9, .1); face = rmat('gown', .05, .95, .4); silver = rmat('metal', .15, .85, .95); light = rmat('crest', .15, .85)
    dark = rmat('dark', .7, .2)
    self.legs(g, crys, crys, foot=.95, sole=False)
    self.torso(g, crys, crys, hem=0, grow=.95)
    self.arms(g, None); self.hands(g, crys)
    self.head(g, face=False)
    rnd = random.Random(64)
    P = Part(g + '.facets')
    for i in range(36):   # 몸통 결정면 (납작한 마름모들)
        z = rnd.uniform(1.0, 1.42); a = rnd.uniform(0, math.tau)
        rx, ry, cy = self.torso_r(z, .98, .006)
        c = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s))
        blob(P, c, (.036 * s, .012 * s, .044 * s), face, None, segs=4, rings=3)
    for k in range(5):   # 가슴의 금 (빛이 새는 갈라진 줄)
        blob(P, V(-.02 + k * .01, -.14, 1.36 - k * .04), (.012 * s, .01 * s, .026 * s), light, None, segs=4, rings=3)
    for k in range(7):   # 등에서 솟은 결정 덩이
        a = math.radians(-60 + k * 20)
        b0 = V(math.sin(a) * .08, .12, 1.3 + abs(k - 3) * -.02)
        limb(P, b0, b0 + Vector((math.sin(a) * .08 * s, .1 * s, (.22 - abs(k - 3) * .04) * s)), [(0, .03 * s, .026 * s), (1, .002 * s, .002 * s)], face, None, segs=5)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    for k, sx in (('L', 1), ('R', -1)):   # 어깨 · 팔꿈치 결정 가시
        P = Part(f'{g}.spikes.{k}')
        sh, el = self.bones['upper_arm.' + k][0], self.bones['upper_arm.' + k][1]
        for p, n in ((sh, 3), (el, 2)):
            for m in range(n):
                limb(P, p, p + Vector((sx * (.04 + m * .02) * s, (m - 1) * .03 * s, (.08 - m * .02) * s)), [(0, .014 * s, .014 * s), (1, .001 * s, .001 * s)], face, None, segs=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: 1.0}, subsurf=0); self.add(g, ob)
        P = Part(f'{g}.knee.{k}')
        kn = self.bones['thigh.' + k][1]
        limb(P, kn, kn + Vector((sx * .02 * s, -.06 * s, .05 * s)), [(0, .016 * s, .016 * s), (1, .001 * s, .001 * s)], face, None, segs=4)
        ob = finish(P); bind(ob, self.arm, rigid('shin.' + k), subsurf=0); self.add(g, ob)
    P = Part(g + '.mask')
    hc0, hs = _head_tools(self)
    blob(P, hs(V(0, -.094, 1.62)), (.086 * s, .032 * s, .108 * s), silver, None, segs=14, rings=10)
    for sx in (1, -1):
        blob(P, hs(V(sx * .033, -.124, 1.638)), (.014 * s, .005 * s, .006 * s), dark, None, segs=8, rings=4)
    for n in range(5):   # 정수리 결정 관
        b0 = hs(V((n - 2) * .03, .0, 1.73))
        limb(P, b0, b0 + Vector(((n - 2) * .02 * s, 0, (.1 - abs(n - 2) * .025) * s)), [(0, .014 * s, .012 * s), (1, .001 * s, .001 * s)], face, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


# ─────────────────────────── 7층 사슬의 감옥해 ───────────────────────────
def _helix(P, a, b, r, turns, m, link=.03, lr=.009, ph=0.0, rf=None):
    """198차: 두 점(뼈) 둘레를 감아 도는 쇠사슬 — 엇갈린 고리를 나선을 따라 (rf: 앞뒤 반지름이 다르면)"""
    ax = (b - a); L = ax.length
    if L < 1e-6: return
    ax = ax / L
    ref = Vector((0, -1, 0)) if abs(ax.dot(Vector((0, -1, 0)))) < .9 else Vector((1, 0, 0))
    u = (ref - ax * ax.dot(ref)).normalized(); v = ax.cross(u).normalized()
    rf = rf or r
    n = max(4, int(turns * math.tau * max(r, rf) / link))
    for k in range(n):
        t = (k + .5) / n
        th = ph + t * turns * math.tau
        c = a + ax * (L * t) + u * (math.sin(th) * rf) + v * (math.cos(th) * r)
        rx, ry = (lr * 1.6, lr * .7) if k % 2 else (lr * .7, lr * 1.6)
        blob(P, c, (rx, ry, lr * 1.9), m, None, segs=6, rings=4)


def chainfiend(self, g):
    """198차 사슬귀: 사슬에 묶인 채 죽어 사슬과 한 몸이 된 죄수 — 이제는 온몸이 사슬에 칭칭 감겼다.
    몸통은 목부터 허리까지 나선으로 감긴 굵은 사슬, 팔 · 다리마다 감아 오른 사슬, 얼굴은 눈을 가린 사슬 두 바퀴와 입을 막은 가죽띠,
    목엔 쇠고리 · 가슴엔 커다란 자물쇠. 감긴 틈으로만 잿빛 살이 보인다. 두 손목의 쇠고랑에서 끊긴 사슬과 쇠공이 늘어진다.
    구역: 살 1 · 사슬 14 · 넝마 4 · 가죽 13 · 눈 12 · 어둠 15"""
    s, V = self.s, self.V
    flesh = rmat('skin', .85, .1); iron = rmat('metal', .45, .6, .8); rag = rmat('bottom', .95, .05); leather = rmat('wood', .7, .2)
    eye = rmat('crest', .2, .7); dark = rmat('dark', .9, .05)
    sw = _spine_w(s)
    self.legs(g, rag, dark, foot=.9, bare_below=flesh)
    self.torso(g, flesh, rag, hem=1.0, grow=.86)
    self.arms(g, None); self.hands(g)
    self.head(g, face=False)
    B = self.bones
    # 몸통: 목밑에서 허리까지 나선 (몸통 둘레를 따라 — 앞뒤 반지름이 다르다)
    P = Part(g + '.chains')
    n_ = 120
    for k in range(n_):
        t = (k + .5) / n_
        z = 1.42 - .44 * t
        th = t * 4.6 * math.tau
        rx, ry, cy = self.torso_r(z, .92, .006)
        c = Vector((math.cos(th) * (rx + .01), cy + math.sin(th) * (ry + .01), z * s))
        lr = .017 * s
        rr = (lr * 1.6, lr * .7) if k % 2 else (lr * .7, lr * 1.6)
        blob(P, c, (rr[0], rr[1], lr * 1.9), iron, None, segs=6, rings=4)
    for k in range(10):   # 목의 쇠고리
        a = k / 10 * math.tau
        blob(P, V(math.cos(a) * .065, math.sin(a) * .06, 1.43), (.016 * s, .016 * s, .02 * s), iron, None, segs=6, rings=4)
    lk = V(0, -.175, 1.2)   # 가슴의 큰 자물쇠
    limb(P, lk + Vector((0, 0, -.055 * s)), lk + Vector((0, 0, .055 * s)), [(0, .07 * s, .03 * s), (1, .07 * s, .03 * s)], iron, None, segs=8)
    blob(P, lk + Vector((0, -.022 * s, 0)), (.008 * s, .004 * s, .014 * s), dark, None, segs=6, rings=4)
    for k in range(7):   # 자물쇠 고리
        a = k / 6 * math.pi
        blob(P, lk + Vector((math.cos(a) * .045 * s, 0, .07 * s + math.sin(a) * .04 * s)), (.012 * s, .012 * s, .012 * s), iron, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 팔 · 다리: 뼈마다 감아 오른 사슬 (뼈에 붙어 함께 움직인다)
    for k in 'LR':
        for bn, r, turns, ph in ((f'upper_arm.{k}', .052, 3.2, 0.0), (f'forearm.{k}', .045, 3.0, 1.3), (f'thigh.{k}', .072, 4.0, .4), (f'shin.{k}', .056, 4.2, 2.1)):
            a, b = B[bn][0], B[bn][1]
            P = Part(f'{g}.wrap.{bn}')
            _helix(P, a, b, (r + .006) * s, turns, iron, link=.036 * s, lr=.0145 * s, ph=ph)
            ob = finish(P); bind(ob, self.arm, rigid(bn), subsurf=0); self.add(g, ob)
    for k in 'LR':   # 손목 쇠고랑 + 늘어진 사슬
        def cuff(P, c, d, k=k):
            n = d.normalized()
            w0 = c - n * .05 * s
            _ring(P, w0, .042 * s, iron, n=10, tube=.014)
            _chain(P, w0 + Vector((0, 0, -.02 * s)), w0 + Vector((0, .05 * s, -.42 * s)), iron, link=.034 * s, r=.012 * s)
            blob(P, w0 + Vector((0, .05 * s, -.46 * s)), (.04 * s, .04 * s, .04 * s), iron, None, segs=10, rings=7)   # 끝의 쇠공
        _hold(self, g, k, 'cuff', cuff)
    P = Part(g + '.face')
    hc0, hs = _head_tools(self)
    for sx in (1, -1):   # 사슬 틈으로 새는 눈빛
        blob(P, hs(V(sx * .033, -.104, 1.615)), (.01 * s, .005 * s, .005 * s), eye, None, segs=8, rings=4)
    for zz, rr in ((1.645, 1.0), (1.69, .96)):   # 눈을 가린 사슬 두 바퀴
        for k in range(16):
            a = k / 16 * math.tau
            blob(P, hs(V(math.cos(a) * .112 * rr, math.sin(a) * .124 * rr - .006, zz)), (.016 * s, .016 * s, .019 * s) if k % 2 else (.02 * s, .014 * s, .015 * s), iron, None, segs=6, rings=4)
    limb(P, hs(V(-.095, -.02, 1.57)), hs(V(0, -.112, 1.57)), [(0, .022 * s, .012 * s), (1, .022 * s, .012 * s)], leather, None, segs=6)   # 입을 막은 가죽띠
    limb(P, hs(V(0, -.112, 1.57)), hs(V(.095, -.02, 1.57)), [(0, .022 * s, .012 * s), (1, .022 * s, .012 * s)], leather, None, segs=6)
    for k in range(5):
        blob(P, hs(V(-.04 + k * .02, -.112, 1.57)), (.003 * s, .003 * s, .012 * s), dark, None, segs=4, rings=3)   # 꿰맨 실
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)

def drowned(self, g):
    """익사망령: 감옥섬 사이 검은 바다에 빠져 죽은 죄수 — 불어 터진 푸른 잿빛 몸, 젖어 들러붙은 넝마,
    머리칼과 어깨에서 늘어진 검은 해초, 눈 대신 물이 고인 빛. 구역: 살 1 · 넝마 3·4 · 해초 2 · 눈 12 · 따개비 10 · 어둠 15"""
    s, V = self.s, self.V
    flesh = rmat('skin', .35, .45); rag = rmat('top', .5, .35); rag2 = rmat('bottom', .5, .35); weed = rmat('hair', .45, .4)
    eye = rmat('crest', .15, .8); shell = rmat('bandage', .7, .2)
    sw = _spine_w(s)
    self.legs(g, rag2, flesh, foot=1.0, bare_below=flesh)
    self.torso(g, rag, rag2, hem=1.0, grow=1.18)
    self.arms(g, rag, .6, wide=1.15); self.hands(g)
    self.head(g, face=False)
    rnd = random.Random(71)
    P = Part(g + '.weed')
    blob(P, V(0, .02, 1.68), (.1 * s, .112 * s, .09 * s), weed, None, segs=12, rings=8, cut=lambda co: co.z < 1.6 * s or co.y < -.07 * s)   # 머리에 엉긴 해초
    for k in range(26):   # 어깨 · 머리에서 늘어진 해초
        a = rnd.uniform(0, math.tau)
        z0 = rnd.uniform(1.35, 1.72)
        r = .14 if z0 < 1.5 else .1
        p0 = V(math.cos(a) * r, math.sin(a) * r * .85, z0)
        p1 = p0 + Vector((0, 0, -rnd.uniform(.3, .65) * s)) + Vector((math.cos(a) * .04 * s, math.sin(a) * .04 * s, 0))
        limb(P, p0, p1, [(0, .022 * s, .008 * s), (.5, .018 * s, .007 * s), (1, .006 * s, .003 * s)], weed, None, segs=5)
    for k in range(10):   # 몸통 따개비
        z = rnd.uniform(1.05, 1.38); a = rnd.uniform(0, math.tau)
        rx, ry, cy = self.torso_r(z, 1.2, .01)
        blob(P, Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s)), (.014 * s, .014 * s, .01 * s), shell, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': .4, 'spine': .6} if co.z > 1.45 * s else sw(co), subsurf=0); self.add(g, ob)
    P = Part(g + '.face')
    hc0, hs = _head_tools(self)
    for sx in (1, -1):
        blob(P, hs(V(sx * .034, -.098, 1.63)), (.016 * s, .007 * s, .012 * s), eye, None, segs=8, rings=4)
    blob(P, hs(V(0, -.1, 1.56)), (.022 * s, .006 * s, .016 * s), rmat('dark', .9, .05), None, segs=8, rings=4)   # 벌어진 입
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def jailer(self, g):
    """검은 간수: 감옥섬의 간수 — 발목까지 오는 검은 제복 외투, 얼굴을 가린 쇠 그물 투구(챙 달린),
    허리에 주렁주렁 매단 큰 열쇠 꾸러미, 가죽 장갑, 긴 쇠꼬챙이 창. 구역: 외투 3 · 바지 4 · 신 5 · 투구 14 · 그물 15 · 열쇠 12 · 가죽 13 · 단추 9"""
    s, V = self.s, self.V
    coat = rmat('top', .85, .08); iron = rmat('metal', .4, .6, .85); keys = rmat('crest', .3, .7, .7); leather = rmat('wood', .6, .25)
    btn = rmat('gown', .3, .6, .8); dark = rmat('dark', .9, .05)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .5, .4), foot=1.05, boot=True)
    skirt_w, rad = self.long_body(g, coat, hem=.1, flare=.75, grow=1.08, cuff=leather, sleeve_w=1.02)
    self.head(g, face=False); self.hands(g, leather)
    P = Part(g + '.belt')
    self.torso_band(P, 1.0, leather, grow=1.12, h=.035, add=.016)
    for k in range(5):
        blob(P, V(0, -.155 + k * .002, 1.38 - k * .07), (.01 * s, .005 * s, .01 * s), btn, None, segs=6, rings=4)
    ring_c = V(.15, -.08, .96)
    _ring(P, ring_c, .05 * s, keys, n=12, tube=.006, axis='x')
    for k in range(7):   # 열쇠 꾸러미
        a = math.radians(-60 + k * 20)
        p0 = ring_c + Vector((0, math.sin(a) * .03 * s, -.04 * s))
        p1 = p0 + Vector((math.sin(a) * .02 * s, math.sin(a) * .03 * s, -.1 * s))
        limb(P, p0, p1, [(0, .006 * s, .004 * s), (1, .006 * s, .004 * s)], keys, None, segs=4)
        blob(P, p1, (.012 * s, .004 * s, .016 * s), keys, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: skirt_w(co) if co.z < 1.0 * s else _spine_w(s)(co), subsurf=0); self.add(g, ob)
    P = Part(g + '.helm')   # 쇠 투구 + 얼굴 앞 그물 + 챙
    hc0, hs = _head_tools(self); hk = self.hk
    blob(P, hs(V(0, .01, 1.66)), (.108 * s * hk, .118 * s * hk, .1 * s * hk), iron, None, segs=16, rings=9, cut=lambda co: co.z < (1.6 + (hk - 1) * .1) * s)
    loft(P, [(hs(V(0, -.02, 1.6)), Vector((0, -1, 0)), Vector((1, 0, 0)), .14 * s * hk, .15 * s * hk), (hs(V(0, -.03, 1.61)), Vector((0, -1, 0)), Vector((1, 0, 0)), .138 * s * hk, .148 * s * hk)], iron, None, segs=18, caps=(True, True))
    for k in range(7):
        x = -.06 + k * .02
        limb(P, hs(V(x, -.112, 1.6)), hs(V(x, -.108, 1.5)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
    for z in (1.58, 1.54, 1.51):
        limb(P, hs(V(-.065, -.112, z)), hs(V(.065, -.112, z)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def dorkain(self, g):
    """층주 도르카인, 감옥해의 옥사장: 거구. 따개비와 녹이 엉겨 붙은 판금 갑옷, 머리는 쇠 새장 안에 갇혔다(새장 너머로 붉은 눈),
    어깨에서 등으로 닻사슬을 두르고, 배꼽에 큰 자물쇠. 구역: 갑옷 14 · 녹 13 · 따개비 10 · 사슬 9 · 새장 15 · 눈 12 · 살 1 · 넝마 4"""
    s, V = self.s, self.V
    plate = rmat('metal', .55, .5, .75); rust = rmat('wood', .8, .15); shell = rmat('bandage', .7, .2); chainm = rmat('gown', .45, .6, .85)
    cage = rmat('dark', .5, .4, .6); eye = rmat('crest', .15, .85); rag = rmat('bottom', .9, .05)
    rnd = random.Random(73)
    sw = _spine_w(s)
    self.legs(g, plate, plate, foot=1.15, boot=True)
    self.torso(g, plate, plate, hem=0, grow=1.12)
    self.arms(g, plate, 1.95, cuff=True, wide=.95); self.hands(g, plate)
    self.head(g, face=False)
    for k, sx in (('L', 1), ('R', -1)):   # 겹친 판금 견갑 (모난 판 셋)
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.pauldron.{k}')
        for n in range(3):
            limb(P, sh + Vector((sx * (.0 + n * .02) * s, -.08 * s, (.06 - n * .045) * s)), sh + Vector((sx * (.0 + n * .02) * s, .08 * s, (.06 - n * .045) * s)),
                 [(0, (.12 - n * .012) * s, .05 * s), (1, (.12 - n * .012) * s, .05 * s)], plate if n % 2 == 0 else rust, None, segs=6)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .55, 'spine': .45}, subsurf=0); self.add(g, ob)
    P = Part(g + '.crust')
    limb(P, V(0, -.2, 1.42), V(0, -.22, 1.04), [(0, .03 * s, .02 * s), (1, .03 * s, .02 * s)], plate, None, segs=6)   # 가슴판의 세로 등줄
    for i in range(30):   # 녹 얼룩과 따개비
        z = rnd.uniform(1.0, 1.42); a = rnd.uniform(0, math.tau)
        rx, ry, cy = self.torso_r(z, 1.22, .01)
        c = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s))
        if i % 3: blob(P, c, (.026 * s, .01 * s, .02 * s), rust, None, segs=6, rings=4)
        else: blob(P, c, (.016 * s, .016 * s, .012 * s), shell, None, segs=6, rings=4)
    blob(P, V(0, -.19, 1.08), (.06 * s, .03 * s, .07 * s), plate, None, segs=10, rings=6)   # 배꼽의 큰 자물쇠
    _ring(P, V(0, -.19, 1.16), .035 * s, chainm, n=10, tube=.01, axis='x')
    for z in (1.0, 1.24):
        self.torso_band(P, z, rust, grow=1.26, h=.03, add=.02)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.anchorchain')   # 어깨에서 등으로 두른 닻사슬
    for (x0, y0, z0), (x1, y1, z1) in (((.2, -.05, 1.42), (-.18, .16, 1.04)), ((-.2, -.05, 1.42), (-.12, .18, 1.0))):
        _chain(P, V(x0, y0, z0), V(x1, y1, z1), chainm, link=.04 * s, r=.012 * s)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.skirt')   # 무릎까지 늘어진 녹슨 쇠 비늘 자락
    loft(P, [(V(0, .01, 1.0), Vector((0, -1, 0)), Vector((1, 0, 0)), .24 * s, .19 * s), (V(0, .01, .58), Vector((0, -1, 0)), Vector((1, 0, 0)), .28 * s, .22 * s)], rag, None, segs=18, caps=(False, False))
    ob = finish(P)
    from dreambodies import gown_w
    bind(ob, self.arm, gown_w(self)); self.add(g, ob)
    P = Part(g + '.cage')   # 머리를 가둔 새장: 세로 쇠살 + 고리 둘 + 꼭대기 고리
    hc0, hs = _head_tools(self); hk = self.hk
    blob(P, hs(V(0, .0, 1.62)), (.09 * s * hk, .1 * s * hk, .115 * s * hk), rmat('skin', .9, .05), None, segs=12, rings=8)
    for sx in (1, -1):
        blob(P, hs(V(sx * .034, -.094, 1.64)), (.014 * s, .006 * s, .009 * s), eye, None, segs=8, rings=4)
    c0 = hs(V(0, 0, 1.5)); c1 = hs(V(0, 0, 1.82))
    for k in range(12):
        a = k / 12 * math.tau
        p0 = c0 + Vector((math.cos(a) * .15 * s, math.sin(a) * .15 * s, 0))
        p1 = c0 + Vector((math.cos(a) * .15 * s, math.sin(a) * .15 * s, .24 * s))
        limb(P, p0, p1, [(0, .006 * s, .006 * s), (1, .006 * s, .006 * s)], cage, None, segs=3)
        limb(P, p1, c1, [(0, .006 * s, .006 * s), (1, .004 * s, .004 * s)], cage, None, segs=3)
    for z in (0.0, .12, .24):
        _ring(P, c0 + Vector((0, 0, z * s)), .15 * s, cage, n=16, tube=.006)
    _ring(P, c1 + Vector((0, 0, .03 * s)), .03 * s, cage, n=8, tube=.006, axis='x')
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def clavis(self, g):
    """열쇠공 클라비스: 허리 굽은 노인. 몸 전체에 수백 개의 열쇠를 매달고 다닌다 — 가죽 앞치마 · 조끼 · 어깨 · 허리띠에 주렁주렁.
    성긴 흰머리와 긴 흰 수염, 코끝의 동그란 확대경, 오른쪽 발목엔 끝내 열지 못한 녹슨 족쇄. 구역: 셔츠 3 · 바지 4 · 신 5 · 앞치마 7 · 열쇠 12 · 쇠 14 · 머리 2 · 확대경 9"""
    s, V = self.s, self.V
    shirt = rmat('top', .85, .08); apron = rmat('apron', .7, .2); keys = rmat('crest', .3, .7, .75); iron = rmat('metal', .55, .45, .7)
    hm = rmat('hair', .7, .2); lens = rmat('gown', .05, .9, .3)
    rnd = random.Random(77)
    sw = _spine_w(s)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .6, .3), foot=.95)
    self.torso(g, shirt, shirt, hem=0, grow=.98)
    self.head(g)
    self.arms(g, shirt, 1.6, cuff=True, wide=1.0); self.hands(g)
    P = Part(g + '.apron')
    loft(P, [(V(0, -.135, 1.36), Vector((0, -1, 0)), Vector((1, 0, 0)), .085 * s, .01 * s), (V(0, -.165, 1.0), Vector((0, -1, 0)), Vector((1, 0, 0)), .12 * s, .012 * s),
             (V(0, -.17, .58), Vector((0, -1, 0)), Vector((1, 0, 0)), .14 * s, .012 * s)], apron, None, segs=10, caps=(True, True))
    self.torso_band(P, 1.0, iron, grow=1.1, h=.03, add=.014)
    for i in range(90):   # 수백 개의 열쇠 (앞치마 · 어깨 · 허리띠 · 등)
        z = rnd.uniform(.6, 1.42); a = rnd.uniform(0, math.tau)
        if z > .98:
            rx, ry, cy = self.torso_r(z, 1.04, .012)
        else:
            rx, ry, cy = .15 * s, .13 * s, .0
        c = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s))
        dz = rnd.uniform(.05, .085) * s
        limb(P, c, c + Vector((0, 0, -dz)), [(0, .007 * s, .005 * s), (1, .007 * s, .005 * s)], keys if i % 5 else iron, None, segs=3)
        blob(P, c + Vector((0, 0, .01 * s)), (.014 * s, .005 * s, .014 * s), keys, None, segs=6, rings=4)
        blob(P, c + Vector((.008 * s, 0, -dz * .8)), (.01 * s, .004 * s, .005 * s), keys, None, segs=4, rings=3)   # 열쇠 이
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.shackle')   # 오른 발목의 녹슨 족쇄
    ank = self.bones['shin.R'][1]
    _ring(P, ank + Vector((0, 0, .03 * s)), .05 * s, iron, n=12, tube=.01)
    blob(P, ank + Vector((-.05 * s, -.02 * s, .02 * s)), (.022 * s, .012 * s, .028 * s), iron, None, segs=6, rings=4)   # 자물쇠
    ob = finish(P); bind(ob, self.arm, rigid('shin.R'), subsurf=0); self.add(g, ob)
    P = Part(g + '.beard')
    hc0, hs = _head_tools(self)
    blob(P, hs(V(0, .01, 1.66)), (.098 * s, .108 * s, .1 * s), hm, None, segs=14, rings=9, cut=lambda co: co.y < -.05 * s or co.z < 1.6 * s)
    loft(P, [(hs(V(0, -.09, 1.56)), Vector((0, -1, 0)), Vector((1, 0, 0)), .06 * s, .03 * s), (hs(V(0, -.11, 1.42)), Vector((0, -1, 0)), Vector((1, 0, 0)), .045 * s, .025 * s),
             (hs(V(0, -.12, 1.3)), Vector((0, -1, 0)), Vector((1, 0, 0)), .012 * s, .01 * s)], hm, None, segs=12, caps=(False, True))
    for sx in (1, -1):
        blob(P, hs(V(sx * .034, -.106, 1.625)), (.02 * s, .006 * s, .02 * s), lens, None, segs=8, rings=5)   # 동그란 안경
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


NEW59 = {'grete': grete, 'mimic': mimic, 'shardknight': shardknight, 'lilmir': lilmir, 'iren': iren,
         'chainfiend': chainfiend, 'drowned': drowned, 'jailer': jailer, 'dorkain': dorkain, 'clavis': clavis}
