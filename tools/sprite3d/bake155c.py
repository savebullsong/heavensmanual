"""155차 (3): 방어구 · 겉옷 · 모자(맨손 자세 u)에도 쭈그려 조는 그림(doze)을 굽는다 (merge — 다른 동작은 그대로).
이제 졸 때 입은 옷을 벗지 않는다 — 손에 든 것(무기 · 방패)만 내려놓는다.
있는 a-*-u 장(방패 빼고)을 그대로 따라 굽는다. 2배(sprites) · 3배(sprites3x). 사용법: python3 bake155c.py [태그 ...]"""
import json, subprocess, sys, os, time, re
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    have = {}
    for f in sorted(os.listdir(os.path.join(WEB, out))):
        m = re.match(r'^a-([mf])([012])-(.+)-u\.json$', f)
        if m and m.group(3) != 'shield': have.setdefault((m.group(1), int(m.group(2))), []).append(m.group(3))
    for (sex, b), pieces in sorted(have.items(), key=lambda kv: (kv[0][0], kv[0][1] != 1, kv[0][1])):
        sets = [{'kind': 'armor', 'piece': pc, 'mode': 'u', 'extra': ['doze']} for pc in pieces]
        jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets, 'only': ['doze'], 'merge': True, 'tag': f'ar{scale}{sex}{b}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} ({len(j["sets"])}) rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
