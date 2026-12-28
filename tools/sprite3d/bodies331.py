"""331차 지옥 16층 지워진 문패길 — 붉은 살의 악마 넷(문따는 자 · 이삿짐을 훔치는 자 · 강제집행인 · 전기기사) · 문짝게 · 집주인 막인 · 계약집행악마 · 야경꾼 + 모라 · 온사.
색은 게임이 입힌다 (구역: 살 1 · 머리 2 · 윗옷 3 · 아래 4 · 신 5 · 눈 6 · 앞치마·보따리 7 · 띠·안감 9 · 종이·셔츠 10 · 입 안 11 · 빛 12 · 나무 13 · 금속 14 · 어둠 15)."""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools, _skirt, gown_w
from hellbodies import _curve, _cone, _bez
from bodies43 import _hold

HEAD = lambda co: {'head': 1.0}
VV = Vector


def _grip(self, k):
    wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
    return (wr + hd) / 2


def _done(self, g, P, w, scale_head=False):
    ob = finish(P)
    if scale_head: self.scale_head(ob)
    bind(ob, self.arm, w, subsurf=0); return self.add(g, ob)


def _face(self, g, horns='nub', tusk=True, brow=True):
    """붉은 살 악마의 얼굴: 짙은 눈두덩 · 넓은 입 사이의 이빨 · 뿔 (nub 이마의 짧은 뿔 · ram 옆으로 감긴 뿔 · one 하나는 부러졌다)"""
    s, V = self.s, self.V; hc0, hs = _head_tools(self)
    bone = rmat('wood', .5, .35); dark = rmat('dark', .9, .05); mouth = rmat('parrot', .8, .1); fang = rmat('bandage', .5, .3); skin = rmat('skin', .6, .3); glow = rmat('crest', .3, .8)
    P = Part(g + '.face')
    if brow:
        for sx in (1, -1): limb(P, hs(V(sx * .012, -.102, 1.648)), hs(V(sx * .06, -.084, 1.664)), [(0, .013 * s, .01 * s), (1, .009 * s, .008 * s)], skin, None, segs=6)
    for sx in (1, -1):
        blob(P, hs(V(sx * .034, -.098, 1.63)), (.02 * s, .008 * s, .013 * s), dark, None, segs=8, rings=5)
        blob(P, hs(V(sx * .034, -.104, 1.63)), (.009 * s, .006 * s, .007 * s), glow, None, segs=6, rings=4)
    limb(P, hs(V(-.036, -.098, 1.556)), hs(V(.036, -.098, 1.556)), [(0, .008 * s, .012 * s), (1, .008 * s, .012 * s)], mouth, None, segs=6)
    if tusk:
        for sx in (1, -1): _cone(P, hs(V(sx * .026, -.104, 1.552)), VV((sx * .15, -.1, 1)), .026 * s, .006 * s, fang, segs=5)
    for sx in (1, -1): _cone(P, hs(V(sx * .092, .0, 1.62)), VV((sx, .15, .55)), .055 * s, .018 * s, skin, segs=5)   # 뾰족한 귀
    if horns == 'nub':
        for sx in (1, -1): _curve(P, _bez(hs(V(sx * .045, -.06, 1.7)), hs(V(sx * .06, -.08, 1.76)), hs(V(sx * .05, -.05, 1.8)), 4), .016 * s, .003 * s, bone, segs=7)
    if horns == 'one':
        _curve(P, _bez(hs(V(.05, -.05, 1.7)), hs(V(.085, -.07, 1.78)), hs(V(.06, -.02, 1.85)), 5), .02 * s, .003 * s, bone, segs=7)
        limb(P, hs(V(-.05, -.05, 1.7)), hs(V(-.064, -.058, 1.735)), [(0, .02 * s, .02 * s), (1, .016 * s, .016 * s)], bone, None, segs=7)
    if horns == 'ram':
        for sx in (1, -1):
            pts = [hs(V(sx * (.075 + .055 * math.sin(t)), .0 + .06 * (1 - math.cos(t)) - .02, 1.7 + .035 * math.sin(t * 1.4) - t * .022)) for t in (0, .7, 1.4, 2.1, 2.8, 3.5, 4.2)]
            _curve(P, pts, .03 * s, .006 * s, bone, segs=8)
    _done(self, g, P, HEAD)


def _belt(self, g, z=1.0, mat=None, h=.045, grow=1.1):
    P = Part(g + '.belt'); self.torso_band(P, z, mat or rmat('gown', .7, .15), grow=grow, h=h, add=.01)
    blob(P, self.V(0, -.165, z), (.022 * self.s, .008 * self.s, .02 * self.s), rmat('metal', .3, .7, .9), None, segs=8, rings=5)
    _done(self, g, P, _spine_w(self.s))


# ───────── 문따는 자: 남의 집 자물쇠를 열던 손 ─────────
def doorpick(self, g):
    """마르고 구부정한 몸 · 걷어 올린 줄무늬 셔츠와 멜빵 · 납작한 빵모자 · 가슴에 비스듬히 두른 열쇠 꾸러미 띠 · 손가락마다 길게 휜 쇠꼬챙이(왼손)"""
    s, V = self.s, self.V; sw = _spine_w(s)
    skin = rmat('skin', .6, .3); shirt = rmat('top', .85, .08); pants = rmat('bottom', .85, .08); shoe = rmat('shoe', .6, .3); strap = rmat('gown', .8, .1); iron = rmat('metal', .3, .7, .9); cap = rmat('hair', .9, .05); paper = rmat('bandage', .8, .1)
    self.legs(g, pants, shoe, foot=.95)
    self.torso(g, shirt, pants, hem=.98, extra=lambda R: [(c + VV((0, -.012 * s * smooth(c.z / s, 1.1, 1.4), 0)), u, v, a * .92, b * .9) for c, u, v, a, b in R])
    self.head(g); self.arms(g, shirt, .95, wide=.95); self.hands(g); _face(self, g, 'nub')
    P = Part(g + '.strap')   # 멜빵 두 줄 · 셔츠 줄무늬 · 열쇠 띠
    for sx in (1, -1): limb(P, V(sx * .07, -.145, 1.02), V(sx * .075, -.13, 1.43), [(0, .012 * s, .005 * s), (1, .012 * s, .005 * s)], strap, None, segs=4); limb(P, V(sx * .06, .13, 1.02), V(sx * .075, .1, 1.45), [(0, .012 * s, .005 * s), (1, .012 * s, .005 * s)], strap, None, segs=4)
    a, b = V(.13, -.12, 1.42), V(-.15, -.14, 1.04)
    limb(P, a, b, [(0, .02 * s, .006 * s), (1, .02 * s, .006 * s)], cap, None, segs=4)
    for k in range(8):
        c = a + (b - a) * ((k + .5) / 8) + VV((0, -.014 * s, 0)); L = (.05 + .015 * (k % 3)) * s
        limb(P, c, c + VV((0, -.006 * s, -L)), [(0, .005 * s, .003 * s), (1, .005 * s, .003 * s)], iron, None, segs=4); blob(P, c, (.012 * s, .004 * s, .012 * s), iron, None, segs=8, rings=4); limb(P, c + VV((0, -.006 * s, -L)), c + VV((.014 * s, -.006 * s, -L)), [(0, .004 * s, .003 * s), (1, .004 * s, .003 * s)], iron, None, segs=4)
    blob(P, V(.07, -.15, 1.2), (.024 * s, .004 * s, .034 * s), paper, None, segs=4, rings=3)   # 가슴에 붙은 이사 날짜 쪽지
    _done(self, g, P, sw)
    gr = _grip(self, 'L'); P = Part(g + '.picks')   # 왼손의 쇠꼬챙이 넷
    for n in range(4): _curve(P, _bez(gr + VV(((n - 1.5) * .016 * s, -.03 * s, -.03 * s)), gr + VV(((n - 1.5) * .03 * s, -.07 * s, -.12 * s)), gr + VV(((n - 1.5) * .034 * s, -.02 * s, -.2 * s)), 4), .006 * s, .002 * s, iron, segs=5)
    _done(self, g, P, rigid('hand.L'))
    hc0, hs = _head_tools(self); P = Part(g + '.cap')
    blob(P, hs(V(0, .0, 1.69)), (.112 * s, .122 * s, .05 * s), cap, None, segs=14, rings=8); limb(P, hs(V(0, -.08, 1.672)), hs(V(0, -.15, 1.662)), [(0, .07 * s, .008 * s), (1, .05 * s, .006 * s)], cap, None, segs=8); blob(P, hs(V(0, .0, 1.735)), (.01 * s, .01 * s, .008 * s), strap, None, segs=6, rings=4)
    _done(self, g, P, HEAD)


