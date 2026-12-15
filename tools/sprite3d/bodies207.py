"""207차 지옥 15층 갈라진 우물터 — 들판 악마 여섯 + 경비병 두레지기 전용 몸 (206차까지는 다른 층 몸을 색만 바꿔 빌렸다).
내부 설정: 들판의 악마는 지옥에 취업한 영혼 — 생전의 죄와 닮은 일에 배치되어 몸이 일의 모양으로 굳었다. '사람이었던 흔적' 하나씩 (물표 · 땅문서 도장 · 호패 · 단물 팻말 · 매듭 · 삽).
색은 게임이 입힌다 (구역: 살 1 · 머리 2 · 윗옷 3 · 아래 4 · 신 5 · 눈 6 · 소금·이끼 7 · 두건·혀 9 · 밧줄·뼈 10 · 입 안 11 · 빛 12 · 나무·끈 13 · 금속 14 · 어둠 15)."""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools


def _grip(self, k):
    wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
    return (wr + hd) / 2


def _cracks(P, rnd, pts, mat, s, n=3, L=.03):
    """마른 흙 금: 점마다 짧게 꺾이는 실금 몇 줄"""
    for c, nrm in pts:
        for _ in range(n):
            a = c
            for _q in range(3):
                d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
                d = (d - nrm * d.dot(nrm)).normalized() * L * s
                b = a + d
                limb(P, a + nrm * .002 * s, b + nrm * .002 * s, [(0, .0032 * s, .0032 * s), (1, .0022 * s, .0022 * s)], mat, None, segs=3)
                a = b


def _surface_pts(self, rnd, n, zr, grow=1.0, front_only=False):
    """몸통 겉면의 점들 (점, 바깥쪽 방향)"""
    out = []
    for _ in range(n):
        z = rnd.uniform(*zr)
        rx, ry, cy = self.torso_r(z, grow, .0)
        a = rnd.uniform(-math.pi, 0) if front_only else rnd.uniform(-math.pi, math.pi)
        p = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * self.s))
        nrm = Vector((math.cos(a) * ry, math.sin(a) * rx, 0)).normalized()
        out.append((p, nrm))
    return out


