"""252차: 싸움 동작(휘두르기 · 찌르기 · 주먹 · 쏘기 · 활 · 내려찍기 · 발차기)을 바로잡은 자세(poses.py)로 다시 굽는다.
싸움 장면이 든 그림을 모두 찾아(2배 sprites · 3배 sprites3x) 그 동작들만 merge로 갈아 끼운다 — 서기 · 걷기 · 맞기 · 쓰러짐 · 앉기 같은 다른 장은 그대로.
그림마다 인형 설정(성별 · 체형 · 괴물 · 가림막 · 활 당기기 · crisp)을 이름에서 짐작해 후보를 차례로 시험한다:
  옛 자세(poses_old.py)로 그 그림의 장면 하나를 다시 구워 지금 그림과 같으면 그 후보가 맞다 → 새 자세로 굽는다. 다 틀리면 건드리지 않고 목록에 남긴다.
사용법: python3 bake252.py [--shard i --of n] [--workers k] [--only 키,..] [--out 폴더(시험용)] [--done 파일] [--fail 파일] [--dry]"""
import json, subprocess, sys, os, time, re, itertools, shutil
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
COMBAT = ('swing', 'punch', 'stab', 'shoot', 'bow', 'heavy', 'kick')
EXTRAS = ('stab', 'heavy', 'bow', 'kick')
PLAYER = re.compile(r'[mf][012]')
# 252차 킵: 양손 무기(sprites.ts TWO)는 내려찍기(heavy)만 친다 — 무기 그림의 휘두르기 장은 화면에 나오지 않아 굽지 않는다 (예전 판과 맞춰 보기도 어긋난다)
TWO = ('sledge', 'fireaxe', 'greatsword', 'maul', 'boltcutter', 'spear')

def sheets():
    out = []
    for d in ('sprites', 'sprites3x'):
        names = set(os.listdir(os.path.join(WEB, d)))
        for f in sorted(names):
            if not f.endswith('.json') or f == 'index.json': continue
            try: m = json.load(open(os.path.join(WEB, d, f)))
            except Exception: continue
            groups = {}
            for n in m:
                p = n.split('-')
                if len(p) == 3 and p[0] in COMBAT: groups.setdefault(p[0], set()).add(p[1])
            if groups: out.append((d, f[:-5], m, groups, names))
    return out

def candidates(d, key, names):
    """그림 이름 → 인형 설정 후보들 (흔한 것부터)"""
    p = key.split('-')
    def body(mk):  # 괴물 몸의 옷 이름들 (가림막 후보)
        return sorted({n.split('-')[2] for n in names if n.startswith(f'b-{mk}-') and n.endswith('.json') and len(n.split('-')) >= 4})
    if p[0] == 'b' and len(p) >= 4:
        who, outfit, mode = p[1], '-'.join(p[2:-1]), p[-1]
        st = {'kind': 'base', 'outfit': outfit, 'mode': mode}
        if PLAYER.fullmatch(who): return [({'sex': who[0], 'build': int(who[1])}, st)]
        if who in ('c', 'kc'): return [({'sex': s, 'build': 1, 'child': True if who == 'c' else 'kid'}, st) for s in 'mf']
        mon = who if who != 'x' else True
        return [({'sex': s, 'build': 1, 'monster': mon, 'occluder': outfit, **({'crisp': True} if c else {})}, st) for c, s in itertools.product((0, 1), 'mf')]
    if p[0] == 'a' and len(p) >= 4:
        who, piece, mode = p[1], '-'.join(p[2:-1]), p[-1]
        return [({'sex': who[0], 'build': int(who[1])}, {'kind': 'armor', 'piece': piece, 'mode': mode})]
    if p[0] == 'h' and len(p) >= 3:
        who, style = p[1], '-'.join(p[2:])
        if who in ('m', 'f'): return [({'sex': who, 'build': 1}, {'kind': 'hair', 'style': style})]
        return [({'sex': s, 'build': 1, 'child': True if who == 'c' else 'kid'}, {'kind': 'hair', 'style': style}) for s in 'mf']
    if p[0] == 'w' and len(p) >= 3:
        who, weapon = p[1], '-'.join(p[2:])
        st = {'kind': 'weapon', 'weapon': weapon}
        if who in ('m', 'f'): return [({'sex': who, 'build': 1}, st)]
        mon = who if who != 'x' else True
        occ = body(who) or [None]
        return [({'sex': s, 'build': 1, 'monster': mon, **({'occluder': o} if o else {}), **({'crisp': True} if c else {})}, st) for c, o, s in itertools.product((0, 1), occ, 'mf')]
    return []

