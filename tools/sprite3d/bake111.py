"""111차: 양손 무기를 두 손으로 들고(idle2 · walk2) 내려찍는(heavy) 장면이 빠져 있던 층을 채운다.
그림은 '모든 층에 있는 장면만' 합치므로, 한 층이라도 빠지면 양손 무기도 한 손으로 들고 휘두르기로 돌아갔다.
 · 2배(sprites): 모자 · 투구 일곱 (cap · visor · ngob · greathelm · hornhelm · skullhelm · maskhelm) — 픽셀 밀도 2 이하 화면(PC)에서 투구를 쓰면 양손 동작이 사라졌다
 · 2배 · 3배: 서울 계절옷 몸 (봄·가을 긴소매 casualL · 겨울 롱패딩 padding) — 서울에서는 양손 동작이 사라졌다
있는 그림에 덧붙인다(merge). 사용법: python3 bake111.py [--shard i --of n]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
X = ['heavy', 'idle2', 'walk2']
jobs = []
for sex in 'mf':
    for pc in ('greathelm', 'hornhelm', 'skullhelm', 'maskhelm', 'visor', 'cap', 'ngob'):
        jobs.append(({'sex': sex, 'build': 1, 'scale': 2, 'sets': [{'kind': 'armor', 'piece': pc, 'mode': 'm', 'extra': X}], 'only': X, 'merge': True, 'tag': f'h2{sex}{pc}'}, 'sprites'))
    for b in (1, 0, 2):
        for o in ('casualL', 'padding'):
            for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
                jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': o, 'mode': 'm', 'extra': X}], 'only': X, 'merge': True, 'tag': f'{o}{scale}{sex}{b}'}, out))
SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
mine = jobs[SH::OF]
t0 = time.time()
for n, (j, out) in enumerate(mine):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(mine)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='  ', flush=True)
    if r.returncode: print(r.stderr[-2000:], flush=True)
print('SHARD DONE', SH, f'{time.time() - t0:.0f}s', flush=True)
