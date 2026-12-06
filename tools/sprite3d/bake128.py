"""128차: 로팅(물고기 인간 · 홍콩 부두 필드 보스) · 괴이한 싱시(사자탈 춤꾼) · 천국의 왕자 — 전용 몸. 2배(sprites) · 3배(sprites3x).
로팅 · 싱시는 맨손 싸움(u) · 왕자는 서기 · 걷기(w)와 섬 끝에 걸터앉기(ledge). 사용법: python3 bake128.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'lt', 'occluder': 'loting', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'loting', 'mode': 'u'}], 'tag': f'lt{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'sg', 'occluder': 'singsi', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'singsi', 'mode': 'u'}], 'tag': f'sg{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'wp', 'occluder': 'prince', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'prince', 'mode': 'w', 'extra': ['ledge']}], 'tag': f'wp{scale}'}, out))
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
