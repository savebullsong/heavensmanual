"""348차 4층 채굴장 다시: 용암 응고지(단) 위의 천공기 → 컨베이어 → 파쇄기 → 컨베이어 → 선별기 → 광차.
사용자가 준 조각(tools/mine342/src/{drill,crusher,screen,crust,strata,ore}.webp)에서 바닥판을 걷어 내고 '움직이는 데만' 따로 떼어 굽는다.
사용법: python3 bake348.py <낼 곳> [--no-bench] → 이어서 python3 pack348.py <낸 곳> (게임에 넣는다)   · 모두 두 배 그림(땅 한 칸 128×64 점) · 자리(anchor)는 mine348.json"""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'src'); OUT = sys.argv[1]
rng = np.random.default_rng(348)
load = lambda n: Image.open(os.path.join(SRC, n + '.webp')).convert('RGBA')
META = {}
def save(name, im, ax, ay, **kw):
    """ax, ay = 그림 안에서 기준 칸(꼭짓점)이 놓이는 점"""
    bb = im.getchannel('A').getbbox(); im = im.crop(bb); META[name] = dict(w=im.width, h=im.height, ax=round(ax - bb[0], 1), ay=round(ay - bb[1], 1), **kw)
    im.save(os.path.join(OUT, name + '.png')); return im
def poly(size, pts, soft=0):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m
def union(*ms):
    a = np.zeros_like(np.array(ms[0]))
    for m in ms: a = np.maximum(a, np.array(m))
    return Image.fromarray(a)
