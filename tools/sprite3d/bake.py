"""인형 하나(성별·체형)를 만들고, 맡은 층(몸·머리·무기)을 모든 동작·4방향으로 굽는다.
사용법: python3 bake.py '<job json>' <출력폴더>
job = {"sex":"m","build":1,"child":false,"sets":[{"kind":"base","outfit":"casual","mode":"u"}, {"kind":"hair","style":"short"}, {"kind":"weapon","weapon":"bat"}]}
출력: <키>.png (L=구역×16+음영, A) 와 <키>.json (장면별 자리와 발 기준 위치)"""
import sys, os, json, math, time
import bpy, addon_utils
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
import rig, body, poses

job = json.loads(sys.argv[1]); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
TMP = f'/tmp/bake_{os.getpid()}'; os.makedirs(TMP, exist_ok=True)
# scale = 2 이면 같은 크기의 인물을 픽셀 두 배로 (더 섬세한 도트, 화면에서는 반으로 줄여 같은 크기)
SCALE = int(job.get('scale', 1))
CELL_W, CELL_H, FOOT = 96 * SCALE, 100 * SCALE, (48 * SCALE, 82 * SCALE)
MPP = .034 / SCALE; SS = 2; SAMPLES = int(job.get('samples', 10))
# 화면 기준 방향 → 인형이 도는 각도. 대각선 넷(se·sw·ne·nw)은 모든 동작, 상하좌우 넷(s·e·n·w)은 서기·걷기만
DIRS = {'se': 90, 'sw': 0, 'ne': 180, 'nw': 270, 's': 45, 'e': 135, 'n': 225, 'w': 315}
LREF = float(job.get('lref', .80))

sc = bpy.context.scene
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.dither_intensity = 0
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.resolution_x = CELL_W * SS; sc.render.resolution_y = CELL_H * SS
world = bpy.data.worlds.new('w'); sc.world = world
bg = world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .45, .55, 1); bg.inputs[1].default_value = .55
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
rot = Matrix.Rotation(math.radians(45), 3, 'Z') @ Matrix.Rotation(math.radians(60), 3, 'X')
up = rot @ Vector((0, 1, 0)); fwd = rot @ Vector((0, 0, -1)); right = rot @ Vector((1, 0, 0))
cam_d.ortho_scale = max(CELL_W, CELL_H) * MPP
# 정사영 카메라는 긴 변 기준으로 맞춰진다 → 세로가 길면 세로 기준
off_y = (FOOT[1] - CELL_H / 2) * MPP; off_x = (FOOT[0] - CELL_W / 2) * MPP
cam.matrix_world = Matrix.Translation(up * off_y - right * off_x - fwd * 30) @ rot.to_4x4()
sc.render.pixel_aspect_x = sc.render.pixel_aspect_y = 1
def sun(direction, energy, color, angle):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = energy; d.color = color; d.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', d); sc.collection.objects.link(o)
    o.rotation_euler = Vector(direction).normalized().to_track_quat('-Z', 'Y').to_euler()
sun(-(-right * .75 + (-fwd) * .55 + Vector((0, 0, 1.1))), 3.6, (1, .96, .9), 6)
sun(-(right * .6 + fwd * .9 + Vector((0, 0, .6))), 2.2, (.75, .85, 1), 10)

def engine(kind):
    if kind == 'cycles':
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False
        sc.cycles.max_bounces = 3; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.5
        sc.render.use_persistent_data = True
    else:
        sc.render.engine = 'BLENDER_WORKBENCH'
        sh = sc.display.shading
        sh.light = 'FLAT'; sh.color_type = 'MATERIAL'
        sh.show_shadows = False; sh.show_cavity = False; sh.show_object_outline = False
        try: sh.show_specular_highlight = False
        except Exception: pass
        sc.display.render_aa = 'OFF'

# ── 인형 ──
D = body.Doll(job['sex'], job.get('build', 1), job.get('child', False), job.get('monster', False))
# 머리카락·무기를 구울 때 가림막이 되는 몸 (괴물은 제 몸으로 가린다)
OCC = 'o.' + job.get('occluder', 'casual')
need_outfits = {s['outfit'] for s in job['sets'] if s['kind'] == 'base'} | {OCC[2:]}
for o in need_outfits: D.outfit(o)
for s in job['sets']:
    if s['kind'] == 'hair': D.hair(s['style'])
    if s['kind'] == 'weapon': D.weapon(s['weapon'])
    if s.get('bowdraw'): D.bowdraw()   # 121차 활 당기기
    if s['kind'] == 'armor' and ('a.' + s['piece']) not in D.groups: D.armor(s['piece'])
