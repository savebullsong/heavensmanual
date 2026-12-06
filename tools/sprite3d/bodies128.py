"""128차 전용 몸 셋.
- 로팅(盧亭): 홍콩 전설의 물고기 인간 — 사람 다리로 선 근육질 몸에 비늘이 덮이고, 목 위는 통째로 물고기 머리(주둥이가 앞 위로 솟는다).
  옆으로 둥근 큰 눈 · 아가미 덮개 · 머리에서 등뼈까지 이어지는 등지느러미 · 팔뚝의 가슴지느러미 · 물갈퀴 발.
  구역: 배 · 손발 1 · 비늘 몸 3 · 비늘 다리 4 · 물갈퀴 5 · 눈 6 · 배 비늘판 9 · 입술 10 · 지느러미 12 · 비늘 테 13 · 비늘 빛 14 · 입 · 눈동자 15
- 괴이한 싱시(醒獅): 사자탈을 쓴 춤꾼 — 사람 머리 두 배는 되는 사자 머리(둥근 이마 · 툭 튀어나온 큰 눈 · 정수리 뿔 · 이마 거울 ·
  벌린 입과 아래턱 · 털 눈썹 · 흰 수염), 어깨부터 무릎까지 덮는 비늘 무늬 탈 몸판과 털 술 · 털 바지 · 검은 쿵후 신.
  구역: 입 안 1 · 털 2 · 탈 몸 3 · 털 바지 4 · 신 5 · 눈 6 · 수염 10 · 입술 · 코 11 · 테두리 12 · 뿔 13 · 거울 · 금 비늘 14 · 눈동자 · 입 속 15
- 왕자: 천국 롤러코스터 곁에 앉은 금빛 왕자 (행복한 왕자) — 금박 튜닉 · 금 바지 · 긴 망토 · 허리의 칼(루비 박힌 손잡이) · 사파이어 눈 · 금빛 곱슬머리.
  구역: 살 1 · 머리 2 · 튜닉 3 · 바지 4 · 장화 5 · 눈 6 · 망토 9 · 띠 10 · 루비 12 · 칼집 13 · 금 장식 14 · 검정 15"""
import math, random
from mathutils import Vector
from rig import Part, limb, blob, finish, bind, smooth, rigid, autow
from dreambodies import rmat, _spine_w, arcloft


