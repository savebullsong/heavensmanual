// 318차 두바이 모스크 안 — 큰 예배실(남) · 나무 창살 너머 여성 기도실 · 대리석 현관(신발장 · 손발 씻는 수반 · 빌려 입는 덧옷).
// 글씨 대신 기하 무늬만 쓴다 (경전 구절 · 실제 사원의 도안은 베끼지 않는다). 같은 등각 좌표계 P(i, j, z) — 보이는 면은 +i(오른쪽 아래) · +j(왼쪽 아래).
import type { FCtx, WCtx } from './furn120.ts';
import { mix } from './furn120.ts';
import type { Look } from './character.ts';

type Pt = [number, number];
type Proj = (x: number, y: number, z: number) => Pt;
type Poly = (pts: Pt[], col: string, a?: number) => void;
export const EXTRA318: Record<string, number> = { mqlamp: 150, mqminbar: 60, mqcol: 8, mqrail: 8, mqmihrab: 10, mqwudu: 6, mqtree: 26, mqchair: 40 };
/** 방의 칸 나눔: 창살 열 · 카펫의 마지막 줄 · 가운데(미흐랍) */
export const MQ = { W: 21, H: 15, screen: 13, hall: 9, mid: 6, wmid: 16 };
export const inWomen = (i: number, j: number) => i > MQ.screen && j <= MQ.hall + 0.5;
export const inMen = (i: number, j: number) => i < MQ.screen && j <= MQ.hall + 0.5;

const R = Math.round;
const TEAL = '#1f5e5a', TEAL2 = '#276e68', GOLD = '#c9a24a', BLUE = '#2c4674', BLUE2 = '#355286', MARBLE = '#ece6da';

/** 여덟모 별 (두 네모를 겹친 것) */
function star8(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) {
  g.fillStyle = col; g.beginPath();
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 - Math.PI / 2, q = k % 2 ? r * 0.7 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.fill();
}
/** 뾰족 아치 길 (밑변 가운데 0, 위로 -h) */
function archPath(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const hw = w / 2, sp = h - hw * 1.25;
  g.beginPath(); g.moveTo(x - hw, y); g.lineTo(x - hw, y - sp);
  g.quadraticCurveTo(x - hw, y - sp - hw * 0.85, x, y - h); g.quadraticCurveTo(x + hw, y - sp - hw * 0.85, x + hw, y - sp);
  g.lineTo(x + hw, y); g.closePath();
}

// ───────── 바닥 ─────────
export function mqTile(i: number, j: number, P: Proj, poly: Poly) {
  const q = (x0: number, y0: number, x2: number, y2: number, col: string, a = 1) => poly([P(i + x0, j + y0, 0), P(i + x2, j + y0, 0), P(i + x2, j + y2, 0), P(i + x0, j + y2, 0)], col, a);
  if (j <= MQ.hall && i !== MQ.screen) {
    // 카펫: 줄마다 금실 줄 · 자리마다 앞을 가리키는 아치 무늬
    const w = i > MQ.screen, a = w ? BLUE : TEAL, b = w ? BLUE2 : TEAL2;
    q(0, 0, 1, 1, a);
    poly([P(i + 0.14, j + 0.9, 0), P(i + 0.14, j + 0.42, 0), P(i + 0.5, j + 0.12, 0), P(i + 0.86, j + 0.42, 0), P(i + 0.86, j + 0.9, 0)], b);
    poly([P(i + 0.5, j + 0.36, 0), P(i + 0.6, j + 0.5, 0), P(i + 0.5, j + 0.64, 0), P(i + 0.4, j + 0.5, 0)], GOLD, 0.5);
    q(0, 0.94, 1, 1, GOLD, 0.8); q(0, 0.88, 1, 0.91, mix(a, '#000000', 0.25));
    q(0, 0, 0.02, 1, mix(a, '#000000', 0.12));
    if (i === 1 || i === MQ.screen + 1) q(0, 0, 0.06, 1, GOLD, 0.7);
    if (i === MQ.screen - 1 || i === MQ.W - 2) q(0.94, 0, 1, 1, GOLD, 0.7);
    return;
  }
  // 현관 대리석: 큰 판 · 가는 줄눈 · 가운데 별 상감
  q(0, 0, 1, 1, (i + j) % 2 ? MARBLE : '#e4ddcf');
  q(0, 0, 1, 0.02, '#c8bfae'); q(0, 0, 0.02, 1, '#c8bfae');
  if ((i * 7 + j * 5) % 6 === 0) poly([P(i + 0.2, j + 0.7, 0), P(i + 0.52, j + 0.34, 0), P(i + 0.8, j + 0.22, 0), P(i + 0.55, j + 0.38, 0)], '#cfc6b6', 0.7); // 돌결
  if (j === MQ.hall + 1) q(0, 0, 1, 0.09, '#7a5a34'); // 카펫 끝 문턱
}
/** 현관 한가운데 별 상감 (바닥을 다 깐 뒤 한 번) */
export function mqInlay(g: CanvasRenderingContext2D, P: Proj) {
  const [cx, cy] = P(10.5, 12.2, 0);
  g.save(); g.translate(cx, cy); g.scale(1, 0.5); g.rotate(Math.PI / 8);
  star8(g, 0, 0, 40, '#8a6a34'); star8(g, 0, 0, 37, '#f3eee2'); star8(g, 0, 0, 29, '#23625c'); star8(g, 0, 0, 20, '#e8d9ae'); star8(g, 0, 0, 13, '#2c4674'); star8(g, 0, 0, 5, '#e8d9ae');
  g.restore();
}

