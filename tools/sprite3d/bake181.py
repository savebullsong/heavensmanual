"""181차: 권속(관문 · 배급 서큐버스 · 아큐버스)이 주인 곁에서 '서서 졸기(sdoze · 2장면: 고개 반쯤 · 꾸벅)'와
'옆으로 웅크려 누워 자기(sleep · 2장면: 숨)'를 맨손 몸(w)에 덧붙인다 (merge — 다른 동작은 그대로).
졸고 잘 때는 무기를 내려놓는다 (맨손 몸). 2배(sprites) · 3배(sprites3x).
사용법: python3 bake181.py [태그 ...]  (BAKE_OUT=폴더 면 그 아래 sprites · sprites3x 로 · DIRS=sw,se 면 그 방향만)"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
OUT = os.environ.get('BAKE_OUT'); DIRS = os.environ.get('DIRS')
ONLY = sys.argv[1:]
BODIES = (('q', 'succubus', 'succubus', 'f'), ('qr', 'rsuccubus', 'rsuccubus', 'f'), ('j', 'accubus', 'accubus', 'f'))
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    for mk, outfit, occ, sex in BODIES:
        j = {'sex': sex, 'build': 1, 'monster': mk, 'occluder': occ, 'sets': [{'kind': 'base', 'outfit': outfit, 'mode': 'w', 'extra': ['sdoze', 'sleep']}],
             'only': ['sdoze', 'sleep'], 'merge': True, 'scale': scale, 'tag': f'{mk}z{scale}'}
        if mk == 'qr': j['stride'] = .78
        if DIRS: j['dirs'] = DIRS.split(',')
        jobs.append((j, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    dst = os.path.join(OUT, out) if OUT else os.path.join(WEB, out)
    os.makedirs(dst, exist_ok=True)
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), dst], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
