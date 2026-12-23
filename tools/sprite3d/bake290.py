"""290차: 남자 몸에 '땅바닥에 쉬어 앉기(rest)'를 덧붙인다 — 한쪽 다리를 접어 눕히고 다른 무릎을 세워 팔뚝을 걸친 자세 (poses.lotus_m).
289차에 맨땅의 영혼(지옥 마을 · 에틸라 먹는 영혼 · 동물원 우리)을 가부좌(lotus)로 앉혔더니 여자 몸엔 맞고 남자 몸엔 어색했다.
가부좌는 명상 · 예배 자리에서 그대로 쓰니 바꾸지 않고, 쉬어 앉기만 남자에게 따로. 가부좌 그림이 있는 남자 층(몸 · 머리카락 · 방어구)을 모두 따라 굽는다 (merge).
2배(sprites) · 3배(sprites3x). 사용법: python3 bake290.py [태그 ...]"""
import json, subprocess, sys, os, time, re
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((2, 'sprites'), (3, 'sprites3x')):
    groups = {}
    for f in sorted(os.listdir(os.path.join(WEB, out))):
        if not f.endswith('.json'): continue
        try: meta = json.load(open(os.path.join(WEB, out, f)))
        except Exception: continue
        if not isinstance(meta, dict) or not any(k.startswith('lotus-') for k in meta): continue
        k = f[:-5]
        m = re.match(r'^b-m([012])-(.+)-u$', k)
        if m: groups.setdefault(int(m.group(1)), []).append({'kind': 'base', 'outfit': m.group(2), 'mode': 'u', 'extra': ['rest']}); continue
        m = re.match(r'^h-m-(.+)$', k)
        if m: groups.setdefault(1, []).append({'kind': 'hair', 'style': m.group(1), 'extra': ['rest']}); continue
        m = re.match(r'^a-m([012])-(.+)-u$', k)
        if m: groups.setdefault(int(m.group(1)), []).append({'kind': 'armor', 'piece': m.group(2), 'mode': 'u', 'extra': ['rest']}); continue
    for b in (1, 0, 2):
        if b in groups: jobs.append(({'sex': 'm', 'build': b, 'scale': scale, 'sets': groups[b], 'only': ['rest'], 'merge': True, 'tag': f'rs{scale}m{b}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} ({len(j["sets"])}) rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
