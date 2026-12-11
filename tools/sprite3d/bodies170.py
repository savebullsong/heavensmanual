"""170차: 배급 서큐버스(qr) — 13층 아래 마을의 서큐버스 (사용자 컨셉 전신 그림).
관문 서큐버스(1~12층 · 'succubus')는 바닥까지 끌리는 진홍 치마였다. 배급 서큐버스는:
  검은 레이스 미니 원피스(코르셋 위 · 허벅지 중간에서 끝나는 레이스 밑단) · 맨다리 · 발목 사슬을 감은 굽 높은 신,
  어깨에서 바닥까지 끌리는 앞이 트인 검은 레이스 겉옷(안감은 포도주빛) — 나팔처럼 벌어진 긴 소매,
  치마 앞으로 늘어진 가는 사슬 · 초커와 붉은 보석 · 보랏빛 검은 물결 긴 머리 · 위로 솟아 뒤로 감기는 뿔.
  (박쥐 날개 · 스페이드 꼬리는 게임이 따로 붙인다)
색은 게임이 입힌다 — 살 1 · 머리 2 · 코르셋 3 · 미니 원피스 4 · 신 5 · 눈 6 · 안감 9 · 보석 12 · 뿔 13 · 사슬 14 · 레이스 15"""
import math
from mathutils import Vector
from rig import Part, loft, limb, blob, finish, bind, smooth, autow
from dreambodies import rmat, _spine_w, arcloft, gown_w, _skirt, _head_tools, _long_hair, _sleeves, _interp


