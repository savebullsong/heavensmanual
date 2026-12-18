"""230차 두바이: 구트라(남자 흰 머릿수건 · 검은 아갈) · 샤일라(여자 검은 머릿수건)를 모자처럼 굽는다 (보통 체형 하나 — 다른 체형도 이 그림을 쓴다).
맨손(u) · 무기(m) · 총(g) 자세 · 2배(sprites) · 3배(sprites3x). 칸두라 · 아바야는 긴 겉옷(trench)을 흰빛 · 검은빛으로 물들여 입힌다.
사용법: python3 bake230.py [--shard i --of n]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
jobs = []
for sex, pc in (('m', 'ghutra'), ('f', 'shayla')):
    for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
        for m in ('u', 'm', 'g'):
            jobs.append(({'sex': sex, 'build': 1, 'scale': scale, 'sets': [{'kind': 'armor', 'piece': pc, 'mode': m, 'extra': ['stab', 'heavy', 'idle2', 'walk2'] if m == 'm' else []}], 'tag': f'{pc}{scale}{m}'}, out))
SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
mine = jobs[SH::OF]
t0 = time.time()
for n, (j, out) in enumerate(mine):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(mine)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='  ', flush=True)
    if r.returncode: print(r.stderr[-2000:], flush=True)
OUT = os.path.join(WEB, 'sprites3x')
names = sorted({f[:-5] for f in os.listdir(OUT) if f.endswith('.json') and f != 'index.json'})
json.dump(names, open(os.path.join(OUT, 'index.json'), 'w'))
print('SHARD DONE', SH, f'{time.time() - t0:.0f}s', flush=True)
