"""206차 지옥 15층 갈라진 우물터 — 전용 몸 셋 (층주 우물주 갈쇠 · 필드 보스 두레박메기 · 물소리꾼 찬샘).
내부 설정: 갈쇠는 11세기 대가뭄 때 사막 대상로 우물 고을의 주인이던 사람 — 우물을 쇠사슬로 묶고 물을 한 바가지씩 팔았다.
죽어서도 마지막 한 바가지를 쥐고 놓지 못해, 그 무쇠 바가지가 사슬째 손에 붙었다. 두레박메기는 말라 버린 우물 바닥에서 몸이 굳은 거대한 메기.
찬샘은 물 찬 우물을 귀로 찾아다니는 노인 (사람 영혼 · 지옥에 일자리를 얻지 않고 떠돈다).
색은 게임이 입힌다 (구역: 살 1 · 머리 2 · 윗옷 3 · 아래 4 · 신 5 · 눈 6 · 소금·박 7 · 두건·배 9 · 밧줄 10 · 입 안 11 · 빛 12 · 나무·가죽 13 · 금속 14 · 어둠 15)."""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools


def _grip(self, k):
    wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
    return (wr + hd) / 2


def _coil(P, c, ax, r, tube, mat, n=14):
    """밧줄 한 바퀴 (축 ax 둘레의 고리) — 짧은 토막을 이어 만든다"""
    ax = ax.normalized()
    u = ax.cross(Vector((0, 0, 1)) if abs(ax.z) < .9 else Vector((1, 0, 0))).normalized(); v = ax.cross(u).normalized()
    pts = [c + (u * math.cos(k / n * math.tau) + v * math.sin(k / n * math.tau)) * r for k in range(n + 1)]
    for a, b in zip(pts, pts[1:]):
        limb(P, a, b, [(0, tube, tube), (1, tube, tube)], mat, None, segs=5)


