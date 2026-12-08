"""150차 지옥 14층 반쪽빵 골목 — 전용 몸 다섯 (보완 설정집 S3 · S7).
내부 설정: 들판의 악마는 지옥 총무국에 채용된 인간 영혼 — 생전의 죄와 닮은 일에 배치되고, 그 일을 오래 하면 몸이 일의 모양으로 굳는다.
그래서 '사람이었던 흔적' 하나를 꼭 남긴다 (번호표 · 명찰 · 앞치마 끈 · 반달 그을음).
색은 게임이 입힌다 (구역: 살 1 · 머리 2 · 윗옷 3 · 아래 4 · 신 5 · 눈 6 · 앞치마 7 · 명찰·모자 9 · 종이·뼈·반죽 10 · 빛 12 · 나무·끈 13 · 금속 14 · 어둠 15)."""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools


def _hand_one(self, g, k, mat=None):
    """한쪽 손만 (다른 손은 도구가 대신한다)"""
    skin = mat or rmat('skin', .6, .3); am = self.p['arm'] * self.bw
    wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
    P = Part(f'{g}.hand.{k}')
    blob(P, (wr + hd) / 2 + Vector((0, -.008, .01)), (.026 * am, .032 * am, .05 * am), skin, None, segs=10, rings=7)
    ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}')); self.add(g, ob)


def _grip(self, k):
    wr, hd = self.bones[f'forearm.{k}'][1], self.bones[f'hand.{k}'][1]
    return (wr + hd) / 2


