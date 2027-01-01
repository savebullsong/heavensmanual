"""bake348.py가 낸 그림을 게임에 넣는다: 큰 것은 저마다, 작은 것은 bits.webp 한 장에 모은다 · 자리표는 apps/web/src/mine348data.ts"""
import sys, os, json
from PIL import Image
D = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../apps/web/public/scenes/mine')
M = json.load(open(os.path.join(D, 'mine348.json'))); BIG = ['bench', 'drillb', 'crushb', 'screenb', 'belt1', 'belt2', 'heap', 'boulder']
q = lambda im, f: im.save(f, quality=92, method=6, alpha_quality=100, exact=False)
for n in BIG: q(Image.open(os.path.join(D, n + '.png')).convert('RGBA'), os.path.join(OUT, n + '.webp'))
small = sorted(((n, Image.open(os.path.join(D, n + '.png')).convert('RGBA')) for n in M if n not in BIG), key=lambda t: -t[1].height)
W = 1024; x = y = sh = 0; at = {}
for n, im in small:
    if x + im.width > W: x = 0; y += sh + 2; sh = 0
    at[n] = (x, y, im.width, im.height); x += im.width + 2; sh = max(sh, im.height)
A = Image.new('RGBA', (W, y + sh), (0, 0, 0, 0))
for n, im in small: A.paste(im, at[n][:2])
q(A, os.path.join(OUT, 'bits.webp'))
for n in at: M[n]['at'] = at[n]
for n in M: M[n].setdefault('w', M[n]['at'][2] if 'at' in M[n] else 0); M[n].setdefault('h', M[n]['at'][3] if 'at' in M[n] else 0); M[n].setdefault('ax', M[n]['w'] / 2); M[n].setdefault('ay', M[n]['h'] / 2)
open(os.path.join(HERE, '../../apps/web/src/mine348data.ts'), 'w').write('// tools/mine342/pack348.py 가 쓴다 — 손으로 고치지 않는다\nexport const MINE348: Record<string, { w: number; h: number; ax: number; ay: number; n?: number; at?: number[]; [k: string]: unknown }> = ' + json.dumps(M, separators=(',', ':')) + ';\n')
print(A.size, {n: os.path.getsize(os.path.join(OUT, n + '.webp')) // 1024 for n in BIG + ['bits']})
