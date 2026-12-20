"""254차: 권총 두 손 쥐기(poses.SHOOT2 → 'shoot2')를 쏘기 장면이 든 그림에 더한다 (merge — 다른 장은 그대로).
몸(b) · 방어구(a)와 권총 무기 층(w-*-pistol)만 — 머리카락 · 다른 총(장총 · 화염방사기)은 굽지 않는다 (sprites.ts가 머리카락은 SHOOT 장을 쓰고, 장총 · 화염방사기는 예전 쏘기를 쓴다).
인형 설정은 bake252와 같은 후보를 지금 자세(verify_cur)로 쏘기 한 장을 구워 맞춰 본다.
사용법: python3 bake254.py [--shard i --of n] [--workers k] [--only 키,..] [--out 폴더] [--done 파일] [--fail 파일] [--dry]"""
import json, subprocess, sys, os, time, re, shutil
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bake252 as B
WEB, arg = B.WEB, B.arg

def plan():
    jobs = []
    for d, key, m, groups, names in B.sheets():
        if 'shoot' not in groups: continue
        p = key.split('-')
        if p[0] == 'h' or (p[0] == 'w' and p[-1] != 'pistol'): continue
        if any(n.startswith('shoot2-') for n in m): continue   # 이미 구웠다
        scale = int((m.get('_px') or [1])[0])
        ds = sorted(groups['shoot'])
        dn = 'se' if 'se' in ds else ds[0]
        jobs.append({'d': d, 'key': key, 'scale': scale, 'dirs': ds, 'verify': [f'shoot-{dn}-1'], 'cands': B.candidates(d, key, names), 'tag': f'{d}/{key}/shoot2'})
    return jobs

def run(j, out, log):
    dst = os.path.join(out, j['d'])
    for doll, st in j['cands']:
        spec = {**st, 'extra': ['shoot2']}
        job = {**doll, 'scale': j['scale'], 'sets': [spec], 'only': ['shoot2'], 'dirs': j['dirs'], 'merge': True, 'verify': j['verify'], 'verify_cur': True}
        r = subprocess.run(['nice', '-n', '10', sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(job), dst], capture_output=True, text=True, cwd=HERE)
        if r.returncode == 0: return True, job
        if r.returncode != 3: log.append(f'ERR {j["tag"]} {r.stderr[-400:]}')
    return False, None

if __name__ == '__main__':
    jobs = plan()
    only = arg('--only')
    if only: jobs = [j for j in jobs if j['key'] in only.split(',') or f"{j['d']}/{j['key']}" in only.split(',')]
    if arg('--filter'): jobs = [j for j in jobs if re.search(arg('--filter'), j['tag'])]
    DONE, FAIL = arg('--done'), arg('--fail')
    done = set(open(DONE).read().split()) if DONE and os.path.exists(DONE) else set()
    jobs = sorted([j for j in jobs if j['tag'] not in done], key=lambda j: -len(j['dirs']) * j['scale'])
    SH, OF = int(arg('--shard', 0)), int(arg('--of', 1))
    mine = jobs[SH::OF]
    print(f'{len(jobs)} jobs · 이 조각 {len(mine)}', flush=True)
    if '--dry' in sys.argv:
        for j in mine[:12]: print(j['tag'], j['dirs'], j['verify'], len(j['cands']), j['cands'][0])
        sys.exit(0)
    OUT = arg('--out', WEB)
    if OUT != WEB:
        for j in mine:
            os.makedirs(os.path.join(OUT, j['d']), exist_ok=True)
            for ext in ('png', 'json'):
                dst = os.path.join(OUT, j['d'], f"{j['key']}.{ext}")
                if not os.path.exists(dst): shutil.copy(os.path.join(WEB, j['d'], f"{j['key']}.{ext}"), dst)
    t0 = time.time(); log = []; nok = nfail = 0; n = 0
    with ThreadPoolExecutor(int(arg('--workers', 1))) as ex:
        for j, (ok, job) in zip(mine, ex.map(lambda j: run(j, OUT, log), mine)):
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
