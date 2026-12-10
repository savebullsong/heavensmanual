"""157차: 방어구 · 겉옷 · 모자(맨손 자세 u)에도 의자에 앉기(sit) · 가부좌(lotus) 그림을 굽는다 (merge — 다른 동작은 그대로).
이제 앉거나 가부좌할 때 입은 옷을 벗지 않는다 — 손에 든 것(무기 · 방패)만 내려놓는다.
사슬 장포(hauberk)는 허리 아래 천을 두 허벅지에 묶어 고쳤으니 졸기(doze)도 다시 굽는다 (등 뒤에 판자처럼 서던 천).
있는 a-*-u 장(방패 빼고)을 그대로 따라 굽는다. 2배(sprites) · 3배(sprites3x). 사용법: python3 bake157.py [태그 ...]"""
import json, subprocess, sys, os, time, re
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    have = {}
    for f in sorted(os.listdir(os.path.join(WEB, out))):
        m = re.match(r'^a-([mf])([012])-(.+)-u\.json$', f)
        if m and m.group(3) != 'shield': have.setdefault((m.group(1), int(m.group(2))), []).append(m.group(3))
    for (sex, b), pieces in sorted(have.items(), key=lambda kv: (kv[0][0], kv[0][1] != 1, kv[0][1])):
        sets = [{'kind': 'armor', 'piece': pc, 'mode': 'u', 'extra': ['sit', 'lotus'] + (['doze'] if pc == 'hauberk' else [])} for pc in pieces]
        jobs.append(({'sex': sex, 'build': b, 'scale': scale, 'sets': sets, 'only': ['sit', 'lotus', 'doze'], 'merge': True, 'tag': f'ar{scale}{sex}{b}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} ({len(j["sets"])}) rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
