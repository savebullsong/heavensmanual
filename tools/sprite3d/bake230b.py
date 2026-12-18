"""230차: 두바이 필드 보스 — 부 다르야(반인반어 · JBR 해변) · 알 탄탈(그림자 거인 · 팜 주메이라). 맨손 싸움(u). 2배(sprites) · 3배(sprites3x).
사용법: python3 bake230b.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'bq', 'occluder': 'budaryah', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'budaryah', 'mode': 'u'}], 'tag': f'bq{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'tl', 'occluder': 'altantal', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'altantal', 'mode': 'u'}], 'tag': f'tl{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
d = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', len(names), f'{time.time() - t0:.0f}s', flush=True)