# ───────── 굶은 배급줄: 목이 한 뼘 긴 마른 망자 ─────────
def starveling(self, g):
    """굶은 배급줄 (14층): 목이 한 뼘 긴 망자 — 갈비가 드러난 마른 몸, 찢어진 회색 셔츠 · 걷어 올린 바지 · 맨발,
    목에 번호표 끈, 왼손에 빈 배급표 한 장 (놓지 않는다), 움푹한 눈과 벌어진 입, 성긴 머리카락.
    구역: 살 1 · 머리 2 · 셔츠 3 · 바지 4 · 발 5 · 눈 6 · 표 10 · 끈 13 · 어둠 15"""
    s, V = self.s, self.V
    skin = rmat('skin', .75, .15); shirt = rmat('top', .95, .04); pants = rmat('bottom', .95, .04); feet = rmat('shoe', .85, .1)
    paper = rmat('bandage', .7, .15); cord = rmat('wood', .8, .1); dark = rmat('dark', .95, .02); eye = rmat('eye', .3, .6); hm = rmat('hair', .9, .05)
    rnd = random.Random(1401)
    def gaunt(rings):
        return [(c, u, v, rs * .8, rf * .76) for c, u, v, rs, rf in rings]
    self.torso(g, shirt, pants, hem=.97, extra=gaunt)
    self.arms(g, shirt, .36, wide=.92); self.hands(g)
    self.legs(g, pants, feet, bare_below=skin, foot=.9, sole=False)
    sw = _spine_w(s)
    # 셔츠 앞섶이 찢겨 갈비가 드러난다 (찢긴 틈의 어둠 · 갈비 다섯 줄) · 해진 밑단
    P = Part(g + '.ribs')
    for n in range(5):
        z = 1.33 - n * .05
        rx, ry, cy = self.torso_r(z, .82, .0)
        for sx in (1, -1):
            p0 = Vector((sx * .01 * s, cy - ry * 1.0 - .004 * s, z * s))
            p1 = Vector((sx * rx * .62, cy - ry * .78 - .004 * s, (z - .03) * s))
            limb(P, p0, p1, [(0, .009 * s, .006 * s), (1, .006 * s, .004 * s)], skin, None, segs=5)
    for k in range(9):   # 찢어진 밑단 자락
        a = -math.pi * .9 + k * (math.pi * .8 / 8)
        rx, ry, cy = self.torso_r(.98, .82, .0)
        top = Vector((math.cos(a) * rx, cy + math.sin(a) * ry, .98 * s))
        limb(P, top, top + Vector((0, 0, -rnd.uniform(.05, .12) * s)), [(0, .022 * s, .006 * s), (1, .008 * s, .003 * s)], shirt, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 목: 한 뼘 길게 (가늘고 힘줄이 선다) · 번호표 끈과 가슴께의 작은 번호표
    up = .125
    P = Part(g + '.neck')
    limb(P, V(0, .005, 1.39), V(0, -.012, 1.53 + up), [(0, .045 * s, .044 * s), (.5, .034 * s, .034 * s), (1, .036 * s, .036 * s)], skin, None)
    for sx in (1, -1):
        limb(P, V(sx * .018, -.02, 1.42), V(sx * .012, -.034, 1.6), [(0, .008 * s, .006 * s), (1, .005 * s, .004 * s)], skin, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1 - smooth(co.z, 1.5 * s, 1.62 * s), 'head': smooth(co.z, 1.5 * s, 1.62 * s)}, subsurf=0); self.add(g, ob)
    P = Part(g + '.tag')
    for k in range(10):
        a0, a1 = k / 10 * math.tau, (k + 1) / 10 * math.tau
        if math.sin(a0) < -.6 and math.sin(a1) < -.6: continue
        p0 = V(math.cos(a0) * .052, .0 + math.sin(a0) * .05, 1.42)
        p1 = V(math.cos(a1) * .052, .0 + math.sin(a1) * .05, 1.42)
        limb(P, p0, p1, [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)
    limb(P, V(-.03, -.045, 1.42), V(0, -.13, 1.3), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)
    limb(P, V(.03, -.045, 1.42), V(0, -.13, 1.3), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], cord, None, segs=3)
    blob(P, V(0, -.142, 1.27), (.032 * s, .006 * s, .024 * s), paper, None, segs=8, rings=4)
    for dz in (.006, -.006):
        limb(P, V(-.016, -.149, 1.27 + dz), V(.016, -.149, 1.27 + dz), [(0, .003 * s, .002 * s), (1, .003 * s, .002 * s)], dark, None, segs=3)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 머리: 목 끝에 앞으로 숙여 달렸다 — 해골처럼 꺼진 볼, 움푹한 눈구멍 속 작은 눈, 벌어진 입, 성긴 머리칼
    hc = V(0, -.03, 1.615 + up)
    P = Part(g + '.head')
    blob(P, hc, (.084 * s, .098 * s, .118 * s), skin, None, segs=14, rings=10)
    blob(P, hc + Vector((0, -.05 * s, -.07 * s)), (.05 * s, .05 * s, .04 * s), skin, None, segs=10, rings=7)   # 길쭉한 턱
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .033 * s, -.084 * s, .012 * s)), (.022 * s, .012 * s, .02 * s), dark, None, segs=8, rings=5)   # 꺼진 눈구멍
        blob(P, hc + Vector((sx * .033 * s, -.092 * s, .012 * s)), (.006 * s, .004 * s, .006 * s), eye, None, segs=6, rings=4)
        blob(P, hc + Vector((sx * .055 * s, -.07 * s, -.035 * s)), (.016 * s, .012 * s, .022 * s), dark, None, segs=6, rings=4)   # 꺼진 볼
    blob(P, hc + Vector((0, -.093 * s, -.068 * s)), (.016 * s, .01 * s, .028 * s), dark, None, segs=8, rings=5)   # 벌어진 입
    for k in range(11):   # 성긴 머리칼
        a = rnd.uniform(-2.2, 2.2)
        root = hc + Vector((math.sin(a) * .07 * s, math.cos(a) * .05 * s + .02 * s, .09 * s))
        limb(P, root, root + Vector((math.sin(a) * .04 * s, .05 * s, -rnd.uniform(.08, .2) * s)), [(0, .006 * s, .004 * s), (1, .002 * s, .002 * s)], hm, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 왼손의 빈 배급표 (구겨 쥔 종이 한 장)
    c = _grip(self, 'L') + Vector((.01 * s, -.03 * s, -.03 * s))
    P = Part(g + '.ticket')
    limb(P, c, c + Vector((0, -.02 * s, -.09 * s)), [(0, .036 * s, .003 * s), (1, .03 * s, .003 * s)], paper, None, segs=4)
    limb(P, c + Vector((-.02 * s, -.024 * s, -.03 * s)), c + Vector((.02 * s, -.024 * s, -.03 * s)), [(0, .002 * s, .002 * s), (1, .002 * s, .002 * s)], dark, None, segs=3)
    ob = finish(P); bind(ob, self.arm, rigid('hand.L'), subsurf=0); self.add(g, ob)


# ───────── 반죽귀: 상처를 반죽으로 메운 부푼 몸 ─────────
def doughfiend(self, g):
    """반죽귀 (14층): 상처마다 날반죽을 메워 넣은 부푼 몸 — 반죽 덩이마다 바늘땀 같은 이음 금, 터진 기포,
    배에 해진 제빵 앞치마 끈, 등에 반달 모양 그을음, 작게 박힌 불씨 눈, 침처럼 늘어진 반죽 가닥.
    구역: 살 1 · 바지 4 · 발 5 · 앞치마 7 · 반죽 10 · 불씨 12 · 이음 13 · 어둠 15"""
    s, V = self.s, self.V
    flesh = rmat('skin', .55, .3); dough = rmat('bandage', .45, .25); apron = rmat('apron', .9, .06); cloth = rmat('bottom', .9, .06)
    seam = rmat('wood', .8, .1); dark = rmat('dark', .9, .05); glow = rmat('crest', .3, .75); feet = rmat('shoe', .8, .1)
    rnd = random.Random(1402)
    def swell(rings):
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.55 if .95 < z < 1.32 else 1.3
            out.append((c + Vector((0, -.02 * s, 0)), u, v, rs * k + .02, rf * k * 1.15 + .02))
        return out
    self.torso(g, flesh, cloth, hem=.95, extra=swell)
    self.arms(g, None, wide=1.3); self.hands(g); self.legs(g, cloth, feet, bare_below=flesh, foot=1.15)
    sw = _spine_w(s)
    P = Part(g + '.body')
    blob(P, V(0, -.13, 1.08), (.22 * s, .15 * s, .2 * s), flesh, None, segs=16, rings=12)   # 부푼 배
    blob(P, V(0, .1, 1.32), (.2 * s, .13 * s, .14 * s), flesh, None, segs=14, rings=10)    # 굽은 등
    # 반죽으로 메운 상처: 매끈한 연한 덩이 + 둘레의 이음 금 (바늘땀)
    spots = []
    for k in range(13):
        z = rnd.uniform(.98, 1.42); a = rnd.uniform(-math.pi, math.pi)
        r = .25 if z < 1.3 else .2
        c = V(math.cos(a) * r, -.03 + math.sin(a) * r * .82, z)
        rr = rnd.uniform(.035, .06)
        blob(P, c, (rr * s, rr * .7 * s, rr * .85 * s), dough, None, segs=10, rings=7)
        spots.append((c, rr, a))
    for c, rr, a in spots:
        for n in range(6):
            t = n / 6 * math.tau
            p0 = c + Vector((math.cos(t) * rr * 1.02 * s, 0, math.sin(t) * rr * .9 * s))
            limb(P, p0 - Vector((0, .004 * s, 0)), p0 + Vector((math.cos(t) * .012 * s, -.004 * s, math.sin(t) * .012 * s)), [(0, .003 * s, .003 * s), (1, .002 * s, .002 * s)], seam, None, segs=3)
    for k in range(16):   # 터진 기포
        z = rnd.uniform(.96, 1.44); a = rnd.uniform(-math.pi, math.pi)
        c = V(math.cos(a) * .27, -.03 + math.sin(a) * .22, z)
        blob(P, c, (.01 * s, .008 * s, .01 * s), dark if k % 3 == 0 else dough, None, segs=6, rings=4)
    # 등의 반달 그을음 (등 한가운데 · 굵은 초승달)
    for n in range(11):
        t = -1 + n / 5
        x, z = t * .12, 1.24 + (1 - t * t) * .1
        blob(P, V(x, .245 - abs(t) * .02, z), (.03 * s * (1 - abs(t) * .4), .012 * s, .028 * s * (1 - abs(t) * .5)), dark, None, segs=7, rings=4)
    # 해진 앞치마: 배를 반쯤 덮고 끈은 등 뒤로 (사람이었던 흔적)
    loft(P, [(V(0, -.29, 1.02), Vector((0, -1, 0)), Vector((1, 0, 0)), .16 * s, .02 * s), (V(0, -.27, .78), Vector((0, -1, 0)), Vector((1, 0, 0)), .19 * s, .02 * s)], apron, None, segs=8, caps=(True, True))
    for sx in (1, -1):
        limb(P, V(sx * .16, -.27, 1.04), V(sx * .27, .0, 1.08), [(0, .008 * s, .006 * s), (1, .008 * s, .006 * s)], apron, None, segs=4)
    limb(P, V(-.1, -.3, .86), V(.06, -.305, .8), [(0, .006 * s, .003 * s), (1, .004 * s, .003 * s)], dark, None, segs=3)   # 앞치마의 그을린 자국
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 팔에도 반죽 덩이
    for k in 'LR':
        el, wr = self.bones[f'forearm.{k}'][0], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.armdough.{k}')
        blob(P, el + (wr - el) * .45, (.05 * s, .048 * s, .07 * s), dough, None, segs=10, rings=7)
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}'), subsurf=0); self.add(g, ob)
    # 머리: 어깨에 반쯤 묻힌 퉁퉁 부은 머리 — 반죽에 묻힌 작은 불씨 눈, 늘어진 반죽 침
    hc = V(0, -.04, 1.56)
    P = Part(g + '.head')
    blob(P, hc, (.115 * s, .12 * s, .11 * s), flesh, None, segs=14, rings=10)
    blob(P, hc + Vector((.04 * s, -.06 * s, .06 * s)), (.06 * s, .05 * s, .05 * s), dough, None, segs=10, rings=7)   # 이마를 덮은 반죽
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .036 * s, -.105 * s, .01 * s)), (.012 * s, .006 * s, .009 * s), dark, None, segs=6, rings=4)
        blob(P, hc + Vector((sx * .036 * s, -.11 * s, .01 * s)), (.005 * s, .003 * s, .005 * s), glow, None, segs=5, rings=3)
    blob(P, hc + Vector((0, -.108 * s, -.05 * s)), (.04 * s, .012 * s, .022 * s), dark, None, segs=8, rings=5)   # 벌린 입
    for k in range(4):   # 늘어진 반죽 가닥
        x = (k - 1.5) * .022
        limb(P, hc + Vector((x * s, -.112 * s, -.06 * s)), hc + Vector((x * s, -.12 * s, -.16 * s - k % 2 * .04 * s)), [(0, .008 * s, .008 * s), (.7, .005 * s, .005 * s), (1, .009 * s, .009 * s)], dough, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.44 * s, 1.5 * s), 'spine': 1 - smooth(co.z, 1.44 * s, 1.5 * s)}); self.add(g, ob)


