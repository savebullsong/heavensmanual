"""335차 짝짝이 신발(oddshoe — 왼발의 구두 한 짝). 남자 보통 몸 · 맨손 자세만, 2배 · 3배.
사용법: python3 bake335.py [2|3]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
want = [int(x) for x in sys.argv[1:]] or [2, 3]
t0 = time.time()
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    if scale not in want: continue
    B = {'sex': 'm', 'build': 1, 'scale': scale}
    S = lambda extra: [{'kind': 'armor', 'piece': 'oddshoe', 'mode': 'u', 'extra': extra}]
    for j in ({**B, 'sets': S(['sit', 'lotus', 'doze', 'rest'])}, {**B, 'sets': S(['kick']), 'only': ['kick'], 'merge': True, 'dirs': ['se', 'sw', 'ne', 'nw']}, {**B, 'sets': S(['bench']), 'only': ['bench'], 'merge': True, 'dirs': ['se']}):
        r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
        print(scale, r.returncode, [l for l in r.stdout.splitlines() if l.startswith('[bake]')][-1:], f'{time.time() - t0:.0f}s', r.stderr[-800:] if r.returncode else '', flush=True)
OUT = os.path.join(WEB, 'sprites3x')
json.dump(sorted({f[:-5] for f in os.listdir(OUT) if f.endswith('.json') and f != 'index.json'}), open(os.path.join(OUT, 'index.json'), 'w'))
