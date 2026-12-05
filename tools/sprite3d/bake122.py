"""122차 '격투선수 지망생' 특성 — 맨손 자세(u)의 사람 몸 · 방어구 · 머리카락에 무에타이 영혼과 같은 발차기('kick', 대각선 넷)를 덧붙인다.
(발차기는 허리 · 머리 · 다리가 다 움직여 모든 층을 굽는다.) 2배(sprites) · 3배(sprites3x). 사용법: python3 bake122.py [--scale 2|3] [--done 파일]"""
import json, os, re, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
DONE = arg('--done', '/tmp/bake122.done')
done = set(open(DONE).read().split()) if os.path.exists(DONE) else set()
scales = [int(arg('--scale'))] if arg('--scale') else [2, 3]
jobs = []
for scale in scales:
    out = 'sprites' if scale == 2 else 'sprites3x'
    names = sorted(f[:-5] for f in os.listdir(os.path.join(WEB, out)) if f.endswith('.json'))
    by = {}
    for n in names:
        m = re.fullmatch(r'b-([mf])([012])-(\w+)-u', n)
        if m: by.setdefault((m[1], int(m[2])), []).append({'kind': 'base', 'outfit': m[3], 'mode': 'u', 'extra': ['kick']}); continue
        m = re.fullmatch(r'a-([mf])([012])-(\w+)-u', n)
        if m: by.setdefault((m[1], int(m[2])), []).append({'kind': 'armor', 'piece': m[3], 'mode': 'u', 'extra': ['kick']}); continue
        m = re.fullmatch(r'h-([mf])-(\w+)', n)
        if m: by.setdefault((m[1], 1), []).append({'kind': 'hair', 'style': m[2], 'extra': ['kick']})
    for (sex, b), sets in sorted(by.items()):
        for k in range(0, len(sets), 6):
            jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets[k:k + 6], 'only': ['kick'], 'merge': True, 'dirs': ['se', 'sw', 'ne', 'nw'], 'tag': f'kick{scale}{sex}{b}{k}'}, out))
print(f'{len(jobs)} jobs, {sum(len(j["sets"]) for j, _ in jobs)} sheets, done {len(done)}', flush=True)
if '--dry' in sys.argv:
    for j, o in jobs: print(j['tag'], o, [s.get('outfit') or s.get('piece') or s.get('style') for s in j['sets']])
    sys.exit(0)
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    if j['tag'] in done: continue
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='  ', flush=True)
    if r.returncode: print(r.stderr[-2000:], flush=True); continue
    open(DONE, 'a').write(j['tag'] + '\n')
print('DONE', f'{time.time() - t0:.0f}s', flush=True)
