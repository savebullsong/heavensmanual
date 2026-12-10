"""160차 파리: 개선문 (에투알 광장) — 색 그대로 구운 큰 그림 한 장 (낮 · 밤).
축척: 실제 1 m → 0.667 캐릭터 m (가로 · 세로 같게). 놓는 자리: 블렌더 원점 = 게임 칸 (i0, j0) 바닥, +X = +i, -Y = +j.
  앞면 둘 중 +X(동쪽 · 샹젤리제 쪽)가 큰 아치 면, -Y(남쪽)가 작은 아치 면.
사용법: python3 arc.py <출력폴더> [day] [night]"""
import sys, os, math, random, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
OUT0 = sys.argv[1]; WHAT0 = sys.argv[2:] or ['day', 'night']
sys.argv = [sys.argv[0], OUT0, 'none']
from street import *  # noqa
import street as S
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image

K = .6667                                   # 실제 m → 캐릭터 m
D, L = 22 * K, 45 * K                       # 깊이(X) · 길이(Y)
CX, CY = D / 2, -L / 2
TILE = S.T
NI, NJ = D / TILE, L / TILE                 # 칸 수 (게임 발자리)
print(f'[arc] footprint {NI:.2f} x {NJ:.2f} tiles', flush=True)

def stone_mat(name, base, scale=3.0, contrast=.1):
    return color_mat(name, base, 'noise', scale, contrast, .92)

