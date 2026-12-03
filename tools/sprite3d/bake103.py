"""103차: 한 권사(서울 옛 동네) · 인시토르(지옥 13층) — 전용 몸. 2배(sprites)와 3배(sprites3x) 둘 다.
맨손 자세(u): 서기 · 걷기 · 맞기 · 쓰러짐 · 주먹(인시토르는 손톱으로 할퀴는 셈). 사용법: python3 bake103.py [태그 걸러내기 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'kw', 'occluder': 'kwonsa', 'stride': .8, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'kwonsa', 'mode': 'u'}], 'tag': f'kw{scale}'}, out))
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'is', 'occluder': 'insitor', 'stride': .9, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'insitor', 'mode': 'u'}], 'tag': f'is{scale}'}, out))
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
