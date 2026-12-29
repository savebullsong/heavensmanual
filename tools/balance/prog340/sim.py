"""340차 성장 · 노전 시뮬레이션 — 1레벨 맨손에서 고강화 장비까지.
  재료: /tmp/prog340.json (data.ts — 게임 표) · hunt_table.jsonl (서버를 가짜 시계로 돌린 사냥 표 — heavensmanual-server/bot/prog340.test.ts) · scen.json (급마다의 몸)
  python3 sim.py            한 시간씩, 사람 수백 명을 돌려 가운데값을 낸다
"""
import json, math, random, collections, sys, re, os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
D = json.load(open('/tmp/prog340.json')); PR = D['prices']; GE = {g['key']: g for g in D['gear']}; FL = {f['f']: f for f in D['floors']}; NEED = D['need']
FIST = 3 if '--nofist' not in sys.argv else 0  # 341차 맨손의 명중 (공격력 3짜리)
ODW = [0] + [1 / o[1] for o in D['odds']]; ODA = [0] + [1 / o[2] for o in D['odds']]
SC = {q['id']: q for q in json.load(open(HERE + 'scen.json'))}
def hitP(a, e): a *= a; e *= e; return min(.95, max(.05, a / (a + e)))
def enh(n): return 1 + .06 * n + .004 * n * n
def edef(b, n): return b + max(n, round(b * .08 * n))
SPD = lambda n: 0 if n < 3 else .02 if n < 6 else .05 if n < 9 else .1 if n < 10 else .15 if n < 12 else .25  # spd308.ts ENH_SPD 와 scen.ts 의 간격에서
def dps_at(raw, iv, crit, mac, f):
    F = FL[f]; return raw * raw / (raw + F['armor']) * (1 + crit) / iv * hitP(mac, F['ev'])
# ── 사냥 표 ──
T = collections.defaultdict(list)
for l in open(HERE + 'hunt_table.jsonl'):
    q = json.loads(l); q['cash'] *= 1 if '--oldcash' in sys.argv else FL[q['f']]['cm'] / q['cm']; T[q['id']].append(q)  # cm = 잴 때의 층 노전 몫 — 341차부터 지금 게임의 몫(data.ts)으로 고쳐 본다
TAB = collections.defaultdict(dict)  # (fam, floor) -> [(dps, row)]
for k, l in T.items():
    t, f, who = k.split('-'); f = int(f); s = SC[k]; H = sum(q['h'] for q in l); p = s['pos']['pat']; d = dps_at((p[0] + p[1]) / 2, p[3] / 1000, p[2] / 100, s['pos']['mac'], f)
    TAB[(who == 'fam', f)][t] = dict(dps=d, h=H, fell=sum(q['fell'] for q in l), ev=s['pos']['pev'], dr=s['pos']['pdp'], k=sum(q['kills'] for q in l) / H, xp=10 * sum(q['xp'] for q in l) / H, cash=sum(q['cash'] for q in l) / H, it=min(sum(q['items'] for q in l), .045 * sum(q['kills'] for q in l)) / H,  # 7 · 14층에서 권속이 줍는 빵 · 잡동사니는 값이 없다시피 — 한 마리에 .045개까지만
        dmg=sum(q['dmg'] for q in l) / H + sum(q['fpot'] for q in l) * s['pos']['ah'][1] / H, surv=99 if not sum(q['fell'] for q in l) else H / sum(q['fell'] for q in l))
FLOORS = sorted({f for _, f in TAB})
CPK = {f: (lambda r: sum(x['cash'] for x in r) / sum(x['k'] for x in r))(list(TAB[(True, f)].values())) for f in FLOORS}  # 한 마리에 주워 담는 노전 (권속이 다 줍는 표에서)
def rate(fam, f, dps, ev, dr):
    """그 층에서 한 시간: 가장 가까운 두 급 사이를 이어서 (초당 피해의 로그로) — 맞는 양은 내 회피 · 감소로 고친다"""
    L = sorted(TAB[(fam, f)].values(), key=lambda r: r['dps'])
    if dps <= L[0]['dps']: a = b = L[0]; w = 0; sc = max(.2, dps / L[0]['dps'])
    elif dps >= L[-1]['dps']: a = b = L[-1]; w = 0; sc = min(1.25, (dps / L[-1]['dps']) ** .35)
    else:
        i = next(i for i in range(len(L) - 1) if L[i]['dps'] <= dps <= L[i + 1]['dps']); a, b = L[i], L[i + 1]; w = (math.log(dps) - math.log(a['dps'])) / (math.log(b['dps']) - math.log(a['dps'])); sc = 1
    m = {k: (a[k] * (1 - w) + b[k] * w) for k in ('k', 'xp', 'cash', 'it', 'dmg', 'surv', 'ev', 'dr')}
    for k in ('k', 'xp', 'cash', 'it'): m[k] *= sc
    acc = FL[f]['acc']; m['dmg'] *= hitP(acc, ev) / hitP(acc, m['ev']) * (1 - dr) / (1 - m['dr']) / (sc if sc < 1 else 1); m['surv'] *= (hitP(acc, m['ev']) * (1 - m['dr'])) / (hitP(acc, ev) * (1 - dr)) * (sc * sc if sc < 1 else 1)
    return m
