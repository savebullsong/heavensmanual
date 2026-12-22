"""261차: 헬스장 벤치프레스(bench · 누워 바벨 · 2장면 · se 한 방향)를 모든 사람 층(맨몸 차림 b- · 머리카락 h- · 방어구 a-)에 merge로 더한다.
(사용자: 이 쪼그려 앉은 자세는 인간이 계속 하면 기합 받는 것 같다)
지금 조는 그림이 있는 모든 층(맨몸 차림 b- · 머리카락 h- · 방어구 a-)을 그대로 따라 merge로 — 다른 동작은 그대로.
2배(sprites) · 3배(sprites3x). 사용법: python3 bake259.py [태그 ...]"""
import json, subprocess, sys, os, time, re
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    groups = {}
    for f in sorted(os.listdir(os.path.join(WEB, out))):
        if not f.endswith('.json'): continue
        try: m = json.load(open(os.path.join(WEB, out, f)))
        except Exception: continue
        if not any(k.startswith('doze-') for k in m): continue
        a = re.match(r'^a-([mf])([012])-(.+)-u\.json$', f)
        b = re.match(r'^b-([mf])([012])-(.+)-u\.json$', f)
        h = re.match(r'^h-([mf])-(.+)\.json$', f)
        if a: groups.setdefault((a.group(1), int(a.group(2))), []).append({'kind': 'armor', 'piece': a.group(3), 'mode': 'u', 'extra': ['bench']})
        elif b: groups.setdefault((b.group(1), int(b.group(2))), []).append({'kind': 'base', 'outfit': b.group(3), 'mode': 'u', 'extra': ['bench']})
        elif h: groups.setdefault((h.group(1), 1), []).append({'kind': 'hair', 'style': h.group(2), 'extra': ['bench']})
        else: print('?? skip', out, f, flush=True)
    for (sex, bd), sets in sorted(groups.items(), key=lambda kv: (kv[0][0], kv[0][1] != 1, kv[0][1])):
        for k in range(0, len(sets), 12):
            part = sets[k:k + 12]
            jobs.append(({'sex': sex, 'build': bd, 'scale': scale, 'sets': part, 'only': ['bench'], 'dirs': ['se'], 'merge': True, 'tag': f'bp{scale}{sex}{bd}_{k // 12}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
print('jobs', len(jobs), 'sets', sum(len(j[0]['sets']) for j in jobs), flush=True)
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} ({len(j["sets"])}) rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
