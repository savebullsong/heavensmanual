"""유황새(2×2칸 건물) 도트 안내선 만들기.
게임과 같은 식: 화면 x = (i - j) * 32 - minX, 화면 y = (i + j) * 16 - z - minY  (1배, minX = -82, minY = -148)
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 164, 218            # 1배 캔버스 (2배 = 328×436)
MINX, MINY = -82, -148
G, TOP, VANE = 60, 94, 128  # 1층 높이 · 벽 꼭대기 · 풍향계 끝

def P(i, j, z=0):
    return ((i - j) * 32 - MINX, (i + j) * 16 - z - MINY)

def diamond_mask(z=0, i0=0, j0=0, w=2, d=2):
    """픽셀 가운데가 마름모 안에 들면 칠한다 (게임 다각형 채우기와 같은 규칙)."""
    m = set()
    cx, cy = P(i0 + w / 2, j0 + d / 2, z)
    for y in range(H):
        for x in range(W):
            # 땅 좌표로 되돌려 칸 안인지 본다
            sx, sy = x + 0.5 + MINX, y + 0.5 + MINY + z
            i = (sx / 32 + sy / 16) / 2
            j = (sy / 16 - sx / 32) / 2
            if i0 <= i < i0 + w and j0 <= j < j0 + d:
                m.add((x, y))
    return m

def outline(m):
    out = set()
    for (x, y) in m:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in m:
                out.add((x, y)); break
    return out

def put(img, pts, col):
    px = img.load()
    for (x, y) in pts:
        if 0 <= x < W and 0 <= y < H:
            px[x, y] = col

def guide_layer():
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    # 둘레 땅 칸 (회색): 건물 둘레 한 칸씩
    for i in range(-2, 4):
        for j in range(-2, 4):
            if 0 <= i < 2 and 0 <= j < 2:
                continue
            put(img, outline(diamond_mask(0, i, j, 1, 1)), (150, 150, 150, 110))
    # 건물이 서는 칸 하나하나 (옅은 빨강) + 바닥 2×2 둘레 (빨강)
    for i in range(2):
        for j in range(2):
            put(img, outline(diamond_mask(0, i, j, 1, 1)), (255, 120, 120, 120))
    put(img, outline(diamond_mask(0)), (255, 40, 40, 255))
    # 1층 띠 높이(60) · 벽 꼭대기(94): 같은 마름모를 그 높이만큼 위로
    put(img, outline(diamond_mask(G)), (80, 200, 255, 140))
    put(img, outline(diamond_mask(TOP)), (80, 200, 255, 255))
    # 세로 모서리 (완전 수직): 왼쪽 · 앞 · 오른쪽 (뒤 모서리는 가려지니 점선)
    lx, ly = P(0, 2); fx, fy = P(2, 2); rx, ry = P(2, 0); bx, by = P(0, 0)
    vcol = (80, 200, 255, 255)
    put(img, [(int(lx), y) for y in range(int(ly) - TOP, int(ly) + 1)], vcol)
    put(img, [(int(fx) - 1, y) for y in range(int(fy) - TOP - 1, int(fy))], vcol)
    put(img, [(int(fx), y) for y in range(int(fy) - TOP - 1, int(fy))], vcol)
    put(img, [(int(rx) - 1, y) for y in range(int(ry) - TOP, int(ry) + 1)], vcol)
    put(img, [(int(bx) - 1, y) for y in range(int(by) - TOP, int(by)) if y % 4 < 2], (80, 200, 255, 120))
    # 풍향계 끝 높이(128) 표시 · 바닥선(앞 꼭짓점이 닿는 줄)
    put(img, [(x, int(fy) - 1) for x in range(0, W) if x % 4 < 2], (255, 214, 90, 200))
    return img

def scale(img, k):
    return img.resize((img.width * k, img.height * k), Image.NEAREST)

if __name__ == '__main__':
    g = guide_layer()
    g.save('/tmp/hm/guide/유황새_안내선_1배_164x218.png')
    scale(g, 2).save('/tmp/hm/guide/유황새_안내선_2배_328x436.png')
    # 기본 그림 위에 안내선 (참고용)
    base = Image.open('/tmp/hm/yh-f1.png').convert('RGBA')
    faint = base.copy(); faint.putalpha(faint.getchannel('A').point(lambda a: a * 0.45))
    over = Image.new('RGBA', (W, H), (40, 34, 32, 255)); over.alpha_composite(faint); over.alpha_composite(g)
    # 설명 판 (4배 확대 + 오른쪽 글)
    K = 4
    big = scale(over, K)
    panel = Image.new('RGB', (big.width + 560, big.height), (24, 20, 20))
    panel.paste(big, (0, 0))
    d = ImageDraw.Draw(panel)
    f = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 22, index=1)
    fb = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 26, index=1)
    lines = [
        ('유황새 도트 규격 (바닥 2×2칸)', fb, (255, 230, 160)),
        ('', f, None),
        ('캔버스  1배 164×218  ·  2배 328×436', f, (230, 230, 230)),
        ('', f, None),
        ('바닥 꼭짓점 (1배 픽셀 좌표)', fb, (255, 110, 110)),
        ('  뒤   (82, 148)', f, (230, 230, 230)),
        ('  오른쪽 (146, 180)', f, (230, 230, 230)),
        ('  앞   (82, 212)  ← 노란 점선 = 바닥선', f, (230, 230, 230)),
        ('  왼쪽  (18, 180)', f, (230, 230, 230)),
        ('  2배는 모두 ×2', f, (170, 170, 170)),
        ('', f, None),
        ('땅과 평행한 선 = 가로 2 : 세로 1', fb, (255, 110, 110)),
        ('  (약 26.6°) 바닥·처마·창틀 가로선 전부', f, (230, 230, 230)),
        ('  위·아래 꼭짓점 126.9° · 좌·우 53.1°', f, (230, 230, 230)),
        ('세로선 = 완전 수직 (원근 없음)', fb, (120, 210, 255)),
        ('  높이 1 = 1픽셀 · 1층 60 · 벽 꼭대기 94', f, (230, 230, 230)),
        ('  키 한계 = 캔버스 위 끝 (뒤 꼭짓점 위 148)', f, (230, 230, 230)),
        ('', f, None),
        ('빛 = 왼쪽 위', fb, (255, 214, 90)),
        ('  윗면 > 왼쪽 면(문·간판) > 오른쪽 면', f, (230, 230, 230)),
        ('  그림자는 오른쪽 아래 땅으로', f, (230, 230, 230)),
        ('', f, None),
        ('회색 = 둘레 땅 칸 (64×32)', f, (170, 170, 170)),
        ('옅은 빨강 = 건물이 서는 칸 4개', f, (170, 170, 170)),
    ]
    y = 24
    for text, font, col in lines:
        if col:
            d.text((big.width + 28, y), text, font=font, fill=col)
        y += 34 if text else 14
    panel.save('/tmp/hm/guide/유황새_규격_설명.png')
    print('ok', g.size, panel.size)