arm = D.arm; bones = D.bones
REST = {n: arm.data.bones[n].matrix_local.to_3x3().inverted() for n in bones}
AX = {'X': Vector((1, 0, 0)), 'Y': Vector((0, 1, 0)), 'Z': Vector((0, 0, 1))}
hk = D.hk; s = D.s
CONTACT = [('foot.L', 'tail', .03), ('foot.R', 'tail', .03), ('foot.L', 'head', .07 * s), ('foot.R', 'head', .07 * s),
           ('hips', 'head', .13 * s), ('spine', 'head', .12 * s), ('spine', 'tail', .12 * s), ('head', 'tail', .14 * s * hk), ('head', 'head', .1 * s),
           ('hand.L', 'tail', .04), ('hand.R', 'tail', .04), ('shin.L', 'head', .06), ('shin.R', 'head', .06), ('forearm.L', 'head', .04), ('forearm.R', 'head', .04)]

def pose(P, dirdeg):
    for pb in arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0)
    for bn, rots in P.items():
        if bn in ('pitch', 'roll') or bn.startswith('_'): continue   # 121차 '_bow' 같은 장면 표시 · 181차 'roll' = 옆으로 눕힘
        q = Quaternion()
        for ax, deg in rots: q = q @ Quaternion((REST[bn] @ AX[ax]).normalized(), math.radians(deg))
        arm.pose.bones[bn].rotation_quaternion = q
    arm.rotation_euler = (math.radians(P.get('pitch', 0)), math.radians(P.get('roll', 0)), math.radians(dirdeg + P.get('_yaw', 0)))   # 340차 _yaw: 누운 몸과 같은 쪽으로 다리를 뻗게
    arm.location = (0, 0, 0); bpy.context.view_layer.update()
    mw = arm.matrix_world; low = 9.0
    for bn, end, r in CONTACT:
        pb = arm.pose.bones[bn]
        z = (mw @ (pb.tail if end == 'tail' else pb.head)).z - r
        low = min(low, z)
    cx = cy = 0.0
    if P.get('_center'):   # 181차 누워 자는 몸: 엉덩이를 발 기준점에 (발끝이 기준이면 몸이 한쪽으로 길게 뻗어 칸 밖으로 나간다)
        hp = mw @ arm.pose.bones['spine'].head; cx, cy = -hp.x, -hp.y
    arm.location = (cx, cy, -low); bpy.context.view_layer.update()

def bow_frame(spec, P):
    """121차 활 당기기 장면: 당긴 시위(끝 둘은 활 끝, 가운데는 왼손 손가락)와 메긴 화살(왼손에서 활 손잡이를 지나 앞으로)을
    자세를 잡은 뒤 새로 만든다. 놓은 장면('loose')은 곧은 시위만 (화살은 날아갔다)"""
    for ob in [o for o in bpy.data.objects if o.name.startswith('bowdyn')]: bpy.data.objects.remove(ob, do_unlink=True)
    if not spec.get('bowdraw'): return
    drawn = P.get('_bow') == 'drawn'
    for ob in D.groups.get('w.bowloose', []): ob.hide_render = drawn
    if not drawn: return
    def M(bn):
        pb = arm.pose.bones[bn]; return arm.matrix_world @ pb.matrix @ arm.data.bones[bn].matrix_local.inverted()
    MR, ML, bp = M('hand.R'), M('hand.L'), D.bow_pts
    grip, tU, tD, nock = MR @ bp['grip'], MR @ bp['tipU'], MR @ bp['tipD'], ML @ D.bow_lgrip
    ax = (grip - nock).normalized(); head = grip + ax * .28
    string, wood, metal, crest = body.rmat('bandage', .6, .2, tag='wpn'), body.rmat('wood', .45, .4), body.rmat('metal', .3, .6, .9), body.rmat('crest', .7, .1)
    Pt = rig.Part('bowdyn')
    for a, b in ((tU, nock), (nock, tD)): rig.limb(Pt, a, b, [(0, .0045, .0045), (1, .0045, .0045)], string, None, segs=4)
    rig.limb(Pt, nock, head, [(0, .006, .006), (1, .006, .006)], wood, None, segs=4)
    rig.limb(Pt, head, head + ax * .07, [(0, .012, .012), (1, .001, .001)], metal, None, segs=4)
    side = ax.cross(Vector((0, 0, 1))); side = side.normalized() if side.length > 1e-4 else Vector((1, 0, 0))
    for sg in (1, -1): rig.limb(Pt, nock + ax * .012, nock + ax * .09 + side * sg * .026, [(0, .004, .004), (1, .002, .002)], crest, None, segs=3)
    ob = rig.finish(Pt); ob.hide_render = False

