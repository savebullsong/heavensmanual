"""95차: 10층 필드 보스 몰덴, 금빛 부식수 — 전용 몸 (예전엔 2층 층주 구르마의 몸을 빌려 색만 바꿔 썼다)
설정집: 검은 뿌리 덮인 연회장의 금빛 식기 엉긴 부패 식물. 걸어 다니는 썩은 고목 덩이 — 뿌리 다발 다리 · 금 간 줄기 몸통 ·
늘어진 덩굴 팔과 뿌리 손톱 · 머리 대신 고개 숙인 썩은 꽃봉오리(늘어진 꽃잎 사이로 금빛 포자) · 몸 곳곳에 박힌 금 접시 · 술잔 · 포크 · 숟가락 · 촛대 ·
선반 버섯과 이끼. 구역: 썩은 나무 13 · 짙은 껍질 15 · 이끼 · 버섯 7 · 금 식기 14 · 금빛 포자 12 · 꽃잎 9 · 꽃 속 4 · 살(속살) 1"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, finish, bind, rigid
from dreambodies import rmat, _spine_w


def molden(self, g):
    s, V = self.s, self.V
    wood = rmat('wood', .9, .05); bark = rmat('dark', .85, .08); moss = rmat('apron', .95, .02)
    gold = rmat('metal', .3, .75, .9); spore = rmat('crest', .2, .9); petal = rmat('gown', .75, .15); core = rmat('bottom', .6, .2)
    rnd = random.Random(95)

    def trunk(rings):   # 몸통을 줄기처럼 굵고 울퉁불퉁하게 (허리가 굵고 어깨는 처졌다)
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.62 if z < 1.2 else 1.45 if z < 1.42 else 1.2
            out.append((c, u, v, rs * k + .02, rf * k + .03))
        return out
    self.torso(g, wood, bark, hem=.9, extra=trunk)
    self.arms(g, None, wide=1.5)
    self.legs(g, wood, bark, foot=1.5, sole=False)

    # ── 뿌리 다리: 다리를 감고 내려가 땅에 퍼지는 뿌리 가닥 ──
    for k in 'LR':
        b = self.bones
        hp, kn, an = b[f'thigh.{k}'][0], b[f'thigh.{k}'][1], b[f'shin.{k}'][1]
        P = Part(f'{g}.roots.{k}')
        for q in range(5):
            a = q / 5 * math.tau + (0.3 if k == 'L' else 1.1)
            o = Vector((math.cos(a) * .06 * s, math.sin(a) * .06 * s, 0))
            limb(P, kn + o * 1.1 + Vector((0, 0, .05 * s)), an + o * 1.3, [(0, .018 * s, .018 * s), (1, .014 * s, .014 * s)], bark, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(f'shin.{k}')); self.add(g, ob)
        P = Part(f'{g}.rootfoot.{k}')
        c = Vector((an.x, -.03 * s, .03 * s))
        for q in range(6):
            a = -math.pi / 2 + (q - 2.5) * .5 + (0.0 if k == 'L' else .15)
            e = c + Vector((math.cos(a) * .2 * s, math.sin(a) * .2 * s, -.02 * s))
            m = c + Vector((math.cos(a) * .1 * s, math.sin(a) * .1 * s, .03 * s))
            limb(P, c, m, [(0, .03 * s, .026 * s), (1, .02 * s, .018 * s)], wood, None, segs=5)
            limb(P, m, e, [(0, .02 * s, .018 * s), (1, .006 * s, .006 * s)], bark, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(f'foot.{k}')); self.add(g, ob)

    # ── 몸통: 금 간 껍질 · 이끼 · 선반 버섯 · 박힌 금 식기 ──
    P = Part(g + '.body')
    for q in range(22):   # 세로로 갈라진 껍질 골 (도드라진 껍질 등성이 + 짙은 골)
        a = -math.pi / 2 + (q - 7.5) * .21
        z0, z1 = rnd.uniform(.75, .95), rnd.uniform(1.25, 1.42)
        rx, ry, cy = self.torso_r(z0, 1.62, .02); rx2, ry2, cy2 = self.torso_r(z1, 1.45, .02)
        limb(P, Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z0 * s)), Vector((math.cos(a) * rx2, cy2 + math.sin(a) * ry2, z1 * s)), [(0, .016 * s, .016 * s), (1, .01 * s, .01 * s)], bark if q % 2 else wood, None, segs=5)
    for q in range(26):   # 이끼 덩이
        a = rnd.uniform(-math.pi, math.pi * .1)
        z = rnd.uniform(.8, 1.45)
        rx, ry, cy = self.torso_r(z, 1.58, .03)
        blob(P, Vector((math.cos(a) * rx, cy + math.sin(a) * ry, z * s)), (rnd.uniform(.02, .04) * s,) * 3, moss, None, segs=6, rings=4)
    for q in range(5):    # 선반 버섯 (옆구리 · 등)
        a = [-.1, math.pi + .2, -math.pi * .55 + .9, .5, math.pi * .8][q]
        z = [1.0, 1.15, .9, 1.3, .95][q]
        rx, ry, cy = self.torso_r(z, 1.62, .03)
        c = Vector((math.cos(a) * rx * 1.02, cy + math.sin(a) * ry * 1.02, z * s))
        blob(P, c, (.07 * s, .07 * s, .018 * s), moss, None, segs=10, rings=5)
        blob(P, c + Vector((0, 0, -.012 * s)), (.06 * s, .06 * s, .01 * s), core, None, segs=10, rings=4)
    # 박힌 금 식기: 앞가슴의 큰 접시 셋(비스듬히) · 술잔 둘 · 포크 · 숟가락 · 칼 · 어깨에 꽂힌 촛대
    for (x, z, rr, tilt) in [(-.13, 1.2, .1, .3), (.14, 1.04, .09, -.25), (.0, .9, .08, .1)]:
        rx, ry, cy = self.torso_r(z, 1.62, .02)
        c = Vector((x * s, cy - ry * math.sqrt(max(0, 1 - (x * s / rx) ** 2)) - .004 * s, z * s))
        n = Vector((math.sin(tilt) * .4, -1, .25)).normalized()
        limb(P, c - n * .006 * s, c + n * .008 * s, [(0, rr * s, rr * s), (1, rr * s * .92, rr * s * .92)], gold, None, segs=16)
        limb(P, c + n * .008 * s, c + n * .011 * s, [(0, rr * s * .55, rr * s * .55), (1, rr * s * .5, rr * s * .5)], core, None, segs=14)
    for (x, z, a) in [(.2, 1.3, -.5), (-.2, 1.0, .6)]:   # 술잔: 줄기 · 잔
        rx, ry, cy = self.torso_r(z, 1.62, .02); c = Vector((x * s, cy - ry * math.sqrt(max(0, 1 - (x * s / rx) ** 2)) * .96, z * s))
        d = Vector((math.sin(a) * .5, -.6, .7)).normalized()
        limb(P, c, c + d * .06 * s, [(0, .012 * s, .012 * s), (1, .008 * s, .008 * s)], gold, None, segs=6)
        limb(P, c + d * .06 * s, c + d * .11 * s, [(0, .014 * s, .014 * s), (1, .035 * s, .035 * s)], gold, None, segs=10)
    for (x, z, ang, ln, kind) in [(.06, 1.32, .5, .16, 'fork'), (-.05, 1.1, -.7, .14, 'spoon'), (.16, .9, .2, .15, 'knife')]:
        rx, ry, cy = self.torso_r(z, 1.62, .02); c = Vector((x * s, cy - ry * math.sqrt(max(0, 1 - (x * s / rx) ** 2)) * .96, z * s))
        d = Vector((math.sin(ang) * .7, -.5, math.cos(ang) * .5)).normalized()
        tip = c + d * ln * s
        limb(P, c - d * .02 * s, tip, [(0, .008 * s, .005 * s), (1, .01 * s, .004 * s)], gold, None, segs=5)
        if kind == 'fork':
            for t in (-1, 0, 1):
                limb(P, tip, tip + d * .04 * s + Vector((t * .008 * s, 0, 0)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], gold, None, segs=3)
        elif kind == 'spoon':
            blob(P, tip + d * .02 * s, (.02 * s, .012 * s, .03 * s), gold, None, segs=8, rings=5)
        else:
            limb(P, tip, tip + d * .05 * s, [(0, .012 * s, .003 * s), (1, .004 * s, .002 * s)], gold, None, segs=4)
    c = Vector((-.2 * s, .02 * s, 1.42 * s))   # 왼어깨에 꽂힌 금 촛대 (촛불 대신 금빛 포자)
    limb(P, c, c + Vector((-.04 * s, -.02 * s, .2 * s)), [(0, .012 * s, .012 * s), (1, .01 * s, .01 * s)], gold, None, segs=6)
    for t in (-1, 1):
        e = c + Vector((-.04 * s + t * .07 * s, -.02 * s, .22 * s))
        limb(P, c + Vector((-.04 * s, -.02 * s, .15 * s)), e, [(0, .007 * s, .007 * s), (1, .007 * s, .007 * s)], gold, None, segs=4)
        blob(P, e + Vector((0, 0, .025 * s)), (.016 * s, .016 * s, .022 * s), spore, None, segs=6, rings=4)
    blob(P, c + Vector((-.04 * s, -.02 * s, .24 * s)), (.016 * s, .016 * s, .022 * s), spore, None, segs=6, rings=4)
    for q in range(10):   # 몸에서 피어오르는 금빛 포자 알갱이
        a = rnd.uniform(-math.pi, .2)
        z = rnd.uniform(.95, 1.5)
        rx, ry, cy = self.torso_r(z, 1.62, .03)
        blob(P, Vector((math.cos(a) * rx * 1.05, cy + math.sin(a) * ry * 1.05, z * s)), (.012 * s,) * 3, spore, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)

    # ── 팔: 늘어진 덩굴 팔(어깨부터 손목까지 감긴 줄기) + 뿌리 손톱 ──
    for k in 'LR':
        b = self.bones
        sh, el, wr = b[f'upper_arm.{k}'][0], b[f'upper_arm.{k}'][1], b[f'forearm.{k}'][1]
        P = Part(f'{g}.vinearm.{k}')
        limb(P, sh, el, [(0, .075 * s, .075 * s), (1, .06 * s, .06 * s)], wood, None, segs=10)
        blob(P, el, (.062 * s, .062 * s, .062 * s), bark, None, segs=10, rings=6)
        for q in range(4):
            a = q / 4 * math.tau
            o = Vector((math.cos(a) * .05 * s, math.sin(a) * .05 * s, 0))
            limb(P, sh + o, el + o * .9, [(0, .016 * s, .016 * s), (1, .013 * s, .013 * s)], bark, None, segs=5)
        blob(P, sh + Vector((0, 0, .03 * s)), (.09 * s, .085 * s, .075 * s), wood, None, segs=10, rings=7)
        for q in range(3):
            blob(P, sh + Vector((rnd.uniform(-.05, .05) * s, rnd.uniform(-.06, .02) * s, .08 * s)), (.03 * s,) * 3, moss, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, rigid(f'upper_arm.{k}')); self.add(g, ob)
        P = Part(f'{g}.vinefore.{k}')
        limb(P, el, wr, [(0, .06 * s, .06 * s), (1, .05 * s, .05 * s)], wood, None, segs=10)
        for q in range(3):
            a = q / 3 * math.tau + .4
            o = Vector((math.cos(a) * .045 * s, math.sin(a) * .045 * s, 0))
            limb(P, el + o, wr + o * .8, [(0, .012 * s, .012 * s), (1, .01 * s, .01 * s)], bark, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}')); self.add(g, ob)
        hd = b[f'hand.{k}'][1]
        P = Part(f'{g}.claw.{k}')
        blob(P, wr, (.06 * s, .06 * s, .055 * s), bark, None, segs=10, rings=6)
        dv = (hd - wr).normalized()
        for q in range(5):
            a = (q - 2) * .45
            side = Vector((dv.y, -dv.x, 0)).normalized() if abs(dv.z) < .95 else Vector((1, 0, 0))
            d2 = (dv * math.cos(a) + side * math.sin(a)).normalized()
            m = wr + d2 * .09 * s
            e = m + (d2 + Vector((0, 0, -.6))).normalized() * .09 * s
            limb(P, wr, m, [(0, .02 * s, .02 * s), (1, .014 * s, .014 * s)], wood, None, segs=5)
            limb(P, m, e, [(0, .014 * s, .014 * s), (1, .003 * s, .003 * s)], bark, None, segs=5)
        ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}')); self.add(g, ob)

    # ── 머리: 고개 숙인 썩은 꽃봉오리 — 꽃받침 · 늘어진 꽃잎 · 벌어진 틈 속 금빛 포자 덩이 ──
    hc = V(0, -.06, 1.62)
    P = Part(g + '.head')
    limb(P, V(0, .02, 1.42), hc + Vector((0, .02 * s, -.04 * s)), [(0, .07 * s, .07 * s), (1, .06 * s, .06 * s)], wood, None, segs=8)   # 굵은 꽃대
    blob(P, hc, (.12 * s, .11 * s, .12 * s), core, None, segs=14, rings=10)   # 꽃 속
    blob(P, hc + Vector((0, -.04 * s, .0)), (.08 * s, .06 * s, .08 * s), spore, None, segs=10, rings=7)   # 금빛 포자 덩이
    for q in range(7):   # 꽃잎: 위로 감싸다 끝이 아래로 처진다
        a = q / 7 * math.tau + .2
        d = Vector((math.cos(a), math.sin(a) * .9 - .15, 0)).normalized()
        b0 = hc + d * .07 * s + Vector((0, 0, -.06 * s))
        b1 = hc + d * .15 * s + Vector((0, 0, .08 * s))
        b2 = hc + d * .21 * s + Vector((0, 0, .0))
        limb(P, b0, b1, [(0, .05 * s, .012 * s), (1, .07 * s, .01 * s)], petal, None, segs=6)
        limb(P, b1, b2, [(0, .07 * s, .01 * s), (1, .03 * s, .006 * s)], petal, None, segs=6)
    for q in range(5):   # 꽃받침 (짙은 껍질 잎)
        a = q / 5 * math.tau
        d = Vector((math.cos(a), math.sin(a), 0))
        limb(P, hc + Vector((0, 0, -.1 * s)), hc + d * .13 * s + Vector((0, 0, -.12 * s)), [(0, .03 * s, .008 * s), (1, .012 * s, .004 * s)], bark, None, segs=4)
    for q in range(6):   # 꽃잎 끝에서 떨어지는 금빛 포자
        a = rnd.uniform(0, math.tau)
        blob(P, hc + Vector((math.cos(a) * .2 * s, math.sin(a) * .18 * s, rnd.uniform(-.1, .06) * s)), (.013 * s,) * 3, spore, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


NEW95 = {'molden': molden}
