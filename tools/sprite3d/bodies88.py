"""88차: 속죄의 회당 대사제(늙은 남자) · 사제(남) · 여사제 — 에틸라 샤워를 해 주는 이들. 지옥 3층 유황새의 쭈그려 앉은 흡혈귀.
구역(색은 게임이 입힌다): 살 1 · 머리·수염 2 · 법의 3 · 바지 4 · 신 5 · 눈 6 · 영대·어깨망토·안감 9 · 베일 안쪽 띠 10 ·
끈·크라바트 12 · 가루 주머니 13 · 금 14 · 모자·겉망토 15"""
import math
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools, arcloft


def _wide_sleeves(self, g, robe, lining, flare=1.0):
    """팔꿈치 아래로 넓게 처지는 법의 소매 (끝동은 안감 색)"""
    am = self.p['arm'] * self.bw
    for k in 'LR':
        el, wr = self.bones[f'upper_arm.{k}'][1], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.wide.{k}')
        d = wr - el
        limb(P, el + d * .3, wr - d * .02, [(0, .066 * am, .07 * am), (.6, .078 * am * flare, .098 * am * flare), (1, .086 * am * flare, .116 * am * flare)], robe, None, segs=12, caps=(False, True))
        if lining is not None:
            limb(P, wr - d * .1, wr + d * .02, [(0, .087 * am * flare + .003, .117 * am * flare + .003), (1, .09 * am * flare + .004, .12 * am * flare + .004)], lining, None, segs=12, caps=(False, False))
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}'], power=5)); self.add(g, ob)


def _mozzetta(self, g, m, low=1.24, wide=1.0):
    """어깨를 덮는 짧은 망토(어깨망토) — 목에서 위팔 중간 높이까지 종처럼 퍼진다"""
    s, V, bw = self.s, self.V, self.bw
    P = Part(g + '.mozzetta')
    rows = [(1.47, .07, .066, .0), (1.43, .14, .11, .0), (1.38, .232 * wide, .158, .004), (1.31, .262 * wide, .176, .008), (low, .272 * wide, .184, .01)]
    loft(P, [(V(0, cy, z), Vector((0, -1, 0)), Vector((1, 0, 0)), rx * s * bw, ry * s) for z, rx, ry, cy in rows], m, None, segs=22, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.43 * s, 1.47 * s), 'spine': 1 - smooth(co.z, 1.43 * s, 1.47 * s)}); self.add(g, ob)


def _rope_belt(self, g, cord, pouch):
    """허리에 두른 굵은 끈 · 앞에 늘어진 매듭 두 가닥 · 오른 허리의 가루 주머니(에틸라)"""
    s, V = self.s, self.V
    P = Part(g + '.belt')
    self.torso_band(P, 1.02, cord, grow=1.16, h=.022, add=.01)
    for sx, ln in ((1, .34), (-1, .28)):
        limb(P, V(sx * .03, -.17, 1.0), V(sx * .045, -.19, 1.0 - ln), [(0, .009 * s, .009 * s), (1, .008 * s, .008 * s)], cord, None, segs=5)
        for kn in (.35, .7):
            blob(P, V(sx * (.03 + .015 * kn), -.18 - .01 * kn, 1.0 - ln * kn), (.013 * s, .012 * s, .014 * s), cord, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    if pouch is not None:   # 주머니: 입구를 끈으로 조인 작은 자루
        P = Part(g + '.pouch')
        c = V(-.17, -.08, .9)
        blob(P, c, (.045 * s, .035 * s, .055 * s), pouch, None, segs=10, rings=7)
        limb(P, c + Vector((0, 0, .05 * s)), c + Vector((0, 0, .075 * s)), [(0, .022 * s, .018 * s), (1, .03 * s, .024 * s)], pouch, None, segs=8)
        limb(P, c + Vector((0, 0, .1 * s)), V(-.15, -.1, 1.0), [(0, .005 * s, .005 * s), (1, .005 * s, .005 * s)], cord, None, segs=4)
        ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def _hood_down(self, g, m):
    """등 뒤로 젖힌 두건 (목덜미에 접혀 얹힌 천)"""
    s, V = self.s, self.V
    P = Part(g + '.hood')
    blob(P, V(0, .12, 1.4), (.125 * s, .07 * s, .085 * s), m, None, segs=12, rings=8)
    blob(P, V(0, .15, 1.31), (.09 * s, .045 * s, .06 * s), m, None, segs=10, rings=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.4 * s, 1.47 * s), 'spine': 1 - smooth(co.z, 1.4 * s, 1.47 * s)}); self.add(g, ob)