# ───────── 우물주 갈쇠 (층주) ─────────
def galsoe(self, g):
    """넓은 어깨의 큰 사내 — 발목까지 오는 젖은 겉옷(밑단이 검게 젖어 물이 듣는다), 어깨와 가슴에 하얗게 앉은 소금 딱지,
    왼어깨에서 오른허리로 감아 멘 젖은 두레 밧줄 세 바퀴 + 어깨 위 감긴 타래, 넓은 가죽 띠에 매단 커다란 우물 열쇠 꾸러미(사람이었던 흔적: 우물 문 열쇠),
    흙처럼 금 간 살갗, 젖은 천을 감은 두건(뒤로 늘어진 자락), 물기에 엉겨 처진 긴 수염, 희미하게 빛나는 물빛 눈.
    무기는 따로 굽는다 (chainladle: 사슬 끝의 무쇠 바가지)."""
    s, V = self.s, self.V
    skin = rmat('skin', .85, .1); robe = rmat('top', .9, .08); pants = rmat('bottom', .9, .06); boot = rmat('shoe', .7, .2)
    salt = rmat('apron', .95, .02); wrap = rmat('gown', .85, .1); rope = rmat('bandage', .9, .05); glow = rmat('crest', .25, .9)
    belt = rmat('wood', .7, .2); iron = rmat('metal', .4, .6, .8); dark = rmat('dark', .9, .05); hm = rmat('hair', .7, .3)
    rnd = random.Random(2061)
    self.legs(g, pants, boot, foot=1.2, boot=True)
    gw, rad = self.long_body(g, robe, hem=.2, flare=1.15, grow=1.16, sleeve_w=.86)
    self.hands(g, skin)
    sw = _spine_w(s)
    # 젖은 밑단: 무릎 아래로 검게 젖어 든 띠 (위 가장자리는 물이 번진 물결) + 듣는 물방울 (빛)
    P = Part(g + '.hem')
    rings = []
    for z in (.21, .27, .33):
        r0, r1 = rad(z)
        rings.append((V(0, .005, z), Vector((0, -1, 0)), Vector((1, 0, 0)), r0 * s * self.bw + .027, r1 * s + .031))
    loft(P, rings, dark, None, segs=18, caps=(False, False))
    r0, r1 = rad(.35)
    for k in range(9):   # 번진 물결 (띠 위로 솟은 얼룩)
        a = k / 9 * math.tau + .3
        c = V(0, .005, .35 + .02 * math.sin(k * 2.1)) + Vector((math.cos(a) * (r0 * s * self.bw + .028), math.sin(a) * (r1 * s + .032), 0))
        blob(P, c, (.045 * s, .02 * s, .028 * s), dark, None, segs=7, rings=4)
    for k in range(6):
        a = k / 6 * math.tau + .5
        r0, r1 = rad(.2)
        c = V(0, .005, .19) + Vector((math.cos(a) * (r0 * s * self.bw + .03), math.sin(a) * (r1 * s + .034), 0))
        limb(P, c, c + Vector((0, 0, -.04 * s)), [(0, .006 * s, .006 * s), (1, .004 * s, .004 * s)], glow, None, segs=4)
    ob = finish(P); bind(ob, self.arm, gw, subsurf=0); self.add(g, ob)
    # 소금 딱지 (어깨 · 가슴 위) + 가슴의 젖은 얼룩
    P = Part(g + '.salt')
    for k in range(26):
        sx = rnd.choice((1, -1)); x = sx * rnd.uniform(.05, .24); z = rnd.uniform(1.3, 1.47)
        y = -.1 + rnd.uniform(-.06, .16)
        blob(P, V(x, y, z), (rnd.uniform(.014, .03) * s, rnd.uniform(.01, .02) * s, rnd.uniform(.008, .016) * s), salt, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 두레 밧줄: 왼어깨 → 오른허리 세 겹 + 왼어깨 위 감긴 타래
    P = Part(g + '.rope')
    for n in range(3):
        a0, a1 = V(.16 - n * .015, -.02, 1.48 - n * .03), V(-.2 + n * .01, -.02, .98 - n * .04)
        pts = []
        for t in [k / 12 for k in range(13)]:
            p = a0 + (a1 - a0) * t
            # 몸통 앞으로 둥글게 (앞은 앞으로 · 뒤는 뒤로 — 몸을 감는 띠)
            pts.append(p + Vector((0, -.17 * s * math.sin(math.pi * t) - .06 * s, 0)))
        for a, b in zip(pts, pts[1:]):
            limb(P, a, b, [(0, .016 * s, .016 * s), (1, .016 * s, .016 * s)], rope, None, segs=5)
        pts = [p + Vector((0, .2 * s * math.sin(math.pi * t) + .07 * s, 0)) for p, t in zip([a0 + (a1 - a0) * (k / 12) for k in range(13)], [k / 12 for k in range(13)])]
        for a, b in zip(pts, pts[1:]):
            limb(P, a, b, [(0, .015 * s, .015 * s), (1, .015 * s, .015 * s)], rope, None, segs=5)
    for n in range(3):
        _coil(P, V(.2, .02, 1.42 - n * .025), Vector((1, .2, .25)), (.085 - n * .008) * s, .014 * s, rope)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 넓은 가죽 띠 + 큰 쇠고리 + 열쇠 꾸러미 (왼허리)
    P = Part(g + '.belt')
    rings = [(V(0, -.0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), .225 * s, .18 * s) for z in (.98, 1.06)]
    loft(P, rings, belt, None, segs=16, caps=(False, False))
    blob(P, V(0, -.19, 1.02), (.04 * s, .012 * s, .035 * s), iron, None, segs=8, rings=5)   # 띠 고리
    kc = V(.2, -.1, .9)
    _coil(P, kc + Vector((0, 0, .04 * s)), Vector((0, 1, .2)), .045 * s, .007 * s, iron, n=10)
    for n, (dx, dz, L) in enumerate(((-.03, -.02, .17), (0, -.03, .21), (.03, -.02, .15), (.045, -.01, .12))):
        a = kc + Vector((dx * s, -.01 * s, dz * s)); b = a + Vector((dx * .3 * s, -.01 * s, -L * s))
        limb(P, a, b, [(0, .008 * s, .006 * s), (1, .008 * s, .006 * s)], iron, None, segs=5)
        blob(P, a, (.02 * s, .006 * s, .02 * s), iron, None, segs=8, rings=5)   # 열쇠 머리 (둥근 고리)
        for t in (.75, .92):
            limb(P, a + (b - a) * t, a + (b - a) * t + Vector((.025 * s, 0, 0)), [(0, .006 * s, .005 * s), (1, .006 * s, .005 * s)], iron, None, segs=4)   # 열쇠 이
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0} if co.z < 1.0 * s else sw(co), subsurf=0); self.add(g, ob)
    # 머리: 금 간 살갗 · 깊은 눈두덩 · 물빛 눈 · 처진 수염 · 젖은 두건
    self.head(g, face=True)
    hc0, hs = _head_tools(self)
    P = Part(g + '.face')
    for sx in (1, -1):
        blob(P, hs(V(sx * .034, -.098, 1.627)), (.012 * s, .006 * s, .008 * s), glow, None, segs=6, rings=4)   # 빛나는 눈
        limb(P, hs(V(sx * .012, -.1, 1.648)), hs(V(sx * .058, -.09, 1.642)), [(0, .01 * s, .008 * s), (1, .008 * s, .006 * s)], skin, None, segs=4)   # 눈두덩
    for k in range(7):   # 뺨 · 이마의 마른 금
        x = rnd.uniform(-.07, .07); z = rnd.uniform(1.58, 1.69)
        a = hs(V(x, -.1 + abs(x) * .3, z)); b = a + Vector((rnd.uniform(-.015, .015) * s, 0, rnd.uniform(-.025, -.01) * s))
        limb(P, a, b, [(0, .0025 * s, .0025 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)
    # 물기에 엉겨 처진 긴 수염: 턱에서 가슴까지 몇 가닥 (끝마다 물방울)
    for n in range(7):
        x = (n - 3) * .018
        a = hs(V(x, -.085, 1.56)); b = a + Vector((x * .4 * s, -.035 * s, -(.17 + (3 - abs(n - 3)) * .025) * s))
        limb(P, a, b, [(0, .02 * s, .016 * s), (.7, .012 * s, .01 * s), (1, .004 * s, .004 * s)], hm, None, segs=6)
        if n % 2 == 0: blob(P, b + Vector((0, 0, -.008 * s)), (.006 * s, .006 * s, .01 * s), glow, None, segs=5, rings=3)
    blob(P, hs(V(0, -.09, 1.585)), (.06 * s, .03 * s, .03 * s), hm, None, segs=10, rings=6)   # 콧수염 · 입가
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.wrap')
    for n in range(4):   # 머리를 감은 젖은 천 (이마 위로 겹쳐 감는다)
        z = 1.66 + n * .022
        c = hs(V(0, .0, z)); rx = (.108 - n * .012) * s * self.hk
        blob(P, c, (rx, rx * 1.1, .03 * s), wrap, None, segs=14, rings=6)
    blob(P, hs(V(0, .01, 1.75)), (.07 * s, .075 * s, .04 * s), wrap, None, segs=12, rings=7)
    limb(P, hs(V(.05, .09, 1.68)), hs(V(.08, .16, 1.42)), [(0, .04 * s, .012 * s), (.6, .036 * s, .01 * s), (1, .02 * s, .008 * s)], wrap, None, segs=6)   # 뒤로 늘어진 자락
    blob(P, hs(V(.08, .16, 1.41)), (.008 * s, .008 * s, .012 * s), glow, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.5 * s, 1.56 * s), 'neck': 1 - smooth(co.z, 1.5 * s, 1.56 * s)}, subsurf=0); self.add(g, ob)


