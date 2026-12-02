"""95차: 10층 필드 보스 몰덴(금빛 부식수) — 전용 몸. 2배(sprites)와 3배(sprites3x) 둘 다.
맨손 자세(u): 서기 · 걷기 · 맞기 · 쓰러짐 · 덩굴 팔 휘두르기. 사용법: python3 bake95.py [태그 걸러내기 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'md', 'occluder': 'molden', 'stride': .7, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'molden', 'mode': 'u'}], 'tag': f'md{scale}'}, out))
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