# ── 물건 ──
def slot(g):
    if g['cat'] == 'weapon': return 'weapon'
    if g['wear']: return 'back' if g['wear'] == 'back' else None
    s = g['sprite'] or ''; ko = g['ko']
    if g['clothes'] or '적삼' in ko or '속셔츠' in ko: return 'top' if g['clothes'] == 'top' or '셔츠' in ko or '적삼' in ko else None
    if '바지' in ko: return 'pants'
    if re.search('helm|mask|crown|hat', s) or '투구' in ko or '왕관' in ko or '가면' in ko: return 'head'
    if '장갑' in ko and '갑주' not in ko and '가시 기사' not in ko: return 'hand'
    if '장화' in ko or '구두' in ko: return 'foot'
    if '정강이' in ko or '각반' in ko: return 'shin'
    if '방패' in ko or '조끼' in ko and False: return None
    if '방패' in ko: return None
    return 'body'
SLOTS = ['weapon', 'head', 'body', 'top', 'pants', 'hand', 'shin', 'foot', 'back']
ITEM = {k: (slot(g), g['atk'] if g['cat'] == 'weapon' else g['def'], g['price'], g['store'] == 'drop', g['ko'], g['ranged']) for k, g in GE.items()}
NOTSALE = {'abyssgreatsword'}
SHOP = sorted([(k, *v) for k, v in ITEM.items() if v[0] and not v[3] and not v[5] and v[1] > 0 and '화살' not in v[4] and v[4] not in ('별밤 망토', '백지의 망토', '무관의 방패', '서큐버스의 레오타드', '침몰의 각반', '잃어버린 왕관')], key=lambda x: x[3])
LOOT = {int(f): (l, sum(w for _, w in l)) for f, l in D['loot'].items()}
LOOT.setdefault(16, LOOT[15])
def roll(f, rng):
    l, W = LOOT[f]; r = rng.random() * W
    for k, w in l:
        r -= w
        if r <= 0: return k
    return l[-1][0]
