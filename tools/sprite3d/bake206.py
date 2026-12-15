"""206차: 지옥 15층 갈라진 우물터 — 전용 몸 셋 (우물주 갈쇠 · 두레박메기 · 물소리꾼 찬샘) + 갈쇠의 사슬 바가지. 2배(sprites) · 3배(sprites3x).
사용법: python3 bake206.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
OUT = os.environ.get('OUT')
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'gs', 'occluder': 'galsoe', 'stride': .85, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'galsoe', 'mode': 'm'}, {'kind': 'weapon', 'weapon': 'chainladle'}], 'tag': f'gs{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'bm', 'occluder': 'bucketcat', 'stride': .85, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'bucketcat', 'mode': 'm'}], 'tag': f'bm{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'cn', 'occluder': 'chansaem', 'stride': .55, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'chansaem', 'mode': 'w'}], 'tag': f'cn{scale}'}, out))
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
