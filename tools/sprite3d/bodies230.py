"""230차 두바이 해변의 필드 보스 부 다르야(Bu Daryah — '바다의 아버지'): 걸프 연안 진주잡이들이 두려워하던 반인반어.
- 허리 위는 어깨가 넓은 사람 몸 (청록 비늘 · 팔뚝 지느러미 · 물갈퀴 손), 허리 아래는 사람 다리 대신 굵은 물고기 꼬리 —
  땅까지 내려와 뒤로 눕고 끝에 갈라진 꼬리지느러미. 걸을 때는 다리뼈를 따라 꼬리가 좌우로 꿈틀거린다.
- 머리: 사람 얼굴에 해초처럼 늘어진 긴 머리 다발 · 귀 자리의 작은 지느러미 · 목의 아가미 틈 · 어깨와 가슴에 박힌 진주조개.
  구역: 살 1 · 비늘 몸 3 · 꼬리 4 · 꼬리 · 손 물갈퀴 5 · 눈 6 · 해초 머리 9 · 지느러미 12 · 비늘 테 13 · 진주 14 · 아가미 · 입 15
알 탄탈(Al Tantal): 대추야자 숲 · 밤 골목에 서는 그림자 거인 — 머리끝부터 땅까지 한 덩어리로 흘러내리는 그림자 겉옷(밑단은 연기처럼 끌린다),
  깊은 두건 속에 창백한 두 눈만, 무릎까지 늘어진 가늘고 긴 팔 · 마른 가지 같은 긴 손가락. 게임에서 걸을 때마다 키가 늘어난다(크기).
  구역: 손가락 1 · 속옷 그늘 3 · 다리 그늘 4 · 발 5 · 눈 6 · 그림자 겉옷 9 · 연기 자락 13 · 눈빛 테 14 · 두건 속 15"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, loft, finish, bind, smooth, autow
from dreambodies import rmat, _spine_w


def budaryah(self, g):
    s, V = self.s, self.V
    scale = rmat('top', .42, .5, .15); tailm = rmat('bottom', .45, .45, .1); web = rmat('shoe', .5, .35)
    kelp = rmat('gown', .7, .15); fin = rmat('crest', .35, .45); rim = rmat('wood', .6, .25); pearl = rmat('metal', .18, .75, .6)
    dark = rmat('dark', .3, .6); skin = rmat('skin', .5, .35)
    rnd = random.Random(230)

    def chest(rings):   # 노 젓는 사람처럼 넓은 어깨 · 두꺼운 가슴
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.28 if z > 1.2 else 1.14
            out.append((c, u, v, rs * k, rf * (1.2 if z > 1.2 else 1.1)))
        return out
    self.torso(g, scale, tailm, hem=1.0, extra=chest)
    self.head(g)
    self.arms(g, scale, 1.92, wide=1.12); self.hands(g, skin)

    # ── 꼬리: 엉덩이에서 땅까지 내려와 뒤로 눕는다 (마디마다 조금씩 가늘게)
    def tailw(co):
        z = co.z / s
        if z > .92: return {'hips': 1.0}
        if z > .55:
            t = (z - .55) / .37
            return {'hips': t, 'thigh.L': (1 - t) * .5, 'thigh.R': (1 - t) * .5}
        t = max(0.0, min(1.0, z / .55))
        return {'thigh.L': .5 * t, 'thigh.R': .5 * t, 'shin.L': .5 * (1 - t), 'shin.R': .5 * (1 - t)}
    P = Part(g + '.tail')
    pts = [V(0, .02, 1.0), V(0, .03, .76), V(0, .055, .52), V(0, .11, .28), V(0, .22, .11), V(0, .42, .06), V(0, .62, .1)]
    rad = [.158, .15, .13, .105, .08, .058, .036]
    for n in range(len(pts) - 1):
        limb(P, pts[n], pts[n + 1], [(0, rad[n] * s * 1.06, rad[n] * s), (1, rad[n + 1] * s * 1.06, rad[n + 1] * s)], tailm, None, segs=16)
    # 꼬리 비늘: 반달 비늘을 엇갈려 (테 빛 · 가운데 빛)
    for n in range(len(pts) - 2):
        a0, a1 = pts[n], pts[n + 1]
        for q in range(3):
            c0 = a0 + (a1 - a0) * (q / 3)
            r = (rad[n] + (rad[n + 1] - rad[n]) * (q / 3)) * s
            for k in range(10):
                a = (k + (.5 if (n + q) % 2 else 0)) / 10 * 2 * math.pi
                c = c0 + Vector((math.cos(a) * r * 1.04, math.sin(a) * r * 1.0, 0))
                blob(P, c, (.018 * s, .018 * s, .014 * s), rim if (k + q) % 3 else scale, None, segs=6, rings=4)
    # 꼬리지느러미: 끝에서 위 · 양옆으로 갈라진 넓은 지느러미 (가는 살)
    tip = pts[-1]
    for sx in (1, -1):
        for f in range(4):
            d = Vector((sx * (.08 + f * .035) * s, (.12 + f * .02) * s, (.16 - f * .035) * s))
            limb(P, tip, tip + d, [(0, .03 * s, .01 * s), (.7, .022 * s, .007 * s), (1, .006 * s, .003 * s)], web, None, segs=5)
    # 배 쪽 지느러미 둘 (허리 앞)
    for sx in (1, -1):
        b0 = V(sx * .09, -.04, .62)
        limb(P, b0, b0 + Vector((sx * .1 * s, -.06 * s, -.1 * s)), [(0, .03 * s, .008 * s), (1, .008 * s, .003 * s)], fin, None, segs=5)
    ob = finish(P); bind(ob, self.arm, tailw, subsurf=0); self.add(g, ob)

    # ── 어깨 · 가슴의 비늘과 진주조개
    P = Part(g + '.scales')
    for row, z in enumerate([1.44, 1.37, 1.3, 1.23, 1.16, 1.09, 1.02]):
        rx, ry, cy = self.torso_r(z, 1.16, .006)
        for k in range(14):
            a = (k + (.5 if row % 2 else 0)) / 14 * 2 * math.pi
            if math.sin(a) > .6 and z < 1.3: continue   # 배는 맨살 비늘판 없이
            c = Vector((0, cy, z * s)) + Vector((math.cos(a) * rx * 1.02, -math.sin(a) * ry * 1.02, 0))
            blob(P, c, (.021 * s, .021 * s, .016 * s), rim if (k + row) % 3 else scale, None, segs=6, rings=4)
    for (x, y, z, r) in ((.11, -.1, 1.36, .034), (-.13, -.06, 1.42, .028), (.05, -.13, 1.2, .024), (-.06, .12, 1.3, .03), (.15, .02, 1.45, .026)):
        c = V(x, y, z)
        blob(P, c, (r * s, r * .7 * s, r * .8 * s), rim, None, segs=8, rings=6)          # 조개 껍데기
        blob(P, c + Vector((0, -r * .35 * s, r * .2 * s)), (r * .42 * s,) * 3, pearl, None, segs=8, rings=6)   # 진주
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)

    # ── 팔뚝 지느러미 · 손가락 사이 물갈퀴
    for k, sx in (('L', 1), ('R', -1)):
        el, wr = self.bones[f'upper_arm.{k}'][1], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.fin.{k}')
        for f in range(5):
            t = .1 + f * .18
            base = el + (wr - el) * t + Vector((sx * .02 * s, .03 * s, 0))
            limb(P, base, base + Vector((sx * .06 * s, .08 * s, -.02 * s + f * .008 * s)), [(0, .026 * s, .006 * s), (1, .006 * s, .003 * s)], fin, None, segs=5)
        blob(P, wr + Vector((0, 0, -.06 * s)), (.05 * s, .02 * s, .05 * s), web, None, segs=8, rings=5)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}', f'hand.{k}'], power=6), subsurf=0); self.add(g, ob)

    # ── 등지느러미: 뒤통수에서 허리까지
    P = Part(g + '.dorsal')
    sp = [V(0, .1, 1.6 - n * .065) for n in range(10)]
    for n, c in enumerate(sp):
        h = (.12 - abs(n - 3) * .011) * s
        limb(P, c, c + Vector((0, .06 * s, h)), [(0, .012 * s, .02 * s), (.8, .006 * s, .01 * s), (1, .003 * s, .003 * s)], fin, None, segs=4)
    for a, b in zip(sp, sp[1:]):
        limb(P, a + Vector((0, .02 * s, .03 * s)), b + Vector((0, .02 * s, .03 * s)), [(0, .004 * s, .045 * s), (1, .004 * s, .045 * s)], fin, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.46 * s, 1.56 * s), 'spine': 1 - smooth(co.z, 1.46 * s, 1.56 * s)}); self.add(g, ob)

    # ── 머리: 해초 같은 긴 머리 다발 · 귀 지느러미 · 아가미 틈 · 넓은 입
    hc = V(0, -.005, 1.615)
    P = Part(g + '.kelp')
    for k in range(16):
        a = (k / 16) * 2 * math.pi
        if math.sin(a) < -.55: continue   # 얼굴 앞은 비운다
        root = hc + Vector((math.cos(a) * .1 * s, math.sin(a) * .11 * s + .01 * s, .07 * s))
        drop = (.42 + rnd.random() * .3) * s
        mid = root + Vector((math.cos(a) * .06 * s, (math.sin(a) * .05 + .05) * s, -drop * .5))
        end = root + Vector((math.cos(a) * .09 * s + (rnd.random() - .5) * .04 * s, (math.sin(a) * .07 + .09) * s, -drop))
        limb(P, root, mid, [(0, .022 * s, .012 * s), (1, .02 * s, .01 * s)], kelp, None, segs=5)
        limb(P, mid, end, [(0, .02 * s, .01 * s), (1, .006 * s, .004 * s)], kelp, None, segs=5)
    for sx in (1, -1):   # 귀 지느러미
        e = hc + Vector((sx * .115 * s, .0, .0))
        for f in range(3):
            limb(P, e, e + Vector((sx * .06 * s, (.02 + f * .02) * s, (.05 - f * .03) * s)), [(0, .014 * s, .005 * s), (1, .004 * s, .002 * s)], fin, None, segs=4)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.34 * s, 1.48 * s), 'spine': 1 - smooth(co.z, 1.34 * s, 1.48 * s)}, subsurf=0); self.add(g, ob)
    P = Part(g + '.face')
    for sx in (1, -1):   # 아가미 틈 (목 옆 세 줄)
        for q in range(3):
            c = V(sx * .075, -.02 + q * .02, 1.47 - q * .012)
            blob(P, c, (.006 * s, .02 * s, .006 * s), dark, None, segs=5, rings=3)
    blob(P, hc + Vector((0, -.105 * s, -.05 * s)), (.045 * s, .01 * s, .008 * s), dark, None, segs=8, rings=4)   # 넓은 입
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


def altantal(self, g):
    s, V, bw = self.s, self.V, self.bw
    inner = rmat('top', .9, .05); leg = rmat('bottom', .9, .05); foot = rmat('shoe', .8, .1)
    robe = rmat('gown', .95, .02); wisp = rmat('wood', .95, .02); claw = rmat('skin', .7, .2)
    eye = rmat('eye', .1, .9); glow = rmat('metal', .2, .8, .9); hole = rmat('dark', .95, .02)
    rnd = random.Random(2301)
    self.legs(g, leg, foot, foot=.9)
    self.torso(g, inner, leg, hem=1.0)
    self.head(g, face=False)
    self.arms(g, robe, 1.95, wide=.82); self.hands(g, claw)
    # 긴 손가락: 손끝에서 마른 가지처럼 길게 (다섯)
    for k, sx in (('L', 1), ('R', -1)):
        wr = self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.claw.{k}')
        for f in range(5):
            a = (f - 2) * .32
            b0 = wr + Vector((sx * .01 * s, -.01 * s, -.08 * s))
            mid = b0 + Vector((sx * (.012 + math.sin(a) * .03) * s, math.cos(a) * -.02 * s, -.11 * s))
            tip = mid + Vector((sx * math.sin(a) * .02 * s, -.025 * s, -.1 * s))
            limb(P, b0, mid, [(0, .008 * s, .008 * s), (1, .006 * s, .006 * s)], claw, None, segs=5)
            limb(P, mid, tip, [(0, .006 * s, .006 * s), (1, .0015 * s, .0015 * s)], claw, None, segs=5)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'forearm.{k}', f'hand.{k}'], power=6), subsurf=0); self.add(g, ob)
    # 그림자 겉옷: 두건 꼭대기부터 땅까지 닫힌 한 자락 (위는 몸을 따라, 아래는 걸음에 밀린다)
    def robe_w(co):
        z = co.z / s
        if z > 1.5: return {'head': smooth(z, 1.5, 1.62), 'neck': 1 - smooth(z, 1.5, 1.62)}
        if z > 1.05: return {'spine': 1.0}
        h = (1 - smooth(co.z, .4 * s, 1.0 * s)) * .65
        wl = smooth(co.x, -.07 * s, .07 * s)
        return {'hips': 1 - h, 'thigh.L': h * wl, 'thigh.R': h * (1 - wl)}
    rings = []
    for z, rx, ry, cy in ((1.86, .02, .02, .0), (1.82, .09, .1, .0), (1.74, .14, .15, -.005), (1.64, .155, .165, .0), (1.54, .15, .16, .01), (1.47, .2, .16, .01)):
        rings.append((V(0, cy, z), Vector((0, -1, 0)), Vector((1, 0, 0)), rx * s, ry * s))
    for z in (1.4, 1.3, 1.2, 1.1, 1.0):
        rx, ry, cy = self.torso_r(z, 1.16, .02)
        rings.append((Vector((0, cy, z * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry))
    for z in (.9, .75, .6, .45, .3, .16, .06):
        t = 1 - z
        rings.append((V(0, .02 + t * .03, z), Vector((0, -1, 0)), Vector((1, 0, 0)), (.2 + t * .13) * s * bw, (.16 + t * .1) * s))
    P = Part(g + '.robe')
    loft(P, rings, robe, None, segs=24, caps=(True, False))
    ob = finish(P); bind(ob, self.arm, robe_w); self.add(g, ob)
    # 두건의 얼굴 구멍(아주 어두운 타원) · 그 속의 두 눈 (창백한 빛 · 빛 테)
    P = Part(g + '.face')
    fc = V(0, -.15, 1.66)
    blob(P, fc, (.085 * s, .02 * s, .11 * s), hole, None, segs=10, rings=6)
    for sx in (1, -1):
        e = fc + Vector((sx * .034 * s, -.012 * s, .018 * s))
        blob(P, e, (.022 * s, .008 * s, .012 * s), glow, None, segs=8, rings=5)
        blob(P, e + Vector((0, -.004 * s, 0)), (.013 * s, .006 * s, .008 * s), eye, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)
    # 연기 자락: 밑단에서 땅으로 끌리며 흩어지는 그림자 (뒤쪽이 더 길다)
    P = Part(g + '.wisp')
    n = 18
    for i in range(n):
        a = i / n * 2 * math.pi
        rx, ry = (.2 + .94 * .13) * s * bw, (.16 + .94 * .1) * s
        back = max(0.0, math.sin(a))
        c = V(0, .048, .08) + Vector((math.cos(a) * rx, math.sin(a) * ry, 0))
        out = Vector((math.cos(a), math.sin(a), 0))
        L = (.04 + back * .16 + rnd.uniform(0, .05)) * s
        tip = c + out * L + Vector((0, 0, -.05 * s))
        limb(P, c, tip, [(0, rnd.uniform(.05, .07) * s, .014 * s), (.6, .034 * s, .01 * s), (1, .008 * s, .004 * s)], wisp, None, segs=5)
    for k in range(10):   # 어깨 · 팔에서 피어오르는 그림자 올
        sx = 1 if k % 2 else -1
        c = V(sx * rnd.uniform(.1, .2), rnd.uniform(-.02, .1), rnd.uniform(1.2, 1.5))
        limb(P, c, c + Vector((sx * rnd.uniform(.03, .08) * s, .05 * s, rnd.uniform(.08, .16) * s)), [(0, .02 * s, .01 * s), (1, .003 * s, .003 * s)], wisp, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0} if co.z < .5 * s else {'spine': 1.0}, subsurf=0); self.add(g, ob)


NEW230 = {'budaryah': budaryah, 'altantal': altantal}
