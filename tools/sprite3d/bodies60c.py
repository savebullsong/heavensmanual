"""60차 3단계: 지옥 10~13층과 그곳의 이들의 3D 몸.
10층 부패의 궁정: 검은 시종(bs) · 타락기사(fk) · 층주 모르비아(mo) · 고물 수집가 몰로(ml) · 악마 상인(dv)
11층 무명의 서고: 종이망령(pw) · 백지귀(bf) · 기억수집가(me) · 층주 에노크라(en) · 무명의 기록관(nm)
12층 왕관 없는 황궁: 철면병(im) · 지배귀(dm) · 황궁거인(pg) · 층주 타나토르(tn) · 깃발 제작자 레갈(rg)
13층 심연의 옥좌: 공허거인(vd) · 층주 무형왕(fl) · 별을 세는 자(sc)
(부패충은 bakearach.py · 무형귀는 다른 괴물의 몸을 빌려 모습이 바뀌고 · 심연의 그림자는 상대의 모습을 흡수한다)"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth
from dreambodies import rmat, _spine_w, _head_tools, _skirt, _long_hair, arcloft
from bodies59 import _ring, _chain


def _crown(P, c, s, m, spikes=7, r=.085, h=.05, gem=None):
    """둥근 관: 테 + 뾰족한 가지 (gem이 있으면 가지 끝에 알)"""
    limb(P, c, c + Vector((0, 0, .02 * s)), [(0, r * s, r * s), (1, r * s, r * s)], m, None, segs=18, caps=(False, False))
    for k in range(spikes):
        a = k / spikes * math.tau
        b = c + Vector((math.cos(a) * r * s, math.sin(a) * r * s, .015 * s))
        limb(P, b, b + Vector((0, 0, h * s)), [(0, .014 * s, .01 * s), (1, .002 * s, .002 * s)], m, None, segs=4)
        if gem is not None:
            blob(P, b + Vector((0, 0, h * s)), (.007 * s, .007 * s, .007 * s), gem, None, segs=5, rings=4)


def _head_on(self, P, g, w=None):
    ob = finish(P); bind(ob, self.arm, w or (lambda co: {'head': 1.0}), subsurf=0); self.add(g, ob)


def _spine_on(self, P, g):
    ob = finish(P); bind(ob, self.arm, _spine_w(self.s), subsurf=0); self.add(g, ob)


def _hips_on(self, P, g):
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def _cape(self, g, m, top=1.42, bot=.3, w0=.17, w1=.24, rag=6, name='cape'):
    """등 뒤 망토 (끝이 찢어져 들쭉날쭉)"""
    s, V = self.s, self.V
    P = Part(f'{g}.{name}')
    zs = [top, top - (top - bot) * .25, top - (top - bot) * .55, top - (top - bot) * .8, bot]
    rings = [(V(0, .12 + (top - z) * .06, z), (w0 + (w1 - w0) * k / 4) * s, .05 * s) for k, z in enumerate(zs)]
    arcloft(P, rings, m, -math.pi / 2 - 1.1, -math.pi / 2 + 1.1, segs=12)
    for k in range(rag):
        x = -w1 * .8 + k * (w1 * 1.6 / max(1, rag - 1))
        limb(P, V(x, .12 + (top - bot) * .06 + .02, bot + .02), V(x + .01, .15 + (top - bot) * .06, bot - .1 - (k % 2) * .06), [(0, .03 * s, .01 * s), (1, .006 * s, .004 * s)], m, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': smooth(co.z, .9 * s, 1.3 * s), 'hips': 1 - smooth(co.z, .9 * s, 1.3 * s)}, subsurf=0); self.add(g, ob)


# ─────────────────────────── 10층 부패의 궁정 ───────────────────────────
def blackservant(self, g):
    """검은 시종: 연회장의 시중을 드는 키 크고 마른 집사 — 검은 연미복(제비꼬리가 무릎까지), 흰 장갑, 얼굴 대신 매끈한 흰 탈(입을 꿰맨 자국),
    왼손엔 은 쟁반과 둥근 뚜껑(뚜껑 틈으로 썩은 것이 넘친다). 고기 써는 칼. 구역: 연미복 3 · 바지 4 · 신 5 · 장갑·셔츠 10 · 탈 9 · 꿰맨 실 15 · 은 14 · 썩은 것 7"""
    s, V = self.s, self.V
    coat = rmat('top', .55, .3); glove = rmat('bandage', .6, .2); mask = rmat('gown', .35, .4); thread = rmat('dark', .6, .2)
    silver = rmat('metal', .3, .7, .9); rot = rmat('apron', .8, .15)
    sw = _spine_w(s)
    self.legs(g, rmat('bottom', .6, .25), rmat('shoe', .2, .7), foot=1.02)
    self.torso(g, coat, coat, hem=0, grow=.95)
    self.head(g, face=False)
    self.arms(g, coat, 1.96, cuff=glove, wide=.9); self.hands(g, glove)
    hc0, hs = _head_tools(self)
    P = Part(g + '.mask')
    blob(P, hs(V(0, -.02, 1.62)), (.09 * s, .1 * s, .11 * s), mask, None, segs=16, rings=10)
    for k in range(7):   # 꿰맨 입
        x = (-.03 + k * .01) * s
        limb(P, hs(V(0, -.105, 1.565)) + Vector((x, 0, .008 * s)), hs(V(0, -.105, 1.565)) + Vector((x, 0, -.008 * s)), [(0, .0025 * s, .0025 * s), (1, .0025 * s, .0025 * s)], thread, None, segs=3)
    limb(P, hs(V(-.035, -.104, 1.565)), hs(V(.035, -.104, 1.565)), [(0, .002 * s, .002 * s), (1, .002 * s, .002 * s)], thread, None, segs=3)
    for sx in (1, -1):   # 눈 대신 가는 틈
        limb(P, hs(V(sx * .02, -.104, 1.63)), hs(V(sx * .05, -.1, 1.635)), [(0, .003 * s, .002 * s), (1, .003 * s, .002 * s)], thread, None, segs=3)
    blob(P, hs(V(0, .0, 1.68)), (.093 * s, .1 * s, .06 * s), rmat('hair', .3, .6), None, segs=14, rings=8, cut=lambda co: co.z < 1.66 * s)   # 기름 바른 검은 머리
    _head_on(self, P, g)
    P = Part(g + '.shirt')   # 흰 셔츠 앞섶 · 나비 넥타이
    rings = []
    for z in (1.42, 1.3, 1.15):
        rx, ry, cy = self.torso_r(z, .96, .004)
        rings.append((Vector((0, cy - ry * .9, z * s)), .045 * s, .01 * s))
    loft(P, [(c, Vector((0, -1, 0)), Vector((1, 0, 0)), a, b) for c, a, b in rings], glove, None, segs=8)
    for sx in (1, -1):
        blob(P, V(sx * .025, -.12, 1.41), (.025 * s, .012 * s, .015 * s), thread, None, segs=6, rings=4)
    _spine_on(self, P, g)
    P = Part(g + '.tails')   # 제비꼬리 (엉덩이에서 무릎까지 둘로 갈라진)
    for sx in (1, -1):
        limb(P, V(sx * .06, .11, 1.0), V(sx * .08, .15, .5), [(0, .07 * s, .02 * s), (.6, .06 * s, .015 * s), (1, .02 * s, .008 * s)], coat, None, segs=8)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)
    from bodies43 import _hold
    def tray(P, c, d):
        tc = c + Vector((0, -.02 * s, .02 * s))
        limb(P, tc, tc + Vector((0, 0, .008 * s)), [(0, .14 * s, .14 * s), (1, .14 * s, .14 * s)], silver, None, segs=20, caps=(True, True))
        blob(P, tc + Vector((0, 0, .02 * s)), (.1 * s, .1 * s, .08 * s), silver, None, segs=16, rings=8, cut=lambda co, z=tc.z: co.z < z + .01 * s)
        for k in range(5):   # 뚜껑 틈으로 넘친 썩은 것
            a = k / 5 * math.tau
            blob(P, tc + Vector((math.cos(a) * .1 * s, math.sin(a) * .1 * s, .015 * s)), (.022 * s, .022 * s, .014 * s), rot, None, segs=6, rings=4)
        limb(P, tc + Vector((0, 0, .1 * s)), tc + Vector((0, 0, .12 * s)), [(0, .012 * s, .012 * s), (1, .01 * s, .01 * s)], silver, None, segs=8)
    _hold(self, g, 'L', 'tray', tray)


def fallenknight(self, g):
    """타락기사: 금박이 벗겨지고 썩어 가는 판금 기사 — 이음매마다 곰팡이 혹이 부풀어 오르고, 찢긴 궁정 문장 겉옷,
    부러진 관 장식이 달린 투구 · 눈틈에서 흐르는 검은 즙. 한손검. 구역: 판금 14 · 금박 12 · 곰팡이 7 · 겉옷 3 · 바지 4 · 눈틈 15"""
    s, V = self.s, self.V
    plate = rmat('metal', .45, .6, .85); gold = rmat('crest', .35, .7, .85); mold = rmat('apron', .85, .1); tab = rmat('top', .85, .1)
    dark = rmat('dark', .7, .2)
    sw = _spine_w(s)
    self.legs(g, plate, plate, foot=1.08, boot=True)
    self.torso(g, plate, plate, hem=0, grow=1.1)
    self.arms(g, plate, 1.95, cuff=gold, wide=.97); self.hands(g, plate)
    self.head(g, face=False)
    hc0, hs = _head_tools(self)
    P = Part(g + '.helm')
    hc = hs(V(0, .0, 1.62))
    blob(P, hc, (.1 * s, .11 * s, .12 * s), plate, None, segs=16, rings=10)
    limb(P, hc + Vector((-.07 * s, -.1 * s, .01 * s)), hc + Vector((.07 * s, -.1 * s, .01 * s)), [(0, .007 * s, .007 * s), (1, .007 * s, .007 * s)], dark, None, segs=4)
    for sx in (1, -1):   # 눈틈에서 흐른 검은 즙
        limb(P, hc + Vector((sx * .03 * s, -.105 * s, .0)), hc + Vector((sx * .033 * s, -.108 * s, -.08 * s)), [(0, .006 * s, .004 * s), (1, .003 * s, .002 * s)], dark, None, segs=4)
    _crown(P, hc + Vector((0, 0, .09 * s)), s, gold, spikes=5, r=.06, h=.04)
    blob(P, hc + Vector((.05 * s, .03 * s, .1 * s)), (.03 * s, .03 * s, .025 * s), mold, None, segs=8, rings=5)   # 부러진 관 자리에 자란 곰팡이
    _head_on(self, P, g)
    P = Part(g + '.tabard')   # 찢긴 문장 겉옷 (앞뒤로 늘어진 천)
    for sy in (-1, 1):
        rx, ry, cy = self.torso_r(1.0, 1.12, .02)
        limb(P, V(0, cy + sy * (ry + .01 * s) / s, 1.3), V(0, cy + sy * (ry + .02 * s) / s, .55), [(0, .12 * s, .01 * s), (.7, .11 * s, .01 * s), (1, .05 * s, .006 * s)], tab, None, segs=6)
    blob(P, V(0, -.15, 1.18), (.04 * s, .008 * s, .05 * s), gold, None, segs=8, rings=5)   # 문장
    ob = finish(P); bind(ob, self.arm, lambda co: sw(co) if co.z > 1.0 * s else {'hips': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.mold')   # 이음매마다 부푼 곰팡이 혹
    rnd = random.Random(101)
    spots = [(.14, -.05, 1.38), (-.15, -.03, 1.3), (.1, -.12, 1.0), (-.08, -.12, .95), (.12, .08, 1.2), (-.12, .1, 1.1), (.0, -.14, 1.3)]
    for x, y, z in spots:
        for q in range(3):
            blob(P, V(x + rnd.uniform(-.02, .02), y + rnd.uniform(-.01, .01), z + rnd.uniform(-.02, .02)), (rnd.uniform(.015, .03) * s,) * 3, mold, None, segs=6, rings=4)
    self.torso_band(P, 1.0, gold, grow=1.12, h=.03, add=.012)
    _spine_on(self, P, g)
    for k, sx in (('L', 1), ('R', -1)):
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.pauldron.{k}')
        blob(P, sh + Vector((sx * .02 * s, 0, .03 * s)), (.085 * s, .095 * s, .06 * s), plate, None, segs=12, rings=8, cut=lambda co, z=sh.z: co.z < z - .01 * s)
        blob(P, sh + Vector((sx * .05 * s, -.02 * s, .07 * s)), (.025 * s, .025 * s, .02 * s), mold, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .6, 'spine': .4}, subsurf=0); self.add(g, ob)


def morbia(self, g):
    """층주 모르비아, 부패의 여왕: 부풀어 오른 귀부인 — 바닥에 끌리는 썩은 비단 드레스(곰팡이 꽃이 피었다), 조인 코르셋,
    버섯이 자라 난 관, 어깨의 썩은 장미 덩굴, 길게 풀어 헤친 검은 머리, 얼굴의 짙은 분칠. 낫. 구역: 드레스 9 · 코르셋 3 · 곰팡이 꽃 7 · 버섯 관 12 · 덩굴 13 · 머리 2 · 살 1"""
    s, V = self.s, self.V
    gown = rmat('gown', .5, .35); bod = rmat('top', .6, .3); bloom = rmat('apron', .85, .1); shroom = rmat('crest', .7, .2)
    vine = rmat('wood', .8, .1); hm = rmat('hair', .5, .4)
    self.legs(g, gown, rmat('shoe', .4, .4), foot=1.0)
    skirt_w, rad = self.long_body(g, gown, hem=.0, flare=1.35, grow=1.2, cuff=bloom, sleeve_w=1.05)
    self.head(g); self.hands(g, rmat('skin', .6, .2))
    hc0, hs = _head_tools(self)
    _long_hair(self, g, hm, 1.1, front=True, width=1.05)
    P = Part(g + '.corset')
    self.torso_band(P, 1.12, bod, grow=1.24, h=.2, add=.014)
    for k in range(5):
        limb(P, V(-.03, -.17, 1.25 - k * .045), V(.03, -.17, 1.23 - k * .045), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], vine, None, segs=3)
    _spine_on(self, P, g)
    P = Part(g + '.crown')   # 버섯 관
    c = hs(V(0, .0, 1.71))
    limb(P, c, c + Vector((0, 0, .02 * s)), [(0, .09 * s, .09 * s), (1, .09 * s, .09 * s)], vine, None, segs=16, caps=(False, False))
    for k in range(7):
        a = k / 7 * math.tau
        b = c + Vector((math.cos(a) * .09 * s, math.sin(a) * .09 * s, .02 * s))
        hh = (.04 + (k % 3) * .02) * s
        limb(P, b, b + Vector((0, 0, hh)), [(0, .008 * s, .008 * s), (1, .006 * s, .006 * s)], bloom, None, segs=4)
        blob(P, b + Vector((0, 0, hh)), (.03 * s, .03 * s, .016 * s), shroom, None, segs=10, rings=6, cut=lambda co, z=(b.z + hh): co.z < z - .002 * s)
    _head_on(self, P, g)
    P = Part(g + '.bloom')   # 드레스 위의 곰팡이 꽃 · 어깨의 썩은 덩굴
    rnd = random.Random(7)
    for k in range(22):
        z = rnd.uniform(.25, 1.0)
        a = rnd.uniform(-math.pi * .9, math.pi * .05) - math.pi / 2
        rr = rad(z)[0] * s
        c = Vector((math.cos(a) * rr * 1.02, math.sin(a) * rr * 1.02, z * s))
        blob(P, c, (.025 * s, .025 * s, .022 * s), bloom, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, skirt_w, subsurf=0); self.add(g, ob)
    P = Part(g + '.vines')
    for sx in (1, -1):
        pts = [V(sx * .05, -.1, 1.42), V(sx * .14, -.06, 1.45), V(sx * .2, .0, 1.4), V(sx * .22, .04, 1.3)]
        for a, b in zip(pts, pts[1:]):
            limb(P, a, b, [(0, .012 * s, .012 * s), (1, .01 * s, .01 * s)], vine, None, segs=5)
        for p in pts[1:]:
            blob(P, p + Vector((0, -.01 * s, .015 * s)), (.022 * s, .02 * s, .02 * s), rmat('raincoat', .6, .2), None, segs=8, rings=5)   # 검붉은 썩은 장미
    _spine_on(self, P, g)


def mollo(self, g):
    """고물 수집가 몰로: 곰팡이투성이의 뚱뚱한 악마 — 둥근 배, 짧은 뿔 둘, 등에 진 사람보다 큰 자루(부러진 칼자루 · 투구가 삐져나왔다),
    기름때 앞치마, 허리의 망치와 집게. 구역: 살 1 · 곰팡이 7 · 뿔 10 · 자루 13 · 쇠붙이 14 · 앞치마 4 · 바지 3 · 끈 15"""
    s, V = self.s, self.V
    mold = rmat('apron', .9, .05); horn = rmat('bandage', .5, .3); sack = rmat('wood', .95, .05); iron = rmat('metal', .45, .6, .85)
    apron = rmat('bottom', .85, .1); rope = rmat('dark', .8, .1)
    sw = _spine_w(s)
    self.legs(g, rmat('top', .85, .1), rmat('shoe', .7, .2), foot=1.15)
    self.torso(g, rmat('skin', .7, .2), rmat('top', .85, .1), hem=.5, grow=1.45)
    self.head(g)
    self.arms(g, None, 0, wide=1.25); self.hands(g, rmat('skin', .7, .2))
    hc0, hs = _head_tools(self)
    P = Part(g + '.horns')
    for sx in (1, -1):
        b0 = hs(V(sx * .05, .0, 1.69))
        limb(P, b0, b0 + Vector((sx * .04 * s, .02 * s, .07 * s)), [(0, .02 * s, .02 * s), (1, .004 * s, .004 * s)], horn, None, segs=6)
    for k in range(5):   # 머리의 곰팡이
        a = k / 5 * math.tau
        blob(P, hs(V(math.cos(a) * .06, math.sin(a) * .06, 1.68)), (.02 * s, .02 * s, .015 * s), mold, None, segs=6, rings=4)
    _head_on(self, P, g)
    P = Part(g + '.belly')   # 불룩한 배 · 몸의 곰팡이 얼룩 · 앞치마 · 허리 끈
    blob(P, V(0, -.07, 1.08), (.2 * s, .17 * s, .19 * s), rmat('skin', .7, .2), None, segs=16, rings=10)
    rnd = random.Random(33)
    for k in range(14):
        a = rnd.uniform(-math.pi, 0)
        z = rnd.uniform(.95, 1.38)
        blob(P, V(math.cos(a) * .19, math.sin(a) * .16 - .05, z), (rnd.uniform(.02, .035) * s,) * 3, mold, None, segs=6, rings=4)
    limb(P, V(0, -.24, 1.12), V(0, -.25, .62), [(0, .16 * s, .012 * s), (1, .18 * s, .012 * s)], apron, None, segs=8)
    self.torso_band(P, .98, rope, grow=1.5, h=.025, add=.015)
    blob(P, V(.2, -.08, .9), (.02 * s, .02 * s, .06 * s), iron, None, segs=6, rings=4)   # 허리의 망치 머리
    _spine_on(self, P, g)
    P = Part(g + '.sack')   # 등의 큰 자루 + 삐져나온 쇠붙이 + 어깨끈
    sc = V(0, .3, 1.35)
    blob(P, sc, (.26 * s, .22 * s, .32 * s), sack, None, segs=16, rings=10)
    limb(P, sc + Vector((0, 0, .3 * s)), sc + Vector((0, -.02 * s, .38 * s)), [(0, .06 * s, .06 * s), (1, .03 * s, .03 * s)], rope, None, segs=8)
    limb(P, sc + Vector((-.05 * s, .02 * s, .34 * s)), sc + Vector((-.14 * s, .04 * s, .6 * s)), [(0, .012 * s, .012 * s), (1, .01 * s, .01 * s)], iron, None, segs=4)   # 부러진 칼
    limb(P, sc + Vector((-.13 * s, .04 * s, .52 * s)), sc + Vector((-.16 * s, .04 * s, .5 * s)), [(0, .02 * s, .006 * s), (1, .02 * s, .006 * s)], iron, None, segs=3)
    blob(P, sc + Vector((.1 * s, .0, .34 * s)), (.07 * s, .07 * s, .06 * s), iron, None, segs=10, rings=6)   # 찌그러진 투구
    for k in range(6):
        a = k / 6 * math.tau
        blob(P, sc + Vector((math.cos(a) * .2 * s, math.sin(a) * .16 * s, -.05 * s + (k % 2) * .12 * s)), (.035 * s, .03 * s, .03 * s), mold, None, segs=6, rings=4)
    for sx in (1, -1):
        limb(P, V(sx * .14, -.04, 1.45), V(sx * .16, .12, 1.12), [(0, .014 * s, .006 * s), (1, .014 * s, .006 * s)], rope, None, segs=4)
    _spine_on(self, P, g)


def demonmerchant(self, g):
    """10층 악마 상인: 붉은 살갗에 굽은 뿔, 가는 꼬리, 장사꾼 앞치마와 주머니 띠 · 목에 건 저울 펜던트 · 이빨이 드러난 웃음.
    (층의 악마들은 같은 족속이라 그를 건드리지 않는다) 구역: 살 1 · 뿔 10 · 앞치마 7 · 셔츠 3 · 바지 4 · 신 5 · 놋쇠 12 · 머리 2"""
    s, V = self.s, self.V
    horn = rmat('bandage', .45, .35); apron = rmat('apron', .8, .1); brass = rmat('crest', .3, .7, .85)
    self.legs(g, rmat('bottom', .8, .1), rmat('shoe', .6, .3), foot=1.02)
    self.torso(g, rmat('top', .8, .1), rmat('bottom', .8, .1), hem=.3, grow=1.02)
    self.head(g)
    self.arms(g, rmat('top', .8, .1), 1.6, wide=.95); self.hands(g)
    hc0, hs = _head_tools(self)
    P = Part(g + '.horns')
    for sx in (1, -1):
        b0 = hs(V(sx * .06, .0, 1.68))
        pts = [b0, b0 + Vector((sx * .05 * s, .03 * s, .06 * s)), b0 + Vector((sx * .07 * s, .09 * s, .07 * s)), b0 + Vector((sx * .06 * s, .13 * s, .03 * s))]
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            limb(P, a, b, [(0, (.02 - k * .005) * s, (.02 - k * .005) * s), (1, (.015 - k * .005) * s, (.015 - k * .005) * s)], horn, None, segs=5)
    blob(P, hs(V(0, .01, 1.64)), (.097 * s, .1 * s, .09 * s), rmat('hair', .6, .3), None, segs=12, rings=8, cut=lambda co: co.y < -.02 * s or co.z < 1.6 * s)
    _head_on(self, P, g)
    P = Part(g + '.apron')
    limb(P, V(0, -.15, 1.32), V(0, -.17, .62), [(0, .13 * s, .01 * s), (1, .16 * s, .01 * s)], apron, None, segs=8)
    self.torso_band(P, .98, rmat('wood', .7, .2), grow=1.08, h=.025, add=.012)
    for sx in (1, -1):
        blob(P, V(sx * .12, -.09, .94), (.03 * s, .022 * s, .035 * s), rmat('wood', .7, .2), None, segs=8, rings=5)
    limb(P, V(-.06, -.1, 1.42), V(0, -.15, 1.3), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], brass, None, segs=3)
    limb(P, V(.06, -.1, 1.42), V(0, -.15, 1.3), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], brass, None, segs=3)
    limb(P, V(-.03, -.155, 1.29), V(.03, -.155, 1.29), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], brass, None, segs=3)   # 저울 펜던트
    _spine_on(self, P, g)
    P = Part(g + '.tail')
    pts = [V(0, .12, .98), V(0, .25, .8), V(.06, .32, .55), V(.12, .3, .38)]
    for a, b in zip(pts, pts[1:]):
        limb(P, a, b, [(0, .016 * s, .016 * s), (1, .012 * s, .012 * s)], rmat('skin', .6, .2), None, segs=5)
    limb(P, pts[-1], pts[-1] + Vector((.04 * s, -.02 * s, -.04 * s)), [(0, .028 * s, .01 * s), (1, .002 * s, .002 * s)], rmat('skin', .6, .2), None, segs=4)
    _hips_on(self, P, g)


# ─────────────────────────── 11층 무명의 서고 ───────────────────────────
def paperwraith(self, g):
    """종이망령: 찢긴 책장 수백 장이 사람 꼴로 엉겨 떠다니는 망령 — 발이 없고 바닥까지 끌리는 종이 자락, 구겨진 종이 머리에
    잉크가 번진 눈구멍 둘, 몸 곳곳에서 흘러내리는 잉크. 구역: 종이 9 · 누런 종이 3 · 잉크 15 · 글씨 4 · 눈 6"""
    s, V = self.s, self.V
    paper = rmat('gown', .85, .05); old = rmat('top', .9, .05); ink = rmat('dark', .3, .5); script = rmat('bottom', .8, .1); eye = rmat('eye', .2, .7)
    self.legs(g, old, old, foot=.7, sole=False)
    skirt_w, rad = self.long_body(g, paper, hem=.02, flare=1.1, grow=1.02, cuff=old, sleeve_w=1.05)
    self.head(g, face=False); self.hands(g, paper)
    hc0, hs = _head_tools(self)
    P = Part(g + '.head')
    hc = hs(V(0, -.01, 1.62))
    rnd = random.Random(55)
    for k in range(10):   # 구겨진 종이 뭉치 머리
        o = Vector((rnd.uniform(-.04, .04) * s, rnd.uniform(-.04, .04) * s, rnd.uniform(-.04, .05) * s))
        blob(P, hc + o, (rnd.uniform(.05, .07) * s, rnd.uniform(.05, .07) * s, rnd.uniform(.05, .07) * s), paper if k % 3 else old, None, segs=6, rings=4)
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .03 * s, -.075 * s, .01 * s)), (.016 * s, .008 * s, .02 * s), ink, None, segs=6, rings=4)
        blob(P, hc + Vector((sx * .03 * s, -.08 * s, .012 * s)), (.006 * s, .004 * s, .006 * s), eye, None, segs=5, rings=3)
        limb(P, hc + Vector((sx * .03 * s, -.08 * s, -.01 * s)), hc + Vector((sx * .032 * s, -.085 * s, -.07 * s)), [(0, .006 * s, .003 * s), (1, .002 * s, .002 * s)], ink, None, segs=4)
    _head_on(self, P, g)
    P = Part(g + '.pages')   # 몸에서 비죽 나온 책장들 · 잉크 줄
    for k in range(26):
        z = rnd.uniform(.25, 1.4)
        a = rnd.uniform(0, math.tau)
        rr = (rad(z)[0] * s if z < 1.0 else self.torso_r(min(1.42, max(1.0, z)), 1.05, .01)[0])
        c = Vector((math.cos(a) * rr, math.sin(a) * rr * .85, z * s))
        tip = c + Vector((math.cos(a) * .06 * s, math.sin(a) * .05 * s, -.05 * s))
        limb(P, c, tip, [(0, .03 * s, .004 * s), (1, .025 * s, .003 * s)], old if k % 2 else paper, None, segs=3)
        if k % 4 == 0:
            limb(P, c + Vector((0, 0, -.01 * s)), c + Vector((0, 0, -.12 * s)), [(0, .006 * s, .006 * s), (1, .002 * s, .002 * s)], ink, None, segs=3)
    ob = finish(P); bind(ob, self.arm, lambda co: skirt_w(co) if co.z < 1.0 * s else _spine_w(s)(co), subsurf=0); self.add(g, ob)


def blankfiend(self, g):
    """백지귀: 이름을 모두 지워 버린 마른 흰 거인 — 얼굴이 없는 매끈한 머리, 땅에 닿을 듯 긴 팔과 갈고리 손가락,
    몸을 붕대처럼 감은 백지 띠(지운 글자 자국만 희미하게). 구역: 살 1 · 백지 띠 9 · 지운 자국 4 · 손톱 15 · 바지 3"""
    s, V = self.s, self.V
    wrap = rmat('gown', .85, .05); erased = rmat('bottom', .9, .05); claw = rmat('dark', .4, .4)
    self.legs(g, rmat('skin', .5, .3), rmat('skin', .5, .3), foot=1.1, sole=False)
    self.torso(g, rmat('skin', .5, .3), rmat('top', .9, .05), hem=.2, grow=.85)
    self.head(g, face=False)
    self.arms(g, None, 0, wide=.8); self.hands(g, rmat('skin', .5, .3))
    hc0, hs = _head_tools(self)
    P = Part(g + '.face')   # 얼굴 자리는 매끈하게 덮였다 (가는 지운 자국 한 줄)
    blob(P, hs(V(0, -.015, 1.61)), (.092 * s, .1 * s, .12 * s), rmat('skin', .45, .35), None, segs=16, rings=10)
    limb(P, hs(V(-.04, -.112, 1.6)), hs(V(.04, -.112, 1.6)), [(0, .004 * s, .002 * s), (1, .004 * s, .002 * s)], erased, None, segs=3)
    _head_on(self, P, g)
    P = Part(g + '.wraps')   # 몸을 감은 백지 띠 (나선)
    for k in range(34):
        t = k / 33
        a = t * math.tau * 3.1
        z = 1.42 - t * 1.0
        rx, ry, cy = self.torso_r(min(1.42, max(.95, z)), .9, .012)
        r_ = max(rx, .09 * s) * (1.0 if z > .95 else 1.2)
        c = Vector((math.cos(a) * r_, cy + math.sin(a) * r_ * .85, z * s))
        blob(P, c, (.04 * s, .02 * s, .016 * s), wrap if k % 5 else erased, None, segs=6, rings=4)
    _spine_on(self, P, g)
    for k in ('L', 'R'):   # 갈고리 손가락 셋
        hd = self.bones['hand.' + k][1]
        P = Part(f'{g}.claws.{k}')
        for q in range(3):
            o = Vector(((q - 1) * .015 * s, -.01 * s, 0))
            limb(P, hd + o, hd + o + Vector((0, -.03 * s, -.07 * s)), [(0, .006 * s, .006 * s), (1, .001 * s, .001 * s)], claw, None, segs=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'hand.' + k: 1.0}, subsurf=0); self.add(g, ob)


def memcollector(self, g):
    """기억수집가: 등에 유리병을 층층이 단 틀을 지고 다니는 꼽추 — 병마다 누군가의 기억이 희미하게 빛난다.
    두건 달린 긴 외투, 둥근 놋쇠 고글, 허리의 병 꾸러미. 갈고리. 구역: 외투 3 · 바지 4 · 신 5 · 틀 13 · 유리 9 · 기억의 빛 12 · 고글 14 · 렌즈 6"""
    s, V = self.s, self.V
    coat = rmat('top', .85, .1); frame = rmat('wood', .7, .2); glass = rmat('gown', .05, .9, .2); glow = rmat('crest', .2, .8)
    brass = rmat('metal', .35, .7, .85); lens = rmat('eye', .1, .9)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .6, .3), foot=1.0, boot=True)
    skirt_w, rad = self.long_body(g, coat, hem=.3, flare=.85, grow=1.08, cuff=coat, sleeve_w=1.0)
    self.head(g); self.hands(g, rmat('skin', .7, .2))
    hc0, hs = _head_tools(self)
    P = Part(g + '.hood')
    blob(P, hs(V(0, .02, 1.63)), (.11 * s, .12 * s, .12 * s), coat, None, segs=16, rings=10, cut=lambda co: co.y < -.06 * s and co.z < 1.7 * s and co.z > 1.52 * s)
    for sx in (1, -1):   # 둥근 고글
        c = hs(V(sx * .035, -.1, 1.62))
        limb(P, c + Vector((0, .01 * s, 0)), c + Vector((0, -.012 * s, 0)), [(0, .024 * s, .024 * s), (1, .022 * s, .022 * s)], brass, None, segs=12, caps=(True, True))
        blob(P, c + Vector((0, -.012 * s, 0)), (.017 * s, .004 * s, .017 * s), lens, None, segs=8, rings=4)
    _head_on(self, P, g)
    P = Part(g + '.rack')   # 등의 병 틀 (세로 둘 · 가로 넷) + 병 열둘
    base = V(0, .2, 1.0)
    for sx in (1, -1):
        limb(P, base + Vector((sx * .14 * s, 0, 0)), base + Vector((sx * .14 * s, .02 * s, .72 * s)), [(0, .012 * s, .012 * s), (1, .012 * s, .012 * s)], frame, None, segs=5)
    for k in range(4):
        z = (.12 + k * .19) * s
        limb(P, base + Vector((-.15 * s, 0, z)), base + Vector((.15 * s, 0, z)), [(0, .01 * s, .01 * s), (1, .01 * s, .01 * s)], frame, None, segs=4)
        for q in range(3):
            c = base + Vector(((-.09 + q * .09) * s, .01 * s, z + .055 * s))
            blob(P, c, (.03 * s, .03 * s, .05 * s), glass, None, segs=8, rings=6)
            blob(P, c + Vector((0, 0, -.01 * s)), (.018 * s, .018 * s, .025 * s), glow, None, segs=6, rings=4)
            limb(P, c + Vector((0, 0, .045 * s)), c + Vector((0, 0, .06 * s)), [(0, .012 * s, .012 * s), (1, .012 * s, .012 * s)], frame, None, segs=6)
    for sx in (1, -1):
        limb(P, V(sx * .12, -.05, 1.45), V(sx * .13, .17, 1.2), [(0, .012 * s, .005 * s), (1, .012 * s, .005 * s)], frame, None, segs=4)
    _spine_on(self, P, g)
    P = Part(g + '.vials')   # 허리의 병 꾸러미
    self.torso_band(P, 1.0, frame, grow=1.12, h=.025, add=.012)
    for k in range(5):
        a = math.radians(200 + k * 30)
        c = V(math.cos(a) * .16, math.sin(a) * .13, .93)
        blob(P, c, (.014 * s, .014 * s, .03 * s), glass, None, segs=6, rings=4)
        blob(P, c, (.008 * s, .008 * s, .018 * s), glow, None, segs=5, rings=3)
    _hips_on(self, P, g)


def enochra(self, g):
    """층주 에노크라, 서고의 여주인: 잉크처럼 검은 긴 옷의 키 큰 여자 — 겹겹이 쌓인 책장 깃, 깃털 펜을 꽂은 관,
    허리까지 내려오는 흰 머리, 쇠사슬에 묶여 그 둘레를 떠도는 책 넷, 손끝이 잉크에 물들었다. 장부를 든다.
    구역: 옷 3 · 옷자락 4 · 책장 9 · 깃털 10 · 관 12 · 책 표지 13 · 사슬 14 · 잉크 15 · 머리 2 · 살 1"""
    s, V = self.s, self.V
    robe = rmat('top', .55, .35); pages = rmat('gown', .85, .05); quill = rmat('bandage', .8, .1); gold = rmat('crest', .3, .7, .85)
    cover = rmat('wood', .7, .2); chain = rmat('metal', .35, .7, .85); ink = rmat('dark', .3, .5); hm = rmat('hair', .5, .4)
    self.legs(g, rmat('bottom', .7, .2), rmat('shoe', .4, .4), foot=1.0)
    skirt_w, rad = self.long_body(g, robe, hem=.02, flare=1.15, grow=1.08, cuff=pages, sleeve_w=1.08)
    self.head(g); self.hands(g, ink)
    hc0, hs = _head_tools(self)
    _long_hair(self, g, hm, .95, front=False, width=1.0)
    P = Part(g + '.collar')   # 겹겹이 쌓인 책장 깃
    for k in range(3):
        arcloft(P, [(V(0, .0, 1.38 + k * .03), (.15 + k * .02) * s, (.12 + k * .015) * s), (V(0, .02, 1.5 + k * .04), (.2 + k * .025) * s, (.15 + k * .02) * s)], pages, -math.pi / 2 - 2.0, -math.pi / 2 + 2.0, segs=14)
    _spine_on(self, P, g)
    P = Part(g + '.crown')   # 깃털 펜 관
    c = hs(V(0, .0, 1.7))
    limb(P, c, c + Vector((0, 0, .02 * s)), [(0, .085 * s, .085 * s), (1, .085 * s, .085 * s)], gold, None, segs=16, caps=(False, False))
    for k in range(5):
        a = math.radians(-160 + k * 35) - math.pi / 2
        b = c + Vector((math.cos(a) * .085 * s, math.sin(a) * .085 * s, .01 * s))
        tip = b + Vector((math.cos(a) * .03 * s, math.sin(a) * .03 * s + .04 * s, .16 * s))
        limb(P, b, tip, [(0, .004 * s, .004 * s), (.3, .022 * s, .006 * s), (1, .004 * s, .002 * s)], quill, None, segs=6)
    _head_on(self, P, g)
    P = Part(g + '.books')   # 둘레를 떠도는 책 넷 + 몸의 사슬로 이어짐
    for k in range(4):
        a = k / 4 * math.tau + .4
        c = V(math.cos(a) * .36, math.sin(a) * .3 + .05, 1.05 + (k % 2) * .28)
        blob(P, c, (.07 * s, .05 * s, .025 * s), cover, None, segs=8, rings=4)
        blob(P, c + Vector((0, 0, .004 * s)), (.064 * s, .044 * s, .016 * s), pages, None, segs=8, rings=4)
        rx, ry, cy = self.torso_r(min(1.4, max(1.0, c.z / s)), 1.1, .01)
        _chain(P, Vector((math.cos(a) * rx, cy + math.sin(a) * ry, c.z)), c, chain, link=.03 * s, r=.006 * s)
    _spine_on(self, P, g)


def nameless(self, g):
    """무명의 기록관: 얼굴이 없고 오래된 종이로 이루어진 사람 — 몸 전체가 겹겹이 붙은 누런 책장(글씨가 빼곡하다),
    얼굴 자리는 빈 종이 한 장, 손엔 깃털 펜, 손끝은 잉크에 물들었다. 모든 영혼의 이름을 알지만 제 이름만 모른다.
    구역: 종이 9 · 누런 종이 3 · 글씨 4 · 잉크 15 · 깃털 10 · 끈 13"""
    s, V = self.s, self.V
    paper = rmat('gown', .85, .05); old = rmat('top', .9, .05); script = rmat('bottom', .85, .05); ink = rmat('dark', .3, .5)
    quill = rmat('bandage', .8, .1); cord = rmat('wood', .8, .1)
    self.legs(g, old, old, foot=.95)
    skirt_w, rad = self.long_body(g, old, hem=.08, flare=.9, grow=1.04, cuff=paper, sleeve_w=1.0)
    self.head(g, face=False); self.hands(g, ink)
    hc0, hs = _head_tools(self)
    P = Part(g + '.face')   # 빈 종이 한 장이 얼굴을 덮었다 (살짝 말린 끝)
    blob(P, hs(V(0, -.01, 1.62)), (.09 * s, .098 * s, .11 * s), old, None, segs=14, rings=9)
    limb(P, hs(V(0, -.1, 1.7)), hs(V(0, -.11, 1.52)), [(0, .075 * s, .006 * s), (.8, .075 * s, .006 * s), (1, .06 * s, .01 * s)], paper, None, segs=6)
    _head_on(self, P, g)
    P = Part(g + '.leaves')   # 몸에 겹겹이 붙은 책장과 글씨 줄
    rnd = random.Random(12)
    for k in range(40):
        z = rnd.uniform(.3, 1.42)
        a = rnd.uniform(0, math.tau)
        rr = (rad(z)[0] * s if z < 1.0 else self.torso_r(min(1.42, max(1.0, z)), 1.06, .012)[0])
        c = Vector((math.cos(a) * rr, math.sin(a) * rr * .85, z * s))
        blob(P, c, (.03 * s, .03 * s, .04 * s), paper if k % 3 else old, None, segs=6, rings=4)
        if k % 2 == 0:
            limb(P, c + Vector((-.015 * s, 0, .01 * s)), c + Vector((.015 * s, 0, .01 * s)), [(0, .002 * s, .002 * s), (1, .002 * s, .002 * s)], script, None, segs=3)
    self.torso_band(P, 1.0, cord, grow=1.1, h=.02, add=.01)
    ob = finish(P); bind(ob, self.arm, lambda co: skirt_w(co) if co.z < 1.0 * s else _spine_w(s)(co), subsurf=0); self.add(g, ob)
    from bodies43 import _hold
    def pen(P, c, d):
        limb(P, c + Vector((0, 0, -.03 * s)), c + Vector((0, -.02 * s, .16 * s)), [(0, .003 * s, .003 * s), (.3, .02 * s, .006 * s), (1, .003 * s, .002 * s)], quill, None, segs=6)
        limb(P, c + Vector((0, 0, -.03 * s)), c + Vector((0, 0, -.05 * s)), [(0, .003 * s, .003 * s), (1, .001 * s, .001 * s)], ink, None, segs=3)
    _hold(self, g, 'R', 'pen', pen)


# ─────────────────────────── 12층 왕관 없는 황궁 ───────────────────────────
def ironmask(self, g):
    """철면병: 얼굴에 쇠 탈을 리벳으로 박은 황궁 병사 — 핏빛 군복과 금단추, 흉갑, 깃털 장식 투구, 쇠 탈에 뚫린 숨구멍.
    긴 창. 구역: 군복 3 · 바지 4 · 신 5 · 쇠 14 · 금 12 · 깃털 7 · 숨구멍 15"""
    s, V = self.s, self.V
    uni = rmat('top', .7, .15); iron = rmat('metal', .45, .6, .85); gold = rmat('crest', .3, .7, .85); plume = rmat('apron', .85, .1)
    dark = rmat('dark', .6, .3)
    self.legs(g, rmat('bottom', .75, .15), rmat('shoe', .3, .6), foot=1.05, boot=True)
    self.torso(g, uni, rmat('bottom', .75, .15), hem=.35, grow=1.04)
    self.arms(g, uni, 1.95, cuff=gold, wide=.96); self.hands(g, rmat('shoe', .5, .4))
    self.head(g, face=False)
    hc0, hs = _head_tools(self)
    P = Part(g + '.helm')
    hc = hs(V(0, .0, 1.63))
    blob(P, hc, (.1 * s, .108 * s, .11 * s), iron, None, segs=16, rings=10)
    blob(P, hc + Vector((0, -.06 * s, -.01 * s)), (.088 * s, .06 * s, .1 * s), iron, None, segs=14, rings=8)   # 쇠 탈
    for k in range(6):   # 리벳
        a = k / 6 * math.tau
        blob(P, hc + Vector((math.cos(a) * .065 * s, -.112 * s, math.sin(a) * .075 * s)), (.006 * s, .004 * s, .006 * s), gold, None, segs=4, rings=3)
    for q in range(3):   # 숨구멍
        blob(P, hc + Vector(((q - 1) * .018 * s, -.118 * s, -.045 * s)), (.005 * s, .003 * s, .005 * s), dark, None, segs=4, rings=3)
    limb(P, hc + Vector((-.06 * s, -.113 * s, .02 * s)), hc + Vector((.06 * s, -.113 * s, .02 * s)), [(0, .005 * s, .004 * s), (1, .005 * s, .004 * s)], dark, None, segs=3)
    limb(P, hc + Vector((0, .02 * s, .1 * s)), hc + Vector((0, .1 * s, .2 * s)), [(0, .02 * s, .015 * s), (.5, .035 * s, .02 * s), (1, .01 * s, .01 * s)], plume, None, segs=8)   # 깃털 장식
    _head_on(self, P, g)
    P = Part(g + '.cuirass')
    for z in (1.3, 1.15):
        self.torso_band(P, z, iron, grow=1.1, h=.08, add=.014)
    for k in range(4):
        blob(P, V(0, -.155, 1.38 - k * .07), (.008 * s, .004 * s, .008 * s), gold, None, segs=5, rings=3)
    self.torso_band(P, 1.0, gold, grow=1.1, h=.02, add=.012)
    _spine_on(self, P, g)


def dominion(self, g):
    """지배귀: 남을 부리던 자가 된 악귀 — 높고 뾰족한 가시 관, 보랏빛 긴 겉옷과 금빛 직위 사슬, 큰 뿔 둘,
    목과 손목에 끊어진 족쇄(이번엔 제가 찼다). 홀(지팡이). 구역: 겉옷 3 · 옷자락 4 · 금 12 · 뿔·가시 10 · 쇠 14 · 살 1 · 눈 6"""
    s, V = self.s, self.V
    robe = rmat('top', .6, .3); gold = rmat('crest', .3, .7, .85); horn = rmat('bandage', .45, .35); iron = rmat('metal', .45, .6, .85)
    eye = rmat('eye', .2, .8)
    self.legs(g, rmat('bottom', .7, .2), rmat('shoe', .4, .4), foot=1.0)
    skirt_w, rad = self.long_body(g, robe, hem=.04, flare=1.05, grow=1.08, cuff=gold, sleeve_w=1.05)
    self.head(g); self.hands(g, rmat('skin', .6, .2))
    hc0, hs = _head_tools(self)
    P = Part(g + '.crown')
    c = hs(V(0, .0, 1.7))
    limb(P, c, c + Vector((0, 0, .025 * s)), [(0, .09 * s, .09 * s), (1, .09 * s, .09 * s)], gold, None, segs=16, caps=(False, False))
    for k in range(9):
        a = k / 9 * math.tau
        b = c + Vector((math.cos(a) * .09 * s, math.sin(a) * .09 * s, .02 * s))
        limb(P, b, b + Vector((math.cos(a) * .02 * s, math.sin(a) * .02 * s, (.12 if k % 2 == 0 else .07) * s)), [(0, .012 * s, .012 * s), (1, .001 * s, .001 * s)], horn, None, segs=4)
    for sx in (1, -1):
        b0 = hs(V(sx * .07, .0, 1.66))
        pts = [b0, b0 + Vector((sx * .08 * s, .0, .03 * s)), b0 + Vector((sx * .14 * s, .02 * s, .12 * s)), b0 + Vector((sx * .13 * s, .04 * s, .22 * s))]
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            limb(P, a, b, [(0, (.026 - k * .007) * s, (.026 - k * .007) * s), (1, (.02 - k * .007) * s, (.02 - k * .007) * s)], horn, None, segs=5)
        blob(P, hs(V(sx * .035, -.095, 1.63)), (.012 * s, .006 * s, .01 * s), eye, None, segs=6, rings=4)
    _head_on(self, P, g)
    P = Part(g + '.office')   # 금빛 직위 사슬 · 목의 끊어진 족쇄
    for k in range(14):
        a = math.radians(190 + k * 11.5)
        c = V(math.cos(a) * .15, math.sin(a) * .12, 1.37 - math.sin(math.radians(k * 13)) * .1)
        _ring(P, c, .014 * s, gold, n=8, tube=.004)
    blob(P, V(0, -.16, 1.24), (.03 * s, .01 * s, .035 * s), gold, None, segs=8, rings=5)
    _ring(P, V(0, -.01, 1.45), .085 * s, iron, n=16, tube=.015)
    _chain(P, V(.07, -.06, 1.43), V(.12, -.1, 1.33), iron, link=.03 * s, r=.007 * s)
    _spine_on(self, P, g)
    for k in ('L', 'R'):
        P = Part(f'{g}.manacle.{k}')
        wr = self.bones['forearm.' + k][1]
        _ring(P, wr, .04 * s, iron, n=12, tube=.012, axis='y')
        ob = finish(P); bind(ob, self.arm, rigid('forearm.' + k), subsurf=0); self.add(g, ob)


def palacegiant(self, g):
    """황궁거인: 궁궐 문을 지키던 거대한 갑주 거인 — 장식 많은 묵직한 판금, 투구 위 작은 관, 어깨의 사자 머리 견갑,
    손목에 끊긴 사슬(문에 묶여 있었다). 큰 망치. 구역: 판금 14 · 금 장식 12 · 겉옷 3 · 바지 4 · 이음 15 · 사슬 9 · 눈빛 6"""
    s, V = self.s, self.V
    plate = rmat('metal', .45, .6, .85); gold = rmat('crest', .3, .7, .85); cloth = rmat('top', .8, .1); dark = rmat('dark', .7, .3)
    chain = rmat('gown', .4, .6, .85); eye = rmat('eye', .2, .8)
    self.legs(g, plate, plate, foot=1.2, boot=True)
    self.torso(g, plate, plate, hem=0, grow=1.22)
    self.arms(g, plate, 1.95, cuff=gold, wide=1.1); self.hands(g, plate)
    self.head(g, face=False)
    hc0, hs = _head_tools(self)
    P = Part(g + '.helm')
    hc = hs(V(0, .0, 1.62))
    blob(P, hc, (.11 * s, .12 * s, .12 * s), plate, None, segs=16, rings=10)
    limb(P, hc + Vector((-.07 * s, -.11 * s, .0)), hc + Vector((.07 * s, -.11 * s, .0)), [(0, .008 * s, .008 * s), (1, .008 * s, .008 * s)], dark, None, segs=4)
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .03 * s, -.115 * s, .0)), (.008 * s, .004 * s, .005 * s), eye, None, segs=5, rings=3)
    _crown(P, hc + Vector((0, 0, .1 * s)), s, gold, spikes=6, r=.05, h=.04)
    _head_on(self, P, g)
    for k, sx in (('L', 1), ('R', -1)):   # 사자 머리 견갑
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.lion.{k}')
        c = sh + Vector((sx * .03 * s, 0, .04 * s))
        blob(P, c, (.1 * s, .11 * s, .07 * s), plate, None, segs=12, rings=8, cut=lambda co, z=sh.z: co.z < z - .01 * s)
        blob(P, c + Vector((sx * .06 * s, -.02 * s, .0)), (.04 * s, .045 * s, .04 * s), gold, None, segs=10, rings=6)
        for q in range(6):
            a = q / 6 * math.tau
            blob(P, c + Vector((sx * .07 * s, math.cos(a) * .05 * s - .02 * s, math.sin(a) * .05 * s)), (.015 * s, .015 * s, .015 * s), gold, None, segs=5, rings=3)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .55, 'spine': .45}, subsurf=0); self.add(g, ob)
    P = Part(g + '.skirt')   # 판금 위 궁정 겉치마
    for sy in (-1, 1):
        rx, ry, cy = self.torso_r(1.0, 1.24, .02)
        limb(P, V(0, cy + sy * (ry + .01 * s) / s, 1.02), V(0, cy + sy * (ry + .03 * s) / s, .58), [(0, .16 * s, .012 * s), (1, .18 * s, .012 * s)], cloth, None, segs=6)
    self.torso_band(P, 1.02, gold, grow=1.24, h=.035, add=.014)
    _hips_on(self, P, g)
    for k in ('L', 'R'):
        P = Part(f'{g}.chain.{k}')
        wr = self.bones['forearm.' + k][1]
        _ring(P, wr, .05 * s, chain, n=12, tube=.014, axis='y')
        _chain(P, wr + Vector((0, 0, -.04 * s)), wr + Vector((0, -.02 * s, -.3 * s)), chain, link=.04 * s, r=.01 * s)
        ob = finish(P); bind(ob, self.arm, rigid('forearm.' + k), subsurf=0); self.add(g, ob)


def thanator(self, g):
    """층주 타나토르, 죽음의 황제: 해골 얼굴에 높은 관을 쓴 마른 황제 — 검은 판금에 금 테, 바닥까지 끌리는 핏빛 망토(안감은 검다),
    가슴의 해골 문장, 어깨의 가시 견갑. 대검. 구역: 판금 14 · 금 12 · 망토 3 · 바지 4 · 뼈 10 · 눈빛 6 · 관 보석 7"""
    s, V = self.s, self.V
    plate = rmat('metal', .4, .65, .85); gold = rmat('crest', .3, .7, .85); cape = rmat('top', .7, .15); bone = rmat('bandage', .55, .25)
    eye = rmat('eye', .15, .85); gem = rmat('apron', .2, .8)
    self.legs(g, plate, plate, foot=1.08, boot=True)
    self.torso(g, plate, plate, hem=0, grow=1.08)
    self.arms(g, plate, 1.95, cuff=gold, wide=.96); self.hands(g, plate)
    self.head(g, face=False)
    hc0, hs = _head_tools(self)
    P = Part(g + '.skull')
    hc = hs(V(0, -.01, 1.62))
    blob(P, hc, (.085 * s, .1 * s, .1 * s), bone, None, segs=16, rings=10)
    blob(P, hc + Vector((0, -.045 * s, -.08 * s)), (.055 * s, .05 * s, .035 * s), bone, None, segs=10, rings=6)
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .033 * s, -.085 * s, .01 * s)), (.022 * s, .012 * s, .022 * s), rmat('dark', .9, .05), None, segs=8, rings=5)
        blob(P, hc + Vector((sx * .033 * s, -.093 * s, .01 * s)), (.008 * s, .005 * s, .008 * s), eye, None, segs=5, rings=3)
    for q in range(6):
        limb(P, hc + Vector(((q - 2.5) * .012 * s, -.09 * s, -.075 * s)), hc + Vector(((q - 2.5) * .012 * s, -.092 * s, -.095 * s)), [(0, .004 * s, .003 * s), (1, .004 * s, .003 * s)], bone, None, segs=3)
    c = hc + Vector((0, 0, .08 * s))   # 높은 관
    loft(P, [(c, Vector((0, -1, 0)), Vector((1, 0, 0)), .09 * s, .09 * s), (c + Vector((0, 0, .12 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .11 * s, .11 * s)], gold, None, segs=16, caps=(False, False))
    for k in range(8):
        a = k / 8 * math.tau
        b = c + Vector((math.cos(a) * .11 * s, math.sin(a) * .11 * s, .12 * s))
        limb(P, b, b + Vector((0, 0, .05 * s)), [(0, .014 * s, .01 * s), (1, .002 * s, .002 * s)], gold, None, segs=4)
    blob(P, c + Vector((0, -.1 * s, .06 * s)), (.016 * s, .008 * s, .02 * s), gem, None, segs=6, rings=4)
    _head_on(self, P, g)
    _cape(self, g, cape, top=1.44, bot=.08, w0=.2, w1=.3, rag=7)
    P = Part(g + '.crest')   # 가슴의 해골 문장 · 금 테
    blob(P, V(0, -.16, 1.26), (.04 * s, .01 * s, .045 * s), bone, None, segs=8, rings=5)
    for sx in (1, -1):
        blob(P, V(sx * .014, -.168, 1.27), (.008 * s, .004 * s, .008 * s), rmat('dark', .9, .05), None, segs=4, rings=3)
    self.torso_band(P, 1.0, gold, grow=1.1, h=.03, add=.012)
    self.torso_band(P, 1.38, gold, grow=1.1, h=.02, add=.012)
    _spine_on(self, P, g)
    for k, sx in (('L', 1), ('R', -1)):
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.spike.{k}')
        blob(P, sh + Vector((sx * .02 * s, 0, .03 * s)), (.09 * s, .1 * s, .06 * s), plate, None, segs=12, rings=8, cut=lambda co, z=sh.z: co.z < z - .01 * s)
        for q in range(3):
            b = sh + Vector((sx * (.04 + q * .03) * s, (q - 1) * .03 * s, .07 * s))
            limb(P, b, b + Vector((sx * .02 * s, 0, .08 * s)), [(0, .014 * s, .014 * s), (1, .001 * s, .001 * s)], gold if q == 1 else plate, None, segs=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .6, 'spine': .4}, subsurf=0); self.add(g, ob)


def regal(self, g):
    """깃발 제작자 레갈: 한때 황제였다고 우기는 초라한 노인 — 좀먹고 해진 보랏빛 망토(가장자리의 흰 털은 누렇게 바랬다),
    종이로 접은 관, 허리까지 오는 흰 수염, 부러진 홀을 지팡이 삼아 짚는다. 어깨엔 둘둘 만 깃발 몇 장.
    구역: 망토 3 · 속옷 4 · 신 5 · 털 9 · 종이 관 12 · 수염·머리 2 · 지팡이 13 · 깃발 7 · 살 1"""
    s, V = self.s, self.V
    robe = rmat('top', .9, .05); under = rmat('bottom', .9, .05); fur = rmat('gown', .95, .05); paper = rmat('crest', .9, .05)
    hm = rmat('hair', .8, .1); staff = rmat('wood', .7, .2); flag = rmat('apron', .85, .1)
    self.legs(g, under, rmat('shoe', .8, .1), foot=.95)
    skirt_w, rad = self.long_body(g, robe, hem=.05, flare=1.0, grow=1.06, cuff=fur, sleeve_w=1.02)
    self.head(g); self.hands(g, rmat('skin', .7, .2))
    hc0, hs = _head_tools(self)
    P = Part(g + '.beard')
    blob(P, hs(V(0, .02, 1.62)), (.097 * s, .1 * s, .1 * s), hm, None, segs=12, rings=8, cut=lambda co: co.y < -.03 * s and co.z > 1.52 * s)
    pts = [hs(V(0, -.085, 1.56)), hs(V(0, -.11, 1.42)), hs(V(0, -.13, 1.25)), hs(V(0, -.12, 1.08))]
    for k, (a, b) in enumerate(zip(pts, pts[1:])):
        limb(P, a, b, [(0, (.05 - k * .012) * s, (.035 - k * .008) * s), (1, (.04 - k * .012) * s, (.028 - k * .008) * s)], hm, None, segs=6)
    _head_on(self, P, g, w=lambda co: {'head': smooth(co.z, 1.38 * s, 1.5 * s), 'spine': 1 - smooth(co.z, 1.38 * s, 1.5 * s)})
    P = Part(g + '.crown')   # 종이로 접은 관 (삐뚤게)
    c = hs(V(.01, .0, 1.7))
    for k in range(6):
        a0, a1 = k / 6 * math.tau, (k + 1) / 6 * math.tau
        p0 = c + Vector((math.cos(a0) * .085 * s, math.sin(a0) * .085 * s, 0)); p1 = c + Vector((math.cos(a1) * .085 * s, math.sin(a1) * .085 * s, 0))
        P_mid = (p0 + p1) / 2 + Vector((0, 0, .06 * s + (k % 2) * .015 * s))
        limb(P, p0, P_mid, [(0, .012 * s, .003 * s), (1, .005 * s, .002 * s)], paper, None, segs=3)
        limb(P, P_mid, p1, [(0, .005 * s, .002 * s), (1, .012 * s, .003 * s)], paper, None, segs=3)
    _head_on(self, P, g)
    P = Part(g + '.mantle')   # 해진 털 어깨 · 망토의 좀먹은 구멍(어두운 점)
    for k in range(12):
        a = k / 12 * math.tau
        blob(P, V(math.cos(a) * .15, math.sin(a) * .12 + .01, 1.43), (.05 * s, .04 * s, .035 * s), fur, None, segs=8, rings=5)
    for k in range(3):   # 어깨에 둘둘 만 깃발 셋
        limb(P, V(-.08 + k * .03, .14, 1.48), V(-.2 + k * .05, .18, 1.0), [(0, .03 * s, .03 * s), (1, .028 * s, .028 * s)], flag if k != 1 else rmat('raincoat', .85, .1), None, segs=8)
    _spine_on(self, P, g)
    from bodies43 import _hold
    def scepter(P, c, d):   # 부러진 홀을 지팡이로 (땅까지)
        limb(P, c + Vector((0, 0, .18 * s)), c + Vector((0, 0, -.82 * s)), [(0, .014 * s, .014 * s), (1, .012 * s, .012 * s)], staff, None, segs=6)
        blob(P, c + Vector((0, 0, .2 * s)), (.03 * s, .03 * s, .03 * s), paper, None, segs=8, rings=5)
        limb(P, c + Vector((0, 0, .21 * s)), c + Vector((.02 * s, 0, .26 * s)), [(0, .01 * s, .008 * s), (1, .002 * s, .002 * s)], paper, None, segs=3)
    _hold(self, g, 'R', 'scepter', scepter)


# ─────────────────────────── 13층 심연의 옥좌 ───────────────────────────
def voidgiant(self, g):
    """공허거인: 둘레의 빛을 삼키는 거대한 검은 형체 — 매끈한 먹빛 몸에 보랏빛 금이 가 있고, 얼굴 자리는 깊은 구멍
    (구멍 가장자리에 작은 별빛이 빨려 든다), 땅에 끌리는 긴 팔. 구역: 몸 15 · 금 12 · 구멍 3 · 별빛 9 · 손톱 14"""
    s, V = self.s, self.V
    body = rmat('dark', .2, .7); crack = rmat('crest', .2, .85); hole = rmat('top', .95, .02); star = rmat('gown', .1, .9); nail = rmat('metal', .3, .7, .9)
    self.legs(g, body, body, foot=1.15, sole=False)
    self.torso(g, body, body, hem=0, grow=1.2)
    self.head(g, face=False)
    self.arms(g, None, 0, wide=1.05); self.hands(g, body)
    hc0, hs = _head_tools(self)
    P = Part(g + '.head')
    hc = hs(V(0, -.01, 1.62))
    blob(P, hc, (.1 * s, .11 * s, .12 * s), body, None, segs=16, rings=10)
    limb(P, hc + Vector((0, -.06 * s, 0)), hc + Vector((0, -.112 * s, 0)), [(0, .05 * s, .06 * s), (1, .055 * s, .065 * s)], hole, None, segs=14, caps=(False, True))
    for k in range(10):
        a = k / 10 * math.tau
        blob(P, hc + Vector((math.cos(a) * .06 * s, -.112 * s, math.sin(a) * .07 * s)), (.005 * s, .003 * s, .005 * s), star, None, segs=4, rings=3)
    _head_on(self, P, g)
    P = Part(g + '.cracks')   # 몸의 보랏빛 금
    rnd = random.Random(13)
    for k in range(10):
        z = rnd.uniform(.95, 1.4)
        a = rnd.uniform(0, math.tau)
        rx, ry, cy = self.torso_r(z, 1.22, .006)
        p = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s))
        for q in range(3):
            n = p + Vector((rnd.uniform(-.04, .04) * s, rnd.uniform(-.02, .02) * s, rnd.uniform(-.06, -.02) * s))
            limb(P, p, n, [(0, .006 * s, .006 * s), (1, .003 * s, .003 * s)], crack, None, segs=3)
            p = n
    _spine_on(self, P, g)
    for k in ('L', 'R'):
        hd = self.bones['hand.' + k][1]
        P = Part(f'{g}.claws.{k}')
        for q in range(4):
            o = Vector(((q - 1.5) * .018 * s, -.01 * s, 0))
            limb(P, hd + o, hd + o + Vector((0, -.04 * s, -.09 * s)), [(0, .008 * s, .008 * s), (1, .001 * s, .001 * s)], nail, None, segs=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'hand.' + k: 1.0}, subsurf=0); self.add(g, ob)


def formlessking(self, g):
    """층주 무형왕, 심연의 지배자: 형체가 흩어지는 왕 — 머리 자리의 텅 빈 어둠 위로 떠 있는 검은 관(빛나는 눈 둘만 보인다),
    끝으로 갈수록 연기처럼 풀려 사라지는 긴 왕의 옷, 어깨 뒤로 흔들리는 그림자 팔 둘. 곡도. 구역: 옷 3 · 옷자락 4 · 관 14 · 보석 12 · 어둠 15 · 눈 6 · 연기 9"""
    s, V = self.s, self.V
    robe = rmat('top', .6, .3); crown = rmat('metal', .3, .7, .85); gem = rmat('crest', .15, .85); void = rmat('dark', .1, .8)
    eye = rmat('eye', .1, .9); smoke = rmat('gown', .8, .1)
    self.legs(g, void, void, foot=.9, sole=False)
    skirt_w, rad = self.long_body(g, robe, hem=.02, flare=1.2, grow=1.08, cuff=smoke, sleeve_w=1.08)
    self.head(g, face=False); self.hands(g, void)
    hc0, hs = _head_tools(self)
    P = Part(g + '.void')
    hc = hs(V(0, -.01, 1.62))
    blob(P, hc, (.1 * s, .1 * s, .11 * s), void, None, segs=14, rings=9)
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .03 * s, -.095 * s, .01 * s)), (.012 * s, .006 * s, .008 * s), eye, None, segs=6, rings=4)
    c = hc + Vector((0, 0, .14 * s))   # 떠 있는 관
    limb(P, c, c + Vector((0, 0, .03 * s)), [(0, .085 * s, .085 * s), (1, .085 * s, .085 * s)], crown, None, segs=18, caps=(False, False))
    for k in range(7):
        a = k / 7 * math.tau
        b = c + Vector((math.cos(a) * .085 * s, math.sin(a) * .085 * s, .03 * s))
        limb(P, b, b + Vector((0, 0, .07 * s)), [(0, .016 * s, .01 * s), (1, .002 * s, .002 * s)], crown, None, segs=4)
    blob(P, c + Vector((0, -.088 * s, .015 * s)), (.018 * s, .008 * s, .018 * s), gem, None, segs=6, rings=4)
    _head_on(self, P, g)
    P = Part(g + '.smoke')   # 옷자락 끝에서 풀려 오르는 연기 가닥
    rnd = random.Random(31)
    for k in range(16):
        a = rnd.uniform(0, math.tau)
        z = rnd.uniform(.05, .45)
        rr = rad(z)[0] * s
        p = Vector((math.cos(a) * rr, math.sin(a) * rr, z * s))
        for q in range(3):
            n = p + Vector((math.cos(a) * .03 * s, math.sin(a) * .03 * s, rnd.uniform(.05, .1) * s))
            limb(P, p, n, [(0, .025 * s, .025 * s), (1, .012 * s, .012 * s)], smoke if q else void, None, segs=5)
            p = n
    ob = finish(P); bind(ob, self.arm, skirt_w, subsurf=0); self.add(g, ob)
    P = Part(g + '.shadowarms')   # 어깨 뒤 그림자 팔 둘
    for sx in (1, -1):
        pts = [V(sx * .1, .12, 1.4), V(sx * .3, .2, 1.5), V(sx * .45, .2, 1.35), V(sx * .5, .12, 1.12)]
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            limb(P, a, b, [(0, (.04 - k * .008) * s, (.04 - k * .008) * s), (1, (.032 - k * .008) * s, (.032 - k * .008) * s)], void, None, segs=6)
        for q in range(3):
            tip = pts[-1] + Vector((sx * (q - 1) * .02 * s, -.02 * s, -.1 * s))
            limb(P, pts[-1], tip, [(0, .01 * s, .01 * s), (1, .001 * s, .001 * s)], void, None, segs=4)
    _spine_on(self, P, g)


def starcounter(self, g):
    """별을 세는 자: 검은 천으로 온몸을 감싼 작은 노인 — 두건 속에는 얼굴 대신 별빛만 반짝이고, 손엔 별을 꿴 줄(세는 실),
    허리에 작은 별자리 판. 조용하다. 구역: 천 15 · 천 안감 3 · 별빛 12 · 흰 별 9 · 줄 13 · 판 14"""
    s, V = self.s, self.V
    cloth = rmat('dark', .9, .05); lining = rmat('top', .9, .05); glow = rmat('crest', .1, .9); star = rmat('gown', .1, .9)
    cord = rmat('wood', .7, .1); disc = rmat('metal', .4, .6, .8)
    self.legs(g, cloth, cloth, foot=.9)
    skirt_w, rad = self.long_body(g, cloth, hem=.01, flare=1.0, grow=1.1, cuff=cloth, sleeve_w=1.1)
    self.head(g, face=False); self.hands(g, cloth)
    hc0, hs = _head_tools(self)
    P = Part(g + '.hood')
    blob(P, hs(V(0, .01, 1.63)), (.12 * s, .13 * s, .13 * s), cloth, None, segs=16, rings=10, cut=lambda co: co.y < -.07 * s and co.z < 1.72 * s and co.z > 1.5 * s)
    blob(P, hs(V(0, -.02, 1.61)), (.08 * s, .07 * s, .08 * s), lining, None, segs=12, rings=8)
    rnd = random.Random(144)
    for k in range(14):   # 얼굴 자리의 별빛
        x, z = rnd.uniform(-.05, .05), rnd.uniform(1.55, 1.68)
        blob(P, hs(V(x, -.09, z)), ((.004 if k % 4 else .008) * s,) * 3, glow if k % 3 else star, None, segs=4, rings=3)
    _head_on(self, P, g)
    P = Part(g + '.cord')   # 별을 꿴 줄 (두 손 사이로 늘어진)
    a, b = self.bones['hand.L'][1], self.bones['hand.R'][1]
    n = 12
    for k in range(n):
        t0, t1 = k / n, (k + 1) / n
        p0 = a + (b - a) * t0 + Vector((0, -.02 * s, -math.sin(t0 * math.pi) * .12 * s)); p1 = a + (b - a) * t1 + Vector((0, -.02 * s, -math.sin(t1 * math.pi) * .12 * s))
        limb(P, p0, p1, [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], cord, None, segs=3)
        if k % 2:
            blob(P, p1, (.009 * s, .009 * s, .009 * s), star, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hand.L': .5, 'hand.R': .5}, subsurf=0); self.add(g, ob)
    P = Part(g + '.disc')   # 허리의 별자리 판
    c = V(.16, -.06, .95)
    limb(P, c + Vector((-.004 * s, 0, 0)), c + Vector((.004 * s, 0, 0)), [(0, .05 * s, .05 * s), (1, .05 * s, .05 * s)], disc, None, segs=14, caps=(True, True))
    for k in range(5):
        a_ = k / 5 * math.tau
        blob(P, c + Vector((.006 * s, math.cos(a_) * .03 * s, math.sin(a_) * .03 * s)), (.004 * s,) * 3, glow, None, segs=4, rings=3)
    _hips_on(self, P, g)


NEW60C = {'blackservant': blackservant, 'fallenknight': fallenknight, 'morbia': morbia, 'mollo': mollo, 'demonmerchant': demonmerchant,
          'paperwraith': paperwraith, 'blankfiend': blankfiend, 'memcollector': memcollector, 'enochra': enochra, 'nameless': nameless,
          'ironmask': ironmask, 'dominion': dominion, 'palacegiant': palacegiant, 'thanator': thanator, 'regal': regal,
          'voidgiant': voidgiant, 'formlessking': formlessking, 'starcounter': starcounter}