# ───────── 이삿짐을 훔치는 자 ─────────
def mover(self, g):
    """땅딸막하고 등이 굽은 몸 · 러닝셔츠와 목장갑 · 이마에 두른 수건 · 등에 진 산더미 같은 이불 보따리(밥상 다리 · 냄비 · 벽시계 · 액자가 삐져나왔다)"""
    s, V = self.s, self.V; sw = _spine_w(s)
    skin = rmat('skin', .6, .3); shirt = rmat('bandage', .85, .08); pants = rmat('bottom', .9, .05); shoe = rmat('shoe', .7, .2); quilt = rmat('apron', .9, .06); knot = rmat('gown', .85, .1); wood = rmat('wood', .7, .15); iron = rmat('metal', .3, .65, .9); dark = rmat('dark', .8, .1); glow = rmat('crest', .5, .4); top = rmat('top', .9, .06)
    self.legs(g, pants, shoe, foot=1.08)
    self.torso(g, shirt, pants, hem=.98, extra=lambda R: [(c, u, v, a * 1.08, b * (1.2 if 1.0 < c.z / s < 1.3 else 1.05)) for c, u, v, a, b in R])
    self.head(g); self.arms(g, None, wide=1.1); self.hands(g, shirt); _face(self, g, 'one')
    _belt(self, g, .99, knot, .05, 1.14)
    P = Part(g + '.bundle')   # 보따리: 큰 덩이 셋 · 꽃무늬 · 앞으로 묶은 끈
    for c, r in ((V(0, .3, 1.34), (.27, .2, .26)), (V(.1, .29, 1.6), (.19, .16, .17)), (V(-.13, .28, 1.56), (.17, .15, .16))): blob(P, c, tuple(x * s for x in r), quilt, None, segs=16, rings=11)
    rnd = random.Random(3311)
    for k in range(34):
        a, b2 = rnd.uniform(-.2, math.pi + .2), rnd.uniform(-1.1, 1.1); c = V(math.cos(a) * .272 * math.cos(b2), .3 + math.sin(a) * .2 * math.cos(b2), 1.34 + math.sin(b2) * .262)
        blob(P, c, (.022 * s, .02 * s, .022 * s), top if k % 3 else glow, None, segs=6, rings=4)
    for sx in (1, -1):
        q = [V(sx * .12, .16, 1.5), V(sx * .13, .02, 1.5), V(sx * .1, -.12, 1.4), V(sx * .02, -.155, 1.28)]
        for a, b in zip(q, q[1:]): limb(P, a, b, [(0, .026 * s, .012 * s), (1, .024 * s, .012 * s)], knot, None, segs=6)
    blob(P, V(0, -.165, 1.27), (.034 * s, .02 * s, .028 * s), knot, None, segs=8, rings=6)
    for a, b in ((V(-.12, .3, 1.62), V(-.3, .34, 1.9)), (V(-.02, .34, 1.66), V(-.1, .42, 1.94)), (V(.18, .34, 1.66), V(.34, .36, 1.84))): limb(P, a, b, [(0, .018 * s, .018 * s), (1, .013 * s, .013 * s)], wood, None, segs=6)   # 밥상 다리
    c = V(.24, .2, 1.3); limb(P, c, c + VV((.05 * s, -.02 * s, 0)), [(0, .075 * s, .075 * s), (1, .08 * s, .08 * s)], iron, None, segs=14)   # 냄비
    limb(P, c + VV((.03 * s, -.02 * s, .08 * s)), c + VV((.03 * s, -.02 * s, .15 * s)), [(0, .01 * s, .008 * s), (1, .01 * s, .008 * s)], dark, None, segs=5)
    c = V(.02, .22, 1.78); limb(P, c, c + VV((0, -.03 * s, .01 * s)), [(0, .07 * s, .07 * s), (1, .07 * s, .07 * s)], wood, None, segs=16); limb(P, c + VV((0, -.031 * s, .01 * s)), c + VV((0, -.036 * s, .011 * s)), [(0, .056 * s, .056 * s), (1, .056 * s, .056 * s)], shirt, None, segs=16)   # 벽시계
    limb(P, c + VV((0, -.04 * s, .012 * s)), c + VV((.03 * s, -.04 * s, .035 * s)), [(0, .004 * s, .004 * s), (1, .003 * s, .003 * s)], dark, None, segs=4)
    _done(self, g, P, lambda co: {'spine': 1.0})
    hc0, hs = _head_tools(self); P = Part(g + '.towel')
    limb(P, hs(V(0, .0, 1.675)), hs(V(0, .0, 1.702)), [(0, .101 * s, .112 * s), (1, .098 * s, .109 * s)], shirt, None, segs=16); blob(P, hs(V(.09, .06, 1.69)), (.024 * s, .02 * s, .02 * s), shirt, None, segs=7, rings=5)
    _done(self, g, P, HEAD)


# ───────── 강제집행인 ─────────
def evictor(self, g):
    """떡 벌어진 몸 · 회색 점퍼에 붉은 완장 · 안전모 · 허리에 찬 붉은 딱지 뭉치 · 가슴에 비스듬한 노란 띠 · 어깨에 멘 접이 사다리 대신 등에 붙은 압류 딱지들. 철퇴는 무기로 굽는다."""
    s, V = self.s, self.V; sw = _spine_w(s)
    coat = rmat('top', .75, .15); pants = rmat('bottom', .85, .08); shoe = rmat('shoe', .4, .5); arm_b = rmat('crest', .7, .2); helm = rmat('apron', .3, .6); paper = rmat('bandage', .85, .06); dark = rmat('dark', .7, .2); brass = rmat('metal', .3, .7, .9); sash = rmat('gown', .7, .2)
    self.legs(g, pants, shoe, boot=True, foot=1.12)
    self.torso(g, coat, pants, hem=.9, grow=1.12, extra=lambda R: [(c, u, v, a * (1.08 if c.z / s > 1.25 else 1.0) + .008, b * 1.06 + .012) for c, u, v, a, b in R])
    self.head(g); self.arms(g, coat, 1.96, wide=1.14, cuff=dark); self.hands(g, dark); _face(self, g, 'nub')
    _belt(self, g, .97, dark, .06, 1.2)
    P = Part(g + '.gear')
    a, b = V(.17, -.12, 1.43), V(-.17, -.17, 1.0); limb(P, a, b, [(0, .03 * s, .006 * s), (1, .03 * s, .006 * s)], sash, None, segs=4)   # 비스듬한 띠
    for k in range(7): c = a + (b - a) * ((k + .5) / 7) + VV((0, -.008 * s, 0)); limb(P, c + VV((-.02 * s, 0, -.02 * s)), c + VV((.02 * s, 0, .02 * s)), [(0, .007 * s, .004 * s), (1, .007 * s, .004 * s)], dark, None, segs=4)
    limb(P, V(0, -.185, 1.44), V(0, -.19, .92), [(0, .006 * s, .005 * s), (1, .006 * s, .005 * s)], brass, None, segs=4)   # 지퍼
    for k in range(6): c = V(.17, -.12, .95 - k * .012); limb(P, c, c + VV((.005 * s, 0, -.002)), [(0, .045 * s, .034 * s), (1, .045 * s, .034 * s)], arm_b if k % 2 else paper, None, segs=4)   # 붉은 딱지 뭉치
    rnd = random.Random(3312)
    for k in range(5): c = V(rnd.uniform(-.14, .14), .178, rnd.uniform(1.0, 1.4)); blob(P, c, (.036 * s, .006 * s, .05 * s), arm_b if k % 2 else paper, None, segs=4, rings=3)
    for sx in (1, -1): limb(P, V(sx * .05, -.13, 1.46), V(sx * .09, -.175, 1.36), [(0, .03 * s, .009 * s), (1, .012 * s, .007 * s)], coat, None, segs=5)   # 깃
    _done(self, g, P, sw)
    sh, el = self.bones['upper_arm.L'][:2]; P = Part(g + '.band'); limb(P, sh + (el - sh) * .36, sh + (el - sh) * .66, [(0, .082 * s, .084 * s), (1, .078 * s, .08 * s)], arm_b, None, segs=12); blob(P, sh + (el - sh) * .51 + VV((.078 * s, -.02 * s, 0)), (.006 * s, .022 * s, .022 * s), paper, None, segs=6, rings=4); _done(self, g, P, rigid('upper_arm.L'))
    hc0, hs = _head_tools(self); P = Part(g + '.helm')
    blob(P, hs(V(0, .005, 1.675)), (.118 * s, .13 * s, .092 * s), helm, None, segs=18, rings=11, cut=lambda co: co.z < hs(V(0, 0, 1.668)).z); limb(P, hs(V(0, .0, 1.665)), hs(V(0, .0, 1.673)), [(0, .134 * s, .15 * s), (1, .128 * s, .144 * s)], helm, None, segs=20); limb(P, hs(V(0, .1, 1.72)), hs(V(0, -.1, 1.735)), [(0, .014 * s, .01 * s), (1, .014 * s, .01 * s)], helm, None, segs=6)
    limb(P, hs(V(0, .0, 1.676)), hs(V(0, .0, 1.69)), [(0, .121 * s, .133 * s), (1, .12 * s, .132 * s)], arm_b, None, segs=18)
    for sx in (1, -1): limb(P, hs(V(sx * .1, -.02, 1.67)), hs(V(sx * .04, -.08, 1.53)), [(0, .005 * s, .004 * s), (1, .005 * s, .004 * s)], dark, None, segs=4)
    _done(self, g, P, HEAD)