def hpriest(self, g):
    """속죄의 회당 대사제: 조금 구부정한 아주 늙은 남자 · 발목까지 끌리는 검붉은 법의(넓은 소매) · 어깨망토 ·
    가슴에서 밑단까지 늘어진 금테 영대 · 금빛 원판 목걸이 · 원통형 높은 관(금 띠와 앞 장식) · 옆과 뒤만 남은 흰머리 · 가슴까지 오는 흰 수염.
    구역: 법의 3 · 바지 4 · 신 5 · 영대·어깨망토 9 · 금 14 · 관 15 · 머리·수염 2"""
    s, V = self.s, self.V
    robe = rmat('top', .85, .12); stole = rmat('gown', .6, .3); gold = rmat('metal', .25, .75, .9); cap = rmat('dark', .7, .2); hm = rmat('hair', .65, .25)
    self.legs(g, rmat('bottom', .9, .06), rmat('shoe', .6, .3), foot=.84)
    self.long_body(g, robe, hem=.06, flare=1.05, grow=1.1, sleeve_w=1.08)
    _wide_sleeves(self, g, robe, stole, flare=1.08)
    _mozzetta(self, g, stole, low=1.27, wide=1.02)
    # 구부정한 등
    P = Part(g + '.hunch')
    blob(P, V(0, .075, 1.38), (.13 * s, .07 * s, .08 * s), robe, None, segs=12, rings=8)
    ob = finish(P); bind(ob, self.arm, _spine_w(s)); self.add(g, ob)
    # 영대: 목 뒤에서 어깨를 넘어 가슴 앞으로, 밑단 가까이까지 늘어진 두 폭 (끝에 금 술)
    P = Part(g + '.stole')
    for sx in (1, -1):
        pts = [V(sx * .07, -.13, 1.36), V(sx * .065, -.17, 1.12), V(sx * .07, -.205, .82), V(sx * .075, -.23, .5), V(sx * .08, -.25, .2)]
        for p0, p1 in zip(pts, pts[1:]):
            limb(P, p0, p1, [(0, .034 * s, .008 * s), (1, .036 * s, .008 * s)], stole, None, segs=4)
            limb(P, p0 + Vector((sx * .034 * s, -.002, 0)), p1 + Vector((sx * .036 * s, -.002, 0)), [(0, .005 * s, .006 * s), (1, .005 * s, .006 * s)], gold, None, segs=4)
        for q in range(4):   # 금 술
            limb(P, V(sx * (.06 + q * .008), -.252, .2), V(sx * (.06 + q * .008), -.255, .15), [(0, .004 * s, .004 * s), (1, .003 * s, .003 * s)], gold, None, segs=4)
        blob(P, V(sx * .07, -.21, .74), (.02 * s, .006 * s, .02 * s), gold, None, segs=8, rings=5)   # 영대에 박은 금 십자 대신 둥근 표
    ob = finish(P); bind(ob, self.arm, lambda co: _spine_w(s)(co) if co.z > 1.0 * s else {'hips': 1.0}); self.add(g, ob)
    # 금빛 원판 목걸이
    P = Part(g + '.medal')
    for n in range(12):
        a = math.pi * (.12 + .76 * n / 11)
        blob(P, V(math.cos(a) * .075, -.05 - math.sin(a) * .075, 1.42 - math.sin(a) * .1), (.008 * s, .007 * s, .008 * s), gold, None, segs=6, rings=4)
    limb(P, V(0, -.165, 1.27), V(0, -.172, 1.27), [(0, .034 * s, .034 * s), (1, .034 * s, .034 * s)], gold, None, segs=14)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    self.head(g)
    self.hands(g)
    hc0, hs = _head_tools(self)
    # 흰머리(옆 · 뒤) + 긴 흰 수염
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .02, 1.6), (R[0] * 1.06, R[1] * 1.05, R[2] * .92), hm, None, segs=16, rings=10,
         cut=lambda co: co.z > 1.67 * s or co.z < 1.5 * s or (co.y < .0 * s and abs(co.x) < .08 * s))
    blob(P, V(0, -.075, 1.535), (.064 * s, .045 * s, .045 * s), hm, None, segs=12, rings=7, cut=lambda co: co.y > -.035 * s)
    limb(P, V(0, -.095, 1.52), V(0, -.125, 1.34), [(0, .05 * s, .03 * s), (.5, .044 * s, .026 * s), (1, .014 * s, .01 * s)], hm, None, segs=10)
    for sx in (1, -1):   # 콧수염
        limb(P, V(sx * .006, -.108, 1.582), V(sx * .04, -.1, 1.565), [(0, .009 * s, .007 * s), (1, .004 * s, .004 * s)], hm, None, segs=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 원통형 높은 관: 정수리에서 위로, 위가 살짝 넓다 · 아래 금 띠 · 앞의 금 원판 · 꼭대기 작은 금 구슬
    P = Part(g + '.cap')
    c0, c1 = hs(V(0, .006, 1.69)), hs(V(0, .01, 1.86))
    limb(P, c0, c1, [(0, .088 * s, .094 * s), (.6, .092 * s, .098 * s), (1, .097 * s, .103 * s)], cap, None, segs=18, caps=(False, True))
    limb(P, c0 + Vector((0, 0, .004 * s)), c0 + Vector((0, 0, .03 * s)), [(0, .091 * s, .097 * s), (1, .092 * s, .098 * s)], gold, None, segs=18, caps=(False, False))
    limb(P, c1 - Vector((0, 0, .012 * s)), c1, [(0, .099 * s, .105 * s), (1, .099 * s, .105 * s)], gold, None, segs=18, caps=(False, False))
    blob(P, hs(V(0, -.09, 1.77)), (.026 * s, .008 * s, .03 * s), gold, None, segs=10, rings=6)
    blob(P, c1 + Vector((0, 0, .016 * s)), (.016 * s, .016 * s, .016 * s), gold, None, segs=8, rings=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def _priest_common(self, g, female):
    s, V = self.s, self.V
    robe = rmat('top', .85, .12); cape = rmat('gown', .7, .2); cord = rmat('crest', .7, .2); pouch = rmat('wood', .8, .1)
    self.legs(g, rmat('bottom', .9, .06), rmat('shoe', .6, .3), foot=.84 if female else .9)
    self.long_body(g, robe, hem=.08, flare=.95, grow=1.06 if female else 1.1, sleeve_w=1.04)
    _wide_sleeves(self, g, robe, cape, flare=1.0)
    _mozzetta(self, g, cape, low=1.25, wide=.98 if female else 1.04)
    _rope_belt(self, g, cord, pouch)
    self.head(g)
    self.hands(g)


def priest(self, g):
    """속죄의 회당 사제(남): 발목까지 오는 법의 · 어깨망토 · 등에 젖힌 두건 · 매듭 끈 허리띠와 에틸라 가루 주머니 · 짧게 깎은 머리.
    구역: 법의 3 · 바지 4 · 신 5 · 어깨망토·두건·끝동 9 · 끈 12 · 주머니 13 · 머리 2"""
    s, V = self.s, self.V
    _priest_common(self, g, False)
    _hood_down(self, g, rmat('gown', .7, .2))
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .008, 1.634), (R[0] * 1.02, R[1] * 1.01, R[2] * 1.0), rmat('hair', .6, .3), None, segs=16, rings=12,
         cut=lambda co: (co.y < -.04 * s and co.z < 1.685 * s) or co.z < 1.55 * s or (co.z < 1.6 * s and co.y < .02 * s))
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