# ───────── 마른입: 빈 국자를 든 목마른 망자 (생전: 우물 앞에 줄 세워 한 국자씩 팔던 물장수) ─────────
def parchmouth(self, g):
    """입술이 갈라 터진 마른 몸 — 턱이 빠질 듯 벌어진 입(마른 혀가 늘어졌다), 꺼진 눈 속 희미한 빛, 가죽처럼 마른 살에 실금,
    해진 물장수 앞치마, 목에 끈으로 건 나무 물표 꾸러미(사람이었던 흔적). 국자는 무기로 따로 굽는다.
    구역: 살 1 · 머리 2 · 앞치마 3 · 바지 4 · 발 5 · 눈 6 · 혀 9 · 입술 10 · 입 안 11 · 빛 12 · 물표·끈 13 · 어둠 15"""
    s, V = self.s, self.V
    skin = rmat('skin', .85, .08); apron = rmat('top', .95, .04); pants = rmat('bottom', .95, .04); feet = rmat('shoe', .85, .1)
    tongue = rmat('gown', .7, .15); lip = rmat('bandage', .8, .1); mouth = rmat('parrot', .8, .1); glow = rmat('crest', .3, .8)
    wood = rmat('wood', .8, .1); dark = rmat('dark', .95, .02); hm = rmat('hair', .9, .05)
    rnd = random.Random(2071)
    def gaunt(rings):
        return [(c, u, v, rs * .78, rf * .74) for c, u, v, rs, rf in rings]
    self.torso(g, skin, pants, hem=.96, extra=gaunt)
    self.arms(g, None, wide=.9); self.hands(g)
    self.legs(g, pants, feet, bare_below=skin, foot=.9, sole=False)
    sw = _spine_w(s)
    P = Part(g + '.body')
    # 갈비 (앞으로 드러난 다섯 줄) · 마른 살의 실금
    for n in range(5):
        z = 1.34 - n * .05
        rx, ry, cy = self.torso_r(z, .8, .0)
        for sx in (1, -1):
            limb(P, Vector((sx * .01 * s, cy - ry - .003 * s, z * s)), Vector((sx * rx * .66, cy - ry * .76 - .003 * s, (z - .03) * s)), [(0, .009 * s, .006 * s), (1, .006 * s, .004 * s)], skin, None, segs=5)
    _cracks(P, rnd, _surface_pts(self, rnd, 14, (1.0, 1.42), .8), dark, s, n=2, L=.025)
    # 물장수 앞치마 (허리에서 무릎까지 · 해진 밑단 · 젖었다 마른 얼룩)
    rings = [(V(0, cy, z), Vector((0, -1, 0)), Vector((1, 0, 0)), rx * s, .016 * s) for z, rx, cy in ((1.02, .15, -.11), (.84, .17, -.13), (.62, .18, -.12))]
    loft(P, rings, apron, None, segs=8, caps=(True, True))
    for k in range(7):
        x = -.15 + k * .05
        limb(P, V(x, -.125, .62), V(x + rnd.uniform(-.01, .01), -.125, .62 - rnd.uniform(.03, .08)), [(0, .016 * s, .004 * s), (1, .006 * s, .003 * s)], apron, None, segs=4)
    for k in range(4):
        blob(P, V(rnd.uniform(-.12, .12), -.142, rnd.uniform(.66, .95)), (rnd.uniform(.02, .04) * s, .004 * s, rnd.uniform(.015, .03) * s), dark, None, segs=7, rings=3)
    limb(P, V(-.14, -.1, 1.02), V(.14, -.1, 1.02), [(0, .008 * s, .005 * s), (1, .008 * s, .005 * s)], wood, None, segs=4)   # 앞치마 끈
    # 목에 건 물표 꾸러미: 끈 + 구멍 뚫린 나무패 다섯 (한 국자에 한 장)
    for k in range(10):
        a0, a1 = k / 10 * math.tau, (k + 1) / 10 * math.tau
        if math.sin(a0) < -.6 and math.sin(a1) < -.6: continue
        limb(P, V(math.cos(a0) * .05, math.sin(a0) * .048, 1.43), V(math.cos(a1) * .05, math.sin(a1) * .048, 1.43), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], wood, None, segs=3)
    for sx in (1, -1):
        limb(P, V(sx * .03, -.045, 1.43), V(0, -.125, 1.3), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], wood, None, segs=3)
    for k in range(5):
        x = (k - 2) * .022
        blob(P, V(x, -.14 + abs(k - 2) * .004, 1.27 - abs(k - 2) * .01), (.01 * s, .005 * s, .026 * s), wood, None, segs=6, rings=4)
        blob(P, V(x, -.146 + abs(k - 2) * .004, 1.285 - abs(k - 2) * .01), (.003 * s, .003 * s, .003 * s), dark, None, segs=4, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0} if co.z < .98 * s else sw(co), subsurf=0); self.add(g, ob)
    # 머리: 꺼진 볼 · 눈구멍 속 빛 · 턱이 빠질 듯 벌어진 입 · 갈라 터진 입술 · 늘어진 마른 혀 · 성긴 머리칼
    P = Part(g + '.neck')
    limb(P, V(0, .005, 1.39), V(0, -.01, 1.55), [(0, .042 * s, .04 * s), (1, .036 * s, .036 * s)], skin, None)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1.0}, subsurf=0); self.add(g, ob)
    hc = V(0, -.02, 1.63)
    P = Part(g + '.head')
    blob(P, hc, (.082 * s, .096 * s, .11 * s), skin, None, segs=14, rings=10)
    blob(P, hc + Vector((0, -.045 * s, -.105 * s)), (.055 * s, .045 * s, .035 * s), skin, None, segs=10, rings=7)   # 아래로 처진 턱
    blob(P, hc + Vector((0, -.088 * s, -.07 * s)), (.04 * s, .016 * s, .05 * s), mouth, None, segs=10, rings=6)   # 벌어진 입 안
    for dz, w in ((-.02, .044), (-.122, .036)):
        for k in range(5):
            x = (k - 2) * w * .45
            blob(P, hc + Vector((x * s, -.094 * s, (dz + (.004 if k % 2 else -.004)) * s)), (.012 * s, .008 * s, .008 * s), lip, None, segs=6, rings=3)   # 갈라 터진 입술
    limb(P, hc + Vector((0, -.09 * s, -.1 * s)), hc + Vector((.01 * s, -.11 * s, -.17 * s)), [(0, .016 * s, .006 * s), (1, .012 * s, .005 * s)], tongue, None, segs=5)   # 늘어진 마른 혀
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .032 * s, -.08 * s, .018 * s)), (.022 * s, .012 * s, .02 * s), dark, None, segs=8, rings=5)
        blob(P, hc + Vector((sx * .032 * s, -.088 * s, .018 * s)), (.006 * s, .004 * s, .006 * s), glow, None, segs=6, rings=4)
        blob(P, hc + Vector((sx * .056 * s, -.066 * s, -.04 * s)), (.016 * s, .012 * s, .024 * s), dark, None, segs=6, rings=4)
    for k in range(10):
        a = rnd.uniform(-2.2, 2.2)
        root = hc + Vector((math.sin(a) * .07 * s, math.cos(a) * .05 * s + .02 * s, .085 * s))
        limb(P, root, root + Vector((math.sin(a) * .04 * s, .05 * s, -rnd.uniform(.07, .17) * s)), [(0, .006 * s, .004 * s), (1, .002 * s, .002 * s)], hm, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


# ───────── 갈라귀: 갈라진 흙 판갑을 두른 긴 몸 · 사람 머리뼈 (생전: 둑을 허물어 이웃 논을 말려 사들인 지주) ─────────
def cracklurk(self, g):
    """키 크고 팔이 긴 몸이 앞으로 굽었다. 몸 전체를 거북등처럼 갈라진 마른 흙 판이 덮고, 판 사이 틈으로 열기가 희미하게 비친다.
    머리는 흙 판에 반쯤 묻힌 사람 머리뼈(눈구멍 속 빛) · 손끝은 흙을 파는 길쭉한 뼈 발톱.
    허리에 해진 비단 띠와 땅문서 도장 주머니(사람이었던 흔적). 맨손 몸.
    구역: 흙 판 1 · 판 틈 15 · 띠 3 · 아래 4 · 발 5 · 머리뼈·발톱 10 · 빛 12 · 도장 14 · 끈 13"""
    s, V = self.s, self.V
    mud = rmat('skin', .95, .03); cloth = rmat('top', .7, .2); pants = rmat('bottom', .95, .04); foot = rmat('shoe', .9, .05)
    bone = rmat('bandage', .7, .15); glow = rmat('crest', .3, .8); brass = rmat('metal', .35, .6, .8); cord = rmat('wood', .8, .1); dark = rmat('dark', .95, .02)
    rnd = random.Random(2072)
    def lean(rings):
        return [(c + Vector((0, -.02 * s if c.z / s > 1.25 else 0, 0)), u, v, rs * .92 + .01, rf * .9 + .012) for c, u, v, rs, rf in rings]
    gap = rmat('dark', .95, .02)
    self.torso(g, gap, pants, hem=.94, extra=lean)   # 판 사이 틈으로 보이는 어두운 속
    self.arms(g, None, wide=1.0); self.legs(g, mud, foot, foot=1.1)
    sw = _spine_w(s)
    # 흙 판갑: 몸통 겉면에 크기 · 기울기가 제각각인 모난 흙 판 (판 사이로 어두운 속과 희미한 열기가 비친다)
    P = Part(g + '.plates')
    upv = Vector((0, 0, 1))
    for p, nrm in _surface_pts(self, rnd, 130, (.95, 1.47), .92):
        t = Vector((-nrm.y, nrm.x, 0)); r = rnd.uniform(-1.1, 1.1)
        tt = (t * math.cos(r) + upv * math.sin(r)).normalized()
        w = rnd.uniform(.03, .05) * s; c = p + nrm * .012 * s
        limb(P, c - tt * w, c + tt * w, [(0, .034 * s, .011 * s), (.5, .042 * s, .013 * s), (1, .03 * s, .011 * s)], mud, None, segs=5)
    for p, nrm in _surface_pts(self, rnd, 12, (1.0, 1.42), .92):
        blob(P, p + nrm * .004 * s, (.007 * s, .007 * s, .005 * s), glow, None, segs=4, rings=3)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 팔 · 다리 판 (팔뚝 · 정강이에 둘러 붙은 흙 조각)
    for k, sx in (('L', 1), ('R', -1)):
        sh, el = self.bones[f'upper_arm.{k}'][0], self.bones[f'upper_arm.{k}'][1]
        wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
        P = Part(f'{g}.armplate.{k}')
        for (a0, a1, n, r0) in ((sh, el, 3, .06), (el, wr, 4, .05)):
            for q in range(n):
                c = a0 + (a1 - a0) * ((q + .5) / n)
                ang = rnd.uniform(0, math.tau)
                o = Vector((math.cos(ang) * r0 * .4, math.sin(ang) * r0 * .4, 0)) * s
                blob(P, c + o, (r0 * .85 * s, r0 * .85 * s, r0 * .7 * s), mud, None, segs=6, rings=4)
        blob(P, sh + Vector((sx * .02 * s, 0, .03 * s)), (.08 * s, .075 * s, .05 * s), mud, None, segs=7, rings=5)   # 어깨 판
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['spine', f'upper_arm.{k}', f'forearm.{k}'], power=5), subsurf=0); self.add(g, ob)
        # 뼈 발톱 손: 길쭉한 손가락뼈 넷 (흙을 파느라 끝이 닳았다)
        P = Part(f'{g}.claw.{k}')
        c = (wr + hd) / 2
        blob(P, c, (.03 * s, .036 * s, .04 * s), mud, None, segs=8, rings=6)
        for f in range(4):
            dx = (f - 1.5) * .016
            b0 = c + Vector((dx * s, -.02 * s, -.03 * s))
            b1 = b0 + Vector((dx * .6 * s, -.04 * s, -.08 * s)); b2 = b1 + Vector((dx * .2 * s, -.035 * s, -.05 * s))
            limb(P, b0, b1, [(0, .009 * s, .009 * s), (1, .007 * s, .007 * s)], bone, None, segs=5)
            limb(P, b1, b2, [(0, .007 * s, .007 * s), (1, .002 * s, .002 * s)], bone, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}'), subsurf=0); self.add(g, ob)
    for k in 'LR':   # 허벅지 · 정강이의 흙 판 (판 사이 금)
        hp_, kn, an = self.bones[f'thigh.{k}'][0], self.bones[f'thigh.{k}'][1], self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.legplate.{k}')
        for a0, a1, n, r0 in ((hp_, kn, 6, .07), (kn, an, 6, .055)):
            for q in range(n):
                c = a0 + (a1 - a0) * rnd.uniform(.08, .92)
                ang = rnd.uniform(0, math.tau)
                o = Vector((math.cos(ang), math.sin(ang), 0))
                blob(P, c + o * r0 * .55 * s, (r0 * .7 * s, r0 * .7 * s, r0 * .55 * s), mud, None, segs=5, rings=3)
                limb(P, c + o * r0 * .95 * s + Vector((0, 0, .02 * s)), c + o * r0 * .95 * s - Vector((0, 0, .02 * s)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['hips', f'thigh.{k}', f'shin.{k}'], power=6), subsurf=0); self.add(g, ob)
    # 허리의 해진 비단 띠 + 땅문서 도장 주머니 (사람이었던 흔적)
    P = Part(g + '.sash')
    rings = [(V(0, .0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), .19 * s, .15 * s) for z in (.97, 1.03)]
    loft(P, rings, cloth, None, segs=14, caps=(False, False))
    limb(P, V(.12, -.12, .99), V(.15, -.14, .8), [(0, .03 * s, .006 * s), (1, .02 * s, .005 * s)], cloth, None, segs=4)   # 늘어진 띠 끝
    limb(P, V(-.1, -.14, .99), V(-.11, -.15, .92), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], cord, None, segs=3)
    blob(P, V(-.11, -.155, .89), (.028 * s, .016 * s, .03 * s), cloth, None, segs=8, rings=5)   # 도장 주머니
    limb(P, V(-.11, -.155, .855), V(-.11, -.155, .83), [(0, .012 * s, .012 * s), (1, .012 * s, .012 * s)], brass, None, segs=6)   # 삐져나온 놋쇠 도장 손잡이
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 목 · 머리: 흙 판에 반쯤 묻힌 사람 머리뼈
    P = Part(g + '.neck')
    limb(P, V(0, -.01, 1.4), V(0, -.05, 1.55), [(0, .05 * s, .048 * s), (1, .044 * s, .044 * s)], mud, None)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1.0}, subsurf=0); self.add(g, ob)
    hc = V(0, -.07, 1.62)
    P = Part(g + '.skull')
    blob(P, hc, (.078 * s, .092 * s, .092 * s), bone, None, segs=14, rings=10)
    blob(P, hc + Vector((0, -.045 * s, -.075 * s)), (.05 * s, .045 * s, .03 * s), bone, None, segs=10, rings=6)   # 윗턱
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .03 * s, -.078 * s, .0)), (.024 * s, .012 * s, .022 * s), dark, None, segs=8, rings=5)   # 눈구멍
        blob(P, hc + Vector((sx * .03 * s, -.086 * s, .0)), (.006 * s, .004 * s, .006 * s), glow, None, segs=5, rings=3)
    blob(P, hc + Vector((0, -.088 * s, -.035 * s)), (.01 * s, .006 * s, .014 * s), dark, None, segs=6, rings=4)   # 콧구멍
    for k in range(7):   # 윗니
        x = (k - 3) * .011
        limb(P, hc + Vector((x * s, -.088 * s, -.07 * s)), hc + Vector((x * s, -.09 * s, -.088 * s)), [(0, .0045 * s, .004 * s), (1, .0035 * s, .003 * s)], bone, None, segs=4)
    for k in range(9):   # 머리뼈를 반쯤 덮은 흙 판 (정수리 · 뒤통수)
        a = rnd.uniform(-.4, math.pi + .4); el = rnd.uniform(.2, 1.1)
        c = hc + Vector((math.cos(a) * math.cos(el) * .085 * s, math.sin(a) * math.cos(el) * .09 * s + .02 * s, math.sin(el) * .085 * s))
        blob(P, c, (.035 * s, .035 * s, .016 * s), mud, None, segs=6, rings=4)
    _cracks(P, rnd, [(hc + Vector((x * s, -.08 * s, z * s)), Vector((0, -1, 0))) for x, z in ((.05, .05), (-.04, .06))], dark, s, n=2, L=.018)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


