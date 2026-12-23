"""291차 육격 균형 — 같은 장비 · 같은 스탯으로 육격 A와 B가 맞붙으면 누가 이기나 (게임의 사람끼리 셈 그대로).
  명중: d20 + toHit(육격, 공격력) ≥ 방어 등급(10 + 방어^0.75 × 0.75 + 민첩 ÷ 15) — 1은 늘 빗나가고 20은 늘 맞는다
  한 대: (4~8 + 공격력 × 3 + 힘 × 1.3 + 육격의 한 대) × 날붙이 1.2 · 치명타 2배 (신앙 × 0.3 + 민첩 × 0.05 + 1 %)
  체력: 타고난 950 + 생명력 × 20 + 육격의 체력 · 간격 0.62초 (먼저 치는 쪽은 무작위)
  python3 tools/balance/body291.py"""
import math, random, sys

def ac(defv, agi): return 10 + math.floor(max(0, defv) ** 0.75 * 0.75) + min(6, agi // 15)
def to_hit(rank, atk): return min(60, 2 + math.floor(max(0, rank) / 3) + math.floor(max(0, atk) / 3))

def fighter(r, model, atk=6, defv=9, st=6, blade=True, fai=0):
    b = model(r)
    return dict(hp=950 + st * 20 + b['hp'], bump=b['hit'], mul=b.get('mul', 1.0), defv=defv + b['def'], agi=st, str=st, atk=atk,
                th=to_hit(b['th'], atk), crit=min(50, 1 + fai * 0.3 + st * 0.05) / 100 + b.get('crit', 0), blade=blade, dr=b.get('dr', 0.0))

def duel(A, B, rng):
    ha, hb = A['hp'], B['hp']
    ta, tb = rng.random() * 0.62, rng.random() * 0.62
    acA, acB = ac(A['defv'], A['agi']), ac(B['defv'], B['agi'])
    def hit(X, acY, Y):
        roll = rng.randint(1, 20)
        if roll == 1 or (roll != 20 and roll + X['th'] < acY): return 0
        d = (rng.randint(4, 8) + X['atk'] * 3 + X['str'] * 1.3 + X['bump']) * (1.2 if X['blade'] else 1) * X['mul']
        if rng.random() < X['crit']: d *= 2
        return max(1, round(d * (1 - Y['dr'])))
    while True:
        if ta <= tb:
            hb -= hit(A, acB, B); ta += 0.62
            if hb <= 0: return 'A'
        else:
            ha -= hit(B, acA, A); tb += 0.62
            if ha <= 0: return 'B'

def winrate(ra, rb, model, n=4000, **kw):
    rng = random.Random(ra * 1000 + rb)
    A, B = fighter(ra, model, **kw), fighter(rb, model, **kw)
    return sum(duel(A, B, rng) == 'A' for _ in range(n)) / n

# 지금(217차 · 251차): 육격 하나마다 체력 +58 (50 + 영격의 8) · 한 대 +1.5 · 방어 +1 · 명중은 육격 ÷ 3
def now_model(r): return dict(hp=(r - 1) * 58, hit=(r - 1) * 1.5, def_=0, **{'def': (r - 1) * 1}, th=r)

# ───── 291차 (확정): 힘은 미묘하게 — 육격 하나에 체력 +30 (22 + 영격의 8) · 한 대 +1 · 방어 +0.5 · 포인트 1 (12부터 2) ─────
#   (처음 안 — 12 = 영격 40의 포인트 78 — 은 현실의 몸이 지옥보다 세져 걷었다. 오르는 데 드는 시간만 영격 40 · 41 …에 맞춘다)
def eq(lv): return 1 + round((lv - 1) * 39 / 11) if lv <= 12 else 40 + (lv - 12)
def pts(lv): return min(lv, 12) - 1 + 2 * max(0, lv - 12)
def alloc(lv, born=6):
    P = pts(lv)
    return dict(str=born + round(P * .55), vit=born + round(P * .30), agi=born + round(P * .15))

# 장비 갈래 (현실 값): 싼 것 · 보통 · 비싼 것
GEAR = {'cheap': dict(atk=6, defv=7, blade=False, dr=0), 'mid': dict(atk=6, defv=12, blade=True, dr=0), 'rich': dict(atk=9, defv=16, blade=True, dr=2)}
# 거리의 적 (world.ts makeGang · 한 대 · 명중 · 간격)
NPC = {
    'thug': dict(hp=150, d=(3, 7), plus=2, th=3, it=0.9),
    'robber': dict(hp=320, d=(6, 12), plus=3, th=5, it=0.8),
    'boxer': dict(hp=352, d=(11, 19), plus=0, th=6, it=0.8),
    'mafia': dict(hp=416, d=(10, 17), plus=4, th=7, it=0.8),
    'enforcer': dict(hp=512, d=(13, 21), plus=4, th=7, it=0.8),
    'singsi': dict(hp=2400, d=(22, 34), plus=0, th=13, it=0.75),
}
# 거리의 적 등급 배수 (rules.ts GANG_MUL) — 1 중간(싱시 포함) · 2 센(마피아 · 조직 행동대장)
T1, T2 = (1.3, 1.25), (2.0, 1.7)
def player(lv, gear, body_model='new', born=6, pot=0):
    g = GEAR[gear]
    s = alloc(lv, born)
    hp = 950 + s['vit'] * 20 + (lv - 1) * 30
    return dict(hp=hp + pot, atk=g['atk'], str=s['str'], agi=s['agi'], bump=(lv - 1) * 1.0, defv=g['defv'] + (lv - 1) * 0.5, blade=g['blade'], dr=g['dr'],
                th=to_hit(lv, g['atk']), crit=min(50, 1 + s['agi'] * 0.05) / 100)
def vs_npc(P, key, n=1, mul=(1, 1), trials=1500, seed=7):
    """P가 그 적 n명과 싸워 이기는 몫 · 이겼을 때 남은 체력 (적은 한꺼번에 덤빈다)"""
    m = NPC[key]; rng = random.Random(seed); wins = 0; left = []
    acP = ac(P['defv'], P['agi'])
    for _ in range(trials):
        hp = P['hp']; foes = [m['hp'] * mul[0]] * n; tP = rng.random() * 0.62; tF = [rng.random() * m['it'] for _ in range(n)]
        while hp > 0 and foes:
            k = min(range(len(tF)), key=lambda q: tF[q])
            if tP <= tF[k]:
                roll = rng.randint(1, 20)
                if roll != 1 and (roll == 20 or roll + P['th'] >= 10 + 3):  # 거리의 적 방어 등급 ≈ 13
                    d = (rng.randint(4, 8) + P['atk'] * 3 + P['str'] * 1.3 + P['bump']) * (1.2 if P['blade'] else 1)
                    if rng.random() < P['crit']: d *= 2
                    foes[0] -= d
                    if foes[0] <= 0: foes.pop(0); tF.pop(0)
                tP += 0.62
            else:
                roll = rng.randint(1, 20)
                if roll != 1 and (roll == 20 or roll + m['th'] >= acP):
                    hp -= max(1, round((rng.randint(*m['d']) + m['plus']) * mul[1]) - P['dr'])
                tF[k] += m['it']
        if hp > 0: wins += 1; left.append(hp / P['hp'])
    return wins / trials, (sum(left) / len(left) if left else 0)

def expected_margin(a, b_, gear='mid'):
    """흔들림 없이: a가 b_를 이기고 남는 체력을 b_의 한 대로 센 수"""
    A, B = player(a, gear), player(b_, gear)
    def dps(X, Y):
        need = ac(Y['defv'], Y['agi']) - X['th']; p = min(0.95, max(0.05, (21 - need) / 20))
        d = (6 + X['atk'] * 3 + X['str'] * 1.3 + X['bump']) * (1.2 if X['blade'] else 1)
        return p * d * (1 + X['crit']) / 0.62, d
    dA, _ = dps(A, B); dB, hB = dps(B, A)
    return (A['hp'] - dB * (B['hp'] / dA)) / hB

if __name__ == '__main__':
    print('12가 11을 이기고 남는 한 대 (기대값):', round(expected_margin(12, 11), 1), '· 13 대 12:', round(expected_margin(13, 12), 1))
    for lv, g, pot in ((1, 'cheap', 0), (12, 'cheap', 0), (12, 'mid', 0), (12, 'mid', 900), (12, 'rich', 0)):
        P = player(lv, g, pot=pot)
        print(f'육격 {lv} {g} 구급상자 +{pot}:', ' '.join(f"{k}{n}:{vs_npc(P, k, n, mul=m, trials=400)[0]:.2f}" for k, n, m in (('thug', 1, (1, 1)), ('robber', 2, T1), ('mafia', 3, T2), ('enforcer', 2, T2), ('singsi', 1, T1))))