# ───────── 전기기사 ─────────
def wireman(self, g):
    """작업 조끼와 두꺼운 고무장갑(팔꿈치까지) · 이마등 달린 헬멧 · 한쪽 어깨에 감아 멘 굵은 전선 뭉치 · 허리띠에 펜치와 테이프 · 끊어진 전선 끝이 등 뒤에서 튄다"""
    s, V = self.s, self.V; sw = _spine_w(s)
    skin = rmat('skin', .6, .3); shirt = rmat('top', .85, .08); pants = rmat('bottom', .85, .08); shoe = rmat('shoe', .6, .3); vest = rmat('apron', .8, .12); glove = rmat('gown', .4, .4); wire = rmat('dark', .35, .5); cop = rmat('metal', .25, .8, .95); glow = rmat('crest', .2, 1.0); wood = rmat('wood', .7, .2); tape = rmat('bandage', .6, .3)
    self.legs(g, pants, shoe, boot=True, foot=1.05)
    self.torso(g, shirt, pants, hem=.98, grow=1.03); self.head(g); self.arms(g, shirt, .9, wide=1.0); self.hands(g, glove); _face(self, g, 'nub', tusk=False)
    P = Part(g + '.vest')   # 조끼 앞판 둘 · 등판 · 주머니
    rows = [(1.43, .17, .118), (1.3, .196, .148), (1.15, .182, .142), (1.02, .186, .15)]
    loft(P, [(V(0, .004, z), VV((0, -1, 0)), VV((1, 0, 0)), rx * s * self.bw + .012, ry * s + .014) for z, rx, ry in rows], vest, None, segs=20, caps=(False, False))
    limb(P, V(0, -.172, 1.42), V(0, -.18, 1.03), [(0, .012 * s, .006 * s), (1, .012 * s, .006 * s)], shirt, None, segs=4)
    for x, z in ((.09, 1.3), (-.09, 1.3), (.1, 1.12), (-.1, 1.12)): blob(P, V(x, -.168, z), (.038 * s, .012 * s, .03 * s), vest, None, segs=6, rings=5)
    for z in (1.21, 1.24): self.torso_band(P, z, glow, grow=1.16, h=.012, add=.012)   # 밤에 빛나는 띠
    _done(self, g, P, sw); _belt(self, g, .99, wood, .05, 1.12)
    P = Part(g + '.tools')
    for sx in (1, -1): limb(P, V(.16, -.1, .96) + VV((sx * .008 * s, 0, 0)), V(.17, -.11, .84) + VV((sx * .022 * s, 0, 0)), [(0, .008 * s, .007 * s), (1, .01 * s, .009 * s)], glow if sx > 0 else glove, None, segs=5)   # 펜치
    c = V(-.17, -.1, .93); limb(P, c, c + VV((-.02 * s, 0, 0)), [(0, .036 * s, .036 * s), (1, .036 * s, .036 * s)], tape, None, segs=12); limb(P, c + VV((.001, 0, 0)), c + VV((-.022 * s, 0, 0)), [(0, .017 * s, .017 * s), (1, .017 * s, .017 * s)], wire, None, segs=10)
    _done(self, g, P, lambda co: {'hips': 1.0})
    P = Part(g + '.coil')   # 어깨에서 반대편 허리로 비스듬히 감긴 전선 뭉치 여섯 바퀴
    for n in range(6):
        pts = []
        for k in range(21):
            a = math.tau * k / 20; pts.append(V(math.cos(a) * (.2 + n * .004) + (n - 2.5) * .006, .0 + math.sin(a) * (.17 + (n % 2) * .012), 1.27 + math.cos(a) * .19 + (n - 2.5) * .016))
        for a, b in zip(pts, pts[1:]): limb(P, a, b, [(0, .013 * s, .013 * s), (1, .013 * s, .013 * s)], wire, None, segs=6, caps=(False, False))
    for sx, e in ((1, V(.24, .24, 1.62)), (-1, V(.12, .3, 1.74))):
        q = _bez(V(.15, .16, 1.42), V(.2, .3, 1.5), e, 5); _curve(P, q, .012 * s, .01 * s, wire, segs=6); limb(P, e, e + VV((.01 * s, .01 * s, .05 * s)), [(0, .006 * s, .006 * s), (1, .004 * s, .004 * s)], cop, None, segs=5); blob(P, e + VV((.012 * s, .012 * s, .065 * s)), (.014 * s, .014 * s, .016 * s), glow, None, segs=6, rings=5)
    _done(self, g, P, sw)
    for k in 'LR':   # 고무장갑 목
        el, wr = self.bones[f'forearm.{k}'][:2]; P = Part(f'{g}.cuff.{k}'); limb(P, el + (wr - el) * .18, wr, [(0, .062 * s, .064 * s), (.3, .054 * s, .056 * s), (1, .046 * s, .047 * s)], glove, None, segs=12); _done(self, g, P, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}'], power=6))
    hc0, hs = _head_tools(self); P = Part(g + '.helm')
    blob(P, hs(V(0, .005, 1.675)), (.114 * s, .126 * s, .086 * s), glove, None, segs=18, rings=11, cut=lambda co: co.z < hs(V(0, 0, 1.668)).z); limb(P, hs(V(0, -.005, 1.665)), hs(V(0, -.005, 1.673)), [(0, .126 * s, .142 * s), (1, .121 * s, .137 * s)], glove, None, segs=20)
    c = hs(V(0, -.122, 1.7)); limb(P, c, c + VV((0, -.035 * s, .0)), [(0, .026 * s, .026 * s), (1, .032 * s, .032 * s)], wire, None, segs=10); blob(P, c + VV((0, -.037 * s, 0)), (.026 * s, .008 * s, .026 * s), glow, None, segs=10, rings=6)
    _done(self, g, P, HEAD)


