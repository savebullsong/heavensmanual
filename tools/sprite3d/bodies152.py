"""152차: 14층 반쪽빵 골목 경비병 화덕지기(ov) 전용 몸 — 4층 모루지기 몸을 빌려 쓰던 것을 따로.
감찰국 소속 경비병. 마을 화덕을 지키다 화덕을 머리에 쓴 모양으로 굳었다.
색은 게임이 입힌다 — 외투 3 · 바지 4 · 장화 5 · 앞치마 7 · 오븐 장갑 9 · 밀가루 10 · 화덕 불빛 12 · 땔나무 13 · 쇠 14 · 그을음 15"""
import math, random
from mathutils import Vector
from rig import Part, loft, limb, blob, finish, bind, rigid, smooth, autow
from dreambodies import rmat, _spine_w, _head_tools


def _shell(P, rows, mat, n=12, th=.012):
    """몸 앞면을 감싸는 굽은 판 (앞치마): rows = [(z, rx, ry, cy, T)] — 앞(-y)을 가운데로 -T~T 라디안만큼의 타원 호, 두께 th"""
    bm = P.bm; outer = []; inner = []
    for z, rx, ry, cy, T in rows:
        o, i = [], []
        for k in range(n + 1):
            t = -T + 2 * T * k / n
            p = Vector((math.sin(t) * rx, cy - math.cos(t) * ry, z))
            nr = Vector((math.sin(t) / rx, -math.cos(t) / ry, 0)).normalized()
            o.append(bm.verts.new(p)); i.append(bm.verts.new(p - nr * th))
        outer.append(o); inner.append(i)
    mi = P.mat_index(mat)
    def face(vs, want):
        f = bm.faces.new(vs); f.material_index = mi; f.normal_update()
        if f.normal.dot(want) < 0: f.normal_flip()
    for r in range(len(rows) - 1):
        for k in range(n):
            t = -rows[r][4] + 2 * rows[r][4] * (k + .5) / n
            out = Vector((math.sin(t), -math.cos(t), 0))
            face([outer[r][k], outer[r + 1][k], outer[r + 1][k + 1], outer[r][k + 1]], out)
            face([inner[r][k], inner[r][k + 1], inner[r + 1][k + 1], inner[r + 1][k]], -out)
        for k, sg in ((0, -1), (n, 1)):
            T = rows[r][4]
            side = Vector((math.cos(T) * sg, math.sin(T), 0))
            face([outer[r][k], inner[r][k], inner[r + 1][k], outer[r + 1][k]], side)
    for r, up in ((0, -1), (len(rows) - 1, 1)):
        for k in range(n):
            face([outer[r][k], outer[r][k + 1], inner[r][k + 1], inner[r][k]], Vector((0, 0, up if rows[-1][0] > rows[0][0] else -up)))


