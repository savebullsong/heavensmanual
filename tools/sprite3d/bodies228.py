"""228차: 천궁대 궁수 천사 '마귀' (사용자 반신 · 전신 그림) — 아큐버스 몸을 빌려 쓰던 것을 제 몸으로.
  짙은 갈색 머리를 대충 틀어 올린 올림머리(목덜미 · 관자놀이로 흘러내린 잔머리) · 머리 위 금빛 고리,
  목을 감싼 짙은 회색 높은 깃 · 상아빛 판금 흉갑(금실 덩굴 · 가운데 세로 금줄 · 짙은 옆판),
  겹친 상아 견갑 둘씩(금 테) · 위팔은 짙은 소매 · 아래팔은 상아 완갑(금 고리),
  금 허리띠 · 바닥까지 내려오는 겹 치마(바깥은 상아, 안은 짙은 회색 — 둘 다 앞이 트여 걸을 때 다리가 보인다) ·
  앞의 짧은 상아 허리 갑 두 장 · 짙은 회색 타이츠 · 무릎까지 오는 상아 정강이 갑(금 테 · 무릎 덮개).
  (흰 깃털 날개는 게임이 붙인다 · 활은 무기 층)
색은 게임이 입힌다 — 살 1 · 머리 2 · 흉갑 · 완갑 3 · 치마 4 · 정강이 갑 5 · 눈 6 · 깃 · 소매 · 옆판 7 · 안 치마 9 · 시위 10 · 고리 12 · 활대 13 · 금 14 · 타이츠 15"""
import math
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, smooth, autow
from dreambodies import rmat, _spine_w, arcloft, _head_tools, _halo, gown_w


