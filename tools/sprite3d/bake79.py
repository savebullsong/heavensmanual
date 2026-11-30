"""79차: 유황새 층 특별 장비의 몸 그림 — 12층 잃어버린 왕관(crown) · 11층 깃털 모자(feathercap) · 10층 식탁보 치마(skirt, 체형마다).
2배 도트 (apps/web/public/sprites/). 모든 동작 · 8방향. 사용법: python3 bake79.py [출력폴더]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(HERE, '../../apps/web/public/sprites'))
MX = ['heavy', 'stab', 'idle2', 'walk2']
jobs = []
for sex in 'mf':
    for piece, builds in (('crown', (1,)), ('feathercap', (1,)), ('skirt', (1, 0, 2))):
        for b in builds:
            jobs.append({'sex': sex, 'build': b, 'scale': 2, 'sets': [{'kind': 'armor', 'piece': piece, 'mode': m, **({'extra': MX} if m == 'm' else {})} for m in ('u', 'm', 'g')], 'tag': f'{piece}{sex}{b}'})
t0 = time.time()
for n, j in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), OUT], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-4:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-1500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