def bar_frame(spec, P):
    """261차 벤치프레스: 두 손 사이로 바벨(쇠 막대 · 양끝 원판)을 자세마다 새로 만든다 — 모든 층에 같이 두어(맨몸은 쇠 빛깔, 머리카락 · 방어구 층에선 가림막) 앞뒤 가림이 맞게"""
    for ob in [o for o in bpy.data.objects if o.name.startswith('bardyn')]: bpy.data.objects.remove(ob, do_unlink=True)
    if not P.get('_bar'): return
    def tip(bn):
        pb = arm.pose.bones[bn]; return arm.matrix_world @ ((pb.head + pb.tail) / 2)
    hl, hr = tip('hand.L'), tip('hand.R')
    ax = (hr - hl); ax = ax.normalized() if ax.length > 1e-4 else Vector((1, 0, 0))
    a0, a1 = hl - ax * .34, hr + ax * .34
    metal, dark = body.rmat('metal', .3, .6, .9), body.rmat('dark', .5, .2)
    Pt = rig.Part('bardyn')
    rig.limb(Pt, a0, a1, [(0, .013, .013), (1, .013, .013)], metal, None, segs=4)
    for e, sg in ((a0, 1), (a1, -1)):
        c = e + ax * sg * .05
        rig.limb(Pt, c - ax * .025, c + ax * .025, [(0, .11, .11), (1, .11, .11)], dark, None, segs=10)
        rig.limb(Pt, c + ax * sg * .045 - ax * .015, c + ax * sg * .045 + ax * .015, [(0, .085, .085), (1, .085, .085)], dark, None, segs=10)
    ob = rig.finish(Pt); ob.hide_render = False

def show(groups):
    for g, obs in D.groups.items():
        for ob in obs: ob.hide_render = g not in groups

def idmode(keep):
    """keep: 그대로 둘 구역 이름들, 또는 'armor' (방어구 재질만). 나머지는 가림막 = 0"""
    for m in body.all_rmats():
        rid = int(m['rid'])
        region = [k for k, v in body.REG.items() if v == rid][0]
        if keep == 'armor': ok = m.get('tag', '') == 'armor'
        else: ok = keep is None or ((region in keep or ('wpn' in keep and m.get('tag', '') == 'wpn')) and m.get('tag', '') != 'armor')
        if keep is None and m.get('tag', '') == 'armor': ok = False
        m.diffuse_color = body.id_color(rid if ok else 0)

def frames_for(spec):
    A = _frames_for(spec)
    for k in spec.get('extra', []): A[k] = poses.GEST[job['gest']] if k == 'gest' else poses.EXTRA[k]
    for an, ek in (job.get('anims') or {}).items(): A[an] = poses.EXTRA[ek]   # 259차: 동작을 통째로 바꾼다 (주저앉은 구르마)   # 16차: heavy(양손 무기) · sit(앉기) · 42차 gest(주요 인물의 고유 동작)
    if job.get('armsup') and spec['kind'] == 'base':   # 83차 주식 아저씨: 서기 · 걷기 내내 두 팔을 머리 위로 (표지판)
        for an in ('idle', 'walk'):
            if an in A: A[an] = [poses.armsup(P, i / max(1, len(A[an]))) for i, P in enumerate(A[an])]
    st = job.get('stride')   # 37차: 끌리는 치마를 입은 몸은 보폭을 줄인다 (다리가 치맛자락 밖으로 나오지 않게)
    if st and spec['kind'] == 'base':
        for an in ('walk', 'idle'):
            if an in A: A[an] = [{bn: ([(ax, d * st) for ax, d in r] if isinstance(r, list) and bn.split('.')[0] in ('thigh', 'shin', 'foot') else r) for bn, r in P.items()} for P in A[an]]
    return A