def priestf(self, g):
    """속죄의 회당 여사제: 남자 사제와 같은 법의 · 어깨망토 · 끈 허리띠와 가루 주머니 + 머리와 어깨를 덮는 베일(이마의 흰 띠).
    구역: 법의 3 · 바지 4 · 신 5 · 어깨망토·끝동 9 · 베일 15 · 이마 띠 10 · 끈 12 · 주머니 13"""
    s, V = self.s, self.V
    _priest_common(self, g, True)
    veil = rmat('dark', .75, .15); band = rmat('bandage', .85, .08)
    hc0, hs = _head_tools(self)
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.veil')
    # 머리를 감싼 덮개 (얼굴만 열림)
    blob(P, V(0, .012, 1.636), (R[0] * 1.12, R[1] * 1.1, R[2] * 1.07), veil, None, segs=18, rings=12,
         cut=lambda co: (co.y < -.05 * s and co.z < 1.69 * s and co.z > 1.5 * s and abs(co.x) < .085 * s) or co.z < 1.48 * s)
    # 등으로 늘어진 자락 (어깨를 지나 등 가운데까지)
    limb(P, V(0, .06, 1.62), V(0, .12, 1.18), [(0, .118 * s, .07 * s), (.4, .15 * s, .06 * s), (1, .16 * s, .04 * s)], veil, None, segs=14)
    ob = finish(P); self.scale_head(ob)
    bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.4 * s, 1.5 * s), 'spine': 1 - smooth(co.z, 1.4 * s, 1.5 * s)}); self.add(g, ob)
    P = Part(g + '.band')   # 이마를 가로지르는 흰 띠
    for k in range(14):
        a0, a1 = math.pi * (1.1 + .8 * k / 14), math.pi * (1.1 + .8 * (k + 1) / 14)
        p0 = hs(V(math.cos(a0) * .1, .005 + math.sin(a0) * .112, 1.69)); p1 = hs(V(math.cos(a1) * .1, .005 + math.sin(a1) * .112, 1.69))
        limb(P, p0, p1, [(0, .011 * s, .011 * s), (1, .011 * s, .011 * s)], band, None, segs=5, caps=(False, False))
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def vampire(self, g):
    """지옥 3층 유황새 가게 구석의 흡혈귀: 창백한 얼굴 · 이마가 뾰족하게 내려온 뒤로 넘긴 검은 머리 · 검은 연미복과 조끼 ·
    흰 셔츠와 붉은 크라바트 · 목 뒤로 높이 선 깃의 긴 망토(안은 핏빛). 늘 쭈그려 앉아 바닥만 본다 (gest = crouch).
    구역: 살 1 · 머리 2 · 연미복 3 · 바지 4 · 신 5 · 망토 안감 9 · 셔츠 10 · 크라바트 12 · 망토 15"""
    s, V, bw = self.s, self.V, self.bw
    coat = rmat('top', .6, .35); pants = rmat('bottom', .7, .25); shirt = rmat('bandage', .7, .15); cravat = rmat('crest', .5, .4)
    cloak = rmat('dark', .55, .35); lining = rmat('gown', .4, .55); hm = rmat('hair', .3, .7)
    sw = _spine_w(s)
    self.legs(g, pants, rmat('shoe', .25, .7), foot=.92)
    self.torso(g, coat, pants, hem=.98, grow=1.04)
    self.head(g)
    self.arms(g, coat, 1.95, cuff=shirt); self.hands(g)
    # 셔츠 앞판과 크라바트 · 연미복 뒷자락
    P = Part(g + '.front')
    rows = []
    for z in (1.44, 1.34, 1.22):
        rx, ry, cy = self.torso_r(z, 1.04, .004)
        rows.append((Vector((0, cy, z * s)), rx * .42, ry))
    arcloft(P, rows, shirt, math.radians(70), math.radians(110), segs=6)
    blob(P, V(0, -.135, 1.43), (.03 * s, .016 * s, .022 * s), cravat, None, segs=8, rings=5)
    limb(P, V(0, -.142, 1.41), V(0, -.15, 1.33), [(0, .02 * s, .01 * s), (1, .026 * s, .008 * s)], cravat, None, segs=6)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.tails')
    for sx in (1, -1):
        limb(P, V(sx * .06, .12, 1.0), V(sx * .07, .15, .62), [(0, .07 * s, .02 * s), (1, .05 * s, .016 * s)], coat, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}); self.add(g, ob)
    # 망토: 어깨에서 종아리까지 등 뒤로 (앞은 트였다) · 안감은 핏빛
    P = Part(g + '.cloak')
    T = []
    for z, gr in ((1.46, 1.02), (1.4, 1.2), (1.3, 1.32), (1.1, 1.4), (.85, 1.5), (.6, 1.58), (.36, 1.64)):
        rx, ry, cy = self.torso_r(min(z, 1.44), gr, .01)
        T.append((Vector((0, cy + .01 * s, z * s)), rx, ry))
    arcloft(P, T, cloak, math.radians(195), math.radians(345), segs=20)
    T2 = [(c + Vector((0, -.006, 0)), rs - .006, rf - .006) for c, rs, rf in T]
    arcloft(P, T2, lining, math.radians(195), math.radians(345), segs=20)
    ob = finish(P)
    bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.4 * s, 1.47 * s), 'spine': (1 - smooth(co.z, 1.4 * s, 1.47 * s)) * smooth(co.z, .95 * s, 1.15 * s), 'hips': 1 - smooth(co.z, .95 * s, 1.15 * s)}); self.add(g, ob)
    # 목 뒤로 높이 선 깃 (양쪽으로 벌어진 두 날개)
    P = Part(g + '.collar')
    for sx in (1, -1):
        limb(P, V(sx * .06, .06, 1.45), V(sx * .12, .1, 1.66), [(0, .05 * s, .012 * s), (1, .07 * s, .008 * s)], cloak, None, segs=6)
        limb(P, V(sx * .058, .052, 1.45), V(sx * .116, .092, 1.64), [(0, .045 * s, .008 * s), (1, .062 * s, .005 * s)], lining, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': 1.0}, subsurf=0); self.add(g, ob)
    # 뒤로 넘긴 검은 머리 (이마 가운데가 뾰족하게 내려온다)
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .012, 1.636), (R[0] * 1.02, R[1] * 1.03, R[2] * 1.0), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.045 * s and co.z < (1.7 - max(0, .03 - abs(co.x) / s) * 2.2) * s) or co.z < 1.53 * s or (co.z < 1.6 * s and co.y < .03 * s))
    for k in range(5):
        limb(P, V(-.05 + k * .025, -.08, 1.72), V(-.055 + k * .028, .09, 1.62), [(0, .011 * s, .008 * s), (1, .009 * s, .005 * s)], hm, None, segs=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


NEW88 = {'hpriest': hpriest, 'priest': priest, 'priestf': priestf, 'vampire': vampire}
