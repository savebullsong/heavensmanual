// 76차: 관리자가 올린 건물 도트를 바닥에 붙인다.
// 올린 그림은 게임의 기본 그림과 같은 크기(또는 2배)로 같은 자리에 놓인다. 그런데 그림 아래쪽에 투명한 줄이 남아 있으면
// 건물이 땅에서 떠 보였다 (지옥 유황새 상점 밑이 들뜬 것). 기본 그림의 '땅에 닿는 줄'(가장 아래의 꽉 찬 픽셀 줄)에
// 올린 그림의 가장 아래 줄을 맞춰 위아래로만 옮긴다. 옆으로는 옮기지 않는다 (간판 · 기둥이 한쪽에만 내려와도 흔들리지 않게).

/** 가장 아래의 '꽉 찬' 줄 (알파 200 넘는 픽셀이 3개 이상) — 흐린 그림자 · 홀로 떨어진 점은 세지 않는다. 없으면 -1 */
export function groundRow(c: HTMLCanvasElement): number {
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g || !c.width || !c.height) return -1;
  let d: Uint8ClampedArray;
  try { d = g.getImageData(0, 0, c.width, c.height).data; } catch { return -1; } // 다른 곳 그림이라 읽을 수 없으면 손대지 않는다
  const W = c.width;
  for (let y = c.height - 1; y >= 0; y--) {
    let n = 0;
    for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 200 && ++n >= 3) return y;
  }
  return -1;
}

/** art를 ref의 땅 줄에 맞춰 위아래로 옮긴 새 캔버스 (같은 크기). 1px 이하로 어긋나면 그대로 */
export function snapToGround(art: HTMLCanvasElement, ref: HTMLCanvasElement): { canvas: HTMLCanvasElement; dy: number } {
  const ya = groundRow(art), yr = groundRow(ref);
  if (ya < 0 || yr < 0) return { canvas: art, dy: 0 };
  const dy = yr - ya;
  if (Math.abs(dy) <= 1) return { canvas: art, dy: 0 };
  const c = document.createElement('canvas');
  c.width = art.width; c.height = art.height;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.drawImage(art, 0, dy);
  return { canvas: c, dy };
}
