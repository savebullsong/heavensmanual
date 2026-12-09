"""155차: 쭈그려 앉아 조는 자세(doze · 2장면: 고개 반쯤 · 꾸벅)를 맨몸(u) 몸 · 머리카락에 덧붙인다 (merge — 다른 동작은 그대로).
조는 동안은 앉기 · 가부좌처럼 무기와 방어구를 내려놓는다 (그 그림은 맨몸 차림과 머리카락에만 있다).
2배(sprites) · 3배(sprites3x). 사용법: python3 bake155.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
HAIRS = ('short', 'swept', 'bob', 'long', 'ponytail', 'buzz')
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    for sex in 'mf':
        for b in (1, 0, 2):
            sets = [{'kind': 'base', 'outfit': 'casual', 'mode': 'u', 'extra': ['doze']}]
            if b == 1:
                sets += [{'kind': 'base', 'outfit': o, 'mode': 'u', 'extra': ['doze']} for o in ('patient', 'raincoat', 'parrot')]
                sets += [{'kind': 'hair', 'style': h, 'extra': ['doze']} for h in HAIRS]
            jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets, 'only': ['doze'], 'merge': True, 'tag': f'dz{scale}{sex}{b}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
