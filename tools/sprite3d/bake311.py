"""311차 바바오요: 카차리의 여인(맨손 u · 권총 g) · 장의사 로메로(m) · 기관단총(남 · 여). 2배(sprites) · 3배(sprites3x).
사용법: python3 bake311.py [태그 ...]  (OUT=폴더 · FAST=1 이면 2배만)"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY, OUT = sys.argv[1:], os.environ.get('OUT')
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    if scale == 3 and os.environ.get('FAST'): continue
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'cd', 'occluder': 'dama', 'stride': .7, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'dama', 'mode': 'u'}, {'kind': 'base', 'outfit': 'damagun', 'mode': 'g'}], 'tag': f'cd{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'rz', 'occluder': 'romero', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'romero', 'mode': 'm', 'extra': ['heavy']}, {'kind': 'weapon', 'weapon': 'shovel', 'extra': ['heavy']}], 'tag': f'rz{scale}'}, out))
    for sex in 'mf': jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'weapon', 'weapon': 'smg'}], 'tag': f'smg{sex}{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), OUT or os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
if not OUT:
    d = os.path.join(WEB, 'sprites3x')
    names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
    json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
