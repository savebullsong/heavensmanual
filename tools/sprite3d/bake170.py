"""170차: 배급 서큐버스(qr) — 13층 아래 마을. 2배(sprites) · 3배(sprites3x). 서기 · 걷기, 8방향.
사용법: python3 bake170.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
OUT = os.environ.get('BAKE_OUT')
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'qr', 'occluder': 'rsuccubus', 'sets': [{'kind': 'base', 'outfit': 'rsuccubus', 'mode': 'w'}], 'stride': .55, 'scale': scale, 'tag': f'qr{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    dst = os.path.join(OUT, out) if OUT else os.path.join(WEB, out)
    os.makedirs(dst, exist_ok=True)
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), dst], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
if not OUT:
    d = os.path.join(WEB, 'sprites3x')
    names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
    json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
