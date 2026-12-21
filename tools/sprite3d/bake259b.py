"""259차 길목의 두 층주 리모델: 구르마(주저앉은 늪의 포식자 — 앉은 채 숨 · 팔 휘두르기 · 맞기 · 쓰러지기) · 아쉬갈(무쇠 갑옷 · 불타는 방망이).
2배(sprites) · 3배(sprites3x). 사용법: python3 bake259b.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'u', 'occluder': 'gurma', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'gurma', 'mode': 'u'}],
                  'anims': {'idle': 'gsit', 'walk': 'gsit8', 'punch': 'gsweep', 'hit': 'ghit', 'fall': 'gfall'}, 'tag': f'gurma{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'h', 'occluder': 'ashgal', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'ashgal', 'mode': 'm'}, {'kind': 'weapon', 'weapon': 'gatebar'}], 'tag': f'ashgal{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
