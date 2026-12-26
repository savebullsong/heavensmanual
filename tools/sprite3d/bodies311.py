"""311차 바바오요: 카차리의 여인 · 장의사 로메로 · (수첩 달린) 기관단총
구역(색은 게임이 입힌다): 살 1 · 머리 2 · 윗옷 3 · 아래 4 · 신 5 · 눈 6 · 숄 · 안감 9 · 셔츠 · 레이스 10 · 띠 12 · 자루 13 · 금 14 · 모자 · 겉옷 15"""
import math
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools, arcloft, _skirt, gown_w, _long_hair
from bodies43 import _hold


def _dama(self, g, gun=False):
    """카차리 언덕의 마법에 걸린 여인: 맨발 · 발목까지 층층이 내려오는 상아빛 민속 드레스(밑단마다 금실 띠 · 어깨를 드러낸 넓은 레이스 깃) ·
    허리까지 내려오는 검은 머리와 옆머리에 꽂은 금빗 · 금 목걸이와 귀걸이"""
    s, V = self.s, self.V
    dress = rmat('top', .75, .15); skirt = rmat('bottom', .75, .15); lace = rmat('bandage', .85, .08)
    gold = rmat('metal', .22, .8, .95); sash = rmat('crest', .7, .2); hm = rmat('hair', .45, .5)
    self.legs(g, skirt, rmat('skin', .55, .35), foot=.78)   # 다리는 치마 빛 (걸을 때 치마 밖으로 비쳐도 맨살이 튀지 않게)
    self.torso(g, dress, dress, hem=0, extra=lambda rings: [(c, u, v, rs * 1.02 + .004, rf * 1.04 + .006) for c, u, v, rs, rf in rings])
    self.head(g); self.arms(g, None); self.hands(g)
    _skirt(self, g, [(1.03, .158, .13), (.9, .212, .178), (.7, .25, .206), (.5, .285, .23), (.3, .31, .245), (.16, .335, .262)], skirt)
    # 층층 밑단: 세 겹 주름 띠 + 금실
    P = Part(g + '.tiers')
    for z, rx, ry in ((.7, .258, .214), (.46, .3, .242), (.18, .345, .272)):
        for k in range(30):
            a0, a1 = math.tau * k / 30, math.tau * (k + 1) / 30
            w0, w1 = 1 + .03 * (k % 2), 1 + .03 * ((k + 1) % 2)
            p0 = V(math.cos(a0) * rx * w0, math.sin(a0) * ry * w0, z); p1 = V(math.cos(a1) * rx * w1, math.sin(a1) * ry * w1, z)
            limb(P, p0, p1, [(0, .011 * s, .026 * s), (1, .011 * s, .026 * s)], lace, None, segs=4, caps=(False, False))
            limb(P, p0 + Vector((0, 0, .03 * s)), p1 + Vector((0, 0, .03 * s)), [(0, .006 * s, .007 * s), (1, .006 * s, .007 * s)], gold, None, segs=4, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, gown_w(self), subsurf=0); self.add(g, ob)
    # 어깨를 드러낸 넓은 레이스 깃 (위팔까지 덮는 주름 띠) · 허리띠와 늘어진 매듭
    P = Part(g + '.ruffle')
    rows = [(1.41, .2, .128), (1.36, .245, .158), (1.3, .264, .178), (1.25, .27, .184), (1.22, .2, .15)]
    loft(P, [(V(0, .004, z), Vector((0, -1, 0)), Vector((1, 0, 0)), rx * s * self.bw, ry * s) for z, rx, ry in rows], lace, None, segs=26, caps=(False, False))
    for k in range(26):
        a = math.tau * k / 26
        c = V(math.cos(a) * .268 * self.bw, .004 + math.sin(a) * .178, 1.25)
        blob(P, c, (.02 * s, .018 * s, .02 * s), lace, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, _spine_w(s)); self.add(g, ob)
    P = Part(g + '.sash')
    self.torso_band(P, 1.03, sash, grow=1.08, h=.032, add=.008)
    for sx, ln in ((.02, .42), (-.03, .34)):
        limb(P, V(.09 + sx, -.13, 1.02), V(.13 + sx * 1.6, -.2, 1.02 - ln), [(0, .022 * s, .006 * s), (1, .034 * s, .006 * s)], sash, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: _spine_w(s)(co) if co.z > .98 * s else {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 금 목걸이 두 줄 · 가운데 둥근 해 장식
    P = Part(g + '.neck')
    for r0, dz in ((.07, .0), (.095, -.035)):
        for n in range(13):
            a = math.pi * (.08 + .84 * n / 12)
            blob(P, V(math.cos(a) * r0, -.03 - math.sin(a) * r0 * .95, 1.45 + dz - math.sin(a) * .05), (.008 * s, .007 * s, .009 * s), gold, None, segs=6, rings=4)
    blob(P, V(0, -.142, 1.345), (.026 * s, .007 * s, .026 * s), gold, None, segs=12, rings=6)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    # 팔찌
    for k in 'LR':
        el, wr = self.bones[f'forearm.{k}'][0], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.bangle.{k}')
        for t in (.84, .9):
            c = el + (wr - el) * t
            limb(P, c, c + (wr - el) * .03, [(0, .034 * s, .034 * s), (1, .034 * s, .034 * s)], gold, None, segs=10, caps=(False, False))
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}'), subsurf=0); self.add(g, ob)
    # 허리 아래까지 흐르는 검은 머리 · 앞가르마 · 옆머리의 금빗과 붉은 꽃 · 귀걸이
    _long_hair(self, g, hm, .84, front=True, width=1.1)
    hc0, hs = _head_tools(self)
    P = Part(g + '.comb')
    for sx in (1, -1):   # 앞가르마에서 귀 앞으로 내려오는 옆머리
        pts = [hs(V(sx * .012, -.092, 1.735)), hs(V(sx * .07, -.098, 1.69)), hs(V(sx * .1, -.06, 1.6)), hs(V(sx * .1, -.045, 1.5)), V(sx * .105, -.06, 1.36), V(sx * .1, -.09, 1.2)]
        for n, (a, b) in enumerate(zip(pts, pts[1:])):
            limb(P, a, b, [(0, .024 * s, .014 * s), (1, (.024 if n < 4 else .008) * s, .013 * s)], hm, None, segs=6)
        c = hs(V(sx * .108, -.012, 1.565))   # 귀걸이
        blob(P, c, (.011 * s, .011 * s, .011 * s), gold, None, segs=6, rings=4); limb(P, c, c + Vector((0, 0, -.045 * s)), [(0, .005 * s, .005 * s), (1, .014 * s, .008 * s)], gold, None, segs=5)
    cb = hs(V(.092, -.03, 1.72))
    for n in range(5):
        limb(P, cb + Vector((.004, (n - 2) * .014 * s, 0)), cb + Vector((.02 * s, (n - 2) * .02 * s, .05 * s)), [(0, .005 * s, .006 * s), (1, .004 * s, .007 * s)], gold, None, segs=4)
    limb(P, cb + Vector((.004, -.034 * s, 0)), cb + Vector((.004, .034 * s, 0)), [(0, .01 * s, .012 * s), (1, .01 * s, .012 * s)], gold, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.4 * s, 1.5 * s), 'spine': 1 - smooth(co.z, 1.4 * s, 1.5 * s)}, subsurf=0); self.add(g, ob)
    if gun:   # 오른손의 빛나는 리볼버 (금빛 · 은빛은 게임이 14번 색으로)
        G = lambda x, y, z: Vector((x, -z, y)); fwd = G(0, -1, 0)
        dark = rmat('wood', .5, .3)
        P = Part(g + '.gun')
        wr, hd = self.bones['forearm.R'][1], self.bones['hand.R'][1]
        grip = (wr + hd) / 2 + Vector((0, -.008, 0))
        limb(P, grip + G(0, .015, .04), grip + G(0, .0, -.065), [(0, .018, .026), (1, .022, .032)], dark, None, segs=7)
        limb(P, grip + G(0, .04, .075), grip + G(0, .04, .075) + fwd * .1, [(0, .022, .03), (1, .022, .03)], gold, None, segs=8)
        limb(P, grip + G(0, .035, .07) + fwd * .03, grip + G(0, .035, .07) + fwd * .085, [(0, .034, .034), (1, .034, .034)], gold, None, segs=8)   # 회전식 탄창
        limb(P, grip + G(0, .045, .085) + fwd * .09, grip + G(0, .045, .085) + fwd * .27, [(0, .014, .016), (1, .013, .015)], gold, None, segs=8)
        limb(P, grip + G(0, .045, .105) + fwd * .255, grip + G(0, .045, .12) + fwd * .262, [(0, .004, .006), (1, .003, .004)], gold, None, segs=4)
        ob = finish(P); bind(ob, self.arm, rigid('hand.R'), subsurf=0); self.add(g, ob)


