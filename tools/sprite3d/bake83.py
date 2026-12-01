"""83차: 무에타이 고수(수쿰빗) · 무에타이 영혼(지옥 8층) · 주식 아저씨(강남) — 전용 몸. 2배(sprites)와 3배(sprites3x) 둘 다.
맨손 자세(u): 서기 · 걷기 · 맞기 · 쓰러짐 · 주먹 + 돌려차기(kick) + 고유 동작(와이크루 / 표지판 흔들기). 사용법: python3 bake83.py"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'mt', 'occluder': 'muaythai', 'gest': 'waikru', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'muaythai', 'mode': 'u', 'extra': ['kick', 'gest']}], 'tag': f'mt{scale}'}, out))
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'mw', 'occluder': 'muaythaif', 'gest': 'waikru', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'muaythaif', 'mode': 'u', 'extra': ['kick', 'gest']}], 'tag': f'mw{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'st', 'occluder': 'stockman', 'gest': 'pump', 'armsup': True, 'stride': .8, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'stockman', 'mode': 'u', 'extra': ['gest']}], 'tag': f'st{scale}'}, out))
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-1500:], flush=True)
d = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', len(names), f'{time.time() - t0:.0f}s', flush=True)