def _frames_for(spec):
    if spec['kind'] == 'base':
        A = poses.anims('u' if spec['mode'] == 'w' else spec['mode'])
        if spec['mode'] == 'w': A = {k: A[k] for k in ('idle', 'walk')}
        return A
    if spec['kind'] == 'hair':
        A = poses.anims('u')
        if D.child: return {k: A[k] for k in ('idle', 'walk')}
        A['swing'] = poses.SWING; A['shoot'] = poses.SHOOT
        return A
    if spec['kind'] == 'armor': return poses.anims(spec['mode'])
    w = spec['weapon']
    return poses.anims('g' if w in ('pistol', 'shotgun', 'bow', 'flamer', 'rifle', 'smg') else 'm')

def key_for(spec):
    if D.monster: return f"b-{D.mkey}-{spec['outfit']}-{spec.get('mode', 'm')}" if spec['kind'] == 'base' else f"w-{D.mkey}-{spec['weapon']}"
    if spec['kind'] == 'armor': return f"a-{D.sex}{job.get('build', 1)}-{spec['piece']}-{spec['mode']}"
    who = ('kc' if D.child == 'kid' else 'c') if D.child else f"{D.sex}{job.get('build', 1)}" if spec['kind'] == 'base' else D.sex
    if spec['kind'] == 'base': return f"b-{who}-{spec['outfit']}-{spec['mode']}"
    if spec['kind'] == 'hair': return f"h-{('kc' if D.child == 'kid' else 'c') if D.child else D.sex}-{spec['style']}"
    return f"w-{D.sex}-{spec['weapon']}"

# 43차 crisp: 손으로 찍은 도트처럼 — 음영을 몇 단으로 끊고, 3D 눈 자리에 또렷한 눈 픽셀을 찍는다 (보이는 쪽 눈만, 살 위에만)
CRISP = bool(job.get('crisp'))
BANDS = np.array([2, 5, 8, 11, 13])
EYES = {}
def eye_points():
    """지금 자세에서 두 눈 앞쪽 끝의 화면 자리 (보이는 눈만) — 출력 해상도 픽셀"""
    from bpy_extras.object_utils import world_to_camera_view
    hcr = Vector((0, -.005, 1.615)) * s; hc2 = hcr + Vector((0, 0, (hk - 1) * .10 * s))
    pb = arm.pose.bones['head']; M = arm.matrix_world @ pb.matrix @ arm.data.bones['head'].matrix_local.inverted()
    out = []
    for sx in (1, -1):
        p = hc2 + (Vector((sx * .034, -.1, 1.625)) * s - hcr) * hk
        n = (M.to_3x3() @ (p - hc2)).normalized()
        if n.dot(-fwd) < .2: continue
        q = world_to_camera_view(sc, cam, M @ p)
        out.append((q.x * CELL_W, (1 - q.y) * CELL_H))
    return out

def decode(shade_png, id_png, eyes=()):
    a = np.asarray(Image.open(shade_png).convert('RGBA'), dtype=np.float32) / 255
    b = np.asarray(Image.open(id_png).convert('RGBA'))
    H, W = a.shape[0] // SS, a.shape[1] // SS
    lum = (a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114)
    alpha = a[..., 3]
    rid = np.where(b[..., 3] > 127, np.clip(np.round((b[..., 0].astype(np.float32) - 8) / 16), 0, 15), -1).astype(np.int16)
    blk = lambda x: x.reshape(H, SS, W, SS).transpose(0, 2, 1, 3).reshape(H, W, SS * SS)
    L, A, R = blk(lum), blk(alpha), blk(rid)
    counts = np.stack([(R == k).sum(-1) for k in range(16)], -1)
    maj = counts.argmax(-1)
    has = counts.max(-1) > 0
    sel = (R == maj[..., None])
    shade = (L * sel).sum(-1) / np.maximum(1, sel.sum(-1))
    cover = A.mean(-1)
    opaque = has & (maj > 0) & (cover >= .45)
    lvl = np.clip(np.round(shade / LREF * 11), 0, 15).astype(np.uint8)
    if CRISP: lvl = BANDS[np.abs(lvl[..., None].astype(np.int16) - BANDS[None, None, :]).argmin(-1)].astype(np.uint8)
    val = (maj.astype(np.uint8) * 16 + lvl).astype(np.uint8)
    for ex, ey in eyes:
        x, y = int(ex), int(ey)
        for dy in range(2 if SCALE >= 3 else 1):
            if 0 <= y + dy < H and 0 <= x < W and opaque[y + dy, x] and maj[y + dy, x] == 1: val[y + dy, x] = 6 * 16 + 2
    return np.where(opaque, val, 0).astype(np.uint8), np.where(opaque, 255, 0).astype(np.uint8)

