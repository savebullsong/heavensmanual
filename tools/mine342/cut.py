"""342차 4층 '용암층 채굴장' 조각: 사용자가 준 등각 타일 여섯 장(1536×1024 한 장)을 판(slab) 없이 잘라 public/scenes/mine/*.png 로.
사용법: python3 cut.py <원본.png>   · 조각 하나 = 땅 4×4칸 (256×128 점의 마름모) · 두 배로 굽는다 · 바닥 돌판은 hellground.ts(땅 종류 10)가 그린다"""
import sys, os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../apps/web/public/scenes/mine')
im = Image.open(sys.argv[1]).convert('RGBA'); A = np.array(im).astype(float)
CX = [256, 768, 1281]; NAMES = [['crust', 'strata', 'ore'], ['drill', 'crusher', 'screen']]; YC = [329, 863]
SW, SH = 512 / 490, 256 / 235   # 마름모 490×235 → 512×256
for r in range(2):
    for c in range(3):
        x0, x1 = CX[c] - 250, CX[c] + 250; y0, y1 = r * 500 if r else 20, YC[r] + 120
        a = A[y0:y1, max(0, x0):x1].copy(); ox = max(0, x0)
        yy, xx = np.mgrid[y0:y1, ox:ox + a.shape[1]]
        e = 117.5 * (1 - np.abs(xx - CX[c]) / 245.5) - (yy - YC[r])   # 앞쪽 두 변까지의 높이 (음수 = 판의 옆면)
        al = np.where(a[..., 3] > 120, 255.0, 0.0)
        soft = np.clip(e / 9, 0, 1) if r or c else np.clip(e / 5, 0, 1)
        dn = yy - YC[r] > -2
        al = np.where(dn, al * soft, al)
        a[..., 3] = al
        im2 = Image.fromarray(a.clip(0, 255).astype('uint8'))
        w, h = round(im2.width * SW), round(im2.height * SH)
        im2 = im2.resize((w, h), Image.BICUBIC)
        # 마름모 가운데가 (cx, cy) 에 오게
        cx, cy = (CX[c] - ox) * SW, (YC[r] - y0) * SH
        box = im2.getchannel('A').getbbox(); im2 = im2.crop((0, box[1], w, box[3])); cy -= box[1]
        W = 520; o = Image.new('RGBA', (W, im2.height)); o.alpha_composite(im2, (round(W / 2 - cx), 0))
        o = o.quantize(200, method=Image.Quantize.FASTOCTREE, dither=0).convert('RGBA') if False else o
        o.save(os.path.join(OUT, NAMES[r][c] + '.png'), optimize=True)
        print(NAMES[r][c], o.size, 'center y', round(cy), 'top', round(cy))
for k in os.listdir(OUT):
    if k.endswith('.png'): Image.open(os.path.join(OUT, k)).save(os.path.join(OUT, k[:-4] + '.webp'), quality=90, method=6, exact=False, alpha_quality=100); os.remove(os.path.join(OUT, k))