def magwi(self, g):
    s, V, bw = self.s, self.V, self.bw
    plate = rmat('top', .42, .55)        # 상아 판금 (흉갑 · 견갑 · 완갑)
    skirt = rmat('bottom', .7, .22)      # 상아 겉치마
    under = rmat('gown', .82, .12)       # 짙은 회색 안 치마
    inner = rmat('apron', .78, .16)      # 짙은 깃 · 소매 · 옆판
    tights = rmat('dark', .72, .18)      # 짙은 회색 타이츠
    greave = rmat('shoe', .4, .55)       # 상아 정강이 갑
    gold = rmat('metal', .25, .7, .9)    # 금 테 · 금실
    halo = rmat('crest', .2, .9)         # 머리 위 고리
    hm = rmat('hair', .5, .45)
    sw = _spine_w(s)
    # ── 다리: 타이츠 + 무릎까지 오는 정강이 갑 (위끝 금 테 · 무릎 덮개 · 앞 금줄) ──
    self.legs(g, tights, greave, foot=.84, boot=True)
    lg = self.p['leg'] * bw * self.p.get('legmass', 1.0)
    for k in 'LR':
        kn, an = self.bones[f'thigh.{k}'][1], self.bones[f'shin.{k}'][1]
        top = kn - (kn - an) * .08
        P = Part(f'{g}.greave.{k}')
        limb(P, an + Vector((0, 0, -.01)), top, [(0, .05 * lg, .053 * lg), (.5, .062 * lg, .07 * lg), (1, .064 * lg, .068 * lg)], greave, None, segs=10)
        limb(P, top - (top - an).normalized() * .02, top + (top - an).normalized() * .004, [(0, .068 * lg, .072 * lg), (1, .068 * lg, .072 * lg)], gold, None, segs=10)
        blob(P, kn + Vector((0, -.04 * lg, .0)), (.05 * lg, .034 * lg, .05 * lg), greave, None, segs=10, rings=7)   # 무릎 덮개
        limb(P, an + Vector((0, -.055 * lg, .04)), top + Vector((0, -.066 * lg, -.03)), [(0, .006, .004), (1, .006, .004)], gold, None, segs=4)   # 정강이 앞 금줄
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'shin.{k}'], power=8)); self.add(g, ob)
    # ── 몸통: 상아 흉갑 (조금 두껍게) · 허리 아래는 짙은 안 치마 ──
    def cuirass(rings):
        return [(c, u, v, rs + .005, rf + .008) for c, u, v, rs, rf in rings]
    self.torso(g, plate, under, hem=1.02, extra=cuirass)
    self.head(g)
    self.arms(g, inner, sleeve=.95); self.hands(g)
    # 아래팔 상아 완갑 (팔꿈치 아래 ~ 손목 · 두 고리)
    am = self.p['arm'] * bw
    for k in 'LR':
        el, wr = self.bones[f'upper_arm.{k}'][1], self.bones[f'forearm.{k}'][1]
        d = wr - el
        P = Part(f'{g}.bracer.{k}')
        limb(P, el + d * .12, wr - d * .04, [(0, .05 * am, .052 * am), (.6, .046 * am, .048 * am), (1, .04 * am, .041 * am)], plate, None, segs=10)
        for t in (.14, .9):
            c = el + d * t; r = (.053 if t < .5 else .043) * am
            limb(P, c - d * .025, c + d * .025, [(0, r, r), (1, r, r)], gold, None, segs=10, caps=(False, False))
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}'], power=6)); self.add(g, ob)
    # ── 견갑: 어깨마다 상아 판 두 겹 (아래 판이 조금 크고 바깥으로) · 금 테 ──
    for k, sx in (('L', 1), ('R', -1)):
        sh, el = self.bones[f'upper_arm.{k}'][0], self.bones[f'upper_arm.{k}'][1]
        d = (el - sh).normalized()
        P = Part(f'{g}.pauldron.{k}')
        for n, (t, r, h) in enumerate(((.02, .074, .05), (.3, .07, .042))):
            c = sh + d * (t * (el - sh).length) + Vector((sx * .008, 0, .03 - n * .01))
            blob(P, c, (r * am, r * am * .96, h * am * 1.3), plate, None, segs=12, rings=7, cut=lambda co, c=c: co.z < c.z - .012)
            blob(P, c + Vector((0, 0, -.012)), (r * am * 1.02, r * am * .98, .008), gold, None, segs=12, rings=3)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['spine', f'upper_arm.{k}'], power=4)); self.add(g, ob)
    # ── 짙은 높은 깃 (금 테) · 흉갑의 금실 · 짙은 옆판 ──
    P = Part(g + '.collar')
    limb(P, V(0, .008, 1.405), V(0, .008, 1.5), [(0, .066 * s * bw, .064 * s), (1, .058 * s * bw, .057 * s)], inner, None, segs=14, caps=(False, False))
    limb(P, V(0, .008, 1.495), V(0, .008, 1.508), [(0, .06 * s * bw, .059 * s), (1, .06 * s * bw, .059 * s)], gold, None, segs=14, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.40 * s, 1.46 * s), 'spine': 1 - smooth(co.z, 1.40 * s, 1.46 * s)}, subsurf=0); self.add(g, ob)
    P = Part(g + '.filigree')
    fy = lambda z: -(self.torso_r(z, 1.0, .01)[1]) + self.torso_r(z, 1.0, .01)[2]
    # 가슴 위 목선의 금테 (깃 아래로 V)
    for sx in (1, -1):
        limb(P, V(sx * .05, 0, 1.40) + Vector((0, fy(1.40), 0)), V(0, 0, 1.3) + Vector((0, fy(1.3) - .004, 0)), [(0, .007, .004), (1, .006, .004)], gold, None, segs=4)
    # 가운데 세로 금줄과 양옆으로 갈라지는 덩굴
    pts = [V(0, 0, z) + Vector((0, fy(z) - .004, 0)) for z in (1.3, 1.22, 1.14, 1.07)]
    for a, b in zip(pts, pts[1:]): limb(P, a, b, [(0, .008, .004), (1, .008, .004)], gold, None, segs=4)
    for sx in (1, -1):
        for z0, z1, x1 in ((1.26, 1.19, .07), (1.17, 1.1, .06)):
            limb(P, V(0, 0, z0) + Vector((0, fy(z0) - .004, 0)), V(sx * x1, 0, z1) + Vector((0, fy(z1) - .002, 0)), [(0, .006, .004), (1, .004, .003)], gold, None, segs=4)
    # 짙은 옆판 (겨드랑이 아래에서 허리까지)
    for sx in (1, -1):
        for z in (1.28, 1.2, 1.12):
            rx, ry, cy = self.torso_r(z, 1.0, .012)
            blob(P, Vector((sx * rx * .98, cy + .006, z * s)), (.014 * s, .05 * s, .05 * s), inner, None, segs=8, rings=5)
    # 금 허리띠 + 가운데 고리 장식
    rx, ry, cy = self.torso_r(1.04, 1.0, .016)
    loft(P, [(Vector((0, cy, (1.04 - .02) * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry), (Vector((0, cy, (1.04 + .02) * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry)], gold, None, segs=18, caps=(False, False))
    blob(P, Vector((0, cy - ry - .006, 1.04 * s)), (.024 * s, .008 * s, .026 * s), gold, None, segs=8, rings=5)
    blob(P, Vector((0, cy - ry - .012, 1.04 * s)), (.011 * s, .005 * s, .012 * s), halo, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # ── 겹 치마: 안은 짙은 회색, 바깥은 상아 — 둘 다 앞이 트였다 (바깥이 더 넓게 트여 안 치마가 비친다) ──
    table = [(1.03, .128, .096), (.94, .17, .128), (.8, .2, .152), (.6, .226, .172), (.4, .25, .19), (.2, .272, .208), (.07, .29, .222)]
    def ring(z_off, grow):
        return [(V(0, .01, z), rx * s + grow, ry * s + grow) for z, rx, ry in table[:-1]] + [(V(0, .01, table[-1][0] + z_off), table[-1][1] * s + grow, table[-1][2] * s + grow)]
    P = Part(g + '.underskirt')
    arcloft(P, ring(0, .004), under, math.radians(110), math.radians(430), segs=18)
    ob = finish(P); bind(ob, self.arm, gown_w(self)); self.add(g, ob)
    P = Part(g + '.overskirt')
    arcloft(P, ring(.05, .016), skirt, math.radians(132), math.radians(408), segs=18)
    # 바깥 자락 밑단의 금 띠 · 트인 앞섶 가장자리의 금줄
    rx, ry = table[-1][1] * s + .018, table[-1][2] * s + .018
    z0 = table[-1][0] + .05
    arcloft(P, [(V(0, .01, z0 + .02), rx * .985, ry * .985), (V(0, .01, z0), rx, ry)], gold, math.radians(132), math.radians(408), segs=18)
    for a0 in (132, 48):
        t0 = math.radians(a0)
        pts = [V(0, .01, z) + Vector((math.cos(t0) * (rx_ * s + .02), -math.sin(t0) * (ry_ * s + .02), 0)) for z, rx_, ry_ in table[:-1]]
        for p0, p1 in zip(pts, pts[1:]): limb(P, p0, p1, [(0, .006, .006), (1, .006, .006)], gold, None, segs=5)
    ob = finish(P); bind(ob, self.arm, gown_w(self)); self.add(g, ob)
    # 앞의 짧은 상아 허리 갑 두 장 (허벅지 중간까지 · 금 테)
    P = Part(g + '.tassets')
    tt = table[:3]
    for a0, a1 in ((60, 86), (94, 120)):
        arcloft(P, [(V(0, .01, z), rx_ * s + .026, ry_ * s + .026) for z, rx_, ry_ in tt], plate, math.radians(a0), math.radians(a1), segs=5)
        rx_, ry_ = tt[-1][1] * s + .028, tt[-1][2] * s + .028
        arcloft(P, [(V(0, .01, tt[-1][0] + .016), rx_, ry_), (V(0, .01, tt[-1][0]), rx_, ry_)], gold, math.radians(a0), math.radians(a1), segs=5)
    ob = finish(P); bind(ob, self.arm, gown_w(self)); self.add(g, ob)
    # ── 머리: 짙은 갈색 올림머리 (뒤통수 위로 틀어 올린 쪽 · 흐트러진 앞머리 · 관자놀이와 목덜미로 흘러내린 잔머리) ──
    hc0, hs = _head_tools(self)
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.haircap')
    blob(P, V(0, .006, 1.632), (R[0] * 1.06, R[1] * 1.04, R[2] * 1.03), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.03 * s and co.z < 1.668 * s and abs(co.x) < .076 * s) or co.z < 1.52 * s or (co.y < -.06 * s and co.z < 1.585 * s))
    blob(P, V(-.028, -.072, 1.708), (.062 * s, .05 * s, .03 * s), hm, None, segs=10, rings=7)   # 이마로 흐트러진 앞머리
    blob(P, V(.036, -.07, 1.69), (.03 * s, .03 * s, .03 * s), hm, None, segs=8, rings=6)
    blob(P, V(0, .07, 1.74), (.066 * s, .058 * s, .054 * s), hm, None, segs=12, rings=8)        # 틀어 올린 쪽
    blob(P, V(.03, .1, 1.71), (.04 * s, .036 * s, .036 * s), hm, None, segs=10, rings=6)        # 쪽에서 비어져 나온 머리 다발
    blob(P, V(-.034, .094, 1.77), (.034 * s, .03 * s, .03 * s), hm, None, segs=8, rings=6)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    P = Part(g + '.strands')   # 관자놀이에서 턱께까지 · 목덜미로 흘러내린 잔머리
    for sx in (1, -1):
        a = hs(V(sx * .086, -.04, 1.64)); b = hs(V(sx * .1, -.05, 1.55)); c = hs(V(sx * .094, -.04, 1.49))
        limb(P, a, b, [(0, .014 * s, .01 * s), (1, .012 * s, .008 * s)], hm, None, segs=6)
        limb(P, b, c, [(0, .012 * s, .008 * s), (1, .004 * s, .004 * s)], hm, None, segs=6)
        limb(P, hs(V(sx * .04, .1, 1.56)), hs(V(sx * .05, .095, 1.47)), [(0, .012 * s, .008 * s), (1, .004 * s, .004 * s)], hm, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    _halo(self, g, halo)


NEW228 = {'magwi': magwi}
