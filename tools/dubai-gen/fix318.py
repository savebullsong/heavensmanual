"""318차 두바이 지도 손질 — 이미 만든 세 구역(apps/web/public/zones/dubai-*.json)을 제자리에서 고친다 (여러 번 돌려도 같다).
  · 마리나 다리: 두 찻길과 보도 사이로 물이 새던 틈을 메운다 (가운데는 분리대 · 바깥은 보도)
  · 물 위 잔교에 심긴 야자수를 뽑는다
  · 묶인 배: 한 칸짜리 삼판 · 돛단배(pboat)를 걷고, 부두에 나란히 대는 배 목록(dubai.boats)으로 — [가운데 i, 가운데 j, 뱃머리 방향(0 +i · 1 +j · 2 -i · 3 -j), 종류, 빛깔]
  · 떠다니는 배의 길(dubai.cruise): 물 위 네모 한 바퀴
  · 모스크: 옆 건물에 낀 사무동 대신 빈터에 따로 선 한 채 (lmk 'dxmosque')
  · JBR 해변의 파라솔 · 썬베드를 두 줄로
사용법: python3 tools/dubai-gen/fix318.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); Z = os.path.join(HERE, '../../apps/web/public/zones')
def hs(a, b):
    h = (a * 374761393 + b * 668265263) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffffffff) / 4294967296
KIND = {'dhow': (4.7, 1.5), 'yl': (5.2, 1.5), 'cat': (3.5, 1.75), 'ym': (3.9, 1.2), 'sail': (3.3, 1.0), 'ys': (2.9, 0.98), 'sp': (2.1, 0.78), 'rib': (1.8, 0.74)}
WANT = {'dubai-marina': [('yl', 14), ('cat', 5), ('ym', 26), ('sail', 14), ('ys', 26), ('sp', 24), ('rib', 12)], 'dubai-palm': [('dhow', 2), ('yl', 20), ('cat', 8), ('ym', 30), ('sail', 14), ('ys', 28), ('sp', 24), ('rib', 12)], 'dubai-jbr': [('sp', 2), ('rib', 2)]}
CRUISE = {'dubai-marina': [(16, 66, 108, 82, 'ym', 0), (152, 66, 262, 82, 'abra', 0), (24, 70, 96, 79, 'sp', 1)], 'dubai-jbr': [(24, 14, 290, 40, 'yl', 0), (60, 30, 180, 48, 'sp', 2), (190, 22, 300, 38, 'dhow', 0)], 'dubai-palm': [(115, 11, 127, 45, 'sp', 1), (107, 232, 119, 268, 'sp', 0)]}
MOSQUE = {'dubai-marina': (163, 148, 13, 14, ('마리나 모스크', 'มัสยิดมารีนา', 'Marina Mosque', 'مسجد المارينا')), 'dubai-jbr': (134, 84, 13, 14, ('해변 모스크', 'มัสยิดริมหาด', 'Beachfront Mosque', 'مسجد الشاطئ')), 'dubai-palm': (260, 107, 9, 10, ('팜 모스크', 'มัสยิดปาล์ม', 'Palm Mosque', 'مسجد النخلة'))}
for zid in WANT:
    f = os.path.join(Z, zid + '.json'); d = json.load(open(f)); W, H = d['W'], d['H']; T = list(d['tiles'])
    at = lambda i, j: T[j * W + i] if 0 <= i < W and 0 <= j < H else ' '
    if zid == 'dubai-marina':
        for j in range(56, 96):
            ws = [i for i in range(133, 147) if at(i, j) == 'w']; 
            if len(ws) < 2: continue
            a, b = ws[0], ws[-1]; road = [i for i in range(a, b + 1) if at(i, j) == 's']
            if len(road) < 3: continue
            for i in range(a, b + 1):
                if at(i, j) == '~': T[j * W + i] = 'w' if i < road[0] or i > road[-1] else 'm'
    land = lambda i, j: at(i, j) not in '~ '
    # 잔교 = 폭 다섯 칸 네모가 들어가지 않는 물 위 보도 (coast318.ts 와 같은 셈)
    solid = set()
    for j in range(H - 4):
        for i in range(W - 4):
            if all(land(i + a, j + b) for b in range(5) for a in range(5)): solid.update((i + a, j + b) for b in range(5) for a in range(5))
    hard = {q for q in solid if at(*q) != 'w'}
    def pier(i, j): return at(i, j) == 'w' and ((i, j) not in solid or not any((i + a, j + b) in hard for b in range(-9, 10) for a in range(-9, 10)))
    n0 = len(d['props']); d['props'] = [p for p in d['props'] if not (p['kind'] == 'tree' and pier(p['i'], p['j'])) and p['kind'] != 'pboat']
    # ── 모스크
    mi, mj, mw, md, nm = MOSQUE[zid]
    d['buildings'] = [b for b in d['buildings'] if b.get('lmk') != 'dxmosque']
    for j in range(mj, mj + md):
        for i in range(mi, mi + mw):
            assert at(i, j) in '.pwb', (zid, 'mosque', i, j, at(i, j)); T[j * W + i] = 'b'
    for j in range(mj + md, mj + md + 4): # 앞마당은 돌바닥
        for i in range(mi - 1, mi + mw + 1):
            if at(i, j) in '.p': T[j * W + i] = 'w'
    for i in range(mi + mw, mi + mw + 2):
        for j in range(mj, mj + md):
            if at(i, j) in '.p': T[j * W + i] = 'w'
    if d.get('sand'): # 모스크 자리의 모래는 걷는다
        out = []
        for j, a, b in d['sand']:
            if mj - 1 <= j < mj + md + 4 and a < mi + mw + 2 and b >= mi - 1:
                if a < mi - 1: out.append([j, a, mi - 2])
                if b >= mi + mw + 2: out.append([j, mi + mw + 2, b])
            else: out.append([j, a, b])
        d['sand'] = out
    d['props'] = [p for p in d['props'] if not (mi - 1 <= p['i'] < mi + mw + 2 and mj - 1 <= p['j'] < mj + md + 5)]
    for i in (mi - 1, mi + mw): d['props'].append({'i': i, 'j': mj + md + 3, 'kind': 'tree'})
    d['buildings'].append({'i0': mi, 'j0': mj, 'w': mw, 'd': md, 'h': 96, 'cat': 'worship', 'color': '#f3ecdc', 'sign': 'left', 'lmk': 'dxmosque', 'pois': [{'t': 'place_of_worship', 'n': nm[3], 'nko': nm[0], 'nth': nm[1], 'nen': nm[2]}]})
    # ── 배
    edges = []
    for j in range(2, H - 2):
        for i in range(2, W - 2):
            if not pier(i, j): continue
            for nx, ny in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if at(i + nx, j + ny) == '~': edges.append((i, j, nx, ny))
    dock = [(q['i'] + .5, q['j'] + .5) for q in d['dubai']['docks']]
    wetp = lambda x, y: at(int(x // 1), int(y // 1)) == '~'
    boats, rects = [], []
    for kind, want in WANT[zid]:
        L, B = KIND[kind]; got = 0
        for e in sorted(edges, key=lambda e: hs(e[0] * 7 + e[2] * 3 + len(kind) * 13, e[1] * 11 + e[3] * 5 + int(L * 10))):
            if got >= want: break
            i, j, nx, ny = e; ax = 0 if ny else 1  # 배가 누운 쪽: 0 = i, 1 = j
            cx, cy = i + .5 + nx * (.5 + B / 2 + .16), j + .5 + ny * (.5 + B / 2 + .16)
            hl, hb = L / 2 + .15, B / 2 + .1
            x0, x1, y0, y1 = (cx - hl, cx + hl, cy - hb, cy + hb) if ax == 0 else (cx - hb, cx + hb, cy - hl, cy + hl)
            ok = all(wetp(x0 + (x1 - x0) * a / 8, y0 + (y1 - y0) * b / 8) for a in range(9) for b in range(9))
            if not ok or any(x0 < q[1] + .3 and x1 > q[0] - .3 and y0 < q[3] + .3 and y1 > q[2] - .3 for q in rects) or any(abs(cx - a) < 2.6 and abs(cy - b) < 2.6 for a, b in dock): continue
            side = sum(1 for k in range(9) if (lambda s: pier(int((cx + s if ax == 0 else i + .5) // 1), int((j + .5 if ax == 0 else cy + s) // 1)))((k / 8 - .5) * L))
            if side < (4 if L > 3 else 5): continue
            run = lambda s: next((k for k in range(1, 30) if not wetp(cx + s * (L / 2 + k * .5) * (ax == 0), cy + s * (L / 2 + k * .5) * (ax == 1))), 30)
            fwd, bak = run(1), run(-1); sgn = 1 if fwd > bak or (fwd == bak and hs(i, j) < .5) else -1
            dr = (0 if sgn > 0 else 2) if ax == 0 else (1 if sgn > 0 else 3)
            boats.append([round(cx, 2), round(cy, 2), dr, kind, int(hs(i * 3, j * 5) * 97)]); rects.append((x0, x1, y0, y1)); got += 1
    # 승강장마다 전통 나룻배(아브라) 한 척
    for q in d['dubai']['docks']:
        dx, dy = q['wi'] - q['i'], q['wj'] - q['j']; L, B = 2.7, 1.0; best = None
        for s in (1.9, -1.9, 2.4, -2.4, 0, 3.0, -3.0):
            ax = 1 if dx else 0; cx, cy = q['i'] + .5 + dx * (.5 + B / 2 + .55) + (s if ax == 0 else 0), q['j'] + .5 + dy * (.5 + B / 2 + .55) + (s if ax == 1 else 0)
            hl, hb = L / 2, B / 2; x0, x1, y0, y1 = (cx - hl, cx + hl, cy - hb, cy + hb) if ax == 0 else (cx - hb, cx + hb, cy - hl, cy + hl)
            if all(wetp(x0 + (x1 - x0) * a / 8, y0 + (y1 - y0) * b / 8) for a in range(9) for b in range(9)) and not any(x0 < r[1] + .2 and x1 > r[0] - .2 and y0 < r[3] + .2 and y1 > r[2] - .2 for r in rects): best = (cx, cy, ax, x0, x1, y0, y1); break
        if best: boats.append([round(best[0], 2), round(best[1], 2), 0 if best[2] == 0 else 1, 'abra', len(boats)]); rects.append(best[3:])
    d['dubai']['boats'] = boats
    cr = []
    for x0, y0, x1, y1, k, v in CRUISE[zid]:
        bad = [(x, y) for x in range(x0 - 2, x1 + 3) for y in list(range(y0 - 2, y0 + 3)) + list(range(y1 - 2, y1 + 3)) if at(x, y) != '~'] + [(x, y) for y in range(y0, y1 + 1) for x in list(range(x0 - 2, x0 + 3)) + list(range(x1 - 2, x1 + 3)) if at(x, y) != '~']
        if bad: print('   cruise 막힘', zid, (x0, y0, x1, y1), bad[:4]); continue
        cr.append([x0, y0, x1, y1, k, v])
    d['dubai']['cruise'] = cr
    # ── JBR 해변 두 줄
    if zid == 'dubai-jbr':
        S = set((i, j) for j, a, b in d['sand'] for i in range(a, b + 1)); d['props'] = [p for p in d['props'] if p['kind'] not in ('dxumb', 'sunbed')]
        taken = {(p['i'], p['j']) for p in d['props']}; n = 0
        dw = lambda i, j: next((r for r in range(1, 12) if at(i, j - r) == '~'), 99)
        for i in range(8, W - 8):
            for row, off, step in ((4, 0, 5), (8, 2, 5)):
                if i % step != off: continue
                j = next((y for y in range(H) if (i, y) in S and dw(i, y) == row), None)
                if j is None or (i // 25) % 4 == 3 or any((i + a, j + b) not in S or (i + a, j + b) in taken for a in (0, 1) for b in (0, 1)) or any(abs(i - q['i']) < 6 and abs(j - q['j']) < 9 for q in d['dubai']['docks']): continue
                d['props'] += [{'i': i, 'j': j, 'kind': 'dxumb', 'o': (i // 5 + row) % 2}, {'i': i + 1, 'j': j, 'kind': 'sunbed', 'o': 0}, {'i': i, 'j': j + 1, 'kind': 'sunbed', 'o': 0}]; taken |= {(i, j), (i + 1, j), (i, j + 1)}; n += 1
        d['dubai']['beach']['shade'] = n
    d['tiles'] = ''.join(T)
    json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(zid, '소품', n0, '→', len(d['props']), '· 배', len(boats), {k: sum(1 for b in boats if b[3] == k) for k in [*KIND, 'abra']}, '· 길', len(cr))
