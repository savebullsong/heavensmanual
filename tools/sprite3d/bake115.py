"""115차 홍콩 여름 옷 — 반팔 티 + 반바지(casualS, 남 · 여) · 반팔 티 + 미니스커트(casualM, 여). 체형 1 하나 (홍콩 여름 행인은 이 몸).
맨손 · 무기 · 총 자세 (대각선은 모든 동작 · 상하좌우는 서기 · 걷기), 무기 자세엔 찌르기 · 양손 들기/걷기/내려찍기까지. 2배(sprites) · 3배(sprites3x).
사용법: python3 bake115.py [--shard i --of n] [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
ONLY = [a for a in sys.argv[1:] if not a.startswith('--') and not a.isdigit()]
MODES = ['u', 'm', 'g']
X = ['heavy', 'idle2', 'walk2']
jobs = []
for o, sex in (('casualS', 'm'), ('casualS', 'f'), ('casualM', 'f')):
    for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
        tag = f'{o}{scale}{sex}'
        sets = [{'kind': 'base', 'outfit': o, 'mode': m, 'extra': ['stab'] if m == 'm' else []} for m in MODES]
        jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': sets, 'dirs': ['se', 'sw', 'ne', 'nw'], 'tag': tag}, out))
        jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': o, 'mode': m} for m in MODES], 'only': ['idle', 'walk'], 'merge': True, 'dirs': ['s', 'e', 'n', 'w'], 'tag': tag}, out))
        jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': o, 'mode': 'm', 'extra': X}], 'only': X, 'merge': True, 'tag': tag}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
# 같은 몸의 세 작업은 한 조각에서 차례로 (merge가 앞 작업의 결과에 덧붙는다)
tags = list(dict.fromkeys(j[0]['tag'] for j in jobs))
mine_tags = set(tags[SH::OF])
mine = [j for j in jobs if j[0]['tag'] in mine_tags]
t0 = time.time()
for n, (j, out) in enumerate(mine):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(mine)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('DONE', SH, f'{time.time() - t0:.0f}s', flush=True)