// ───────── 벽 ─────────
export function drawMosqueWalls(c: WCtx, WALL: number) {
  const { g, P, poly, W, H, night } = c;
  const paint = (len: number, right: boolean, art: (u: number) => void) => {
    const [ox, oy] = P(1, 1, 0);
    g.save(); g.transform(right ? 1 : -1, 0.5, 0, 1, ox, oy);
    g.beginPath(); g.rect(0, -WALL, len, WALL); g.clip(); art(len); g.restore();
  };
  const shell = (len: number, shade: number) => {
    const S = (col: string) => mix(col, '#000000', shade);
    g.fillStyle = S('#f4eee0'); g.fillRect(0, -WALL, len, WALL);
    g.fillStyle = S('#3a5a52'); g.fillRect(0, -4, len, 4);
    // 허리 타일: 별과 십자가 아닌 마름모가 맞물린 쪽매
    g.fillStyle = S('#f1ead9'); g.fillRect(0, -28, len, 24);
    for (let u = 0; u < len + 12; u += 12) for (let r = 0; r < 2; r++) {
      const y = -10 - r * 12, odd = (Math.round(u / 12) + r) % 2;
      star8(g, u + 6, y, 5.6, S(odd ? '#1f6a64' : '#2c4a7c')); star8(g, u + 6, y, 2.4, S(odd ? '#e8d9ae' : '#f6f1e4'));
      g.fillStyle = S('#c08a3a'); g.beginPath(); g.moveTo(u, y - 2.4); g.lineTo(u + 2, y); g.lineTo(u, y + 2.4); g.lineTo(u - 2, y); g.closePath(); g.fill();
      g.fillStyle = S('#7fb0a6'); g.fillRect(u - 0.8, y - 7, 1.6, 2);
    }
    g.fillStyle = S(GOLD); g.fillRect(0, -30, len, 2); g.fillStyle = S('#ffffff'); g.fillRect(0, -31, len, 1);
    // 처마 띠: 청록 바탕에 금빛 물결 고리
    g.fillStyle = S('#1b4e4a'); g.fillRect(0, -WALL + 3, len, 11); g.fillStyle = S(GOLD); g.fillRect(0, -WALL + 2, len, 1.4); g.fillRect(0, -WALL + 14, len, 1.4);
    g.strokeStyle = S('#dcb95e'); g.lineWidth = 1.2;
    for (const ph of [0, Math.PI]) { g.beginPath(); for (let u = 0; u <= len; u += 1.5) { const y = -WALL + 8.6 + Math.sin(u / 5 + ph) * 3.4; if (u === 0) g.moveTo(u, y); else g.lineTo(u, y); } g.stroke(); }
    g.fillStyle = S('#f1e2b4'); for (let u = 7.8; u < len; u += 15.7) g.fillRect(u - 0.8, -WALL + 7.8, 1.6, 1.6);
  };
  /** 색유리 아치 창 */
  const win = (x: number, w: number, z0: number, h: number, shade: number, hue: number) => {
    const S = (col: string) => mix(col, '#000000', shade);
    archPath(g, x, -z0 + 3, w + 7, h + 7); g.fillStyle = S('#e2d8c2'); g.fill(); g.strokeStyle = S(GOLD); g.lineWidth = 1.4; g.stroke();
    archPath(g, x, -z0, w, h); g.save(); g.clip();
    const sky = g.createLinearGradient(0, -z0 - h, 0, -z0); if (night) { sky.addColorStop(0, '#16223c'); sky.addColorStop(1, '#2a3a58'); } else { sky.addColorStop(0, '#bfe6ee'); sky.addColorStop(1, '#f6f0d6'); }
    g.fillStyle = sky; g.fillRect(x - w, -z0 - h, w * 2, h);
    const cols = hue ? ['#2f7fc0', '#e8b83a', '#3aa08a', '#d8566a'] : ['#3aa08a', '#e8b83a', '#2f7fc0', '#e8803a'];
    for (let r = 0; r * 9 < h + 9; r++) for (let k = -2; k <= 2; k++) { g.globalAlpha = night ? 0.5 : 0.86; star8(g, x + k * 9 + (r % 2 ? 4.5 : 0), -z0 - 4 - r * 9, 4.4, cols[(r + k + 8) % 4]); }
    g.globalAlpha = 1; g.strokeStyle = S('#6a5030'); g.lineWidth = 0.9;
    for (let k = -8; k <= 12; k++) { g.beginPath(); g.moveTo(x - w + k * 9 - h, -z0); g.lineTo(x - w + k * 9, -z0 - h); g.stroke(); g.beginPath(); g.moveTo(x - w + k * 9, -z0); g.lineTo(x - w + k * 9 - h, -z0 - h); g.stroke(); }
    g.restore();
  };
  /** 빈 아치 벽감 (금실 테 · 가운데 별) */
  const blind = (x: number, w: number, z0: number, h: number, shade: number) => {
    const S = (col: string) => mix(col, '#000000', shade);
    archPath(g, x, -z0, w, h); g.fillStyle = S('#fbf7ec'); g.fill(); g.strokeStyle = S('#d8bf84'); g.lineWidth = 1.2; g.stroke();
    archPath(g, x, -z0 - 1, w - 7, h - 7); g.strokeStyle = S('#e6d6ac'); g.lineWidth = 0.8; g.stroke();
    star8(g, x, -z0 - h * 0.48, 6, S('#d6ba74')); star8(g, x, -z0 - h * 0.48, 3.6, S('#fbf7ec')); star8(g, x, -z0 - h * 0.48, 1.6, S('#1f6a64'));
  };
  const U = 32; // 한 칸
  // 오른쪽 뒤 벽 (미흐랍 쪽)
  paint((W - 2) * U, true, () => {
    shell((W - 2) * U, 0);
    const at = (i: number) => (i - 1) * U;
    for (const x of [2, 3.6, 10.2, 11.8]) (x === 2 || x === 11.8 ? win : blind)(at(x), 25, 35, 46, 0, x > 6 ? 1 : 0);
    for (const x of [15, 18]) win(at(x), 25, 35, 46, 0, 1);
    blind(at(16.5), 34, 32, 52, 0); // 여성 기도실의 앞쪽 벽감
    // 창살이 닿는 기둥
    g.fillStyle = '#e4dac4'; g.fillRect(at(MQ.screen) + 4, -WALL + 15, 24, WALL - 19); g.fillStyle = '#cdbf9e'; g.fillRect(at(MQ.screen) + 26, -WALL + 15, 2, WALL - 19); g.fillStyle = GOLD; g.fillRect(at(MQ.screen) + 4, -30, 24, 2); g.fillRect(at(MQ.screen) + 4, -WALL + 18, 24, 2);
    // 기도 시각판: 검은 판에 초록 숫자 다섯 줄
    const bx = at(8.72), by = -80; g.fillStyle = '#6a5030'; g.fillRect(bx - 1.5, by - 1.5, 27, 39); g.fillStyle = '#0c1210'; g.fillRect(bx, by, 24, 36);
    const rows = ['05:38', '12:21', '15:20', '17:41', '19:02']; g.font = '700 6px monospace'; g.textBaseline = 'top';
    rows.forEach((s, k) => { g.fillStyle = k === 1 ? '#ffd45a' : '#4ae08a'; g.fillText(s, bx + 3.2, by + 2.5 + k * 6.6); });
  });
  // 왼쪽 벽
  paint((H - 2) * U, false, () => {
    shell((H - 2) * U, 0.09);
    for (const y of [2.6, 4.9, 7.2, 9.5]) (y === 4.9 || y === 9.5 ? blind : win)((y - 1) * U, 27, 34, 48, 0.07, y > 5 ? 1 : 0);
  });
  poly([P(1, 1, 0), P(1.06, 1, 0), P(1.06, 1, WALL), P(1, 1, WALL)], '#000000', 0.08);
  // 창으로 든 색 빛이 카펫에 앉는다
  if (!night) for (const [y, cols] of [[2.6, ['#3aa08a', '#e8b83a', '#2f7fc0']], [7.2, ['#2f7fc0', '#e8b83a', '#d8566a']]] as [number, string[]][])
    cols.forEach((col, k) => poly([P(1.5 + k * 0.62, y - 0.3 + k * 0.1, 0), P(2.05 + k * 0.62, y - 0.3 + k * 0.1, 0), P(2.3 + k * 0.62, y + 0.55 + k * 0.1, 0), P(1.75 + k * 0.62, y + 0.55 + k * 0.1, 0)], col, 0.26));
}

