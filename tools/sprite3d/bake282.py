"""282차: 지옥호텔 손님이 '죽은 듯이'(쓰러진 그림) 눕던 것 — 사람 영혼 몸에도 '옆으로 웅크려 누워 자기(sleep · 2장면: 숨)'를 덧붙인다.
181차 권속의 sleep 자세(poses.sleep)를 그대로 쓴다 (merge — 다른 동작은 그대로). 맨몸(u) 차림 · 머리카락.
마을 영혼의 차림: casual(체형 0 · 1 · 2) · 환자복 · 우비(체형 1) + 머리카락 여섯. 2배(sprites) · 3배(sprites3x).
사용법: python3 bake282.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
HAIRS = ('short', 'swept', 'bob', 'long', 'ponytail', 'buzz')
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for sex in 'mf':
        for b in (1, 0, 2):
            sets = [{'kind': 'base', 'outfit': 'casual', 'mode': 'u', 'extra': ['sleep']}]
            if b == 1:
                sets += [{'kind': 'base', 'outfit': o, 'mode': 'u', 'extra': ['sleep']} for o in ('patient', 'raincoat')]
                sets += [{'kind': 'hair', 'style': h, 'extra': ['sleep']} for h in HAIRS]
            jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets, 'only': ['sleep'], 'merge': True, 'tag': f'sl{scale}{sex}{b}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
