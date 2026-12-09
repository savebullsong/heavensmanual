"""155차 (2): 계절옷 맨몸(u)에도 앉기 · 가부좌 · 쭈그려 졸기를 굽는다 (merge — 다른 동작은 그대로).
서울 봄·가을 긴소매(casualL) · 겨울 롱패딩(padding) — 체형 0·1·2 / 홍콩 여름 반팔·반바지(casualS) · 미니스커트(casualM, 여자) — 체형 1.
그동안 이 옷들은 앉는 그림이 없어 의자 · 예배 자리 · 졸 때 선 채로 있었다.
2배(sprites) · 3배(sprites3x). 사용법: python3 bake155b.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
SITS = ['sit', 'lotus', 'doze']
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    for sex in 'mf':
        for b in (1, 0, 2):
            outfits = ['casualL', 'padding'] + ((['casualS'] + (['casualM'] if sex == 'f' else [])) if b == 1 else [])
            sets = [{'kind': 'base', 'outfit': o, 'mode': 'u', 'extra': SITS} for o in outfits]
            jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets, 'only': SITS, 'merge': True, 'tag': f'ss{scale}{sex}{b}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