# ───────── 물세 징수꾼: 물값 장부를 끼고 다니는 몸 (생전: 가뭄 든 해에 우물세를 세 배로 올린 고을 아전) ─────────
def waterbailiff(self, g):
    """마른 몸에 발목까지 오는 검은 겉옷 · 넓은 허리띠 · 챙 넓은 검은 갓(턱끈 구슬), 창백한 얼굴에 가는 콧수염 · 째진 눈,
    허리에 놋쇠 물되(물을 되는 작은 말) · 물세 딱지 나무패 꾸러미 · 허리에 찬 호패(사람이었던 흔적). 장부는 무기로 따로 굽는다.
    구역: 살 1 · 머리 2 · 겉옷 3 · 바지 4 · 신 5 · 눈 6 · 띠 9 · 딱지 10 · 빛 12 · 나무 13 · 놋쇠 14 · 어둠·갓 15"""
    s, V = self.s, self.V
    coat = rmat('top', .8, .1); pants = rmat('bottom', .9, .05); shoe = rmat('shoe', .6, .3); sash = rmat('gown', .7, .15)
    tag = rmat('bandage', .8, .1); wood = rmat('wood', .8, .1); brass = rmat('metal', .3, .65, .9); dark = rmat('dark', .5, .4); hm = rmat('hair', .5, .4)
    glow = rmat('crest', .3, .8)
    self.legs(g, pants, shoe, foot=.95)
    gw, rad = self.long_body(g, coat, hem=.24, flare=.7, grow=1.04, sleeve_w=1.05)
    self.hands(g); self.head(g)
    sw = _spine_w(s)
    hc0, hs = _head_tools(self)
    # 넓은 허리띠 · 앞섶 여밈선 · 물세 딱지 꾸러미 · 물되 · 호패
    P = Part(g + '.gear')
    rings = [(V(0, .0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), .205 * s * self.bw + .02, .165 * s + .024) for z in (.98, 1.05)]
    loft(P, rings, sash, None, segs=16, caps=(False, False))
    limb(P, V(.02, -.19, 1.44), V(.05, -.2, .3), [(0, .005 * s, .004 * s), (1, .005 * s, .004 * s)], dark, None, segs=4)   # 여밈선
    for k in range(6):   # 오른허리의 딱지 꾸러미 (끈에 꿴 나무패)
        a = V(-.2 + k * .006, -.1 + k * .01, .96 - k * .035)
        limb(P, a, a + Vector((0, 0, -.045 * s)), [(0, .016 * s, .004 * s), (1, .016 * s, .004 * s)], tag, None, segs=4)
    limb(P, V(-.19, -.1, .99), V(-.17, -.06, .76), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], wood, None, segs=3)
    c = V(.19, -.11, .88)   # 왼허리의 놋쇠 물되 (네모난 작은 말 · 손잡이 고리)
    limb(P, c, c + Vector((0, 0, .07 * s)), [(0, .036 * s, .036 * s), (1, .042 * s, .042 * s)], brass, None, segs=4)
    blob(P, c + Vector((0, 0, .069 * s)), (.032 * s, .032 * s, .004 * s), dark, None, segs=4, rings=3)
    limb(P, c + Vector((0, 0, .07 * s)), V(.18, -.1, .99), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], brass, None, segs=3)
    blob(P, V(.06, -.2, .9), (.018 * s, .005 * s, .03 * s), wood, None, segs=6, rings=4)   # 호패
    limb(P, V(.06, -.2, .93), V(.05, -.2, .99), [(0, .002 * s, .002 * s), (1, .002 * s, .002 * s)], glow, None, segs=3)   # 호패 끈 (붉은 실)
    ob = finish(P); bind(ob, self.arm, lambda co: gw(co) if co.z < .95 * s else sw(co), subsurf=0); self.add(g, ob)
    # 얼굴: 째진 눈 · 가는 콧수염 · 짧은 턱수염 / 머리: 상투 위에 챙 넓은 검은 갓 · 턱끈 구슬
    P = Part(g + '.face')
    for sx in (1, -1):
        limb(P, hs(V(sx * .02, -.097, 1.64)), hs(V(sx * .052, -.09, 1.645)), [(0, .005 * s, .003 * s), (1, .004 * s, .002 * s)], dark, None, segs=3)   # 째진 눈
        limb(P, hs(V(sx * .004, -.104, 1.582)), hs(V(sx * .04, -.098, 1.565)), [(0, .004 * s, .003 * s), (1, .002 * s, .002 * s)], hm, None, segs=4)   # 가는 콧수염
    limb(P, hs(V(0, -.09, 1.54)), hs(V(0, -.1, 1.5)), [(0, .01 * s, .006 * s), (1, .003 * s, .003 * s)], hm, None, segs=4)
    blob(P, hs(V(0, .0, 1.68)), (.098 * s, .108 * s, .06 * s), hm, None, segs=12, rings=6)   # 망건 아래 머리
    limb(P, hs(V(0, .0, 1.66)), hs(V(0, .0, 1.68)), [(0, .1 * s, .11 * s), (1, .1 * s, .11 * s)], dark, None, segs=14)   # 망건 띠
    # 갓: 넓은 챙(얇은 원판) + 높은 원통 대우 (조금 비치는 검은 대나무 결)
    hb = hs(V(0, .0, 1.715))
    limb(P, hb, hb + Vector((0, 0, .008 * s)), [(0, .2 * s, .2 * s), (1, .2 * s, .2 * s)], dark, None, segs=20)
    limb(P, hb, hb + Vector((0, 0, .11 * s)), [(0, .064 * s, .064 * s), (1, .058 * s, .058 * s)], dark, None, segs=14)
    blob(P, hb + Vector((0, 0, .11 * s)), (.058 * s, .058 * s, .01 * s), dark, None, segs=12, rings=4)
    for k in range(12):   # 챙의 대나무 결
        a = k / 12 * math.tau
        limb(P, hb + Vector((math.cos(a) * .07 * s, math.sin(a) * .07 * s, .009 * s)), hb + Vector((math.cos(a) * .195 * s, math.sin(a) * .195 * s, .009 * s)), [(0, .0018 * s, .0018 * s), (1, .0018 * s, .0018 * s)], hm, None, segs=3)
    for sx in (1, -1):   # 턱끈 구슬
        for n in range(6):
            t = n / 5
            p = hs(V(sx * (.075 - t * .06), -.03 - t * .05, 1.68 - t * .17))
            blob(P, p, (.007 * s, .007 * s, .007 * s), tag, None, segs=5, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


# ───────── 소금덩이: 마른 우물 바닥의 소금이 엉겨 사람 꼴이 된 것 (생전: 짠물을 단물이라 속여 판 우물 주인) ─────────
def saltgolem(self, g):
    """육중한 몸 전체가 네모난 소금 결정 덩이로 엉겼다 — 어깨 · 등에서 결정 기둥이 솟고, 결정 틈으로 물빛이 비친다.
    가슴께에 반쯤 묻힌 사람 얼굴(눈을 감았다) · 목에 걸린 금 간 나무 팻말(단물 팻말 — 사람이었던 흔적). 갈고리 장대는 무기로 따로 굽는다.
    구역: 소금 3 · 짙은 결정 1 · 아래 4 · 발 5 · 얼굴 9 · 빛 12 · 팻말 13 · 끈 10 · 어둠 15 · 진흙 7"""
    s, V = self.s, self.V
    salt = rmat('top', .55, .3); deep = rmat('skin', .45, .35); pants = rmat('bottom', .8, .1); foot = rmat('shoe', .7, .2)
    face = rmat('gown', .8, .1); glow = rmat('crest', .25, .9); wood = rmat('wood', .85, .05); cord = rmat('bandage', .9, .05)
    dark = rmat('dark', .9, .05); mudm = rmat('apron', .95, .02)
    rnd = random.Random(2074)
    def bulk(rings):
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.36 if z > 1.15 else 1.28
            out.append((c, u, v, rs * k + .02, rf * k + .025))
        return out
    self.torso(g, salt, pants, hem=.95, extra=bulk)
    self.arms(g, None, wide=1.4); self.hands(g, deep); self.legs(g, salt, foot, foot=1.25)
    sw = _spine_w(s)
    def cube(P, c, size, mat, tilt=None):
        tilt = tilt or Vector((rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), 1)).normalized()
        limb(P, c - tilt * size * .5, c + tilt * size * .5, [(0, size * .62, size * .62), (1, size * .62, size * .62)], mat, None, segs=4)
    # 몸통의 결정: 겉면 가득 네모 결정 · 어깨 · 등에서 솟은 결정 기둥 · 틈의 물빛
    P = Part(g + '.crystals')
    for p, nrm in _surface_pts(self, rnd, 46, (.98, 1.48), 1.36):
        cube(P, p + nrm * .012 * s, rnd.uniform(.03, .06) * s, salt if rnd.random() < .7 else deep, (nrm + Vector((0, 0, rnd.uniform(-.3, .6)))).normalized())
    for k in range(7):   # 어깨 · 등 결정 기둥 (위로 비스듬히)
        sx = rnd.choice((1, -1)); base = V(sx * rnd.uniform(.08, .24), rnd.uniform(.02, .16), rnd.uniform(1.36, 1.5))
        ax = Vector((sx * rnd.uniform(.1, .5), rnd.uniform(.1, .5), 1)).normalized()
        L = rnd.uniform(.12, .24) * s
        limb(P, base, base + ax * L, [(0, .03 * s, .03 * s), (.8, .026 * s, .026 * s), (1, .006 * s, .006 * s)], salt if k % 2 else deep, None, segs=4)
    for p, nrm in _surface_pts(self, rnd, 10, (1.0, 1.4), 1.36, front_only=True):
        blob(P, p + nrm * .014 * s, (.012 * s, .012 * s, .01 * s), glow, None, segs=5, rings=3)
    for k in range(6):   # 허리 아래 진흙 얼룩 (우물 바닥에서 올라온 몸)
        a = rnd.uniform(0, math.tau)
        blob(P, V(math.cos(a) * .2, math.sin(a) * .16, rnd.uniform(.94, 1.0)), (.05 * s, .04 * s, .03 * s), mudm, None, segs=7, rings=4)
    # 가슴에 반쯤 묻힌 사람 얼굴 (눈 감음) — 결정 사이로 볼 · 코 · 입만
    fc = V(0, -.27, 1.3)
    blob(P, fc, (.06 * s, .03 * s, .075 * s), face, None, segs=12, rings=8)
    for sx in (1, -1):
        limb(P, fc + Vector((sx * .012 * s, -.028 * s, .02 * s)), fc + Vector((sx * .038 * s, -.024 * s, .018 * s)), [(0, .004 * s, .003 * s), (1, .003 * s, .002 * s)], dark, None, segs=3)   # 감은 눈
    blob(P, fc + Vector((0, -.032 * s, -.005 * s)), (.01 * s, .01 * s, .014 * s), face, None, segs=6, rings=4)   # 코
    limb(P, fc + Vector((-.018 * s, -.03 * s, -.035 * s)), fc + Vector((.018 * s, -.03 * s, -.035 * s)), [(0, .004 * s, .003 * s), (1, .004 * s, .003 * s)], dark, None, segs=3)   # 다문 입
    for k in range(8):   # 얼굴 테두리를 덮은 결정
        a = k / 8 * math.tau
        cube(P, fc + Vector((math.cos(a) * .065 * s, -.01 * s, math.sin(a) * .08 * s)), .032 * s, salt)
    # 목에 건 금 간 나무 팻말 (끈 둘)
    pb = V(0, -.29, 1.12)
    limb(P, pb + Vector((-.06 * s, 0, 0)), pb + Vector((.06 * s, 0, 0)), [(0, .006 * s, .04 * s), (1, .006 * s, .04 * s)], wood, None, segs=4)
    limb(P, pb + Vector((-.01 * s, -.007 * s, .035 * s)), pb + Vector((.012 * s, -.007 * s, -.035 * s)), [(0, .002 * s, .002 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)   # 금
    for sx in (1, -1):
        limb(P, pb + Vector((sx * .05 * s, 0, .035 * s)), V(sx * .08, -.2, 1.45), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 팔 · 다리 결정
    for k, sx in (('L', 1), ('R', -1)):
        sh, el = self.bones[f'upper_arm.{k}'][0], self.bones[f'upper_arm.{k}'][1]
        wr = self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.armc.{k}')
        for a0, a1, n in ((sh, el, 4), (el, wr, 4)):
            for q in range(n):
                c = a0 + (a1 - a0) * rnd.uniform(.1, .9)
                ang = rnd.uniform(0, math.tau); o = Vector((math.cos(ang), math.sin(ang), rnd.uniform(-.3, .3))).normalized()
                cube(P, c + o * .06 * s, rnd.uniform(.035, .055) * s, salt if q % 2 else deep, o)
        cube(P, sh + Vector((sx * .04 * s, 0, .07 * s)), .09 * s, salt)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['spine', f'upper_arm.{k}', f'forearm.{k}'], power=5), subsurf=0); self.add(g, ob)
        kn, an = self.bones[f'thigh.{k}'][1], self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.legc.{k}')
        for q in range(4):
            c = kn + (an - kn) * rnd.uniform(.05, .85)
            ang = rnd.uniform(0, math.tau); o = Vector((math.cos(ang), math.sin(ang), 0))
            cube(P, c + o * .05 * s, rnd.uniform(.03, .05) * s, salt, o)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['hips', f'thigh.{k}', f'shin.{k}'], power=6), subsurf=0); self.add(g, ob)
    # 머리: 결정 덩이 (얼굴 없이 · 갈라진 틈 둘에 빛)
    hc = V(0, -.03, 1.6)
    P = Part(g + '.head')
    blob(P, hc, (.1 * s, .1 * s, .1 * s), deep, None, segs=10, rings=7)
    for k in range(11):
        a = rnd.uniform(0, math.tau); el = rnd.uniform(-.2, 1.3)
        o = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)))
        cube(P, hc + o * .09 * s, rnd.uniform(.05, .08) * s, salt, (o + Vector((0, 0, .5))).normalized())
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .035 * s, -.1 * s, .0)), (.014 * s, .006 * s, .008 * s), glow, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


