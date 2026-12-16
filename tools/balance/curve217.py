"""217차 성장 곡선 · 몹 방어 · 층 성장 — packages/shared/src/curve217.ts 를 만든다.
  python3 tools/balance/curve217.py   (게임 전투 공식 그대로의 계산 · 216차 검토서 5장)

  - 한 레벨에 걸리는 시간 T(n): 1~49 2+0.26n시간 · 50~99 15→42.6시간 (합 1,440) · 100부터 100레벨마다 43 · 46 · 49 … (3시간씩 더)
  - 필요 경험치 = T(n) × 그 영격이 '알맞은 층'에서 버는 시간당 경험치 (몹 경험치 = 체력 × 0.044 × (1 + 0.06 × (층 − 1)))
  - 알맞은 층: 1~23은 1 + (영격 − 1) ÷ 1.6 (15층까지) · 그 위는 혼자 넉넉히 이기는 가장 깊은 층
  - 16층부터 몹은 층마다 3% (72층까지) · 2.5% (108층까지) · 2% (그 뒤) 강해진다
  - 몹 방어 = 그 층에 맞는 영격 · 장비로 친 한 대의 절반 (1층 0.15배에서 8층 1배까지 고르게 — 갓 떨어진 영혼이 맨손으로도 칠 수 있게)
  - 육격 L에 닿는 시간 = 영격 11L − 10에 닿는 시간 (육격 10 = 영격 100) · 현실 경험치는 시간당 150으로 본다
"""
import math, json, os
def enh(n): return 1 + 0.06 * n + 0.004 * n * n
def gear(f):
    atk = 8 + min(f, 15) * 0.55 + max(0, f - 15) / 5.2
    e = min(15, 3 + f // 3) if f <= 15 else min(15, 8 + (f - 15) // 18)
    d = 15 + min(f, 15) * 3.3 + max(0, f - 15) * 1.6
    dr = max(0, (f - 15) // 12)
    return atk, e, d, dr
def alloc(R):
    P = 2 * (R - 1)
    return {'str': 1 + round(P * .55), 'vit': 1 + round(P * .25), 'fai': 1 + round(P * .15), 'agi': 1 + round(P * .05)}
def player(R, f):
    a, e, d, gdr = gear(f); s = alloc(R)
    hit = (6 + a * 3 + 1.3 * s['str']) * enh(e)
    crit = min(50, 1 + s['fai'] * .3 + s['agi'] * .05) / 100
    hp = 1000 + 20 * s['vit'] + 8 * (R - 1)
    defv = d + R // 4
    ac = 10 + math.floor(defv ** 0.75 * 0.75) + min(6, s['agi'] // 15)
    return dict(hit=hit, crit=crit, hp=hp, ac=ac, dr=gdr, pct=R / (R + 1500))
def armored(hit, A): return hit * hit / (hit + A)
CUR = {1: (365, 20, 1.0, 4), 5: (820, 55, 0.95, 8), 10: (3568, 85, 1.1, 18), 13: (9547, 125, 1.25, 26), 15: (8087, 150, 1.3, 30)}
RAMP = {f: min(1.0, 0.15 + 0.85 * (f - 1) / 7) for f in range(1, 9)}
def sched(f): return 1.03 if f <= 72 else 1.025 if f <= 108 else 1.02
G = {15: 1.0}
for f in range(16, 400): G[f] = G[f - 1] * sched(f)
def armorA(f):
    if f <= 15: return player(round(1 + 1.6 * (f - 1)), f)['hit'] * 0.5 * RAMP.get(f, 1.0)
    return player(23, 15)['hit'] * 0.5 * G[f]
def mob(f):
    if f <= 15:
        k = max(x for x in CUR if x <= f); hp, dmg, ai, hb = CUR[k]
        return dict(hp=hp, dmg=dmg, ai=ai, hb=hb, A=armorA(f))
    hp, dmg, ai, hb = CUR[15]; x = G[f]
    return dict(hp=hp * x, dmg=dmg * x, ai=ai, hb=30 + (f - 15) // 3, A=armorA(f))
def ratio(R, f, team=1, fam=False):
    p = player(R, f); m = mob(f)
    dps = armored(p['hit'], m['A']) * (1 + p['crit']) / 0.62 * 0.92 * (1.8 if fam else 1) * team
    ttk = m['hp'] / dps; hitp = min(0.95, max(0.05, (21 - (p['ac'] - m['hb'])) / 20))
    inc = max(1, m['dmg'] * (1 - p['pct']) - p['dr']) * hitp / m['ai']
    return (p['hp'] * (2.6 if fam else 1) * team / inc) / ttk
def deepest(R, need=1.5, **k):
    b = 0
    for f in range(1, 260):
        if ratio(R, f, **k) >= need: b = f
    return b
XP_PER_HP = 0.044
def depth(f): return 1 + 0.06 * (f - 1)
def T(n):
    if n < 50: return 2 + 0.26 * n
    if n < 100:
        per = {k: 15 + (42.6 - 15) * (k - 50) / 49 for k in range(50, 100)}; s = sum(per.values()); return per[n] * 1440 / s
    return 43 + 3 * ((n - 100) // 100)
def dps(R, f):
    p = player(R, f); m = mob(f)
    return armored(p['hit'], m['A']) * (1 + p['crit']) / 0.62 * 0.92
U = 0.5
def xph(R, f): return dps(R, f) * 3600 * U * XP_PER_HP * depth(f)
N = 1000
fl = {}
last = 15
for R in range(1, N + 1):
    if R <= 23: fl[R] = max(1, min(15, round(1 + (R - 1) / 1.6)))
    else:
        if R % 5 == 1 or R < 30: last = max(15, deepest(R))
        fl[R] = last
need = [round(T(n) * xph(n, fl[n])) for n in range(1, N + 1)]
H = [0.0]
for n in range(1, 2000): H.append(H[-1] + (T(n) if n < 1000 else T(999)))
# 층마다 '그 층에 맞는 영격'이 버는 시간당 경험치 (필드 보스 · 습격처럼 몇 분어치로 주는 몫)
def rankFor(f):
    if f <= 15: return max(1, round(1 + 1.6 * (f - 1)))
    for R in range(23, 3000):
        if fl.get(min(R, N), 0) >= f: return R
    return N
floorXph = [round(xph(rankFor(f), f)) for f in range(1, 181)]
armor = [round(armorA(f), 1) for f in range(1, 181)]
# 육격: L → L+1 에 드는 현실 경험치 (시간당 150)
REAL_XPH = 150
def hoursAt(R): return H[R - 1] if R - 1 < len(H) else H[-1]
body = [round(REAL_XPH * (hoursAt(11 * (L + 1) - 10) - hoursAt(11 * L - 10))) for L in range(1, 61)]
out = f'''// 자동 생성 (tools/balance/curve217.py) — 217차 성장 곡선 · 몹 방어. 고치지 말고 다시 만들 것.
/** 영격 n → n+1 에 드는 영혼 경험치 (n = 1 … {N}) — 그 위는 마지막 값 × 1.004^(n − {N}) */
export const SOUL_NEED: readonly number[] = {json.dumps(need)};
/** 층마다 그 층에 맞는 영격이 사냥으로 버는 시간당 경험치 (1 … 180층) — 필드 보스 · 습격 · 정벌처럼 '몇 분어치'로 주는 몫 */
export const FLOOR_XPH: readonly number[] = {json.dumps(floorXph)};
/** 층마다 보통 몹의 방어 (1 … 180층) — 들어가는 피해 = 한 대² ÷ (한 대 + 방어) */
export const MOB_ARMOR: readonly number[] = {json.dumps(armor)};
/** 16층부터 층마다 몹이 강해지는 배수 (15층 = 1, 1 … 400층) */
export const DEEP_GROWTH: readonly number[] = {json.dumps([round(G.get(f, 1.0), 4) if f >= 15 else 1 for f in range(1, 401)])};
/** 육격 L → L+1 에 드는 현실(몸) 경험치 (L = 1 … 60) — 그 위는 마지막 값 × 1.01^(L − 60) */
export const BODY_NEED: readonly number[] = {json.dumps(body)};
'''
dst = os.path.join(os.path.dirname(__file__), '../../packages/shared/src/curve217.ts')
open(dst, 'w').write(out)
print('written', dst, len(out))
for R in (1, 2, 5, 10, 20, 23, 50, 100, 200, 500, 1000): print('R', R, 'floor', fl[R], 'need', need[R - 1], 'hours', round(H[R - 1], 1))
print('floorXph', floorXph[:16]); print('armor', armor[:16], armor[71], armor[143])
print('body', body[:12])
