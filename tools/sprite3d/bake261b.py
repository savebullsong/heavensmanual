"""261차 길목의 두 층주 리모델 (사용자 첨부 그림):
- 아쉬갈: 검은 가시 거인 · 녹은 용암 팔뚝과 갈고리 손톱 (방망이 · 무쇠 갑옷을 벗었다) — 서기 · 걷기는 두 팔을 늘어뜨리고(uidle · uwalk) 손톱으로 할퀸다(swing),
  지면 털썩 주저앉아 숨을 몰아쉰다(sit = aslump)
- 구르마: 다리 없는 녹색 망령 — 둥실 뜬다(ghov · gglide) · 할퀴기(gclaw) · 맞기(ghit2) · 쓰러지기(gfall2)
2배(sprites) · 3배(sprites3x). 사용법: python3 bake261b.py [태그 ...]"""
import json, subprocess, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, '../../apps/web/public'))
ONLY = sys.argv[1:]
jobs = []
for scale, out in ((3, 'sprites3x'), (2, 'sprites')):
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'u', 'occluder': 'gurma', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'gurma', 'mode': 'u'}],
                  'anims': {'idle': 'ghov', 'walk': 'gglide', 'punch': 'gclaw', 'hit': 'ghit2', 'fall': 'gfall2'}, 'tag': f'gurma{scale}'}, out))
    jobs.append(({'sex': 'm', 'build': 1, 'monster': 'h', 'occluder': 'ashgal', 'scale': scale, 'sets': [{'kind': 'base', 'outfit': 'ashgal', 'mode': 'm'}],
                  'anims': {'idle': 'uidle', 'walk': 'uwalk', 'sit': 'aslump'}, 'tag': f'ashgal{scale}'}, out))
if ONLY: jobs = [j for j in jobs if j[0]['tag'] in ONLY]
t0 = time.time()
for n, (j, out) in enumerate(jobs):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'bake.py'), json.dumps(j), os.path.join(WEB, out)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('[bake]')]
    print(f'== {n + 1}/{len(jobs)} {j["tag"]} rc={r.returncode} {time.time() - t0:.0f}s', *lines[-1:], sep='\n  ', flush=True)
    if r.returncode: print(r.stderr[-2500:], flush=True)
print('ALL DONE', f'{time.time() - t0:.0f}s', flush=True)
