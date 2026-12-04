"""109차 지옥 1층 밀수업자 파를로 — 전용 몸 (사용자 그림: 크림 베이지 정장 · 흰 셔츠 · 무늬 넥타이 · 검은 곱슬머리 · 짙은 콧수염 · 입에 문 담배).
덩치 큰 인간 영혼. 홑자락 베이지 재킷(노치 라펠 · 가슴 주머니 · 허리 주머니 덮개 · 단추 하나)이 엉덩이를 덮고, 가슴께 V자로 흰 셔츠와
갈색 바탕에 푸른 사선 줄무늬 넥타이가 보인다. 같은 베이지 바지 · 갈색 구두. 머리는 숱 많은 검은 곱슬(정수리와 옆이 부풀고 귀를 덮는다),
굵은 눈썹 · 입술을 덮는 짙은 콧수염 · 입 왼쪽 끝에 비스듬히 문 담배(끝에 불씨). 연기는 게임이 그린다.
구역: 살 1 · 머리 2 · 재킷 3 · 바지 4 · 구두 5 · 눈 6 · 셔츠 9 · 담배 종이 10 · 불씨 11 · 넥타이 12 · 넥타이 줄 14 · 단추·입 15"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, finish, bind, smooth, autow
from dreambodies import rmat, _spine_w, arcloft, gown_w, _head_tools


def parlo(self, g):
    s, V = self.s, self.V
    jacket = rmat('top', .72, .16); pants = rmat('bottom', .78, .12); shirt = rmat('gown', .7, .15)
    shoe = rmat('shoe', .3, .6); tie = rmat('crest', .6, .2); stripe = rmat('metal', .55, .25, .1)
    dark = rmat('dark', .5, .3); hm = rmat('hair', .55, .4); paper = rmat('bandage', .6, .2); ember = rmat('parrot', .2, .9)
    sw = _spine_w(s)
    rnd = random.Random(109)
    self.legs(g, pants, shoe, foot=1.0)
    self.torso(g, shirt, pants, hem=1.0)
    self.head(g)
    suit_arms(self, g, jacket, shirt); self.hands(g)
    # 재킷 몸판: 가슴께 V자로 열려 셔츠 · 넥타이가 보이고, 단추 아래로 살짝 벌어진다 (덩치에 맞게 넉넉히)
    P = Part(g + '.jacket')
    up, low = [], []
    for z in (1.44, 1.38, 1.31, 1.24, 1.16):
        rx, ry, cy = self.torso_r(z, 1.03, .006)
        up.append((Vector((0, cy, z * s)), rx, ry))
    for z in (1.16, 1.08, 1.0, .93, .86):
        rx, ry, cy = self.torso_r(z, 1.04, .008)
        low.append((Vector((0, cy, z * s)), rx * (1.05 if z < 1.0 else 1), ry * (1.06 if z < 1.0 else 1)))
    arcloft(P, up, jacket, math.radians(114), math.radians(426), segs=22)
    arcloft(P, low, jacket, math.radians(98), math.radians(442), segs=22)
    # 노치 라펠: 어깨 아래에서 단추 자리까지 접혀 내려오는 넓은 깃 (깃 끝에 작은 홈)
    for sx in (1, -1):
        limb(P, V(sx * .07, -.118, 1.445), V(sx * .022, -.152, 1.17), [(0, .036 * s, .008 * s), (.5, .03 * s, .008 * s), (1, .01 * s, .006 * s)], jacket, None, segs=5)
        blob(P, V(sx * .085, -.112, 1.43), (.018 * s, .007 * s, .012 * s), jacket, None, segs=6, rings=4)   # 윗깃
    blob(P, V(0, -.158, 1.13), (.011 * s, .006 * s, .011 * s), dark, None, segs=6, rings=4)   # 단추 하나
    blob(P, V(.085, -.128, 1.33), (.034 * s, .004 * s, .004 * s), jacket, None, segs=6, rings=3)   # 가슴 주머니 (왼가슴)
    for sx in (1, -1):
        blob(P, V(sx * .095, -.142, 1.0), (.042 * s, .005 * s, .006 * s), jacket, None, segs=6, rings=3)   # 허리 주머니 덮개
    ob = finish(P); bind(ob, self.arm, lambda co: gown_w(self)(co) if co.z < .98 * s else sw(co)); self.add(g, ob)
    # 셔츠 깃 (라펠 위로 뾰족하게) · 넥타이 (매듭 · 넓어지는 날 · 푸른 사선 줄)
    P = Part(g + '.collar')
    for sx in (1, -1):
        limb(P, V(sx * .045, -.06, 1.475), V(sx * .03, -.125, 1.405), [(0, .018 * s, .006 * s), (1, .009 * s, .004 * s)], shirt, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.40 * s, 1.46 * s), 'spine': 1 - smooth(co.z, 1.40 * s, 1.46 * s)}); self.add(g, ob)
    P = Part(g + '.tie')
    blob(P, V(0, -.128, 1.42), (.016 * s, .01 * s, .014 * s), tie, None, segs=8, rings=5)   # 매듭
    limb(P, V(0, -.135, 1.41), V(0, -.162, 1.12), [(0, .012 * s, .005 * s), (.7, .022 * s, .005 * s), (.92, .024 * s, .005 * s), (1, .006 * s, .004 * s)], tie, None, segs=5)
    for z in (1.36, 1.27, 1.18):   # 사선 줄무늬 (왼쪽 위 → 오른쪽 아래)
        k = (1.41 - z) / .29
        y = -.135 - .027 * k - .004
        w = (.012 + .012 * min(1, k / .7)) * .9
        limb(P, V(w, y, z + .012), V(-w, y, z - .012), [(0, .006 * s, .003 * s), (1, .006 * s, .003 * s)], stripe, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 머리: 숱 많은 검은 곱슬 — 머리 덮개 위에 작은 곱슬 덩이들 (정수리 · 옆 · 뒤가 부풀고 귀를 덮는다, 이마 위는 짧게)
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .012, 1.64), (R[0] * 1.1, R[1] * 1.08, R[2] * 1.03), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.03 * s and co.z < 1.69 * s) or co.z < 1.53 * s or (co.z < 1.58 * s and co.y < .02 * s))
    curls = []
    for n in range(64):
        u = rnd.uniform(0, 2 * math.pi); v = rnd.uniform(-.15, 1.0)   # v: 위(1) ~ 귀밑(−0.15)
        ca, sa = math.cos(u), math.sin(u)
        z = 1.64 + .1 * v + (.008 if v > .6 else 0)
        rr = (1.0 - max(0, v - .55) * 1.1) * 1.1
        x = ca * .112 * rr; y = .012 + sa * .12 * rr
        if y < -.04 and z < 1.7: continue          # 얼굴 앞은 비운다
        if y < .0 and z < 1.6 and abs(x) < .1: continue
        if z < 1.555 and y < .03: continue          # 귀밑 앞쪽 (구레나룻만 남긴다)
        curls.append((x, y, z))
    for x, y, z in curls:
        r = rnd.uniform(.026, .036)
        blob(P, V(x, y, z), (r * s, r * s, r * .9 * s), hm, None, segs=8, rings=6)
    for sx in (1, -1):   # 구레나룻 · 이마 위 앞머리 곱슬 몇 개
        limb(P, V(sx * .09, -.03, 1.63), V(sx * .094, -.05, 1.56), [(0, .016 * s, .014 * s), (1, .01 * s, .01 * s)], hm, None, segs=5)
    for x in (-.05, -.015, .022, .056):
        blob(P, V(x, -.07, 1.735 + rnd.uniform(-.006, .008)), (.03 * s, .026 * s, .022 * s), hm, None, segs=8, rings=6)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 얼굴: 굵은 눈썹 · 짙은 콧수염 (입술 위를 덮고 양끝이 살짝 처진다) · 입 왼쪽 끝에 문 담배와 불씨
    hc0, hs = _head_tools(self)
    P = Part(g + '.face')
    for sx in (1, -1):
        limb(P, hs(V(sx * .016, -.103, 1.652)), hs(V(sx * .058, -.092, 1.659)), [(0, .011 * s, .007 * s), (1, .009 * s, .006 * s)], hm, None, segs=5)
    pts = [(-.047, -.1, 1.548), (-.028, -.112, 1.566), (0, -.118, 1.574), (.028, -.112, 1.566), (.047, -.1, 1.548)]
    for a, b in zip(pts, pts[1:]):
        limb(P, hs(V(*a)), hs(V(*b)), [(0, .016 * s, .011 * s), (1, .016 * s, .011 * s)], hm, None, segs=6)
    blob(P, hs(V(0, -.114, 1.571)), (.036 * s, .013 * s, .017 * s), hm, None, segs=8, rings=5)
    c0, c1 = hs(V(.018, -.108, 1.56)), hs(V(.07, -.162, 1.544))
    limb(P, c0, c1, [(0, .0105 * s, .0105 * s), (1, .0105 * s, .0105 * s)], paper, None, segs=6)
    blob(P, c1 + (c1 - c0).normalized() * .004 * s, (.013 * s, .013 * s, .013 * s), ember, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def suit_arms(self, g, jacket, shirt):
    """정장 소매: 살 위에 소매를 덧씌우지 않고 팔 자체를 재킷 천으로 만든다 (팔을 휘두를 때 살이 소매 밖으로 비치던 것)
    어깨 · 위팔 · 팔꿈치 · 아래팔은 재킷, 손목 앞에 흰 셔츠 소맷부리 한 줄, 손목만 살"""
    skin = rmat('skin', .6, .3); am = self.p['arm'] * self.bw
    for k, sx in (('L', 1), ('R', -1)):
        b = self.bones
        sh, el = b[f'upper_arm.{k}'][0], b[f'upper_arm.{k}'][1]
        wr = b[f'forearm.{k}'][1]
        P = Part(f'{g}.arm.{k}')
        limb(P, sh + Vector((0, 0, .02)), el, [(0, .064 * am, .064 * am), (.5, .058 * am, .06 * am), (1, .052 * am, .054 * am)], jacket, None)
        blob(P, el, (.053 * am, .055 * am, .053 * am), jacket, None, segs=10, rings=7)
        cuff = el + (wr - el) * .86
        limb(P, el, cuff, [(0, .052 * am, .054 * am), (1, .046 * am, .047 * am)], jacket, None)
        limb(P, cuff, el + (wr - el) * .93, [(0, .036 * am, .037 * am), (1, .034 * am, .035 * am)], shirt, None, segs=8)
        limb(P, el + (wr - el) * .9, wr, [(0, .03 * am, .03 * am), (1, .027 * am, .025 * am)], skin, None, segs=8)
        blob(P, sh + Vector((-sx * .015, 0, .0)), (.066 * am, .062 * am, .062 * am), jacket, None, segs=10, rings=7)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['spine', f'upper_arm.{k}', f'forearm.{k}'], power=5)); self.add(g, ob)


NEW109 = {'parlo': parlo}