# ───────── 우물 해골: 바싹 마른 뼈 (생전: 우물 밑바닥에서 마지막 물을 긁다 줄이 끊긴 고참) ─────────
def wellbones(self, g):
    """걷는 해골에 젖었다 마른 두레박줄이 몸통을 세 번 감고 허리 뒤로 끌린다(끊긴 끝) — 줄의 매듭 셋(고참의 표 — 사람이었던 흔적),
    목에 녹슨 두레박 쇠테가 걸렸고, 갈비 · 골반에 마른 이끼, 눈구멍 속 물빛 한 점. 갈고리는 무기로 따로 굽는다.
    구역: 뼈 1 · 어둠 15 · 밧줄 10 · 이끼 7 · 쇠 14 · 빛 12"""
    s, V = self.s, self.V
    self.bones_body(g)
    rope = rmat('bandage', .9, .05); moss = rmat('apron', .95, .03); iron = rmat('metal', .45, .55, .7); glow = rmat('crest', .25, .9); dark = rmat('dark', .9, .05)
    rnd = random.Random(2075)
    sw = _spine_w(s)
    P = Part(g + '.rope')
    # 몸통을 감은 줄 (비스듬히 세 바퀴)
    for n in range(3):
        z0 = 1.3 - n * .1
        pts = []
        for k in range(17):
            a = k / 16 * math.tau
            pts.append(V(math.cos(a) * .13, .02 + math.sin(a) * .1, z0 + math.sin(a) * .03))
        for a, b in zip(pts, pts[1:]):
            limb(P, a, b, [(0, .012 * s, .012 * s), (1, .012 * s, .012 * s)], rope, None, segs=5)
    for k in range(3):   # 매듭 셋
        blob(P, V(-.1 + k * .1, -.09, 1.25 - k * .1), (.02 * s, .016 * s, .02 * s), rope, None, segs=7, rings=5)
    # 허리 뒤로 끌리는 끊긴 줄 끝 (바닥까지 · 끝이 풀렸다)
    pts = [V(.06, .1, 1.08), V(.08, .22, .82), V(.07, .32, .52), V(.04, .42, .24), V(.02, .54, .05), V(-.04, .7, .02)]
    for a, b in zip(pts, pts[1:]):
        limb(P, a, b, [(0, .011 * s, .011 * s), (1, .011 * s, .011 * s)], rope, None, segs=5)
    for k in range(4):
        limb(P, pts[-1], pts[-1] + Vector((rnd.uniform(-.04, .04) * s, rnd.uniform(.02, .06) * s, 0)), [(0, .004 * s, .004 * s), (1, .002 * s, .002 * s)], rope, None, segs=3)
    # 마른 이끼 (갈비 · 골반)
    for k in range(10):
        blob(P, V(rnd.uniform(-.1, .1), rnd.uniform(-.08, .06), rnd.uniform(.92, 1.36)), (rnd.uniform(.015, .03) * s, .012 * s, rnd.uniform(.01, .02) * s), moss, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0} if co.z < 1.06 * s else sw(co), subsurf=0); self.add(g, ob)
    # 목에 걸린 녹슨 두레박 쇠테 · 눈구멍 속 물빛
    P = Part(g + '.hoop')
    for k in range(16):
        a0, a1 = k / 16 * math.tau, (k + 1) / 16 * math.tau
        limb(P, V(math.cos(a0) * .085, .0 + math.sin(a0) * .075, 1.47 - math.sin(a0) * .03), V(math.cos(a1) * .085, .0 + math.sin(a1) * .075, 1.47 - math.sin(a1) * .03), [(0, .008 * s, .012 * s), (1, .008 * s, .012 * s)], iron, None, segs=4)
    for k in range(4):
        blob(P, V(math.cos(k * 1.7) * .085, math.sin(k * 1.7) * .075, 1.47), (.012 * s, .01 * s, .01 * s), dark, None, segs=5, rings=3)   # 녹
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1.0}, subsurf=0); self.add(g, ob)
    hc0, hs = _head_tools(self)
    P = Part(g + '.eyes')
    for sx in (1, -1):
        blob(P, hs(V(sx * .032, -.1, 1.625)), (.007 * s, .004 * s, .007 * s), glow, None, segs=5, rings=3)
    blob(P, hs(V(.02, -.105, 1.56)), (.004 * s, .004 * s, .008 * s), glow, None, segs=4, rings=3)   # 턱에 맺힌 물방울
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


