"""236차 서울 수문장: 전립(모자 — 머리카락 위) · 철릭(긴 겉옷 — 보통 체형 하나: 수문장은 보통 체형으로만 선다)을 굽는다.
맨손(u) · 무기(m) · 총(g) 자세 · 2배(sprites) · 3배(sprites3x). 빛은 게임이 물들인다 (철릭 붉은빛 · 푸른빛 / 전립 끈 흰빛 · 푸른빛).
사용법: python3 bake236.py [--shard i --of n] [--only jeonrip2m,...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
jobs = []
for pc in ('jeonrip', 'cheollik'):
    for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
        for m in ('m', 'u', 'g'):
            jobs.append(({'sex': 'm', 'build': 1, 'scale': scale, 'sets': [{'kind': 'armor', 'piece': pc, 'mode': m, 'extra': ['stab', 'heavy', 'idle2', 'walk2'] if m == 'm' else []}], 'tag': f'{pc}{scale}{m}'}, out))
only = arg('--only')
if only: jobs = [j for j in jobs if j[0]['tag'] in only.split(',')]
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
