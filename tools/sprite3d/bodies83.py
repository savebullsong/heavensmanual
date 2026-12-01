"""83차: 무에타이 수련자 둘(수쿰빗의 남자 고수 · 지옥 8층의 여자 '무에타이 영혼')과 강남의 '주식 아저씨'.
구역(색은 게임이 입힌다): 살 1 · 머리 2 · 윗옷 3 · 바지/반바지 4 · 신 5 · 눈 6 · 흰 줄/허리 글씨 9 · 붕대(손·발목) 10 · 몽꼰 12 · 팔띠 13 · 금속 14 · 어두운 것 15"""
import math
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools
from bodies59 import _ring


def _shorts(self, g, mat, trim, length=.5, flare=1.3):
    """무에타이 반바지: 허리에서 허벅지 중간까지, 통이 넓고 짧다 (허리띠는 굵게) — 허벅지 뼈를 따라 흔들린다"""
    s = self.s
    for k, sx in (('L', 1), ('R', -1)):
        hp, kn = self.bones[f'thigh.{k}'][0], self.bones[f'thigh.{k}'][1]
        end = hp + (kn - hp) * length
        lg = self.p['leg'] * self.bw * self.p.get('legmass', 1.0)
        P = Part(f'{g}.shorts.{k}')
        limb(P, hp + Vector((0, 0, .05 * s)), end, [(0, .1 * lg, .1 * lg), (.6, .1 * lg * flare * .92, .098 * lg * flare * .9), (1, .1 * lg * flare, .095 * lg * flare)], mat, None, segs=12, caps=(False, False))
        limb(P, end - (end - hp) * .1, end, [(0, .1 * lg * flare + .004, .096 * lg * flare + .004), (1, .1 * lg * flare + .004, .096 * lg * flare + .004)], trim, None, segs=12, caps=(False, False))
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['hips', f'thigh.{k}'], power=4)); self.add(g, ob)
    P = Part(g + '.waist')
    self.torso_band(P, 1.0, trim, grow=1.06, h=.07, add=.012)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def _wraps(self, g, wrap):
    """손 붕대(주먹과 손목) · 발목 보호대 — 흰 천을 감은 띠"""
    am = self.p['arm'] * self.bw
    for k in 'LR':
        el, wr = self.bones[f'forearm.{k}'][0], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.wrapf.{k}')
        limb(P, wr - (wr - el) * .32, wr, [(0, .034 * am, .036 * am), (1, .031 * am, .03 * am)], wrap, None, segs=10)
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}'), subsurf=0); self.add(g, ob)
    self.hands(g, wrap)
    lg = self.p['leg'] * self.bw
    for k in 'LR':
        an = self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.ankle.{k}')
        limb(P, an + Vector((0, 0, -.005)), an + Vector((0, 0, .075 * self.s)), [(0, .05 * lg, .053 * lg), (1, .047 * lg, .05 * lg)], wrap, None, segs=10)
        ob = finish(P); bind(ob, self.arm, rigid(f'shin.{k}'), subsurf=0); self.add(g, ob)