def rsuccubus(self, g):
    s, V = self.s, self.V
    bodice = rmat('top', .55, .4)        # 검은 코르셋 (붉은 비침)
    dress = rmat('bottom', .7, .25)      # 검은 레이스 미니 원피스
    lining = rmat('gown', .8, .15)       # 포도주빛 안감
    lace = rmat('dark', .9, .06)         # 검은 레이스 (겉옷)
    chain = rmat('metal', .25, .7, .85)  # 사슬
    gem = rmat('crest', .2, .85)         # 붉은 보석
    horn = rmat('wood', .3, .6)
    hm = rmat('hair', .45, .5)
    skin = rmat('skin', .55, .35)
    sw = _spine_w(s)
    bw = self.bw
    # 맨다리 + 굽 높은 검은 신 (발목에 사슬)
    shoe = rmat('shoe', .35, .6)
    self.legs(g, skin, shoe, foot=.8)
    for k in 'LR':
        an = self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.anklet.{k}')
        for n in range(10):
            a = 2 * math.pi * n / 10
            blob(P, an + Vector((math.cos(a) * .046 * s, math.sin(a) * .048 * s, .03 + .004 * math.sin(a * 2))), (.008, .008, .008), chain, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'shin.{k}'], power=8), subsurf=0); self.add(g, ob)
    # 코르셋: 허리를 조이고 가슴 위로는 살갗 (어깨를 드러낸 깃)
    def corset(rings):
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = .87 if 1.0 < z < 1.2 else 1.0
            out.append((c, u, v, rs * k + .003, rf * k + .005))
        return out
    self.torso(g, skin, bodice, hem=1.31, extra=corset)
    self.head(g)
    self.arms(g, None); self.hands(g)
    # 긴 겉옷의 소매: 어깨부터 덮고 손목에서 크게 벌어진다 (끝동은 안감)
    _sleeves(self, g, lace, lining, bell=1.45, start=0.0, cuff_r=.095)
    # 가슴 위 레이스 깃 + 코르셋 앞의 엇갈린 끈 (붉은 안감 색)
    P = Part(g + '.collar')
    loft(P, [(V(0, -.012, 1.295), Vector((0, -1, 0)), Vector((1, 0, 0)), .19 * s * bw + .012, .118 * s + .01),
             (V(0, -.01, 1.325), Vector((0, -1, 0)), Vector((1, 0, 0)), .198 * s * bw + .013, .112 * s + .01)], lace, None, segs=20, caps=(False, False))
    for n in range(4):
        z = 1.07 + n * .05
        limb(P, V(-.03, -.1, z), V(.03, -.1, z + .04), [(0, .005, .004), (1, .005, .004)], lining, None, segs=4)
        limb(P, V(.03, -.1, z), V(-.03, -.1, z + .04), [(0, .005, .004), (1, .005, .004)], lining, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw); self.add(g, ob)
    # 초커 + 붉은 보석 + 가슴께로 늘어진 가는 사슬
    P = Part(g + '.choker')
    limb(P, V(0, .005, 1.455), V(0, .005, 1.485), [(0, .055 * s, .053 * s), (1, .055 * s, .053 * s)], lace, None, segs=14, caps=(False, False))
    blob(P, V(0, -.052, 1.465), (.015 * s, .008 * s, .018 * s), gem, None, segs=8, rings=5)
    for n in range(6):
        blob(P, V(0, -.056 - n * .006, 1.44 - n * .03), (.006, .005, .009), chain, None, segs=6, rings=4)
    blob(P, V(0, -.09, 1.26), (.011 * s, .006 * s, .014 * s), gem, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.40 * s, 1.45 * s), 'spine': 1 - smooth(co.z, 1.40 * s, 1.45 * s)}); self.add(g, ob)
    # 미니 원피스: 허리에서 허벅지 중간까지 (밑단은 레이스 송이)
    table = [(1.06, .12, .092), (1.0, .148, .112), (.93, .168, .128), (.86, .182, .14), (.79, .192, .148)]
    _skirt(self, g, table, dress, trim=lace, trim_z=.815)
    P = Part(g + '.hem')
    for i in range(24):
        a = 2 * math.pi * i / 24
        blob(P, V(0, .01, .79) + Vector((math.cos(a) * (.192 * s + .008), -math.sin(a) * (.148 * s + .008), -.006 * (i % 2))), (.017 * s, .013 * s, .016 * s), lace, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, gown_w(self), subsurf=0); self.add(g, ob)
    # 원피스 앞으로 늘어진 사슬 둘 (허리 고리에서)
    P = Part(g + '.chains')
    for x0, sag, n in ((.12, .1, 12), (.16, .2, 16)):
        for k in range(n + 1):
            t = k / n * 2 - 1
            z = .99 - sag * (1 - t * t)
            rx, ry = _interp(table, max(.79, z))
            ang = math.acos(max(-1, min(1, (t * x0) / (rx * s + .02))))
            p = V(0, .01, z) + Vector((math.cos(ang) * (rx * s + .016), -math.sin(ang) * (ry * s + .016), 0))
            blob(P, p, (.008, .006, .008), chain, None, segs=6, rings=4)
    for sx in (1, -1):
        blob(P, V(sx * .14, -.085, .99), (.014 * s, .009 * s, .014 * s), chain, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, gown_w(self), subsurf=0); self.add(g, ob)
    # 긴 겉옷: 어깨에서 바닥까지, 앞이 트였다 (뒤와 옆을 덮는다 · 안감은 포도주빛) — 위는 등뼈, 아래로 갈수록 다리를 따라간다
    coat = [(1.31, .205, .13), (1.18, .2, .14), (1.04, .19, .15), (.86, .22, .17), (.64, .25, .2), (.42, .28, .225), (.2, .31, .25), (.04, .34, .27)]
    gw = gown_w(self)
    def coat_w(co):
        u = smooth(co.z, .95 * s, 1.12 * s)
        w = {k: v * (1 - u) for k, v in gw(co).items()}
        w['spine'] = w.get('spine', 0) + u
        return w
    P = Part(g + '.coat')
    rings = [(V(0, .02, z), rx * s + .016, ry * s + .016) for z, rx, ry in coat]
    arcloft(P, rings, lace, math.radians(124), math.radians(416), segs=20)
    rings_in = [(V(0, .02, z), rx * s + .01, ry * s + .01) for z, rx, ry in coat]
    arcloft(P, rings_in, lining, math.radians(124), math.radians(416), segs=20)
    for i in range(23):   # 밑단의 찢긴 레이스 물결 (바닥에 끌린다)
        t = math.radians(124) + math.radians(292) * i / 22
        rx, ry = coat[-1][1], coat[-1][2]
        blob(P, V(0, .02, .05) + Vector((math.cos(t) * (rx * s + .02), -math.sin(t) * (ry * s + .02), -.01 * (i % 3))), (.026 * s, .02 * s, .022 * s), lace, None, segs=6, rings=4)
    for sgn in (1, -1):   # 트인 앞자락 가장자리의 사슬 장식
        t0 = math.radians(124 if sgn > 0 else 56)
        for z, rx, ry in coat[1:-1]:
            p = V(0, .02, z) + Vector((math.cos(t0) * (rx * s + .02), -math.sin(t0) * (ry * s + .02), 0))
            blob(P, p, (.008, .006, .008), chain, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, coat_w); self.add(g, ob)
    # 머리: 보랏빛 검은 물결 긴 머리 (엉덩이께까지 · 조금 넓게)
    _long_hair(self, g, hm, .82, width=1.14)
    # 뿔: 정수리 양옆에서 위로 솟아 바깥 뒤로 휘고 끝이 앞으로 살짝 말린다 (관문 서큐버스보다 위로 곧게)
    hc0, hs = _head_tools(self)
    P = Part(g + '.horns')
    path = [(.05, -.03, 1.72), (.064, -.022, 1.78), (.08, -.006, 1.835), (.1, .02, 1.875), (.122, .052, 1.895), (.14, .085, 1.885), (.15, .105, 1.86), (.148, .1, 1.835)]
    for sx in (1, -1):
        pts = [hs(V(sx * x, y, z)) for x, y, z in path]
        n = len(pts) - 1
        for k in range(n):
            r0 = (.027 - .021 * k / n) * s; r1 = (.027 - .021 * (k + 1) / n) * s
            limb(P, pts[k], pts[k + 1], [(0, r0, r0), (1, r1, r1)], horn, None, segs=8)
            if k: blob(P, pts[k], (r0, r0, r0), horn, None, segs=8, rings=5)
        for k in (2, 4):
            blob(P, pts[k], ((.027 - .021 * k / n) * s * 1.18,) * 3, horn, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


NEW170 = {'rsuccubus': rsuccubus}
