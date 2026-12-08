"""150차: 지옥 14층 반쪽빵 골목 — 전용 몸 다섯 (굶은 배급줄 · 반죽귀 · 배급 집행관 · 반치 · 검댕등) + 반치의 화덕 삽 + 반달 쌍검. 2배(sprites) · 3배(sprites3x).
사용법: python3 bake150.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'sv', 'occluder': 'starveling', 'stride': .7, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'starveling', 'mode': 'u'}], 'tag': f'sv{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'dh', 'occluder': 'doughfiend', 'stride': .75, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'doughfiend', 'mode': 'u'}], 'tag': f'dh{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'ra', 'occluder': 'rationkeeper', 'stride': .8, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'rationkeeper', 'mode': 'm'}], 'tag': f'ra{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'bn', 'occluder': 'banchi', 'stride': .85, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'banchi', 'mode': 'm'}, {'kind': 'weapon', 'weapon': 'peel'}], 'tag': f'bn{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'hb', 'occluder': 'ovenboar', 'stride': .9, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'ovenboar', 'mode': 'u'}], 'tag': f'hb{scale}'}, out))
    for sex in ('m', 'f'):
        jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'weapon', 'weapon': 'twinmoon'}], 'tag': f'tw{sex}{scale}'}, out))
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