def _mongkol(self, g, band, hs):
    """몽꼰: 이마를 두르는 둥근 머리띠와 뒤로 뻗은 짧은 꼬리 (스승이 씌워 주는 것)"""
    s, V = self.s, self.V
    P = Part(g + '.mongkol')
    c = hs(V(0, -.004, 1.648))
    for k in range(20):
        a0, a1 = k / 20 * math.tau, (k + 1) / 20 * math.tau
        p0 = c + Vector((math.cos(a0) * .094 * s * self.hk, math.sin(a0) * .106 * s * self.hk, .012 * s * math.sin(a0)))
        p1 = c + Vector((math.cos(a1) * .094 * s * self.hk, math.sin(a1) * .106 * s * self.hk, .012 * s * math.sin(a1)))
        limb(P, p0, p1, [(0, .011 * s, .011 * s), (1, .011 * s, .011 * s)], band, None, segs=6, caps=(False, False))
    back = c + Vector((0, .106 * s * self.hk, .012 * s))
    limb(P, back, back + Vector((0, .05 * s, -.03 * s)), [(0, .009 * s, .009 * s), (1, .005 * s, .005 * s)], band, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def _prajioud(self, g, band):
    """쁘라찌엇: 두 위팔에 묶은 천 띠 (매듭 끝이 짧게 늘어진다)"""
    am = self.p['arm'] * self.bw
    for k, sx in (('L', 1), ('R', -1)):
        sh, el = self.bones[f'upper_arm.{k}'][0], self.bones[f'upper_arm.{k}'][1]
        c = sh + (el - sh) * .45
        P = Part(f'{g}.praj.{k}')
        limb(P, c - (el - sh) * .06, c + (el - sh) * .06, [(0, .058 * am, .06 * am), (1, .056 * am, .058 * am)], band, None, segs=10)
        knot = c + Vector((sx * .055 * am, .01, 0))
        limb(P, knot, knot + Vector((sx * .02, .01, -.05)), [(0, .01, .008), (1, .006, .005)], band, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(f'upper_arm.{k}'), subsurf=0); self.add(g, ob)


def muaythai(self, g):
    """수쿰빗의 무에타이 고수 (남): 탄탄한 맨 상체 · 짧고 통 넓은 무에타이 반바지(굵은 허리띠) · 짧은 검은 머리 ·
    몽꼰 머리띠 · 위팔의 쁘라찌엇 · 손 붕대와 발목 보호대 · 맨발"""
    s, V = self.s, self.V
    skin = rmat('skin', .55, .35); shorts = rmat('bottom', .45, .5); trim = rmat('gown', .4, .5)
    wrap = rmat('bandage', .9, .05); mong = rmat('crest', .5, .4); praj = rmat('wood', .8, .1); hm = rmat('hair', .6, .3)
    self.legs(g, skin, skin, foot=.9, sole=False)
    self.torso(g, skin, skin, hem=1.0, grow=1.06)
    _shorts(self, g, shorts, trim, length=.44, flare=1.1)
    self.head(g)
    self.arms(g, None)
    _wraps(self, g, wrap)
    _prajioud(self, g, praj)
    hc0, hs = _head_tools(self)
    P = Part(g + '.hair')
    blob(P, hs(V(0, .012, 1.645)), (.097 * s, .106 * s, .102 * s), hm, None, segs=14, rings=9, cut=lambda co: co.z < 1.6 * s and co.y < .02 * s)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    _mongkol(self, g, mong, hs)


def muaythaif(self, g):
    """지옥 8층의 '무에타이 영혼' (여): 운동용 짧은 윗옷 · 무에타이 반바지 · 높이 묶은 긴 꽁지머리 · 몽꼰 · 손 붕대 · 발목 보호대 · 맨발"""
    s, V = self.s, self.V
    skin = rmat('skin', .55, .35); top = rmat('top', .6, .3); shorts = rmat('bottom', .45, .5); trim = rmat('gown', .4, .5)
    wrap = rmat('bandage', .9, .05); mong = rmat('crest', .5, .4); praj = rmat('wood', .8, .1); hm = rmat('hair', .5, .4)
    self.legs(g, skin, skin, foot=.86, sole=False)
    self.torso(g, skin, skin, hem=1.0, grow=1.0)
    # 가슴을 감싼 짧은 윗옷 (명치까지)
    P = Part(g + '.top')
    rings = []
    for z in (1.42, 1.36, 1.28, 1.2):
        rx, ry, cy = self.torso_r(z, 1.0, -.008)
        rings.append((Vector((0, cy, z * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry))
    loft(P, rings, top, None, segs=18, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    _shorts(self, g, shorts, trim, length=.38, flare=1.08)
    self.head(g)
    self.arms(g, None)
    _wraps(self, g, wrap)
    _prajioud(self, g, praj)
    hc0, hs = _head_tools(self)
    P = Part(g + '.hair')
    blob(P, hs(V(0, .01, 1.645)), (.098 * s, .107 * s, .104 * s), hm, None, segs=14, rings=9, cut=lambda co: co.z < 1.58 * s and co.y < .03 * s)
    top_tie = hs(V(0, .085, 1.7))
    limb(P, top_tie, hs(V(0, .2, 1.52)), [(0, .03 * s, .03 * s), (.3, .036 * s, .032 * s), (1, .012 * s, .012 * s)], hm, None, segs=8)
    limb(P, hs(V(0, .2, 1.52)), hs(V(0, .22, 1.34)), [(0, .012 * s, .012 * s), (1, .006 * s, .006 * s)], hm, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    _mongkol(self, g, mong, hs)


def stockman(self, g):
    """강남의 '주식 아저씨': 지퍼 달린 흰 트레이닝 윗도리 · 옆줄이 든 파란 트레이닝 바지 · 운동화 · 흰 마스크 ·
    짧게 깎은 희끗한 머리 (정수리가 조금 비었다). 두 팔은 표지판을 들어 늘 머리 위 (표지판은 게임이 그린다)"""
    s, V = self.s, self.V
    jack = rmat('top', .8, .15); pants = rmat('bottom', .7, .2); stripe = rmat('gown', .7, .2); shoe = rmat('shoe', .6, .3)
    zip_ = rmat('metal', .4, .5, .5); mask = rmat('bandage', .9, .05); hm = rmat('hair', .7, .25)
    self.legs(g, pants, shoe, foot=1.0)
    self.torso(g, jack, pants, hem=.98, grow=1.08)
    self.head(g)
    self.arms(g, jack, 1.92, cuff=jack, wide=1.06); self.hands(g)
    # 지퍼 · 깃 · 바지 옆줄
    P = Part(g + '.zip')
    for z0, z1 in ((1.44, 1.0),):
        a = V(0, -.15 * self.bw * 1.08 - .004, z0); b = V(0, -.16 * self.bw * 1.08 - .006, z1)
        limb(P, a, b, [(0, .006 * s, .004 * s), (1, .006 * s, .004 * s)], zip_, None, segs=4)
    for k in range(10):
        a = math.pi * (k / 9)
        blob(P, V(math.cos(a) * .085, math.sin(a) * .02 + .01, 1.45), (.02 * s, .02 * s, .018 * s), jack, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    lg = self.p['leg'] * self.bw * self.p.get('legmass', 1.0)
    for k, sx in (('L', 1), ('R', -1)):
        hp, kn = self.bones[f'thigh.{k}'][0], self.bones[f'thigh.{k}'][1]; an = self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.stripe.{k}')
        off = Vector((sx * .084 * lg, 0, 0))
        limb(P, hp + off + Vector((0, 0, .02)), kn + off * .8, [(0, .008 * s, .008 * s), (1, .008 * s, .008 * s)], stripe, None, segs=4)
        ob = finish(P); bind(ob, self.arm, rigid(f'thigh.{k}'), subsurf=0); self.add(g, ob)
        P = Part(f'{g}.stripe2.{k}')
        off2 = Vector((sx * .06 * lg, 0, 0))
        limb(P, kn + off2, an + off2 * .8 + Vector((0, 0, .04)), [(0, .008 * s, .008 * s), (1, .007 * s, .007 * s)], stripe, None, segs=4)
        ob = finish(P); bind(ob, self.arm, rigid(f'shin.{k}'), subsurf=0); self.add(g, ob)
    hc0, hs = _head_tools(self)
    # 흰 마스크 (코와 입을 덮고 귀에 건 끈)
    P = Part(g + '.mask')
    blob(P, hs(V(0, -.082, 1.582)), (.07 * s, .035 * s, .045 * s), mask, None, segs=12, rings=7, cut=lambda co: co.y > -.05 * s)
    for sx in (1, -1):
        limb(P, hs(V(sx * .066, -.07, 1.6)), hs(V(sx * .092, -.005, 1.62)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], mask, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 짧게 깎은 희끗한 머리 (정수리 앞쪽이 조금 비었다)
    P = Part(g + '.hair')
    blob(P, hs(V(0, .014, 1.632)), (.097 * s, .106 * s, .108 * s), hm, None, segs=14, rings=9,
         cut=lambda co: co.z < 1.57 * s or (co.y < -.02 * s and co.z < 1.66 * s) or (co.y < -.05 * s and co.z > 1.7 * s))
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


NEW83 = {'muaythai': muaythai, 'muaythaif': muaythaif, 'stockman': stockman}
