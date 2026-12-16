"""216차: 지옥 15층 밀수꾼 이마도 — 전용 몸 (서기 · 걷기). 2배(sprites) · 3배(sprites3x).
사용법: python3 bake216.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
OUT = os.environ.get('OUT')
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'id', 'occluder': 'imado', 'stride': .62, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'imado', 'mode': 'w'}], 'tag': f'id{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    dst = OUT or os.path.join(WEB, out)
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), dst], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
if not OUT:
    d = os.path.join(WEB, 'sprites3x')
    names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
    json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
