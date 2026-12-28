"""331차 16층 · 모라 · 온사. 2배(sprites) · 3배(sprites3x). 사용법: python3 bake331.py [태그 ...]  (OUT=폴더 · FAST=1 이면 2배만)"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY, OUT = sys.argv[1:], os.environ.get('OUT')
BODIES = [  # (몸 열쇠, 성별, 차림, 자세, 무기, 보폭)
    ('rt', 'm', 'doorpick', 'm', 'crowbar', .7), ('rm', 'm', 'mover', 'm', 'club', .65), ('re', 'm', 'evictor', 'm', 'maul', .7), ('rw', 'm', 'wireman', 'm', 'livewire', .75),
    ('cb', 'm', 'doorcrab', 'u', None, .8), ('mk', 'm', 'makin', 'm', 'whip', .65), ('px', 'm', 'pactimp', 'u', None, .9), ('aw', 'm', 'alleyward', 'm', 'spear', .7),
    ('oa', 'f', 'mora', 'u', None, .5), ('on', 'f', 'onsa', 'u', None, .6),
]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    if scale == 3 and os.environ.get('FAST'): continue
    for mk, sex, outfit, mode, weapon, stride in BODIES:
        heavy = {'extra': ['heavy']} if weapon in ('maul', 'spear') else {}
        sets = [{'kind': 'base', 'outfit': outfit, 'mode': mode, **heavy}] + ([{'kind': 'weapon', 'weapon': weapon, **heavy}] if weapon else [])
        jobs.append(({'sex': sex, 'build': 1, 'monster': mk, 'occluder': outfit, 'stride': stride, 'scale': scale, 'sets': sets, 'tag': f'{mk}{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), OUT or os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-2:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
if not OUT:
    d = os.path.join(WEB, 'sprites3x')
    names = sorted({f[:-5] for f in os.listdir(d) if f.endswith('.json') and f != 'index.json'})
    json.dump(names, open(os.path.join(d, 'index.json'), 'w'))
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