VIAL_FEE, SHARD_FEE = 2000, 15000
class P:
    def __init__(s, fam, seed):
        s.fam = fam; s.r = random.Random(seed); s.rank = 1; s.exp = 0; s.t = 0.; s.gold = 0.; s.eq = {}; s.sh = 0; s.gram = 0.; s.vial = 0; s.earn = collections.Counter(); s.spend = collections.Counter(); s.mark = {}; s.log = []; s.maxgold = 0
    def body(s):
        pts = 2 * (s.rank - 1); st = 3 + pts * .6; agi = 3 + pts * .1; w = s.eq.get('weapon'); atk = w[1] if w else 0; e = w[2] if w else 0
        two = 1; raw = (6 + atk * 3 + st * 1.3) * enh(e); iv = .62 / (1 + SPD(e) + min(1, .01 * (s.rank // 10))); arm = sum(edef(v[1], v[2]) for k, v in s.eq.items() if k != 'weapon'); g = 10 + arm + s.rank * .5
        return raw, iv, .022, s.rank * .9 + max(FIST, atk) * 4, g + agi * .5, g / (g + 400), 950 + 20 * (3 + pts * .3) + 8 * (s.rank - 1)
    def best(s):
        raw, iv, cr, mac, ev, dr, hp = s.body(); o = None
        for f in FLOORS:
            if f != 3 and f > 1 + s.rank / 1.6 + (4 if s.fam else 2): continue  # 3층은 갓 떨어진 영혼의 자리
            d = dps_at(raw, iv, cr, mac, f); lo = min(TAB[(s.fam, f)].values(), key=lambda r: r['dps'])
            if d < lo['dps'] * .8 or ev < lo['ev'] * .8: continue  # 재 보지 않은 약한 몸을 깊은 층에 세워 두지 않는다
            m = rate(s.fam, f, d, ev, dr)
            if m['surv'] < 6: continue  # 여섯 시간도 못 버티는 층엔 세워 두지 않는다
            l = LOOT[f]; net = m['cash'] - m['dmg'] * .05
            sc = m['xp'] / 9000 + net / 20000
            if net > 0 and (o is None or sc > o[0]): o = (sc, f, m)
        return o
    def gain(s, dt):
        b = s.best()
        if b is None: # 한 마리씩 골라 싸우고 쉰다 (쉬는 시간이 절반 — 217차 성장 곡선의 가정)
            raw, iv, cr, mac, ev, dr, hp = s.body(); o = None
            for f in FLOORS:
                if f != 3 and f > 1 + s.rank / 1.6: continue
                F = FL[f]; mob = F['mobs']; hpm = sum(m['hp'] for m in mob) / len(mob); dm = sum(m['dmg'] for m in mob) / len(mob); d = dps_at(raw, iv, cr, mac, f) * (1.95 if s.fam else 1)
                win = (hp * (2.6 if s.fam else 1) / (dm * hitP(F['acc'], ev) * (1 - dr) / 1.15)) / (hpm / d)
                if f not in (1, 3) and win < 1.5: continue
                if win < 1: continue  # 한 마리도 못 이기는 곳
                U = .5 * min(1, win / 1.5); k = d * 3600 * U / hpm; cpk = CPK[f]; x = k * hpm * .044 * (1 + .06 * (f - 1)); m = dict(k=k, xp=x, cash=k * cpk, it=k * .031 * .85, dmg=0, surv=99); sc = x / 9000 + k * cpk / 20000
                if o is None or sc > o[0]: o = (sc, f, m)
            if o is None: s.where = (0, '이길 수 없다'); s.f = 0; return
            _, f, m = o; s.where = (f, '한 마리씩')
        else: _, f, m = b; s.where = (f, '세워 둠')
        s.f = f; k = m['k'] * dt; s.exp += m['xp'] * dt
        while s.exp >= NEED[s.rank - 1]: s.exp -= NEED[s.rank - 1]; s.rank += 1
        c = m['cash'] * dt; s.gold += c; s.earn['cash'] += c; pot = m['dmg'] * dt * .05; s.gold -= pot; s.spend['회복품'] += pot; rep = c * .012; s.gold -= rep; s.spend['수리'] += rep
        n = m['it'] * dt; n = int(n) + (s.r.random() < n % 1); ps = (.01 + .001 * (f - 1)); 
        for _ in range(n):
            if s.r.random() < ps / (ps + .02): s.sh += 1; continue
            s.item(roll(f, s.r))
    def item(s, k):
        if k not in ITEM or ITEM[k][0] is None or ITEM[k][5]: v = PR.get(k, 0) * (.25 if k in ITEM and ITEM[k][3] else .4) if k in ITEM or k in PR else 0; s.gold += v; s.earn['sell'] += v; return
        sl, val, price, drop, ko, _ = ITEM[k]; cur = s.eq.get(sl); up = cur is None or (val > cur[1] + (1 if cur[2] >= 6 else 0))
        if up:
            old = cur; s.eq[sl] = [k, val, 0]
            if old: s.scrap(old)
        else: s.scrap([k, val, 0])
    def scrap(s, o):
        k, val, e = o; price = ITEM[k][2]; drop = ITEM[k][3]; spent = sum(1 / (ODW if ITEM[k][0] == 'weapon' else ODA)[q] for q in range(1, e + 1))
        if s.rank >= 24 and (price >= 20000 or e >= 3): s.gram += price / 444 + 60 * spent  # 10층의 몰로에게 뜯는다
        else: v = price * (.25 if drop else .4) * (1 + .1 * e) + 30000 * e; s.gold += v; s.earn['sell'] += v
    def buy(s):
        for sl in SLOTS:
            cur = s.eq.get(sl); cv = cur[1] if cur else 0; ce = cur[2] if cur else 0; best = None
            for k, ss, val, price, _, ko, _r in SHOP:
                if ss != sl or price > s.gold * (.9 if sl == 'weapon' else .5): continue
                if val >= cv + (1 if ce < 5 else 2) and (best is None or val > best[1]): best = (k, val, price)
            if best:
                s.gold -= best[2]; s.spend['장비'] += best[2]
                if cur: s.scrap(cur)
                s.eq[sl] = [best[0], best[1], 0]; s.buy(); return
    def dust(s):
        while s.sh >= 13 and s.gold > SHARD_FEE: s.sh -= 13; s.gold -= SHARD_FEE; s.vial += 1; s.spend['정제'] += SHARD_FEE
        while s.gram >= 100 and s.gold > VIAL_FEE: s.gram -= 100; s.gold -= VIAL_FEE; s.vial += 1; s.spend['정제'] += VIAL_FEE
        wv = s.eq.get('weapon', [0, 0, 0])[1]
        while s.vial > 0:
            c = []
            for sl, o in s.eq.items():
                w = sl == 'weapon'; lim = (4 if wv < 10 else 8 if wv < 14 else 13) if w else (3 if o[1] < {'head': 9, 'body': 13, 'back': 3, 'foot': 4, 'hand': 3, 'pants': 5, 'top': 2, 'shin': 2}.get(sl, 9) else 8)
                if o[2] >= lim: continue
                p = (ODW if w else ODA)[o[2] + 1]; gain = (math.log(enh(o[2] + 1) / enh(o[2])) * 3.2 if w else (edef(o[1], o[2] + 1) - edef(o[1], o[2])) / 90); c.append((gain * p, sl, p))
            if not c: return
            _, sl, p = max(c); s.vial -= 1; s.spend['_병'] += 1
            if s.r.random() < p: s.eq[sl][2] += 1
            else: s.gold -= 300; s.spend['수리'] += 300
    def ore(s, keep):
        while s.gold > keep + 152000 and s.eq.get('weapon', [0, 0, 0])[1] >= 12: s.gold -= 152000; s.spend['원석'] += 152000; s.vial += 1; s.dust()
    def run(s, hours, dt=1., ore=None):
        while s.t < hours:
            s.gain(dt); s.t += dt; s.buy(); s.dust()
            if ore is not None: s.ore(ore)
            s.marks()
            if int(s.t) % 24 == 0: s.log.append((s.t, s.rank, s.gold, s.earn['cash'] + s.earn['sell'], sum(v for k, v in s.spend.items() if k[0] != '_'), s.eq.get('weapon', [0, 0, 0])[1:], s.where, sum(edef(v[1], v[2]) for k, v in s.eq.items() if k != 'weapon')))
        return s
    def marks(s):
        w = s.eq.get('weapon', [0, 0, 0]); A = [v for k, v in s.eq.items() if k != 'weapon']
        def m(n, c):
            if c and n not in s.mark: s.mark[n] = (s.t, s.rank, s.earn['cash'] + s.earn['sell'], sum(v for k, v in s.spend.items() if k[0] != '_'), s.gold)
        for r in (10, 20, 30, 40, 50): m(f'레벨 {r}', s.rank >= r)
        full = len(A) >= 7
        m('첫 무기', w[1] > 0); m('무기 12', w[1] >= 12); m('무기 +8', w[2] >= 8 and w[1] >= 12); m('무기 +10', w[2] >= 10 and w[1] >= 12); m('무기 +12', w[2] >= 12); m('방어구 모두 +3', full and all(v[2] >= 3 for v in A)); m('방어구 모두 +6', full and all(v[2] >= 6 for v in A)); m('방어구 모두 +8', full and all(v[2] >= 8 for v in A)); m('고강화 (무기 +10 · 방어구 +7)', w[2] >= 10 and full and all(v[2] >= 7 for v in A)); m('system2급 (무기 +12 · 방어구 +8)', w[2] >= 12 and full and all(v[2] >= 8 for v in A))
def med(l): l = sorted(l); return l[len(l) // 2]
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if a[0] != '-']; N = int(A[0]) if A else 40; H = int(A[1]) if len(A) > 1 else 2400; R = {}; ORE = 1_000_000 if '--ore' in sys.argv else None  # --ore: 백만 닢 넘는 돈은 모두 원석으로
    for fam in (False, True):
        ps = [P(fam, 1000 + i).run(H, ore=ORE) for i in range(N)]; R[fam] = ps; print('\n==', '권속과 함께' if fam else '혼자')
        for n in ('첫 무기', '레벨 10', '무기 12', '레벨 20', '방어구 모두 +3', '레벨 30', '무기 +8', '레벨 40', '방어구 모두 +6', '무기 +10', '고강화 (무기 +10 · 방어구 +7)', '레벨 50', '방어구 모두 +8', '무기 +12', 'system2급 (무기 +12 · 방어구 +8)'):
            v = [p.mark[n] for p in ps if n in p.mark]
            if len(v) > N / 2: v = v + [(9e9,) * 5] * (N - len(v)); print(f'  {n:28s} {med([x[0] for x in v]):6.0f}시간 레벨 {med([x[1] for x in v])} 번 돈 {med([x[2] for x in v]):12,.0f} 쓴 돈 {med([x[3] for x in v]):12,.0f} 남은 돈 {med([x[4] for x in v]):12,.0f}')
            else: print(f'  {n:28s} {H}시간 안에 못 닿음 ({len(v)}/{N})')
        for day in (1, 2, 3, 5, 7, 14, 21, 30, 60, 90):
            if day * 24 > H: break
            q = [p.log[day - 1] for p in ps]; print(f'  {day:3d}일 레벨 {med([x[1] for x in q])} 가진 돈 {med([x[2] for x in q]):12,.0f} 번 {med([x[3] for x in q]):12,.0f} 쓴 {med([x[4] for x in q]):11,.0f} 무기 {ps[0].log[day-1][5]} 방어 {med([x[7] for x in q])} {ps[0].log[day-1][6]}')
