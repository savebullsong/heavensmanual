"""60차 지옥 8·9층과 떠도는 이들의 3D 몸.
8층 검은 사냥숲: 뿔사냥꾼(hh) · 목 없는 기사(hl) · 층주 펜르자(fz) · 짐승 사육사 루카(lk)
9층 멈춘 시간의 도시: 반복망령(lw) · 시계기사(ck) · 층주 크로벨(cr) · 시간 우체부 템포(tp)
떠도는 이: 반딧불이(ff) — 중죄인 프로그램으로 등롱을 만들어 판다
(그림자늑대 · 오르넬은 bakeanimal.py, 초침충 · 템록은 bakearach.py)"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, rigid, smooth
from dreambodies import rmat, _spine_w, _head_tools, _skirt, _long_hair, arcloft, _interp, gown_w
from bodies59 import _ring, _chain


# ─────────────────────────── 떠도는 이: 반딧불이 ───────────────────────────
def firefly(self, g):
    """반딧불이: 사람처럼 두 발로 걷는 커다란 반딧불이. 검은 껍질 몸 · 주홍 앞가슴 방패 · 등에 접은 날개 껍질,
    허리 뒤로 불룩 튀어나온 연둣빛으로 빛나는 배 마디, 큰 겹눈과 긴 더듬이 · 왼손에 자기가 만든 등롱.
    구역: 껍질 3 · 다리 15 · 앞가슴 7 · 날개 껍질 4 · 빛 12 · 겹눈 6 · 등롱 종이 9 · 등롱 살 13"""
    s, V = self.s, self.V
    shell = rmat('top', .35, .45); leg = rmat('dark', .4, .4); pron = rmat('apron', .45, .3); wing = rmat('bottom', .3, .5)
    glow = rmat('crest', .2, .8); eye = rmat('eye', .1, .8); paper = rmat('gown', .7, .1); frame = rmat('wood', .6, .2)
    sw = _spine_w(s)
    self.legs(g, leg, leg, foot=.8, sole=False)
    self.torso(g, shell, shell, hem=0, grow=.82)
    self.arms(g, leg, 1.98, wide=.72); self.hands(g, leg)
    # 머리: 둥근 검은 머리 + 큰 겹눈 둘 + 입틀 + 뒤로 휜 긴 더듬이
    P = Part(g + '.head')
    hc = V(0, -.01, 1.6)
    blob(P, hc, (.085 * s, .09 * s, .085 * s), shell, None, segs=14, rings=9)
    for sx in (1, -1):
        blob(P, hc + Vector((sx * .062 * s, -.05 * s, .01 * s)), (.045 * s, .042 * s, .052 * s), eye, None, segs=12, rings=8)
        pts = [hc + Vector((sx * .03 * s, -.06 * s, .07 * s)), hc + Vector((sx * .07 * s, -.1 * s, .18 * s)), hc + Vector((sx * .12 * s, -.06 * s, .27 * s)), hc + Vector((sx * .17 * s, .02 * s, .3 * s))]
        for a, b in zip(pts, pts[1:]):
            limb(P, a, b, [(0, .008 * s, .008 * s), (1, .006 * s, .006 * s)], leg, None, segs=5)
        limb(P, hc + Vector((sx * .02 * s, -.08 * s, -.05 * s)), hc + Vector((sx * .03 * s, -.1 * s, -.09 * s)), [(0, .01 * s, .01 * s), (1, .004 * s, .004 * s)], leg, None, segs=5)   # 입틀
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 앞가슴 방패 (어깨를 덮는 주홍 판, 가운데 검은 무늬)
    P = Part(g + '.pron')
    rings = []
    for z in (1.5, 1.43, 1.36):
        rx, ry, cy = self.torso_r(z, 1.18, .012)
        rings.append((Vector((0, cy, z * s)), rx, ry))
    loft(P, [(c, Vector((0, -1, 0)), Vector((1, 0, 0)), a, b) for c, a, b in rings], pron, None, segs=18, caps=(True, False))
    blob(P, V(0, -.11, 1.46), (.03 * s, .012 * s, .04 * s), leg, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 등에 접은 날개 껍질 둘 + 그 아래로 불룩한 빛나는 배 (허리 뒤로 튀어나온다)
    P = Part(g + '.wings')
    for sx in (1, -1):
        limb(P, V(sx * .05, .1, 1.42), V(sx * .06, .2, .98), [(0, .05 * s, .018 * s), (.5, .065 * s, .02 * s), (1, .03 * s, .012 * s)], wing, None, segs=8)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.abdomen')
    segs_ = [(V(0, .16, 1.0), .09, .1), (V(0, .24, .92), .11, .11), (V(0, .31, .84), .115, .11), (V(0, .36, .76), .1, .095), (V(0, .39, .69), .075, .07)]
    for k, (c, rx, rz) in enumerate(segs_):
        blob(P, c, (rx * s, rx * .9 * s, rz * s), glow if k >= 2 else shell, None, segs=12, rings=8)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 왼손의 등롱: 대나무 살 · 누런 종이 · 안에 갇힌 작은 빛들
    from bodies43 import _hold
    def lantern(P, c, d):
        top = c + Vector((0, 0, -.02 * s))
        limb(P, top, top + Vector((0, 0, -.12 * s)), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], frame, None, segs=4)
        lc = top + Vector((0, 0, -.2 * s))
        blob(P, lc, (.06 * s, .06 * s, .08 * s), paper, None, segs=12, rings=8)
        for z in (-.07, .07):
            limb(P, lc + Vector((0, 0, z * s - .006 * s)), lc + Vector((0, 0, z * s + .006 * s)), [(0, .045 * s, .045 * s), (1, .045 * s, .045 * s)], frame, None, segs=10, caps=(True, True))
        for k in range(4):
            a = k / 4 * math.tau
            blob(P, lc + Vector((math.cos(a) * .061 * s, math.sin(a) * .061 * s, (k % 2 - .5) * .04 * s)), (.012 * s, .006 * s, .012 * s), glow, None, segs=6, rings=4)
    _hold(self, g, 'L', 'lantern', lantern)


# ─────────────────────────── 8층 검은 사냥숲 ───────────────────────────
def luka(self, g):
    """짐승 사육사 루카: 낡은 가죽옷의 중년 여자. 얼굴을 가로지른 짐승 발톱 자국 세 줄, 뒤로 질끈 묶은 반백의 머리,
    어깨의 잿빛 털 목도리 · 허리의 주머니와 뼈 호루라기 · 둘둘 감은 채찍. 구역: 가죽 웃옷 3 · 바지 4 · 장화 5 · 털 10 · 흉터 12 · 가죽끈 13 · 채찍 15 · 머리 2"""
    s, V = self.s, self.V
    jack = rmat('top', .8, .15); pants = rmat('bottom', .85, .1); fur = rmat('bandage', .95, .05); scar = rmat('crest', .6, .2)
    strap = rmat('wood', .7, .2); whip = rmat('dark', .6, .2); hm = rmat('hair', .7, .25); bone = rmat('gown', .6, .2)
    sw = _spine_w(s)
    self.legs(g, pants, rmat('shoe', .6, .3), foot=1.02, boot=True)
    self.torso(g, jack, pants, hem=.25, grow=1.04)
    self.head(g)
    self.arms(g, jack, 1.9, cuff=strap, wide=.96); self.hands(g, strap)
    hc0, hs = _head_tools(self)
    # 얼굴의 발톱 자국: 왼뺨에서 이마로 비스듬한 세 줄
    P = Part(g + '.scar')
    for k in range(3):
        a = hs(V(.025 + k * .016, -.098, 1.57 + k * .004)); b = hs(V(.05 + k * .016, -.09, 1.66 + k * .004))
        limb(P, a, b, [(0, .0035 * s, .003 * s), (1, .003 * s, .0025 * s)], scar, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 반백 머리: 머리 덮개 + 뒤로 묶은 짧은 꽁지
    P = Part(g + '.hair')
    blob(P, hs(V(0, .012, 1.64)), (.098 * s, .102 * s, .11 * s), hm, None, segs=14, rings=9, cut=lambda co: co.z < 1.6 * s and co.y < 0)
    limb(P, hs(V(0, .1, 1.62)), hs(V(0, .16, 1.48)), [(0, .028 * s, .028 * s), (.4, .034 * s, .03 * s), (1, .012 * s, .012 * s)], hm, None, segs=8)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 털 목도리
    P = Part(g + '.fur')
    for k in range(12):
        a = k / 12 * math.tau
        blob(P, V(math.cos(a) * .11, math.sin(a) * .09 + .01, 1.43), (.05 * s, .04 * s, .035 * s), fur, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': .4, 'spine': .6}, subsurf=0); self.add(g, ob)
    # 허리띠 · 주머니 · 뼈 호루라기 · 감은 채찍
    P = Part(g + '.belt')
    self.torso_band(P, 1.0, strap, grow=1.12, h=.04, add=.012)
    for sx in (1, -1):
        blob(P, V(sx * .13, -.06, .94), (.035 * s, .025 * s, .04 * s), strap, None, segs=8, rings=5)
    limb(P, V(-.04, -.13, .97), V(-.06, -.13, .9), [(0, .009 * s, .009 * s), (1, .007 * s, .007 * s)], bone, None, segs=5)
    for k in range(3):
        _ring(P, V(.16, .02, .9 - k * .012), (.06 - k * .004) * s, whip, n=12, tube=.012, axis='x')
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def hornhunter(self, g):
    """뿔사냥꾼: 사슴 머리뼈를 투구로 쓴 키 큰 사냥꾼 — 머리뼈 위로 크게 갈라진 뿔, 눈구멍 속 붉은 빛,
    무릎까지 오는 누더기 짐승 가죽 외투(털 깃), 가죽 띠로 감은 팔. 긴 창. 구역: 가죽 외투 3 · 바지 4 · 신 5 · 털 2 · 뼈 10 · 눈빛 12 · 가죽끈 13 · 살 1"""
    s, V = self.s, self.V
    hide = rmat('top', .9, .05); fur = rmat('hair', .95, .05); bone = rmat('bandage', .6, .2); eye = rmat('crest', .15, .85)
    strap = rmat('wood', .7, .2)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .6, .3), foot=1.05, boot=True)
    skirt_w, rad = self.long_body(g, hide, hem=.35, flare=.8, grow=1.06, cuff=strap, sleeve_w=1.0)
    self.head(g, face=False); self.hands(g, strap)
    hc0, hs = _head_tools(self)
    P = Part(g + '.skull')
    blob(P, hs(V(0, -.02, 1.63)), (.085 * s, .1 * s, .09 * s), bone, None, segs=14, rings=9)
    limb(P, hs(V(0, -.08, 1.62)), hs(V(0, -.19, 1.55)), [(0, .052 * s, .05 * s), (.7, .036 * s, .032 * s), (1, .026 * s, .022 * s)], bone, None, segs=10)   # 주둥이 뼈
    for sx in (1, -1):
        blob(P, hs(V(sx * .042, -.085, 1.645)), (.022 * s, .012 * s, .02 * s), rmat('dark', .9, .05), None, segs=8, rings=5)
        blob(P, hs(V(sx * .042, -.093, 1.645)), (.009 * s, .006 * s, .009 * s), eye, None, segs=6, rings=4)
        # 갈라진 큰 뿔: 줄기 + 가지 셋
        b0 = hs(V(sx * .04, .0, 1.7))
        main = [b0, b0 + Vector((sx * .08 * s, .02 * s, .14 * s)), b0 + Vector((sx * .2 * s, .04 * s, .25 * s)), b0 + Vector((sx * .3 * s, .1 * s, .36 * s))]
        for k, (a, b) in enumerate(zip(main, main[1:])):
            r0 = (.022 - k * .005) * s
            limb(P, a, b, [(0, r0, r0), (1, r0 * .8, r0 * .8)], bone, None, segs=6)
        for k, t in enumerate((.35, .6, .85)):
            q = main[1] + (main[3] - main[1]) * t
            limb(P, q, q + Vector((sx * .02 * s, -.08 * s, .1 * s + k * .02 * s)), [(0, .011 * s, .011 * s), (1, .003 * s, .003 * s)], bone, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.mantle')   # 어깨의 털 깃
    for k in range(14):
        a = k / 14 * math.tau
        blob(P, V(math.cos(a) * .15, math.sin(a) * .11 + .02, 1.42 - abs(math.sin(a)) * .02), (.055 * s, .045 * s, .05 * s), fur, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': .3, 'spine': .7}, subsurf=0); self.add(g, ob)


def headless(self, g):
    """목 없는 기사: 검게 그을린 판금 갑옷의 기사 — 목 자리는 텅 비었고 그 속에서 잿불이 피어오른다.
    등 뒤로 찢긴 핏빛 망토, 허리에 매단 자기 투구. 대검. 구역: 판금 14 · 이음 15 · 망토 3 · 불씨 12 · 사슬 9 · 바지 4"""
    s, V = self.s, self.V
    plate = rmat('metal', .5, .55, .8); dark = rmat('dark', .7, .3); cape = rmat('top', .9, .05); ember = rmat('crest', .2, .85)
    mail = rmat('gown', .45, .6, .85)
    sw = _spine_w(s)
    self.legs(g, plate, plate, foot=1.1, boot=True)
    self.torso(g, plate, plate, hem=0, grow=1.12)
    self.arms(g, plate, 1.95, cuff=True, wide=.97); self.hands(g, plate)
    # 목 자리: 갑옷 깃만 둥글게 · 속은 검고 불씨가 솟는다 (머리는 없다)
    P = Part(g + '.gorget')
    limb(P, V(0, .0, 1.4), V(0, .0, 1.5), [(0, .1 * s, .095 * s), (1, .085 * s, .08 * s)], plate, None, segs=16, caps=(False, False))
    blob(P, V(0, .0, 1.47), (.075 * s, .07 * s, .02 * s), dark, None, segs=12, rings=6)
    rnd = random.Random(81)
    for k in range(7):
        c = V(rnd.uniform(-.04, .04), rnd.uniform(-.03, .03), 1.5 + k * .03)
        blob(P, c, ((.02 - k * .002) * s, (.02 - k * .002) * s, .02 * s), ember, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': .5, 'spine': .5}, subsurf=0); self.add(g, ob)
    for k, sx in (('L', 1), ('R', -1)):   # 둥근 견갑
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.pauldron.{k}')
        blob(P, sh + Vector((sx * .02 * s, 0, .03 * s)), (.09 * s, .1 * s, .06 * s), plate, None, segs=12, rings=8, cut=lambda co, z=sh.z: co.z < z - .01 * s)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .6, 'spine': .4}, subsurf=0); self.add(g, ob)
    # 찢긴 망토 (어깨에서 종아리까지, 끝이 들쭉날쭉)
    P = Part(g + '.cape')
    rings = []
    for z, w in ((1.42, .17), (1.2, .2), (.9, .22), (.6, .23), (.4, .22)):
        rings.append((V(0, .12 + (1.42 - z) * .06, z), w * s, .05 * s))
    arcloft(P, rings, cape, -math.pi / 2 - 1.1, -math.pi / 2 + 1.1, segs=12)
    for k in range(6):
        x = -.18 + k * .07
        limb(P, V(x, .17, .42), V(x + .01, .19, .3 - (k % 2) * .06), [(0, .03 * s, .01 * s), (1, .006 * s, .004 * s)], cape, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': smooth(co.z, .9 * s, 1.3 * s), 'hips': 1 - smooth(co.z, .9 * s, 1.3 * s)}, subsurf=0); self.add(g, ob)
    # 허리 사슬띠 + 매단 투구 (왼쪽 엉덩이)
    P = Part(g + '.helm')
    self.torso_band(P, 1.0, mail, grow=1.14, h=.03, add=.012)
    hcn = V(.17, -.02, .86)
    blob(P, hcn, (.07 * s, .08 * s, .085 * s), plate, None, segs=12, rings=8)
    limb(P, hcn + Vector((-.07 * s, -.05 * s, .01 * s)), hcn + Vector((.0, -.08 * s, .012 * s)), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], dark, None, segs=3)
    limb(P, hcn + Vector((0, 0, .08 * s)), V(.15, -.02, .98), [(0, .006 * s, .006 * s), (1, .006 * s, .006 * s)], mail, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def fenrza(self, g):
    """층주 펜르자, 사냥의 여왕: 큰 늑대 머리 가죽을 통째로 뒤집어쓴 키 큰 여자 — 이마 위로 늑대 주둥이와 이빨, 빛나는 늑대 눈,
    등 뒤로 늘어진 늑대 가죽(꼬리까지), 은빛 땋은 머리, 얼굴의 붉은 칠, 뼈 목걸이, 발목까지 오는 검은 가죽 외투. 긴 창.
    구역: 외투 3 · 바지 4 · 신 5 · 늑대 털 10 · 이빨·뼈 9 · 눈빛 12 · 칠 7 · 머리 2 · 가죽끈 13 · 살 1"""
    s, V = self.s, self.V
    coat = rmat('top', .75, .15); pelt = rmat('bandage', .95, .05); tooth = rmat('gown', .5, .3); eye = rmat('crest', .15, .85)
    paint = rmat('apron', .6, .2); hm = rmat('hair', .5, .5); strap = rmat('wood', .7, .2)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .55, .35), foot=1.0, boot=True)
    skirt_w, rad = self.long_body(g, coat, hem=.12, flare=.9, grow=1.06, cuff=pelt, sleeve_w=.98)
    self.head(g); self.hands(g, strap)
    hc0, hs = _head_tools(self)
    P = Part(g + '.paint')
    for sx in (1, -1):
        limb(P, hs(V(sx * .02, -.1, 1.6)), hs(V(sx * .075, -.075, 1.58)), [(0, .006 * s, .004 * s), (1, .004 * s, .003 * s)], paint, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 은빛 땋은 머리 둘 (어깨 앞으로)
    P = Part(g + '.braids')
    for sx in (1, -1):
        for k in range(7):
            blob(P, hs(V(sx * .085, -.03, 1.56 - k * .055)), (.022 * s, .02 * s, .03 * s), hm, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.42 * s, 1.55 * s), 'spine': 1 - smooth(co.z, 1.42 * s, 1.55 * s)}, subsurf=0); self.add(g, ob)
    # 늑대 머리 가죽: 머리를 덮는 늑대 머리 + 이마 위로 튀어나온 주둥이와 이빨 + 귀 + 눈
    P = Part(g + '.wolfhead')
    wc = hs(V(0, .0, 1.68))
    blob(P, wc, (.115 * s, .13 * s, .1 * s), pelt, None, segs=16, rings=10, cut=lambda co, z=wc.z: co.z < z - .04 * s and co.y < 0)
    sn0, sn1 = wc + Vector((0, -.1 * s, .02 * s)), wc + Vector((0, -.25 * s, -.01 * s))
    limb(P, sn0, sn1, [(0, .06 * s, .055 * s), (.7, .042 * s, .04 * s), (1, .03 * s, .028 * s)], pelt, None, segs=10)
    blob(P, sn1 + Vector((0, -.008 * s, .012 * s)), (.016 * s, .012 * s, .012 * s), rmat('dark', .5, .3), None, segs=6, rings=4)
    for k in range(5):   # 윗니 (이마 앞에 늘어선 송곳니)
        x = (-.03 + k * .015) * s
        limb(P, sn0 + (sn1 - sn0) * (.3 + k * .12) + Vector((x * .3, 0, -.03 * s)), sn0 + (sn1 - sn0) * (.3 + k * .12) + Vector((x * .3, 0, -.06 * s)), [(0, .006 * s, .006 * s), (1, .001 * s, .001 * s)], tooth, None, segs=4)
    for sx in (1, -1):
        blob(P, wc + Vector((sx * .05 * s, -.12 * s, .05 * s)), (.012 * s, .01 * s, .01 * s), eye, None, segs=6, rings=4)
        e0 = wc + Vector((sx * .07 * s, .0, .07 * s))
        limb(P, e0, e0 + Vector((sx * .03 * s, .01 * s, .1 * s)), [(0, .03 * s, .015 * s), (1, .004 * s, .003 * s)], pelt, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 등 뒤로 늘어진 늑대 가죽 (앞다리 가죽은 어깨에, 꼬리는 무릎까지)
    P = Part(g + '.pelt')
    rings = [(V(0, .1, 1.5), .13 * s, .06 * s), (V(0, .15, 1.25), .16 * s, .06 * s), (V(0, .18, 1.0), .15 * s, .055 * s), (V(0, .2, .8), .1 * s, .05 * s)]
    arcloft(P, rings, pelt, -math.pi / 2 - 1.2, -math.pi / 2 + 1.2, segs=10)
    limb(P, V(0, .2, .8), V(.02, .24, .42), [(0, .05 * s, .04 * s), (.5, .045 * s, .04 * s), (1, .015 * s, .012 * s)], pelt, None, segs=8)
    for sx in (1, -1):
        limb(P, V(sx * .14, .02, 1.42), V(sx * .16, -.08, 1.2), [(0, .035 * s, .025 * s), (1, .02 * s, .015 * s)], pelt, None, segs=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': smooth(co.z, .9 * s, 1.3 * s), 'hips': 1 - smooth(co.z, .9 * s, 1.3 * s)}, subsurf=0); self.add(g, ob)
    # 뼈 목걸이
    P = Part(g + '.bones')
    for k in range(9):
        a = math.radians(200 + k * 17.5)
        c = V(math.cos(a) * .11, math.sin(a) * .1 - .01, 1.38 - math.sin(math.radians(k * 20)) * .05)
        limb(P, c, c + Vector((0, -.01 * s, -.04 * s)), [(0, .009 * s, .009 * s), (1, .003 * s, .003 * s)], tooth, None, segs=4)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)


# ─────────────────────────── 9층 멈춘 시간의 도시 ───────────────────────────
def tempo(self, g):
    """시간 우체부 템포: 낡은 우체부 제복의 소년 (나이를 먹지 않는다). 짙은 남색 제복 · 놋쇠 단추 · 챙 달린 모자와 우체국 휘장,
    몸에 비스듬히 멘 큰 가죽 가방(편지 몇 장이 삐져나왔다) · 가슴의 회중시계 줄. 구역: 제복 3 · 바지 4 · 신 5 · 놋쇠 12 · 가방 13 · 편지 9 · 모자 15 · 머리 2 · 살 1"""
    s, V = self.s, self.V
    uni = rmat('top', .75, .12); brass = rmat('crest', .3, .75, .8); bag = rmat('wood', .6, .25); paper = rmat('gown', .8, .1)
    cap = rmat('dark', .7, .15); hm = rmat('hair', .55, .4)
    sw = _spine_w(s)
    self.legs(g, rmat('bottom', .8, .12), rmat('shoe', .5, .4), foot=.95)
    self.torso(g, uni, uni, hem=.3)
    self.head(g)
    self.arms(g, uni, 1.92, cuff=True, wide=.95); self.hands(g)
    hc0, hs = _head_tools(self)
    P = Part(g + '.cap')   # 둥근 모자 · 앞챙 · 휘장
    top = hs(V(0, .0, 1.7))
    blob(P, top, (.1 * s, .105 * s, .05 * s), cap, None, segs=16, rings=8)
    limb(P, top + Vector((0, 0, -.035 * s)), top + Vector((0, 0, -.005 * s)), [(0, .1 * s, .105 * s), (1, .1 * s, .105 * s)], cap, None, segs=16, caps=(False, False))
    blob(P, top + Vector((0, -.1 * s, -.04 * s)), (.07 * s, .05 * s, .008 * s), cap, None, segs=10, rings=5)
    blob(P, top + Vector((0, -.1 * s, -.0 * s)), (.016 * s, .006 * s, .016 * s), brass, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.hair')
    blob(P, hs(V(0, .02, 1.6)), (.096 * s, .095 * s, .09 * s), hm, None, segs=12, rings=8, cut=lambda co: co.y < -.03 * s)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.uniform')
    for k in range(4):
        blob(P, V(.03, -.135 + k * .002, 1.36 - k * .08), (.009 * s, .005 * s, .009 * s), brass, None, segs=6, rings=4)
    limb(P, V(-.02, -.13, 1.26), V(-.09, -.12, 1.2), [(0, .003 * s, .003 * s), (1, .003 * s, .003 * s)], brass, None, segs=3)   # 회중시계 줄
    blob(P, V(-.095, -.12, 1.18), (.02 * s, .008 * s, .02 * s), brass, None, segs=8, rings=5)
    # 비스듬한 가방끈 (오른 어깨 → 왼 허리)
    a, b = V(-.12, -.06, 1.44), V(.15, -.08, .98)
    limb(P, a, (a + b) / 2 + Vector((0, -.07 * s, 0)), [(0, .012 * s, .004 * s), (1, .012 * s, .004 * s)], bag, None, segs=4)
    limb(P, (a + b) / 2 + Vector((0, -.07 * s, 0)), b, [(0, .012 * s, .004 * s), (1, .012 * s, .004 * s)], bag, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    P = Part(g + '.bag')
    bc = V(.17, -.02, .94)
    blob(P, bc, (.035 * s, .1 * s, .08 * s), bag, None, segs=10, rings=6)
    for k in range(3):
        limb(P, bc + Vector((0, (-.04 + k * .03) * s, .06 * s)), bc + Vector((0, (-.04 + k * .03) * s, .1 * s)), [(0, .004 * s, .012 * s), (1, .004 * s, .012 * s)], paper, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def loopwraith(self, g):
    """반복망령: 같은 순간을 영원히 되풀이하는 망령 — 바닥까지 끌리는 잿빛 두건 옷(다리가 없다), 두건 속 얼굴 대신 멈춘 시계판,
    가슴에 박힌 모래시계, 몸을 칭칭 감은 회중시계 사슬. 구역: 옷 3 · 옷자락 4 · 시계판 12 · 바늘 15 · 유리 9 · 모래 7 · 사슬 14"""
    s, V = self.s, self.V
    robe = rmat('top', .9, .05); dial = rmat('crest', .3, .6); hand = rmat('dark', .5, .2); glass = rmat('gown', .05, .9, .2)
    sand = rmat('apron', .7, .1); chain = rmat('metal', .35, .7, .85)
    self.legs(g, robe, robe, foot=.7, sole=False)
    skirt_w, rad = self.long_body(g, robe, hem=.02, flare=1.0, grow=1.04, cuff=robe, sleeve_w=1.08)
    self.head(g, face=False); self.hands(g, rmat('skin', .6, .2))
    hc0, hs = _head_tools(self)
    P = Part(g + '.hood')   # 깊은 두건 + 그 속 시계판
    blob(P, hs(V(0, .01, 1.64)), (.12 * s, .13 * s, .13 * s), robe, None, segs=16, rings=10, cut=lambda co: co.y < -.07 * s and co.z < 1.72 * s and co.z > 1.5 * s)
    dc = hs(V(0, -.118, 1.615))
    limb(P, dc + Vector((0, .006 * s, 0)), dc + Vector((0, -.004 * s, 0)), [(0, .07 * s, .07 * s), (1, .07 * s, .07 * s)], dial, None, segs=18, caps=(True, True))
    for k in range(12):
        a = k / 12 * math.tau
        blob(P, dc + Vector((math.cos(a) * .055 * s, -.006 * s, math.sin(a) * .055 * s)), (.006 * s, .003 * s, .006 * s), hand, None, segs=4, rings=3)
    limb(P, dc + Vector((0, -.008 * s, 0)), dc + Vector((.0, -.008 * s, .045 * s)), [(0, .004 * s, .004 * s), (1, .003 * s, .003 * s)], hand, None, segs=3)
    limb(P, dc + Vector((0, -.008 * s, 0)), dc + Vector((.032 * s, -.008 * s, -.012 * s)), [(0, .004 * s, .004 * s), (1, .003 * s, .003 * s)], hand, None, segs=3)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.glass')   # 가슴의 모래시계 (위가 빈 · 아래에 쌓인 모래)
    hc = V(0, -.15, 1.24)
    blob(P, hc + Vector((0, 0, .05 * s)), (.04 * s, .03 * s, .05 * s), glass, None, segs=10, rings=6)
    blob(P, hc + Vector((0, 0, -.05 * s)), (.04 * s, .03 * s, .05 * s), glass, None, segs=10, rings=6)
    blob(P, hc + Vector((0, -.004 * s, -.06 * s)), (.032 * s, .024 * s, .03 * s), sand, None, segs=8, rings=5)
    for z in (.1, -.1):
        limb(P, hc + Vector((0, 0, z * s - .006 * s)), hc + Vector((0, 0, z * s + .006 * s)), [(0, .05 * s, .04 * s), (1, .05 * s, .04 * s)], chain, None, segs=10, caps=(True, True))
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    P = Part(g + '.chains')   # 몸을 감은 시계 사슬 (나선) · 끝에 매달린 회중시계 셋
    pts = []
    for k in range(40):
        t = k / 39
        a = t * math.tau * 2.3
        z = 1.42 - t * .9
        rx, ry, cy = self.torso_r(min(1.42, max(.9, z)), 1.2, .02)
        r_ = max(rx, .12 * s) * (1.0 if z > .9 else 1.2)
        pts.append(Vector((math.cos(a) * r_, cy + math.sin(a) * r_ * .8, z * s)))
    for a, b in zip(pts, pts[1:]):
        limb(P, a, b, [(0, .006 * s, .006 * s), (1, .006 * s, .006 * s)], chain, None, segs=4)
    for k, pi in enumerate((12, 25, 39)):
        c = pts[pi] + Vector((0, 0, -.05 * s))
        limb(P, pts[pi], c, [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], chain, None, segs=3)
        limb(P, c + Vector((0, .004 * s, 0)), c + Vector((0, -.004 * s, 0)), [(0, .026 * s, .026 * s), (1, .026 * s, .026 * s)], dial, None, segs=10, caps=(True, True))
    ob = finish(P); bind(ob, self.arm, lambda co: skirt_w(co) if co.z < 1.0 * s else _spine_w(s)(co), subsurf=0); self.add(g, ob)


def clockknight(self, g):
    """시계기사: 놋쇠 판금 기사 — 가슴판 한가운데 커다란 시계판(바늘은 멈췄다), 어깨엔 맞물린 톱니바퀴, 종 모양 투구의 가는 눈틈,
    허리에서 다리 사이로 늘어진 시계추. 큰 망치. 구역: 놋쇠 14 · 톱니 12 · 시계판 9 · 바늘·속옷 15 · 망토 3 · 바지 4"""
    s, V = self.s, self.V
    brass = rmat('metal', .4, .7, .85); gear = rmat('crest', .35, .75, .85); face = rmat('gown', .6, .15); dark = rmat('dark', .6, .3)
    cape = rmat('top', .85, .08)
    self.legs(g, brass, brass, foot=1.1, boot=True)
    self.torso(g, brass, brass, hem=0, grow=1.1)
    self.arms(g, brass, 1.95, cuff=True, wide=.97); self.hands(g, brass)
    self.head(g, face=False)
    hc0, hs = _head_tools(self)
    P = Part(g + '.helm')   # 종 모양 투구 + 눈틈 + 꼭대기 고리
    hcen = hs(V(0, .0, 1.63))
    loft(P, [(hcen + Vector((0, 0, -.09 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .12 * s, .12 * s), (hcen + Vector((0, 0, .0)), Vector((0, -1, 0)), Vector((1, 0, 0)), .1 * s, .1 * s),
             (hcen + Vector((0, 0, .08 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .075 * s, .075 * s), (hcen + Vector((0, 0, .13 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .03 * s, .03 * s)], brass, None, segs=18, caps=(True, True))
    limb(P, hcen + Vector((-.07 * s, -.098 * s, .0)), hcen + Vector((.07 * s, -.098 * s, .0)), [(0, .006 * s, .006 * s), (1, .006 * s, .006 * s)], dark, None, segs=4)
    _ring(P, hcen + Vector((0, 0, .16 * s)), .025 * s, brass, n=10, tube=.006, axis='x')
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.dial')   # 가슴 시계판
    dc = V(0, -.165, 1.25)
    limb(P, dc + Vector((0, .01 * s, 0)), dc + Vector((0, -.006 * s, 0)), [(0, .095 * s, .095 * s), (1, .09 * s, .09 * s)], gear, None, segs=20, caps=(True, True))
    limb(P, dc + Vector((0, -.004 * s, 0)), dc + Vector((0, -.01 * s, 0)), [(0, .08 * s, .08 * s), (1, .08 * s, .08 * s)], face, None, segs=20, caps=(True, True))
    for k in range(12):
        a = k / 12 * math.tau
        blob(P, dc + Vector((math.cos(a) * .066 * s, -.012 * s, math.sin(a) * .066 * s)), (.006 * s, .003 * s, .006 * s), dark, None, segs=4, rings=3)
    limb(P, dc + Vector((0, -.014 * s, 0)), dc + Vector((-.01 * s, -.014 * s, .06 * s)), [(0, .006 * s, .006 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
    limb(P, dc + Vector((0, -.014 * s, 0)), dc + Vector((.045 * s, -.014 * s, .02 * s)), [(0, .006 * s, .006 * s), (1, .003 * s, .003 * s)], dark, None, segs=3)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    for k, sx in (('L', 1), ('R', -1)):   # 어깨의 톱니바퀴 둘
        sh = self.bones['upper_arm.' + k][0]
        P = Part(f'{g}.gear.{k}')
        c = sh + Vector((sx * .03 * s, 0, .05 * s))
        limb(P, c + Vector((-sx * .01 * s, 0, 0)), c + Vector((sx * .015 * s, 0, 0)), [(0, .085 * s, .085 * s), (1, .085 * s, .085 * s)], gear, None, segs=20, caps=(True, True))
        for t in range(10):
            a = t / 10 * math.tau
            blob(P, c + Vector((sx * .003 * s, math.cos(a) * .095 * s, math.sin(a) * .095 * s)), (.014 * s, .016 * s, .016 * s), gear, None, segs=4, rings=3)
        blob(P, c + Vector((sx * .02 * s, 0, 0)), (.012 * s, .025 * s, .025 * s), dark, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, lambda co, k=k: {'upper_arm.' + k: .55, 'spine': .45}, subsurf=0); self.add(g, ob)
    P = Part(g + '.pendulum')   # 허리에서 다리 사이로 늘어진 시계추
    self.torso_band(P, 1.0, dark, grow=1.13, h=.03, add=.012)
    p0 = V(0, -.13, .98)
    limb(P, p0, p0 + Vector((0, -.01 * s, -.42 * s)), [(0, .008 * s, .008 * s), (1, .008 * s, .008 * s)], brass, None, segs=4)
    limb(P, p0 + Vector((0, -.006 * s, -.44 * s)), p0 + Vector((0, -.02 * s, -.44 * s)), [(0, .05 * s, .05 * s), (1, .05 * s, .05 * s)], gear, None, segs=14, caps=(True, True))
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)


def crovel(self, g):
    """층주 크로벨, 멈춘 시간의 영주: 깡마르고 키 큰 귀족 — 발목까지 오는 검보랏빛 외투(금실 톱니 무늬 · 높은 깃),
    머리 뒤로 후광처럼 선 거대한 시계판 고리(숫자 열둘 · 멈춘 바늘 둘), 길게 늘어진 잿빛 머리, 허리의 작은 모래시계들.
    구역: 외투 3 · 바지 4 · 신 5 · 금실 12 · 시계 고리 14 · 숫자·바늘 15 · 유리 9 · 모래 7 · 머리 2 · 살 1"""
    s, V = self.s, self.V
    coat = rmat('top', .7, .2); gold = rmat('crest', .3, .75, .85); ring_m = rmat('metal', .35, .7, .85); dark = rmat('dark', .5, .3)
    glass = rmat('gown', .05, .9, .2); sand = rmat('apron', .7, .1); hm = rmat('hair', .5, .45)
    self.legs(g, rmat('bottom', .8, .15), rmat('shoe', .4, .5), foot=1.0, boot=True)
    skirt_w, rad = self.long_body(g, coat, hem=.05, flare=.95, grow=1.05, cuff=gold, sleeve_w=1.0)
    self.head(g); self.hands(g, rmat('skin', .6, .2))
    hc0, hs = _head_tools(self)
    _long_hair(self, g, hm, 1.2, front=False, width=.92)
    P = Part(g + '.collar')   # 높이 선 깃
    arcloft(P, [(V(0, .0, 1.4), .11 * s, .1 * s), (V(0, .02, 1.58), .14 * s, .12 * s)], coat, -math.pi / 2 - 1.9, -math.pi / 2 + 1.9, segs=14)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': .5, 'spine': .5}, subsurf=0); self.add(g, ob)
    P = Part(g + '.halo')   # 머리 뒤 시계판 고리
    hc = hs(V(0, .12, 1.66))
    R = .26 * s
    for k in range(32):
        a0, a1 = k / 32 * math.tau, (k + 1) / 32 * math.tau
        limb(P, hc + Vector((math.cos(a0) * R, 0, math.sin(a0) * R)), hc + Vector((math.cos(a1) * R, 0, math.sin(a1) * R)), [(0, .016 * s, .01 * s), (1, .016 * s, .01 * s)], ring_m, None, segs=4, caps=(False, False))
    for k in range(12):
        a = k / 12 * math.tau
        blob(P, hc + Vector((math.cos(a) * (R - .035 * s), -.004 * s, math.sin(a) * (R - .035 * s))), (.012 * s, .006 * s, .016 * s), dark, None, segs=4, rings=3)
    limb(P, hc, hc + Vector((-.03 * s, 0, .2 * s)), [(0, .012 * s, .008 * s), (1, .004 * s, .003 * s)], ring_m, None, segs=4)
    limb(P, hc, hc + Vector((.13 * s, 0, .05 * s)), [(0, .012 * s, .008 * s), (1, .004 * s, .003 * s)], ring_m, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    P = Part(g + '.trim')   # 외투 앞섶의 금실 톱니 무늬 · 허리의 모래시계 셋
    for z in (1.35, 1.2, 1.05, .85, .65, .45):
        rx, ry, cy = self.torso_r(min(1.42, max(.95, z)), 1.14, .01)
        c = Vector((0, cy - ry - .004 * s, z * s))
        for k in range(8):
            a = k / 8 * math.tau
            blob(P, c + Vector((math.cos(a) * .022 * s, 0, math.sin(a) * .022 * s)), (.006 * s, .003 * s, .006 * s), gold, None, segs=4, rings=3)
    self.torso_band(P, 1.0, gold, grow=1.12, h=.03, add=.012)
    for k, x in enumerate((-.12, .0, .12)):
        hcn = V(x, -.14 + abs(x) * .3, .9)
        blob(P, hcn + Vector((0, 0, .025 * s)), (.018 * s, .014 * s, .025 * s), glass, None, segs=8, rings=5)
        blob(P, hcn + Vector((0, 0, -.025 * s)), (.018 * s, .014 * s, .025 * s), glass, None, segs=8, rings=5)
        blob(P, hcn + Vector((0, 0, (-.03 if k != 1 else .02) * s)), (.013 * s, .01 * s, .014 * s), sand, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: skirt_w(co) if co.z < 1.0 * s else _spine_w(s)(co), subsurf=0); self.add(g, ob)


NEW60 = {'firefly': firefly, 'luka': luka, 'tempo': tempo, 'hornhunter': hornhunter, 'headless': headless, 'fenrza': fenrza,
         'loopwraith': loopwraith, 'clockknight': clockknight, 'crovel': crovel}