def loting(self, g):
    s, V = self.s, self.V
    scale = rmat('top', .42, .5, .15); legs = rmat('bottom', .45, .45, .1); web = rmat('shoe', .5, .35)
    belly = rmat('gown', .55, .3); fin = rmat('crest', .35, .45); rim = rmat('wood', .6, .25); shine = rmat('metal', .25, .7, .5)
    eye = rmat('eye', .2, .8); dark = rmat('dark', .3, .6); lip = rmat('bandage', .5, .3); pale = rmat('skin', .5, .35)
    rnd = random.Random(128)

    def chest(rings):   # 어깨가 넓고 가슴이 두툼한 몸
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            k = 1.22 if z > 1.15 else 1.12
            out.append((c, u, v, rs * k, rf * (1.18 if z > 1.15 else 1.1)))
        return out
    self.torso(g, scale, legs, hem=1.0, extra=chest)
    self.arms(g, scale, 1.92, wide=1.05); self.hands(g, pale); self.legs(g, legs, web, foot=1.18)
    # 배 비늘판: 가슴부터 배꼽 아래까지 가로 판이 겹친다 (뱀 배처럼)
    P = Part(g + '.belly')
    for n, z in enumerate((1.38, 1.31, 1.24, 1.17, 1.10, 1.03, .96)):
        rx, ry, cy = self.torso_r(z, 1.12, .004)
        blob(P, Vector((0, cy - ry * .9, z * s)), (rx * .46, .018 * s, .034 * s), belly, None, segs=10, rings=5)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    # 비늘: 어깨 · 등 · 옆구리 · 허벅지에 반달 비늘을 엇갈려 붙인다 (테두리 빛 · 가운데 빛)
    P = Part(g + '.scales')
    for row, z in enumerate([1.42, 1.35, 1.28, 1.21, 1.14, 1.07, 1.0]):
        rx, ry, cy = self.torso_r(z, 1.14, .006)
        for k in range(14):
            a = (k + (.5 if row % 2 else 0)) / 14 * 2 * math.pi
            if math.sin(a) > .55: continue   # 배 쪽은 비늘판
            c = Vector((0, cy, z * s)) + Vector((math.cos(a) * rx * 1.02, -math.sin(a) * ry * 1.02, 0))
            blob(P, c, (.02 * s, .02 * s, .016 * s), rim if (k + row) % 3 else shine, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    # 팔뚝의 가슴지느러미 · 팔 비늘
    for k, sx in (('L', 1), ('R', -1)):
        el, wr = self.bones[f'upper_arm.{k}'][1], self.bones[f'forearm.{k}'][1]
        sh = self.bones[f'upper_arm.{k}'][0]
        P = Part(f'{g}.fin.{k}')
        for f in range(4):
            t = .15 + f * .2
            base = el + (wr - el) * t + Vector((sx * .02 * s, .03 * s, 0))
            limb(P, base, base + Vector((sx * .05 * s, .07 * s, -.03 * s + f * .01 * s)), [(0, .022 * s, .006 * s), (1, .006 * s, .003 * s)], fin, None, segs=5)
        for t in (.2, .45, .7):
            c = sh + (el - sh) * t
            blob(P, c + Vector((sx * .03 * s, 0, 0)), (.018 * s, .022 * s, .016 * s), rim, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, [f'upper_arm.{k}', f'forearm.{k}'], power=6), subsurf=0); self.add(g, ob)
    # 정강이 뒤의 작은 지느러미 · 발등 물갈퀴 줄
    for k, sx in (('L', 1), ('R', -1)):
        kn, an = self.bones[f'thigh.{k}'][1], self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.shinfin.{k}')
        for f in range(3):
            base = kn + (an - kn) * (.25 + f * .22) + Vector((0, .05 * s, 0))
            limb(P, base, base + Vector((sx * .012 * s, .06 * s, .02 * s)), [(0, .018 * s, .005 * s), (1, .005 * s, .003 * s)], fin, None, segs=4)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['hips', f'thigh.{k}', f'shin.{k}'], power=6), subsurf=0); self.add(g, ob)
    # 등지느러미: 뒤통수에서 허리까지 가시 살이 선 지느러미 (가시 사이 막)
    P = Part(g + '.dorsal')
    spine_pts = [V(0, .1, 1.62 - n * .07) for n in range(10)]
    for n, c in enumerate(spine_pts):
        h = (.11 - abs(n - 2.5) * .012) * s
        limb(P, c, c + Vector((0, .05 * s, h)), [(0, .012 * s, .02 * s), (.8, .006 * s, .01 * s), (1, .003 * s, .003 * s)], fin, None, segs=4)
    for a, b in zip(spine_pts, spine_pts[1:]):
        limb(P, a + Vector((0, .02 * s, .03 * s)), b + Vector((0, .02 * s, .03 * s)), [(0, .004 * s, .04 * s), (1, .004 * s, .04 * s)], fin, None, segs=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.46 * s, 1.56 * s), 'spine': 1 - smooth(co.z, 1.46 * s, 1.56 * s)}); self.add(g, ob)
    # 물고기 머리: 굵은 목에서 앞 위로 솟은 주둥이 (옆이 납작한 물고기 몸통)
    P = Part(g + '.fish')
    base, tip = V(0, .03, 1.42), V(0, -.13, 1.86)
    limb(P, base, tip, [(0, .12 * s, .11 * s), (.25, .152 * s, .142 * s), (.5, .145 * s, .138 * s), (.75, .108 * s, .104 * s), (.92, .064 * s, .064 * s), (1, .03 * s, .036 * s)], scale, None, segs=18)
    ax = (tip - base).normalized()
    side = Vector((1, 0, 0)); fw = ax.cross(side).normalized()
    # 턱 아래 배 빛 (흰 띠)
    for t in (.3, .45, .6, .75):
        c = base + (tip - base) * t
        blob(P, c - fw * (.11 - t * .07) * s, (.07 * s * (1.1 - t * .5), .03 * s, .03 * s), belly, None, segs=8, rings=5)
    # 큰 눈 (옆으로 툭 튀어나온 둥근 눈 · 검은 눈동자 · 빛점은 게임이 찍는다)
    ec = base + (tip - base) * .62
    for sx in (1, -1):
        c = ec + Vector((sx * .112 * s, -.018 * s, .0))
        blob(P, c, (.034 * s, .042 * s, .042 * s), eye, None, segs=12, rings=8)
        blob(P, c + Vector((sx * .022 * s, -.006 * s, .002 * s)), (.012 * s, .02 * s, .02 * s), dark, None, segs=8, rings=6)
        blob(P, c + Vector((sx * .004 * s, 0, .006 * s)), (.033 * s, .038 * s, .02 * s), rim, None, segs=10, rings=5, cut=lambda co, c=c: co.z < c.z + .012 * s)   # 눈두덩
    # 벌린 입 (주둥이 끝) · 두툼한 입술
    mc = tip - ax * .012 * s
    blob(P, mc, (.032 * s, .03 * s, .03 * s), dark, None, segs=10, rings=6)
    for dz in (.022, -.022):
        limb(P, mc + Vector((-.032 * s, 0, dz * s)), mc + Vector((.032 * s, 0, dz * s)), [(0, .01 * s, .01 * s), (.5, .014 * s, .014 * s), (1, .01 * s, .01 * s)], lip, None, segs=6)
    # 아가미 덮개: 눈 뒤로 휘어진 판 두 겹 (가장자리 어둡게)
    gc = base + (tip - base) * .3
    for sx in (1, -1):
        for n, r in enumerate((.1, .085)):
            blob(P, gc + Vector((sx * (.142 - n * .012) * s, .012 * s, 0)), (.012 * s, r * .6 * s, r * 1.15 * s), rim if n else scale, None, segs=8, rings=6)
        for n in range(3):
            limb(P, gc + Vector((sx * .148 * s, (.03 - n * .028) * s, .07 * s)), gc + Vector((sx * .148 * s, (.04 - n * .028) * s, -.06 * s)), [(0, .004 * s, .004 * s), (1, .004 * s, .004 * s)], dark, None, segs=4)
    # 머리 비늘 (정수리 · 볼)
    for n in range(26):
        t = rnd.uniform(.08, .72); a = rnd.uniform(-1.1, 1.1)
        c = base + (tip - base) * t
        r = (.15 - t * .07) * s
        blob(P, c + Vector((math.sin(a) * r, math.cos(a) * r * .35 + .01 * s, math.cos(a) * r * .5)), (.014 * s, .014 * s, .012 * s), rim if n % 3 else shine, None, segs=6, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.44 * s, 1.52 * s), 'neck': 1 - smooth(co.z, 1.44 * s, 1.52 * s)}); self.add(g, ob)


