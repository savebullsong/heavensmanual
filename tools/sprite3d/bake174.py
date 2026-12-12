"""174차: 깃털 용병 — 서큐버스 셋에 무기 자세(m)와 그 몸에 맞춘 무기 층을 굽는다 (예전엔 서기 · 걷기만이라 칠 때 몸이 앞으로 기울기만 했다).
  관문 서큐버스(q) + 장창(두 손으로 드는 idle2 · walk2 · 내려찍기 heavy) · 배급 서큐버스(qr) + 가는 가죽 채찍(lash) · 아큐버스(j, 여) + 장검.
  배급 서큐버스는 바닥까지 끌리던 겉옷을 걷고 미니스커트로 — 마을 NPC가 쓰는 서기 · 걷기(w)도 다시 굽는다.
2배(sprites) · 3배(sprites3x). 사용법: python3 bake174.py [태그 ...]  (BAKE_OUT=폴더 면 그 아래 sprites · sprites3x 로)"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
OUT = os.environ.get('BAKE_OUT')
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'qr', 'occluder': 'rsuccubus', 'sets': [{'kind': 'base', 'outfit': 'rsuccubus', 'mode': 'w'}], 'stride': .78, 'scale': scale, 'tag': f'qrw{scale}'}, out))
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'qr', 'occluder': 'rsuccubus', 'sets': [{'kind': 'base', 'outfit': 'rsuccubus', 'mode': 'm'}, {'kind': 'weapon', 'weapon': 'lash'}], 'stride': .78, 'scale': scale, 'tag': f'qrm{scale}'}, out))
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'q', 'occluder': 'succubus', 'sets': [{'kind': 'base', 'outfit': 'succubus', 'mode': 'm', 'extra': ['heavy', 'idle2', 'walk2']}, {'kind': 'weapon', 'weapon': 'spear', 'extra': ['heavy', 'idle2', 'walk2']}], 'stride': .55, 'scale': scale, 'tag': f'qm{scale}'}, out))
    jobs.append(({'sex': 'f', 'build': 1, 'monster': 'j', 'occluder': 'accubus', 'sets': [{'kind': 'base', 'outfit': 'accubus', 'mode': 'm'}, {'kind': 'weapon', 'weapon': 'sword'}], 'stride': .55, 'scale': scale, 'tag': f'jm{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    dst = os.path.join(OUT, out) if OUT else os.path.join(WEB, out)
    os.makedirs(dst, exist_ok=True)
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), dst], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-3:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
if not OUT:
    d = os.path.join(WEB, 'sprites3x')
    names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
    json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