def ovenward(self, g):
    """화덕지기: 어깨가 넓은 덩치. 머리는 둥근 쇠 화덕 투구 — 앞에 아치형 화덕 아가리(가로 창살 사이로 불빛), 정수리에 짧은 굴뚝(끝에 불씨).
    무릎까지 오는 가죽 외투 위로 밀가루와 그을음이 앉은 두꺼운 앞치마, 가슴에 반달 쇠 명패(감찰국), 어깨엔 화덕 문짝을 두드려 편 견갑(손잡이 · 바람구멍),
    누빈 오븐 장갑, 등에 땔나무 한 다발, 오른 허리에 화덕 집게. 무기는 손잡이가 탄 화덕 쇠망치(ovensledge)."""
    s, V = self.s, self.V
    rnd = random.Random(1521)
    coat = rmat('top', .9, .08); apron = rmat('apron', .92, .04); mitt = rmat('gown', .85, .06)
    flour = rmat('bandage', .95, .02); glow = rmat('crest', .25, .9); wood = rmat('wood', .85, .08)
    iron = rmat('metal', .45, .6, .7); soot = rmat('dark', .9, .05)
    self.legs(g, rmat('bottom', .85, .1), rmat('shoe', .5, .4), boot=True, foot=1.18)
    skirt_w, rad = self.long_body(g, coat, hem=.5, flare=.85, grow=1.2, sleeve_w=.9)
    self.head(g, face=False)
    self.hands(g, mitt)
    sw = _spine_w(s)

    # ── 앞치마: 가슴받이부터 무릎 아래까지, 몸 앞면을 감싸는 굽은 판 (윗부분은 등뼈, 자락은 외투 자락과 같이 움직인다) ──
    th = .016 * s
    def ell(z, add):   # 그 높이 몸 앞면 타원 (옆 반지름 · 앞 반지름 · 앞뒤 중심)
        if z >= .96:
            return self.torso_r(z, 1.2, add)
        rx, ry = rad(z)
        return rx * s * self.bw + .022 + add, ry * s + .026 + add, .005 * s
    AP = ((1.42, .5), (1.32, .56), (1.2, .66), (1.08, .8), (.98, .9), (.86, .98), (.72, 1.02), (.58, 1.04), (.46, 1.04))
    def T_at(z):
        for (z0, t0), (z1, t1) in zip(AP, AP[1:]):
            if z1 <= z <= z0: return t1 + (t0 - t1) * (z - z1) / (z0 - z1)
        return AP[0][1] if z > AP[0][0] else AP[-1][1]
    def on(z, u, lift=.002):   # 앞치마 겉면 위의 점: u = -1(오른끝) ~ 1(왼끝)
        rx, ry, cy = ell(z, .014 + lift * s)
        t = u * T_at(z)
        return Vector((math.sin(t) * rx, cy - math.cos(t) * ry, z * s))
    P = Part(g + '.apron')
    _shell(P, [(z * s, *ell(z, .014), T) for z, T in AP], apron, th=th)
    for sx in (1, -1):   # 목끈
        limb(P, on(1.41, sx * .85, 0), V(sx * .07, .02, 1.52), [(0, .011 * s, .006 * s), (1, .011 * s, .006 * s)], apron, None, segs=4)
    # 허리끈 (앞치마를 외투에 묶은 끈 — 옆구리를 돌아 등에서 묶인다)
    rx, ry, cy = ell(1.0, .02)
    loft(P, [(Vector((0, cy, .99 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry), (Vector((0, cy, 1.01 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), rx, ry)], apron, None, segs=18, caps=(False, False))
    blob(P, Vector((0, cy + ry, 1.0 * s)), (.03 * s, .015 * s, .02 * s), apron, None, segs=8, rings=5)   # 등의 매듭
    # 가슴의 반달 쇠 명패: 둥근 쇠판에 반쪽만 그을음 (빵 반쪽 · 감찰국 표식)
    pc = on(1.3, .45, .004)
    blob(P, pc, (.026 * s, .006 * s, .026 * s), iron, None, segs=12, rings=5)
    blob(P, pc + Vector((-.009 * s, -.004 * s, 0)), (.014 * s, .004 * s, .022 * s), soot, None, segs=8, rings=4)
    # 밀가루 (아래쪽일수록 크고 짙게) · 그을음 얼룩 (밑단)
    for k in range(34):
        z = rnd.uniform(.5, 1.36)
        big = .55 + (1.36 - z) * .5
        blob(P, on(z, rnd.uniform(-.85, .85)), (rnd.uniform(.01, .024) * s * big, .004 * s, rnd.uniform(.008, .018) * s * big), flour, None, segs=6, rings=3)
    for k in range(9):
        blob(P, on(rnd.uniform(.48, .64), rnd.uniform(-.8, .8)), (rnd.uniform(.014, .03) * s, .004 * s, rnd.uniform(.01, .02) * s), soot, None, segs=6, rings=3)
    # 밀가루 손자국 하나 (앞치마 오른쪽 허벅지 쪽 — 손바닥 + 손가락 넷)
    hp = on(.74, -.35)
    blob(P, hp, (.024 * s, .004 * s, .026 * s), flour, None, segs=8, rings=4)
    for n in range(4):
        blob(P, hp + Vector(((n - 1.5) * .012 * s, 0, .036 * s)), (.005 * s, .004 * s, .013 * s), flour, None, segs=5, rings=3)
    ob = finish(P)
    bind(ob, self.arm, lambda co: sw(co) if co.z > 1.0 * s else skirt_w(co), subsurf=0); self.add(g, ob)

    # ── 외투 어깨 · 소매에 앉은 밀가루 ──
    P = Part(g + '.dust')
    for k in range(10):
        sx = 1 if k % 2 else -1
        a = rnd.uniform(-.6, .6)
        blob(P, V(sx * rnd.uniform(.12, .2), -.06 + a * .08, rnd.uniform(1.4, 1.47)), (rnd.uniform(.012, .022) * s, rnd.uniform(.012, .02) * s, .005 * s), flour, None, segs=6, rings=3)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)

    # ── 등의 땔나무 한 다발 (끈 둘로 묶었다) ──
    P = Part(g + '.wood')
    rxb, ryb, cyb = self.torso_r(1.25, 1.2, .0)
    by = cyb + ryb + .05 * s
    logs = [(-.075, .0, .02), (-.025, .02, -.03), (.025, .0, .04), (.075, .02, -.01), (0, .055, .0), (-.05, .06, .03), (.05, .06, -.02)]
    for x, dy, dz in logs:
        a = Vector((x * s + .03 * s, by + dy * s, (1.0 + dz) * s)); b = Vector((x * s - .03 * s, by + dy * s, (1.56 + dz) * s))
        r = rnd.uniform(.021, .027) * s
        limb(P, a, b, [(0, r, r), (1, r * .94, r * .94)], wood, None, segs=7, caps=(True, True))
        blob(P, b + Vector((0, 0, .002 * s)), (r * .8, r * .8, .004 * s), flour, None, segs=7, rings=3)   # 잘린 나뭇결 (밝게)
    for z in (1.12, 1.42):
        loft(P, [(Vector((0, by + .028 * s, (z - .012) * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .118 * s, .068 * s),
                 (Vector((0, by + .028 * s, (z + .012) * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), .118 * s, .068 * s)], soot, None, segs=14, caps=(False, False))
    for sx in (1, -1):   # 어깨끈
        limb(P, Vector((sx * .09 * s, by - .02 * s, 1.42 * s)), V(sx * .16, -.12, 1.4), [(0, .012 * s, .006 * s), (1, .012 * s, .006 * s)], soot, None, segs=4)
    ob = finish(P); bind(ob, self.arm, sw, subsurf=0); self.add(g, ob)

    # ── 오른 허리의 화덕 집게 (허리끈에 걸려 늘어진다) ──
    P = Part(g + '.tongs')
    rx, ry, cy = ell(1.0, .03)
    t0 = Vector((-rx, cy - ry * .15, .99 * s))
    for dx in (-.012, .012):
        limb(P, t0 + Vector((dx * s, 0, 0)), t0 + Vector((dx * 2.2 * s, -.01 * s, -.3 * s)), [(0, .007 * s, .007 * s), (1, .006 * s, .006 * s)], iron, None, segs=5)
    blob(P, t0, (.016 * s, .012 * s, .016 * s), iron, None, segs=8, rings=5)
    ob = finish(P); bind(ob, self.arm, lambda co: {'hips': 1.0}, subsurf=0); self.add(g, ob)

    # ── 어깨: 화덕 문짝을 두드려 편 견갑 (그을린 문짝 · 쇠 손잡이 · 불빛 새는 바람구멍 둘) · 누빈 오븐 장갑 손목 ──
    for k in 'LR':
        a = self.bones[f'upper_arm.{k}'][0]
        sx = 1 if k == 'L' else -1
        P = Part(f'{g}.door.{k}')
        c = a + Vector((sx * .045, 0, .095)) * s
        blob(P, c, (.135 * s, .125 * s, .06 * s), iron, None, segs=14, rings=8)
        blob(P, c + Vector((sx * .014, -.004, .034)) * s, (.105 * s, .098 * s, .03 * s), soot, None, segs=12, rings=6)   # 그을린 문짝
        h0 = c + Vector((sx * .02, -.06, .062)) * s; h1 = c + Vector((sx * .02, .06, .062)) * s
        limb(P, h0, h1, [(0, .009 * s, .009 * s), (1, .009 * s, .009 * s)], iron, None, segs=5)   # 손잡이
        for e in (h0, h1):
            limb(P, e, e - Vector((0, 0, .03 * s)), [(0, .007 * s, .007 * s), (1, .007 * s, .007 * s)], iron, None, segs=4)
        for dz in (-.002, .026):   # 바람구멍 (바깥쪽 비탈에 가로로 둘)
            v0 = c + Vector((sx * .118, -.045, dz)) * s; v1 = c + Vector((sx * .118, .045, dz)) * s
            limb(P, v0, v1, [(0, .006 * s, .005 * s), (1, .006 * s, .005 * s)], glow, None, segs=4)
        ob = finish(P); bind(ob, self.arm, rigid(f'upper_arm.{k}'), subsurf=0); self.add(g, ob)
        el, wr = self.bones[f'forearm.{k}'][0], self.bones[f'forearm.{k}'][1]
        P = Part(f'{g}.mitt.{k}')
        limb(P, el + (wr - el) * .5, wr, [(0, .062 * s, .062 * s), (.5, .07 * s, .07 * s), (1, .068 * s, .068 * s)], mitt, None, segs=12, caps=(False, True))
        for t in (.62, .78, .92):   # 누빈 줄
            p = el + (wr - el) * t
            limb(P, p - (wr - el).normalized() * .004 * s, p + (wr - el).normalized() * .004 * s, [(0, .072 * s, .072 * s), (1, .072 * s, .072 * s)], soot, None, segs=12)
        blob(P, el + (wr - el) * .8 + Vector((0, -.06, 0)) * s, (.02 * s, .01 * s, .016 * s), flour, None, segs=6, rings=3)
        ob = finish(P); bind(ob, self.arm, rigid(f'forearm.{k}'), subsurf=0); self.add(g, ob)

    # ── 머리: 둥근 쇠 화덕 투구 ──
    hc0, hs = _head_tools(self)
    hk = self.hk
    P = Part(g + '.helm')
    base = hs(V(0, .005, 1.52)); mid = hs(V(0, .005, 1.66))
    R0x, R0y = .122 * s * hk, .13 * s * hk
    rings = [(base, Vector((0, -1, 0)), Vector((1, 0, 0)), R0x * .96, R0y * .96),
             (base + (mid - base) * .5, Vector((0, -1, 0)), Vector((1, 0, 0)), R0x * 1.02, R0y * 1.02),
             (mid, Vector((0, -1, 0)), Vector((1, 0, 0)), R0x * 1.04, R0y * 1.04)]
    for n in range(1, 7):   # 둥근 지붕 (반구)
        a = n / 7 * math.pi / 2
        rings.append((mid + Vector((0, 0, math.sin(a) * .14 * s * hk)), Vector((0, -1, 0)), Vector((1, 0, 0)), R0x * 1.04 * math.cos(a) + .004 * s, R0y * 1.04 * math.cos(a) + .004 * s))
    loft(P, rings, iron, None, segs=18, caps=(False, True))
    top = mid + Vector((0, 0, .14 * s * hk))
    # 아래 테두리 (두꺼운 쇠띠 · 리벳)
    loft(P, [(base, Vector((0, -1, 0)), Vector((1, 0, 0)), R0x * 1.0, R0y * 1.0), (base + Vector((0, 0, .03 * s)), Vector((0, -1, 0)), Vector((1, 0, 0)), R0x * 1.0, R0y * 1.0)], soot, None, segs=18, caps=(False, False))
    for n in range(10):
        a = n / 10 * math.tau
        blob(P, base + Vector((math.sin(a) * R0x * 1.01, -math.cos(a) * R0y * 1.01, .015 * s)), (.007 * s, .007 * s, .007 * s), iron, None, segs=5, rings=3)
    # 앞의 아치형 화덕 아가리: 불빛 + 가로 창살 셋 + 그을린 테
    fy = (mid - base).y + base.y - R0y * 1.0
    mz = base.z + (mid.z - base.z) * .62
    mc = Vector((0, fy - .002 * s, mz))
    blob(P, mc + Vector((0, 0, -.008 * s)), (.066 * s, .008 * s, .042 * s), glow, None, segs=12, rings=6)
    blob(P, mc + Vector((0, 0, .03 * s)), (.054 * s, .008 * s, .026 * s), glow, None, segs=12, rings=6)
    for dz in (-.02, .004, .026):
        w = .064 if dz < .02 else .048
        limb(P, mc + Vector((-w * s, -.008 * s, dz * s)), mc + Vector((w * s, -.008 * s, dz * s)), [(0, .0045 * s, .004 * s), (1, .0045 * s, .004 * s)], soot, None, segs=4)
    for n in range(13):   # 아치 테 (위는 반원, 양옆은 곧게)
        t = n / 12
        if t < .25:
            p = Vector((-.072 * s, 0, (-.05 + t / .25 * .055) * s))
        elif t > .75:
            p = Vector((.072 * s, 0, (-.05 + (1 - t) / .25 * .055) * s))
        else:
            a = (t - .25) / .5 * math.pi
            p = Vector((-math.cos(a) * .072 * s, 0, (.005 + math.sin(a) * .052) * s))
        blob(P, mc + p + Vector((0, -.004 * s, 0)), (.011 * s, .007 * s, .011 * s), soot, None, segs=6, rings=4)
    limb(P, mc + Vector((-.08 * s, -.006 * s, -.056 * s)), mc + Vector((.08 * s, -.006 * s, -.056 * s)), [(0, .008 * s, .008 * s), (1, .008 * s, .008 * s)], iron, None, segs=5)   # 아가리 턱 (문턱)
    # 지붕의 그을음 (위로 갈수록 검게)
    for n in range(14):
        a = rnd.uniform(0, math.tau); e = rnd.uniform(.35, 1.2)
        p = mid + Vector((math.sin(a) * R0x * math.cos(e) * 1.05, -math.cos(a) * R0y * math.cos(e) * 1.05, math.sin(e) * .14 * s * hk))
        if p.y < fy + .03 * s and p.z < mz + .06 * s: continue   # 아가리 앞은 비운다
        blob(P, p, (.026 * s, .026 * s, .012 * s), soot, None, segs=6, rings=4)
    # 짧은 굴뚝 (뒤로 살짝) + 끝의 불씨
    cb = top + Vector((0, .03 * s, -.012 * s)); ct = cb + Vector((0, .012 * s, .085 * s))
    limb(P, cb, ct, [(0, .03 * s, .03 * s), (1, .026 * s, .026 * s)], iron, None, segs=10)
    limb(P, ct - Vector((0, 0, .012 * s)), ct + Vector((0, 0, .006 * s)), [(0, .034 * s, .034 * s), (1, .034 * s, .034 * s)], soot, None, segs=10)
    blob(P, ct + Vector((0, 0, .004 * s)), (.018 * s, .018 * s, .007 * s), glow, None, segs=8, rings=4)
    ob = finish(P); bind(ob, self.arm, lambda co: {'head': 1.0}, subsurf=0); self.add(g, ob)


NEW152 = {'ovenward': ovenward}
