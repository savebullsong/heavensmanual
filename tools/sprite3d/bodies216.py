"""216차: 지옥 15층 밀수꾼 이마도 (사용자 반신 · 전신 그림)
  헝클어진 짙은 갈색 머리 · 짧게 자란 턱수염과 콧수염, 정강이까지 내려오는 너덜너덜한 흙빛 겉옷(앞이 트였고
  밑단 · 소맷부리가 찢겨 들쭉날쭉) · 안에 엇갈려 여민 갈색 웃옷 · 겉옷 앞섶 안쪽으로 늘어진 짙은 갈색 천 두 줄,
  가죽 허리띠와 쇠 버클 · 흙 묻은 갈색 바지 · 발목 위로 오는 낡은 가죽 장화.
색은 게임이 입힌다 — 살 1 · 머리 2 · 웃옷 3 · 바지 4 · 장화 5 · 눈 6 · 안쪽 천 7 · 겉옷 9 · 얼룩 10 · 버클 14 · 허리띠 15"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, smooth, autow, rigid
from dreambodies import rmat, _spine_w, arcloft, _head_tools


def imado(self, g):
    s, V, bw = self.s, self.V, self.bw
    shirt = rmat('top', .85, .08); pants = rmat('bottom', .88, .06); boot = rmat('shoe', .55, .3)
    robe = rmat('gown', .92, .04); stole = rmat('apron', .88, .06); stain = rmat('bandage', .95, .03)
    belt = rmat('dark', .6, .25); buckle = rmat('metal', .4, .55, .8); hm = rmat('hair', .62, .3)
    rnd = random.Random(216)
    sw = _spine_w(s)
    self.legs(g, pants, boot, foot=1.02, boot=True)
    self.torso(g, shirt, pants, hem=.96)
    self.head(g)
    self.arms(g, robe, 1.72, wide=1.28); self.hands(g)
    # 웃옷: 왼어깨에서 오른허리로 엇갈려 여민 앞섶 (겹친 천의 그늘 한 줄) · 목 앞으로 열린 깃
    P = Part(g + '.wrap')
    fy = -.15 * bw
    limb(P, V(.075, fy + .012, 1.42), V(-.07, fy - .004, 1.04), [(0, .012 * s, .005 * s), (1, .012 * s, .005 * s)], belt, None, segs=5)
    for sx in (1, -1):
        limb(P, V(sx * .05, -.07, 1.47), V(sx * .022, -.13, 1.36), [(0, .022 * s, .006 * s), (1, .012 * s, .005 * s)], shirt, None, segs=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'neck': smooth(co.z, 1.40 * s, 1.46 * s) * .5, 'spine': 1 - smooth(co.z, 1.40 * s, 1.46 * s) * .5}, subsurf=0); self.add(g, ob)
    # 가죽 허리띠 + 네모 쇠 버클 (웃옷 위 · 겉옷 앞섶 사이로 보인다)
    P = Part(g + '.belt')
    rx, ry, cy = self.torso_r(1.0, 1.0, .006)
    loft(P, [(Vector((0, cy, (1.0 - .022) * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry), (Vector((0, cy, (1.0 + .022) * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry)], belt, None, segs=18, caps=(False, False))
    bf = Vector((0, cy - ry - .004, 1.0 * s))
    blob(P, bf, (.03 * s, .008 * s, .026 * s), buckle, None, segs=8, rings=5)
    blob(P, bf + Vector((0, -.004, 0)), (.019 * s, .006 * s, .015 * s), belt, None, segs=6, rings=4)
    limb(P, bf + Vector((.03 * s, -.002, 0)), bf + Vector((.06 * s, .01, -.05 * s)), [(0, .012 * s, .004 * s), (1, .011 * s, .004 * s)], belt, None, segs=4)   # 늘어진 혁대 끝
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': .3, 'hips': .7}, subsurf=0); self.add(g, ob)
    # 겉옷: 어깨에서 정강이까지, 앞이 트였다 (위는 몸통을 따라, 허리 아래는 걸을 때 허벅지가 밀어낸다)
    HEM = .46
    def skirt_w(co):
        h = (1 - smooth(co.z, .5 * s, 1.0 * s)) * .6
        wl = smooth(co.x, -.07 * s, .07 * s)
        return {'hips': 1 - h, 'thigh.L': h * wl, 'thigh.R': h * (1 - wl)}
    def upper_w(co):
        if co.z > 1.08 * s: return {'neck': smooth(co.z, 1.42 * s, 1.48 * s), 'spine': 1 - smooth(co.z, 1.42 * s, 1.48 * s)}
        return {'spine': smooth(co.z, .98 * s, 1.12 * s), 'hips': 1 - smooth(co.z, .98 * s, 1.12 * s)}
    robe_w = lambda co: upper_w(co) if co.z > 1.0 * s else skirt_w(co)
    def low_r(z):
        t = 1.02 - z
        return (.19 + t * .085) * s * bw + .03, (.15 + t * .06) * s + .034
    rings = []
    for z in (1.45, 1.41, 1.34, 1.25, 1.15, 1.07):
        rx, ry, cy = self.torso_r(z, 1.1, .012)
        rings.append((Vector((0, cy, z * s)), rx, ry))
    for z in (1.0, .9, .8, .7, .6, .52, HEM):
        rx, ry = low_r(z)
        rings.append((V(0, .005, z), rx, ry))
    A0, A1 = math.radians(116), math.radians(424)
    P = Part(g + '.robe')
    arcloft(P, rings, robe, A0, A1, segs=26)
    # 어깨에서 내려오는 깃 (앞섶 가장자리가 두툼하게 접혔다)
    for sx in (1, -1):
        limb(P, V(sx * .06, -.09, 1.45), V(sx * .1, -.15, 1.06), [(0, .02 * s, .007 * s), (1, .016 * s, .007 * s)], robe, None, segs=5)
    ob = finish(P); bind(ob, self.arm, robe_w); self.add(g, ob)
    # 너덜너덜한 밑단: 들쭉날쭉한 천 조각이 둘레를 따라 늘어진다 (앞섶 가장자리는 길게)
    P = Part(g + '.tatter')
    rxh, ryh = low_r(HEM)
    n = 30
    for i in range(n + 1):
        a = A0 + (A1 - A0) * i / n
        edge = min(i, n - i)
        L = rnd.uniform(.035, .13) + (.06 if edge <= 1 else 0)
        wd = rnd.uniform(.016, .026)
        c = V(0, .005, HEM + .02) + Vector((rxh * math.cos(a), -ryh * math.sin(a), 0))
        out = Vector((math.cos(a), -math.sin(a), 0)) * .012 * s
        tip = c + out + Vector((rnd.uniform(-.008, .008) * s, 0, -(L + .02) * s))
        limb(P, c, tip, [(0, wd * s, .005 * s), (.6, wd * .8 * s, .005 * s), (1, .004 * s, .003 * s)], robe, None, segs=4)
    for k in range(9):   # 밑단 가까이 흙 얼룩
        a = rnd.uniform(A0 + .2, A1 - .2); z = rnd.uniform(HEM + .04, .78)
        rx, ry = low_r(z)
        c = V(0, .005, z) + Vector((rx * math.cos(a) * 1.005, -ry * math.sin(a) * 1.005, 0))
        blob(P, c, (rnd.uniform(.018, .034) * s, .004 * s, rnd.uniform(.016, .03) * s), stain, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, skirt_w, subsurf=0); self.add(g, ob)
    # 겉옷 앞섶 안쪽으로 어깨에서 무릎께까지 늘어진 짙은 갈색 천 두 줄 (끝이 찢겨 갈라졌다)
    P = Part(g + '.stole')
    for sx, zb in ((1, .6), (-1, .66)):
        pts = [V(sx * .07, -.105, 1.44), V(sx * .066, -.152, 1.22), V(sx * .068, -.176, 1.0), V(sx * .072, -.19, .8), V(sx * .075, -.198, zb)]
        for a, b in zip(pts, pts[1:]):
            limb(P, a, b, [(0, .024 * s, .006 * s), (1, .024 * s, .006 * s)], stole, None, segs=5)
        for dx in (-.012, .012):
            limb(P, pts[-1] + Vector((dx * s, 0, 0)), pts[-1] + Vector((dx * 1.6 * s, -.004, -rnd.uniform(.04, .08) * s)), [(0, .011 * s, .005 * s), (1, .003 * s, .003 * s)], stole, None, segs=3)
    ob = finish(P); bind(ob, self.arm, robe_w, subsurf=0); self.add(g, ob)
    # 찢긴 소맷부리: 소매 끝에서 몇 가닥이 처진다 (아래팔을 따라 돈다)
    am = self.p['arm'] * bw
    for k in 'LR':
        el, wr = self.bones[f'forearm.{k}'][0], self.bones[f'forearm.{k}'][1]
        c0 = el + (wr - el) * .7
        P = Part(f'{g}.cuff.{k}')
        for j in range(6):
            a = j / 6 * math.tau + rnd.uniform(-.2, .2)
            d = (wr - el).normalized()
            u = d.cross(Vector((0, 0, 1)))
            if u.length < 1e-4: u = Vector((1, 0, 0))
            u.normalize(); v = d.cross(u).normalized()
            p = c0 + (u * math.cos(a) + v * math.sin(a)) * .052 * am * 1.28
            limb(P, p, p + d * rnd.uniform(.03, .06) * s + Vector((0, 0, -.02 * s)), [(0, .014 * s, .004 * s), (1, .003 * s, .003 * s)], robe, None, segs=3)
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}'), subsurf=0); self.add(g, ob)
    # 머리: 숱 많고 헝클어진 짙은 갈색 — 머리 덮개 위로 제각각 뻗친 다발 (이마로 몇 가닥 흘러내린다)
    R = (.101 * s, .114 * s, .128 * s)
    P = Part(g + '.hair')
    blob(P, V(0, .012, 1.645), (R[0] * 1.12, R[1] * 1.1, R[2] * 1.04), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.035 * s and co.z < 1.69 * s) or co.z < 1.52 * s or (co.z < 1.575 * s and co.y < .02 * s))
    for i in range(46):
        u = rnd.uniform(0, 2 * math.pi); vv = rnd.uniform(-.1, 1.0)
        ca, sa = math.cos(u), math.sin(u)
        z = 1.64 + .1 * vv
        rr = (1.0 - max(0, vv - .6) * 1.0) * 1.08
        x = ca * .112 * rr; y = .012 + sa * .122 * rr
        if y < -.045 and z < 1.7: continue
        if z < 1.56 and y < .03: continue
        d = Vector((x, y - .01, (z - 1.62) * 1.3)).normalized()
        d = (d + Vector((rnd.uniform(-.35, .35), rnd.uniform(-.25, .35), rnd.uniform(-.2, .25)))).normalized()
        p0 = V(x, y, z)
        L = rnd.uniform(.035, .07)
        limb(P, p0, p0 + d * L * s, [(0, rnd.uniform(.02, .028) * s, .016 * s), (1, .004 * s, .004 * s)], hm, None, segs=5)
    for x, dz in ((-.055, .0), (-.018, .012), (.02, .004), (.058, -.006)):   # 이마로 흘러내린 앞머리
        p0 = V(x, -.07, 1.735 + dz)
        limb(P, p0, p0 + Vector((x * .35 * s + rnd.uniform(-.01, .01) * s, -.02 * s, -rnd.uniform(.05, .075) * s)), [(0, .022 * s, .012 * s), (1, .004 * s, .004 * s)], hm, None, segs=5)
    for sx in (1, -1):   # 귀를 반쯤 덮는 옆머리 · 구레나룻 (수염으로 이어진다)
        limb(P, V(sx * .094, -.02, 1.66), V(sx * .1, -.04, 1.56), [(0, .022 * s, .018 * s), (1, .014 * s, .012 * s)], hm, None, segs=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)
    # 얼굴: 짙은 눈썹 · 짧게 자란 턱수염(턱선을 따라 귀밑까지) · 입술 위 콧수염
    hc0, hs = _head_tools(self)
    P = Part(g + '.beard')
    for sx in (1, -1):
        limb(P, hs(V(sx * .016, -.103, 1.652)), hs(V(sx * .056, -.093, 1.658)), [(0, .009 * s, .006 * s), (1, .007 * s, .005 * s)], hm, None, segs=4)
    jaw = [(-.09, -.035, 1.585), (-.08, -.07, 1.555), (-.055, -.095, 1.53), (-.025, -.108, 1.515), (0, -.112, 1.51), (.025, -.108, 1.515), (.055, -.095, 1.53), (.08, -.07, 1.555), (.09, -.035, 1.585)]
    for a, b in zip(jaw, jaw[1:]):
        limb(P, hs(V(*a)), hs(V(*b)), [(0, .02 * s, .016 * s), (1, .02 * s, .016 * s)], hm, None, segs=6)
    blob(P, hs(V(0, -.108, 1.505)), (.032 * s, .02 * s, .026 * s), hm, None, segs=8, rings=6)   # 턱 끝 수염
    pts = [(-.04, -.103, 1.57), (-.02, -.112, 1.578), (0, -.115, 1.58), (.02, -.112, 1.578), (.04, -.103, 1.57)]
    for a, b in zip(pts, pts[1:]):
        limb(P, hs(V(*a)), hs(V(*b)), [(0, .009 * s, .007 * s), (1, .009 * s, .007 * s)], hm, None, segs=5)
    for sx in (1, -1):   # 입꼬리에서 턱으로 내려가는 수염
        limb(P, hs(V(sx * .04, -.103, 1.57)), hs(V(sx * .036, -.108, 1.528)), [(0, .008 * s, .006 * s), (1, .01 * s, .008 * s)], hm, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


NEW216 = {'imado': imado}