def pack(key, items, merge=False):
    """items: [(frame name, L, A)] → 잘라서 한 장에 모은다. merge면 이미 구운 장면에 덧붙인다"""
    rects = []
    if merge and os.path.exists(f'{OUT}/{key}.json'):
        old = json.load(open(f'{OUT}/{key}.json'))
        im = np.asarray(Image.open(f'{OUT}/{key}.png').convert('LA'))
        new = {n for n, _, _ in items}
        for name, m in old.items():
            if name in new or name.startswith('_'): continue
            if not m: rects.append((name, None)); continue
            px, py, w, h, ox, oy = m
            rects.append((name, (ox + FOOT[0], oy + FOOT[1], w, h, im[py:py + h, px:px + w, 0].copy(), im[py:py + h, px:px + w, 1].copy())))
    for name, L, A in items:
        ys, xs = np.nonzero(A)
        if len(xs) == 0: rects.append((name, None)); continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rects.append((name, (x0, y0, x1 - x0, y1 - y0, L[y0:y1, x0:x1], A[y0:y1, x0:x1])))
    W = 512; x = y = rowh = 0; place = {}
    for name, r in sorted(rects, key=lambda t: -(t[1][3] if t[1] else 0)):
        if not r: place[name] = None; continue
        w, h = r[2], r[3]
        if x + w > W: x = 0; y += rowh + 1; rowh = 0
        place[name] = (x, y); x += w + 1; rowh = max(rowh, h)
    Ht = y + rowh + 1
    img = np.zeros((Ht, W, 2), np.uint8)
    meta = {}
    for name, r in rects:
        if not r: meta[name] = None; continue
        px, py = place[name]; x0, y0, w, h, L, A = r
        img[py:py + h, px:px + w, 0] = L; img[py:py + h, px:px + w, 1] = A
        meta[name] = [int(px), int(py), int(w), int(h), int(x0 - FOOT[0]), int(y0 - FOOT[1])]
    if SCALE > 1: meta['_px'] = [SCALE]  # 이 층의 픽셀 밀도 (게임이 층마다 맞춰 합친다)
    Image.fromarray(img, 'LA').save(f'{OUT}/{key}.png', optimize=True)
    json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))

def verify(spec, key, groups, keep, names):
    """252차: 옛 자세(poses_old)로 이 그림의 장면 몇 개를 다시 구워, 지금 그림과 같은지 본다 — 같아야 이 job의 인형 설정이 맞다.
    다르면 (설정을 잘못 짚었다) 아무것도 쓰지 않고 3으로 끝낸다"""
    global poses
    import poses_old
    old = json.load(open(f'{OUT}/{key}.json')); im = np.asarray(Image.open(f'{OUT}/{key}.png').convert('LA'))
    keep_mod = poses; poses = keep_mod if job.get('verify_cur') else poses_old   # 254차 verify_cur: 지금 자세로 맞춰 본다 (252차에 다시 구운 그림)
    try: A = frames_for(spec)
    finally: poses = keep_mod
    for nm in names:
        an, dn, i = nm.rsplit('-', 2)
        P = A[an][int(i)]; dd = DIRS[dn]
        engine('cycles'); show(groups); pose(P, dd); bow_frame(spec, P); sc.render.filepath = f'{TMP}/v_s.png'; bpy.ops.render.render(write_still=True)
        engine('workbench'); idmode(keep); pose(P, dd); bow_frame(spec, P); sc.render.filepath = f'{TMP}/v_i.png'; bpy.ops.render.render(write_still=True)
        idmode(None); bow_frame({}, {})
        L, Al = decode(f'{TMP}/v_s.png', f'{TMP}/v_i.png')
        ys, xs = np.nonzero(Al); r = old.get(nm)
        if r is None or len(xs) == 0:
            if r is None and len(xs) == 0: continue
            print(f'[verify] FAIL {key} {nm} empty', flush=True); sys.exit(3)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        px, py, w, h, ox, oy = r
        same_rect = (w, h, ox, oy) == (x1 - x0, y1 - y0, x0 - FOOT[0], y0 - FOOT[1])
        diff = 1.0
        if same_rect:
            diff = float((im[py:py + h, px:px + w, 1] != Al[y0:y1, x0:x1]).mean() + (np.abs(im[py:py + h, px:px + w, 0].astype(int) - L[y0:y1, x0:x1].astype(int)) > 1).mean())
        if not same_rect or diff > .06:
            print(f'[verify] FAIL {key} {nm} rect={same_rect} diff={diff:.3f}', flush=True); sys.exit(3)
        print(f'[verify] ok {key} {nm} diff={diff:.3f}', flush=True)