def masked(im, m):
    o = im.copy(); o.putalpha(Image.fromarray((np.array(im.getchannel('A')).astype(int) * np.array(m) // 255).astype('uint8'))); return o

# ───────────── 1. 용암 응고지: 굳은 용암을 이어 붙인 단 ─────────────
HB = 40  # 단의 높이 (한 배)
NI, NJ = 12, 8
def quilt(ex, ok, W, H, P=60, O=18, need=None, tries=3):
    """ok = 조각을 떼어 올 수 있는 왼쪽 위 점들. 겹치는 데는 가장 눈에 안 띄는 길로 자른다"""
    ys, xs = np.nonzero(ok); out = np.zeros((H + P, W + P, 3), float); S = P - O
    pats = np.stack([ex[y:y + P, x:x + P] for y, x in zip(ys, xs)]).astype(np.float32)
    for gy in range(0, H, S):
        for gx in range(0, W, S):
            if need is not None and not need[gy:gy + P, gx:gx + P].any(): continue
            cur = out[gy:gy + P, gx:gx + P]; M = np.zeros((P, P), bool)
            if gx: M[:, :O] = True
            if gy: M[:O, :] = True
            M &= cur.sum(-1) > 0
            if M.any():
                d = ((pats[:, M] - cur[M]) ** 2).sum((1, 2)); c = np.flatnonzero(d <= np.partition(d, tries)[tries] * 1.02); k = rng.choice(c)
            else: k = rng.integers(len(pats))
            p = pats[k]; keep = np.ones((P, P), bool)
            e = ((p - cur) ** 2).sum(-1)
            if gx and M[:, :O].any():
                E = e[:, :O].copy()
                for y in range(1, P): E[y] += np.minimum(np.minimum(np.r_[np.inf, E[y - 1][:-1]], E[y - 1]), np.r_[E[y - 1][1:], np.inf])
                x = int(E[-1].argmin())
                for y in range(P - 1, -1, -1):
                    keep[y, :x] &= ~M[y, :x]
                    if y: lo = max(0, x - 1); x = lo + int(E[y - 1][lo:x + 2].argmin())
            if gy and M[:O, :].any():
                E = e[:O, :].T.copy()
                for y in range(1, P): E[y] += np.minimum(np.minimum(np.r_[np.inf, E[y - 1][:-1]], E[y - 1]), np.r_[E[y - 1][1:], np.inf])
                x = int(E[-1].argmin())
                for y in range(P - 1, -1, -1):
                    keep[:x, y] &= ~M[:x, y]
                    if y: lo = max(0, x - 1); x = lo + int(E[y - 1][lo:x + 2].argmin())
            cur[keep] = p[keep]
    return out[:H, :W]
def bench():
    ex = load('crust'); A = np.array(ex).astype(float); h, w = A.shape[:2]; P = 60
    yy, xx = np.mgrid[:h, :w]; ins = (np.abs(xx - 260) / 256 + np.abs(yy - 130) / 128) < 0.93
    ins &= A[..., 3] > 250; c = np.cumsum(np.cumsum(ins, 0), 1); c = np.pad(c, ((1, 0), (1, 0)))
    full = (c[P:, P:] - c[:-P, P:] - c[P:, :-P] + c[:-P, :-P]) == P * P; ok = np.zeros_like(full); ok[::4, ::4] = full[::4, ::4]
    W, H = (NI + NJ) * 64, (NI + NJ) * 32; X0 = NJ * 64   # (0,0) 꼭짓점의 x
    v, u = np.mgrid[:H, :W]; a = (u + .5 - X0) / 64; b = (v + .5) / 32; ti, tj = (a + b) / 2, (b - a) / 2
    CA = '/tmp/mine348_top.npy'
    top = np.load(CA) if os.path.exists(CA) else quilt(A[..., :3], ok, W, H, P, 20, (ti > -.5) & (ti < NI + .5) & (tj > -.5) & (tj < NJ + .5))
    np.save(CA, top)
    # 앞 두 벽: 층층이 쌓인 용암 (strata의 결을 옆으로 이어 붙인다)
    S = np.array(load('strata')).astype(float); FH = HB * 2 + 10
    src = S[196:196 + FH, 96:486, :3]; PW = 64; okf = np.zeros((FH, src.shape[1]), bool)
    def strip(L):
        o = np.zeros((FH, L + PW, 3)); x = 0; O = 20
        while x < L:
            best = None
            for s in rng.permutation(src.shape[1] - PW)[:160]:
                p = src[:, s:s + PW]; d = ((p[:, :O] - o[:, x:x + O]) ** 2).sum() if x else 0
                if best is None or d < best[0]: best = (d, p)
            p = best[1]
            if x:
                e = ((p[:, :O] - o[:, x:x + O]) ** 2).sum(-1)
                for y in range(1, FH): e[y] += np.minimum(np.minimum(np.r_[np.inf, e[y - 1][:-1]], e[y - 1]), np.r_[e[y - 1][1:], np.inf])
                c0 = int(e[-1].argmin())
                for y in range(FH - 1, -1, -1):
                    o[y, x + c0:x + PW] = p[y, c0:]
                    if y: lo = max(0, c0 - 1); c0 = lo + int(e[y - 1][lo:c0 + 2].argmin())
            else: o[:, x:x + PW] = p
            x += PW - O
        return o[:, :L]
    F1, F2 = strip(NI * 64), strip(NJ * 64)
    PADT = 14; im = np.zeros((H + PADT + HB * 2 + 26, W, 4)); y0 = PADT + HB * 2  # 단의 윗면은 HB*2 위로
    # 윗면 가장자리는 삐죽빼죽
    def wob(n, amp, k): t = np.arange(n); return sum(np.sin(t / r + p) * a2 for r, p, a2 in [(9 * k, 1.1, .5), (4.3 * k, 2.3, .3), (2.1 * k, .4, .2)]) * amp
    w1, w2 = wob(NI * 64 + 2, 5, 1.6), wob(NJ * 64 + 2, 5, 1.4)
    topm = (ti >= 0) & (ti < NI) & (tj >= 0) & (tj < NJ)
    im[PADT:PADT + H][topm] = np.c_[top[topm], np.full(topm.sum(), 255)]
    # 벽: 왼쪽 앞(j = NJ) · 오른쪽 앞(i = NI)
    for x in range(NI * 64):
        e = NJ * 32 + x * .5 + PADT + w1[x] * .6; lip = int(round(e)); n = int(round(HB * 2 + 6 - w1[x] * .6 + 2.5 * np.sin(x * .11) + 2 * np.sin(x * .31)))
        col = F1[np.clip(np.arange(n), 0, FH - 1), x]; sh = np.linspace(.92, .5, n)[:, None]; im[lip:lip + n, x] = np.c_[col * sh, np.full(n, 255)]
    for x in range(NJ * 64):
        X = NI * 64 + x; e = (NI + NJ) * 32 - x * .5 + PADT + w2[x] * .6; lip = int(round(e)); n = int(round(HB * 2 + 6 - w2[x] * .6 + 2.5 * np.sin(x * .13 + 2) + 2 * np.sin(x * .29)))
        col = F2[np.clip(np.arange(n), 0, FH - 1), x]; sh = np.linspace(1.12, .62, n)[:, None]; im[lip:lip + n, X] = np.c_[col * sh, np.full(n, 255)]
    im = im.clip(0, 255).astype('uint8'); I = Image.fromarray(im, 'RGBA'); d = ImageDraw.Draw(I)
    # 윗면의 턱: 밝은 줄 하나 (빛이 걸린다) · 벽 위의 검은 금
    for x in range(0, W, 2):
        if x < NI * 64: e = NJ * 32 + x * .5 + PADT + w1[x] * .6; c1 = (104, 98, 108)
        else: q = x - NI * 64; e = (NI + NJ) * 32 - q * .5 + PADT + w2[q] * .6; c1 = (122, 114, 122)
        e = int(round(e / 2)) * 2; d.rectangle([x, e - 2, x + 1, e - 1], fill=c1 + (255,)); d.rectangle([x, e, x + 1, e + 1], fill=(20, 17, 22, 255))
    # 녹은 켜: 벽 가운데를 가로지르는 붉은 금 (아직 식지 않은 층) — 두 벽을 이어서
    glow = Image.new('RGBA', I.size, (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    for x in range(0, W, 2):
        if x < NI * 64: e = NJ * 32 + x * .5 + PADT; q = x
        else: q = x; e = (NI + NJ) * 32 - (x - NI * 64) * .5 + PADT
        y = e + HB * 1.16 + 5 * np.sin(q * .021) + 3 * np.sin(q * .057 + 1); th = 2.2 + 1.8 * np.sin(q * .037 + 2) + 1.2 * np.sin(q * .13)
        if th < .9: continue
        y = int(round(y / 2)) * 2; t = max(2, int(round(th / 2)) * 2)
        g.rectangle([x, y - t - 2, x + 1, y + t + 1], fill=(120, 26, 10, 255)); g.rectangle([x, y - t, x + 1, y + t - 1], fill=(226, 74, 18, 255))
        if th > 2.4: g.rectangle([x, y - 2, x + 1, y - 1], fill=(255, 190, 70, 255))
    for cx, L in ((150, 30), (430, 22), (690, 26), (930, 24), (1130, 20)):   # 흘러내린 자국
        e = NJ * 32 + cx * .5 + PADT if cx < NI * 64 else (NI + NJ) * 32 - (cx - NI * 64) * .5 + PADT
        y = int((e + HB * 1.16 + 5 * np.sin(cx * .021) + 3 * np.sin(cx * .057 + 1)) / 2) * 2
        for k in range(0, L, 2): wd = 4 if k < L * .5 else 2; g.rectangle([cx - wd, y + k, cx + wd - 1, y + k + 1], fill=(226 - k * 2, 74 - k, 18, 255)); g.rectangle([cx - 1, y + k, cx, y + k + 1], fill=(255, 176 - k * 3, 60, 255))
        g.ellipse([cx - 5, y + L - 2, cx + 4, y + L + 7], fill=(206, 54, 14, 255)); g.rectangle([cx - 2, y + L, cx, y + L + 2], fill=(255, 180, 70, 255))
    I.alpha_composite(glow)
    # 발치의 부스러기
    d = ImageDraw.Draw(I)
    for _ in range(150):
        x = int(rng.integers(0, W)); e = (NJ * 32 + x * .5 if x < NI * 64 else (NI + NJ) * 32 - (x - NI * 64) * .5) + PADT + HB * 2 + 2 + rng.normal(4, 6)
        r = int(rng.choice([2, 3, 4, 6, 8], p=[.3, .28, .22, .14, .06])); y = int(e); c = int(rng.integers(40, 62))
        x = max(r + 1, min(W - r - 2, x)) // 2 * 2; y = min(I.height - r - 2, y) // 2 * 2
        d.ellipse([x - r - 1, y - int(r * .8) - 1, x + r + 1, y + int(r * .8) + 1], fill=(18, 15, 20, 255)); d.ellipse([x - r, y - int(r * .8), x + r, y + int(r * .7)], fill=(c, c - 3, c + 3, 255))
        if r > 2: d.ellipse([x - r + 1, y - int(r * .8), x + r // 3, y], fill=(c + 26, c + 22, c + 28, 255))
    save('bench', I, X0, y0)            # 기준 = 단의 북쪽 꼭짓점(바닥 높이)
    gl = glow.filter(ImageFilter.GaussianBlur(7)); gl = gl.resize((gl.width // 4, gl.height // 4), Image.BILINEAR); save('benchglow', gl, X0 / 4, y0 / 4)

# ───────────── 2. 기계: 바닥판을 걷고, 움직이는 데만 떼어 낸다 ─────────────
def shadow(size, pts, a=120, blur=7):
    m = poly(size, pts, blur); o = Image.new('RGBA', size, (8, 6, 10, 0)); o.putalpha(m.point(lambda v: v * a // 255)); return o
def under(sh, im): o = sh.copy(); o.alpha_composite(im); return o
def drill():
    im = load('drill'); Z = im.size
    keep = union(poly(Z, [(0, 0), (520, 0), (520, 318), (462, 318), (462, 353), (338, 396), (326, 388), (312, 372), (312, 352), (276, 346), (276, 362), (205, 342), (205, 330), (165, 330), (165, 357), (100, 335), (66, 330), (0, 320)]),
        poly(Z, [(45, 362), (60, 352), (66, 328), (97, 328), (104, 350), (106, 359), (120, 367), (120, 391), (82, 408), (46, 389)]), poly(Z, [(257, 378), (272, 370), (274, 340), (312, 340), (312, 370), (330, 380), (330, 409), (292, 427), (257, 409)]),
        poly(Z, [(162, 190), (207, 190), (207, 377), (198, 380), (186, 424), (178, 424), (168, 380), (162, 376)]))
    body = masked(im, keep); A = np.array(body)
    # 구멍 둘레의 갈라진 돌 (부드럽게 번진다)
    pit = masked(im, Image.fromarray((np.array(poly(Z, [(118, 420), (140, 402), (182, 398), (226, 402), (246, 420), (230, 440), (186, 456), (136, 444)], 5)))))
    sh = shadow(Z, [(60, 396), (160, 372), (330, 352), (470, 344), (474, 366), (344, 408), (300, 432), (200, 420), (90, 420)], 130)
    base = under(under(sh, pit), body)
    # 도는 대: 표면의 무늬를 둥근 몸에 감아 돌린다 (구간마다 [위, 아래, 왼쪽, 오른쪽]) · 내리찍을 때 두 점씩 내려간다
    segs = [(64, 150, 169, 199), (194, 232, 168, 200), (228, 262, 160, 208), (258, 312, 169, 199), (310, 344, 163, 206), (340, 377, 165, 204)]
    src = A.copy(); N = 6; X0, X1, Y0, Y1 = 156, 212, 60, 428; frames = []
    for k in range(N):
        ph = k / N * 2 * np.pi; o = src.astype(float).copy()
        for y0, y1, x0, x1 in segs:
            x = np.arange(x0 + 2, x1 - 2); uu = (x - (x0 + x1 - 1) / 2) / ((x1 - x0) / 2); th = np.arcsin(uu.clip(-.98, .98)); q = (th + ph + np.pi / 2) % (2 * np.pi); q = np.where(q > np.pi, 2 * np.pi - q, q) - np.pi / 2
            sx = np.round(np.sin(q) * (x1 - x0) / 2 + (x0 + x1 - 1) / 2).astype(int).clip(x0 + 2, x1 - 3)
            reg = src[y0:y1, x0 + 2:x1 - 2, :3].astype(float); al = src[y0:y1, x0 + 2:x1 - 2, 3]; prof = np.median(reg, 0) + 6
            lum = src[y0:y1, :, :3].astype(float).sum(-1) + 20; r = (lum[:, sx] / np.median(lum, 0)[sx])[..., None]; new = (prof[None] * r.clip(.6, 1.45)).clip(0, 255)
            edge = reg.sum(-1) < 60; new[edge] = reg[edge]; o[y0:y1, x0 + 2:x1 - 2, :3] = np.where(al[..., None] > 0, new, o[y0:y1, x0 + 2:x1 - 2, :3])
        # 나선 홈 (도는 것이 보이게): 아래쪽 대에 어두운 빗금
        for y0, y1, x0, x1 in (segs[3], segs[1], segs[0]):
            for y in range(y0 + 4, y1 - 2):
                for h in (0, np.pi):
                    t = (y * .11 - ph + h) % (2 * np.pi)
                    if t > np.pi: continue
                    xx = int(round((x0 + x1 - 1) / 2 - np.cos(t) * (x1 - x0 - 6) / 2)); o[y, xx - 1:xx + 2, :3] *= .58
        dy = (0, 2, 4, 2, 0, 0)[k]; f = np.zeros_like(src); reg = o[:, X0:X1].clip(0, 255).astype('uint8')
        m = np.array(union(poly(Z, [(168, 64), (200, 64), (200, 150), (168, 150)]), poly(Z, [(166, 194), (202, 194), (202, 228), (209, 232), (209, 262), (201, 264), (201, 312), (207, 316), (207, 377), (198, 380), (186, 424), (178, 424), (168, 380), (162, 376), (162, 316), (167, 312), (167, 264), (159, 262), (159, 232), (166, 228)])))[:, X0:X1]
        f2 = np.zeros((Z[1], X1 - X0, 4), 'uint8'); f2[..., :3] = reg[..., :3]; f2[..., 3] = np.minimum(reg[..., 3], m)
        g = np.zeros_like(f2); g[dy:] = f2[:Z[1] - dy] if dy else f2
        for a0 in (62, 194): g[a0:a0 + dy + 1] = f2[a0:a0 + dy + 1]   # 목 아래의 빈 줄
        g[150:195] = 0; g[426:] = 0; frames.append(Image.fromarray(g[Y0:Y1]))
    # 그림에 남은 대는 첫 장과 같으니 그대로 둔다 (위에 겹친다)
    sheet = Image.new('RGBA', ((X1 - X0) * N, Y1 - Y0)); [sheet.paste(f, (n * (X1 - X0), 0)) for n, f in enumerate(frames)]
    b = save('drillb', base, 260, 386); ox, oy = META['drillb']['ax'] - 260, META['drillb']['ay'] - 386
    sheet.save(os.path.join(OUT, 'drillrod.png')); META['drillrod'] = dict(n=N, w=X1 - X0, h=Y1 - Y0, ax=260 - X0, ay=386 - Y0, tip=[182 - 260, 420 - 386])
def crusher():
    im = load('crusher'); Z = im.size
    keep = union(poly(Z, [(0, 0), (520, 0), (520, 240), (480, 240), (480, 289), (412, 314), (396, 306), (396, 326), (358, 347), (322, 336), (322, 316), (257, 345), (257, 377), (214, 396), (178, 380), (178, 350), (150, 356), (139, 350), (139, 300), (95, 262), (95, 300), (66, 329), (56, 326), (48, 316), (48, 262), (0, 240)]),
        poly(Z, [(95, 262), (72, 322), (58, 343), (100, 366), (150, 388), (168, 386), (162, 356), (178, 300), (178, 262)]))
    body = masked(im, keep); A = np.array(body).astype(float)
    # 바퀴의 앞면: 기울어진 타원을 펴서 동그란 판으로 (게임에서 돌린다) · 본 그림의 바큇살 자리는 어둠으로 메운다
    C = np.array([340., 172.]); e1 = np.array([-59., 23.]); e2 = np.array([0., -90.]); R = 64
    gy, gx = np.mgrid[-R:R, -R:R] + .5; u, v = gx / R, gy / R; rad = np.hypot(u, v)
    sx, sy = C[0] + u * e1[0] - v * e2[0], C[1] + u * e1[1] - v * e2[1]; ix, iy = sx.round().astype(int).clip(0, Z[0] - 1), sy.round().astype(int).clip(0, Z[1] - 1)
    D = A[iy, ix]; rgb = D[..., :3]; orange = (rgb[..., 0] - rgb[..., 2] > 42) | ((rad < .30)) ; ring = rad > .70
    al = np.where(rad < .985, np.where(orange | ring, 255, 0), 0); D[..., 3] = al
    Image.fromarray(D.clip(0, 255).astype('uint8')).save(os.path.join(OUT, 'wheel.png'))
    yy, xx = np.mgrid[:Z[1], :Z[0]]; M = np.linalg.inv(np.c_[e1, -e2]); q = np.stack([xx - C[0], yy - C[1]], -1) @ M.T; rr = np.hypot(q[..., 0], q[..., 1]); ins = rr < .72
    dark = np.array([20, 30, 33.]) + (yy[..., None] - 110) / 130 * np.array([8, 12, 12]); nz = rng.normal(0, 3, Z[::-1])[..., None]; A[ins, :3] = (dark + nz)[ins]
    sh = shadow(Z, [(44, 330), (170, 300), (400, 290), (492, 282), (496, 302), (412, 330), (360, 362), (262, 388), (214, 408), (170, 394)], 130)
    b = under(sh, Image.fromarray(A.clip(0, 255).astype('uint8'))); save('crushb', b, 260, 318)
    META['wheel'] = dict(r=R, c=[C[0] - 260, C[1] - 318], e1=list(e1), e2=list(e2)); META['crushb'].update(hop=[190 - 260, 62 - 318], out=[124 - 260, 300 - 318], out2=[104 - 260, 372 - 318])
def screen():
    im = load('screen'); Z = im.size
    deckp = [(26, 184), (190, 22), (258, 8), (264, 24), (212, 38), (300, 66), (334, 62), (338, 84), (326, 130), (300, 142), (284, 176), (288, 214), (262, 244), (238, 234), (192, 252), (186, 268), (160, 272), (150, 254), (46, 224), (26, 210)]
    keep = union(poly(Z, [(0, 0), (446, 0), (450, 70), (400, 84), (345, 96), (326, 130), (328, 262), (340, 268), (340, 290), (308, 307), (282, 292), (282, 276), (205, 306), (205, 360), (173, 374), (142, 358), (142, 330), (84, 308), (84, 318), (54, 331), (22, 316), (22, 290), (34, 284), (34, 226), (0, 210)]),)
    body = masked(im, keep); A = np.array(body)
    sh = shadow(Z, [(26, 326), (120, 290), (320, 276), (346, 292), (310, 318), (206, 372), (172, 386), (130, 366)], 130)
    # 떠는 판: 용수철 위의 판만 (다리 · 들보 · 윗벨트는 가만히) — 판이 지나간 자리는 어둡게 메워 둔다
    dk = masked(body, poly(Z, deckp)); B = A.copy().astype(float); er = np.array(poly(Z, deckp).filter(ImageFilter.MinFilter(5))) > 0
    B[er & (B[..., 3] > 0), :3] *= .25
    # 윗벨트의 돌은 걷는다 (게임에서 굴러간다)
    BI = Image.fromarray(B.astype('uint8')); d = ImageDraw.Draw(BI); cl = poly(Z, [(284, 0), (420, 0), (420, 36), (300, 62), (270, 52)]); z0 = np.array(BI); z0[(np.array(cl) > 0) & (np.mgrid[:Z[1], :Z[0]][0] < 23), 3] = 0; BI = Image.fromarray(z0); d = ImageDraw.Draw(BI)
    d.polygon([(262, 24), (300, 21), (420, 21), (430, 30), (414, 37), (304, 60), (214, 38)], fill=(40, 38, 44, 255)); d.line([(262, 23), (424, 21)], fill=(14, 12, 16, 255), width=3)
    for x in range(232, 420, 18): d.line([(x + 30, 24), (x - 2 + (x - 232) * .05, 40 + (304 - x) * .0 + 8)], fill=(30, 28, 33, 255), width=2)
    b = under(sh, BI); save('screenb', b, 260, 313); save('deck', dk, 260, 313)
    META['screenb'].update(lip=[120 - 260, 176 - 313], arm=[428 - 260, 62 - 313])
    # 광차: 몸 · 담긴 원석을 따로
    cp = [(341, 197), (380, 180), (392, 160), (412, 157), (452, 157), (482, 178), (511, 187), (511, 207), (500, 252), (501, 282), (492, 298), (470, 288), (446, 310), (438, 318), (420, 319), (406, 304), (372, 294), (358, 296), (352, 284), (353, 266), (358, 260), (349, 212)]
    full = masked(im, poly(Z, cp)); F = np.array(full)
    inner = np.array(poly(Z, [(352, 199), (432, 172), (500, 190), (416, 226)])) > 0; ore = (np.array(poly(Z, [(360, 205), (376, 180), (392, 158), (412, 156), (452, 156), (482, 178), (484, 196), (440, 218), (416, 224), (388, 212)])) > 0) & (F[..., 3] > 0)
    o = F.copy(); o[~ore] = 0; E = F.copy(); up = ore & (np.mgrid[:Z[1], :Z[0]][0] < 200 - 0) & ~inner; E[up] = 0
    yy, xx = np.mgrid[:Z[1], :Z[0]]; E[inner] = np.stack([22 + (yy - 172) * .25, 20 + (yy - 172) * .25, 25 + (yy - 172) * .25, np.full_like(yy, 255)], -1)[inner].astype('uint8')
    # 뒤 두 테두리를 다시 긋는다
    EI = Image.fromarray(E); d = ImageDraw.Draw(EI)
    for p, q2 in (((344, 197), (432, 170)), ((432, 170), (507, 188))): d.line([p, q2], fill=(16, 14, 18, 255), width=9); d.line([p, q2], fill=(112, 110, 118, 255), width=5)
    save('cart', EI, 426, 292); save('cartore', Image.fromarray(o), 426, 292)
    # 낱돌: 떨어지는 원석 넷 (벨트 위 · 떨어지는 것에 같이 쓴다)
    for n, (x0, y0, x1, y1) in enumerate([(403, 82, 427, 108), (424, 90, 453, 124), (394, 116, 425, 148), (428, 133, 458, 161), (293, 2, 354, 46), (359, 2, 406, 41)]):
        c = im.crop((x0, y0, x1, y1)); w, h = c.size; m = Image.new('L', c.size, 0); ImageDraw.Draw(m).ellipse([0, 0, w - 1, h - 1], fill=255); c = masked(c, m); save(f'ore{n}', c, w / 2, h - 2)
    # 파쇄기 위의 돌 셋 (검은 돌) · 자갈
    cr = load('crusher')
    for n, (x0, y0, x1, y1) in enumerate([(134, 45, 162, 73), (174, 46, 210, 76), (164, 77, 206, 106)]):
        c = cr.crop((x0, y0, x1, y1)); w, h = c.size; m = Image.new('L', c.size, 0); ImageDraw.Draw(m).ellipse([1, 1, w - 2, h - 2], fill=255); save(f'rock{n}', masked(c, m), w / 2, h - 3)

# ───────────── 3. 컨베이어 · 레일 · 야적장 (한 배로 또박또박 찍어 두 배로 키운다) ─────────────
OR = dict(hi=(244, 176, 62), md=(214, 132, 20), dk=(150, 86, 14)); TE = dict(hi=(70, 104, 108), md=(44, 70, 75), dk=(26, 42, 46)); BLK = (16, 14, 18); ST = dict(hi=(172, 168, 178), md=(112, 109, 118), dk=(64, 61, 70))
def belt(name, L, z0, z1, gz, legs, frames=4, W=.34):
    """i축을 따라 L칸 · 시작 높이 z0 → 끝 높이 z1 · gz(t) = 그 자리 바닥의 높이 · 기준 = 시작점의 바닥"""
    w0 = int(W * 32) + 26; Wd = int(L * 32) + w0 * 2; ymin = min(-z0, L * 16 - z1) - 40; ymax = max(20, L * 16 + 24); Hd = int(ymax - ymin); ox, oy = w0, -ymin
    P = lambda t, j, z: (ox + (t * L - j) * 32, oy + (t * L + j) * 16 - z); Z = lambda t: z0 + (z1 - z0) * t
    im = Image.new('RGBA', (Wd, Hd), (0, 0, 0, 0)); d = ImageDraw.Draw(im); ln = lambda a, b, c, w=1: d.line([tuple(map(round, a)), tuple(map(round, b))], fill=c + (255,), width=w)
    sh = Image.new('L', im.size, 0); q = ImageDraw.Draw(sh); q.polygon([P(0, -W, 0), P(1, -W, 0), P(1, W, 0), P(0, W, 0)], fill=95); sh = sh.filter(ImageFilter.GaussianBlur(3)); so = Image.new('RGBA', im.size, (8, 6, 10, 255)); so.putalpha(sh)
    def leg(t, j, back):
        a = P(t, j, Z(t) - 9); b = P(t, j, gz(t)); x, y0, y1 = round(a[0]), round(a[1]), round(b[1])
        if y1 - y0 < 4: return
        d.rectangle([x - 2, y0, x + 2, y1], fill=BLK + (255,)); d.rectangle([x - 1, y0, x + 1, y1], fill=(TE['dk'] if back else TE['md']) + (255,)); d.line([(x - 1, y0), (x - 1, y1)], fill=(TE['md'] if back else TE['hi']) + (255,))
        if not back:
            d.polygon([(x - 6, y1 - 2), (x, y1 - 5), (x + 6, y1 - 2), (x + 6, y1 + 3), (x, y1 + 6), (x - 6, y1 + 3)], fill=BLK + (255,)); d.polygon([(x - 5, y1 - 2), (x, y1 - 4), (x + 5, y1 - 2), (x, y1 + 1)], fill=(176, 166, 156, 255)); d.polygon([(x - 5, y1 - 1), (x - 1, y1 + 1), (x - 1, y1 + 4), (x - 5, y1 + 2)], fill=(140, 130, 122, 255)); d.polygon([(x + 1, y1 + 1), (x + 5, y1 - 1), (x + 5, y1 + 2), (x + 1, y1 + 4)], fill=(110, 101, 96, 255))
    for t in legs: leg(t, -W, True)
    for a, b in zip(legs, legs[1:]):   # 가새
        for p0, p1 in ((P(a, W, Z(a) - 12), P(b, W, gz(b) + 6)), (P(a, W, gz(a) + 6), P(b, W, Z(b) - 12))):
            if Z(b) - gz(b) < 26 or abs(gz(a) - gz(b)) > 1: continue
            ln(p0, p1, BLK, 3); ln(p0, p1, TE['md'], 1)
    for t in legs: leg(t, W, False)
    # 뒤 난간 · 벨트 · 앞 옆판
    n = int(L * 32)
    for k in range(n + 1):
        t = k / n; x = round(P(t, W, 0)[0]); xb = round(P(t, -W, 0)[0]); yf = round(P(t, W, Z(t))[1]); yb = round(P(t, -W, Z(t))[1])
        d.point([(xb, yb - 4)], fill=BLK + (255,)); d.point([(xb, yb - 3)], fill=OR['hi'] + (255,)); d.point([(xb, yb - 2), (xb, yb - 1)], fill=OR['md'] + (255,))
    d.polygon([tuple(map(round, v)) for v in (P(0, -W, Z(0)), P(1, -W, Z(1)), P(1, W, Z(1)), P(0, W, Z(0)))], fill=(43, 41, 47, 255))
    for k in range(n + 1):
        t = k / n; x = round(P(t, W, 0)[0]); yf = round(P(t, W, Z(t))[1])
        d.point([(x, yf - 3)], fill=BLK + (255,)); d.point([(x, yf - 2)], fill=OR['hi'] + (255,)); d.line([(x, yf - 1), (x, yf + 3)], fill=OR['md'] + (255,)); d.point([(x, yf + 4)], fill=OR['dk'] + (255,)); d.line([(x, yf + 5), (x, yf + 8)], fill=(30, 28, 33, 255)); d.point([(x, yf + 9)], fill=TE['md'] + (255,)); d.point([(x, yf + 10)], fill=BLK + (255,))
        if k % 12 == 6: d.point([(x, yf + 1)], fill=(70, 66, 74, 255)); d.point([(x, yf)], fill=ST['hi'] + (255,))
        if k % 9 == 4: d.ellipse([x - 2, yf + 5, x + 1, yf + 8], fill=ST['md'] + (255,)); d.point([(x - 1, yf + 6)], fill=ST['hi'] + (255,))
        if (k * 7919) % 23 == 0: d.point([(x, yf + 2)], fill=OR['dk'] + (255,)); d.point([(x, yf + 3)], fill=(116, 60, 14, 255))
    for t, R in ((0, 6), (1, 7)):   # 양 끝의 도르래
        x, y = P(t, W, Z(t)); x, y = round(x), round(y) + 3
        d.ellipse([x - R - 1, y - R - 1, x + R + 1, y + R + 1], fill=BLK + (255,)); d.ellipse([x - R, y - R, x + R, y + R], fill=ST['dk'] + (255,)); d.ellipse([x - R + 1, y - R, x + R - 2, y + R - 2], fill=ST['md'] + (255,)); d.ellipse([x - 3, y - 3, x + 2, y + 2], fill=ST['dk'] + (255,)); d.ellipse([x - 1, y - 2, x + 1, y], fill=OR['hi'] + (255,)); d.arc([x - R + 1, y - R + 1, x + R - 1, y + R - 1], 180, 280, fill=ST['hi'] + (255,))
    full = Image.new('RGBA', im.size, (0, 0, 0, 0)); full.alpha_composite(so); full.alpha_composite(im)
    up = lambda I: I.resize((I.width * 2, I.height * 2), Image.NEAREST)
    save(name, up(full), ox * 2, oy * 2, L=L, z0=z0, z1=z1, W=W)
    # 벨트의 가로 홈 (넉 장)
    fr = []
    for f in range(frames):
        c = Image.new('RGBA', im.size, (0, 0, 0, 0)); q = ImageDraw.Draw(c); sp = 10
        for k in np.arange((f / frames) * sp, n, sp):
            t = k / n; a, b = P(t, -W, Z(t)), P(t, W, Z(t) + 2); q.line([tuple(map(round, a)), tuple(map(round, b))], fill=(24, 22, 27, 255)); q.line([(round(a[0]) + 1, round(a[1])), (round(b[0]) + 1, round(b[1]))], fill=(66, 63, 71, 255))
        fr.append(up(c))
    bb = None
    for c in fr: b2 = c.getchannel('A').getbbox(); bb = b2 if bb is None else (min(bb[0], b2[0]), min(bb[1], b2[1]), max(bb[2], b2[2]), max(bb[3], b2[3]))
    w, h = bb[2] - bb[0], bb[3] - bb[1]; sheet = Image.new('RGBA', (w, h * frames)); [sheet.paste(c.crop(bb), (0, k * h)) for k, c in enumerate(fr)]
    sheet.save(os.path.join(OUT, name + 'c.png')); META[name + 'c'] = dict(n=frames, w=w, h=h, ax=ox * 2 - bb[0], ay=oy * 2 - bb[1])
def rails():
    """j축 한 칸 · 기준 = 그 칸의 시작점(레일 가운데)"""
    im = Image.new('RGBA', (110, 70), (0, 0, 0, 0)); d = ImageDraw.Draw(im); ox, oy = 62, 22; P = lambda i, j: (ox + (i - j) * 32, oy + (i + j) * 16)
    for j in (.17, .67):
        a = [P(-.52, j - .09), P(.52, j - .09), P(.52, j + .09), P(-.52, j + .09)]; d.polygon([(round(x), round(y) + 2) for x, y in a], fill=(36, 24, 20, 255)); d.polygon([(round(x), round(y)) for x, y in a], fill=(104, 70, 52, 255)); d.line([tuple(map(round, a[0])), tuple(map(round, a[1]))], fill=(140, 98, 74, 255)); d.line([tuple(map(round, P(-.3, j))), tuple(map(round, P(.1, j)))], fill=(86, 56, 42, 255))
    for i in (-.33, .33):
        for k in range(33):
            x, y = P(i, k / 32); x, y = round(x), round(y); d.line([(x, y - 3), (x, y + 1)], fill=(60, 57, 66, 255)); d.point([(x, y - 4)], fill=(190, 186, 196, 255)); d.point([(x, y - 3)], fill=(140, 136, 146, 255)); d.point([(x, y + 2)], fill=BLK + (255,))
    save('rail', im.resize((220, 140), Image.NEAREST), ox * 2, oy * 2)
    # 멈춤턱
    im = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im); ox, oy = 32, 40; P3 = lambda i, j, z: (round(ox + (i - j) * 32), round(oy + (i + j) * 16 - z))
    for i in (-.33, .33): x, y = P3(i, 0, 0); d.rectangle([x - 2, y - 15, x + 2, y + 1], fill=BLK + (255,)); d.rectangle([x - 1, y - 14, x + 1, y], fill=TE['md'] + (255,)); d.line([(x - 1, y - 14), (x - 1, y)], fill=TE['hi'] + (255,))
    a, b = P3(-.48, 0, 13), P3(.48, 0, 13); d.line([a, b], fill=BLK + (255,), width=9); d.line([a, b], fill=OR['md'] + (255,), width=6); d.line([(a[0], a[1] - 3), (b[0], b[1] - 3)], fill=OR['hi'] + (255,)); d.line([(a[0], a[1] + 2), (b[0], b[1] + 2)], fill=OR['dk'] + (255,))
    save('stop', im.resize((128, 128), Image.NEAREST), 64, 80)
def heap():
    im = load('ore'); Z = im.size
    cut = lambda pts: (lambda m: masked(im, m).crop(m.getbbox()))(poly(Z, pts))
    big = cut([(236, 208), (250, 186), (275, 171), (300, 163), (322, 161), (345, 173), (356, 196), (362, 225), (362, 262), (345, 285), (330, 295), (300, 295), (268, 289), (248, 262), (234, 235)])
    lf = cut([(163, 287), (175, 264), (196, 249), (222, 245), (236, 253), (250, 269), (261, 300), (261, 314), (240, 321), (205, 321), (172, 311), (162, 300)])
    rt = cut([(333, 281), (343, 259), (366, 239), (392, 227), (418, 233), (433, 253), (435, 290), (423, 311), (395, 319), (351, 321), (335, 304)])
    sm = [cut([(x0 + 3, y0 + 8), (x0 + 12, y0), (x1 - 10, y0), (x1, y0 + 12), (x1, y1 - 8), (x1 - 12, y1), (x0 + 10, y1), (x0, y1 - 8)]) for x0, y0, x1, y1 in ((203, 319, 242, 352), (276, 345, 322, 380), (342, 327, 386, 359), (388, 311, 421, 340), (308, 302, 343, 333))]
    fl = lambda a: a.transpose(Image.FLIP_LEFT_RIGHT)
    def comp(name, W, H, ax, ay, items, sh):
        o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o.alpha_composite(shadow((W, H), sh, 140, 8))
        for a, x, y in items: o.alpha_composite(a, (int(x - a.width / 2), int(y - a.height)))
        save(name, o, ax, ay)
    comp('heap', 420, 330, 210, 190, [(big, 210, 190), (fl(rt), 130, 205), (rt, 292, 212), (fl(big), 214, 246), (lf, 142, 256), (fl(lf), 290, 258), (sm[1], 205, 280), (sm[0], 110, 262), (fl(sm[2]), 250, 284), (sm[3], 330, 262), (sm[4], 160, 276)], [(70, 250), (200, 180), (350, 240), (220, 300)])
    comp('boulder', 260, 220, 130, 150, [(big, 130, 160), (rt, 190, 172), (fl(lf), 74, 172), (sm[1], 110, 190), (sm[3], 160, 186)], [(24, 170), (120, 130), (240, 160), (130, 200)])
if __name__ == '__main__':
    if '--no-bench' not in sys.argv: bench()
    drill(); crusher(); screen(); rails(); heap()
    # 첫 벨트: 단 위(높이 40)에서 파쇄기의 깔때기로 · 둘째: 파쇄기의 배출구에서 선별기의 판으로
    belt('belt1', 5.76, HB + 9, 146, lambda t: HB if t * 5.76 < 2.5 else 0, [.05, .36, .64]); belt('belt2', 7.0, 8, 102, lambda t: 0, [.1, .35, .6, .83])
    D = json.loads(json.dumps(META, default=float)); O = os.path.join(OUT, 'mine348.json'); old = json.load(open(O)) if os.path.exists(O) else {}; old.update(D); json.dump(old, open(O, 'w')); print(list(D))
