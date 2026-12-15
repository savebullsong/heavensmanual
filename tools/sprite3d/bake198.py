"""198차: 시위 팻말(picket) · 깃발(flagpole) 무기 층 — 남녀 · 2배(sprites) · 3배(sprites3x)
몹 리모델링(시간을 낭비한 벌레 · 유리거미 · 그림자늑대 · 사슬귀)은 bakearach.py · bakeanimal.py · bake.py로 따로.
사용법: python3 bake198.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for sex in 'mf':
        jobs.append(('bake.py', {'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'weapon', 'weapon': 'picket'}, {'kind': 'weapon', 'weapon': 'flagpole'}], 'tag': f'pk{sex}{scale}'}, out))
    jobs.append(('bakearach.py', {'animal': 'tick', 'scale': scale, 'tag': f'tick{scale}'}, out))
    jobs.append(('bakearach.py', {'animal': 'spider', 'scale': scale, 'tag': f'spider{scale}'}, out))
    jobs.append(('bakeanimal.py', {'animal': 'wolf', 'scale': scale, 'tag': f'wolf{scale}'}, out))
    jobs.append(('bake.py', {'sex': 'm', 'build': 1, 'monster': 'cf', 'occluder': 'chainfiend', 'sets': [{'kind': 'base', 'outfit': 'chainfiend', 'mode': 'm'}], 'scale': scale, 'tag': f'cf{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[1]['tag'] in ONLY]
t0 = time.time()
for n, (tool, j, out) in enumerate(jobs):
    dst = os.path.join(WEB, out); os.makedirs(dst, exist_ok=True)
    r = subprocess.run([sys.executable, os.path.join(HERE, tool), json.dumps(j), dst], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
d = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
