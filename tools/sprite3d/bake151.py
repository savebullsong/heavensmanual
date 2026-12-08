"""151차: 아큐버스 다시 — 여자: 허벅지까지 오는 은빛 머리 · 원피스 미니(A라인) · 무릎 아래 흰 부츠 / 남자: 어깨뼈 아래까지 머리. 2배(sprites) · 3배(sprites3x).
사용법: python3 bake151.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for mk, sex in (('j', 'f'), ('i', 'm')):
        jobs.append(({'sex': sex, 'build': 1, 'monster': mk, 'occluder': 'accubus', 'sets': [{'kind': 'base', 'outfit': 'accubus', 'mode': 'w'}], 'stride': .55, 'scale': scale, 'tag': f'{mk}{scale}'}, out))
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
