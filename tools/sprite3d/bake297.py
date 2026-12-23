"""297차 무에타이 장비의 몸 그림: 몽콘(mongkol — 머리카락 위) · 쁘라찌앗(prajioud — 두 위팔). 남 · 여, 자세 셋(m · u · g), 2배 · 3배.
사용법: python3 bake297.py [--shard i --of n] [--only mongkolm2u,mongkolm2uk,...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
MX = ['heavy', 'stab', 'idle2', 'walk2']
jobs = []
SIT = ['sit', 'lotus', 'doze']
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for pc in ('mongkol', 'prajioud'):
        for sex in 'mf':
            one = lambda mode, extra, tag, **k: jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'armor', 'piece': pc, 'mode': mode, 'extra': extra}], 'tag': f'{pc}{sex}{scale}{tag}', **k}, out))
            # 맨손(u): 걷기 · 주먹 · 쓰러짐에 앉기 · 책상다리 · 졸기(남자는 쉬어 앉기) → 발차기(대각선 넷)와 벤치프레스(se)는 덧붙인다 (순서대로 — 한 조각에서)
            one('u', SIT + (['rest'] if sex == 'm' else []), 'u')
            one('u', ['kick'], 'uk', only=['kick'], merge=True, dirs=['se', 'sw', 'ne', 'nw'])
            one('u', ['bench'], 'ub', only=['bench'], merge=True, dirs=['se'])
            one('m', MX, 'm')
            one('g', ['bow'] if pc == 'prajioud' else [], 'g')   # 활 당기기는 팔을 덮는 것만
only = arg('--only')
if only: jobs = [j for j in jobs if j[0]['tag'] in only.split(',')]
SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
mine = [j for k, j in enumerate(jobs) if (k // 5) % OF == SH]   # 한 물건 · 한 몸 · 한 크기(다섯 일)를 한 조각에 — 덧붙이는 일이 본 일 뒤에 오게
t0 = time.time()
for n, (j, out) in enumerate(mine):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(mine)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='  ', flush=True)
    if r.returncode: print(r.stderr[-2000:], flush=True)
OUT = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(OUT) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(OUT, 'index.json'), 'w'))
print('SHARD DONE', SH, f'{time.time() - t0:.0f}s', flush=True)