def plan():
    jobs = []
    for d, key, m, groups, names in sheets():
        scale = int((m.get('_px') or [1])[0])
        if re.fullmatch(r'w-[mf]-(' + '|'.join(TWO) + ')', key) and 'heavy' in groups: groups = {k: v for k, v in groups.items() if k != 'swing'}
        # 같은 방향 묶음끼리 한 job (대각선만 있는 동작과 여덟 방향 동작을 섞지 않는다)
        bydirs = {}
        for an, ds in groups.items(): bydirs.setdefault((tuple(sorted(ds)), an if key.startswith('w-') else ''), []).append(an)   # 무기는 동작마다 (활 당기기 설정이 동작마다 다르다)
        for (ds, _), ans in bydirs.items():
            ans = sorted(ans)
            vf = []
            for an in ans:   # 옛 자세로 맞춰 볼 장면: 동작마다 하나 (가운데 장 · 대각선)
                dn = 'se' if 'se' in ds else ds[0]
                idx = sorted(int(n.split('-')[2]) for n in m if n.startswith(f'{an}-{dn}-'))
                vf.append(f'{an}-{dn}-{idx[len(idx) // 2]}')
            jobs.append({'d': d, 'key': key, 'scale': scale, 'anims': ans, 'dirs': list(ds), 'verify': vf, 'cands': candidates(d, key, names), 'tag': f'{d}/{key}/{"+".join(ans)}'})
    return jobs

def run(j, out, log):
    dst = os.path.join(out, j['d'])
    for doll, st in j['cands']:
        bows = [True, False] if (st['kind'] == 'weapon' and 'bow' in j['anims']) else [False]   # 121차: 활 당기기는 무기 층만 (시위 · 메긴 화살)
        for bd in bows:
            spec = {**st, 'extra': [a for a in j['anims'] if a in EXTRAS], **({'bowdraw': True} if bd else {})}
            job = {**doll, 'scale': j['scale'], 'sets': [spec], 'only': j['anims'], 'dirs': j['dirs'], 'merge': True, 'verify': j['verify'], **({'verify_only': True} if '--verify-only' in sys.argv else {})}
            r = subprocess.run(['nice', '-n', '10', sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(job), dst], capture_output=True, text=True, cwd=HERE)
            if r.returncode == 0:
                if '--verify-only' in sys.argv: log.append(f'RESOLVED {j["tag"]} {json.dumps({k: v for k, v in job.items() if k not in ("sets", "only", "dirs", "verify", "verify_only", "merge")})} {json.dumps({k: v for k, v in spec.items() if k != "extra"})}')
                return True, job
            if r.returncode != 3: log.append(f'ERR {j["tag"]} {r.stderr[-400:]}')
    return False, None

if __name__ == '__main__':
    jobs = plan()
    only = arg('--only')
    if only: jobs = [j for j in jobs if j['key'] in only.split(',') or f"{j['d']}/{j['key']}" in only.split(',')]
    if arg('--filter'): jobs = [j for j in jobs if re.search(arg('--filter'), j['tag'])]   # 예: '^sprites3x/(b|a)-[mf][012]-|^sprites3x/(h|w)-[mf]-'
    DONE, FAIL = arg('--done'), arg('--fail')
    done = set(open(DONE).read().split()) if DONE and os.path.exists(DONE) else set()
    jobs = [j for j in jobs if j['tag'] not in done]
    # 한 그림의 job들은 한 일꾼이 차례로 (같은 파일에 동시에 덧쓰면 한쪽이 사라진다) — 그림 단위로 조각을 나눈다
    bysheet = {}
    for j in jobs: bysheet.setdefault((j['d'], j['key']), []).append(j)
    sheets_ = sorted(bysheet.values(), key=lambda js: -sum(len(j['dirs']) * len(j['anims']) for j in js))
    SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
    mine_sheets = sheets_[SH::OF]
    mine = [j for js in mine_sheets for j in js]
    print(f'{len(jobs)} jobs · 이 조각 {len(mine)} · 장면 약 {sum(len(j["dirs"]) * 6 * len(j["anims"]) for j in mine)}', flush=True)
    if '--dry' in sys.argv:
        for j in mine[:8]: print(j['tag'], j['dirs'], j['verify'], len(j['cands']), j['cands'][0])
        sys.exit(0)
    OUT = arg('--out', WEB)
    if OUT != WEB:   # 시험: 지금 그림을 복사해 그 위에 굽는다
        for j in mine:
            os.makedirs(os.path.join(OUT, j['d']), exist_ok=True)
            for ext in ('png', 'json'):
                dst = os.path.join(OUT, j['d'], f"{j['key']}.{ext}")
                if not os.path.exists(dst): shutil.copy(os.path.join(WEB, j['d'], f"{j['key']}.{ext}"), dst)
    t0 = time.time(); log = []; nok = nfail = 0
    def work(js):
        return [(j, *run(j, OUT, log)) for j in js]
    n = 0
    with ThreadPoolExecutor(int(arg('--workers', 1))) as ex:
        for res in ex.map(work, mine_sheets):
            for j, ok, job in res:
                n += 1
                if ok:
                    nok += 1
                    if DONE: open(DONE, 'a').write(j['tag'] + '\n')
                else:
                    nfail += 1
                    if FAIL: open(FAIL, 'a').write(j['tag'] + '\n')
                print(f'== {n}/{len(mine)} {j["tag"]} {"ok" if ok else "FAIL"} {time.time() - t0:.0f}s', flush=True)
    for l in log[:200]: print(l, flush=True)
    print(f'ALL DONE ok {nok} fail {nfail} {time.time() - t0:.0f}s', flush=True)