def dama(self, g): _dama(self, g)
def damagun(self, g): _dama(self, g, True)


def romero(self, g):
    """장의사 로메로: 마르고 큰 노신사 · 검은 연미복과 회색 조끼 · 검은 장갑 · 상장(喪章) 띠를 길게 늘어뜨린 실크해트 ·
    움푹한 볼과 처진 콧수염 · 가슴 주머니의 흰 손수건과 회중시계 줄 · 어깨에 걸친 줄자"""
    s, V, bw = self.s, self.V, self.bw
    coat = rmat('top', .55, .35); pants = rmat('bottom', .75, .2); shirt = rmat('bandage', .75, .12); vest = rmat('gown', .7, .2)
    hat = rmat('dark', .35, .6); band = rmat('crest', .7, .2); gold = rmat('metal', .25, .75, .9); hm = rmat('hair', .7, .2); glove = rmat('dark', .6, .3); tape = rmat('wood', .8, .1)
    sw = _spine_w(s)
    self.legs(g, pants, rmat('shoe', .2, .75), foot=.98)
    self.torso(g, coat, pants, hem=.97, grow=1.05)
    self.head(g)
    self.arms(g, coat, 1.98, cuff=shirt); self.hands(g)
    for k in 'LR':   # 소매: 어깨에서 손목까지 이어진 연미복 소매
        a0, a1, wr = self.bones[f'upper_arm.{k}'][0], self.bones[f'upper_arm.{k}'][1], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.sleeve.{k}')
        limb(P, a0 + (a1 - a0) * -.04, a1, [(0, .058 * s, .06 * s), (.4, .056 * s, .058 * s), (1, .048 * s, .05 * s)], coat, None, segs=10)
        limb(P, a1, a1 + (wr - a1) * .9, [(0, .048 * s, .05 * s), (1, .042 * s, .045 * s)], coat, None, segs=10)
        limb(P, a1 + (wr - a1) * .88, a1 + (wr - a1) * .97, [(0, .044 * s, .047 * s), (1, .044 * s, .047 * s)], shirt, None, segs=10)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}'], power=5)); self.add(g, ob)
    # 셔츠 · 조끼 앞판 · 검은 나비넥타이 · 시계 줄 · 손수건
    P = Part(g + '.front')
    for m, zs, k, a0, a1, add in ((shirt, (1.45, 1.38, 1.3), .5, 66, 114, .004), (vest, (1.32, 1.2, 1.08, .98), .74, 52, 128, .006)):
        rows = []
        for z in zs:
            rx, ry, cy = self.torso_r(z, 1.05, .004); rows.append((Vector((0, cy, z * s)), rx * k + add, ry + add))
        arcloft(P, rows, m, math.radians(a0), math.radians(a1), segs=8)
    for sx in (1, -1): limb(P, V(0, -.142, 1.435), V(sx * .045, -.14, 1.44), [(0, .008 * s, .008 * s), (1, .02 * s, .008 * s)], glove, None, segs=5)
    for k in range(3): blob(P, V(0, -.168 - .002 * k, 1.24 - k * .075), (.008 * s, .006 * s, .008 * s), gold, None, segs=6, rings=4)
    pts = [V(.02, -.172, 1.12), V(.055, -.176, 1.085), V(.1, -.162, 1.11)]
    for a, b in zip(pts, pts[1:]): limb(P, a, b, [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], gold, None, segs=4)
    limb(P, V(.112, -.148, 1.31), V(.118, -.15, 1.35), [(0, .02 * s, .006 * s), (1, .008 * s, .004 * s)], shirt, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 연미복 깃 · 무릎 뒤까지 내려오는 두 꼬리
    P = Part(g + '.lapel')
    for sx in (1, -1):
        limb(P, V(sx * .06, -.1, 1.45), V(sx * .05, -.172, 1.16), [(0, .03 * s, .008 * s), (.5, .036 * s, .008 * s), (1, .008 * s, .006 * s)], coat, None, segs=5)
        limb(P, V(sx * .075, .1, 1.02), V(sx * .1, .19, .46), [(0, .085 * s, .02 * s), (.6, .075 * s, .016 * s), (1, .03 * s, .01 * s)], coat, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: sw(co) if co.z > 1.02 * s else {'hips': 1.0}); self.add(g, ob)
    # 목에 건 재단사의 줄자 (관의 치수를 재는) — 두 가닥
    P = Part(g + '.tape')
    for sx, zb in ((1, .92), (-1, 1.0)):
        q = [V(sx * .075, .02, 1.485), V(sx * .1, -.1, 1.43), V(sx * .1, -.17, 1.2), V(sx * .105, -.185, zb)]
        for a, b in zip(q, q[1:]): limb(P, a, b, [(0, .014 * s, .004 * s), (1, .014 * s, .004 * s)], tape, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 검은 장갑
    for k in 'LR':
        wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
        P = Part(f'{g}.glove.{k}')
        limb(P, wr - (hd - wr) * .12, hd + (hd - wr) * .15, [(0, .036 * s, .04 * s), (.4, .044 * s, .05 * s), (1, .03 * s, .038 * s)], glove, None, segs=8)
        ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}'), subsurf=0); self.add(g, ob)
    hc0, hs = _head_tools(self)
    R = (.101 * s, .114 * s, .128 * s)
    # 옆 · 뒤로 넘긴 희끗한 머리 · 길게 처진 콧수염 · 구레나룻
    P = Part(g + '.hair')
    blob(P, V(0, .02, 1.605), (R[0] * 1.05, R[1] * 1.06, R[2] * .95), hm, None, segs=16, rings=10, cut=lambda co: co.z > 1.68 * s or co.z < 1.5 * s or (co.y < -.005 * s and abs(co.x) < .083 * s))
    for sx in (1, -1):
        limb(P, V(sx * .096, -.03, 1.64), V(sx * .086, -.07, 1.54), [(0, .016 * s, .014 * s), (1, .01 * s, .01 * s)], hm, None, segs=5)
        m = [V(sx * .006, -.112, 1.584), V(sx * .036, -.108, 1.572), V(sx * .052, -.1, 1.525), V(sx * .054, -.098, 1.49)]
        for n, (a, b) in enumerate(zip(m, m[1:])): limb(P, a, b, [(0, (.01 - .002 * n) * s, .008 * s), (1, (.008 - .0025 * n) * s, .006 * s)], hm, None, segs=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 실크해트: 넓은 챙 · 높은 통 · 상장 띠가 등 뒤로 두 가닥 늘어진다
    P = Part(g + '.hat')
    c0, c1 = hs(V(0, .006, 1.705)), hs(V(0, .02, 1.965))
    limb(P, c0, c0 + Vector((0, 0, .012 * s)), [(0, .158 * s, .176 * s), (1, .154 * s, .172 * s)], hat, None, segs=24)
    limb(P, c0 + Vector((0, 0, .008 * s)), c1, [(0, .098 * s, .108 * s), (.6, .094 * s, .104 * s), (1, .106 * s, .116 * s)], hat, None, segs=22)
    limb(P, c0 + Vector((0, 0, .014 * s)), c0 + Vector((0, 0, .062 * s)), [(0, .102 * s, .112 * s), (1, .1 * s, .11 * s)], band, None, segs=22, caps=(False, False))
    for sx in (1, -1):
        q = [c0 + Vector((sx * .02 * s, .112 * s, .03 * s)), V(sx * .04, .17, 1.55), V(sx * .06, .2, 1.3), V(sx * .075, .21, 1.12)]
        for a, b in zip(q, q[1:]): limb(P, a, b, [(0, .024 * s, .005 * s), (1, .026 * s, .005 * s)], band, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.35 * s, 1.52 * s), 'spine': 1 - smooth(co.z, 1.35 * s, 1.52 * s)}, subsurf=0); self.add(g, ob)


NEW311 = {'dama': dama, 'damagun': damagun, 'romero': romero}
