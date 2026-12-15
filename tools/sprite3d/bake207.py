"""207차: 지옥 15층 들판 악마 여섯 + 경비병 두레지기 전용 몸 (+ 몸마다 무기 층). 2배(sprites) · 3배(sprites3x).
사용법: python3 bake207.py [태그 ...]   (예: mi2 gq2 · 3배만: mi3 gq3 …)"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
BODIES = [  # (몸 열쇠, 차림, 자세, 무기, 보폭)
    ('mi', 'parchmouth', 'm', 'ladle', .65),
    ('gq', 'cracklurk', 'u', None, .8),
    ('wb', 'waterbailiff', 'm', 'ledger', .65),
    ('sx', 'saltgolem', 'm', 'boathook', .75),
    ('wk', 'wellbones', 'm', 'hook', .7),
    ('ds', 'dryseeker', 'u', None, .5),
    ('wd', 'wellward', 'm', 'wellspear', .8),
]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    for mk, outfit, mode, weapon, stride in BODIES:
        sets = [{'kind': 'base', 'outfit': outfit, 'mode': mode}] + ([{'kind': 'weapon', 'weapon': weapon}] if weapon else [])
        jobs.append(({'sex': 'm', 'build': 1, 'monster': mk, 'occluder': outfit, 'stride': stride, 'scale': scale, 'sets': sets, 'tag': f'{mk}{scale}'}, out))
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
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