def audit(mod):
    """252차: 동작마다 얼굴이 향하는 쪽(위로 든 각도 · +면 고개가 뒤로 젖혀져 하늘을 본다)과 허리가 숙은 각도 — 굽지 않고 숫자만"""
    out = {}
    keep_mod = globals()['poses']; globals()['poses'] = mod
    try: A = frames_for({'kind': 'base', 'mode': job.get('audit_mode', 'm'), 'outfit': 'casual', 'extra': list(poses.EXTRA) if False else ['bow', 'stab', 'heavy', 'kick']})
    finally: globals()['poses'] = keep_mod
    for an, lst in A.items():
        if an not in ('swing', 'punch', 'stab', 'shoot', 'bow', 'heavy', 'kick', 'hit', 'idle'): continue
        rows = []
        for P in lst:
            pose(P, 0)
            def front(bn):
                pb = arm.pose.bones[bn]; M = arm.matrix_world @ pb.matrix @ arm.data.bones[bn].matrix_local.inverted()
                v = (M.to_3x3() @ Vector((0, -1, 0))).normalized(); return v
            fh, fs = front('head'), front('spine')
            # 얼굴이 하늘 쪽(+z)으로 든 각도 · 허리가 앞으로 숙은 각도 · 얼굴과 가슴 사이(+면 가슴보다 고개를 뒤로 젖혔다)
            up = math.degrees(math.asin(max(-1, min(1, fh.z)))); lean = math.degrees(math.asin(max(-1, min(1, -fs.z))))
            rows.append([round(up, 1), round(lean, 1), round(up + lean, 1)])
        out[an] = rows
    return out
if job.get('audit'):
    import poses_old
    print('AUDIT ' + json.dumps({'new': audit(poses), 'old': audit(poses_old)}), flush=True)
    sys.exit(0)

t0 = time.time(); total = 0
for spec in job['sets']:
    key = key_for(spec)
    if spec['kind'] == 'base':
        groups = {'o.' + spec['outfit']}; keep = None
    elif spec['kind'] == 'hair':
        groups = {'h.' + spec['style'], OCC}; keep = {'hair'}
    elif spec['kind'] == 'armor':
        groups = {'a.' + spec['piece'], OCC}; keep = 'armor'
    else:
        groups = ({'w.bowd', 'w.bowloose', OCC} if spec.get('bowdraw') else {'w.' + spec['weapon'], OCC}); keep = {'wood', 'metal', 'dark', 'crest', 'wpn'}
    show(groups)
    if job.get('verify'): verify(spec, key, groups, keep, job['verify'])
    if job.get('verify_only'): continue
    A = frames_for(spec)
    if job.get('only'): A = {k: v for k, v in A.items() if k in job['only']}
    dirs = {k: v for k, v in DIRS.items() if k in job.get('dirs', list(DIRS))}
    pick = job.get('pick') or {}   # 251차: 동작 안의 몇 장만 다시 (merge와 함께 — 나머지 장은 그대로 둔다)
    jobs = [(f'{an}-{dn}-{i}', P, dd) for dn, dd in dirs.items() for an, lst in A.items() for i, P in enumerate(lst) if an not in pick or i in pick[an]]
    engine('cycles')
    for name, P, dd in jobs:
        pose(P, dd); bow_frame(spec, P); bar_frame(spec, P); sc.render.filepath = f'{TMP}/{name}_s.png'; bpy.ops.render.render(write_still=True)
        if CRISP and spec['kind'] == 'base': EYES[name] = eye_points()
    engine('workbench'); idmode(keep)
    for name, P, dd in jobs:
        pose(P, dd); bow_frame(spec, P); bar_frame(spec, P); sc.render.filepath = f'{TMP}/{name}_i.png'; bpy.ops.render.render(write_still=True)
    idmode(None); bow_frame({}, {}); bar_frame({}, {})
    items = []
    for name, P, dd in jobs:
        L, Al = decode(f'{TMP}/{name}_s.png', f'{TMP}/{name}_i.png', EYES.get(name, ())); items.append((name, L, Al))
    pack(key, items, job.get('merge', False))
    total += len(jobs)
    print(f'[bake] {key} {len(jobs)} frames  {time.time() - t0:.0f}s', flush=True)
print(f'[bake] done {total} frames in {time.time() - t0:.0f}s', flush=True)
