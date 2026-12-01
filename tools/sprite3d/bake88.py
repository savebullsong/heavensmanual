"""88차: 속죄의 회당 대사제 · 사제 · 여사제 · 3층 흡혈귀 — 전용 몸. 2배(sprites)와 3배(sprites3x) 둘 다.
맨손 자세(u) + 고유 동작(gest: 축복 / 가루 뿌리기 / 쭈그려 앉기). 사용법: python3 bake88.py [태그 걸러내기 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for sex, code, outfit, gest, stride in (('m', 'hp', 'hpriest', 'bless', .7), ('m', 'pr', 'priest', 'sprinkle', .75), ('f', 'pf', 'priestf', 'sprinkle', .72), ('m', 'vp', 'vampire', 'crouch', .9)):
        jobs.append(({'sex': sex, 'build': 1, 'monster': code, 'occluder': outfit, 'gest': gest, 'stride': stride, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': outfit, 'mode': 'u', 'extra': ['gest']}], 'tag': f'{code}{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
d = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', len(names), f'{time.time() - t0:.0f}s', flush=True)