def bool_cut(target, cutter):
    md = target.modifiers.new('cut', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = cutter; md.solver = 'EXACT'
    with bpy.context.temp_override(object=target, active_object=target):
        bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.data.objects.remove(cutter, do_unlink=True)

def tunnel(axis, c, r, zs, length, zfloor=-1):
    """axis 방향으로 뚫는 아치 굴 (반원 + 아래 네모)"""
    me = bpy.data.meshes.new('tn'); bm = bmesh.new()
    pts = [(-r, zfloor), (-r, zs)] + [(r * math.cos(math.pi - math.pi * k / 24), zs + r * math.sin(math.pi - math.pi * k / 24)) for k in range(1, 24)] + [(r, zs), (r, zfloor)]
    n = len(pts)
    if axis == 'X':
        vs = [bm.verts.new((c[0] - length / 2, c[1] + u, z)) for u, z in pts] + [bm.verts.new((c[0] + length / 2, c[1] + u, z)) for u, z in pts]
    else:
        vs = [bm.verts.new((c[0] + u, c[1] - length / 2, z)) for u, z in pts] + [bm.verts.new((c[0] + u, c[1] + length / 2, z)) for u, z in pts]
    bm.faces.new(vs[:n]); bm.faces.new(vs[n:][::-1])
    for k in range(n): bm.faces.new([vs[k], vs[(k + 1) % n], vs[n + (k + 1) % n], vs[n + k]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('tn', me); S.col.objects.link(o)
    return o

def ring_band(axis, c, r, zs, y0, y1, w, m, n=40):
    """아치 둘레 테 (면에 붙은 반원 띠): axis 면의 바깥 쪽 y0..y1 두께"""
    for k in range(n):
        a0, a1 = math.pi * k / n, math.pi * (k + 1) / n
        pts = []
        for a in (a0, a1):
            for rr in (r, r + w):
                pts.append((rr * math.cos(a), zs + rr * math.sin(a)))
        q = [pts[0], pts[2], pts[3], pts[1]]
        me = bpy.data.meshes.new('rb'); vs = []
        for d in (y0, y1):
            for u, z in q:
                vs.append(Vector((d, c + u, z)) if axis == 'X' else Vector((c + u, d, z)))
        me.from_pydata(vs, [], [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]); me.materials.append(m)
        o = bpy.data.objects.new('rb', me); S.col.objects.link(o)

def faceblock(face, u0, u1, z0, z1, out, m, bevel=.02):
    """면에 붙는 상자: face 'E'(+X 면) · 'W' · 'S'(-Y 면) · 'N', u = 면을 따라 (E/W: y, S/N: x), out = 튀어나온 깊이"""
    if face == 'E': return box(D - .02, u0, z0, D + out, u1, z1, m, bevel=bevel)
    if face == 'W': return box(-out, u0, z0, .02, u1, z1, m, bevel=bevel)
    if face == 'S': return box(u0, -L - out, z0, u1, -L + .02, z1, m, bevel=bevel)
    return box(u0, -.02, z0, u1, out, z1, m, bevel=bevel)

def limb(p0, p1, r0, r1, m, seg=8):
    """두 점을 잇는 가늘어지는 원기둥 (팔 · 다리 · 몸통)"""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; ln = d.length
    if ln < 1e-4: return None
    me = bpy.data.meshes.new('lb'); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=ln)
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('lb', me); S.col.objects.link(o)
    o.location = (p0 + p1) / 2; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for pg in me.polygons: pg.use_smooth = True
    return o

def ell(c, r, sc3, m):
    o = sphere(Vector(c), r, m); o.scale = sc3; return o

def figure(F, u, z, h, m, seed, depth=1.0, wings=False, pose=None):
    """사람 하나 (조각): F(u, v, z) → 세계 좌표 (v = 면 밖으로). depth < 1 이면 납작한 돋을새김"""
    rnd = random.Random(seed)
    k = h / 1.8
    sv = depth
    hip = (u, .25 * k * sv, z + .95 * k)
    lean = (rnd.random() - .5) * .5 * k
    sh = (u + lean, .28 * k * sv, z + 1.5 * k)
    stride = (rnd.random() - .2) * .45 * k
    # 다리
    for s in (-1, 1):
        foot = (u + s * .14 * k + (stride if s > 0 else -stride * .4), (.22 + rnd.random() * .1) * k * sv, z)
        knee = ((hip[0] + foot[0]) / 2 + s * .03 * k, (.35 * k) * sv, z + .5 * k)
        limb(F(*hip), F(*knee), .1 * k, .08 * k, m); limb(F(*knee), F(*foot), .08 * k, .06 * k, m)
    # 몸통 · 옷자락
    limb(F(*hip), F(*sh), .17 * k, .2 * k, m)
    o = ell(F(u + lean * .3, .26 * k * sv, z + .82 * k), .22 * k, (1.2, max(.35, sv), 1.0), m)
    # 머리
    head = (sh[0] + lean * .3, .3 * k * sv, z + 1.72 * k)
    sphere(Vector(F(*head)), .12 * k, m)
    # 팔 (들어 올리거나 앞으로)
    for s in (-1, 1):
        a = rnd.choice((0.2, 1.1, 1.9, 2.5)) if pose is None else pose[s > 0]
        ln = .62 * k
        hand = (sh[0] + s * (.2 * k + math.sin(a) * ln * .9), (.3 + .25 * rnd.random()) * k * sv, sh[2] - math.cos(a) * ln)
        limb(F(sh[0] + s * .18 * k, .28 * k * sv, sh[2] - .02 * k), F(*hand), .065 * k, .05 * k, m)
    if wings:
        for s in (-1, 1):
            root = F(sh[0] + s * .1 * k, .18 * k * sv, sh[2])
            tip = F(sh[0] + s * .95 * k, .1 * k * sv, sh[2] + .95 * k)
            low = F(sh[0] + s * .55 * k, .14 * k * sv, sh[2] - .45 * k)
            slab([root, tip, low], m, .05 * k)

def faceF(face, base=0.):
    """면 좌표 (u = 면을 따라, v = 바깥으로, z) → 세계 좌표"""
    if face == 'E': return lambda u, v, z: (D + base + v, u, z)
    if face == 'W': return lambda u, v, z: (-base - v, u, z)
    if face == 'S': return lambda u, v, z: (u, -L - base - v, z)
    return lambda u, v, z: (u, base + v, z)

def sculpture(face, u, z0, h, w, m, m2, seed):
    """기둥 아래 조각 무리: 받침돌 위에 사람 넷 + 위에 날개 단 여신 (팔을 뻗은)"""
    rnd = random.Random(seed)
    faceblock(face, u - w / 2, u + w / 2, z0, z0 + .9, 1.35, m2, bevel=.04)
    faceblock(face, u - w / 2 + .15, u + w / 2 - .15, z0 + .9, z0 + 1.15, 1.2, m2, bevel=.03)
    F = faceF(face, .15)
    zb = z0 + 1.15; fh = h * .5
    for q in range(4):
        figure(F, u + (q - 1.5) * w * .22 + (rnd.random() - .5) * .3, zb + (rnd.random() * .3 if q % 2 else 0), fh * (.9 + rnd.random() * .2), m, seed * 10 + q, depth=1.6)
    for q in range(2):                                   # 쓰러진 사람 · 옷자락 덩이 (아래)
        ell(F(u + (q - .5) * w * .4, .55, zb + .3), .5, (1.6, .7, .45), m)
    figure(F, u + (rnd.random() - .5) * .4, zb + fh * .95, fh * 1.05, m, seed * 10 + 9, depth=1.2, wings=True, pose=(2.6, 2.6))

def relief(face, u0, u1, z0, z1, m, m2, seed, n=7, wings=False):
    """돋을새김 판: 테두리 + 바탕 + 납작한 사람들"""
    rnd = random.Random(seed)
    faceblock(face, u0 - .14, u1 + .14, z0 - .14, z1 + .14, .12, m2, bevel=.02)
    faceblock(face, u0, u1, z0, z1, .05, m, bevel=0)
    F = faceF(face, .05)
    fh = (z1 - z0) * .78
    for q in range(n):
        uu = u0 + (u1 - u0) * (q + .5) / n + (rnd.random() - .5) * .2
        figure(F, uu, z0 + .1, fh * (.85 + rnd.random() * .2), m2, seed * 31 + q, depth=.35, wings=wings and q == n // 2)

def frieze(face, u0, u1, z0, z1, m, seed):
    """큰 띠: 사람 행렬 (낮은 돋을새김, 고르게)"""
    rnd = random.Random(seed)
    F = faceF(face, .12)
    n = int(abs(u1 - u0) / .55)
    for q in range(n):
        uu = u0 + (u1 - u0) * (q + .5) / n
        figure(F, uu, z0 + .1, (z1 - z0) * .8, m, seed * 7 + q, depth=.3)

def build():
    random.seed(1)
    st = stone_mat('st', '#d3cab7', 2.5, .12)
    st2 = stone_mat('st2', '#cbc1ad', 3.5, .1)          # 그늘진 돌 (돋을새김 바탕)
    st3 = stone_mat('st3', '#e2dac9', 2.0, .08)         # 밝은 쇠시리
    dark = stone_mat('dk', '#8e8676', 6, .1)
    Hc = 37.2 * K                                       # 처마 아래
    # 몸통
    body = box(0, -L, 0, D, 0, Hc, st, bevel=0)
    # 큰 아치 (X 방향으로 관통): 폭 14.62 · 높이 29.19
    Rm, Zm = 7.31 * K, (29.19 - 7.31) * K
    bool_cut(body, tunnel('X', (CX, CY), Rm, Zm, D + 4))
    # 작은 아치 (Y 방향으로 관통): 폭 8.44 · 높이 18.68
    Rs, Zs = 4.22 * K, (18.68 - 4.22) * K
    bool_cut(body, tunnel('Y', (CX, CY), Rs, Zs, L + 4))
    # 아치 안쪽 천장: 격자 소란 (어두운 네모 줄)
    for k in range(1, 12):
        a = math.pi * k / 12
        y = CY + (Rm - .05) * math.cos(a); z = Zm + (Rm - .05) * math.sin(a)
        for xx in range(4):
            x0 = .6 + xx * (D - 1.2) / 4
            box(x0 + .15, y - .14, z - .14, x0 + (D - 1.2) / 4 - .15, y + .14, z + .14, dark, bevel=0)
    # 바닥 받침 (기단)
    box(-.35, -L - .35, 0, D + .35, .35, .9, st2, bevel=.03)
    for face in ('E',):
        # 큰 아치 테 · 아치 시작 띠(임포스트)
        x = D if face == 'E' else 0
        ring_band('X', CY, Rm, Zm, x - (0 if face == 'E' else .3), x + (.3 if face == 'E' else 0), .55, st3)
        for s in (-1, 1):
            faceblock(face, CY + s * Rm - (0 if s > 0 else .9), CY + s * Rm + (.9 if s > 0 else 0), Zm - .45, Zm, .3, st3)
        # 아치 위 쐐기돌
        faceblock(face, CY - .55, CY + .55, Zm + Rm - .2, Zm + Rm + 1.4, .45, st3, bevel=.03)
        # 승리의 여신 (아치 위 삼각 자리, 낮은 돋을새김)
        for s in (-1, 1):                                  # 아치 어깨의 날개 단 여신 (틀 없이 벽에 낮게)
            figure(faceF(face, 0), CY + s * (Rm + 1.5), Zm + .9, 2.7, st3, 300 + s, depth=.35, wings=True, pose=(2.2, 2.2))
        # 기둥마다 조각 무리 (아래) + 돋을새김 판 (위)
        for s, sd in ((-1, 10), (1, 20)):
            u = CY + s * (Rm + (L / 2 - Rm) / 2)
            sculpture(face, u, .9, 7.6 * K * 1.35, 5.2, st, st2, sd + (0 if face == 'E' else 50))
            uu = u + s * .35
            relief(face, uu - 2.45, uu + 2.45, 18.2 * K, 27.0 * K, st2, st, sd + 5 + (0 if face == 'E' else 50), n=7)
    for face in ('S',):
        y = -L if face == 'S' else 0
        ring_band('Y', CX, Rs, Zs, y - (.3 if face == 'S' else 0), y + (0 if face == 'S' else .3), .45, st3)
        faceblock(face, CX - .45, CX + .45, Zs + Rs - .15, Zs + Rs + 1.1, .4, st3, bevel=.03)
        for s in (-1, 1):
            faceblock(face, CX + s * Rs - (0 if s > 0 else .7), CX + s * Rs + (.7 if s > 0 else 0), Zs - .35, Zs, .25, st3)
        relief(face, CX - 4.0, CX + 4.0, Zs + Rs + 1.6, 27.0 * K, st2, st, 70 + (0 if face == 'S' else 7), n=9)
    # 모서리 가는 기둥 띠 (세로 쇠시리)
    for (x0, y0) in ((0, 0), (D, 0), (0, -L), (D, -L)):
        box(x0 - .28, y0 - .28, .9, x0 + .28, y0 + .28, Hc - 1.2, st3, bevel=.04)
    # 큰 띠 (프리즈): 사람 행렬 돋을새김 띠 + 위아래 쇠시리
    fz0, fz1 = 31.0 * K, 35.2 * K
    box(-.25, -L - .25, fz0 - .3, D + .25, .25, fz0, st3, bevel=.02)
    box(-.12, -L - .12, fz0, D + .12, .12, fz1, st2, bevel=0)
    frieze('E', -.4, -L + .4, fz0, fz1, st, 5)
    frieze('S', .4, D - .4, fz0, fz1, st, 6)
    box(-.3, -L - .3, fz1, D + .3, .3, fz1 + .35, st3, bevel=.02)
    # 큰 처마
    box(-.55, -L - .55, Hc - .1, D + .55, .55, Hc + .55, st3, bevel=.05)
    box(-.75, -L - .75, Hc + .55, D + .75, .75, Hc + .9, st, bevel=.04)
    for k in range(80):                                  # 처마 밑 받침 (모딜리온)
        t = k / 80; per = 2 * (D + L); p = t * per
        if p < L: box(D + .35, -p - .12, Hc - .15, D + .7, -p + .12, Hc + .1, st3, bevel=0)
        elif p < L + D: q = p - L; box(D - q - .12, -L - .7, Hc - .15, D - q + .12, -L - .35, Hc + .1, st3, bevel=0)
    # 다락층 (아티크): 둥근 방패 30개 띠
    A0, A1 = Hc + .9, 50 * K - 1.0
    box(.15, -L + .15, A0, D - .15, -.15, A1, st, bevel=.02)
    box(.05, -L + .05, A0, D - .05, -.05, A0 + .35, st3, bevel=.02)
    for k in range(10):
        y = -L * (k + .5) / 10
        cyl(Vector((D - .1, y, (A0 + A1) / 2)), 'X', .18, .62, st3, 20)
        cyl(Vector((D - .02, y, (A0 + A1) / 2)), 'X', .1, .42, st2, 20)
    for k in range(5):
        x = D * (k + .5) / 5
        cyl(Vector((x, -L + .1, (A0 + A1) / 2)), 'Y', .18, .62, st3, 20)
        cyl(Vector((x, -L + .02, (A0 + A1) / 2)), 'Y', .1, .42, st2, 20)
    box(-.05, -L - .05, A1, D + .05, .05, A1 + .55, st3, bevel=.03)
    box(.1, -L + .1, A1 + .55, D - .1, -.1, A1 + .95, st, bevel=.03)
    top = A1 + .95
    box(.12, -L + .12, top - .02, D - .12, -.12, top + .02, stone_mat('pv', '#b9b2a4', 9, .18), bevel=0)   # 전망대 바닥 돌
    for k in range(1, 9):
        y = -L * k / 9
        box(.12, y - .02, top + .02, D - .12, y + .02, top + .03, dark, bevel=0)
    for (x0, y0, x1, y1) in ((.1, -L + .1, D - .1, -L + .4), (.1, -.4, D - .1, -.1), (.1, -L + .4, .4, -.4), (D - .4, -L + .4, D - .1, -.4)):
        box(x0, y0, top, x1, y1, top + .55, st3, bevel=.02)                   # 전망대 둘레 난간
    box(D * .3, -L * .55, top, D * .7, -L * .45, top + 1.4, st2, bevel=.03)   # 계단 집
    box(D * .3 - .1, -L * .55 - .1, top + 1.4, D * .7 + .1, -L * .45 + .1, top + 1.55, st3, bevel=.02)
    return 50 * K

def lights_night():
    for o in list(S.col.objects):
        if o.type == 'LIGHT': bpy.data.objects.remove(o, do_unlink=True)
    bgn = S.world.node_tree.nodes['Background']; bgn.inputs[0].default_value = (.05, .07, .14, 1); bgn.inputs[1].default_value = .35
    for (pos, tgt, e) in (((D + 14, CY + 10, 1.5), (D, CY, 16), 9000), ((CX + 10, -L - 14, 1.5), (CX, -L, 16), 6000), ((D + 12, CY - 12, 2), (D, CY - 8, 12), 5000)):
        ld = bpy.data.lights.new('sp', 'SPOT'); ld.energy = e; ld.color = (1, .82, .55); ld.spot_size = math.radians(70); ld.shadow_soft_size = 2
        o = bpy.data.objects.new('sp', ld); S.col.objects.link(o); o.location = pos
        o.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()

def render(tag):
    Htop = 50 * K
    zpx = Htop * S.ZP
    # 화면 범위: 원점(뒤 모서리) 기준 — +X 쪽 (NI 칸) 은 오른쪽 아래, -Y 쪽 (NJ 칸) 은 왼쪽 아래
    left = NJ * 32 + 60; right = NI * 32 + 60
    W = int(left + right); H = int(zpx + (NI + NJ) * 16 + 140)
    ax, ay = int(left), int(zpx + 70)
    frame(W, H, ax, ay)
    engine('cycles', int(os.environ.get('ARC_SAMPLES', 40 if tag == 'day' else 64)))
    sc.render.filepath = f'{S.TMP}/arc_{tag}.png'; bpy.ops.render.render(write_still=True)
    rgba = color_decode(f'{S.TMP}/arc_{tag}.png')
    ys, xs = np.nonzero(rgba[..., 3])
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    Image.fromarray(rgba[y0:y1, x0:x1], 'RGBA').save(f'{OUT0}/arc-{tag}.png', optimize=True)
    return {'ax': int(ax - x0), 'ay': int(ay - y0), 'w': int(x1 - x0), 'h': int(y1 - y0)}

clear()
build()
meta = {'ni': NI, 'nj': NJ, 'z': 50 * K * S.ZP}
if 'day' in WHAT0: meta['day'] = render('day'); print('[arc] day', meta['day'], flush=True)
if 'night' in WHAT0: lights_night(); meta['night'] = render('night'); print('[arc] night', meta['night'], flush=True)
json.dump(meta, open(f'{OUT0}/arc.json', 'w'))
print('[arc] done', flush=True)