// ───────── 가구 ─────────
export function drawFurn318(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, w, d, h, v, night } = c;
  const qY = (yy: number, x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, yy, z0), P(x2, yy, z0), P(x2, yy, z1), P(x0, yy, z1)], col, a);
  const qX = (xx: number, y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(xx, y0, z0), P(xx, y2, z0), P(xx, y2, z1), P(xx, y0, z1)], col, a);
  const glow = (x: number, y: number, r: number, rgb: string, a: number) => { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  /** +j 면 · +i 면에 평면 그림 (u 오른쪽/왼쪽 · 위가 음수) */
  const face = (side: 'j' | 'i', at: number, from: number, art: () => void) => { const [ox, oy] = side === 'j' ? P(from, at, 0) : P(at, from, 0); g.save(); g.transform(side === 'j' ? 1 : -1, 0.5, 0, 1, ox, oy); art(); g.restore(); };
  switch (kind) {
    case 'mqscreen': { // 나무 창살 칸막이: 아래 널 · 위 쪽매 창살 · 금빛 꼭대기 줄 (저쪽이 비쳐 보인다)
      const x = i + 0.5, th = 0.09;
      box(x - th, j, x + th, j1, 0, 10, '#8a6238', '#6e4a28', '#7a5430');
      box(x - th, j, x + th, j1, h - 4, h, '#a87c48', '#7e5832', '#8e6438');
      qX(x + th + 0.005, j, j1, h - 1.4, h - 0.6, '#e0be6a');
      for (let y = j; y <= j1 + 0.01; y += d / Math.round(d / 1.5)) { const yy = Math.min(y, j1 - 0.1); box(x - th - 0.03, yy, x + th + 0.03, yy + 0.1, 0, h + 3, '#b08650', '#7a5430', '#8a6238'); }
      face('i', x + th, j, () => {
        const L = d * 32; g.save(); g.beginPath(); g.rect(0, -h + 4, L, h - 14); g.clip();
        g.fillStyle = 'rgba(94,62,32,0.2)'; g.fillRect(0, -h, L, h);
        g.strokeStyle = '#7a5229'; g.lineWidth = 1.1;
        for (let u = -h; u < L + h; u += 7) { g.beginPath(); g.moveTo(u, 0); g.lineTo(u + h, -h); g.stroke(); g.beginPath(); g.moveTo(u, 0); g.lineTo(u - h, -h); g.stroke(); }
        g.fillStyle = '#a87a42'; for (let r = 0; r * 3.5 < h; r++) for (let u = r % 2 ? 3.5 : 0; u < L; u += 7) g.fillRect(u - 1.1, -r * 3.5 - 1.1, 2.2, 2.2);
        g.restore();
        g.fillStyle = '#8e6638'; for (let u = 6; u < L; u += 14) { g.fillRect(u, -8.4, 10, 6); g.fillStyle = '#b48a50'; g.fillRect(u + 1, -7.4, 8, 1); g.fillStyle = '#8e6638'; }
      });
      return true;
    }
    case 'mqrack': { // 신발장: 두 단 · 벗어 둔 신
      const y0 = j + 0.22, y2 = j + 0.8;
      box(i + 0.06, y0, i1 - 0.06, y2, 0, h, '#b98e58', '#8a6236', '#76522c');
      qY(y2 + 0.005, i + 0.14, i1 - 0.14, 2, h / 2 - 0.6, '#3e2a16'); qY(y2 + 0.005, i + 0.14, i1 - 0.14, h / 2 + 0.6, h - 2, '#3e2a16');
      const cols = ['#2a2420', '#e8e4da', '#7a4a2a', '#b83a3a', '#3a5a8a', '#c9a87a', '#4a4a4e', '#d8a0a8', '#5a7a4a'];
      const pair = (x: number, y: number, z: number, col: string) => { const [a, b] = P(x, y, z); g.fillStyle = mix(col, '#000000', 0.4); g.fillRect(R(a) - 4, R(b) - 1, 8, 2); g.fillStyle = col; g.fillRect(R(a) - 4, R(b) - 3, 3, 3); g.fillRect(R(a) + 1, R(b) - 2, 3, 3); g.fillStyle = mix(col, '#ffffff', 0.35); g.fillRect(R(a) - 4, R(b) - 3, 2, 1); };
      let n = v * 3;
      for (let x = i + 0.34; x < i1 - 0.2; x += 0.42) { pair(x, y2 - 0.03, 3, cols[n++ % 9]); pair(x, y2 - 0.03, h / 2 + 1.4, cols[(n * 5 + 2) % 9]); if ((n + v) % 3) pair(x, (y0 + y2) / 2, h, cols[(n * 7 + 1) % 9]); }
      return true;
    }
    case 'mqwudu': { // 손발 씻는 곳: 타일 등판 · 놋 수도꼭지 · 돌 물길 · 앉는 돌
      box(i, j, i + 0.22, j1, 0, 40, '#efe8d8', '#c8bfae', '#ddd5c4');
      face('i', i + 0.22, j, () => { const L = d * 32; g.fillStyle = '#23625c'; g.fillRect(1, -38, L - 2, 18); for (let u = 6; u < L - 2; u += 11) { star8(g, u + 1, -29, 5, '#e8d9ae'); star8(g, u + 1, -29, 2.6, '#2c4674'); } g.fillStyle = GOLD; g.fillRect(1, -20, L - 2, 1.2); });
      box(i + 0.22, j + 0.04, i + 0.56, j1 - 0.04, 0, 7, '#e8e1d2', '#c4bba8', '#d2c9b6');
      poly([P(i + 0.28, j + 0.12, 7), P(i + 0.5, j + 0.12, 7), P(i + 0.5, j1 - 0.12, 7), P(i + 0.28, j1 - 0.12, 7)], '#8fc4cc');
      for (let y = j + 0.5; y < j1; y += 1) {
        const [tx, ty] = P(i + 0.24, y, 19); g.fillStyle = '#8a6a24'; g.fillRect(R(tx), R(ty), 6, 2); g.fillStyle = '#e8c45a'; g.fillRect(R(tx), R(ty) - 1, 6, 1); g.fillRect(R(tx) + 5, R(ty), 2, 4); g.fillRect(R(tx) + 1, R(ty) - 4, 3, 2);
        g.fillStyle = 'rgba(190,230,240,0.85)'; g.fillRect(R(tx) + 5, R(ty) + 4, 1, 8); // 가는 물줄기
        box(i + 0.68, y - 0.17, i + 0.98, y + 0.17, 0, 9, '#efe8d8', '#c8bfae', '#d8cfbe');
      }
      return true;
    }
    case 'mqchair': { // 무릎이 아픈 이의 나무 의자 (등받이가 벽 쪽 — 앉은 사람 뒤로)
      const y0 = j + 0.2, y2 = j + 0.72, x0 = i + 0.22, x2 = i + 0.78;
      for (const [x, y] of [[x0, y0], [x2 - 0.07, y0], [x0, y2 - 0.07], [x2 - 0.07, y2 - 0.07]]) B3(x, y, x + 0.07, y + 0.07, 0, 12, '#7a5430');
      box(x0, y0, x2, y2, 12, 15, '#b8484a', '#8a3236', '#7a2a2e'); box(x0, y0, x2, y0 + 0.07, 15, 34, '#a87c48', '#8a6238', '#7a5430'); qY(y0 + 0.075, x0 + 0.08, x2 - 0.08, 20, 31, '#b8484a');
      return true;
    }
    case 'mqrail': { // 빌려 입는 덧옷 걸이: 놋대 · 옷걸이마다 다른 색
      const y = j + 0.5, zt = h;
      for (const x of [i + 0.12, i1 - 0.12]) { box(x - 0.04, y - 0.22, x + 0.04, y + 0.22, 0, 2, '#d8b050', '#a8822e', '#8a6a24'); box(x - 0.03, y - 0.03, x + 0.03, y + 0.03, 2, zt, '#e8c868', '#b8902e', '#9a7826'); }
      box(i + 0.1, y - 0.03, i1 - 0.1, y + 0.03, zt - 2, zt, '#f0d478', '#c09a36', '#a07e2a');
      const cols = ['#2e2e36', '#6a5a70', '#a89a86', '#3e5a5a', '#8a5a5a', '#38425e', '#c8bca8'];
      let n = 0;
      for (let x = i + 0.3; x < i1 - 0.2; x += 0.26, n++) {
        const col = cols[(n + v) % 7];
        poly([P(x - 0.05, y + 0.05, zt - 4), P(x + 0.1, y + 0.05, zt - 4), P(x + 0.17, y + 0.07, zt - 12), P(x + 0.19, y + 0.07, 7), P(x - 0.13, y + 0.07, 7), P(x - 0.11, y + 0.07, zt - 12)], col);
        qY(y + 0.075, x + 0.09, x + 0.17, 8, zt - 13, mix(col, '#000000', 0.25)); qY(y + 0.075, x - 0.08, x - 0.05, 9, zt - 13, mix(col, '#ffffff', 0.18));
        const [hx, hy] = P(x + 0.02, y + 0.05, zt - 3); g.fillStyle = '#d8d8d8'; g.fillRect(R(hx), R(hy) - 2, 1, 3);
      }
      return true;
    }
    case 'mqrehal': { // 나무 책 받침(X자) 위에 펼친 책
      const cx = i + 0.5, cy = j + 0.5;
      poly([P(cx - 0.24, cy + 0.2, 0), P(cx - 0.16, cy + 0.2, 0), P(cx + 0.22, cy + 0.2, h), P(cx + 0.14, cy + 0.2, h)], '#6e4a28');
      poly([P(cx + 0.24, cy + 0.2, 0), P(cx + 0.16, cy + 0.2, 0), P(cx - 0.22, cy + 0.2, h), P(cx - 0.14, cy + 0.2, h)], '#8a6238');
      poly([P(cx - 0.26, cy - 0.2, h + 1), P(cx, cy - 0.2, h - 2), P(cx, cy + 0.2, h - 2), P(cx - 0.26, cy + 0.2, h + 1)], '#f8f2de'); poly([P(cx, cy - 0.2, h - 2), P(cx + 0.26, cy - 0.2, h + 1), P(cx + 0.26, cy + 0.2, h + 1), P(cx, cy + 0.2, h - 2)], '#efe6cc');
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) poly([P(cx + s * 0.06, cy - 0.12 + k * 0.1, h - 1), P(cx + s * 0.2, cy - 0.12 + k * 0.1, h + 0.6), P(cx + s * 0.2, cy - 0.09 + k * 0.1, h + 0.6), P(cx + s * 0.06, cy - 0.09 + k * 0.1, h - 1)], '#a89a78');
      return true;
    }
    case 'mqshelf': { // 벽 책장: 초록 · 남색 · 붉은 책등에 금줄
      box(i + 0.04, j, i1 - 0.04, j + 0.5, 0, h, '#a87c48', '#7a5430', '#6a4826');
      const y = j + 0.505, rows = 4, rh = (h - 5) / rows, cols = ['#1f5a4a', '#2c4674', '#7a2a2e', '#1f5a4a', '#5a4426', '#2a6a5a'];
      for (let r = 0; r < rows; r++) {
        const z0 = 3 + r * rh; qY(y, i + 0.12, i1 - 0.12, z0, z0 + rh - 2, '#2e1e10');
        let n = r * 3; for (let x = i + 0.16; x < i1 - 0.2; x += 0.085, n++) { if ((n * 7 + r) % 11 === 0) continue; const col = cols[(n * 5 + r * 2) % 6], tall = rh - 4 - ((n * 3) % 3); qY(y + 0.004, x, x + 0.075, z0 + 0.5, z0 + tall, col); qY(y + 0.006, x, x + 0.075, z0 + tall * 0.7, z0 + tall * 0.7 + 1, '#e0be6a'); }
      }
      qY(y, i + 0.04, i1 - 0.04, h - 1.6, h - 0.6, '#e0be6a');
      return true;
    }
    case 'mqcol': { // 대리석 기둥: 여덟모 받침 · 꽃덩굴 상감 · 야자잎 금 기둥머리
      const cx = i + 0.5, cy = j + 0.5, r = 0.17;
      B3(cx - 0.3, cy - 0.3, cx + 0.3, cy + 0.3, 0, 5, '#d8cfbc'); B3(cx - 0.24, cy - 0.24, cx + 0.24, cy + 0.24, 5, 8, '#c9a24a');
      box(cx - r, cy - r, cx + r, cy + r, 8, h - 16, '#fbf7ec', '#f2ecdf', '#d9d0bf');
      qY(cy + r + 0.004, cx - r, cx - r + 0.06, 8, h - 16, '#ffffff', 0.8);
      { let k = 0; for (let z = 14; z < h - 22; z += 9, k++) { const [a, b] = P(cx - 0.02, cy + r, z); g.strokeStyle = '#4a8a78'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + (k % 2 ? 4 : -4), b - 4, a, b - 9); g.stroke(); g.fillStyle = k % 3 === 0 ? '#c8566a' : k % 3 === 1 ? '#3a6aa8' : '#d8a040'; g.fillRect(R(a) + (k % 2 ? 1 : -3), R(b) - 6, 2, 2); } }
      B3(cx - 0.21, cy - 0.21, cx + 0.21, cy + 0.21, h - 18, h - 15, '#d8b050');
      { const [a, b] = P(cx, cy, h - 15); for (const s of [-1, 0, 1]) for (const q of [0, 1]) { g.fillStyle = q ? '#f0d07a' : '#b88e34'; g.beginPath(); g.ellipse(a + s * 7 + q, b - 6 + Math.abs(s) * 1.5 - q, 3.4, 8, s * 0.55, 0, Math.PI * 2); g.fill(); } }
      B3(cx - 0.32, cy - 0.32, cx + 0.32, cy + 0.32, h - 3, h, '#efe8d8');
      return true;
    }
    case 'mqmihrab': { // 앞벽의 벽감: 대리석 틀 · 상감 띠 · 겹겹이 물러나는 아치 · 안쪽 불빛
      face('j', j1 + 0.02, i, () => {
        const L = w * 32, m = L / 2;
        g.fillStyle = '#b89a5a'; g.fillRect(2, -h, L - 4, h); g.fillStyle = '#fbf6ea'; g.fillRect(4, -h + 2, L - 8, h - 2);
        g.fillStyle = '#1f5e5a'; g.fillRect(8, -h + 6, L - 16, h - 6);
        for (let z = 8; z < h - 6; z += 10) for (const x of [12.5, L - 12.5]) { star8(g, x, -z, 4, '#e8d9ae'); star8(g, x, -z, 1.8, '#a83a3a'); }
        for (let x = 22; x < L - 18; x += 10.4) { star8(g, x, -h + 11, 4, '#e8d9ae'); star8(g, x, -h + 11, 1.8, '#2c4674'); }
        g.fillStyle = GOLD; g.fillRect(17, -h + 17, L - 34, 1.4); g.fillRect(17, -h + 17, 1.4, h - 17); g.fillRect(L - 18.4, -h + 17, 1.4, h - 17);
        g.fillStyle = '#f6efdd'; g.fillRect(18.4, -h + 18.4, L - 36.8, h - 18.4);
        const ring: [number, string][] = [[0, '#d8b45a'], [3, '#f8f2e2'], [7, '#2a7a72'], [10, '#cfe4dc'], [14, '#1b5450'], [17, '#123c3a']];
        for (const [q, col] of ring) { archPath(g, m, 0, L - 44 - q * 1.6, h - 23 - q * 1.5); g.fillStyle = col; g.fill(); }
        // 벌집 천장 (작은 조각들)
        for (let r = 0; r < 3; r++) for (let k = -2 + r; k <= 2 - r; k++) { g.fillStyle = (r + k + 6) % 2 ? '#e8d9ae' : '#b8944a'; g.beginPath(); g.moveTo(m + k * 5 - 2.2, -h + 48 - r * 6); g.lineTo(m + k * 5, -h + 43 - r * 6); g.lineTo(m + k * 5 + 2.2, -h + 48 - r * 6); g.closePath(); g.fill(); }
        for (const x of [m - 22, m + 22]) { g.fillStyle = '#f8f2e2'; g.fillRect(x - 2, -h * 0.5, 4, h * 0.5); g.fillStyle = GOLD; g.fillRect(x - 3, -h * 0.5 - 3, 6, 3); g.fillRect(x - 3, -4, 6, 4); }
      });
      const [lx, ly] = P(i + w / 2, j1 + 0.02, h * 0.42); glow(lx, ly, 26, '255,232,170', night ? 0.75 : 0.5);
      g.fillStyle = '#fff4cc'; g.beginPath(); g.ellipse(lx, ly - 6, 2.6, 3.6, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#d8b45a'; g.lineWidth = 1; g.beginPath(); g.moveTo(lx, ly - 10); g.lineTo(lx, ly - 24); g.stroke();
      return true;
    }
    case 'mqminbar': { // 설교단: 앞에서 오르는 계단 · 쪽매 옆판 · 작은 둥근 지붕
      const n = 5, x0 = i + 0.14, x2 = i1 - 0.14, plat = j + 0.85;
      box(x0, j, x2, plat, 0, h, '#a87c48', '#7e5832', '#8e6438');
      for (let k = 0; k < n; k++) { const y0 = plat + (k * (d - 0.95)) / n, y2 = plat + ((k + 1) * (d - 0.95)) / n, z = h - ((k + 1) * h) / (n + 1); box(x0, y0, x2, y2, 0, z, k % 2 ? '#b98e58' : '#c09660', '#8a6236', '#8e6438'); poly([P(x0 + 0.14, y0, z), P(x2 - 0.14, y0, z), P(x2 - 0.14, y2, z), P(x0 + 0.14, y2, z)], '#8a2a30'); }
      face('i', x2, j, () => { g.fillStyle = '#6a4826'; g.fillRect(3, -h + 4, 22, h - 8); for (const z of [9, 20]) { star8(g, 14, -z, 6, '#c9a24a'); star8(g, 14, -z, 4, '#6a4826'); star8(g, 14, -z, 2, '#e8d9ae'); } });
      // 난간
      poly([P(x2, plat, h + 13), P(x2, plat, h), P(x2, j1 - 0.12, 5), P(x2, j1 - 0.12, 18)], '#8a6238'); poly([P(x2, plat, h + 13), P(x2, plat, h + 11), P(x2, j1 - 0.12, 16), P(x2, j1 - 0.12, 18)], '#e0be6a');
      // 지붕
      const zt = h + 34; for (const [x, y] of [[x0, j + 0.04], [x2 - 0.08, j + 0.04], [x0, plat - 0.08], [x2 - 0.08, plat - 0.08]]) box(x, y, x + 0.08, y + 0.08, h, zt, '#c09660', '#8a6236', '#76522c');
      box(x0 - 0.06, j - 0.02, x2 + 0.06, plat + 0.06, zt, zt + 5, '#b98e58', '#8e6438', '#7a5430'); qY(plat + 0.065, x0 - 0.06, x2 + 0.06, zt + 1.6, zt + 2.8, '#e0be6a');
      { const [cx, cy] = P((x0 + x2) / 2, (j + plat) / 2, zt + 5); const gr = g.createLinearGradient(cx - 11, 0, cx + 11, 0); gr.addColorStop(0, '#3a9a8e'); gr.addColorStop(0.45, '#2a7a72'); gr.addColorStop(1, '#174844'); g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 11, cy); g.bezierCurveTo(cx - 14, cy - 11, cx - 4, cy - 14, cx, cy - 20); g.bezierCurveTo(cx + 4, cy - 14, cx + 14, cy - 11, cx + 11, cy); g.ellipse(cx, cy, 11, 4, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8c45a'; g.fillRect(R(cx) - 1, R(cy) - 26, 2, 7); g.beginPath(); g.arc(cx, cy - 26, 2.2, 0, Math.PI * 2); g.fill(); }
      return true;
    }
    case 'mqlamp': { // 천장에서 늘어진 고리 등: 세 겹 고리마다 유리 등잔
      const [cx, cy] = P(i + w / 2, j + d / 2, 0), S = v ? 0.66 : 1;
      if (night) { const gr = g.createRadialGradient(cx, cy, 4, cx, cy, 90 * S); gr.addColorStop(0, 'rgba(255,220,150,0.22)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.save(); g.translate(0, cy * 0.5); g.scale(1, 0.5); g.fillStyle = gr; g.fillRect(cx - 90, cy - 90, 180, 180); g.restore(); }
      const rings: [number, number, number][] = [[46 * S, 108, 18], [31 * S, 96, 12], [16 * S, 84, 7]];
      g.strokeStyle = '#a8842e'; g.lineWidth = 1; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx + s * 2, cy - 150); g.lineTo(cx + s * rings[0][0] * 0.96, cy - rings[0][1]); g.stroke(); }
      const half = (r: number, z: number, n: number, back: boolean) => {
        g.lineWidth = 3; g.strokeStyle = back ? '#8a6a24' : '#c89a3a'; g.beginPath(); g.ellipse(cx, cy - z, r, r * 0.42, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); g.stroke();
        if (!back) { g.lineWidth = 1; g.strokeStyle = '#f4d888'; g.beginPath(); g.ellipse(cx, cy - z - 1.4, r, r * 0.42, 0, 0, Math.PI); g.stroke(); }
        for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * Math.PI * 2; if (Math.sin(a) < 0 !== back) continue; const x = R(cx + Math.cos(a) * r), y = R(cy - z + Math.sin(a) * r * 0.42); if (night || k % 3 === 0) glow(x, y - 3, 8, '255,226,150', night ? 0.6 : 0.3); g.fillStyle = back ? '#e8d6a4' : '#fff6d4'; g.fillRect(x - 1, y - 6, 3, 5); g.fillStyle = '#d8b050'; g.fillRect(x - 2, y - 1, 5, 1); g.fillStyle = '#8fd0c8'; g.fillRect(x, y + 2, 1, 3); }
      };
      for (const [r, z, n] of rings) half(r, z, n, true);
      for (const [r, z, n] of rings) half(r, z, n, false);
      g.fillStyle = '#e8c45a'; g.beginPath(); g.arc(cx, cy - 76, 3.4, 0, Math.PI * 2); g.fill();
      return true;
    }
    case 'mqtree': { // 놋 화분의 대추야자
      const [cx, cy] = P(i + 0.5, j + 0.5, 0);
      g.fillStyle = '#7a5e1e'; g.beginPath(); g.ellipse(cx, cy, 9, 4.5, 0, 0, Math.PI * 2); g.fill();
      const gr = g.createLinearGradient(cx - 10, 0, cx + 10, 0); gr.addColorStop(0, '#f0d070'); gr.addColorStop(0.5, '#c89a3a'); gr.addColorStop(1, '#7e5e1e'); g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 8, cy); g.lineTo(cx - 11, cy - 13); g.lineTo(cx + 11, cy - 13); g.lineTo(cx + 8, cy); g.closePath(); g.fill();
      g.fillStyle = '#4a3420'; g.beginPath(); g.ellipse(cx, cy - 13, 10, 4, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7a5a34'; g.fillRect(R(cx) - 2, R(cy) - 30, 4, 18); g.fillStyle = '#5e4426'; for (let k = 0; k < 5; k++) g.fillRect(R(cx) - 2, R(cy) - 28 + k * 3, 4, 1);
      g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const a = -Math.PI + (k / 8) * Math.PI, len = 17 + (k % 2) * 3, ex = cx + Math.cos(a) * len, ey = cy - 32 + Math.sin(a) * len * 0.62 + Math.abs(Math.cos(a)) * 9; g.strokeStyle = k % 2 ? '#4a7a3a' : '#5e8e44'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, cy - 31); g.quadraticCurveTo((cx + ex) / 2, cy - 42 + Math.abs(Math.cos(a)) * 5, ex, ey); g.stroke(); }
      return true;
    }
  }
  return false;
}

