"""340차 침대에서 일어나기(situp 4장 — 윗몸만 일으킨다)와 침대 끝에 걸터앉기(ledge 1장)를 사람 몸에 덧붙인다 (merge — 다른 동작은 그대로).
누워 자는 그림(sleep)이 있는 차림과 같다: casual(체형 0 · 1 · 2) · 환자복 · 우비(체형 1) + 머리카락 여섯. 침대는 se · ne 두 쪽뿐이라 situp은 두 방향만.
사용법: VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json python3 bake340.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
HAIRS = ('short', 'swept', 'bob', 'long', 'ponytail', 'buzz')
ONLY = sys.argv[1:]; jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for sex in 'mf':
        for b in (1, 0, 2):
            for an, dirs in (('situp', ['se', 'ne']), ('ledge', ['se', 'sw', 'ne', 'nw'])):
                sets = [{'kind': 'base', 'outfit': 'casual', 'mode': 'u', 'extra': [an]}]
                if b == 1: sets += [{'kind': 'base', 'outfit': o, 'mode': 'u', 'extra': [an]} for o in ('patient', 'raincoat')] + [{'kind': 'hair', 'style': h, 'extra': [an]} for h in HAIRS]
                jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets, 'only': [an], 'merge': True, 'dirs': dirs}, out, f'{scale}{sex}'))
t0 = time.time()
for n, (j, out, tag) in enumerate(jobs):
    if ONLY and tag not in ONLY: continue
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    print(n + 1, tag, j['build'], j['only'], r.returncode, [l for l in r.stdout.splitlines() if l.startswith('[bake]')][-1:], f'{time.time() - t0:.0f}s', r.stderr[-900:] if r.returncode else '', flush=True)
print('ALL DONE', flush=True)
