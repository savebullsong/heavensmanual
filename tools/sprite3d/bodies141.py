"""141차 지옥 12층 법관 문지방 하르덴 — 전용 몸 (사용자 그림: 검은 머리 · 개의 귀 · 작은 검은 뿔 · 금빛 눈 · 금실 덩굴 무늬를 두른 검은 법복).
키 크고 마른 젊은 남자. 발목까지 오는 검은 법복(세운 깃 · 앞섶과 소맷부리 · 자락 끝에 금실 테), 가슴께 V자로 흰 셔츠가 보이고
금 사슬 끝에 작은 십자 펜던트. 숱 많고 헝클어진 검은 머리가 이마와 목덜미를 덮고, 정수리 양옆으로 선 개의 귀(안쪽은 붉은 살빛),
관자놀이 위로 뒤로 휜 작은 검은 뿔. 법복 등 뒤 트인 틈으로 늘어진 검은 개 꼬리 (작은 도트에서도 개로 읽히게). 손에는 봉인 지팡이.
구역: 살 1 · 머리 2 · 법복 3 · 바지 4 · 장화 5 · 눈 6 · 귀 안 7 · 셔츠 9 · 귀 · 꼬리 털 10 · 금실 테 12 · 뿔 13 · 금 사슬 · 십자 14 · 검정 15"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, finish, bind, smooth, autow
from dreambodies import rmat, _spine_w, arcloft, _head_tools


def harden(self, g):
    s, V = self.s, self.V
    robe = rmat('top', .78, .14); pants = rmat('bottom', .85, .1); boot = rmat('shoe', .38, .55)
    shirt = rmat('gown', .7, .15); fur = rmat('bandage', .95, .04); inner = rmat('apron', .7, .2)
    gold = rmat('crest', .3, .75, .8); chain = rmat('metal', .25, .7, .6); horn = rmat('wood', .32, .6)
    hm = rmat('hair', .5, .45); dark = rmat('dark', .55, .25)
    sw = _spine_w(s)
    rnd = random.Random(141)
    self.legs(g, pants, boot, foot=1.0, boot=True)
    skirt_w, rad = self.long_body(g, robe, hem=.1, flare=.75, grow=1.08, cuff=gold, sleeve_w=1.04)
    self.head(g); self.hands(g)

    def front(z, x=0.0, add=.004):
        """법복 앞면 위의 한 점 (몸통 · 자락 표면을 따라)"""
        if z >= 1.02:
            rx, ry, cy = self.torso_r(z, 1.08, .0)
            k = max(0.0, 1 - (x * s / rx) ** 2) ** .5 if rx else 1
            return Vector((x * s, cy - ry * k - add * s, z * s))
        rxs, rys = rad(z)
        rx, ry = rxs * s * self.bw + .022, rys * s + .026
        k = max(0.0, 1 - (x * s / rx) ** 2) ** .5
        return Vector((x * s, .005 * s - ry * k - add * s, z * s))

    # 가슴의 흰 셔츠 V (깃 아래부터 명치까지 좁아진다) · 금실 테 두 줄이 V 를 따라 내려와 자락 끝까지 곧게
    P = Part(g + '.vest')
    for n in range(12):
        z0 = 1.435 - n * .016
        w0 = .052 * (1 - n / 12) + .004
        limb(P, front(z0, -w0, .002), front(z0, w0, .002), [(0, .004 * s, .013 * s), (1, .004 * s, .013 * s)], shirt, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    for part, zs, wfn in (('trimT', [1.44, 1.38, 1.32, 1.26, 1.2, 1.12, 1.04], sw), ('trimS', [1.04, .94, .82, .7, .58, .46, .34, .22, .12], skirt_w)):
        P = Part(g + '.' + part)
        for sx in (1, -1):
            pts = []
            for z in zs:
                xo = (.052 * max(0, (z - 1.22) / .22) + .012) * sx if z > 1.0 else .012 * sx
                pts.append(front(z, xo, .006))
            for a, b in zip(pts, pts[1:]):
                limb(P, a, b, [(0, .011 * s, .004 * s), (1, .011 * s, .004 * s)], gold, None, segs=4)
        # 덩굴 무늬: 테 곁에 금실 점 · 짧은 휘감김
        for z in zs[1:-1]:
            for sx in (1, -1):
                xo = ((.052 * max(0, (z - 1.22) / .22) + .012) + .03) * sx if z > 1.0 else .045 * sx
                c = front(z + rnd.uniform(-.02, .02), xo, .006)
                blob(P, c, (.008 * s, .004 * s, .012 * s), gold, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, wfn, subsurf=0); self.add(g, ob)
    # 자락 끝 금실 테 (발목 높이 둘레)
    P = Part(g + '.hem')
    rxs, rys = rad(.12)
    rings = [(V(0, .005, z), rxs * s * self.bw + .026, rys * s + .03) for z in (.1, .135)]
    arcloft(P, rings, gold, -math.pi, math.pi, segs=22)
    ob = finish(P); bind(ob, self.arm, skirt_w, subsurf=0); self.add(g, ob)
    # 세운 깃: 목을 두르고 위로 벌어진다 (앞은 트였다) · 위 테는 금실
    P = Part(g + '.collar')
    rings = [(V(0, .012, 1.425), .088 * s, .082 * s), (V(0, .014, 1.49), .094 * s, .088 * s), (V(0, .018, 1.56), .108 * s, .1 * s)]
    arcloft(P, rings, robe, math.radians(116), math.radians(424), segs=18)
    arcloft(P, [(V(0, .018, 1.555), .11 * s, .102 * s), (V(0, .018, 1.572), .112 * s, .104 * s)], gold, math.radians(116), math.radians(424), segs=18)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.44 * s, 1.52 * s), 'spine': 1 - smooth(co.z, 1.44 * s, 1.52 * s)}, subsurf=0); self.add(g, ob)
    # 금 사슬과 작은 십자 펜던트
    P = Part(g + '.cross')
    pts = [front(1.43, -.045, .012), front(1.37, -.022, .014), front(1.33, 0, .016), front(1.37, .022, .014), front(1.43, .045, .012)]
    for a, b in zip(pts, pts[1:]):
        limb(P, a, b, [(0, .0035 * s, .0035 * s), (1, .0035 * s, .0035 * s)], chain, None, segs=4)
    c = front(1.3, 0, .02)
    limb(P, c + Vector((0, 0, .026 * s)), c - Vector((0, 0, .03 * s)), [(0, .006 * s, .004 * s), (1, .006 * s, .004 * s)], chain, None, segs=4)
    limb(P, c + Vector((-.016 * s, 0, .008 * s)), c + Vector((.016 * s, 0, .008 * s)), [(0, .006 * s, .004 * s), (1, .006 * s, .004 * s)], chain, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)
    # 개 꼬리: 법복 등 뒤 트인 틈에서 나와 아래로 늘어진 숱 많은 검은 꼬리 (끝이 살짝 들린다)
    P = Part(g + '.tail')
    t0, t1, t2, t3 = V(0, .17, .95), V(.01, .27, .8), V(.02, .31, .6), V(.0, .33, .44)
    limb(P, t0, t1, [(0, .03 * s, .03 * s), (1, .05 * s, .048 * s)], fur, None, segs=10)
    limb(P, t1, t2, [(0, .05 * s, .048 * s), (1, .058 * s, .052 * s)], fur, None, segs=10)
    limb(P, t2, t3, [(0, .058 * s, .052 * s), (.6, .04 * s, .036 * s), (1, .012 * s, .012 * s)], fur, None, segs=10)
    for n in range(10):   # 털 뭉치
        t = rnd.uniform(.15, .95); a, b = (t0, t1) if t < .3 else (t1, t2) if t < .7 else (t2, t3)
        c = a + (b - a) * rnd.uniform(0, 1)
        blob(P, c + Vector((rnd.uniform(-.03, .03) * s, rnd.uniform(0, .02) * s, 0)), (.026 * s, .022 * s, .03 * s), fur, None, segs=7, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)
    # 머리: 숱 많고 헝클어진 검은 머리 — 이마를 덮는 앞머리 가닥 · 귀 옆과 목덜미로 흐트러져 내려온다
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .01, 1.638), (R[0] * 1.08, R[1] * 1.06, R[2] * 1.03), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.03 * s and co.z < 1.69 * s) or co.z < 1.52 * s or (co.z < 1.575 * s and co.y < .02 * s))
    for n in range(9):   # 앞머리: 이마 위에서 눈썹께까지 갈라져 내려오는 뾰족한 가닥
        x = -.07 + n * .0175
        a = V(x * .9, -.07, 1.735)
        b = V(x * 1.05 + rnd.uniform(-.008, .008), -.108, 1.655 - abs(x) * .3 + rnd.uniform(-.012, .006))
        limb(P, a, b, [(0, .02 * s, .014 * s), (1, .004 * s, .003 * s)], hm, None, segs=5)
    for n in range(16):   # 옆 · 뒤: 바깥으로 뻗친 가닥
        u = math.radians(-40 + n * (260 / 15))
        ca, sa = math.cos(u), math.sin(u)
        base = V(ca * .1, .012 + sa * .1, 1.66)
        tip = V(ca * .128, .02 + sa * .13, 1.53 + rnd.uniform(-.02, .02) - (.04 if sa > .5 else 0))
        if sa < -.4: continue
        limb(P, base, tip, [(0, .026 * s, .02 * s), (1, .005 * s, .004 * s)], hm, None, segs=5)
    for n in range(7):   # 정수리의 결
        a = -1.2 + n * .4
        blob(P, V(math.sin(a) * .065, -.01 + math.cos(a) * .03, 1.75), (.03 * s, .028 * s, .022 * s), hm, None, segs=8, rings=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 개의 귀 (정수리 양옆으로 쫑긋 · 안쪽 붉은 살빛) · 작은 검은 뿔 (관자놀이 위에서 뒤로 휜다)
    hc0, hs = _head_tools(self)
    P = Part(g + '.ears')
    for sx in (1, -1):
        e0, e1 = hs(V(sx * .068, .02, 1.71)), hs(V(sx * .118, .035, 1.855))
        limb(P, e0, e1, [(0, .036 * s, .014 * s), (.5, .024 * s, .011 * s), (1, .003 * s, .003 * s)], fur, None, segs=8)
        limb(P, e0 + Vector((0, -.01 * s, .01 * s)), e0 + (e1 - e0) * .78 + Vector((0, -.01 * s, 0)), [(0, .022 * s, .005 * s), (1, .003 * s, .002 * s)], inner, None, segs=6)
    for sx in (1, -1):
        h0, h1, h2 = hs(V(sx * .045, -.04, 1.735)), hs(V(sx * .064, .005, 1.825)), hs(V(sx * .052, .075, 1.86))
        limb(P, h0, h1, [(0, .019 * s, .019 * s), (1, .013 * s, .013 * s)], horn, None, segs=8)
        limb(P, h1, h2, [(0, .013 * s, .013 * s), (1, .002 * s, .002 * s)], horn, None, segs=8)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 얼굴: 짙은 눈썹 · 뺨의 금 간 자국 (왼뺨)
    P = Part(g + '.face')
    for sx in (1, -1):
        limb(P, hs(V(sx * .016, -.1, 1.652)), hs(V(sx * .058, -.09, 1.662)), [(0, .008 * s, .005 * s), (1, .006 * s, .004 * s)], hm, None, segs=5)
    for a, b in (((.05, -.088, 1.6), (.062, -.08, 1.57)), ((.058, -.083, 1.585), (.072, -.07, 1.59))):
        limb(P, hs(V(*a)), hs(V(*b)), [(0, .003 * s, .002 * s), (1, .002 * s, .002 * s)], dark, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


NEW141 = {'harden': harden}