def singsi(self, g):
    s, V = self.s, self.V
    body = rmat('top', .65, .25); fur = rmat('hair', .95, .03); pants = rmat('bottom', .9, .05); shoe = rmat('shoe', .5, .3)
    eye = rmat('eye', .2, .8); dark = rmat('dark', .5, .2); beard = rmat('bandage', .95, .02); lip = rmat('parrot', .5, .3)
    trim = rmat('crest', .5, .3); horn = rmat('wood', .4, .5); gold = rmat('metal', .2, .8, .9); mouth = rmat('skin', .6, .2)
    rnd = random.Random(1282)

    def cloak(rings):   # 탈 몸판이 어깨부터 넉넉하게 덮는다
        out = []
        for c, u, v, rs, rf in rings:
            z = c.z / s
            out.append((c + Vector((0, .02 * s, 0)), u, v, rs * 1.12 + .008, rf * 1.16 + .01))
        c0, u, v, rs, rf = out[0]
        out.insert(0, (V(0, .03, .62), u, v, rs * 1.12, rf * 1.15))   # 자락은 무릎까지
        return out
    self.torso(g, body, body, hem=0, extra=cloak)
    self.arms(g, body, 1.6, cuff=True, wide=1.25); self.hands(g, fur); self.legs(g, pants, shoe, foot=1.05)
    # 털 바지: 정강이 · 허벅지에 털 뭉치
    for k in 'LR':
        hp, kn, an = self.bones[f'thigh.{k}'][0], self.bones[f'thigh.{k}'][1], self.bones[f'shin.{k}'][1]
        P = Part(f'{g}.legfur.{k}')
        for n in range(9):
            t = n / 8
            c = (kn + (an - kn) * t) if n > 3 else (hp + (kn - hp) * (t * 2))
            for a in (0, 2.1, 4.2):
                aa = a + n * .7
                blob(P, c + Vector((math.cos(aa) * .07 * s, math.sin(aa) * .07 * s, 0)), (.03 * s, .03 * s, .04 * s), fur, None, segs=6, rings=4)
        ob = finish(P); bind(ob, self.arm, autow(self.bones, ['hips', f'thigh.{k}', f'shin.{k}'], power=6), subsurf=0); self.add(g, ob)
    # 탈 몸판: 금 비늘 무늬 · 테두리 띠 · 자락 끝 털 술
    P = Part(g + '.cloak')
    for row, z in enumerate([1.38, 1.28, 1.18, 1.08, .98, .88, .78]):
        rx, ry, cy = self.torso_r(z, 1.3, .012)
        for k in range(12):
            a = (k + (.5 if row % 2 else 0)) / 12 * 2 * math.pi
            if math.sin(a) > .4: continue   # 앞은 춤꾼이 보인다 (몸판은 등과 옆)
            c = Vector((0, cy + .02 * s, z * s)) + Vector((math.cos(a) * rx * 1.04, -math.sin(a) * ry * 1.04, 0))
            blob(P, c, (.024 * s, .024 * s, .02 * s), gold if (k + row) % 2 else trim, None, segs=6, rings=4)
    for k in range(22):   # 자락 끝 털 술
        a = k / 22 * 2 * math.pi
        if math.sin(a) > .5: continue
        rx, ry, cy = self.torso_r(.7, 1.3, .012)
        c = Vector((0, cy + .02 * s, .64 * s)) + Vector((math.cos(a) * rx * 1.05, -math.sin(a) * ry * 1.05, 0))
        limb(P, c, c + Vector((0, 0, -.1 * s)), [(0, .028 * s, .028 * s), (1, .01 * s, .01 * s)], fur, None, segs=5)
    ob = finish(P); bind(ob, self.arm, _spine_w(s), subsurf=0); self.add(g, ob)
    # 사자 머리: 사람 머리 두 배 — 둥근 이마 · 큰 눈 · 뿔 · 거울 · 벌린 입 · 털 눈썹 · 흰 수염
    shell = rmat('raincoat', .55, .3)
    P = Part(g + '.lion')
    hc = V(0, -.05, 1.74); K = 1.34   # 다 만든 뒤 머리 전체를 K배로 키운다 (사람 머리의 두 배 넘게)
    blob(P, hc, (.2 * s, .2 * s, .175 * s), shell, None, segs=20, rings=14)                       # 머리통
    blob(P, hc + Vector((0, -.12 * s, -.02 * s)), (.17 * s, .1 * s, .13 * s), shell, None, segs=16, rings=10)   # 얼굴판
    for sx in (1, -1):   # 큰 눈 · 눈동자 · 털 눈꺼풀
        ec = hc + Vector((sx * .085 * s, -.2 * s, .065 * s))
        blob(P, ec, (.058 * s, .045 * s, .052 * s), eye, None, segs=14, rings=9)
        blob(P, ec + Vector((sx * .004 * s, -.04 * s, -.004 * s)), (.026 * s, .012 * s, .026 * s), dark, None, segs=10, rings=6)
        blob(P, ec + Vector((0, .004 * s, .045 * s)), (.068 * s, .05 * s, .024 * s), fur, None, segs=12, rings=6)
        for n in range(5):   # 눈썹 털
            a = -.6 + n * .3
            c = ec + Vector((math.sin(a) * .06 * s, -.03 * s, .07 * s + math.cos(a) * .01 * s))
            limb(P, c, c + Vector((sx * .02 * s, -.03 * s, .04 * s)), [(0, .014 * s, .014 * s), (1, .004 * s, .004 * s)], fur, None, segs=4)
        blob(P, hc + Vector((sx * .19 * s, -.02 * s, .02 * s)), (.05 * s, .08 * s, .09 * s), fur, None, segs=10, rings=7)   # 볼 털
        blob(P, hc + Vector((sx * .15 * s, -.17 * s, -.06 * s)), (.035 * s, .035 * s, .035 * s), trim, None, segs=8, rings=5)  # 볼 방울
    limb(P, hc + Vector((0, -.12 * s, .16 * s)), hc + Vector((0, -.15 * s, .27 * s)), [(0, .032 * s, .032 * s), (.7, .02 * s, .02 * s), (1, .006 * s, .006 * s)], horn, None, segs=8)   # 뿔
    blob(P, hc + Vector((0, -.19 * s, .145 * s)), (.04 * s, .012 * s, .04 * s), gold, None, segs=12, rings=6)   # 이마 거울
    blob(P, hc + Vector((0, -.23 * s, .0)), (.045 * s, .04 * s, .035 * s), lip, None, segs=10, rings=7)   # 코
    # 벌린 입: 윗입술 · 붉은 입 속 · 흰 이빨 · 떨어진 아래턱
    blob(P, hc + Vector((0, -.2 * s, -.06 * s)), (.13 * s, .05 * s, .03 * s), lip, None, segs=12, rings=6)
    blob(P, hc + Vector((0, -.17 * s, -.11 * s)), (.11 * s, .06 * s, .045 * s), dark, None, segs=12, rings=7)
    blob(P, hc + Vector((0, -.175 * s, -.1 * s)), (.08 * s, .05 * s, .028 * s), mouth, None, segs=10, rings=6)
    for n in range(7):
        x = (n - 3) * .028
        blob(P, hc + Vector((x * s, -.225 * s, -.078 * s)), (.01 * s, .008 * s, .014 * s), beard, None, segs=6, rings=4)
    blob(P, hc + Vector((0, -.16 * s, -.17 * s)), (.12 * s, .07 * s, .03 * s), lip, None, segs=12, rings=6)   # 아래턱
    for n in range(14):   # 흰 수염 (턱 아래로 늘어진 술)
        x = (n - 6.5) * .018
        top = hc + Vector((x * s, -.16 * s, -.19 * s))
        limb(P, top, top + Vector((rnd.uniform(-.01, .01) * s, .01 * s, -rnd.uniform(.1, .15) * s)), [(0, .012 * s, .012 * s), (1, .004 * s, .004 * s)], beard, None, segs=4)
    for n in range(14):   # 뒤통수 털 갈기 (뒤로 늘어진다)
        a = n / 14 * math.pi
        c = hc + Vector((math.cos(a) * .16 * s, .12 * s, .04 * s + math.sin(a) * .1 * s))
        limb(P, c, c + Vector((math.cos(a) * .03 * s, .07 * s, -.06 * s)), [(0, .03 * s, .03 * s), (1, .01 * s, .01 * s)], fur, None, segs=5)
    for n in range(10):   # 테두리 띠 위 금 방울
        a = n / 10 * math.pi
        blob(P, hc + Vector((math.cos(a) * .2 * s, -.06 * s, -.04 * s + math.sin(a) * .02 * s)), (.018 * s, .018 * s, .018 * s), gold, None, segs=6, rings=4)
    ob = finish(P)
    for v in ob.data.vertices: v.co = hc + (v.co - hc) * K
    bind(ob, self.arm, lambda co: {'head': smooth(co.z, 1.44 * s, 1.54 * s), 'neck': 1 - smooth(co.z, 1.44 * s, 1.54 * s)}); self.add(g, ob)


