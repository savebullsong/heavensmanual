"""57차: 구역을 옮길 때의 로딩 막대 위를 나는 우주새(유황앵무) — 3D로 만들어 날갯짓 여덟 장을 도트로 굽는다.
사용법: python3 bakeflybird.py apps/web/public/ui/cockatoo-fly.png 80 64
출력: 가로로 이어 붙인 여덟 칸 (투명 PNG). 게임은 CSS steps(8)로 돌린다 (loading.ts)
흰 몸 · 뒤로 눕힌 노란 볏 · 검은 부리와 눈 · 날개 안쪽과 꼬리 아래의 노란 기운 · 오른쪽(+X)으로 난다"""
import sys, os, math
import bpy, addon_utils
from mathutils import Vector, Matrix
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
from rig import Part, limb, blob, finish, mat

OUT = sys.argv[1]
CW = int(sys.argv[2]) if len(sys.argv) > 2 else 64
CH = int(sys.argv[3]) if len(sys.argv) > 3 else 48
SS = 4; N = 8
TMP = f'/tmp/flybird_{os.getpid()}'; os.makedirs(TMP, exist_ok=True)

sc = bpy.context.scene
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.resolution_x = CW * SS; sc.render.resolution_y = CH * SS
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3
world = bpy.data.worlds.new('w'); sc.world = world
world.use_nodes = True
bg = world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.5, .55, .65, 1); bg.inputs[1].default_value = .7
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'; cam_d.ortho_scale = float(os.environ.get("ORTHO", "2.25"))
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
eye = Vector((0.3, -1.0, 0.32)).normalized() * 20
cam.location = eye + Vector((0.0, 0, 0.2))
cam.rotation_euler = (-eye).to_track_quat('-Z', 'Y').to_euler()
def sun(direction, energy, color):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = energy; d.color = color; d.angle = math.radians(8)
    o = bpy.data.objects.new('sun', d); sc.collection.objects.link(o)
    o.rotation_euler = (-Vector(direction)).normalized().to_track_quat('-Z', 'Y').to_euler()
sun((-0.6, -0.5, 1.0), 4.2, (1, .97, .9))
sun((0.8, 0.4, 0.3), 1.6, (.75, .85, 1))

white = mat('feather', '#f6f3ec', .8, .2); cream = mat('feather2', '#e9e2d2', .85, .15)
yellow = mat('crest', '#f2c418', .6, .25); pale = mat('under', '#f3dc7c', .8, .15)
dark = mat('beak', '#2c2a2a', .45, .4); eyem = mat('eye', '#0c0c0e', .2, .7); skin = mat('ring', '#dfe6ee', .5, .2)
noW = lambda co: {}

P = Part('body')
blob(P, Vector((0, 0, 0)), (.34, .17, .16), white, noW, segs=18, rings=12)
blob(P, Vector((.13, 0, -.03)), (.2, .16, .17), white, noW, segs=16, rings=10)
blob(P, Vector((.38, 0, .1)), (.135, .12, .13), white, noW, segs=16, rings=11)
blob(P, Vector((.5, 0, .07)), (.065, .048, .055), dark, noW, segs=10, rings=7)
limb(P, Vector((.54, 0, .075)), Vector((.575, 0, .015)), [(0, .028, .028), (1, .006, .006)], dark, noW, segs=6)
blob(P, Vector((.49, 0, .015)), (.04, .035, .022), dark, noW, segs=8, rings=5)
for sy in (1, -1):
    blob(P, Vector((.44, sy * .095, .135)), (.03, .016, .03), skin, noW, segs=8, rings=5)
    blob(P, Vector((.445, sy * .104, .135)), (.018, .01, .019), eyem, noW, segs=8, rings=5)
for k in range(7):   # 볏: 날 때는 뒤로 눕는다
    a = (k - 3) * .02
    base = Vector((.36 - k * .012, a, .22))
    tip = base + Vector((-.2 - abs(k - 3) * .02, a * 1.8, .12 - abs(k - 3) * .02))
    limb(P, base, tip, [(0, .024, .014), (.6, .016, .01), (1, .004, .004)], yellow, noW, segs=6)
for k in range(5):   # 꼬리: 뒤로 펼친 깃, 아래는 연한 노랑
    y = (k - 2) * .045
    limb(P, Vector((-.28, y * .5, 0)), Vector((-.66, y * 1.6, -.05)), [(0, .05, .02), (.7, .055, .012), (1, .03, .006)], white if k % 2 else cream, noW, segs=8)
blob(P, Vector((-.42, 0, -.035)), (.14, .07, .015), pale, noW, segs=10, rings=5)
for sy in (1, -1):   # 접은 다리
    limb(P, Vector((-.02, sy * .05, -.12)), Vector((-.16, sy * .05, -.17)), [(0, .03, .03), (1, .02, .02)], dark, noW, segs=6)
body = finish(P)

def wing(side):
    W = Part(f'wing{side}')
    s = side
    # 안쪽(팔) · 바깥(손) 날개면: 납작한 타원체를 어깨에서 바깥으로 이어 붙인다
    for c, r, m in (((-.02, s * .2, 0), (.15, .2, .03), white), ((-.06, s * .48, 0), (.13, .17, .025), white), ((-.08, s * .2, -.018), (.12, .17, .012), pale)):
        blob(W, Vector(c), r, m, noW, segs=14, rings=7)
    for k in range(6):   # 첫째날개깃: 끝으로 부채처럼
        t = k / 5
        base = Vector((-.04 - t * .1, s * (.55 + t * .05), 0))
        tip = Vector((.02 - t * .3, s * (.98 - t * .18), -.01 + t * .01))
        limb(W, base, tip, [(0, .055, .012), (.6, .05, .01), (1, .02, .006)], white if k % 2 else cream, noW, segs=6)
    for k in range(5):   # 둘째날개깃 끝선 (뒷전)
        t = k / 4
        limb(W, Vector((-.08, s * (.08 + t * .4), 0)), Vector((-.24, s * (.1 + t * .42), -.005)), [(0, .045, .01), (1, .02, .006)], cream, noW, segs=6)
    ob = finish(W)
    ob.location = Vector((.1, s * .13, .08))
    return ob
wl, wr = wing(1), wing(-1)

frames = []
for f in range(N):
    ph = 2 * math.pi * f / N
    a = math.radians(28 + 52 * math.cos(ph))          # 위로 들었다가 아래로 내려친다
    fold = 0.82 + 0.18 * (0.5 + 0.5 * math.cos(ph + 0.6))
    wl.rotation_euler = (a, math.radians(-8 * math.sin(ph)), 0); wl.scale = (1, fold, 1)
    wr.rotation_euler = (-a, math.radians(-8 * math.sin(ph)), 0); wr.scale = (1, fold, 1)
    bob = -0.04 * math.cos(ph)
    for ob in (body, wl, wr): ob.location.z = (0.08 if ob is not body else 0) + bob
    body.rotation_euler = (0, math.radians(-4 + 3 * math.sin(ph)), 0)
    path = f'{TMP}/f{f}.png'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    im = Image.open(path).convert('RGBA').resize((CW, CH), Image.LANCZOS)
    px = im.load()
    for y in range(CH):   # 가장자리를 도트처럼 또렷하게 (반투명 테두리를 지운다)
        for x in range(CW):
            r, g, b, al = px[x, y]
            px[x, y] = (r, g, b, 255 if al >= 110 else 0)
    frames.append(im)
strip = Image.new('RGBA', (CW * N, CH))
for k, im in enumerate(frames): strip.paste(im, (k * CW, 0))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
strip.save(OUT, optimize=True)
print('flybird', OUT, strip.size)
