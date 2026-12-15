"""200차: 천국 쌍둥이 몸 (어린 아이 'd' — 다리가 짧고 머리가 크다) · 머리카락 둘 (업이 swept · 난이 ponytail) — 2배(sprites) · 3배(sprites3x)
사용법: python3 bake200.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(('bake.py', {'sex': 'm', 'build': 1, 'child': 'kid', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'casual', 'mode': 'w'}, {'kind': 'hair', 'style': 'swept'}, {'kind': 'hair', 'style': 'ponytail'}], 'tag': f'kid{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[1]['tag'] in ONLY]
t0 = time.time()
for n, (tool, j, out) in enumerate(jobs):
    dst = os.path.join(WEB, out); os.makedirs(dst, exist_ok=True)
    r = subprocess.run([sys.executable, os.path.join(HERE, tool), json.dumps(j), dst], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
d = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
