// 17차: 지옥 건물에 층의 흔적을 입힌다 (유황새만이 아니라 은행·회당·대부소·좌판·감옥·뼈집 모두)
// 1층 재의 문턱 — 화산재: 지붕·처마·창턱 위에 쌓인 잿빛 재, 벽을 뒤덮은 재 가루, 밑동의 재 더미, 그을음으로 바랜 색
// 2층 굶주림의 늪 — 녹색 이끼와 진흙: 무릎까지 찬 진흙 띠와 튄 자국, 밑동과 그늘진 틈의 이끼 덩어리, 위에서 흘러내린 물때
// 3층 피의 시장 — 핏빛과 홍등: 붉게 물든 벽, 처마에서 흘러내린 핏자국과 튄 피, 처마 끝에 매단 붉은 종이 등롱
// 10층 부패의 궁정 — 곰팡이 꽃과 진물 · 11층 무명의 서고 — 종이빛과 쪽지 · 12층 왕관 없는 황궁 — 대리석과 벗겨진 금칠 · 13층 심연 — 보랏빛 결과 별 부스러기
// 그림은 건드리지 않고 새 캔버스에 (같은 그림을 여러 번 칠하지 않게)

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** 부드러운 덩어리 잡음 (이끼·재가 무리 지어 붙게) */
function blobNoise(x: number, y: number, s: number, seed: number) {
  const xi = Math.floor(x / s), yi = Math.floor(y / s), fx = x / s - xi, fy = y / s - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a: number, b: number) => hash(a, b, seed);
  return (h(xi, yi) * (1 - sx) + h(xi + 1, yi) * sx) * (1 - sy) + (h(xi, yi + 1) * (1 - sx) + h(xi + 1, yi + 1) * sx) * sy;
}