# ───────── 물 찾는 망자: 빈 바가지를 든 몸 (생전: 이웃 우물을 흙으로 메워 제 우물 물값을 올린 사람) ─────────
def dryseeker(self, g):
    """고개를 깊이 숙인 마른 망자 — 얼굴을 가린 엉킨 긴 머리, 해진 두루마기 자락, 맨발,
    왼손에 금 간 빈 바가지(가슴께로 받쳐 든다) · 흙이 새카맣게 낀 손톱 · 등에 끈으로 멘 작은 삽(사람이었던 흔적 — 흙을 메우던 삽).
    구역: 살 1 · 머리 2 · 두루마기 3 · 바지 4 · 발 5 · 바가지 7 · 빛 12 · 삽 자루 13 · 삽날 14 · 끈 10 · 어둠 15"""
    s, V = self.s, self.V
    skin = rmat('skin', .8, .1); robe = rmat('top', .95, .04); pants = rmat('bottom', .95, .04); feet = rmat('shoe', .85, .1)
    gourd = rmat('apron', .6, .3); wood = rmat('wood', .8, .1); iron = rmat('metal', .45, .55, .7); cord = rmat('bandage', .9, .05)
    dark = rmat('dark', .95, .02); hm = rmat('hair', .9, .05); glow = rmat('crest', .3, .8)
    rnd = random.Random(2076)
    self.legs(g, pants, feet, bare_below=skin, foot=.9, sole=False)
    gw, rad = self.long_body(g, robe, hem=.42, flare=.9, grow=.98, sleeve_w=.92)
    self.hands(g)
    sw = _spine_w(s)
    # 해진 자락 끝 (찢긴 띠) · 허리끈
    P = Part(g + '.rags')
    r0, r1 = rad(.42)
    for k in range(14):
        a = k / 14 * math.tau
        c = V(0, .005, .43) + Vector((math.cos(a) * (r0 * s * self.bw + .024), math.sin(a) * (r1 * s + .028), 0))
        limb(P, c, c + Vector((0, 0, -rnd.uniform(.03, .1) * s)), [(0, .02 * s, .006 * s), (1, .008 * s, .004 * s)], robe, None, segs=4)
    ob = finish(P); bind(ob, self.arm, gw, subsurf=0); self.add(g, ob)
    P = Part(g + '.belt')
    rings = [(V(0, .0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), .19 * s * self.bw + .016, .15 * s + .02) for z in (.99, 1.02)]
    loft(P, rings, cord, None, segs=14, caps=(False, False))
    # 등에 멘 작은 삽 (자루는 오른어깨 위로 · 삽날은 왼허리 뒤) + 멜끈
    a, b = V(-.12, .2, 1.62), V(.12, .19, .92)
    limb(P, a, b, [(0, .011 * s, .011 * s), (1, .012 * s, .012 * s)], wood, None, segs=6)
    limb(P, a + Vector((-.03 * s, 0, 0)), a + Vector((.03 * s, 0, 0)), [(0, .009 * s, .009 * s), (1, .009 * s, .009 * s)], wood, None, segs=5)   # T 손잡이
    ax = (b - a).normalized()
    limb(P, b, b + ax * .16 * s, [(0, .05 * s, .006 * s), (.7, .055 * s, .006 * s), (1, .02 * s, .005 * s)], iron, None, segs=5)
    blob(P, b + ax * .08 * s + Vector((0, .006 * s, 0)), (.03 * s, .003 * s, .03 * s), dark, None, segs=6, rings=3)   # 마른 흙
    limb(P, V(-.14, -.1, 1.45), V(.16, -.12, 1.0), [(0, .006 * s, .004 * s), (1, .006 * s, .004 * s)], cord, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: gw(co) if co.z < .96 * s else sw(co), subsurf=0); self.add(g, ob)
    # 흙 낀 손톱 (양손)
    for k in 'LR':
        c = _grip(self, k)
        P = Part(f'{g}.nails.{k}')
        for f in range(4):
            dx = (f - 1.5) * .012
            blob(P, c + Vector((dx * s, -.03 * s, -.05 * s)), (.006 * s, .006 * s, .006 * s), dark, None, segs=4, rings=3)
        ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}'), subsurf=0); self.add(g, ob)
    # 왼손의 금 간 빈 바가지 (손바닥 위 · 안쪽은 바싹 말랐다)
    c = _grip(self, 'L') + Vector((0, -.04 * s, -.02 * s))
    P = Part(g + '.gourd')
    blob(P, c, (.075 * s, .075 * s, .045 * s), gourd, None, segs=12, rings=8, cut=lambda co, c=c: co.z > c.z + .006 * s)
    limb(P, c + Vector((0, 0, .0)), c + Vector((0, 0, .008 * s)), [(0, .076 * s, .076 * s), (1, .076 * s, .076 * s)], gourd, None, segs=12)
    blob(P, c + Vector((0, 0, .004 * s)), (.066 * s, .066 * s, .004 * s), dark, None, segs=10, rings=3)
    limb(P, c + Vector((.02 * s, -.07 * s, .006 * s)), c + Vector((-.01 * s, -.04 * s, -.03 * s)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)   # 금
    ob = finish(P); bind(ob, self.arm, rigid('hand.L'), subsurf=0); self.add(g, ob)
    # 머리: 깊이 숙인 고개 (얼굴은 엉킨 긴 머리에 가려 입만 보인다 · 머리칼 사이로 눈빛 한 점)
    P = Part(g + '.neck')
    limb(P, V(0, .005, 1.39), V(0, -.04, 1.5), [(0, .04 * s, .04 * s), (1, .036 * s, .036 * s)], skin, None)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1.0}, subsurf=0); self.add(g, ob)
    hc = V(0, -.08, 1.55)
    P = Part(g + '.head')
    blob(P, hc, (.08 * s, .094 * s, .1 * s), skin, None, segs=12, rings=9)
    blob(P, hc + Vector((0, -.085 * s, -.06 * s)), (.022 * s, .01 * s, .012 * s), dark, None, segs=6, rings=4)   # 마른 입
    blob(P, hc + Vector((.028 * s, -.096 * s, .0)), (.005 * s, .003 * s, .005 * s), glow, None, segs=4, rings=3)
    blob(P, hc + Vector((0, .01 * s, .03 * s)), (.09 * s, .1 * s, .095 * s), hm, None, segs=12, rings=8, cut=lambda co: co.y < (-.07 - .08) * s and co.z < (1.55 + .0) * s)
    for k in range(22):   # 얼굴 앞으로 늘어진 엉킨 머리칼
        x = rnd.uniform(-.075, .075)
        root = hc + Vector((x * s, -.05 * s, .08 * s))
        tip = root + Vector((x * .4 * s, -.055 * s, -rnd.uniform(.16, .3) * s))
        if abs(x) < .02 and rnd.random() < .5: continue   # 가운데 틈 (입이 보인다)
        limb(P, root, tip, [(0, .01 * s, .006 * s), (1, .003 * s, .002 * s)], hm, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


# ───────── 두레지기 (15층 경비병) ─────────
def wellward(self, g):
    """물 빠진 논바닥처럼 갈라진 가죽 갑옷(가슴 · 어깨 · 허리 비늘 판), 밑 빠진 나무 두레박을 투구처럼 눌러썼고
    구멍 난 바닥으로 마른 눈이 내다본다(투구 앞에 뚫린 눈구멍 · 쇠테 둘), 허리에 빈 물주머니 셋, 무릎까지 오는 가죽 각반.
    긴 창(끝에 쇠갈고리)은 무기로 따로 굽는다. 구역: 가죽 3 · 아래 4 · 신 5 · 눈 6 · 두레박 13 · 쇠테 14 · 물주머니 9 · 끈 10 · 빛 12 · 살 1 · 어둠 15"""
    s, V = self.s, self.V
    leather = rmat('top', .8, .1); pants = rmat('bottom', .9, .05); boot = rmat('shoe', .7, .2); eye = rmat('eye', .3, .6)
    wood = rmat('wood', .8, .1); iron = rmat('metal', .4, .6, .8); skinbag = rmat('gown', .85, .1); cord = rmat('bandage', .9, .05)
    glow = rmat('crest', .3, .8); dark = rmat('dark', .9, .05)
    rnd = random.Random(2077)
    def armored(rings):
        return [(c, u, v, rs * 1.12 + .012, rf * 1.12 + .016) for c, u, v, rs, rf in rings]
    self.legs(g, pants, boot, foot=1.1, boot=True)
    self.torso(g, leather, pants, hem=.92, extra=armored)
    self.arms(g, leather, 1.55, wide=1.12); self.hands(g, rmat('skin', .7, .2))
    sw = _spine_w(s)
    # 갈라진 가죽 판: 가슴 · 배 · 허리 아래 비늘 판 (판마다 금)
    P = Part(g + '.plates')
    for row, z in enumerate((1.4, 1.3, 1.2, 1.1, 1.0, .9, .8)):
        grow = 1.12 if z > .95 else 1.2
        rx, ry, cy = self.torso_r(min(z, 1.0) if z < .95 else z, grow, .02)
        if z < .95: rx, ry = rx * 1.08, ry * 1.1
        n = 8
        for k in range(n):
            a = (k + (.5 if row % 2 else 0)) / n * math.tau
            c = Vector((math.cos(a) * rx * 1.02, cy + math.sin(a) * ry * 1.02, z * s))
            t = Vector((-math.sin(a), math.cos(a), 0)); w = (rx + ry) * math.pi / n * .44
            limb(P, c - t * w, c + t * w, [(0, .045 * s, .008 * s), (.5, .05 * s, .01 * s), (1, .045 * s, .008 * s)], leather, None, segs=4)
            nrm = Vector((math.cos(a), math.sin(a), 0))
            if rnd.random() < .6:
                limb(P, c + nrm * .012 * s + t * rnd.uniform(-.02, .02) * s + Vector((0, 0, .03 * s)), c + nrm * .012 * s + t * rnd.uniform(-.02, .02) * s - Vector((0, 0, .03 * s)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)
    # 허리에 빈 물주머니 셋 (쭈그러진 가죽 자루 · 마개)
    for k, (x, y) in enumerate(((-.2, -.06), (.0, .2), (.2, -.06))):
        c = V(x, y, .86)
        blob(P, c, (.045 * s, .03 * s, .06 * s), skinbag, None, segs=8, rings=6)
        blob(P, c + Vector((.012 * s, -.02 * s, .0)), (.025 * s, .01 * s, .03 * s), dark, None, segs=6, rings=4)   # 쭈그러진 주름
        limb(P, c + Vector((0, 0, .055 * s)), c + Vector((0, 0, .08 * s)), [(0, .01 * s, .01 * s), (1, .008 * s, .008 * s)], wood, None, segs=5)
        limb(P, c + Vector((0, 0, .075 * s)), V(x * .9, y * .9, .97), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], cord, None, segs=3)
    rings = [(V(0, .0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), .22 * s, .18 * s) for z in (.96, 1.0)]
    loft(P, rings, cord, None, segs=14, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0} if co.z < .97 * s else sw(co), subsurf=0); self.add(g, ob)
    # 어깨 판 (각 두 겹)
    for k, sx in (('L', 1), ('R', -1)):
        sh = self.bones[f'upper_arm.{k}'][0]
        P = Part(f'{g}.pauldron.{k}')
        for n in range(2):
            blob(P, sh + Vector((sx * (.02 + n * .015) * s, 0, (.04 - n * .045) * s)), ((.085 - n * .01) * s, .08 * s, .03 * s), leather, None, segs=10, rings=5)
        limb(P, sh + Vector((sx * .03 * s, -.06 * s, .03 * s)), sh + Vector((sx * .07 * s, -.03 * s, -.02 * s)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['spine', f'upper_arm.{k}'], power=5), subsurf=0); self.add(g, ob)
    # 머리: 밑 빠진 두레박 투구 (통널 · 쇠테 둘 · 앞에 뚫린 눈구멍 · 정수리의 뚫린 바닥 테두리) — 그 안의 마른 눈 둘
    self.head(g, face=False)
    hc0, hs = _head_tools(self)
    P = Part(g + '.helm')
    hb = hs(V(0, -.005, 1.52))
    limb(P, hb, hb + Vector((0, 0, .24 * s)), [(0, .13 * s, .13 * s), (.5, .124 * s, .124 * s), (1, .112 * s, .112 * s)], wood, None, segs=14)
    for t, r in ((.05, .133), (.19, .116)):
        limb(P, hb + Vector((0, 0, (t - .012) * s)), hb + Vector((0, 0, (t + .012) * s)), [(0, r * s, r * s), (1, r * s, r * s)], iron, None, segs=14)
    for k in range(12):   # 통널 사이 금
        a = k / 12 * math.tau
        limb(P, hb + Vector((math.cos(a) * .131 * s, math.sin(a) * .131 * s, .0)), hb + Vector((math.cos(a) * .114 * s, math.sin(a) * .114 * s, .24 * s)), [(0, .0022 * s, .0022 * s), (1, .0022 * s, .0022 * s)], dark, None, segs=3)
    blob(P, hb + Vector((0, 0, .24 * s)), (.1 * s, .1 * s, .006 * s), dark, None, segs=12, rings=3)   # 뚫린 바닥 (정수리)
    for sx in (1, -1):   # 앞에 뚫린 눈구멍 + 그 안의 마른 눈
        e = hb + Vector((sx * .04 * s, -.122 * s, .11 * s))
        blob(P, e, (.024 * s, .012 * s, .016 * s), dark, None, segs=8, rings=5)
        blob(P, e + Vector((0, -.004 * s, 0)), (.008 * s, .004 * s, .007 * s), glow, None, segs=5, rings=3)
    limb(P, hb + Vector((-.1 * s, -.07 * s, .0)), hb + Vector((-.09 * s, -.09 * s, -.1 * s)), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)   # 턱끈
    limb(P, hb + Vector((.1 * s, -.07 * s, .0)), hb + Vector((.09 * s, -.09 * s, -.1 * s)), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


NEW207 = {'parchmouth': parchmouth, 'cracklurk': cracklurk, 'waterbailiff': waterbailiff, 'saltgolem': saltgolem, 'wellbones': wellbones, 'dryseeker': dryseeker, 'wellward': wellward}
