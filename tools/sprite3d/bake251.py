"""251차: 양손 무기 내려찍기(heavy)의 둘째 장만 다시 굽는다 — 허리를 뒤로 젖혀 머리가 뒤로 빠지던 장 (poses.HEAVY[1]).
heavy 장이 들어 있는 모든 그림(2배 sprites · 3배 sprites3x — 몸 · 방어구 · 머리카락 · 무기)을 찾아 그 장(8방향)만 merge로 갈아 끼운다.
나머지 장 · 다른 동작은 그대로. 그림 하나마다 job 하나 (끊겨도 잃는 건 한 장뿐).
사용법: python3 bake251.py [--shard i --of n] [--only 키,키] [--out 폴더(시험용 — 없으면 public 그대로)] [--pick 1] [--done 파일]"""
import json, subprocess, sys, os, time, re
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
PICK = [int(x) for x in arg('--pick', '1').split(',')]
SCALES = {'sprites': 2, 'sprites3x': 3}
SUCC = {'sex': 'f', 'build': 1, 'monster': 'q', 'occluder': 'succubus'}   # 174차 관문 서큐버스 (장창)

def job_for(key, scale):
    m = re.fullmatch(r'b-([mf])(\d)-(\w+)-m', key)
    if key == 'b-q-succubus-m': return {**SUCC, 'sets': [{'kind': 'base', 'outfit': 'succubus', 'mode': 'm', 'extra': ['heavy']}]}
    if key == 'w-q-spear': return {**SUCC, 'sets': [{'kind': 'weapon', 'weapon': 'spear', 'extra': ['heavy']}]}
    if m: return {'sex': m[1], 'build': int(m[2]), 'sets': [{'kind': 'base', 'outfit': m[3], 'mode': 'm', 'extra': ['heavy']}]}
    m = re.fullmatch(r'a-([mf])(\d)-(\w+)-m', key)
    if m: return {'sex': m[1], 'build': int(m[2]), 'sets': [{'kind': 'armor', 'piece': m[3], 'mode': 'm', 'extra': ['heavy']}]}
    m = re.fullmatch(r'h-([mf])-(\w+)', key)
    if m: return {'sex': m[1], 'build': 1, 'sets': [{'kind': 'hair', 'style': m[2], 'extra': ['heavy']}]}
    m = re.fullmatch(r'w-([mf])-(\w+)', key)
    if m: return {'sex': m[1], 'build': 1, 'sets': [{'kind': 'weapon', 'weapon': m[2], 'extra': ['heavy']}]}
    return None

jobs = []
for d, scale in SCALES.items():
    for f in sorted(os.listdir(os.path.join(WEB, d))):
        if not f.endswith('.json') or f == 'index.json': continue
        key = f[:-5]
        try: meta = json.load(open(os.path.join(WEB, d, f)))
        except Exception: continue
        if 'heavy-se-1' not in meta: continue
        j = job_for(key, scale)
        if not j: print('SKIP (모르는 그림)', d, key, flush=True); continue
        dirs = sorted({n.split('-')[1] for n in meta if n.startswith('heavy-')})
        jobs.append({**j, 'scale': scale, 'only': ['heavy'], 'pick': {'heavy': PICK}, 'dirs': dirs, 'merge': True, 'tag': f'{d}/{key}', '_dir': d})
only = arg('--only')
if only: jobs = [j for j in jobs if j['tag'].split('/')[1] in only.split(',') or j['tag'] in only.split(',')]
DONE = arg('--done')
done = set(open(DONE).read().split()) if DONE and os.path.exists(DONE) else set()
jobs = [j for j in jobs if j['tag'] not in done]
SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
mine = jobs[SH::OF]
OUT = arg('--out')
print(f'{len(jobs)} 남음 · 이 조각 {len(mine)}', flush=True)
if '--dry' in sys.argv:
    for j in mine[:6]: print(j['tag'], {k: v for k, v in j.items() if k not in ('tag', '_dir')})
    sys.exit(0)
t0 = time.time()
for n, j in enumerate(mine):
    dst = os.path.join(OUT, j['_dir']) if OUT else os.path.join(WEB, j['_dir'])
    os.makedirs(dst, exist_ok=True)
    job = {k: v for k, v in j.items() if k not in ('tag', '_dir')}
    r = subprocess.run(['nice', '-n', '10', sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(job), dst], capture_output=True, text=True, cwd=HERE)
    ok = r.returncode == 0
    print(f'== {n + 1}/{len(mine)} {j["tag"]} {"ok" if ok else "FAIL"} {time.time() - t0:.0f}s', flush=True)
    if not ok: print(r.stderr[-1500:], flush=True); continue
    if DONE: open(DONE, 'a').write(j['tag'] + '\n')
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