// ───────── 사람 ─────────
type Dress = { look: Look; armor: string[] };
const L = (sex: 'm' | 'f', skin: number, build: number, hair: number, cols: Record<number, string>, armor: string[] = []): Dress => ({ look: { sex, build, skin, hair, hairColor: 0, top: 0, bottom: 0, cols } as Look, armor });
/** i318 men 과 같은 차례: 택시 기사 · 현장 인부 · 은행 청년 · 진주잡이 · 향신료 상인 · 배달 청년 · 아들 · 여행 온 교사 */
export const MQ_MEN: Dress[] = [
  L('m', 2, 1, 1, { 3: '#7fa8c8', 4: '#2a2e3a', 5: '#3a2a20' }),
  L('m', 2, 1, 1, { 3: '#c8b894', 4: '#c8b894', 5: '#5a4632' }, ['trench#c8b894#b4a27c#a8966e']),
  L('m', 1, 0, 0, { 3: '#f4f2ec', 4: '#f4f2ec', 5: '#6a4a2a' }, ['trench#f4f2ec#e8e4da#e4e0d6', 'ghutra#f4f2ec#f4f2ec#141414']),
  L('m', 2, 0, 5, { 2: '#dcd8d0', 3: '#e6dcc4', 4: '#e6dcc4', 5: '#6a4a2a' }, ['trench#e6dcc4#d4c8aa#cabd9c', 'ghutra#efe2da#c8343a#141414']),
  L('m', 2, 2, 1, { 3: '#8a7a5e', 4: '#8a7a5e', 5: '#4a3626' }, ['trench#8a7a5e#a89468#6e6048']),
  L('m', 2, 0, 1, { 3: '#1f8a7e', 4: '#23262c', 5: '#d8d8d8' }),
  L('m', 1, 1, 0, { 3: '#efece4', 4: '#efece4', 5: '#6a4a2a' }, ['trench#e2ddd0#cfc8b6#c4bca8']),
  L('m', 1, 1, 1, { 3: '#3a5a8a', 4: '#5a4632', 5: '#3a2a20' }),
];
/** i318 women 과 같은 차례: 간호사 · 초등 교사 · 어머니 · 대학원생 · 향수 점원 · 할머니 */
export const MQ_WOMEN: Dress[] = [
  L('f', 1, 0, 0, { 3: '#8fc4c0', 4: '#8fc4c0', 5: '#efefef' }, ['trench#8fc4c0#7ab0ac#6a9e9a', 'shayla#e8eeee#dfe6e6#d0dada']),
  L('f', 1, 1, 0, { 3: '#5a4a6e', 4: '#5a4a6e', 5: '#2a2a2e' }, ['trench#5a4a6e#6e5c84#463a58', 'shayla#c8a8b8#c8a8b8#a88898']),
  L('f', 2, 1, 0, { 3: '#7a4a3a', 4: '#7a4a3a', 5: '#3a2a20' }, ['trench#7a4a3a#8e5a48#603828', 'shayla#e0c090#e0c090#c0a070']),
  L('f', 0, 0, 0, { 3: '#a89a86', 4: '#a89a86', 5: '#4a4a4e' }, ['trench#a89a86#b8ac9a#8e806c', 'shayla#5a7a9a#5a7a9a#46627e']),
  L('f', 1, 0, 0, { 3: '#141416', 4: '#141416', 5: '#1a1a1a' }, ['trench#16161a#c9a24a#0e0e10', 'shayla#16161a#16161a#3a2e2a']),
  L('f', 1, 1, 0, { 3: '#3a4a44', 4: '#3a4a44', 5: '#2a2422' }, ['trench#3a4a44#4c5e56#2c3a34', 'shayla#f0ebe0#f0ebe0#dcd4c4']),
];
export const MQ_USTAZA = L('f', 1, 1, 0, { 3: '#23625c', 4: '#23625c', 5: '#2a2422' }, ['trench#23625c#c9a24a#184844', 'shayla#f2ede0#f2ede0#ded6c4']);
export const MQ_KEEPER = L('m', 2, 1, 1, { 3: '#6e7a5a', 4: '#6e7a5a', 5: '#4a3626' }, ['trench#6e7a5a#829070#566246']);
export const MQ_IMAM = L('m', 1, 1, 0, { 3: '#2e2a26', 4: '#f2efe6', 5: '#4a3626' }, ['trench#2e2a26#c9a24a#1e1a16', 'ghutra#ffffff#f4f2ec#f0ede4']);
export const MQ_ELDER = L('m', 1, 1, 5, { 2: '#e8e4da', 3: '#f4f0e4', 4: '#f4f0e4', 5: '#6a4a2a' }, ['trench#f4f0e4#c9a24a#e0d8c2', 'ghutra#f8f6f0#f4f2ec#f0ede4']);
