"""103차 전용 몸 둘.
한 권사 (서울 옛 동네): 짙은 남색 재킷과 무릎 아래 A라인 치마, 흰 셔츠(깃이 재킷 밖으로), 남색 굽 낮은 구두, 검은 머리를 뒤로 틀어 올리고
          귀밑에 잔머리 몇 가닥, 작은 진주 귀걸이. 구역: 재킷 3 · 치마 4 · 구두 5 · 셔츠 9 · 진주 12 · 단추 14 · 머리 2 · 살 1
인시토르 (지옥 13층 아래 계단 앞): 거대한 여자 악마 — 머리보다 긴 뿔 한 쌍이 뒤로 휘어 하늘로 솟고, 칠흑 긴 머리, 목까지 덮은 검은 긴 옷의
          찢어진 밑단, 어깨의 뼈 가시, 길고 검은 손톱. (꼬리는 게임이 붙여 살랑이게 한다)
          구역: 살 1 · 머리 2 · 옷 3 · 치맛자락 4 · 신 5 · 눈 6 · 안감 9 · 빛 12 · 뿔 13 · 손톱 14 · 그림자 천 15"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, finish, bind, smooth, rigid
from dreambodies import rmat, _spine_w, arcloft, gown_w, _skirt, _head_tools


def kwonsa(self, g):
    s, V = self.s, self.V
    jacket = rmat('top', .7, .18); skirt = rmat('bottom', .8, .12); shirt = rmat('gown', .75, .15)
    shoe = rmat('shoe', .35, .55); pearl = rmat('crest', .15, .9); btn = rmat('metal', .4, .5, .4)
    hm = rmat('hair', .45, .5); skin = rmat('skin', .55, .35)
    sw = _spine_w(s)
    self.legs(g, skirt, shoe, bare_below=skin, foot=.8)
    self.torso(g, shirt, shirt, hem=0)
    self.head(g)
    self.arms(g, jacket, 1.92, wide=1.0); self.hands(g)
    # 재킷 몸판: 가슴께는 V자로 열려 흰 셔츠가 보이고, 허리 단추 아래로 다시 조금 벌어진다 (엉덩이를 덮는 길이)
    P = Part(g + '.jacket')
    up, low = [], []
    for z in (1.43, 1.37, 1.3, 1.22):
        rx, ry, cy = self.torso_r(z, 1.05, .006)
        up.append((Vector((0, cy, z * s)), rx, ry))
    for z in (1.22, 1.14, 1.06, .98, .9):
        rx, ry, cy = self.torso_r(z, 1.06, .008)
        low.append((Vector((0, cy, z * s)), rx * (1.04 if z < 1.0 else 1), ry * (1.05 if z < 1.0 else 1)))
    arcloft(P, up, jacket, math.radians(118), math.radians(422), segs=20)
    arcloft(P, low, jacket, math.radians(96), math.radians(444), segs=20)
    # 깃 (V선을 따라 접힌 라펠)
    for sx in (1, -1):
        a = V(sx * .05, -.128, 1.42); b = V(sx * .018, -.14, 1.22)
        limb(P, a, b, [(0, .02 * s, .006 * s), (1, .008 * s, .004 * s)], jacket, None, segs=5)
    blob(P, V(0, -.142, 1.18), (.01 * s, .006 * s, .01 * s), btn, None, segs=6, rings=4)   # 단추 하나
    blob(P, V(.07, -.135, 1.12), (.03 * s, .004 * s, .004 * s), jacket, None, segs=6, rings=3)   # 주머니 덮개
    ob = finish(P); bind(ob, self.arm, lambda co: gown_w(self)(co) if co.z < .98 * s else sw(co)); self.add(g, ob)
    # 셔츠 깃: 재킷 깃 위로 접혀 나온 흰 깃
    P = Part(g + '.collar')
    for sx in (1, -1):
        limb(P, V(sx * .04, -.06, 1.47), V(sx * .03, -.118, 1.4), [(0, .016 * s, .006 * s), (1, .01 * s, .004 * s)], shirt, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.40 * s, 1.46 * s), 'spine': 1 - smooth(co.z, 1.40 * s, 1.46 * s)}); self.add(g, ob)
    # 치마: 무릎 조금 아래까지, 아래로 살짝 퍼지는 A라인
    table = [(1.0, .142, .108), (.88, .172, .13), (.72, .19, .145), (.56, .204, .156), (.44, .214, .164)]
    _skirt(self, g, table, skirt)
    # 머리: 뒤로 단정히 틀어 올림 (뒤통수 아래 쪽 둥근 쪽머리) · 옆으로 넘긴 앞머리 · 귀밑 잔머리
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .01, 1.632), (R[0] * 1.04, R[1] * 1.04, R[2] * 1.02), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.03 * s and co.z < 1.675 * s) or co.z < 1.55 * s or (co.z < 1.6 * s and co.y < .03 * s))
    blob(P, V(-.03, -.068, 1.71), (.07 * s, .044 * s, .03 * s), hm, None, segs=10, rings=7)       # 옆으로 넘긴 앞머리
    blob(P, V(0, .112, 1.6), (.058 * s, .045 * s, .05 * s), hm, None, segs=12, rings=8)          # 쪽머리
    blob(P, V(.015, .13, 1.62), (.036 * s, .03 * s, .03 * s), hm, None, segs=8, rings=6)
    for sx, ln in ((1, .1), (-1, .08)):
        limb(P, V(sx * .088, -.04, 1.64), V(sx * .097, -.052, 1.64 - ln), [(0, .01 * s, .008 * s), (1, .003 * s, .003 * s)], hm, None, segs=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 진주 귀걸이
    hc0, hs = _head_tools(self)
    P = Part(g + '.pearls')
    for sx in (1, -1):
        blob(P, hs(V(sx * .097, -.004, 1.578)), (.011 * s, .011 * s, .011 * s), pearl, None, segs=8, rings=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def insitor(self, g):
    s, V = self.s, self.V
    robe = rmat('top', .8, .12); hem = rmat('bottom', .85, .1); lining = rmat('gown', .8, .15); shade = rmat('dark', .9, .05)
    horn = rmat('wood', .35, .55); nail = rmat('metal', .25, .7, .2); glow = rmat('crest', .15, .95); hm = rmat('hair', .5, .45)
    skin = rmat('skin', .7, .25)
    sw = _spine_w(s)
    rnd = random.Random(103)
    self.legs(g, shade, rmat('shoe', .5, .4), foot=.9)
    def lean(rings):   # 가늘고 긴 몸 (허리가 좁고 어깨는 각졌다)
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = .9 if 1.0 < z < 1.22 else 1.06 if z > 1.32 else 1.0
            out.append((c, u, v, rs * k + .004, rf * k + .006))
        return out
    self.torso(g, robe, robe, hem=0, extra=lean)
    self.head(g)
    self.arms(g, robe, 1.6, wide=1.12); self.hands(g, skin)
    # 목까지 덮은 높은 깃 (목을 감싼 검은 천)
    P = Part(g + '.collar')
    limb(P, V(0, .006, 1.4), V(0, .006, 1.5), [(0, .066 * s, .064 * s), (1, .058 * s, .056 * s)], robe, None, segs=14, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.40 * s, 1.46 * s), 'spine': 1 - smooth(co.z, 1.40 * s, 1.46 * s)}); self.add(g, ob)
    # 어깨의 뼈 가시 (셋씩, 바깥으로 휘어 솟는다)
    P = Part(g + '.spikes')
    for sx in (1, -1):
        sh = self.bones['upper_arm.L' if sx > 0 else 'upper_arm.R'][0]
        for n in range(3):
            base = sh + Vector((sx * (.01 + n * .018) * s, (n - 1) * .03 * s, .03 * s))
            tip = base + Vector((sx * (.04 + n * .01) * s, (n - 1) * .01 * s, (.11 - n * .025) * s))
            limb(P, base, tip, [(0, .016 * s, .016 * s), (1, .002 * s, .002 * s)], horn, None, segs=6)
    ob = finish(P); bind(ob, self.arm, sw); self.add(g, ob)
    # 긴 옷: 허리에서 발목까지, 밑단은 찢어져 들쭉날쭉 (안감이 비친다)
    table = [(1.02, .13, .1), (.9, .17, .13), (.7, .2, .155), (.48, .226, .176), (.26, .25, .195), (.08, .27, .21)]
    _skirt(self, g, table, hem, trim=lining, trim_z=.11)
    P = Part(g + '.rags')
    for i in range(22):
        a = 2 * math.pi * i / 22 + rnd.uniform(-.06, .06)
        ln = rnd.uniform(.03, .1) * s
        top = V(0, .01, .1) + Vector((math.cos(a) * (.27 * s + .006), -math.sin(a) * (.21 * s + .006), 0))
        limb(P, top, top + Vector((math.cos(a) * .012, -math.sin(a) * .012, -ln)), [(0, .026 * s, .008 * s), (1, .006 * s, .003 * s)], hem, None, segs=5)
    ob = finish(P); bind(ob, self.arm, gown_w(self), subsurf=0); self.add(g, ob)
    # 길고 검은 손톱 (넷씩, 끝이 안으로 휜다)
    for k in 'LR':
        bn = f'hand.{k}'
        a, b = self.bones[bn][0], self.bones[bn][1]
        d = (b - a).normalized()
        P = Part(f'{g}.nail.{k}')
        for f in range(4):
            side = (f - 1.5) * .013 * s
            base = b + Vector((side, -.008 * s, 0))
            mid = base + d * .07 * s + Vector((0, -.018 * s, 0))
            tip = mid + d * .045 * s + Vector((0, .022 * s, 0))
            limb(P, base, mid, [(0, .008 * s, .008 * s), (1, .006 * s, .006 * s)], nail, None, segs=5)
            limb(P, mid, tip, [(0, .006 * s, .006 * s), (1, .0015 * s, .0015 * s)], nail, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(bn)); self.add(g, ob)
    # 머리: 칠흑 긴 머리 (허리 아래까지, 등 뒤로 흘러내린다) · 가운데 가르마
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .012, 1.628), (R[0] * 1.08, R[1] * 1.06, R[2] * 1.03), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.035 * s and co.z < 1.67 * s and abs(co.x) < .085 * s) or co.z < 1.5 * s)
    for sx in (1, -1):
        limb(P, V(sx * .07, .04, 1.6), V(sx * .1, .1, .92), [(0, .05 * s, .04 * s), (.5, .06 * s, .035 * s), (1, .03 * s, .02 * s)], hm, None, segs=10)
        limb(P, V(sx * .09, -.03, 1.6), V(sx * .12, -.05, 1.22), [(0, .022 * s, .018 * s), (1, .006 * s, .006 * s)], hm, None, segs=6)
    limb(P, V(0, .09, 1.62), V(0, .16, .88), [(0, .07 * s, .045 * s), (.5, .08 * s, .04 * s), (1, .035 * s, .02 * s)], hm, None, segs=10)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0} if co.z > 1.5 * s else {'head': .3, 'spine': .7}); self.add(g, ob)
    # 빛나는 눈 (붉은 금빛)
    hc0, hs = _head_tools(self)
    P = Part(g + '.eyes')
    for sx in (1, -1):
        blob(P, hs(V(sx * .034, -.097, 1.626)), (.016 * s, .006 * s, .009 * s), glow, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 거대한 뿔: 정수리 양옆에서 뒤로 넘어가며 크게 휘어 하늘로 솟는다 (머리 길이의 세 배 남짓) · 마디 고리
    P = Part(g + '.horns')
    path = [(.045, -.03, 1.715), (.075, -.005, 1.79), (.115, .05, 1.85), (.165, .12, 1.9), (.215, .2, 1.95), (.26, .27, 2.02), (.29, .31, 2.11), (.3, .31, 2.21), (.29, .27, 2.3), (.265, .21, 2.36)]
    for sx in (1, -1):
        pts = [hs(V(sx * x, y, z)) for x, y, z in path]
        n = len(pts) - 1
        for k in range(n):
            r0 = (.056 - .046 * k / n) * s; r1 = (.056 - .046 * (k + 1) / n) * s
            limb(P, pts[k], pts[k + 1], [(0, r0, r0), (1, r1, r1)], horn, None, segs=9)
            if k: blob(P, pts[k], (r0, r0, r0), horn, None, segs=9, rings=5)
        for k in (1, 2, 3, 4, 5, 6):
            blob(P, pts[k], ((.056 - .046 * k / n) * s * 1.15,) * 3, horn, None, segs=9, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


NEW103 = {'kwonsa': kwonsa, 'insitor': insitor}