# ───────── 문짝게 ─────────
def doorcrab(self, g):
    """게: 넓적한 등딱지(기와와 이끼가 앉았다) · 자루 끝의 눈 둘 · 거품 문 입 · 다리 여섯 · 두 집게는 경첩째 떼어 낸 대문 — 집게를 다물면 문이 닫힌다. 문패 자리는 긁혀 있다."""
    s, V = self.s, self.V; sw = _spine_w(s)
    sh = rmat('skin', .45, .35); belly = rmat('gown', .7, .2); tile = rmat('dark', .8, .15); door = rmat('wood', .65, .2); iron = rmat('metal', .35, .65, .85); eye = rmat('eye', .2, .8); glow = rmat('crest', .3, .8); mouth = rmat('parrot', .6, .2); paper = rmat('bandage', .8, .1); moss = rmat('apron', .95, .03); legm = rmat('top', .5, .3)
    P = Part(g + '.shell')
    blob(P, V(0, .04, 1.12), (.46 * s, .33 * s, .2 * s), sh, None, segs=26, rings=14); blob(P, V(0, -.06, 1.02), (.4 * s, .27 * s, .14 * s), belly, None, segs=22, rings=10)
    rnd = random.Random(3314)
    for r in range(4):   # 등에 얹힌 기와 줄
        for k in range(-4 + r // 2, 5 - r // 2):
            x = k * .088; y = -.06 + r * .1; z = 1.12 + .2 * math.sqrt(max(0, 1 - (x / .47) ** 2 - ((y - .04) / .34) ** 2)); limb(P, V(x, y - .05, z + .012), V(x, y + .055, z + .022), [(0, .046 * s, .014 * s), (1, .042 * s, .014 * s)], tile, None, segs=8)
    for k in range(16): a = rnd.uniform(0, math.tau); blob(P, V(math.cos(a) * .4 * rnd.uniform(.5, 1), .04 + math.sin(a) * .28 * rnd.uniform(.5, 1), 1.24 - rnd.random() * .06), (.03 * s, .028 * s, .014 * s), moss, None, segs=6, rings=4)
    for k in range(9): a = math.pi * (1.05 + .9 * k / 8); _cone(P, V(math.cos(a) * .45, .04 + math.sin(a) * .32, 1.1), VV((math.cos(a), math.sin(a), .15)), .07 * s, .03 * s, sh, segs=6)   # 앞 가장자리의 가시
    for sx in (1, -1):
        q = _bez(V(sx * .1, -.26, 1.2), V(sx * .13, -.34, 1.32), V(sx * .11, -.33, 1.44), 4); _curve(P, q, .024 * s, .018 * s, sh, segs=8); blob(P, V(sx * .11, -.335, 1.46), (.042 * s, .042 * s, .046 * s), eye, None, segs=12, rings=8); blob(P, V(sx * .11, -.372, 1.462), (.016 * s, .01 * s, .026 * s), glow, None, segs=8, rings=6)
        for n in range(3): limb(P, V(sx * (.03 + n * .035), -.32, 1.06), V(sx * (.02 + n * .03), -.35, .96), [(0, .018 * s, .014 * s), (1, .008 * s, .008 * s)], sh, None, segs=6)
    blob(P, V(0, -.315, 1.04), (.09 * s, .03 * s, .045 * s), mouth, None, segs=12, rings=7)
    for k in range(9): blob(P, V(rnd.uniform(-.08, .08), -.34, rnd.uniform(.98, 1.06)), (.014 * s,) * 3, paper, None, segs=6, rings=5)   # 거품
    _done(self, g, P, sw)
    for k, sx in (('L', 1), ('R', -1)):   # 옆으로 벌어진 다리 셋씩 (넓적다리뼈를 따라 걷는다)
        P = Part(f'{g}.legs.{k}')
        for n in range(3):
            y = -.12 + n * .17; a, b, c = V(sx * .3, y * .6, 1.02), V(sx * (.62 + .03 * n), y * 1.5, 1.06), V(sx * (.72 + .05 * n), y * 2.0, .02)
            limb(P, a, b, [(0, .05 * s, .05 * s), (1, .04 * s, .04 * s)], legm, None, segs=8); blob(P, b, (.044 * s,) * 3, legm, None, segs=8, rings=6); limb(P, b, c, [(0, .04 * s, .036 * s), (.7, .022 * s, .02 * s), (1, .004 * s, .004 * s)], legm, None, segs=8)
        _done(self, g, P, lambda co, kk=k: {f'thigh.{kk}': .75, 'hips': .25} if co.z > .5 * s else {f'shin.{kk}': .55, f'thigh.{kk}': .45})
    self.arms(g, None, wide=1.7)
    for k, sx in (('L', 1), ('R', -1)):   # 집게 = 대문 두 짝 (한 짝은 고정 · 한 짝은 경첩)
        c = _grip(self, k); P = Part(f'{g}.claw.{k}')
        blob(P, c + VV((0, 0, .06 * s)), (.09 * s, .09 * s, .1 * s), sh, None, segs=12, rings=8)
        for q, (dx, tilt) in enumerate(((.0, .12), (.0, -.85))):
            o = c + VV((sx * .02 * s, -.03 * s - q * .03 * s, .0)); d = VV((sx * .12, -.35 + tilt, -1)).normalized(); u = VV((0, -1, 0)); u = (u - d * u.dot(d)).normalized(); W, H = .2 * s, .62 * s
            limb(P, o + d * .02 * s + u * W * (.9 if q == 0 else -.5), o + d * (.02 * s + H) + u * W * (.9 if q == 0 else -.5), [(0, .018 * s, W), (1, .018 * s, W)], door, None, segs=4)
            m = o + u * W * (.9 if q == 0 else -.5)
            for t in (.12, .5, .88): limb(P, m + d * (.02 * s + H * t) - u * W * 1.02 + VV((sx * .022 * s, 0, 0)), m + d * (.02 * s + H * t) + u * W * 1.02 + VV((sx * .022 * s, 0, 0)), [(0, .012 * s, .006 * s), (1, .012 * s, .006 * s)], iron, None, segs=4)
            blob(P, m + d * (.02 * s + H * .5) + u * W * .7 + VV((sx * .034 * s, 0, 0)), (.014 * s, .024 * s, .024 * s), iron, None, segs=8, rings=6)   # 문고리
            limb(P, m + d * (.02 * s + H * .2) + VV((sx * .026 * s, 0, 0)), m + d * (.02 * s + H * .33) + VV((sx * .026 * s, 0, 0)), [(0, .006 * s, .07 * s), (1, .006 * s, .07 * s)], paper, None, segs=4)   # 긁힌 문패
            for t in (-.8, -.3, .3, .8): _cone(P, m + d * (.02 * s + H) + u * W * t, d, .07 * s, .022 * s, iron, segs=6)   # 문 끝의 이빨
        _done(self, g, P, rigid(f'hand.{k}'))


# ───────── 집주인 막인 (층주) ─────────
def makin(self, g):
    """집주인: 배가 나온 거구 · 풀어헤친 자줏빛 비단 잠옷 가운(무릎 아래) 속 러닝셔츠 · 굵은 금목걸이 · 허리에 찬 열쇠 다발 · 왼손의 집문서 뭉치 · 감긴 숫양 뿔 · 기름 바른 머리 · 이쑤시개 · 슬리퍼"""
    s, V = self.s, self.V; sw = _spine_w(s)
    skin = rmat('skin', .5, .4); robe = rmat('top', .35, .6); under = rmat('bandage', .85, .08); pants = rmat('bottom', .85, .08); shoe = rmat('shoe', .7, .2); trim = rmat('gown', .4, .5); gold = rmat('metal', .2, .85, .95); hm = rmat('hair', .2, .8); paper = rmat('apron', .85, .06); dark = rmat('dark', .8, .1); red = rmat('crest', .5, .4); wood = rmat('wood', .7, .2)
    self.legs(g, pants, shoe, foot=1.1)
    fat = lambda R: [(c + VV((0, -.03 * s * smooth(c.z / s, .9, 1.1) * (1 - smooth(c.z / s, 1.2, 1.4)), 0)), u, v, a * (1.22 if .95 < c.z / s < 1.3 else 1.08), b * (1.55 if .98 < c.z / s < 1.26 else 1.15)) for c, u, v, a, b in R]
    self.torso(g, under, pants, hem=.93, extra=fat); self.head(g); self.arms(g, robe, 1.9, wide=1.32, cuff=trim); self.hands(g); _face(self, g, 'ram')
    # 가운: 앞이 벌어진 자락 (뒤 · 옆만 두른다) · 깃 · 허리끈
    P = Part(g + '.robe')
    rows = [(1.46, .2, .13), (1.36, .25, .18), (1.2, .285, .232), (1.05, .3, .25), (.85, .315, .25), (.62, .335, .262), (.42, .35, .272)]
    for (z0, x0, y0), (z1, x1, y1) in zip(rows, rows[1:]):
        for k in range(22):
            a0, a1 = math.radians(-62 + 304 * k / 22), math.radians(-62 + 304 * (k + 1) / 22)
            f = lambda a, x, y, z: V(math.cos(a) * x * self.bw * .84, .01 + math.sin(a) * y, z)
            q = [f(a0, x0, y0, z0), f(a1, x0, y0, z0), f(a1, x1, y1, z1), f(a0, x1, y1, z1)]
            m0, m1 = (q[0] + q[1]) / 2, (q[2] + q[3]) / 2; w0 = (q[1] - q[0]).length * .56
            limb(P, m0, m1, [(0, max(w0, .012), .012 * s), (1, max((q[2] - q[3]).length * .56, .012), .012 * s)], robe, None, segs=4, caps=(False, False))
    for sx in (1, -1):
        q = [V(sx * .05, .07, 1.52), V(sx * .1, -.09, 1.46), V(sx * .13, -.2, 1.25), V(sx * .15, -.25, 1.0), V(sx * .17, -.25, .7), V(sx * .175, -.25, .43)]
        for a, b in zip(q, q[1:]): limb(P, a, b, [(0, .034 * s, .016 * s), (1, .034 * s, .016 * s)], trim, None, segs=6)
    _done(self, g, P, lambda co: sw(co) if co.z > .98 * s else gown_w(self)(co))
    P = Part(g + '.gold')
    for n in range(17): a = math.pi * (.1 + .8 * n / 16); blob(P, V(math.cos(a) * .115, -.06 - math.sin(a) * .13, 1.44 - math.sin(a) * .13), (.016 * s,) * 3, gold, None, segs=7, rings=5)
    c = V(0, -.215, 1.27); limb(P, c, c + VV((0, -.012 * s, 0)), [(0, .034 * s, .034 * s), (1, .034 * s, .034 * s)], gold, None, segs=6)
    c = V(-.2, -.2, 1.0); limb(P, c + VV((-.03 * s, 0, 0)), c + VV((.03 * s, 0, 0)), [(0, .03 * s, .03 * s), (1, .03 * s, .03 * s)], gold, None, segs=10, caps=(False, False))
    for n in range(9): d = VV(((n - 4) * .13, -.25, -1)).normalized(); limb(P, c, c + d * (.12 + .02 * (n % 3)) * s, [(0, .007 * s, .005 * s), (1, .006 * s, .004 * s)], gold, None, segs=4); blob(P, c + d * (.13 + .02 * (n % 3)) * s, (.014 * s, .006 * s, .012 * s), gold, None, segs=6, rings=4)
    self.torso_band(P, 1.02, trim, grow=1.5, h=.04, add=.01)
    _done(self, g, P, sw)
    def deeds(P, c, d):   # 왼손의 집문서 다발 (붉은 도장)
        for n in range(6): limb(P, c + VV((0, -.03 * s + n * .012 * s, -.02 * s)), c + VV((0, -.05 * s + n * .012 * s, -.24 * s)), [(0, .075 * s, .005 * s), (1, .078 * s, .005 * s)], paper if n % 2 else under, None, segs=4)
        blob(P, c + VV((.02 * s, -.066 * s, -.17 * s)), (.02 * s, .005 * s, .02 * s), red, None, segs=8, rings=5)
    _hold(self, g, 'L', 'deeds', deeds)
    hc0, hs = _head_tools(self); P = Part(g + '.hair')
    blob(P, hs(V(0, .02, 1.66)), (.1 * s, .115 * s, .085 * s), hm, None, segs=16, rings=10, cut=lambda co: co.z < hs(V(0, 0, 1.655)).z and co.y < .02 * s)
    for k in range(7): x = -.06 + k * .02; limb(P, hs(V(x, -.09, 1.7)), hs(V(x * 1.1, .08, 1.735)), [(0, .008 * s, .008 * s), (1, .01 * s, .01 * s)], hm, None, segs=5)
    limb(P, hs(V(.02, -.106, 1.558)), hs(V(.08, -.17, 1.55)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], wood, None, segs=4)   # 이쑤시개
    for sx in (1, -1): blob(P, hs(V(sx * .05, -.07, 1.56)), (.034 * s, .03 * s, .03 * s), skin, None, segs=9, rings=6)   # 처진 볼
    blob(P, hs(V(0, -.05, 1.51)), (.07 * s, .06 * s, .035 * s), skin, None, segs=12, rings=7)
    _done(self, g, P, HEAD)


# ───────── 계약집행악마 ─────────
def pactimp(self, g):
    """작은 악마: 온몸을 감은 계약서 두루마리(도장 자국) · 이마에 붙인 딱지 한 장이 얼굴을 반쯤 가린다 · 큰 손톱 · 가는 꼬리"""
    s, V = self.s, self.V; sw = _spine_w(s)
    skin = rmat('skin', .55, .35); paper = rmat('bandage', .85, .06); red = rmat('crest', .5, .4); claw = rmat('dark', .5, .4); ink = rmat('hair', .8, .1)
    self.legs(g, skin, skin, foot=.9, sole=False); self.torso(g, skin, skin, extra=lambda R: [(c, u, v, a * .86, b * .84) for c, u, v, a, b in R]); self.head(g); self.arms(g, None, wide=.9); self.hands(g); _face(self, g, 'nub')
    P = Part(g + '.scroll')
    for n in range(26):
        t0, t1 = n / 26, (n + 1) / 26; f = lambda t: (lambda a, z: V(math.cos(a) * (.17 + .02 * math.sin(t * 9)), .0 + math.sin(a) * .135, z))(math.tau * 2.4 * t, 1.42 - .5 * t)
        limb(P, f(t0), f(t1), [(0, .005 * s, .05 * s), (1, .005 * s, .05 * s)], paper, None, segs=4)
        if n % 5 == 2: blob(P, f(t0) * 1.0 + VV((0, -.006 * s, 0)), (.022 * s, .012 * s, .022 * s), red, None, segs=7, rings=5)
    limb(P, V(.12, -.12, .93), V(.17, -.2, .5), [(0, .05 * s, .005 * s), (1, .056 * s, .005 * s)], paper, None, segs=4)
    for k in range(5): limb(P, V(.09 + k * .012, -.14 - k * .013, .88 - k * .07), V(.17 + k * .008, -.14 - k * .013, .88 - k * .07), [(0, .004 * s, .003 * s), (1, .004 * s, .003 * s)], ink, None, segs=3)
    _done(self, g, P, lambda co: sw(co) if co.z > .92 * s else {'hips': .6, 'thigh.L': .4})
    P = Part(g + '.tail'); q = _bez(V(0, .1, .95), V(.05, .4, .8), V(-.1, .5, 1.12), 8); _curve(P, q, .02 * s, .008 * s, skin, segs=6); _cone(P, q[-1], VV((-.3, .2, 1)), .08 * s, .026 * s, claw, segs=5); _done(self, g, P, lambda co: {'hips': 1.0})
    for k in 'LR':
        c = _grip(self, k); P = Part(f'{g}.claws.{k}')
        for n in range(4): _curve(P, _bez(c + VV(((n - 1.5) * .017 * s, -.03 * s, -.03 * s)), c + VV(((n - 1.5) * .024 * s, -.08 * s, -.08 * s)), c + VV(((n - 1.5) * .026 * s, -.05 * s, -.15 * s)), 4), .01 * s, .002 * s, claw, segs=5)
        _done(self, g, P, rigid(f'hand.{k}'))
    hc0, hs = _head_tools(self); P = Part(g + '.slip')
    limb(P, hs(V(.01, -.112, 1.71)), hs(V(.006, -.128, 1.55)), [(0, .04 * s, .004 * s), (1, .042 * s, .004 * s)], paper, None, segs=4); blob(P, hs(V(.008, -.128, 1.6)), (.018 * s, .006 * s, .018 * s), red, None, segs=8, rings=5)
    for k in range(3): limb(P, hs(V(-.018, -.122, 1.69 - k * .02)), hs(V(.034, -.122, 1.69 - k * .02)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], ink, None, segs=3)
    _done(self, g, P, HEAD)


# ───────── 야경꾼 (16층 경비병) ─────────
def alleyward(self, g):
    """골목의 야경꾼: 목까지 잠근 남색 제복 긴 외투 · 챙 있는 모자와 쇠 휘장 · 왼손의 딱딱이 등(燈) · 가슴의 호루라기 줄 · 얼굴은 모자 그늘 아래 두 점 빛뿐. 긴 창은 무기로 굽는다."""
    s, V = self.s, self.V; sw = _spine_w(s)
    coat = rmat('top', .75, .15); pants = rmat('bottom', .85, .08); shoe = rmat('shoe', .3, .6); belt = rmat('gown', .4, .4); brass = rmat('metal', .25, .75, .9); hat = rmat('dark', .5, .35); glow = rmat('crest', .2, 1.0); wood = rmat('wood', .7, .2); paper = rmat('bandage', .7, .2)
    self.legs(g, pants, shoe, boot=True, foot=1.1); self.long_body(g, coat, hem=.42, flare=.75, grow=1.1, cuff=belt, sleeve_w=1.06); self.hands(g, hat); self.head(g); _face(self, g, 'none', tusk=False, brow=False)
    _belt(self, g, 1.02, belt, .055, 1.2)
    P = Part(g + '.front')
    for k in range(6): blob(P, V(.03, -.19 + (0.012 if k < 2 else 0), 1.42 - k * .075), (.011 * s, .006 * s, .011 * s), brass, None, segs=8, rings=5)
    q = [V(-.1, -.15, 1.43), V(-.06, -.2, 1.3), V(-.11, -.19, 1.2)]
    for a, b in zip(q, q[1:]): limb(P, a, b, [(0, .005 * s, .005 * s), (1, .005 * s, .005 * s)], paper, None, segs=4)
    limb(P, q[-1], q[-1] + VV((0, -.01 * s, -.04 * s)), [(0, .01 * s, .01 * s), (1, .013 * s, .013 * s)], brass, None, segs=6)
    for sx in (1, -1): limb(P, V(sx * .13, -.0, 1.5), V(sx * .2, .0, 1.475), [(0, .034 * s, .008 * s), (1, .03 * s, .008 * s)], belt, None, segs=5)   # 견장
    _done(self, g, P, sw)
    def lantern(P, c, d):
        o = c + VV((0, -.02 * s, -.1 * s)); limb(P, c, o, [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], brass, None, segs=4); limb(P, o, o + VV((0, 0, -.03 * s)), [(0, .02 * s, .02 * s), (1, .055 * s, .055 * s)], hat, None, segs=8)
        limb(P, o + VV((0, 0, -.03 * s)), o + VV((0, 0, -.14 * s)), [(0, .042 * s, .042 * s), (1, .042 * s, .042 * s)], glow, None, segs=8); limb(P, o + VV((0, 0, -.14 * s)), o + VV((0, 0, -.16 * s)), [(0, .052 * s, .052 * s), (1, .05 * s, .05 * s)], hat, None, segs=8)
        for n in range(4): a = math.tau * n / 4 + .4; e = VV((math.cos(a) * .046 * s, math.sin(a) * .046 * s, 0)); limb(P, o + e + VV((0, 0, -.03 * s)), o + e + VV((0, 0, -.14 * s)), [(0, .005 * s, .005 * s), (1, .005 * s, .005 * s)], hat, None, segs=4)
    _hold(self, g, 'L', 'lamp', lantern)
    hc0, hs = _head_tools(self); P = Part(g + '.hat')
    limb(P, hs(V(0, .0, 1.68)), hs(V(0, .0, 1.725)), [(0, .108 * s, .118 * s), (1, .112 * s, .122 * s)], coat, None, segs=20); blob(P, hs(V(0, .0, 1.74)), (.138 * s, .146 * s, .034 * s), coat, None, segs=20, rings=8); limb(P, hs(V(0, .0, 1.683)), hs(V(0, .0, 1.7)), [(0, .111 * s, .121 * s), (1, .112 * s, .122 * s)], belt, None, segs=20)
    limb(P, hs(V(0, -.09, 1.684)), hs(V(0, -.165, 1.655)), [(0, .085 * s, .008 * s), (1, .06 * s, .006 * s)], hat, None, segs=10); blob(P, hs(V(0, -.124, 1.722)), (.024 * s, .008 * s, .024 * s), brass, None, segs=8, rings=5)
    blob(P, hs(V(0, -.075, 1.6)), (.075 * s, .035 * s, .06 * s), hat, None, segs=12, rings=8)
    for sx in (1, -1): blob(P, hs(V(sx * .032, -.112, 1.625)), (.011 * s, .006 * s, .009 * s), glow, None, segs=6, rings=4)
    _done(self, g, P, HEAD)


# ───────── 모라: 딤섬을 나누어 주는 노부인 ─────────
def mora(self, g):
    """허리를 편 노부인: 회색 쪽머리(뒤로 땋아 감았다) · 목까지 올라오는 푸른 회색 당의와 통바지 · 어깨끈을 단추로 건 긴 앞치마(얼룩 · 주머니 · 허리끈 리본) · 검은 헝겊신 · 양손에 받친 대나무 찜통"""
    s, V = self.s, self.V; sw = _spine_w(s)
    tun = rmat('top', .85, .08); pants = rmat('bottom', .88, .06); shoe = rmat('shoe', .8, .1); apron = rmat('apron', .9, .05); stain = rmat('wood', .95, .03); tie = rmat('gown', .88, .06); hm = rmat('hair', .5, .4); knot = rmat('dark', .7, .2); lip = rmat('parrot', .7, .2)
    self.legs(g, pants, shoe, foot=.88); self.torso(g, tun, tun, hem=0, grow=1.06, extra=lambda R: [(c, u, v, a * 1.02 + .004, b * 1.04 + .006) for c, u, v, a, b in R])
    for k in 'LR':   # 통바지
        kn, an = self.bones[f'shin.{k}'][:2]; P = Part(f'{g}.wide.{k}'); limb(P, kn + VV((0, 0, .1 * s)), an + VV((0, 0, .05 * s)), [(0, .08 * s, .085 * s), (.8, .085 * s, .092 * s), (1, .062 * s, .068 * s)], pants, None, segs=12); _done(self, g, P, autow(self.bones, [f'thigh.{k}', f'shin.{k}'], power=6))
    self.head(g); self.arms(g, tun, 1.88, wide=1.24); self.hands(g)
    _skirt(self, g, [(1.02, .165, .14), (.88, .2, .168), (.76, .215, .18)], tun)
    P = Part(g + '.collar'); limb(P, V(0, .005, 1.45), V(0, .0, 1.525), [(0, .066 * s, .066 * s), (1, .06 * s, .06 * s)], tun, None, segs=14, caps=(False, False))
    for c in (V(.0, -.075, 1.475), V(.05, -.115, 1.42), V(.09, -.12, 1.36)): blob(P, c, (.012 * s, .008 * s, .01 * s), knot, None, segs=6, rings=5)
    _done(self, g, P, lambda co: {'neck': .5, 'spine': .5})
    # 앞치마: 가슴받이 · 어깨끈 · 무릎 아래까지 내려오는 앞자락 · 허리끈과 리본 · 얼룩
    P = Part(g + '.bib'); rnd = random.Random(3318)
    for m, rows, a0, a1 in ((apron, [(1.33, .15, .15), (1.2, .176, .162), (1.04, .19, .165)], 212, 328),):
        for (z0, x0, y0), (z1, x1, y1) in zip(rows, rows[1:]):
            for k in range(10):
                q0, q1 = math.radians(a0 + (a1 - a0) * k / 10), math.radians(a0 + (a1 - a0) * (k + 1) / 10); f = lambda a, x, y, z: V(math.cos(a) * x, math.sin(a) * y, z)
                m0, m1 = (f(q0, x0, y0, z0) + f(q1, x0, y0, z0)) / 2, (f(q0, x1, y1, z1) + f(q1, x1, y1, z1)) / 2; limb(P, m0, m1, [(0, (f(q0, x0, y0, z0) - f(q1, x0, y0, z0)).length * .92, .007 * s), (1, (f(q0, x1, y1, z1) - f(q1, x1, y1, z1)).length * .92, .007 * s)], m, None, segs=4, caps=(False, False))
    for sx in (1, -1):
        limb(P, V(sx * .1, -.135, 1.33), V(sx * .085, -.06, 1.475), [(0, .014 * s, .006 * s), (1, .014 * s, .006 * s)], apron, None, segs=4); limb(P, V(sx * .085, -.06, 1.475), V(sx * .06, .1, 1.4), [(0, .014 * s, .006 * s), (1, .014 * s, .006 * s)], apron, None, segs=4); blob(P, V(sx * .1, -.146, 1.325), (.013 * s, .006 * s, .013 * s), stain, None, segs=8, rings=5)
    blob(P, V(.07, -.168, 1.2), (.038 * s, .005 * s, .044 * s), tie, None, segs=4, rings=3)
    for k in range(7): blob(P, V(rnd.uniform(-.1, .1), -.168, rnd.uniform(1.06, 1.3)), (rnd.uniform(.008, .02) * s, .004 * s, rnd.uniform(.008, .018) * s), stain, None, segs=7, rings=4)
    self.torso_band(P, 1.03, tie, grow=1.2, h=.03, add=.008)
    for sx in (1, -1): blob(P, V(sx * .034, -.19, 1.035), (.03 * s, .008 * s, .018 * s), tie, None, segs=8, rings=5); limb(P, V(sx * .012, -.19, 1.03), V(sx * .04, -.2, .88), [(0, .014 * s, .004 * s), (1, .02 * s, .004 * s)], tie, None, segs=4)
    _done(self, g, P, sw)
    P = Part(g + '.apron')
    rows = [(1.03, .19, .165), (.85, .222, .19), (.65, .24, .205), (.45, .252, .215), (.36, .256, .218)]
    for (z0, x0, y0), (z1, x1, y1) in zip(rows, rows[1:]):
        for k in range(14):
            q0, q1 = math.radians(200 + 140 * k / 14), math.radians(200 + 140 * (k + 1) / 14); f = lambda a, x, y, z: V(math.cos(a) * x, math.sin(a) * y - (.004 if k % 2 else 0), z)
            m0, m1 = (f(q0, x0, y0, z0) + f(q1, x0, y0, z0)) / 2, (f(q0, x1, y1, z1) + f(q1, x1, y1, z1)) / 2; limb(P, m0, m1, [(0, (f(q0, x0, y0, z0) - f(q1, x0, y0, z0)).length * .92, .008 * s), (1, (f(q0, x1, y1, z1) - f(q1, x1, y1, z1)).length * .92, .008 * s)], apron, None, segs=4, caps=(False, False))
    for k in range(12): a = math.radians(rnd.uniform(215, 325)); z = rnd.uniform(.42, .95); blob(P, V(math.cos(a) * .24, math.sin(a) * .212, z), (rnd.uniform(.01, .028) * s, .005 * s, rnd.uniform(.01, .024) * s), stain, None, segs=7, rings=4)
    _done(self, g, P, gown_w(self))
    # 회색 머리: 뒤로 빗어 넘겨 목덜미에 감은 쪽 · 얼굴 주름
    hc0, hs = _head_tools(self); P = Part(g + '.hair')
    blob(P, hs(V(0, .018, 1.645)), (.1 * s, .112 * s, .112 * s), hm, None, segs=18, rings=12, cut=lambda co: co.y < hs(V(0, -.045, 0)).y and co.z < hs(V(0, 0, 1.688)).z)
    for k in range(9): x = -.07 + k * .0175; limb(P, hs(V(x, -.075 + abs(x) * .4, 1.712)), hs(V(x * .8, .1, 1.66)), [(0, .01 * s, .008 * s), (1, .012 * s, .01 * s)], hm, None, segs=5)
    blob(P, hs(V(0, .13, 1.575)), (.056 * s, .046 * s, .052 * s), hm, None, segs=12, rings=9)
    for n in range(7): a = math.tau * n / 7; blob(P, hs(V(math.cos(a) * .044, .152, 1.575 + math.sin(a) * .04)), (.018 * s, .014 * s, .016 * s), hm, None, segs=6, rings=5)
    limb(P, hs(V(-.06, .14, 1.6)), hs(V(.07, .15, 1.57)), [(0, .004 * s, .004 * s), (1, .005 * s, .005 * s)], stain, None, segs=5)   # 비녀
    limb(P, hs(V(-.016, -.107, 1.564)), hs(V(.016, -.107, 1.564)), [(0, .004 * s, .003 * s), (1, .004 * s, .003 * s)], lip, None, segs=4)
    for sx in (1, -1): limb(P, hs(V(sx * .024, -.104, 1.588)), hs(V(sx * .034, -.097, 1.556)), [(0, .0028 * s, .002 * s), (1, .002 * s, .002 * s)], rmat('skin', .9, .05), None, segs=3)
    _done(self, g, P, HEAD)


# ───────── 온사: 13층 아래의 군단장 (어비스 주인의 사도) ─────────
def onsa(self, g):
    """키 큰 여인: 관자놀이에서 뒤로 휘어 오르는 칼날 뿔 네 자루(양쪽 둘씩) · 텅 빈 검은 눈 · 검은 입술과 길게 늘어진 검은 혀 · 느슨하게 묶어 흘러내린 머리 ·
    끈으로 조인 갈색 조끼와 발목까지 오는 갈색 치마 · 어깨가 드러난 때 탄 흰 소매(팔꿈치까지 걷었다) · 옆으로 묶은 긴 앞치마 · 낡은 가죽신"""
    s, V = self.s, self.V; sw = _spine_w(s)
    vest = rmat('top', .85, .1); skirt = rmat('bottom', .88, .07); linen = rmat('bandage', .9, .05); apron = rmat('apron', .9, .05); hm = rmat('hair', .4, .5); blade = rmat('metal', .15, .9, .95); black = rmat('dark', .3, .6); shoe = rmat('shoe', .7, .2); lace = rmat('gown', .85, .08); skin = rmat('skin', .5, .4)
    self.legs(g, skirt, shoe, foot=.86); self.torso(g, vest, vest, hem=0, extra=lambda R: [(c, u, v, a * .98 + .004, b * 1.0 + .006) for c, u, v, a, b in R]); self.head(g); self.arms(g, None); self.hands(g)
    _skirt(self, g, [(1.03, .15, .125), (.92, .2, .168), (.7, .245, .205), (.45, .29, .24), (.25, .325, .265), (.13, .34, .278)], skirt)
    P = Part(g + '.folds')
    for k in range(26): a = math.tau * k / 26; limb(P, V(math.cos(a) * .17, .01 + math.sin(a) * .14, .98), V(math.cos(a) * .338, .01 + math.sin(a) * .276, .15), [(0, .008 * s, .008 * s), (1, .02 * s, .014 * s)], skirt, None, segs=5)
    _done(self, g, P, gown_w(self))
    # 드러난 어깨와 가슴께 · 주름 잡은 속옷 깃 · 조끼 끈 X자
    P = Part(g + '.bodice')
    loft(P, [(V(0, .004, z), VV((0, -1, 0)), VV((1, 0, 0)), x * s * self.bw, y * s) for z, x, y in ((1.475, .115, .08), (1.44, .165, .108), (1.4, .182, .126))], skin, None, segs=22, caps=(False, False))
    for k in range(13): a = math.radians(205 + 130 * k / 12); blob(P, V(math.cos(a) * .165, math.sin(a) * .152, 1.375), (.015 * s, .01 * s, .02 * s), linen, None, segs=6, rings=5)
    for n in range(6):
        z = 1.33 - n * .05
        for a, b in ((V(-.032, -.158, z), V(.032, -.158, z - .045)), (V(.032, -.158, z), V(-.032, -.158, z - .045))): limb(P, a, b, [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], lace, None, segs=4)
    for sx in (1, -1): limb(P, V(sx * .09, -.12, 1.38), V(sx * .1, .02, 1.485), [(0, .024 * s, .008 * s), (1, .022 * s, .008 * s)], vest, None, segs=5); limb(P, V(sx * .1, .02, 1.485), V(sx * .08, .11, 1.38), [(0, .022 * s, .008 * s), (1, .024 * s, .008 * s)], vest, None, segs=5)
    _done(self, g, P, sw)
    for k, sx in (('L', 1), ('R', -1)):   # 어깨 아래에서 부풀어 팔꿈치에서 걷어 올린 소매
        sh, el = self.bones[f'upper_arm.{k}'][:2]; wr = self.bones[f'forearm.{k}'][1]; P = Part(f'{g}.sleeve.{k}')
        limb(P, sh + (el - sh) * .24, el + (wr - el) * .1, [(0, .058 * s, .06 * s), (.25, .078 * s, .08 * s), (.7, .08 * s, .084 * s), (1, .056 * s, .058 * s)], linen, None, segs=14)
        for t in (.06, .15): limb(P, el + (wr - el) * t, el + (wr - el) * (t + .07), [(0, .058 * s, .06 * s), (1, .056 * s, .058 * s)], linen, None, segs=12)
        _done(self, g, P, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}'], power=6))
    P = Part(g + '.apron')
    rows = [(1.02, .158, .135), (.85, .212, .178), (.65, .25, .212), (.45, .285, .238), (.3, .31, .256)]
    for (z0, x0, y0), (z1, x1, y1) in zip(rows, rows[1:]):
        for k in range(12):
            q0, q1 = math.radians(222 + 96 * k / 12), math.radians(222 + 96 * (k + 1) / 12); f = lambda a, x, y, z: V(math.cos(a) * x, .008 + math.sin(a) * (y + .014), z)
            m0, m1 = (f(q0, x0, y0, z0) + f(q1, x0, y0, z0)) / 2, (f(q0, x1, y1, z1) + f(q1, x1, y1, z1)) / 2; limb(P, m0, m1, [(0, (f(q0, x0, y0, z0) - f(q1, x0, y0, z0)).length * .95, .008 * s), (1, (f(q0, x1, y1, z1) - f(q1, x1, y1, z1)).length * .95, .008 * s)], apron, None, segs=4, caps=(False, False))
    self.torso_band(P, 1.02, apron, grow=1.08, h=.036, add=.01)
    for sx in (1, -1): blob(P, V(.1 + sx * .03, -.13, 1.02), (.032 * s, .012 * s, .02 * s), apron, None, segs=8, rings=5)
    for dx, L in ((.0, .5), (.03, .38)): limb(P, V(.11 + dx, -.15, 1.0), V(.17 + dx * 1.4, -.24, 1.0 - L), [(0, .018 * s, .005 * s), (1, .026 * s, .005 * s)], apron, None, segs=4)
    _done(self, g, P, lambda co: sw(co) if co.z > .99 * s else gown_w(self)(co))
    # 얼굴: 텅 빈 눈 · 검은 입술 · 검은 혀
    hc0, hs = _head_tools(self); P = Part(g + '.face')
    for sx in (1, -1): blob(P, hs(V(sx * .035, -.095, 1.627)), (.023 * s, .012 * s, .016 * s), black, None, segs=9, rings=6)
    limb(P, hs(V(-.022, -.102, 1.562)), hs(V(.022, -.102, 1.562)), [(0, .01 * s, .01 * s), (.5, .014 * s, .014 * s), (1, .01 * s, .01 * s)], black, None, segs=8)
    q = [hs(V(0, -.105, 1.556)), hs(V(0, -.132, 1.52)), hs(V(.004, -.138, 1.46)), hs(V(.008, -.136, 1.4)), hs(V(.016, -.13, 1.35))]
    for n, (a, b) in enumerate(zip(q, q[1:])): r = (.02, .02, .017, .012, .003); limb(P, a, b, [(0, r[n] * s, r[n] * .7 * s), (1, r[n + 1] * s, r[n + 1] * .7 * s)], black, None, segs=8)
    # 칼날 뿔: 납작하고 휜 칼날 (밑동에 작은 가지)
    for sx in (1, -1):
        for n, (z0, up, out, ln) in enumerate(((1.7, .28, .24, 7), (1.655, .2, .32, 7))):
            a = hs(V(sx * .085, .0, z0)); e = a + VV((sx * out * s, .06 * s, up * s)); m = a + VV((sx * out * .92 * s, .02 * s, up * .12 * s)); pts = _bez(a, m, e, ln)
            for k, (p0, p1) in enumerate(zip(pts, pts[1:])):
                w0, w1 = (.044 * (1 - (k / ln) ** 1.5) + .004) * s, (.044 * (1 - ((k + 1) / ln) ** 1.5) + .004) * s; limb(P, p0, p1, [(0, w0 * .5, w0), (1, w1 * .5, w1)], blade, None, segs=6)
            _cone(P, pts[2], VV((sx * .3, 0, 1)), .05 * s, .012 * s, blade, segs=5)
    _done(self, g, P, HEAD)
    P = Part(g + '.hair')   # 가운데 가르마 · 느슨한 쪽 · 흘러내린 가닥
    blob(P, hs(V(0, .016, 1.645)), (.102 * s, .114 * s, .114 * s), hm, None, segs=18, rings=12, cut=lambda co: co.y < hs(V(0, -.04, 0)).y and co.z < hs(V(0, 0, 1.685)).z)
    for sx in (1, -1):
        q = [hs(V(sx * .012, -.082, 1.735)), hs(V(sx * .074, -.082, 1.7)), hs(V(sx * .102, -.036, 1.62)), hs(V(sx * .102, -.03, 1.54)), hs(V(sx * .108, -.036, 1.44)), hs(V(sx * .1, -.05, 1.36))]
        for n, (a, b) in enumerate(zip(q, q[1:])): limb(P, a, b, [(0, (.02 - n * .003) * s, .011 * s), (1, (.017 - n * .003) * s, .01 * s)], hm, None, segs=6)
        _curve(P, _bez(hs(V(sx * .05, .1, 1.58)), hs(V(sx * .09, .13, 1.48)), hs(V(sx * .07, .1, 1.36)), 5), .012 * s, .003 * s, hm, segs=5)
    blob(P, hs(V(0, .125, 1.62)), (.064 * s, .05 * s, .056 * s), hm, None, segs=12, rings=9)
    for n in range(8): a = math.tau * n / 8; limb(P, hs(V(math.cos(a) * .03, .13, 1.62 + math.sin(a) * .03)), hs(V(math.cos(a) * .085, .15, 1.62 + math.sin(a) * .08)), [(0, .012 * s, .012 * s), (1, .003 * s, .003 * s)], hm, None, segs=5)
    _done(self, g, P, lambda co: {'head': smooth(co.z, 1.38 * s, 1.5 * s), 'spine': 1 - smooth(co.z, 1.38 * s, 1.5 * s)})


NEW331 = {'doorpick': doorpick, 'mover': mover, 'evictor': evictor, 'wireman': wireman, 'doorcrab': doorcrab, 'makin': makin, 'pactimp': pactimp, 'alleyward': alleyward, 'mora': mora, 'onsa': onsa}
