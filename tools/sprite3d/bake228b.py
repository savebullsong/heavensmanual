"""228차 후속: 활 당기기('bow') 장면을 상하좌우 넷(s · e · n · w)에도 덧붙인다 — 위 · 아래 · 옆으로 쏠 때 대각선으로 당기던 것 (121차는 대각선 넷만 구웠다).
(아래는 121차 설명) 121차 활 당기기 — 쏘는 자세(g) 그림에 'bow' 장면(시위 걸기 · 당기기 · 만작 · 놓음 · 거둠, 대각선 넷)을 덧붙인다.
덧붙이는 층: 사람 몸(괴물 몸은 빼고) · 팔을 덮는 방어구(몸통 겉옷 · 장갑) · 활(당긴 시위와 메긴 화살은 장면마다 만든다).
머리카락 · 투구 · 다리 쪽 그림은 SHOOT 첫 장면을 그대로 쓴다 (머리 · 다리 자세가 같다 — 게임이 'bow'가 없는 층에 그 장면을 쓴다).
2배(sprites) · 3배(sprites3x) 둘 다. 사용법: python3 bake121.py [--scale 2|3] [--done 파일]"""
import json, os, re, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
ARMS = ['combatcoat', 'firesuit', 'hauberk', 'jacket', 'platecoat', 'trench', 'vest', 'gloves']
DONE = arg('--done', '/tmp/bake228b.done')
done = set(open(DONE).read().split()) if os.path.exists(DONE) else set()
scales = [int(arg('--scale'))] if arg('--scale') else [2, 3]
jobs = []
for scale in scales:
    out = 'sprites' if scale == 2 else 'sprites3x'
    names = sorted(f[:-5] for f in os.listdir(os.path.join(WEB, out)) if f.endswith('-g.json'))
    by = {}
    for n in names:
        m = re.fullmatch(r'b-([mf])([012])-(\w+)-g', n)
        if m: by.setdefault((m[1], int(m[2])), []).append({'kind': 'base', 'outfit': m[3], 'mode': 'g', 'extra': ['bow']}); continue
        m = re.fullmatch(r'a-([mf])([012])-(\w+)-g', n)
        if m and m[3] in ARMS: by.setdefault((m[1], int(m[2])), []).append({'kind': 'armor', 'piece': m[3], 'mode': 'g', 'extra': ['bow']})
    for sex in 'mf':
        by.setdefault((sex, 1), []).append({'kind': 'weapon', 'weapon': 'bow', 'bowdraw': True, 'extra': ['bow']})
    for (sex, b), sets in sorted(by.items()):
        for k in range(0, len(sets), 6):
            jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets[k:k + 6], 'only': ['bow'], 'merge': True, 'dirs': ['s', 'e', 'n', 'w'], 'tag': f'bowc{scale}{sex}{b}{k}'}, out))
print(f'{len(jobs)} jobs, {sum(len(j["sets"]) for j, _ in jobs)} sheets, done {len(done)}', flush=True)
if '--dry' in sys.argv:
    for j, o in jobs: print(j['tag'], o, [s.get('outfit') or s.get('piece') or s.get('weapon') for s in j['sets']])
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