# ───────── 배급 집행관: 팔뼈가 밀대 ─────────
def rationkeeper(self, g):
    """배급 집행관 (14층): 공무원처럼 단정한 제복 위에 무릎까지 오는 흰 앞치마 — 가슴에 명찰, 챙 달린 관모(작은 반달 휘장),
    오른 팔뚝은 살 대신 굵은 밀대가 박혀 손이 없다 (그 밀대로 내리친다), 왼손엔 배급 장부. 앞치마엔 밀가루와 그을음.
    구역: 살 1 · 제복 3 · 바지 4 · 신 5 · 앞치마 7 · 명찰 9 · 밀가루 10 · 휘장 12 · 밀대 13 · 금속 14 · 어둠 15"""
    s, V = self.s, self.V
    coat = rmat('top', .85, .08); pants = rmat('bottom', .85, .1); boot = rmat('shoe', .45, .45)
    apron = rmat('apron', .9, .05); tag = rmat('gown', .5, .3); flour = rmat('bandage', .95, .02); badge = rmat('crest', .3, .7)
    wood = rmat('wood', .55, .25); metal = rmat('metal', .4, .6, .6); dark = rmat('dark', .9, .05); skin = rmat('skin', .6, .3)
    rnd = random.Random(1403)
    self.legs(g, pants, boot, foot=1.05, boot=True)
    self.torso(g, coat, coat, hem=0)
    self.arms(g, coat, 1.4, cuff=None, wide=1.0)
    _hand_one(self, g, 'L')
    self.head(g)
    sw = _spine_w(s)
    # 앞치마: 가슴받이 + 무릎까지 내려오는 앞판 · 목끈 · 허리끈
    P = Part(g + '.apron')
    rings = []
    for z, rx, ry, cy in ((1.4, .13, .02, -.16), (1.2, .15, .02, -.17), (1.0, .2, .02, -.2), (.78, .22, .02, -.2), (.55, .23, .02, -.19)):
        rings.append((V(0, cy, z), Vector((0, 0, -1)), Vector((1, 0, 0)), rx * s, ry * s))
    rings = [(c, Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry) for c, _u, _v, rx, ry in rings]
    loft(P, rings, apron, None, segs=10, caps=(True, True))
    for sx in (1, -1):
        limb(P, V(sx * .1, -.16, 1.41), V(sx * .05, .02, 1.5), [(0, .008 * s, .004 * s), (1, .008 * s, .004 * s)], apron, None, segs=4)
        limb(P, V(sx * .19, -.19, 1.02), V(sx * .2, .1, 1.04), [(0, .009 * s, .005 * s), (1, .009 * s, .005 * s)], apron, None, segs=4)
    for k in range(24):   # 밀가루 · 그을음 얼룩
        x = rnd.uniform(-.18, .18); z = rnd.uniform(.6, 1.35)
        cy = -.17 - (.03 if z < 1.05 else 0)
        blob(P, V(x, cy - .022, z), (rnd.uniform(.008, .02) * s, .004 * s, rnd.uniform(.006, .016) * s), flour if k % 3 else dark, None, segs=6, rings=3)
    # 명찰 (왼가슴): 흰 판 · 글씨 줄 둘 · 핀
    c = V(.075, -.195, 1.34)
    blob(P, c, (.03 * s, .006 * s, .014 * s), tag, None, segs=8, rings=4)
    for dz in (.004, -.005):
        limb(P, c + Vector((-.02 * s, -.006 * s, dz * s)), c + Vector((.016 * s, -.006 * s, dz * s)), [(0, .0025 * s, .002 * s), (1, .0025 * s, .002 * s)], dark, None, segs=3)
    blob(P, c + Vector((0, -.004 * s, .02 * s)), (.005 * s, .004 * s, .004 * s), metal, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: _spine_w(s)(co) if co.z > 1.0 * s else {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 오른 팔뚝 = 밀대: 팔꿈치에서 손목 너머까지 굵은 나무 원통 · 끝의 손잡이 · 팔꿈치를 조인 쇠띠
    el, wr = self.bones['forearm.R'][0], self.bones['forearm.R'][1]
    d = (wr - el).normalized()
    P = Part(g + '.pin')
    a, b = el + d * .02 * s, wr + d * .16 * s
    limb(P, a, b, [(0, .05 * s, .05 * s), (.5, .056 * s, .056 * s), (1, .05 * s, .05 * s)], wood, None, segs=10)
    limb(P, b, b + d * .07 * s, [(0, .018 * s, .018 * s), (1, .018 * s, .018 * s)], wood, None, segs=6)
    blob(P, b + d * .085 * s, (.028 * s, .028 * s, .028 * s), wood, None, segs=8, rings=6)
    for t in (.0, .04):
        limb(P, el + d * (t - .01) * s, el + d * (t + .02) * s, [(0, .058 * s, .058 * s), (1, .058 * s, .058 * s)], metal, None, segs=8)
    for t in (.3, .55, .8):   # 밀대에 눌어붙은 반죽 · 그을음
        p = a + (b - a) * t
        blob(P, p + Vector((0, -.05 * s, 0)), (.022 * s, .012 * s, .02 * s), flour if t != .55 else dark, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, rigid('forearm.R'), subsurf=0); self.add(g, ob)
    # 관모: 챙 달린 납작한 모자 + 반달 휘장
    hc0, hs = _head_tools(self); hk = self.hk
    P = Part(g + '.cap')
    limb(P, hs(V(0, 0, 1.69)), hs(V(0, 0, 1.76)), [(0, .1 * s * hk, .108 * s * hk), (1, .116 * s * hk, .122 * s * hk)], coat, None, segs=16)
    limb(P, hs(V(0, 0, 1.755)), hs(V(0, 0, 1.765)), [(0, .118 * s * hk, .124 * s * hk), (1, .118 * s * hk, .124 * s * hk)], dark, None, segs=16)
    loft(P, [(hs(V(0, -.09, 1.692)), Vector((0, 0, 1)), Vector((1, 0, 0)), .085 * s * hk, .05 * s * hk), (hs(V(0, -.095, 1.684)), Vector((0, 0, 1)), Vector((1, 0, 0)), .08 * s * hk, .048 * s * hk)], dark, None, segs=12, caps=(True, True))
    for n in range(6):
        t = -1 + n / 2.5
        blob(P, hs(V(t * .02, -.114 + abs(t) * .004, 1.735 + (1 - t * t) * .012)), (.007 * s, .004 * s, .007 * s), badge, None, segs=5, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 왼손의 배급 장부 (가죽 표지 · 흰 종이 · 끈)
    c = _grip(self, 'L') + Vector((.035 * s, -.02 * s, -.02 * s))
    P = Part(g + '.ledger')
    blob(P, c, (.018 * s, .07 * s, .09 * s), dark, None, segs=8, rings=5)
    blob(P, c + Vector((.006 * s, 0, 0)), (.014 * s, .066 * s, .085 * s), flour, None, segs=8, rings=5)
    limb(P, c + Vector((.02 * s, -.07 * s, .02 * s)), c + Vector((.02 * s, -.07 * s, -.08 * s)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], badge, None, segs=3)
    ob = finish(P); bind(ob, self.arm, rigid('hand.L'), subsurf=0); self.add(g, ob)


# ───────── 빵지기 반치 (층주) ─────────
def banchi(self, g):
    """빵지기 반치 (14층 층주): 거대한 제빵 악마 — 걷어 올린 소매 아래 화상 자국 덮인 굵은 팔, 불룩한 배,
    밀가루와 그을음에 전 앞치마(가슴에 큰 반달 그을음), 위가 새카맣게 탄 높은 제빵 모자, 눈은 왼쪽 하나만 반달 모양으로 뜨고
    오른쪽은 꿰맨 실밥으로 감겼다. 굵은 턱, 이를 드러낸 입. 손에는 거대한 밀판(무기 'peel').
    구역: 살 1 · 셔츠 3 · 바지 4 · 신 5 · 앞치마 7 · 모자 9 · 밀가루 10 · 눈 12 · 실밥 13 · 어둠 15 · 이 11"""
    s, V = self.s, self.V
    skin = rmat('skin', .55, .3); shirt = rmat('top', .85, .08); pants = rmat('bottom', .85, .1); boot = rmat('shoe', .5, .4)
    apron = rmat('apron', .9, .05); hat = rmat('gown', .7, .1); flour = rmat('bandage', .95, .02); eyeg = rmat('crest', .25, .9)
    stitch = rmat('wood', .8, .1); dark = rmat('dark', .9, .05); tooth = rmat('parrot', .4, .45)
    rnd = random.Random(1404)
    def bulk(rings):
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.42 if z < 1.28 else 1.3
            out.append((c + Vector((0, -.02 * s if z < 1.28 else 0, 0)), u, v, rs * k + .02, rf * k * 1.1 + .02))
        return out
    self.torso(g, shirt, pants, hem=.95, extra=bulk)
    self.arms(g, shirt, .5, wide=1.35); self.hands(g)
    self.legs(g, pants, boot, foot=1.25, boot=True)
    sw = _spine_w(s)
    P = Part(g + '.belly')
    blob(P, V(0, -.16, 1.06), (.25 * s, .16 * s, .21 * s), shirt, None, segs=16, rings=12)
    # 앞치마: 가슴부터 무릎 아래까지 · 가슴의 큰 반달 그을음 · 밀가루 · 그을음 얼룩
    rings = [(V(0, cy, z), Vector((0, -1, 0)), Vector((1, 0, 0)), rx * s, .022 * s) for z, rx, cy in ((1.42, .16, -.2), (1.2, .22, -.3), (1.02, .26, -.33), (.8, .27, -.27), (.52, .28, -.22))]
    loft(P, rings, apron, None, segs=10, caps=(True, True))
    for sx in (1, -1):
        limb(P, V(sx * .14, -.19, 1.43), V(sx * .07, .03, 1.52), [(0, .012 * s, .006 * s), (1, .012 * s, .006 * s)], apron, None, segs=4)
    for n in range(11):   # 가슴의 반달 그을음
        t = -1 + n / 5
        blob(P, V(t * .085, -.235 - (1 - t * t) * .02, 1.26 + (1 - t * t) * .07), (.022 * s * (1 - abs(t) * .4), .006 * s, .02 * s * (1 - abs(t) * .4)), dark, None, segs=7, rings=4)
    for k in range(30):
        x = rnd.uniform(-.24, .24); z = rnd.uniform(.55, 1.38)
        cy = -.2 - (.1 if 1.0 < z < 1.25 else .06 if z < 1.0 else .02)
        blob(P, V(x, cy - .03, z), (rnd.uniform(.01, .026) * s, .005 * s, rnd.uniform(.008, .02) * s), flour if k % 3 else dark, None, segs=6, rings=3)
    ob = finish(P); bind(ob, self.arm, lambda co: sw(co) if co.z > .98 * s else {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 팔뚝의 화상 자국 (번들거리는 흉 · 밀가루)
    for k in 'LR':
        el, wr = self.bones[f'forearm.{k}'][0], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.burn.{k}')
        for n in range(5):
            p = el + (wr - el) * rnd.uniform(.15, .85)
            blob(P, p + Vector((rnd.uniform(-.02, .02) * s, -.03 * s, 0)), (.02 * s, .012 * s, .03 * s), dark if n % 2 else flour, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}'), subsurf=0); self.add(g, ob)
    # 머리: 굵은 목 · 넓은 턱 · 반달 눈 하나 · 꿰맨 눈 · 이를 드러낸 입 · 탄 제빵 모자
    P = Part(g + '.neck')
    limb(P, V(0, .0, 1.38), V(0, -.01, 1.52), [(0, .085 * s, .08 * s), (1, .075 * s, .072 * s)], skin, None)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1.0}, subsurf=0); self.add(g, ob)
    hc = V(0, -.02, 1.6)
    P = Part(g + '.head')
    blob(P, hc, (.105 * s, .112 * s, .118 * s), skin, None, segs=14, rings=10)
    blob(P, hc + Vector((0, -.05 * s, -.075 * s)), (.09 * s, .07 * s, .05 * s), skin, None, segs=12, rings=8)   # 굵은 턱
    # 왼쪽 반달 눈 (아래로 볼록한 초승달이 빛난다)
    for n in range(7):
        t = -1 + n / 3
        blob(P, hc + Vector(((.04 + t * .018) * s, -.106 * s, (.012 - (1 - t * t) * .01) * s)), (.007 * s, .005 * s, .005 * s), eyeg, None, segs=5, rings=3)
    # 오른쪽 꿰맨 눈: 가로 금 + 실밥 넷
    limb(P, hc + Vector((-.058 * s, -.104 * s, .008 * s)), hc + Vector((-.022 * s, -.108 * s, .008 * s)), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
    for n in range(4):
        x = -.054 + n * .01
        limb(P, hc + Vector((x * s, -.108 * s, .018 * s)), hc + Vector(((x + .003) * s, -.109 * s, -.002 * s)), [(0, .0025 * s, .0025 * s), (1, .0025 * s, .0025 * s)], stitch, None, segs=3)
    blob(P, hc + Vector((0, -.11 * s, -.07 * s)), (.052 * s, .012 * s, .016 * s), dark, None, segs=10, rings=5)   # 입
    for n in range(8):
        x = (n - 3.5) * .012
        limb(P, hc + Vector((x * s, -.118 * s, -.06 * s)), hc + Vector((x * s, -.12 * s, -.075 * s)), [(0, .005 * s, .004 * s), (1, .003 * s, .002 * s)], tooth, None, segs=3)
    # 높은 제빵 모자: 이마 띠 + 부푼 주름 기둥 + 새카맣게 탄 꼭대기
    limb(P, hc + Vector((0, .0, .085 * s)), hc + Vector((0, .0, .12 * s)), [(0, .108 * s, .112 * s), (1, .108 * s, .112 * s)], hat, None, segs=16)
    for n in range(7):
        a = n / 7 * math.tau
        base = hc + Vector((math.cos(a) * .07 * s, math.sin(a) * .07 * s + .01 * s, .12 * s))
        limb(P, base, base + Vector((math.cos(a) * .03 * s, math.sin(a) * .03 * s, .16 * s)), [(0, .05 * s, .05 * s), (.7, .06 * s, .06 * s), (1, .05 * s, .05 * s)], hat, None, segs=8)
    blob(P, hc + Vector((0, .01 * s, .3 * s)), (.1 * s, .1 * s, .05 * s), dark, None, segs=12, rings=8)   # 탄 꼭대기
    for n in range(6):
        a = rnd.uniform(0, math.tau)
        blob(P, hc + Vector((math.cos(a) * .09 * s, math.sin(a) * .09 * s + .01 * s, .26 * s)), (.022 * s, .022 * s, .03 * s), dark, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


# ───────── 검댕등 화덕멧돼지 (필드 보스) ─────────
def ovenboar(self, g):
    """검댕등 (14층 필드 보스): 등이 검댕으로 굳은 거대한 멧돼지 — 굽은 등에 금 간 검댕 껍질(틈마다 불씨),
    억센 털, 납작한 코 판의 긴 주둥이, 위로 휜 굵은 엄니에 물린 쇠 집게(화덕 집게 둘), 붉은 작은 눈, 갈라진 굽.
    사람 뼈대 그대로 두 발로 서되 등을 굽힌 덩치로. 구역: 가죽 1 · 털 2 · 굽 5 · 코 판 9 · 엄니 10 · 불씨 12 · 검댕 13 · 쇠 14 · 어둠 15"""
    s, V = self.s, self.V
    hide = rmat('skin', .9, .05); fur = rmat('hair', .95, .03); tusk = rmat('bandage', .4, .4); glow = rmat('crest', .25, .9)
    soot = rmat('wood', .95, .02); iron = rmat('metal', .4, .6, .8); dark = rmat('dark', .9, .05); hoof = rmat('shoe', .5, .4)
    rnd = random.Random(1405)
    def hulk(rings):
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.6 if 1.05 < z < 1.45 else 1.32
            out.append((c + Vector((0, .03 * s if z > 1.2 else 0, 0)), u, v, rs * k + .02, rf * k + .03))
        return out
    self.torso(g, hide, hide, hem=.95, extra=hulk)
    self.arms(g, None, wide=1.6); self.legs(g, hide, hoof, foot=1.3)
    for k in 'LR':   # 앞발 굽 (손 대신)
        c = _grip(self, k)
        P = Part(f'{g}.hoof.{k}')
        for sx in (-.022, .022):
            blob(P, c + Vector((sx * s, -.01 * s, -.02 * s)), (.026 * s, .03 * s, .045 * s), hoof, None, segs=8, rings=6)
        ob = finish(P); bind(ob, self.arm, rigid(f'hand.{k}'), subsurf=0); self.add(g, ob)
    sw = _spine_w(s)
    P = Part(g + '.back')
    blob(P, V(0, .15, 1.38), (.26 * s, .19 * s, .22 * s), hide, None, segs=14, rings=10)   # 굽은 등 혹
    plates = []
    for k in range(16):   # 금 간 검댕 껍질 판
        a = rnd.uniform(-.2, math.pi + .2)
        z = rnd.uniform(1.1, 1.6)
        c = V(math.cos(a) * .2, .2 + math.sin(a) * .1, z)
        r = rnd.uniform(.05, .085)
        blob(P, c, (r * s, r * .55 * s, r * .9 * s), soot, None, segs=7, rings=5)
        plates.append(c)
    for c in plates[::2]:   # 판 틈의 불씨
        limb(P, c + Vector((-.03 * s, .03 * s, .03 * s)), c + Vector((.03 * s, .035 * s, -.03 * s)), [(0, .006 * s, .006 * s), (1, .004 * s, .004 * s)], glow, None, segs=4)
    for k in range(30):   # 억센 털 (등줄기 · 옆구리)
        a = rnd.uniform(-.3, math.pi + .3); z = rnd.uniform(1.0, 1.55)
        c = V(math.cos(a) * .27, .05 + math.sin(a) * .2, z)
        limb(P, c, c + Vector((math.cos(a) * .03, math.sin(a) * .05 + .02, rnd.uniform(.02, .08))) * s, [(0, .014 * s, .01 * s), (1, .003 * s, .003 * s)], fur, None, segs=4)
    for k in range(9):   # 등마루 갈기
        z = 1.62 - k * .07
        limb(P, V(0, .28 - k * .006, z), V(0, .36 - k * .006, z + .06), [(0, .03 * s, .012 * s), (1, .004 * s, .003 * s)], fur, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 머리: 낮게 내민 긴 주둥이 · 납작한 코 판 · 처진 귀 · 붉은 작은 눈 · 위로 휜 엄니 + 쇠 집게
    hc = V(0, -.24, 1.5)
    nose = rmat('gown', .6, .2)
    P = Part(g + '.head')
    blob(P, hc, (.15 * s, .15 * s, .125 * s), hide, None, segs=14, rings=10)
    limb(P, hc + Vector((0, .06 * s, -.02 * s)), hc + Vector((0, .2 * s, -.06 * s)), [(0, .13 * s, .11 * s), (1, .16 * s, .13 * s)], hide, None, segs=10)   # 굵은 목덜미
    limb(P, hc + Vector((0, -.06 * s, -.01 * s)), hc + Vector((0, -.3 * s, -.06 * s)), [(0, .105 * s, .09 * s), (1, .072 * s, .062 * s)], hide, None, segs=12)
    blob(P, hc + Vector((0, -.31 * s, -.06 * s)), (.07 * s, .02 * s, .058 * s), nose, None, segs=12, rings=6)   # 코 판 (구역 9)
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .024 * s, -.33 * s, -.06 * s)), (.013 * s, .006 * s, .017 * s), dark, None, segs=6, rings=4)   # 콧구멍
        blob(P, hc + Vector((sx * .062 * s, -.1 * s, .045 * s)), (.013 * s, .008 * s, .01 * s), glow, None, segs=6, rings=4)   # 붉은 눈
        limb(P, hc + Vector((sx * .09 * s, .02 * s, .08 * s)), hc + Vector((sx * .15 * s, .0, .02 * s)), [(0, .04 * s, .012 * s), (1, .01 * s, .006 * s)], hide, None, segs=6)   # 처진 귀
        # 엄니: 주둥이 옆에서 위로 휘어 오른다
        t0 = hc + Vector((sx * .065 * s, -.24 * s, -.08 * s))
        t1 = t0 + Vector((sx * .04 * s, -.03 * s, .06 * s)); t2 = t1 + Vector((sx * .01 * s, .02 * s, .07 * s))
        limb(P, t0, t1, [(0, .022 * s, .022 * s), (1, .016 * s, .016 * s)], tusk, None, segs=6)
        limb(P, t1, t2, [(0, .016 * s, .016 * s), (1, .003 * s, .003 * s)], tusk, None, segs=6)
        # 엄니에 물린 화덕 쇠 집게: 두 집게 날이 엄니를 물고, 손잡이는 뒤로 늘어진다 (리벳 하나)
        m = t0 + (t1 - t0) * .7
        for dy in (-.018, .018):
            limb(P, m + Vector((sx * .02 * s, dy * s, .0)), m + Vector((sx * .045 * s, dy * .4 * s + .09 * s, -.12 * s)), [(0, .007 * s, .006 * s), (1, .006 * s, .005 * s)], iron, None, segs=5)
        blob(P, m + Vector((sx * .02 * s, 0, 0)), (.014 * s, .03 * s, .016 * s), iron, None, segs=8, rings=5)
        blob(P, m + Vector((sx * .03 * s, .03 * s, -.05 * s)), (.008 * s, .008 * s, .008 * s), dark, None, segs=5, rings=3)
    for k in range(10):   # 볼 · 턱 털
        a = rnd.uniform(0, math.pi)
        c = hc + Vector((math.cos(a) * .12 * s, -.05 * s, -math.sin(a) * .07 * s))
        limb(P, c, c + Vector((math.cos(a) * .03 * s, 0, -.05 * s)), [(0, .012 * s, .008 * s), (1, .003 * s, .003 * s)], fur, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.38 * s, 1.44 * s), 'spine': 1 - smooth(co.z, 1.38 * s, 1.44 * s)}); self.add(g, ob)


NEW150 = {'starveling': starveling, 'doughfiend': doughfiend, 'rationkeeper': rationkeeper, 'banchi': banchi, 'ovenboar': ovenboar}
