"""58차: 3배 도트 굽기 (저장소판 — GitHub Actions로 여러 대에서 나눠 굽는다: .github/workflows/bake3x.yml)
54차: 3배 도트를 2배 세트와 같게 — 남은 무기 · 체형 0/2 · 방어구 전부 · 덧붙는 동작(heavy·stab·idle2·walk2·sit·lotus·shoot)
이어 굽기: /tmp/hm/bake3x53.done 에 끝난 job 번호를 적는다. 우선순위 순서 (몸 → 머리 덧 동작 → 무기 → 방어구)"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '../../apps/web/public/sprites3x'))
DONE = os.path.join(HERE, 'bake3x-done.txt')
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
DONE_OUT = arg('--done-out', DONE)  # 클라우드에서는 조각마다 따로 적고 마지막에 모은다
sys.path.insert(0, HERE)
MELEE = ['pipe', 'hammer', 'knife', 'shovel', 'bat', 'hatchet', 'dagger', 'sword', 'needle', 'arming', 'umbrella', 'sickle', 'crowbar', 'wrench', 'machete', 'metalbat', 'saber', 'rapier', 'katana', 'whip']
TWO = ['sledge', 'fireaxe', 'greatsword', 'maul', 'boltcutter', 'spear']
GUNS = ['pistol', 'rifle', 'flamer', 'bow']
HELLW = ['cleaver', 'femur', 'pickaxe', 'hook']
STABBERS = ('dagger', 'knife', 'rapier')
MX = ['heavy', 'stab', 'idle2', 'walk2']
PER_BUILD = ['jacket', 'vest', 'workpants', 'trench', 'firesuit', 'combatcoat', 'hauberk', 'platecoat']
B1_ONLY = ['helmet', 'gloves', 'shinguard', 'boots', 'mask', 'cap', 'visor', 'ngob', 'greathelm', 'hornhelm', 'skullhelm', 'maskhelm', 'shield']
jobs = []
for sex in 'mf':
    # 1) 몸: 체형 0·1·2 × u(앉기 덧)·m(덧 동작)·g
    for b in (0, 1, 2):
        jobs.append({'sex': sex, 'build': b, 'scale': 3, 'sets': [{'kind': 'base', 'outfit': 'casual', 'mode': 'm', 'extra': MX}, {'kind': 'base', 'outfit': 'casual', 'mode': 'g'}, {'kind': 'base', 'outfit': 'casual', 'mode': 'u', 'extra': ['sit', 'lotus']}], 'tag': f'body{sex}{b}'})
    # 2) 머리카락: 모든 동작
    jobs.append({'sex': sex, 'build': 1, 'scale': 3, 'sets': [{'kind': 'hair', 'style': h, 'extra': ['sit', 'lotus', 'heavy', 'stab', 'idle2', 'walk2']} for h in ('short', 'swept', 'bob', 'long', 'ponytail', 'buzz')], 'tag': f'hair{sex}'})
for sex in 'mf':
    # 3) 무기 (다 다시: 3배 쪽에 stab · heavy가 없었다)
    ws = MELEE + TWO + GUNS + HELLW
    for k in range(0, len(ws), 6):
        sets = []
        for w in ws[k:k + 6]:
            ex = (['heavy', 'idle2', 'walk2'] if w in TWO else []) + (['stab'] if w in STABBERS else [])
            sets.append({'kind': 'weapon', 'weapon': w, 'extra': ex})
        jobs.append({'sex': sex, 'build': 1, 'scale': 3, 'sets': sets, 'tag': f'wpn{sex}{k}'})
for sex in 'mf':
    # 4) 방어구: 몸통 · 바지 · 긴 겉옷은 체형마다, 나머지는 보통 체형
    for b in (1, 0, 2):
        pieces = PER_BUILD + (B1_ONLY if b == 1 else [])
        for k in range(0, len(pieces), 4):
            sets = []
            for p in pieces[k:k + 4]:
                for m in ('u', 'm', 'g'):
                    if p == 'shield' and m == 'g': continue
                    sets.append({'kind': 'armor', 'piece': p, 'mode': m, **({'extra': MX} if m == 'm' else {})})
            jobs.append({'sex': sex, 'build': b, 'scale': 3, 'sets': sets, 'tag': f'arm{sex}{b}{k}'})
# 82차: 3배가 정식이 되면서 — 3배가 없던 내 몸의 차림 · 장비도 (하나라도 없으면 그 사람 전체가 2배로 돌아가므로)
#   79차 왕관 · 깃털 모자(보통 체형) · 식탁보 치마(체형마다) · 80차 족쇄 채찍 · 코스튬 몸(우비 · 환자복 · 앵무새 옷, 보통 체형)
for sex in 'mf':
    for piece, builds in (('crown', (1,)), ('feathercap', (1,)), ('skirt', (1, 0, 2))):
        for b in builds:
            jobs.append({'sex': sex, 'build': b, 'scale': 3, 'sets': [{'kind': 'armor', 'piece': piece, 'mode': m, **({'extra': MX} if m == 'm' else {})} for m in ('u', 'm', 'g')], 'tag': f'n82{piece}{sex}{b}'})
    jobs.append({'sex': sex, 'build': 1, 'scale': 3, 'sets': [{'kind': 'weapon', 'weapon': 'chainwhip', 'extra': []}], 'tag': f'n82chainwhip{sex}'})
    for o in ('raincoat', 'patient', 'parrot'):
        jobs.append({'sex': sex, 'build': 1, 'scale': 3, 'sets': [{'kind': 'base', 'outfit': o, 'mode': 'm', 'extra': MX}, {'kind': 'base', 'outfit': o, 'mode': 'g'}, {'kind': 'base', 'outfit': o, 'mode': 'u', 'extra': ['sit', 'lotus']}], 'tag': f'n82{o}{sex}'})
# 214차 서큐버스의 레오타드 (여자 몸 · 체형마다): 맨손(앉기 · 가부좌 · 발차기 · 졸기) · 무기 든 자세(덧 동작) · 쏘는 자세(활)
for b in (1, 0, 2):
    jobs.append({'sex': 'f', 'build': b, 'scale': 3, 'sets': [{'kind': 'base', 'outfit': 'leotard', 'mode': 'u', 'extra': ['sit', 'lotus', 'kick', 'doze']}, {'kind': 'base', 'outfit': 'leotard', 'mode': 'm', 'extra': MX}, {'kind': 'base', 'outfit': 'leotard', 'mode': 'g', 'extra': ['bow']}], 'tag': f'n214leo{b}'})
# 57차: 한 번 끊겨도 잃는 게 한 벌뿐이게 — job을 세트 하나씩 쪼갠다 (tag#n)
_split = []
for j in jobs:
    if 'chain' in j: _split.append(j); continue
    for n, st in enumerate(j['sets']):
        _split.append({**j, 'sets': [st], 'tag': f"{j['tag']}#{n}", 'parent': j['tag']})
jobs = _split
# 85차: 괴물 · NPC 몸(지옥 · 천국 · 주요 인물 · 동물)과 행인 옷(서울 계절옷 · 강도 · 마피아 · 수영복 · 아이) 3배 —
#   2배를 구웠던 job들(bake_all.py · 셸 스크립트)을 그림 하나(키)마다 차례 사슬로 묶었다 (덧붙이는 job은 바탕 다음에, 같은 기계에서)
N85 = os.path.join(HERE, 'bake3x-n85.json')
if os.path.exists(N85):
    for c in json.load(open(N85)): jobs.append({'tag': c['tag'], 'parent': c['tag'], 'chain': c['chain'], 'sets': [s for j in c['chain'] for s in j.get('sets', [{}])]})
done = set(open(DONE).read().split()) if os.path.exists(DONE) else set()
def reindex():
    names = sorted({f[:-5] for f in os.listdir(OUT) if f.endswith('.json') and f != 'index.json'})
    json.dump(names, open(os.path.join(OUT, 'index.json'), 'w'))
    return len(names)
print(f'{len(jobs)} jobs, {sum(len(j["sets"]) for j in jobs)} sets, done {len(done)}', flush=True)
if '--reindex' in sys.argv: print('index', reindex()); sys.exit(0)
pending = [j for j in jobs if j['tag'] not in done and j['parent'] not in done]
SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
mine = {j['tag'] for j in pending[SH::OF]}
print(f'shard {SH}/{OF}: {len(mine)} of {len(pending)} pending', flush=True)
if '--dry' in sys.argv: sys.exit(0)
t0 = time.time()
for j in jobs:
    if j['tag'] not in mine: continue
    t1 = time.time()
    print(f'== {j["tag"]} ({len(j["sets"])} sets) {time.strftime("%H:%M:%S")}', flush=True)
    steps = j['chain'] if 'chain' in j else [{k: v for k, v in j.items() if k != 'parent'}]
    ok = True
    for job in steps:
        script = job.get('_script', 'bake.py')
        job = {k: v for k, v in job.items() if k != '_script'}
        r = subprocess.run([*(['nice', '-n', '15'] if OF == 1 else []), sys.executable, os.path.join(HERE, script), json.dumps(job), OUT], capture_output=True, text=True, cwd=HERE)
        for line in r.stdout.splitlines():
            if line.startswith('[bake]') or line.startswith('[bakeanimal]') or line.startswith('[bakearach]'): print(line, flush=True)
        if r.returncode: print('FAIL', r.stderr[-1500:], flush=True); ok = False; break
    if not ok: continue
    open(DONE_OUT, 'a').write(j['tag'] + '\n')
    print(f'   {time.time() - t1:.0f}s · index {reindex()}', flush=True)
print(f'3X53 ALL DONE {time.time() - t0:.0f}s', flush=True)
