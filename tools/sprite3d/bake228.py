"""228차: 천궁대 궁수 천사 마귀 — 전용 몸(상아 판금 · 겹 치마 · 올림머리 · 고리)을 쏘는 자세(g)로, 활 당기기('bow') 장면까지.
  활 층은 그 몸에 맞춰 굽는다 (당긴 시위 · 메긴 화살은 장면마다). 2배(sprites) · 3배(sprites3x).
사용법: python3 bake228.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
OUT = os.environ.get('OUT')
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'ma', 'occluder': 'magwi', 'stride': .55, 'scale': scale,
                  'sets': [{'kind': 'base', 'outfit': 'magwi', 'mode': 'g', 'extra': ['bow']}, {'kind': 'weapon', 'weapon': 'bow', 'bowdraw': True, 'extra': ['bow']}], 'tag': f'ma{scale}'}, out))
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
