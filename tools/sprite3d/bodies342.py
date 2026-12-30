"""342차 칼드렉 — 재정국 과장: 네 팔의 거구, 검은 정장 · 조끼 · 넥타이, 바위 뿔, 흰 머리와 땋은 수염 (사용자 그림).
색은 게임이 입힌다 (구역: 살 1 · 머리 2 · 재킷 3 · 바지 4 · 신 5 · 안감 9 · 셔츠 10 · 빛 12 · 뿔 13 · 금 14 · 어둠 15)."""
import math, random
from mathutils import Vector as VV
from rig import Part, limb, blob, rigid, smooth
from dreambodies import rmat, _spine_w, arcloft, _head_tools
from hellbodies import _curve, _cone, _bez
from bodies331 import _done, _grip, HEAD


def kaldrek(self, g):
    s, V = self.s, self.V; sw = _spine_w(s); bw = self.bw
    skin = rmat('skin', .55, .35); suit = rmat('top', .8, .12); lapel = rmat('gown', .35, .55); pants = rmat('bottom', .8, .1); shoe = rmat('shoe', .2, .8)
    shirt = rmat('bandage', .7, .15); tie = rmat('dark', .35, .5); gold = rmat('metal', .2, .85, .95); hair = rmat('hair', .85, .12); stone = rmat('wood', .85, .1); glow = rmat('crest', .25, .9)
    rnd = random.Random(342); self.hk = 1.24
    self.legs(g, pants, shoe, foot=1.12)
    big = lambda R: [(c, u, v, a * (1.26 if c.z / s > 1.2 else 1.1), b * (1.16 if c.z / s > 1.15 else 1.06)) for c, u, v, a, b in R]
    self.torso(g, suit, pants, hem=.86, extra=big); self.head(g)
    self.arms(g, suit, 1.94, wide=1.02, cuff=shirt); self.hands(g)
    # 셔츠 · 조끼 · 넥타이 · 깃
    P = Part(g + '.suit'); F = lambda x, z, d=0.0: V(x, -.212 - d + abs(x) * .4 + max(0, z - 1.36) * .5, z)
    limb(P, F(0, 1.48, .0), F(0, 1.27, .004), [(0, .06 * s, .01 * s), (.4, .046 * s, .01 * s), (1, .006 * s, .008 * s)], shirt, None, segs=6)   # 셔츠 앞섶 (V자)
    limb(P, F(0, 1.475, .02), F(0, 1.45, .024), [(0, .019 * s, .012 * s), (1, .015 * s, .012 * s)], tie, None, segs=6)
    limb(P, F(0, 1.45, .02), F(0, 1.31, .02), [(0, .013 * s, .009 * s), (1, .026 * s, .009 * s)], tie, None, segs=5); limb(P, F(0, 1.31, .02), F(0, 1.265, .018), [(0, .026 * s, .009 * s), (1, .004 * s, .006 * s)], tie, None, segs=5)
    for sx in (1, -1):
        limb(P, F(sx * .055, 1.5, .0), F(sx * .012, 1.455, .018), [(0, .02 * s, .008 * s), (1, .01 * s, .008 * s)], shirt, None, segs=5)   # 셔츠 깃
        a, b, c = F(sx * .1, 1.485, .0), F(sx * .125, 1.36, .016), F(sx * .03, 1.17, .014)
        limb(P, a, b, [(0, .026 * s, .01 * s), (1, .048 * s, .01 * s)], lapel, None, segs=5); limb(P, b, c, [(0, .046 * s, .01 * s), (1, .008 * s, .008 * s)], lapel, None, segs=5)   # 넓은 재킷 깃
        _cone(P, F(sx * .13, 1.37, .012), VV((sx * .9, -.1, .75)), .055 * s, .022 * s, lapel, segs=4)
    for n in range(4): blob(P, F(.0, 1.13 - n * .05, .012), (.009 * s, .006 * s, .009 * s), gold if n == 0 else tie, None, segs=7, rings=4)
    # 재킷 자락: 앞이 열려 엉덩이를 덮는다
    for d in (0, -.012): arcloft(P, [(V(0, 0, z), (x + d) * bw * s * .92, (y + d) * s) for z, x, y in [(1.1, .2, .175), (.98, .222, .195), (.84, .238, .206), (.7, .246, .212)]], suit, math.radians(122), math.radians(418), segs=30)
    for sx in (1, -1): limb(P, V(sx * .13, -.205, .86), V(sx * .21, -.13, .86), [(0, .016 * s, .008 * s), (1, .016 * s, .008 * s)], lapel, None, segs=4)   # 주머니 덮개
    _done(self, g, P, lambda co: sw(co) if co.z > .98 * s else {'hips': .8, 'thigh.L': .1, 'thigh.R': .1})
    # 위의 두 팔: 가슴 앞에서 팔짱 — 몸통에 붙어 함께 숨 쉰다
    P = Part(g + '.fold')
    for sx, up in ((1, 0), (-1, 1)):
        sh, el = V(sx * .235, -.01, 1.425), V(sx * .325, -.2, 1.19 + up * .012); wr = V(-sx * .075, -.335 - up * .03, 1.19 + up * .042); hd = V(-sx * .175, -.315 - up * .025, 1.21 + up * .046)
        blob(P, sh, (.092 * s, .092 * s, .086 * s), suit, None, segs=16, rings=10)
        limb(P, sh, el, [(0, .084 * s, .086 * s), (.4, .083 * s, .083 * s), (1, .066 * s, .066 * s)], suit, None, segs=14); blob(P, el, (.067 * s,) * 3, suit, None, segs=12, rings=8)
        limb(P, el, wr, [(0, .066 * s, .066 * s), (.35, .064 * s, .064 * s), (1, .048 * s, .048 * s)], suit, None, segs=12)
        d = (hd - wr).normalized(); limb(P, wr, wr + d * .032 * s, [(0, .044 * s, .044 * s), (1, .043 * s, .043 * s)], shirt, None, segs=10)
        limb(P, wr + d * .03 * s, hd, [(0, .031 * s, .031 * s), (.6, .04 * s, .032 * s), (1, .036 * s, .028 * s)], skin, None, segs=9)
        for n in range(4): p = hd + VV((0, -.012 * s, (.028 - n * .02) * s)); limb(P, p, p + d * .055 * s + VV((0, .018 * s, 0)), [(0, .012 * s, .012 * s), (1, .009 * s, .009 * s)], skin, None, segs=6)
    _done(self, g, P, lambda co: sw(co))
    # 얼굴: 찌푸린 눈두덩 · 붉은 눈 · 뭉툭한 코 · 다문 입 · 긴 귀와 금고리
    hc0, hs = _head_tools(self); P = Part(g + '.face'); dark = rmat('dark', .9, .05)
    for sx in (1, -1):
        limb(P, hs(V(sx * .01, -.104, 1.64)), hs(V(sx * .062, -.088, 1.66)), [(0, .014 * s, .012 * s), (1, .01 * s, .01 * s)], skin, None, segs=6)
        blob(P, hs(V(sx * .034, -.1, 1.626)), (.019 * s, .008 * s, .011 * s), dark, None, segs=8, rings=5); blob(P, hs(V(sx * .034, -.106, 1.626)), (.009 * s, .006 * s, .007 * s), glow, None, segs=6, rings=4)
        _curve(P, _bez(hs(V(sx * .008, -.112, 1.652)), hs(V(sx * .05, -.12, 1.668)), hs(V(sx * .1, -.085, 1.69)), 5), .013 * s, .004 * s, hair, segs=5)   # 치켜 올라간 눈썹
        _curve(P, _bez(hs(V(sx * .088, .0, 1.61)), hs(V(sx * .15, .0, 1.64)), hs(V(sx * .2, .03, 1.68)), 5), .022 * s, .004 * s, skin, segs=6)   # 긴 귀
        c = hs(V(sx * .11, -.01, 1.565))
        for n in range(10): a = math.tau * n / 10; b = math.tau * (n + 1) / 10; r = .026 * s; limb(P, c + VV((0, math.cos(a) * r, math.sin(a) * r)), c + VV((0, math.cos(b) * r, math.sin(b) * r)), [(0, .005 * s, .005 * s), (1, .005 * s, .005 * s)], gold, None, segs=5)
    blob(P, hs(V(0, -.118, 1.598)), (.022 * s, .02 * s, .018 * s), skin, None, segs=9, rings=6)
    for sx in (1, -1): blob(P, hs(V(sx * .018, -.11, 1.594)), (.013 * s, .012 * s, .011 * s), skin, None, segs=7, rings=5)
    # 바위 뿔: 옆으로 뻗었다가 위로 꺾이는 네모난 돌덩이
    for sx in (1, -1):
        pts = _bez(hs(V(sx * .07, -.01, 1.7)), hs(V(sx * .25, -.03, 1.665)), hs(V(sx * .2, -.02, 1.85)), 5)
        for n, (a, b) in enumerate(zip(pts, pts[1:])):
            r0, r1 = (.066 - n * .0045) * s, (.066 - (n + 1) * .0075) * s
            if n == len(pts) - 2: r1 = .008 * s
            j = VV((rnd.uniform(-.006, .006), rnd.uniform(-.006, .006), rnd.uniform(-.006, .006))) * s
            limb(P, a + j, b + j + (b - a) * .12, [(0, r0 * 1.08, r0), (1, r1 * 1.1, r1)], stone, None, segs=4)
    _done(self, g, P, HEAD)
    # 머리: 넘겨 묶은 머리 · 정수리의 뭉치 · 등까지 흩어진 머리칼 · 풍성한 수염과 땋은 두 갈래
    P = Part(g + '.hair')
    blob(P, hs(V(0, .024, 1.672)), (.094 * s * self.hk, .104 * s * self.hk, .08 * s * self.hk), hair, None, segs=16, rings=10, cut=lambda co: co.y < -.02 * s and co.z < hs(V(0, 0, 1.7)).z)
    blob(P, hs(V(0, .03, 1.79)), (.046 * s, .046 * s, .04 * s), hair, None, segs=11, rings=8); limb(P, hs(V(0, .02, 1.74)), hs(V(0, .03, 1.775)), [(0, .036 * s, .036 * s), (1, .028 * s, .028 * s)], hair, None, segs=9)
    for n in range(7): a = math.tau * n / 7; _curve(P, _bez(hs(V(0, .03, 1.79)), hs(V(math.cos(a) * .06, .03 + math.sin(a) * .06, 1.82)), hs(V(math.cos(a) * .085, .03 + math.sin(a) * .085, 1.79)), 4), .008 * s, .002 * s, hair, segs=4)
    for n in range(13):
        a = math.radians(12 + 156 * n / 12); x, y = math.cos(a), math.sin(a); L = rnd.uniform(.2, .32)
        _curve(P, _bez(hs(V(x * .088, .02 + y * .088, 1.66)), hs(V(x * .15, .05 + y * .12, 1.56)), V(x * (.17 + rnd.uniform(0, .06)), .08 + y * .19, 1.6 - L), 7), .03 * s, .004 * s, hair, segs=6)
    for n in range(15):   # 수염: 턱을 감싸고 가운데로 모인다
        q = (n - 7) / 7; top = hs(V(q * .078, -.088 + abs(q) * .06, 1.575 - (1 - abs(q)) * .022)); L = .15 * (1 - q * q * .6) + rnd.uniform(-.008, .012)
        _curve(P, _bez(top, top + VV((q * .015 * s, -.03 * s, -.03 * s)), top + VV((-q * .012 * s, -.035 * s, -L * s)), 5), .026 * s, .006 * s, hair, segs=6)
    for sx in (1, -1):
        _curve(P, _bez(hs(V(sx * .008, -.122, 1.585)), hs(V(sx * .05, -.128, 1.578)), hs(V(sx * .085, -.1, 1.55)), 5), .013 * s, .005 * s, hair, segs=6)   # 콧수염
        a, b = hs(V(sx * .06, -.09, 1.535)), V(sx * .088, -.255, 1.33)
        for n in range(8): p = a + (b - a) * (n / 7); blob(P, p, ((.019 - n * .0005) * s, .017 * s, .019 * s), hair, None, segs=8, rings=5)
        limb(P, b, b + VV((0, -.004 * s, -.034 * s)), [(0, .021 * s, .021 * s), (1, .021 * s, .021 * s)], gold, None, segs=9)
        limb(P, b + VV((0, -.004 * s, -.034 * s)), b + VV((sx * .006 * s, -.01 * s, -.09 * s)), [(0, .015 * s, .013 * s), (.5, .019 * s, .016 * s), (1, .003 * s, .003 * s)], hair, None, segs=7)
    _done(self, g, P, HEAD)


NEW342 = {'kaldrek': kaldrek}
