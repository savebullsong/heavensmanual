"""290차: 총을 든 대식자(81차)의 몸에 총 든 자세(g)를 굽는다 — 대식자 몸은 휘두르기(m)만 있어, 권총을 든 채 칼처럼 휘둘렀다
(쏘는 그림이 없으니 있는 공격 장면 = 휘두르기로 · 난사 빠르기 0.22초 그대로라 엄청 빠르게 휘두르는 것처럼 보였다).
쏘기 · 두 손 권총 쏘기(shoot2, 254차). 2배(sprites) · 3배(sprites3x). 사용법: python3 bake290g.py"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
t0 = time.time()
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    j = {'sex': 'm', 'build': 1, 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'suturer', 'mode': 'g', 'extra': ['shoot2']}], 'tag': f'gun{scale}'}
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
