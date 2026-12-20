"""252차: 클라우드 굽기에서 옛 판과 맞춰 보기를 통과하지 못한 그림을 정한 설정으로 바로 굽는다 (맞춰 보기 없이).
- 사람 몸 · 방어구 · 머리카락 · 무기: 이름이 곧 설정 (성별 · 체형 · 부위)
- 괴물 몸 · 무기: 남자 인형 · crisp 없음 · 그 괴물의 몸 옷이 가림막 (3배에서 옛 판과 맞춰 본 설정 — RESOLVED)
- 짐승(개 · 염소 · 거미 …)은 사람 인형이 아니어서 건드리지 않는다
2배 괴물의 휘두르기 장은 40차 이전 자세로 남아 있었다 (서기 · 걷기 장은 지금 판과 같다 — 휘두르기만 갈아 끼우면 된다)
사용법: python3 bake252fix.py 실패목록.txt [--workers k] [--dry]"""
import json, subprocess, sys, os, re
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
sys_argv = sys.argv; sys.argv = [sys.argv[0]]
import bake252 as B
sys.argv = sys_argv
ANIMALS = {'ag', 'am', 'dg', 'gt', 'lc', 'pm', 'rw', 'sp', 'st', 'tb', 'tk', 'vg', 'wf'}
tags = [l.strip() for l in open(sys.argv[1]) if l.strip()]
jobs = {j['tag']: j for j in B.plan()}
work = []
for t in tags:
    d, key, _ = t.split('/')
    who = key.split('-')[1]
    if who in ANIMALS: continue
    j = jobs.get(t)
    if not j: print('계획에 없음', t); continue
    cands = j['cands']
    if not B.PLAYER.fullmatch(who) and who not in ('m', 'f'):   # 괴물: 남자 · crisp 없음 · 첫 가림막
        cands = [c for c in cands if c[0].get('sex') == 'm' and not c[0].get('crisp')] or cands
    doll, st = cands[0]
    spec = {**st, 'extra': [a for a in j['anims'] if a in B.EXTRAS]}
    job = {**doll, 'scale': j['scale'], 'sets': [spec], 'only': j['anims'], 'dirs': j['dirs'], 'merge': True}
    work.append((t, j, job))
print(len(work), '그림', flush=True)
if '--dry' in sys.argv:
    for t, j, job in work: print(t, json.dumps({k: v for k, v in job.items() if k not in ('dirs',)}))
    sys.exit(0)
def run(item):
    t, j, job = item
    r = subprocess.run(['nice', '-n', '10', sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(job), os.path.join(B.WEB, j['d'])], capture_output=True, text=True, cwd=HERE)
    return t, r.returncode, r.stderr[-300:]
bysheet = {}
for it in work: bysheet.setdefault((it[1]['d'], it[1]['key']), []).append(it)
def runs(items): return [run(i) for i in items]
n = 0
with ThreadPoolExecutor(int(B.arg('--workers', 2))) as ex:
    for res in ex.map(runs, list(bysheet.values())):
        for t, rc, err in res:
            n += 1; print(f'== {n}/{len(work)} {t} {"ok" if rc == 0 else "FAIL " + err}', flush=True)