def prince(self, g):
    s, V = self.s, self.V
    tunic = rmat('top', .35, .55, .6); trou = rmat('bottom', .4, .5, .5); boot = rmat('shoe', .4, .45, .3)
    cape = rmat('gown', .7, .2); sash = rmat('bandage', .5, .35); ruby = rmat('crest', .15, .9); sheath = rmat('wood', .35, .55, .5)
    gold = rmat('metal', .2, .85, .95); hm = rmat('hair', .45, .5, .3); dark = rmat('dark', .5, .3)
    self.torso(g, tunic, trou, hem=.96)
    self.head(g); self.arms(g, tunic, 1.05, cuff=True); self.hands(g); self.legs(g, trou, boot, boot=True)
    # 튜닉 자락 (엉덩이를 덮는 짧은 치마꼴) · 금 단추 줄 · 허리 띠
    P = Part(g + '.tunic')
    rings = []
    for z in (1.0, .93, .86, .8):
        rx, ry, cy = self.torso_r(z, 1.16, .006)
        rings.append((Vector((0, cy, z * s)), rx * (1 + (1.0 - z) * .7), ry * (1 + (1.0 - z) * .6)))
    arcloft(P, rings, tunic, math.radians(0), math.radians(360), segs=20)
    for z in (1.4, 1.32, 1.24, 1.16, 1.08):
        rx, ry, cy = self.torso_r(z, 1.13, .006)
        blob(P, Vector((0, cy - ry - .004 * s, z * s)), (.008 * s, .006 * s, .008 * s), gold, None, segs=6, rings=4)
    rx, ry, cy = self.torso_r(1.02, 1.16, .006)
    limb(P, Vector((-rx * 1.02, cy, 1.02 * s)), Vector((rx * 1.02, cy, 1.02 * s)), [(0, .02 * s, ry * 1.08), (1, .02 * s, ry * 1.08)], sash, None, segs=10)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': smooth(co.z, .98 * s, 1.12 * s), 'hips': 1 - smooth(co.z, .98 * s, 1.12 * s)}); self.add(g, ob)
    # 망토: 두 어깨의 금 고리에서 등 뒤로 종아리까지
    P = Part(g + '.cape')
    crings = []
    for z in (1.46, 1.3, 1.1, .9, .7, .55):
        rx, ry, cy = self.torso_r(max(z, .9), 1.2, .02)
        crings.append((Vector((0, cy + (.025 + (1.46 - z) * .05) * s, z * s)), rx * (1.08 + (1.46 - z) * .3), ry * (1.1 + (1.46 - z) * .2)))
    arcloft(P, crings, cape, math.radians(200), math.radians(340), segs=16)
    for sx in (1, -1):
        blob(P, V(sx * .13, -.03, 1.45), (.022 * s, .012 * s, .022 * s), gold, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'spine': smooth(co.z, 1.0 * s, 1.2 * s), 'hips': 1 - smooth(co.z, 1.0 * s, 1.2 * s)}); self.add(g, ob)
    # 칼: 왼쪽 허리에 찬 칼집 · 루비 박힌 금 손잡이
    P = Part(g + '.sword')
    top = V(.17, -.02, 1.02)
    limb(P, top, top + Vector((.02 * s, .1 * s, -.42 * s)), [(0, .018 * s, .012 * s), (1, .012 * s, .009 * s)], sheath, None, segs=8)
    limb(P, top + Vector((-.03 * s, 0, .01 * s)), top + Vector((.03 * s, 0, .01 * s)), [(0, .008 * s, .008 * s), (1, .008 * s, .008 * s)], gold, None, segs=6)
    limb(P, top, top + Vector((-.01 * s, -.03 * s, .09 * s)), [(0, .01 * s, .01 * s), (1, .009 * s, .009 * s)], gold, None, segs=6)
    blob(P, top + Vector((-.012 * s, -.034 * s, .1 * s)), (.016 * s, .016 * s, .016 * s), ruby, None, segs=8, rings=6)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}); self.add(g, ob)
    # 금빛 곱슬머리 (정수리 덮개 + 동글동글 곱슬)
    P = Part(g + '.hair')
    blob(P, V(0, .008, 1.64), (.1 * s, .112 * s, .118 * s), hm, None, segs=16, rings=12,
         cut=lambda co: (co.y < -.035 * s and co.z < 1.672 * s) or co.z < 1.52 * s)
    rnd = random.Random(1283)
    for n in range(30):
        a = rnd.uniform(0, 2 * math.pi); b = rnd.uniform(.15, 1.2)
        c = V(0, .008, 1.63) + Vector((math.cos(a) * math.sin(b) * .108 * s, math.sin(a) * math.sin(b) * .12 * s, math.cos(b) * .12 * s))
        if c.y < -.05 * s and c.z < 1.69 * s: continue
        blob(P, c, (.026 * s, .026 * s, .024 * s), hm, None, segs=7, rings=5)
    ob = finish(P); self.scale_head(ob); bind(ob, self.arm, lambda co: {'head': 1.0}); self.add(g, ob)


NEW128 = {'loting': loting, 'singsi': singsi, 'prince': prince}