export function weatherHell(src: HTMLCanvasElement, floor: number, seed: number, opts: { lanterns?: boolean } = {}): HTMLCanvasElement {
  const W = src.width, H = src.height;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, W, H), D = im.data;
  const A = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 0;
  // 칸마다: 위로 몇 점 비었나(위가 열린 면 = 재·이끼가 쌓이는 곳) · 아래로 몇 점 남았나(밑동까지 거리)
  const top = new Int16Array(W).fill(-1), bot = new Int16Array(W).fill(-1);
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) if (A(x, y)) { if (top[x] < 0) top[x] = y; bot[x] = y; } }
  const r = rng(seed * 7 + floor * 131);
  const mix = (o: number, col: [number, number, number], t: number) => { D[o] += (col[0] - D[o]) * t; D[o + 1] += (col[1] - D[o + 1]) * t; D[o + 2] += (col[2] - D[o + 2]) * t; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4;
    if (!D[o + 3]) continue;
    const upOpen = !A(x, y - 1) ? 0 : !A(x, y - 2) ? 1 : !A(x, y - 3) ? 2 : 9; // 위가 트인 정도 (0 = 바로 위가 빈 점)
    const toBase = bot[x] - y; // 밑동까지
    const lum = (D[o] + D[o + 1] + D[o + 2]) / 3;
    if (floor === 1) {
      // 그을음으로 바랜 색 (채도 낮추고 조금 어둡게)
      mix(o, [lum * 0.92, lum * 0.9, lum * 0.88], 0.38);
      // 쌓인 재: 위가 트인 면 두세 점
      if (upOpen <= 2) mix(o, [138, 133, 126], upOpen === 0 ? 0.85 : upOpen === 1 ? 0.6 : 0.3);
      // 벽을 뒤덮은 재 가루 (덩어리로)
      const n = blobNoise(x, y, 7, seed);
      if (n > 0.6) mix(o, [112, 108, 102], Math.min(0.55, (n - 0.6) * 1.8));
      if (hash(x, y, seed) < 0.012 && blobNoise(x, y, 5, seed + 3) > 0.5) mix(o, [160, 154, 146], 0.55);
      // 밑동의 재 더미 (아래 네 점은 거의 재)
      if (toBase < 5) mix(o, [96, 92, 88], 0.55 - toBase * 0.08);
    } else if (floor === 2) {
      mix(o, [lum * 0.9, lum * 0.98, lum * 0.86], 0.2); // 축축한 녹회색
      // 무릎까지 찬 진흙 띠 (위 경계는 물결 모양)
      const mudLine = 9 + Math.sin(x * 0.4 + seed) * 2 + hash(x >> 2, 3, seed) * 2;
      if (toBase < mudLine) mix(o, [58, 46, 30], toBase < mudLine - 2 ? 0.68 : 0.4);
      // 튄 진흙
      if (toBase < mudLine + 8 && hash(x, y, seed + 2) < 0.06) mix(o, [52, 40, 26], 0.8);
      // 이끼: 밑동 가까이와 위가 트인 면, 덩어리 잡음으로
      const n = blobNoise(x, y, 6, seed + 11);
      const near = toBase < 18 ? 1 : upOpen <= 1 ? 0.9 : 0.35;
      if (n * near > 0.48) mix(o, n > 0.7 ? [86, 112, 46] : [58, 82, 34], Math.min(0.85, (n * near - 0.48) * 3));
      if (n * near > 0.6 && hash(x, y, seed + 5) < 0.2) mix(o, [120, 146, 60], 0.6); // 이끼 끝의 밝은 점
    } else if (floor === 5) {
      // 43차 가면의 도시: 핏기 없이 하얗게 분칠한 벽 — 색을 빼고 흰 가루를 덮는다. 밑동엔 먹물이 번진다
      mix(o, [lum * 1.02 + 18, lum + 16, lum * 0.98 + 20], 0.42);
      if (upOpen <= 1) mix(o, [236, 230, 220], upOpen === 0 ? 0.7 : 0.4);
      const n = blobNoise(x, y, 9, seed + 23);
      if (n > 0.68) mix(o, [222, 214, 204], Math.min(0.5, (n - 0.68) * 2.2));
      if (toBase < 5) mix(o, [34, 30, 40], 0.5 - toBase * 0.08);
    } else if (floor === 6) {
      // 59차 거울 미궁: 은박을 입힌 듯 차갑게 — 위가 트인 면은 번쩍이고, 덩어리로 거울 얼룩
      mix(o, [lum * 0.95 + 10, lum + 14, lum * 1.05 + 24], 0.45);
      if (upOpen === 0) mix(o, [230, 238, 250], 0.5);
      const n = blobNoise(x, y, 8, seed + 29);
      if (n > 0.7) mix(o, [214, 224, 240], Math.min(0.5, (n - 0.7) * 2.4));
      if (toBase < 4) mix(o, [40, 44, 56], 0.45 - toBase * 0.08);
    } else if (floor === 7) {
      // 59차 사슬의 감옥해: 젖어 검은 벽 · 허리까지 찼다 빠진 바닷물 띠(위에 소금 줄) · 녹 얼룩
      mix(o, [lum * 0.8, lum * 0.86, lum * 0.9], 0.45);
      const sea = 13 + Math.sin(x * 0.3 + seed) * 1.5;
      if (toBase < sea) mix(o, [10, 16, 20], 0.55);
      else if (toBase < sea + 2) mix(o, [200, 200, 190], 0.5);
      const n = blobNoise(x, y, 7, seed + 31);
      if (n > 0.7) mix(o, [96, 54, 28], Math.min(0.6, (n - 0.7) * 2.4));
    } else if (floor === 8) {
      // 60차 검은 사냥숲: 축축하게 젖어 검푸른 벽 — 위가 트인 면에 검은 이끼, 밑동엔 진흙이 튀었다
      mix(o, [lum * 0.7, lum * 0.8, lum * 0.62], 0.5);
      const n = blobNoise(x, y, 7, seed + 37);
      if (upOpen <= 1 || n > 0.64) mix(o, n > 0.78 ? [46, 66, 28] : [26, 40, 18], Math.min(0.7, 0.35 + Math.max(0, n - 0.64) * 2));
      if (toBase < 6) mix(o, [30, 24, 16], 0.55 - toBase * 0.07);
    } else if (floor === 9) {
      // 60차 멈춘 시간의 도시: 오래 쌓인 먼지에 색이 바랬다 — 위가 트인 면엔 회색 먼지, 군데군데 푸른 녹(놋쇠 장식에서 흘렀다)
      mix(o, [lum + 10, lum + 10, lum + 14], 0.5);
      if (upOpen <= 1) mix(o, [168, 166, 160], upOpen === 0 ? 0.45 : 0.25);
      const n = blobNoise(x, y, 9, seed + 41);
      if (n > 0.74) mix(o, [70, 110, 100], Math.min(0.45, (n - 0.74) * 2.2));
    } else if (floor === 10) {
      // 60차 3단계 부패의 궁정: 누렇게 썩은 빛 · 덩어리로 번진 곰팡이 꽃 · 밑동의 검은 진물
      mix(o, [lum * 0.96 + 6, lum * 0.94 + 6, lum * 0.66], 0.42);
      const n = blobNoise(x, y, 6, seed + 43);
      if (n > 0.62) mix(o, n > 0.78 ? [122, 138, 50] : [70, 86, 30], Math.min(0.7, (n - 0.62) * 2.6));
      if (n > 0.8 && hash(x, y, seed + 7) < 0.25) mix(o, [216, 208, 112], 0.7);
      if (toBase < 6) mix(o, [26, 22, 10], 0.6 - toBase * 0.08);
    } else if (floor === 11) {
      // 60차 3단계 무명의 서고: 바랜 종이빛 · 벽에 붙은 쪽지들(작은 네모 덩이) · 먹물 얼룩
      mix(o, [lum * 1.0 + 8, lum * 0.97 + 6, lum * 0.88], 0.38);
      if (upOpen <= 1) mix(o, [200, 190, 166], upOpen === 0 ? 0.4 : 0.2);
      const cx = Math.floor(x / 6), cy = Math.floor(y / 8);
      if (hash(cx, cy, seed + 47) < 0.035 && x % 6 && y % 8) mix(o, [230, 222, 200], 0.75);
      const n = blobNoise(x, y, 8, seed + 49);
      if (n > 0.76) mix(o, [24, 22, 36], Math.min(0.6, (n - 0.76) * 2.6));
    } else if (floor === 12) {
      // 60차 3단계 왕관 없는 황궁: 빛바랜 대리석빛 · 위가 트인 면에 벗겨진 금칠 · 밑동의 검붉은 그을음
      mix(o, [lum * 1.02 + 10, lum + 8, lum * 0.96 + 4], 0.4);
      if (upOpen === 0) mix(o, [200, 160, 64], 0.55);
      const n = blobNoise(x, y, 9, seed + 53);
      if (n > 0.72) mix(o, [92, 84, 74], Math.min(0.4, (n - 0.72) * 2));
      if (toBase < 5) mix(o, [42, 14, 18], 0.5 - toBase * 0.08);
    } else if (floor === 13) {
      // 60차 3단계 심연의 옥좌: 빛을 먹은 듯 어둡고 푸르스름 · 덩어리로 보랏빛 결 · 드문드문 별 부스러기
      mix(o, [lum * 0.5, lum * 0.46, lum * 0.66], 0.6);
      const n = blobNoise(x, y, 7, seed + 59);
      if (n > 0.74) mix(o, [90, 50, 200], Math.min(0.5, (n - 0.74) * 2.4));
      if (hash(x, y, seed + 61) < 0.004) mix(o, [220, 224, 255], 0.9);
      if (toBase < 6) mix(o, [6, 4, 12], 0.6 - toBase * 0.08);
    } else {
      // 핏빛: 벽 전체를 붉게 물들인다
      mix(o, [Math.min(255, D[o] * 1.05 + 12), D[o + 1] * 0.72, D[o + 2] * 0.68], 0.5);
      const n = blobNoise(x, y, 8, seed + 17);
      if (n > 0.66) mix(o, [96, 10, 8], (n - 0.66) * 2);
      if (toBase < 6) mix(o, [70, 8, 6], 0.45); // 밑동에 고인 피
    }
    if (D[o + 3] < 255) D[o + 3] = 255;
  }
  // 흘러내림: 2층 물때(검녹색) · 3층 핏자국 — 위가 트인 점에서 아래로
  if (floor >= 2) {
    const n = Math.round(W * (floor === 3 ? 0.22 : 0.16));
    for (let k = 0; k < n; k++) {
      const x = Math.floor(r() * W);
      if (top[x] < 0) continue;
      let y = top[x] + 2 + Math.floor(r() * Math.max(1, (bot[x] - top[x]) * 0.5));
      const len = 5 + Math.floor(r() * (floor === 3 ? 22 : 16));
      const col: [number, number, number] = floor === 3 ? [120 + Math.floor(r() * 30), 8, 6] : floor === 5 ? [28, 24, 34] : floor === 6 ? [228, 236, 248] : floor === 7 ? [92, 52, 28] : floor === 8 ? [18, 26, 12] : floor === 9 ? [62, 96, 88] : floor === 10 ? [150, 130, 50] : floor === 11 ? [20, 18, 34] : floor === 12 ? [180, 140, 56] : floor === 13 ? [110, 70, 230] : [30, 44, 26]; // 43차: 5층은 먹물 자국
      for (let s = 0; s < len && y < bot[x] - 1; s++, y++) {
        if (!A(x, y)) break;
        const o = (y * W + x) * 4;
        mix(o, col, 0.75 * (1 - s / len) + 0.2);
      }
    }
    if (floor === 3) for (let k = 0; k < W * 0.1; k++) { // 튄 피
      const x = Math.floor(r() * W), y = Math.floor(r() * H);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) if (A(x + dx, y + dy) && (dx === 0 && dy === 0 || r() < 0.5)) mix(((y + dy) * W + x + dx) * 4, [110, 6, 4], 0.85);
    }
  }
  g.putImageData(im, 0, 0);
  // 3층: 처마 끝에 매단 붉은 종이 등롱 (안쪽 촛불, 늘어진 술)
  if (floor === 3 && opts.lanterns !== false) {
    const xs = [0.22, 0.5, 0.78].map((f) => Math.floor(W * f));
    for (const x0 of xs) {
      if (top[x0] < 0) continue;
      const y0 = top[x0] + Math.max(6, Math.round((bot[x0] - top[x0]) * 0.28));
      if (y0 + 9 > bot[x0]) continue;
      g.fillStyle = '#1a0c08'; g.fillRect(x0, y0 - 4, 1, 4);                                    // 끈
      g.fillStyle = '#6a0a08'; g.fillRect(x0 - 3, y0, 7, 7);                                    // 등롱 몸
      g.fillStyle = '#d8281e'; g.fillRect(x0 - 2, y0, 5, 7); g.fillRect(x0 - 3, y0 + 1, 7, 5);
      g.fillStyle = '#ff8a4a'; g.fillRect(x0 - 1, y0 + 2, 2, 3);                                // 촛불 빛
      g.fillStyle = '#2a0c08'; g.fillRect(x0 - 2, y0 - 1, 5, 1); g.fillRect(x0 - 2, y0 + 7, 5, 1); // 위아래 테
      g.fillStyle = '#c9a23e'; g.fillRect(x0, y0 + 8, 1, 3);                                    // 술
      g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.3; g.fillStyle = '#ff5a3a'; g.fillRect(x0 - 6, y0 - 3, 13, 13); g.restore(); // 벽에 번진 빛
    }
  }
  return c;
}