# ───────── 두레박메기 (필드 보스) ─────────
def bucketcat(self, g):
    """말라 버린 우물 바닥에서 굳은 거대한 메기 — 두 발로 서되 등이 굽은 육중한 몸, 미끈한 어두운 가죽에 얼룩, 흰 배,
    납작하고 넓은 머리(앞으로 내민) · 양 입꼬리에서 늘어진 긴 수염 둘 + 턱 아래 짧은 수염 넷 · 작은 눈 · 넓게 째진 입.
    등에 쇠테 두른 커다란 나무 물통을 밧줄로 지고 있다 (뚜껑 틈으로 물빛 · 꼭지). 꼬리는 바닥에 끌린다.
    오른손에 짧은 밧줄로 매단 두레박 — 테두리에 톱니 날이 박혔다. 구역: 가죽 1 · 얼룩 2 · 끈 3 · 굽 5 · 배 9 · 입술 10 · 입 안 11 · 물빛 12 · 나무 13 · 쇠 14 · 어둠 15"""
    s, V = self.s, self.V
    hide = rmat('skin', .25, .55); spot = rmat('hair', .4, .4); strap = rmat('top', .9, .06); foot = rmat('shoe', .6, .3)
    belly = rmat('gown', .5, .3); lip = rmat('bandage', .6, .3); mouth = rmat('parrot', .7, .2); glow = rmat('crest', .25, .9)
    wood = rmat('wood', .8, .1); iron = rmat('metal', .4, .6, .8); dark = rmat('dark', .9, .05)
    rnd = random.Random(2062)
    def hulk(rings):
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.5 if 1.0 < z < 1.42 else 1.36
            out.append((c + Vector((0, .02 * s if z > 1.2 else 0, 0)), u, v, rs * k + .02, rf * k + .03))
        return out
    self.torso(g, hide, hide, hem=.95, extra=hulk)
    self.arms(g, None, wide=1.5); self.legs(g, hide, foot, foot=1.35)
    sw = _spine_w(s)
    # 물갈퀴 손 (뭉툭한 손가락 셋 사이에 막)
    for k in 'LR':
        c = _grip(self, k)
        P = Part(f'{g}.hand.{k}')
        blob(P, c + Vector((0, -.01 * s, -.01 * s)), (.04 * s, .045 * s, .055 * s), hide, None, segs=10, rings=7)
        for n in range(3):
            dx = (n - 1) * .022
            limb(P, c + Vector((dx * s, -.03 * s, -.04 * s)), c + Vector((dx * 1.4 * s, -.05 * s, -.1 * s)), [(0, .013 * s, .011 * s), (1, .008 * s, .007 * s)], hide, None, segs=6)
        limb(P, c + Vector((-.022 * s, -.04 * s, -.06 * s)), c + Vector((.022 * s, -.04 * s, -.06 * s)), [(0, .004 * s, .02 * s), (1, .004 * s, .02 * s)], belly, None, segs=4)
        ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}'), subsurf=0); self.add(g, ob)
    # 흰 배 · 가죽 얼룩 · 등의 작은 지느러미
    P = Part(g + '.belly')
    blob(P, V(0, -.16, 1.1), (.2 * s, .1 * s, .22 * s), belly, None, segs=14, rings=10)
    for k in range(22):
        a = rnd.uniform(-.4, math.pi + .4); z = rnd.uniform(.95, 1.5)
        blob(P, V(math.cos(a) * .3, .05 + math.sin(a) * .2, z), (rnd.uniform(.02, .04) * s, .012 * s, rnd.uniform(.015, .03) * s), spot, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 꼬리: 허리 뒤에서 바닥으로 끌리는 납작한 메기 꼬리 (끝에 둥근 지느러미)
    P = Part(g + '.tail')
    pts = [V(0, .17, .98), V(0, .28, .78), V(0, .36, .56), V(0, .42, .36), V(0, .47, .2)]
    prof = [.17, .155, .13, .1, .07]
    for (a, b), ra, rb in zip(zip(pts, pts[1:]), prof, prof[1:]):
        limb(P, a, b, [(0, ra * s * .6, ra * s), (1, rb * s * .6, rb * s)], hide, None, segs=10)
    blob(P, V(0, .5, .14), (.025 * s, .11 * s, .1 * s), dark, None, segs=10, rings=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 등에 진 물통: 쇠테 셋 · 뚜껑 틈 물빛 · 꼭지 · 가슴에 엇갈린 밧줄
    P = Part(g + '.tank')
    tc = V(0, .34, 1.28)
    limb(P, tc + Vector((0, 0, -.26 * s)), tc + Vector((0, 0, .26 * s)), [(0, .15 * s, .14 * s), (.5, .18 * s, .17 * s), (1, .15 * s, .14 * s)], wood, None, segs=16)
    for k in range(12):   # 통널 사이 금
        a = k / 12 * math.tau
        limb(P, tc + Vector((math.cos(a) * .152 * s, math.sin(a) * .142 * s, -.25 * s)), tc + Vector((math.cos(a) * .182 * s, math.sin(a) * .172 * s, 0)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
        limb(P, tc + Vector((math.cos(a) * .182 * s, math.sin(a) * .172 * s, 0)), tc + Vector((math.cos(a) * .152 * s, math.sin(a) * .142 * s, .25 * s)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
    for z, r in ((-.2, .162), (0, .186), (.2, .162)):
        limb(P, tc + Vector((0, 0, (z - .018) * s)), tc + Vector((0, 0, (z + .018) * s)), [(0, r * s, (r - .01) * s), (1, r * s, (r - .01) * s)], iron, None, segs=16)
    blob(P, tc + Vector((0, 0, .26 * s)), (.135 * s, .125 * s, .02 * s), glow, None, segs=14, rings=5)   # 출렁이는 물
    limb(P, tc + Vector((-.06 * s, 0, .27 * s)), tc + Vector((.11 * s, 0, .3 * s)), [(0, .006 * s, .06 * s), (1, .006 * s, .06 * s)], wood, None, segs=4)   # 비스듬히 얹힌 뚜껑 반쪽
    sp = tc + Vector((.17 * s, .03 * s, -.17 * s))
    limb(P, sp, sp + Vector((.07 * s, 0, -.02 * s)), [(0, .016 * s, .016 * s), (1, .013 * s, .013 * s)], iron, None, segs=6)   # 꼭지
    blob(P, sp + Vector((.075 * s, 0, -.04 * s)), (.008 * s, .008 * s, .013 * s), glow, None, segs=5, rings=3)   # 꼭지에 맺힌 물방울
    for sx in (1, -1):   # 어깨 끈 + 가슴에 엇갈린 밧줄
        limb(P, V(sx * .16, .2, 1.5), V(sx * .17, -.12, 1.47), [(0, .02 * s, .012 * s), (1, .02 * s, .012 * s)], strap, None, segs=5)
        a, b = V(sx * .17, -.18, 1.44), V(-sx * .2, -.2, 1.0)
        for t0, t1 in ((0, .5), (.5, 1)):
            p0 = a + (b - a) * t0 + Vector((0, -.05 * s * math.sin(math.pi * t0), 0)); p1 = a + (b - a) * t1 + Vector((0, -.05 * s * math.sin(math.pi * t1), 0))
            limb(P, p0, p1, [(0, .016 * s, .012 * s), (1, .016 * s, .012 * s)], strap, None, segs=5)
        limb(P, V(sx * .2, -.08, 1.0), V(sx * .16, .22, 1.06), [(0, .016 * s, .012 * s), (1, .016 * s, .012 * s)], strap, None, segs=5)
    blob(P, V(0, -.25, 1.2), (.03 * s, .015 * s, .03 * s), iron, None, segs=8, rings=5)   # 가슴 매듭 고리
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 머리: 넓고 납작한 메기 머리를 앞으로 내밀었다
    hc = V(0, -.24, 1.52)
    P = Part(g + '.head')
    limb(P, hc + Vector((0, .24 * s, -.05 * s)), hc + Vector((0, .02 * s, 0)), [(0, .2 * s, .14 * s), (1, .21 * s, .12 * s)], hide, None, segs=12)   # 굵은 목 (어깨에 묻힌)
    blob(P, hc, (.25 * s, .23 * s, .115 * s), hide, None, segs=16, rings=10)
    blob(P, hc + Vector((0, -.16 * s, -.015 * s)), (.22 * s, .14 * s, .085 * s), hide, None, segs=16, rings=9)   # 넓은 주둥이
    blob(P, hc + Vector((0, -.08 * s, -.06 * s)), (.17 * s, .14 * s, .04 * s), belly, None, segs=14, rings=7)   # 흰 턱 밑
    # 넓게 째진 입 (위아래 입술 · 입 안)
    for k in range(13):
        t = -1 + k / 6
        x = t * .2; y = -.29 + t * t * .12
        c = hc + Vector((x * s, y * s, -.035 * s))
        blob(P, c, (.018 * s, .012 * s, .012 * s), mouth, None, segs=6, rings=4)
        blob(P, c + Vector((0, -.006 * s, .016 * s)), (.016 * s, .01 * s, .008 * s), lip, None, segs=6, rings=4)
        blob(P, c + Vector((0, -.004 * s, -.016 * s)), (.016 * s, .01 * s, .007 * s), lip, None, segs=6, rings=4)
    for k in range(18):   # 머리 얼룩
        blob(P, hc + Vector((rnd.uniform(-.17, .17) * s, rnd.uniform(-.2, .12) * s, .06 * s)), (rnd.uniform(.012, .024) * s, rnd.uniform(.012, .024) * s, .008 * s), spot, None, segs=6, rings=3)
    for sx in (1, -1):
        e = hc + Vector((sx * .18 * s, -.12 * s, .05 * s))
        blob(P, e, (.022 * s, .02 * s, .018 * s), dark, None, segs=8, rings=6)   # 작은 눈 (검은 알)
        blob(P, e + Vector((sx * .006 * s, -.008 * s, .006 * s)), (.007 * s, .006 * s, .006 * s), glow, None, segs=5, rings=3)   # 눈빛
        # 긴 윗수염: 입꼬리에서 옆 · 아래로 휘어 늘어진다 (가슴께까지)
        p = hc + Vector((sx * .2 * s, -.25 * s, -.03 * s)); d = Vector((sx * .55, -.35, -.55))
        for n in range(9):
            d = (d + Vector((sx * -.02, .06, -.3))).normalized()
            q = p + d * .065 * s
            r0 = (.017 - n * .0016) * s
            limb(P, p, q, [(0, r0, r0), (1, max(.003 * s, r0 - .0016 * s), max(.003 * s, r0 - .0016 * s))], dark, None, segs=6)
            p = q
        # 턱 아래 짧은 수염 둘씩
        for m in (0, 1):
            a = hc + Vector((sx * (.05 + m * .06) * s, -.24 * s, -.07 * s))
            limb(P, a, a + Vector((sx * .02 * s, -.02 * s, -.09 * s)), [(0, .008 * s, .008 * s), (1, .003 * s, .003 * s)], dark, None, segs=5)
    for n in range(5):   # 정수리의 작은 등지느러미 (목덜미까지)
        c = hc + Vector((0, (.06 + n * .05) * s, (.09 - n * .005) * s))
        limb(P, c, c + Vector((0, .03 * s, (.07 - n * .008) * s)), [(0, .016 * s, .006 * s), (1, .003 * s, .003 * s)], dark, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.36 * s, 1.44 * s), 'spine': 1 - smooth(co.z, 1.36 * s, 1.44 * s)}); self.add(g, ob)
    # 오른손의 톱니 두레박: 짧은 밧줄 끝에 쇠테 두른 나무 두레박 — 테두리에 톱니 날
    c = _grip(self, 'R')
    P = Part(g + '.pail')
    top = c + Vector((0, -.02 * s, -.06 * s))
    bc = top + Vector((0, -.1 * s, -.3 * s))
    for k in range(5):   # 꼬인 밧줄
        a = top + (bc - top) * (k / 5); b = top + (bc - top) * ((k + 1) / 5)
        limb(P, a, b, [(0, .011 * s, .011 * s), (1, .011 * s, .011 * s)], lip, None, segs=5)
    ax = (bc - top).normalized()
    bb = bc + ax * .03 * s
    limb(P, bb, bb + ax * .2 * s, [(0, .13 * s, .13 * s), (.85, .11 * s, .11 * s), (1, .1 * s, .1 * s)], wood, None, segs=14)
    limb(P, bb - ax * .005 * s, bb + ax * .02 * s, [(0, .136 * s, .136 * s), (1, .136 * s, .136 * s)], iron, None, segs=14)   # 아가리 쇠테
    limb(P, bb + ax * .16 * s, bb + ax * .18 * s, [(0, .112 * s, .112 * s), (1, .112 * s, .112 * s)], iron, None, segs=14)
    u = ax.cross(Vector((1, 0, 0))).normalized(); v = ax.cross(u).normalized()
    for k in range(14):   # 톱니 날 (아가리 둘레로 비스듬히 튀어나온 쇠 이빨)
        a = k / 14 * math.tau
        n = u * math.cos(a) + v * math.sin(a)
        p0 = bb + n * .132 * s
        limb(P, p0, p0 + n * .06 * s - ax * .03 * s + (u * -math.sin(a) + v * math.cos(a)) * .02 * s, [(0, .02 * s, .006 * s), (1, .002 * s, .002 * s)], iron, None, segs=4)
    limb(P, bb - u * .13 * s, bb - ax * .1 * s, [(0, .007 * s, .007 * s), (1, .007 * s, .007 * s)], iron, None, segs=4)   # 손잡이 쇠고리
    limb(P, bb + u * .13 * s, bb - ax * .1 * s, [(0, .007 * s, .007 * s), (1, .007 * s, .007 * s)], iron, None, segs=4)
    blob(P, bb + ax * .02 * s, (.105 * s, .105 * s, .012 * s), dark, None, segs=12, rings=4)   # 속 (어둠)
    ob = finish(P); bind(ob, self.arm, rigid('hand.R'), subsurf=0); self.add(g, ob)


# ───────── 물소리꾼 찬샘 (특별 NPC) ─────────
def chansaem(self, g):
    """물 찬 우물을 귀로 찾아다니는 마른 노인 — 무릎 아래까지 걷어 올린 삼베 바지 · 소매 짧은 흙빛 웃옷 · 짚신,
    흰 상투 · 길게 늘어진 흰 수염, 등에 끈으로 넘겨 멘 넓은 삿갓, 허리에 박 호리병 셋 (하나는 마개에 물빛),
    옆구리에 끈으로 매단 놋쇠 귀나팔(땅에 대고 물소리를 듣는다), 오른손에 끝이 두 갈래로 갈라진 버들 지팡이(작은 방울).
    구역: 살 1 · 머리 2 · 웃옷 3 · 바지 4 · 신 5 · 박 7 · 삿갓 9 · 끈 10 · 물빛 12 · 나무 13 · 놋쇠 14 · 어둠 15"""
    s, V = self.s, self.V
    top = rmat('top', .9, .06); pants = rmat('bottom', .9, .05); sandal = rmat('shoe', .9, .05); hm = rmat('hair', .6, .3)
    gourd = rmat('apron', .5, .35); hat = rmat('gown', .9, .05); cord = rmat('bandage', .9, .05); glow = rmat('crest', .25, .9)
    wood = rmat('wood', .8, .1); brass = rmat('metal', .3, .65, .9); dark = rmat('dark', .9, .05)
    self.legs(g, pants, sandal, foot=.85, bare_below=rmat('skin', .6, .3))
    self.torso(g, top, pants, hem=.92)
    self.arms(g, top, .62, wide=1.15); self.hands(g)
    self.head(g)
    sw = _spine_w(s)
    hc0, hs = _head_tools(self)
    # 짧은 겉옷 자락 (허리 아래 조금) + 허리끈
    P = Part(g + '.coat')
    rings = [(V(0, .0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), rx * s, ry * s) for z, rx, ry in ((1.0, .17, .13), (.9, .19, .145), (.8, .2, .155))]
    loft(P, rings, top, None, segs=14, caps=(False, False))
    rings = [(V(0, .0, z), Vector((0, -1, 0)), Vector((1, 0, 0)), .178 * s, .138 * s) for z in (.955, .99)]
    loft(P, rings, cord, None, segs=14, caps=(False, False))
    limb(P, V(-.06, -.14, .97), V(-.08, -.16, .84), [(0, .01 * s, .006 * s), (1, .008 * s, .005 * s)], cord, None, segs=4)   # 늘어진 끈 끝
    # 허리의 박 호리병 셋 (오른 · 뒤 · 왼) — 왼쪽 것 마개에 물빛
    for n, (x, y, z, k) in enumerate(((-.19, -.03, .86, 1.0), (-.12, .15, .84, .85), (.19, .02, .85, .9))):
        c = V(x, y, z)
        blob(P, c, (.045 * k * s, .045 * k * s, .05 * k * s), gourd, None, segs=10, rings=7)
        blob(P, c + Vector((0, 0, .065 * k * s)), (.028 * k * s, .028 * k * s, .03 * k * s), gourd, None, segs=8, rings=6)
        blob(P, c + Vector((0, 0, .1 * k * s)), (.011 * s, .011 * s, .012 * s), glow if n == 2 else wood, None, segs=6, rings=4)
        limb(P, c + Vector((0, 0, .085 * k * s)), V(x * .9, y * .9, .96), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0} if co.z < 1.0 * s else sw(co), subsurf=0); self.add(g, ob)
    # 등에 넘겨 멘 넓은 삿갓 + 목 끈 · 옆구리의 놋쇠 귀나팔과 멜끈
    P = Part(g + '.back')
    hc = V(0, .17, 1.3)
    nrm = Vector((0, 1, .25)).normalized()
    u = nrm.cross(Vector((1, 0, 0))).normalized(); v = nrm.cross(u).normalized()
    for k in range(4):   # 삿갓: 얕은 원뿔 (넓은 챙 → 꼭지)
        r0, r1 = .25 - k * .06, .25 - (k + 1) * .06
        limb(P, hc + nrm * k * .022 * s, hc + nrm * (k + 1) * .022 * s, [(0, max(.01, r0) * s, max(.01, r0) * s), (1, max(.01, r1) * s, max(.01, r1) * s)], hat, None, segs=18)
    for k in range(16):   # 엮은 결
        a = k / 16 * math.tau
        limb(P, hc + (u * math.cos(a) + v * math.sin(a)) * .245 * s + nrm * .004 * s, hc + nrm * .07 * s, [(0, .0025 * s, .0025 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)
    for sx in (1, -1):
        limb(P, hc + u * sx * .1 * s, V(sx * .05, -.07, 1.47), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)   # 목에 건 끈
    limb(P, V(-.12, -.12, 1.46), V(.2, -.12, 1.02), [(0, .008 * s, .005 * s), (1, .008 * s, .005 * s)], cord, None, segs=4)   # 귀나팔 멜끈 (오른어깨 → 왼허리)
    limb(P, V(.2, -.1, 1.02), V(.15, .1, 1.2), [(0, .008 * s, .005 * s), (1, .008 * s, .005 * s)], cord, None, segs=4)
    ec = V(.23, -.06, .96)
    ed = Vector((.2, -.35, -.9)).normalized()
    limb(P, ec, ec + ed * .16 * s, [(0, .014 * s, .014 * s), (.4, .02 * s, .02 * s), (.8, .045 * s, .045 * s), (1, .07 * s, .07 * s)], brass, None, segs=12)   # 귀나팔 (나팔꼴)
    limb(P, ec, ec - ed * .05 * s + Vector((0, 0, .02 * s)), [(0, .012 * s, .012 * s), (1, .008 * s, .008 * s)], brass, None, segs=8)   # 귀에 대는 끝
    blob(P, ec + ed * .165 * s, (.055 * s, .055 * s, .012 * s), dark, None, segs=10, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: sw(co) if co.z > .99 * s else {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 흰 상투 · 옆뒤 흰머리 · 길게 늘어진 흰 수염 · 흰 눈썹
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .02, 1.63), (R[0] * 1.05, R[1] * 1.04, R[2] * .98), hm, None, segs=16, rings=10,
         cut=lambda co: co.z < 1.53 * s or (co.y < -.02 * s and co.z < 1.69 * s))
    blob(P, V(0, .01, 1.77), (.03 * s, .03 * s, .04 * s), hm, None, segs=10, rings=7)   # 상투
    limb(P, V(0, .01, 1.8), V(0, .01, 1.83), [(0, .012 * s, .012 * s), (1, .006 * s, .006 * s)], wood, None, segs=5)   # 상투 동곳
    for n in range(5):   # 수염 (가슴께까지)
        x = (n - 2) * .015
        limb(P, V(x, -.085, 1.56), V(x * 1.4, -.11, 1.38 - (2 - abs(n - 2)) * .02), [(0, .016 * s, .012 * s), (.7, .01 * s, .008 * s), (1, .003 * s, .003 * s)], hm, None, segs=6)
    blob(P, V(0, -.095, 1.575), (.04 * s, .02 * s, .018 * s), hm, None, segs=8, rings=5)
    for sx in (1, -1):
        limb(P, V(sx * .02, -.1, 1.655), V(sx * .06, -.09, 1.645), [(0, .007 * s, .005 * s), (1, .004 * s, .003 * s)], hm, None, segs=4)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 오른손의 버들 지팡이: 땅에 짚는 긴 막대, 위가 두 갈래 · 갈래 사이에 작은 놋쇠 방울
    c = _grip(self, 'R')
    P = Part(g + '.staff')
    ax = Vector((0, -.12, 1)).normalized()
    bot, top = c - ax * .78 * s, c + ax * .42 * s
    limb(P, bot, top, [(0, .011 * s, .011 * s), (1, .014 * s, .014 * s)], wood, None, segs=7)
    for sx in (1, -1):
        limb(P, top, top + Vector((sx * .06 * s, -.01 * s, .14 * s)), [(0, .011 * s, .011 * s), (1, .005 * s, .005 * s)], wood, None, segs=6)
    limb(P, top + Vector((0, 0, .06 * s)), top + Vector((0, 0, .02 * s)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], cord, None, segs=3)
    blob(P, top + Vector((0, 0, .01 * s)), (.016 * s, .016 * s, .018 * s), brass, None, segs=8, rings=6)
    for k in range(3):   # 손때 묻은 감은 헝겊
        limb(P, c + ax * (-.05 + k * .03) * s, c + ax * (-.03 + k * .03) * s, [(0, .015 * s, .015 * s), (1, .015 * s, .015 * s)], cord, None, segs=6)
    ob = finish(P); bind(ob, self.arm, rigid('hand.R'), subsurf=0); self.add(g, ob)


NEW206 = {'galsoe': galsoe, 'bucketcat': bucketcat, 'chansaem': chansaem}
