"""112차 시안: 맨몸(기본 차림) 유저 캐릭터 손질안 — 게임에는 아직 붙이지 않는다 (견본 굽기 전용).
casual2m / casual2f = 기본 차림(티셔츠 · 청바지 · 운동화)에 디테일을 더하고, 견본용 머리(짧은 결 머리 · 긴 웨이브)를 함께 붙인 몸.
 · 티셔츠: 둥근 목 립 · 소매 끝단 · 밑단이 허리띠를 살짝 덮는다
 · 청바지: 허리띠와 버클 · 앞주머니 선 · 접어 올린 밑단
 · 운동화: 흰 밑창 · 흰 앞코 (구역 10)
 · 머리: 남 — 결이 보이는 짧은 머리(옆 가르마 · 앞머리 결 · 다듬은 옆머리) / 여 — 가운데 가르마 · 얼굴을 감싸는 옆머리 · 등과 어깨 앞으로 흐르는 웨이브"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, finish, bind, smooth, autow
from dreambodies import rmat, _spine_w


def _casual2(self, g, sex):
    s, V = self.s, self.V
    top = rmat('top', .85, .15); bot = rmat('bottom', .8, .15); shoe = rmat('shoe', .5, .4)
    sole = rmat('bandage', .7, .15); belt = rmat('dark', .5, .3); buckle = rmat('metal', .3, .6, .6); hm = rmat('hair', .45, .5)
    sw = _spine_w(s)
    self.torso(g, top, bot, hem=1.0)
    self.head(g); self.arms(g, top, .45); self.hands(g); self.legs(g, bot, shoe, sole=False)
    am = self.p['arm'] * self.bw
    # 소매 끝단 (살짝 두꺼운 띠)
    for k in 'LR':
        sh, el = self.bones[f'upper_arm.{k}'][0], self.bones[f'upper_arm.{k}'][1]
        a = sh + (el - sh) * .4; b = sh + (el - sh) * .47
        P = Part(f'{g}.cuff.{k}')
        limb(P, a, b, [(0, .068 * am, .068 * am), (1, .066 * am, .066 * am)], top, None, segs=12, caps=(False, False))
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['spine', f'upper_arm.{k}'], power=5)); self.add(g, ob)
    # 둥근 목 립 · 밑단 · 허리띠와 버클 · 앞주머니 선
    P = Part(g + '.trim')
    rx, ry, cy = self.torso_r(1.415, 1.0, -.004)
    limb(P, Vector((0, cy, 1.405 * s)), Vector((0, cy, 1.43 * s)), [(0, .06 * s * self.bw, .055 * s), (1, .056 * s * self.bw, .052 * s)], top, None, segs=16, caps=(False, False))
    self.torso_band(P, 1.035, top, grow=1.0, h=.032, add=.004)
    self.torso_band(P, .995, belt, grow=1.0, h=.03, add=.001)
    rx, ry, cy = self.torso_r(.995, 1.0, .001)
    blob(P, Vector((0, cy - ry - .002, .995 * s)), (.018 * s, .006 * s, .014 * s), buckle, None, segs=8, rings=5)
    for sx in (1, -1):
        rx2, ry2, cy2 = self.torso_r(.95, 1.0, -.002)
        limb(P, Vector((sx * rx2 * .45, cy2 - ry2 * .92, .975 * s)), Vector((sx * rx2 * .85, cy2 - ry2 * .55, .9 * s)), [(0, .005 * s, .004 * s), (1, .005 * s, .004 * s)], bot, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': smooth(co.z, .98 * s, 1.12 * s), 'hips': 1 - smooth(co.z, .98 * s, 1.12 * s)}); self.add(g, ob)
    # 접어 올린 밑단 · 운동화 흰 밑창과 앞코
    lg = self.p['leg'] * self.bw * self.p.get('legmass', 1.0)
    for k in 'LR':
        an = self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.cuffleg.{k}')
        limb(P, an + Vector((0, 0, .03 * s)), an + Vector((0, 0, .075 * s)), [(0, .05 * lg, .053 * lg), (1, .049 * lg, .052 * lg)], bot, None, segs=12, caps=(False, False))
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'shin.{k}'], power=8)); self.add(g, ob)
        fm = 1.12 if self.p.get('legmass', 1.0) > 1 else 1.0
        c = Vector((an.x, -.035 * s, .045 * s))
        P = Part(f'{g}.sole.{k}')
        limb(P, c + Vector((0, .108 * s * fm, .01 * s)), c + Vector((0, -.128 * s * fm, .01 * s)), [(0, .052 * s * fm, .014 * s), (.5, .056 * s * fm, .016 * s), (1, .046 * s * fm, .015 * s)], sole, None, segs=10)
        blob(P, c + Vector((0, -.1 * s * fm, .03 * s)), (.04 * s * fm, .03 * s * fm, .028 * s), sole, None, segs=10, rings=6, cut=lambda co: co.z < .01 * s)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'shin.{k}', f'foot.{k}'], power=8)); self.add(g, ob)
    # 견본 머리
    rnd = random.Random(112)
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    if sex == 'm':
        blob(P, V(0, .008, 1.636), (R[0] * 1.03, R[1] * 1.02, R[2] * 1.0), hm, None, segs=16, rings=12,
             cut=lambda co: (co.y < -.028 * s and co.z < 1.69 * s) or co.z < 1.55 * s or (co.z < 1.605 * s and co.y < .03 * s))
        for n in range(26):   # 정수리 결: 앞으로 비스듬히 누운 짧은 다발
            u = rnd.uniform(-1.25, 1.25); v = rnd.uniform(-.2, 1.0)
            x = math.sin(u) * .075 * (1 - .25 * v); y = .05 - v * .1; z = 1.705 + math.cos(u) * .035 * (1 - .4 * abs(v)) + (.012 if v > .5 else 0)
            a = V(x, y, z); b = a + Vector((math.sin(u) * .012, -.032, .006)) * s
            limb(P, a, b, [(0, .022 * s, .018 * s), (1, .008 * s, .006 * s)], hm, None, segs=6)
        limb(P, V(.05, -.07, 1.72), V(-.04, -.098, 1.69), [(0, .03 * s, .02 * s), (.6, .026 * s, .016 * s), (1, .008 * s, .006 * s)], hm, None, segs=8)   # 옆 가르마에서 넘긴 앞머리
        for sx in (1, -1):
            blob(P, V(sx * .09, -.025, 1.61), (.011 * s, .022 * s, .032 * s), hm, None, segs=6, rings=4)   # 다듬은 구레나룻
        blob(P, V(0, .095, 1.6), (.07 * s, .03 * s, .05 * s), hm, None, segs=10, rings=6)   # 뒷머리
    else:
        blob(P, V(0, .006, 1.636), (R[0] * 1.06, R[1] * 1.05, R[2] * 1.02), hm, None, segs=16, rings=12,
             cut=lambda co: (co.y < -.03 * s and co.z < 1.665 * s and abs(co.x) < .074 * s) or co.z < 1.5 * s)
        for sx in (1, -1):   # 가운데 가르마에서 양옆으로 떨어지는 앞머리 · 얼굴을 감싸는 옆머리
            limb(P, V(sx * .012, -.09, 1.735), V(sx * .075, -.085, 1.64), [(0, .022 * s, .016 * s), (1, .016 * s, .014 * s)], hm, None, segs=6)
            pts = [V(sx * .085, -.05, 1.66), V(sx * .1, -.06, 1.56), V(sx * .095, -.055, 1.47), V(sx * .108, -.05, 1.38), V(sx * .1, -.045, 1.3)]
            for k2, (a, b) in enumerate(zip(pts, pts[1:])):
                r0 = (.032 - k2 * .005) * s; r1 = (.032 - (k2 + 1) * .005) * s
                limb(P, a, b, [(0, r0, r0 * .8), (1, r1, r1 * .8)], hm, None, segs=7)
        for n in range(7):   # 등으로 흐르는 웨이브 (가닥마다 길이와 물결이 조금씩 다르다)
            t = (n - 3) / 3
            x0 = t * .085; ln = 1.18 + rnd.uniform(-.03, .03)
            pts = []
            for k2 in range(7):
                f = k2 / 6
                z = 1.66 - (1.66 - ln) * f
                pts.append(V(x0 * (1 + f * .35) + math.sin(f * 7 + n) * .012, .06 + f * .05 + abs(t) * .02, z))
            for k2, (a, b) in enumerate(zip(pts, pts[1:])):
                r0 = (.038 - k2 * .004) * s; r1 = (.038 - (k2 + 1) * .004) * s
                limb(P, a, b, [(0, r0, r0 * .7), (1, r1, r1 * .7)], hm, None, segs=7)
        for sx in (1, -1):   # 어깨 앞으로 넘어온 웨이브 한 다발씩
            pts = [V(sx * .1, -.01, 1.5), V(sx * .13, -.06, 1.42), V(sx * .12, -.1, 1.34), V(sx * .135, -.11, 1.26), V(sx * .125, -.105, 1.2)]
            for k2, (a, b) in enumerate(zip(pts, pts[1:])):
                r0 = (.03 - k2 * .005) * s; r1 = (.03 - (k2 + 1) * .005) * s
                limb(P, a, b, [(0, r0, r0 * .8), (1, r1, r1 * .8)], hm, None, segs=7)
    ob = finish(P); self.scale_head(ob)
    bind(ob, self.arm, lambda co: {'head': 1.0} if co.z > 1.55 * s else {'head': .35, 'spine': .65}); self.add(g, ob)


def casual2m(self, g): _casual2(self, g, 'm')
def casual2f(self, g): _casual2(self, g, 'f')


NEW112 = {'casual2m': casual2m, 'casual2f': casual2f}
