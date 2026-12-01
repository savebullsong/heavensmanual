"""88차: 노을의 '천국으로 가는 빠른 냄비' — 손에 드는 무기 층(남 · 여, 2배 · 3배). 사용법: python3 bake88b.py"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for sex in 'mf':
        jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'weapon', 'weapon': 'pot', 'extra': []}], 'tag': f'pot{sex}{scale}'}, out))
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    if os.path.exists(os.path.join(WEB, out, f'w-{j["sex"]}-pot.png')) and '--force' not in sys.argv: print(f'== {n + 1}/{len(jobs)} {j["tag"]} skip (있음)', flush=True); continue
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
d = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', len(names), f'{time.time() - t0:.0f}s', flush=True)
