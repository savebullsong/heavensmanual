// 164차 법당 실내를 나라마다 — 홍콩은 중국식 사원(cn), 서울은 한국식 법당(kr). 방콕은 예전 그대로(태국식).
// 같은 등각 좌표계(P(i, j, z))로 그린다. 보는 사람은 +i(오른쪽 아래) · +j(왼쪽 아래) 면을 본다.
//  cn: 붉은 벽 · 검은 칠 허리벽 · 청록 채화 들보 · 금빛 신감(神龕)과 황금 지붕 · 붉은 탁자보 · 커다란 청동 향로 · 천장에서 늘어진 원뿔 향 · 붉은 등 · 광명등 벽
//  kr: 흰 회벽 · 붉은 기둥 · 단청 들보 · 닫집 · 후불탱화 · 꽃살문 · 자줏빛 네모 방석 · 오색 연등 · 인등 벽 · 목탁
import type { FCtx, WCtx } from './furn120.ts';
import { mix } from './furn120.ts';

type Pt = [number, number];
/** 가구가 h보다 위로 그리는 높이 (캔버스 여유) */
export const EXTRA164: Record<string, number> = { eiffelmodel: 94, cnshrine: 84, censer: 70, incoil: 104, cnlantern: 104, qiantable: 22, pudian: 4 };
/** 천장에 매단 것: 바닥 깔개처럼 맨 아래로 깔지 않고 제 칸 깊이에 선다 */
export const HANG164 = new Set(['incoil', 'cnlantern', 'mqlamp']); // 318차 모스크의 고리 등

const R = Math.round;

export function drawFurn164(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  const quadY = (yy: number, x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, yy, z0), P(x2, yy, z0), P(x2, yy, z1), P(x0, yy, z1)], col, a);
  const quadX = (xx: number, y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(xx, y0, z0), P(xx, y2, z0), P(xx, y2, z1), P(xx, y0, z1)], col, a);
  const top = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const ell = (x: number, y: number, rx: number, ry: number, col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(R(x), R(y), rx, ry, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const px = (x: number, y: number, w2: number, h2: number, col: string) => { g.fillStyle = col; g.fillRect(R(x), R(y), w2, h2); };
  const glow = (x: number, y: number, r: number, rgb: string, a: number) => { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const smoke = (x: number, y: number, len: number, seed: number, a = 0.22) => {
    g.lineWidth = 1.4; g.lineCap = 'round';
    for (let s = 0; s < 2; s++) {
      g.strokeStyle = `rgba(236,232,226,${a * (s ? 0.6 : 1)})`;
      g.beginPath(); g.moveTo(x, y);
      const sw = (seed % 2 ? 1 : -1) * (3 + s * 2);
      g.bezierCurveTo(x + sw, y - len * 0.3, x - sw, y - len * 0.6, x + sw * 0.6 + s * 2, y - len);
      g.stroke();
    }
  };
  const candle = (x: number, y: number, z: number, body: string, tall: number) => {
    const [cx, cy] = P(x, y, z);
    px(cx - 3, cy - 2, 6, 2, '#b8902e'); px(cx - 2, cy - 4, 4, 2, '#d8b04a'); // 놋 받침
    px(cx - 2, cy - 4 - tall, 4, tall, body); px(cx - 2, cy - 4 - tall, 1, tall, mix(body, '#ffffff', 0.25));
    px(cx + 1, cy - 4 - tall, 1, tall, mix(body, '#000000', 0.25));
    if (body !== '#f2ece0') { px(cx - 1, cy - 4 - tall + 3, 2, 1, '#e8c050'); px(cx - 1, cy - 4 - tall + 7, 2, 1, '#e8c050'); } // 붉은 초의 금빛 용 무늬
    const fy = cy - 4 - tall;
    if (night) glow(cx, fy - 3, 14, '255,200,110', 0.35);
    px(cx - 1, fy - 5, 2, 4, '#ffcf5a'); px(cx, fy - 6, 1, 2, '#fff2c0'); px(cx, fy - 1, 1, 1, '#3a2a1e');
  };

  switch (kind) {
    case 'pudian': {
      const [cx, cy] = P(i + 0.5, j + 0.5, 0);
      if (v === 1) {
        // 자줏빛 네모 방석: 금빛 테 · 가운데 연꽃 둥근 무늬
        const s = 0.33, x0 = i + 0.5 - s, x2 = i + 0.5 + s, y0 = j + 0.5 - s, y2 = j + 0.5 + s;
        ell(cx, cy + 1, 15, 6, '#000000', 0.12);
        quadY(y2, x0, x2, 0, 3, '#5e1e22'); quadX(x2, y0, y2, 0, 3, '#4a161a');
        top(x0, y0, x2, y2, 3, '#c9a23e'); top(x0 + 0.04, y0 + 0.04, x2 - 0.04, y2 - 0.04, 3, '#7e2a2e');
        const [mx, my] = P(i + 0.5, j + 0.5, 3); ell(mx, my, 5, 2.5, '#9a3a3a'); ell(mx, my, 3, 1.5, '#c9a23e');
      } else {
        // 부들 방석(蒲團): 둥근 노란 짚 · 동심원 결
        ell(cx, cy + 1, 15, 7, '#000000', 0.16);
        ell(cx, cy, 14, 7, '#a8782a'); ell(cx, cy - 3, 14, 7, '#d8a840');
        g.strokeStyle = '#c0902e'; g.lineWidth = 1;
        for (const r of [10, 6]) { g.beginPath(); g.ellipse(R(cx) + 0.5, R(cy - 3) + 0.5, r, r / 2, 0, 0, Math.PI * 2); g.stroke(); }
        px(cx - 1, cy - 4, 2, 1, '#8a5a1e');
        ell(cx - 4, cy - 5, 4, 1.5, '#ecc260', 0.7);
      }
      return true;
    }
    case 'incoil': {
      // 천장 고리에서 늘어진 원뿔 향(盤香) · 아래 끝에서 타는 불씨와 연기 · 붉은 소원 꼬리표
      const s = 1 + (v % 3) * 0.16, cxw = i + 0.5, cyw = j + 0.5;
      { const [fx, fy] = P(cxw, cyw, 0); ell(fx, fy, 11 * s, 5.5 * s, '#000000', 0.09); } // 바닥에 진 옅은 그림자 (매달린 것으로 읽히게)
      const zb = 66, zt = zb + 20 * s;
      const [tx, ty] = P(cxw, cyw, 100), [ax, ay] = P(cxw, cyw, zt), [bx, by] = P(cxw, cyw, zb);
      const Rr = 12 * s;
      g.strokeStyle = '#2e2420'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(R(tx) + 0.5, R(ty)); g.lineTo(R(ax) + 0.5, R(ay)); g.stroke();
      for (const dx of [-Rr, 0, Rr]) { g.beginPath(); g.moveTo(R(ax) + 0.5, R(ay)); g.lineTo(R(bx + dx) + 0.5, R(by + (dx ? 0 : Rr * 0.45))); g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1; }
      // 나선: 뒤쪽 반은 어둡게 먼저, 앞쪽 반은 밝게
      const turns = 6.5, N = 220;
      const pt = (u: number) => { const th = u * turns * Math.PI * 2, r = Rr * (1 - u * 0.86); return [bx + Math.cos(th) * r, by + (ay - by) * u + Math.sin(th) * r * 0.45, Math.sin(th)] as const; };
      for (const front of [false, true]) {
        g.strokeStyle = front ? '#a0703e' : '#5e3e24'; g.lineWidth = front ? 1.6 : 1.4;
        g.beginPath(); let on = false;
        for (let n = 0; n <= N; n++) {
          const [x, y, sn] = pt(n / N);
          if ((sn >= 0) === front) { if (!on) { g.moveTo(x, y); on = true; } else g.lineTo(x, y); } else on = false;
        }
        g.stroke();
      }
      // 앞쪽 결의 잔빛
      for (let n = 0; n < N; n += 9) { const [x, y, sn] = pt(n / N); if (sn > 0.6) px(x, y - 1, 1, 1, '#c8945a'); }
      // 불씨 (바깥 끝)
      { const [ex, ey] = pt(0); glow(ex, ey, night ? 9 : 6, '255,120,50', night ? 0.6 : 0.35); px(ex - 1, ey - 1, 2, 2, '#ff7a3a'); px(ex, ey - 1, 1, 1, '#ffd08a'); smoke(ex, ey - 2, 26 + v * 4, v); }
      // 붉은 꼬리표 (가운데 아래로)
      const [qx, qy] = P(cxw, cyw, zb - 2);
      g.strokeStyle = '#8a1a14'; g.beginPath(); g.moveTo(R(bx) + 0.5, R(by)); g.lineTo(R(qx) + 0.5, R(qy)); g.stroke();
      px(qx - 3, qy, 6, 13, '#c8281e'); px(qx - 3, qy, 6, 1, '#e8c050'); px(qx - 3, qy + 12, 6, 1, '#e8c050');
      px(qx - 1, qy + 3, 2, 1, '#f2d27a'); px(qx - 1, qy + 6, 2, 1, '#f2d27a'); px(qx - 1, qy + 9, 2, 1, '#f2d27a');
      px(qx, qy + 13, 1, 4, '#c8281e');
      return true;
    }
    case 'cnlantern': {
      const cxw = i + 0.5, cyw = j + 0.5;
      { const [fx, fy] = P(cxw, cyw, 0); ell(fx, fy, v === 1 ? 20 : 11, v === 1 ? 7 : 5.5, '#000000', 0.09); } // 바닥 그림자
      if (v === 1) {
        // 오색 연등: 줄 하나에 연꽃 등 다섯이 높낮이를 달리해 매달린다 · 흰 꼬리표
        const cols = ['#f2a0b8', '#f2d060', '#8ac878', '#88b0e8', '#f4f0e6'];
        const [l0x, l0y] = P(cxw - 0.45, cyw, 98), [l1x, l1y] = P(cxw + 0.45, cyw, 98);
        g.strokeStyle = '#4a3a2e'; g.lineWidth = 1; g.beginPath(); g.moveTo(l0x, l0y); g.lineTo(l1x, l1y); g.stroke();
        for (let n = 0; n < 5; n++) {
          const u = n / 4, col = cols[(n + v * 2 + i + j) % 5], zz = 80 - ((n * 7 + i) % 3) * 5;
          const [ux, uy] = P(cxw - 0.45 + u * 0.9, cyw, 98), [lx, ly] = P(cxw - 0.45 + u * 0.9, cyw, zz);
          g.strokeStyle = '#4a3a2e'; g.beginPath(); g.moveTo(R(ux) + 0.5, R(uy)); g.lineTo(R(lx) + 0.5, R(ly) - 6); g.stroke();
          if (night) glow(lx, ly, 12, '255,220,160', 0.3);
          ell(lx, ly, 6, 5, mix(col, '#000000', 0.18));
          for (let p = -2; p <= 2; p++) ell(lx + p * 2.4, ly - 2 - (2 - Math.abs(p)) * 0.8, 1.8, 3.2, p % 2 ? col : mix(col, '#ffffff', 0.3)); // 꽃잎
          ell(lx, ly - 6, 2, 1.2, mix(col, '#ffffff', 0.45));
          px(lx - 1, ly + 4, 2, 7, '#f6f4ee'); px(lx - 1, ly + 4, 2, 1, '#d8d2c8'); // 흰 꼬리표
        }
        return true;
      }
      // 붉은 비단 등: 금빛 위아래 뚜껑 · 세로 살 · 가운데 금 글씨 · 붉은 술
      const [tx, ty] = P(cxw, cyw, 100), [lx, ly] = P(cxw, cyw, 78);
      g.strokeStyle = '#2e2420'; g.lineWidth = 1; g.beginPath(); g.moveTo(R(tx) + 0.5, R(ty)); g.lineTo(R(lx) + 0.5, R(ly) - 14); g.stroke();
      glow(lx, ly, night ? 26 : 18, '255,90,60', night ? 0.42 : 0.16);
      ell(lx, ly, 12, 12, '#a8201a'); ell(lx - 1, ly - 1, 11, 11, '#d0302a');
      g.strokeStyle = '#a8201a'; g.lineWidth = 1;
      for (const k of [-7, -3.5, 3.5, 7]) { g.beginPath(); g.ellipse(R(lx) + 0.5, R(ly), Math.abs(k), 12, 0, -Math.PI / 2, Math.PI / 2, k < 0); g.stroke(); }
      ell(lx - 5, ly - 4, 3, 5, '#ec5a48', 0.6); // 빛 받은 쪽
      px(lx - 6, ly - 14, 12, 3, '#d8a83a'); px(lx - 5, ly - 15, 10, 1, '#f2d27a');
      px(lx - 6, ly + 11, 12, 3, '#d8a83a'); px(lx - 5, ly + 13, 10, 1, '#a87a22');
      g.save(); g.fillStyle = '#f2d27a'; g.font = '700 9px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', R(lx), R(ly) + 1); g.restore();
      for (let t = -2; t <= 2; t++) px(lx + t * 1.2, ly + 14, 1, 7 + (t % 2 ? 1 : 0), t % 2 ? '#c8281e' : '#e8c050'); // 술
      return true;
    }
    case 'censer': {
      // 커다란 청동 세발 향로(鼎): 돌 받침 · 세 다리 · 띠 무늬 · 두 귀 · 재 위에 꽂힌 향 다발과 연기
      const cxw = (i + i1) / 2, cyw = (j + j1) / 2;
      B3(i + 0.18, j + 0.1, i1 - 0.18, j1 - 0.1, 0, 5, '#8e8880');
      const [fx, fy] = P(cxw, cyw, 5), [mx, my] = P(cxw, cyw, 12), [rx, ry] = P(cxw, cyw, 30);
      for (const [dx, dy] of [[-12, -1], [12, -1], [0, 4]] as const) { px(fx + dx - 2, fy + dy - 9, 4, 9, '#3e3020'); px(fx + dx - 2, fy + dy - 9, 1, 9, '#6a5636'); }
      // 몸통: 아래 둥근 바닥 → 곧은 옆면 (왼쪽 어둡게 · 가운데 밝게 · 오른쪽 그늘)
      const gr = g.createLinearGradient(mx - 18, 0, mx + 18, 0);
      gr.addColorStop(0, '#4a3a22'); gr.addColorStop(0.35, '#9a7e46'); gr.addColorStop(0.55, '#b89a58'); gr.addColorStop(1, '#3e301c');
      g.fillStyle = gr; g.beginPath(); g.ellipse(R(mx), R(my), 17, 8.5, 0, 0, Math.PI); g.lineTo(R(rx) - 17, R(ry)); g.ellipse(R(rx), R(ry), 17, 8.5, 0, Math.PI, 0, true); g.closePath(); g.fill();
      // 띠 무늬 · 푸른 녹
      g.strokeStyle = '#5a4628'; g.lineWidth = 1; g.beginPath(); g.ellipse(R(mx), R(ry + 6), 17, 8.5, 0, 0.1, Math.PI - 0.1); g.stroke();
      for (let n = -3; n <= 3; n++) { const x = mx + n * 4.6, yy = ry + 8 + Math.sqrt(Math.max(0, 1 - (n * 4.6 / 17) ** 2)) * 8.5; px(x - 1, yy - 2, 2, 2, n % 2 ? '#6a8a6e' : '#c9a860'); }
      ell(mx - 9, my - 6, 2, 3, '#5e7a62', 0.6); ell(mx + 8, my - 2, 2, 2, '#5e7a62', 0.5);
      // 두 귀
      for (const sx of [-1, 1]) { g.strokeStyle = '#6a5636'; g.lineWidth = 2; g.strokeRect(R(rx + sx * 15) - 3 + 0.5, R(ry) - 10 + 0.5, 6, 9); g.strokeStyle = '#a88a50'; g.lineWidth = 1; g.beginPath(); g.moveTo(R(rx + sx * 15) - 3, R(ry) - 10.5); g.lineTo(R(rx + sx * 15) + 3, R(ry) - 10.5); g.stroke(); }
      // 입 (테 · 재)
      ell(rx, ry, 18, 9, '#c4a462'); ell(rx, ry + 0.5, 15.5, 7.6, '#2e2418'); ell(rx, ry + 1.5, 15, 7, '#8e8a82'); ell(rx - 3, ry + 0.5, 8, 3, '#a8a49a');
      // 향 다발
      const sticks: [number, number, number][] = [];
      for (let n = 0; n < 22; n++) { const a = (n * 2.39) % (Math.PI * 2), r = ((n * 37) % 11) / 11; sticks.push([rx + Math.cos(a) * r * 12, ry + 1.5 + Math.sin(a) * r * 5.5, 13 + ((n * 7) % 9)]); }
      sticks.sort((p, q) => p[1] - q[1]);
      for (const [sx, sy, L] of sticks) { const lean = ((sx - rx) / 12) * 2; g.strokeStyle = '#b03a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(R(sx) + 0.5, R(sy)); g.lineTo(R(sx + lean) + 0.5, R(sy - L)); g.stroke(); px(sx + lean, sy - L - 1, 1, 2, '#ff8a3a'); }
      if (night) glow(rx, ry - 16, 22, '255,140,70', 0.3);
      for (let n = 0; n < 4; n++) smoke(rx - 6 + n * 4, ry - 18 - (n % 2) * 3, 40 + n * 6, n, 0.2);
      return true;
    }
    case 'qiantable': {
      if (v === 1) {
        // 한국식: 짙은 나무 경상 위 목탁 · 흰 초 상자 · 향 묶음
        B3(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.12, 10, 13, '#5a3a24');
        for (const [x, y] of [[i + 0.16, j1 - 0.2], [i1 - 0.2, j1 - 0.2], [i1 - 0.2, j + 0.16]] as const) B3(x, y - 0.04, x + 0.05, y + 0.05, 0, 10, '#3e2818');
        quadY(j1 - 0.12, i + 0.14, i1 - 0.14, 6, 10, '#6e4a2e');
        { const [mx, my] = P(i + 0.38, j + 0.45, 13); ell(mx, my - 4, 6, 5, '#8a5a2e'); ell(mx - 2, my - 6, 2.5, 2, '#b8865a'); px(mx - 4, my - 4, 8, 1, '#3a2414'); px(mx + 5, my - 4, 2, 1, '#3a2414'); // 목탁
          px(mx + 6, my - 9, 1, 7, '#7a4e2a'); ell(mx + 6.5, my - 10, 1.5, 1.5, '#9a6a3a'); }
        B3(i + 0.55, j + 0.3, i + 0.85, j + 0.6, 13, 18, '#f2ece0'); quadY(j + 0.6, i + 0.6, i + 0.8, 14, 17, '#c8281e');
        { const [sx, sy] = P(i + 0.6, j + 0.8, 13); for (let n = 0; n < 5; n++) px(sx + n, sy - 2 - n * 0.5, 7, 1, n % 2 ? '#c9a46a' : '#b08850'); px(sx + 2, sy - 3, 2, 3, '#c8281e'); }
        return true;
      }
      // 중국식: 붉은 칠 작은 탁자 · 점대 통(籤筒) · 향 다발 · 공덕함
      B3(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.12, 10, 14, '#8e1e1a');
      for (const [x, y] of [[i + 0.16, j1 - 0.2], [i1 - 0.2, j1 - 0.2], [i1 - 0.2, j + 0.16]] as const) B3(x, y - 0.04, x + 0.05, y + 0.05, 0, 10, '#5e120e');
      quadY(j1 - 0.12, i + 0.14, i1 - 0.14, 8, 10, '#c9a23e');
      { const [cx, cy] = P(i + 0.35, j + 0.4, 14);
        for (let n = 0; n < 9; n++) { const lean = (n - 4) * 0.45; g.strokeStyle = n % 3 ? '#d8b870' : '#c8a060'; g.lineWidth = 1; g.beginPath(); g.moveTo(R(cx + (n - 4) * 0.8) + 0.5, R(cy) - 10); g.lineTo(R(cx + (n - 4) * 0.8 + lean) + 0.5, R(cy) - 19 - (n % 3)); g.stroke(); px(cx + (n - 4) * 0.8 + lean, cy - 20 - (n % 3), 1, 2, '#c8281e'); }
        px(cx - 4, cy - 12, 8, 12, '#8a3a1e'); px(cx - 4, cy - 12, 2, 12, '#a8522a'); px(cx + 3, cy - 12, 1, 12, '#5e2412');
        px(cx - 4, cy - 9, 8, 1, '#e8c050'); px(cx - 4, cy - 3, 8, 1, '#e8c050'); ell(cx, cy - 12, 4, 1.6, '#3a1a0e'); }
      { const [sx, sy] = P(i + 0.55, j + 0.85, 14); for (let n = 0; n < 4; n++) px(sx + n, sy - 2 - n * 0.5, 8, 1, n % 2 ? '#e8c050' : '#c8a040'); px(sx + 3, sy - 4, 2, 3, '#c8281e'); }
      B3(i + 0.58, j + 0.2, i + 0.88, j + 0.48, 14, 22, '#b0241e');
      { const [bx, by] = P(i + 0.73, j + 0.34, 22); px(bx - 3, by - 1, 6, 1, '#1a0c08'); px(bx - 4, by - 2, 8, 1, '#e8c050'); }
      return true;
    }
    case 'cnshrine': {
      const kr = v === 1, cx0 = (i + i1) / 2, yS = j + 0.48;
      const pillar = kr ? '#8e3a26' : '#a8241e', gold = '#d4a83e', goldD = '#a87a22';
      // 높이: 받침 zB · 휘장 zV~zE · 처마 zE~ · 용마루 ~98 (벽 꼭대기 100을 넘지 않게)
      const zB = 28, zV = 76, zE = 82;
      // ── 뒤: 수미단(받침) ──
      B3(i + 0.3, j + 0.04, i1 - 0.3, j + 0.92, 0, zB, kr ? '#6e2a1e' : '#7e1c18');
      quadY(j + 0.92, i + 0.34, i1 - 0.34, zB - 5, zB - 2, kr ? '#2f7a5e' : gold);
      if (kr) for (let x = i + 0.6; x < i1 - 0.5; x += 0.42) { const [fx2, fy2] = P(x, j + 0.92, zB - 3.5); px(fx2 - 1, fy2 - 1, 3, 2, '#e8c050'); px(fx2, fy2 - 2, 1, 1, '#f2a0b8'); }
      // ── 감실 뒤판 / 한국식은 벽의 탱화가 보이게 비운다 ──
      if (!kr) {
        quadY(j + 0.08, i + 0.45, i1 - 0.45, zB, zV, '#4e100c');
        const [gx, gy] = P(cx0, j + 0.08, 52); glow(gx, gy, 46, '255,200,110', night ? 0.42 : 0.26);
        for (let x = i + 0.6; x < i1 - 0.5; x += 0.3) quadY(j + 0.09, x, x + 0.02, zB + 2, zV - 2, '#6a1a12', 0.6); // 뒤판 결
      }
      // ── 부처님 (가운데 좌상) · 광배 ──
      const buddha = (x: number, y: number, z: number, s: number, robe: string, shade: string) => {
        const [bx, by] = P(x, y, z);
        // 광배: 금 테 · 붉은 안 · 불꽃 끝
        ell(bx, by - 31 * s, 17 * s, 27 * s, gold); ell(bx, by - 31 * s, 15 * s, 25 * s, kr ? '#2e5a4e' : '#8e2a1c');
        g.strokeStyle = kr ? '#e8c050' : '#c9a23e'; g.lineWidth = 1; g.beginPath(); g.ellipse(R(bx) + 0.5, R(by - 31 * s), 11 * s, 20 * s, 0, 0, Math.PI * 2); g.stroke(); // 안쪽 금줄
        for (let k = 0; k < 9; k++) { const a = Math.PI * (0.1 + (k / 8) * 0.8), fx2 = bx - Math.cos(a) * 17 * s, fy2 = by - 31 * s - Math.sin(a) * 27 * s; g.fillStyle = gold; g.beginPath(); g.moveTo(R(fx2 - 2), R(fy2 + 1)); g.lineTo(R(fx2 - Math.cos(a) * 4), R(fy2 - Math.sin(a) * 5)); g.lineTo(R(fx2 + 2), R(fy2 + 1)); g.fill(); }
        g.strokeStyle = '#f2d27a'; g.lineWidth = 1; g.beginPath(); g.ellipse(R(bx) + 0.5, R(by - 42 * s), 7 * s, 7 * s, 0, 0, Math.PI * 2); g.stroke(); // 머리 뒤 둥근 빛
        // 연화좌
        ell(bx, by - 1, 14 * s, 5 * s, goldD); ell(bx, by - 3, 13 * s, 4.5 * s, gold);
        for (let p = -3; p <= 3; p++) ell(bx + p * 3.6 * s, by - 4 - (3 - Math.abs(p)) * 0.3, 2.2 * s, 3.4 * s, p % 2 ? '#e8b4a0' : '#f2c8b4');
        // 테두리 그늘 (광배와 몸이 한 덩어리로 뭉치지 않게)
        const edge = '#5a3a10';
        ell(bx, by - 9.5 * s, 14 * s, 6 * s, edge);
        g.fillStyle = edge; g.beginPath(); g.moveTo(R(bx - 10 * s), R(by - 10 * s)); g.lineTo(R(bx - 8 * s), R(by - 32 * s)); g.lineTo(R(bx + 8 * s), R(by - 32 * s)); g.lineTo(R(bx + 10 * s), R(by - 10 * s)); g.fill();
        ell(bx, by - 37 * s, 5.6 * s, 6.6 * s, edge); ell(bx, by - 44 * s, 2.8 * s, 2.8 * s, edge);
        // 무릎 · 몸 · 손
        ell(bx, by - 9 * s, 13 * s, 5 * s, shade); ell(bx, by - 10 * s, 12 * s, 4.5 * s, robe);
        g.fillStyle = robe; g.beginPath(); g.moveTo(R(bx - 8 * s), R(by - 11 * s)); g.lineTo(R(bx - 8 * s), R(by - 27 * s)); g.lineTo(R(bx - 5 * s), R(by - 31 * s)); g.lineTo(R(bx + 5 * s), R(by - 31 * s)); g.lineTo(R(bx + 8 * s), R(by - 27 * s)); g.lineTo(R(bx + 8 * s), R(by - 11 * s)); g.fill();
        g.fillStyle = shade; g.beginPath(); g.moveTo(R(bx + 2 * s), R(by - 31 * s)); g.lineTo(R(bx + 7 * s), R(by - 31 * s)); g.lineTo(R(bx + 9 * s), R(by - 10 * s)); g.lineTo(R(bx + 4 * s), R(by - 12 * s)); g.fill(); // 오른쪽 그늘 · 가사 자락
        // 팔 · 가사 주름: 어깨에서 무릎 위 손까지 · 왼어깨에서 비스듬히 내려오는 자락
        const fold = mix(shade, '#000000', 0.22);
        g.strokeStyle = fold; g.lineWidth = 1;
        for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(R(bx + sg * 6 * s) + 0.5, R(by - 29 * s)); g.lineTo(R(bx + sg * 7 * s) + 0.5, R(by - 18 * s)); g.lineTo(R(bx + sg * 3 * s) + 0.5, R(by - 13 * s)); g.stroke(); }
        g.beginPath(); g.moveTo(R(bx - 5 * s) + 0.5, R(by - 30 * s)); g.lineTo(R(bx + 2 * s) + 0.5, R(by - 20 * s)); g.stroke();
        g.beginPath(); g.moveTo(R(bx - 11 * s) + 0.5, R(by - 9 * s)); g.quadraticCurveTo(R(bx) + 0.5, R(by - 4 * s), R(bx + 11 * s) + 0.5, R(by - 9 * s)); g.stroke(); // 다리 접힌 금
        ell(bx, by - 13 * s, 4 * s, 2 * s, mix(robe, '#ffffff', 0.25)); // 선정인
        px(bx - 1, by - 31 * s, 3, 2, mix(robe, '#ffffff', 0.3)); // 목
        // 머리 · 나발 · 육계 · 귀
        ell(bx, by - 37 * s, 4.6 * s, 5.6 * s, mix(robe, '#ffffff', 0.2));
        ell(bx, by - 41 * s, 4.6 * s, 2.8 * s, kr ? '#3a4a6a' : '#a8802a'); ell(bx, by - 44 * s, 2 * s, 2 * s, kr ? '#3a4a6a' : '#a8802a');
        px(bx - 5 * s, by - 38 * s, 1, 5, shade); px(bx + 4 * s, by - 38 * s, 1, 5, shade);
        px(bx - 2, by - 37 * s, 2, 1, '#7a5a22'); px(bx + 1, by - 37 * s, 2, 1, '#7a5a22'); px(bx - 1, by - 34 * s, 2, 1, '#c8804a');
      };
      const standing = (x: number, y: number, z: number, robe: string, shade: string, hair: string, vase: boolean) => {
        const [sx, sy] = P(x, y, z);
        ell(sx, sy - 1, 6, 2.4, goldD); ell(sx, sy - 2, 5, 2, gold);
        g.strokeStyle = gold; g.lineWidth = 1; g.beginPath(); g.ellipse(R(sx) + 0.5, R(sy - 27), 5, 5, 0, 0, Math.PI * 2); g.stroke();
        g.fillStyle = robe; g.beginPath(); g.moveTo(R(sx - 5), R(sy - 3)); g.lineTo(R(sx - 3), R(sy - 22)); g.lineTo(R(sx + 3), R(sy - 22)); g.lineTo(R(sx + 5), R(sy - 3)); g.fill();
        g.fillStyle = shade; g.beginPath(); g.moveTo(R(sx + 1), R(sy - 22)); g.lineTo(R(sx + 3), R(sy - 22)); g.lineTo(R(sx + 5), R(sy - 3)); g.lineTo(R(sx + 2), R(sy - 3)); g.fill();
        ell(sx, sy - 25, 2.8, 3.2, mix(robe === '#f2eee6' ? '#f0dcc0' : robe, '#ffffff', 0.15));
        px(sx - 3, sy - 30, 6, 3, hair); px(sx - 1, sy - 32, 2, 2, hair);
        if (vase) { px(sx - 4, sy - 16, 2, 4, '#6aa88a'); px(sx - 4, sy - 18, 1, 2, '#3a7a5a'); } else { px(sx + 2, sy - 17, 2, 2, '#f2d27a'); }
      };
      buddha(cx0, yS, zB, 0.94, kr ? '#e0b84e' : '#d8b04a', kr ? '#b8902e' : '#b08a2a');
      if (kr) { standing(i + 1.22, yS - 0.05, zB, '#d8b04a', '#b08a2a', '#2a3a6a', true); standing(i1 - 1.28, yS - 0.05, zB, '#d8b04a', '#b08a2a', '#2a3a6a', false); }
      else { standing(i + 1.22, yS - 0.05, zB, '#f2eee6', '#cfc8bc', '#f2eee6', true); standing(i1 - 1.28, yS - 0.05, zB, '#d8b04a', '#b08a2a', '#2a3a6a', false); }
      // ── 기둥 둘 ──
      for (const x of [i + 0.32, i1 - 0.5]) {
        B3(x, j + 0.74, x + 0.18, j + 0.92, zB, zE, pillar);
        for (const z of [zB + 4, zE - 6]) { quadY(j + 0.92, x, x + 0.18, z, z + 2, gold); quadX(x + 0.18, j + 0.74, j + 0.92, z, z + 2, goldD); }
        if (!kr) { const [dx, dy] = P(x + 0.09, j + 0.92, 70); for (let n = 0; n < 5; n++) px(dx - 1 + (n % 2), dy + n * 5, 2, 3, '#e8c050'); } // 기둥을 감은 금룡 비늘
      }
      const plaque = (y: number, z0: number, z1: number, bg: string, s: string) => {
        const pa0 = cx0 - 0.62, pa1 = cx0 + 0.62;
        quadY(y, pa0, pa1, z0, z1, gold); quadY(y + 0.004, pa0 + 0.05, pa1 - 0.05, z0 + 1, z1 - 1, bg);
        const [tx, ty] = P(cx0, y + 0.008, (z0 + z1) / 2); g.save(); g.translate(R(tx), R(ty)); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#f2d27a'; g.font = '700 7px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0.5); g.restore();
      };
      if (!kr) {
        // ── 금빛 투조 휘장 · 늘어진 금 술 → 노란 유리기와 지붕 · 들린 처마 · 치미 · 편액 ──
        // 휘장은 가운데를 둥글게 터서 부처님 얼굴이 보이게 (양옆에만 금 술)
        box(i + 0.32, j + 0.74, i1 - 0.32, j + 0.92, zE - 2.5, zE, gold, '#c49634', goldD);
        for (const [x0, x2] of [[i + 0.5, cx0 - 0.95], [cx0 + 0.95, i1 - 0.5]] as const) {
          quadY(j + 0.92, x0, x2, zV - 4, zE - 2.5, '#c49634');
          for (let x = x0 + 0.08; x < x2 - 0.05; x += 0.2) { const [hx, hy] = P(x, j + 0.92, zE - 6); px(hx, hy, 2, 3, '#6a4a12'); } // 투조 구멍
          for (let x = x0 + 0.05; x < x2 - 0.1; x += 0.3) { const [hx, hy] = P(x, j + 0.92, zV - 4); g.fillStyle = '#e8c050'; g.beginPath(); g.moveTo(R(hx), R(hy)); g.lineTo(R(hx + 5), R(hy + 2.5)); g.lineTo(R(hx + 2), R(hy + 6)); g.fill(); }
        }
        { const pts: Pt[] = []; for (let k = 0; k <= 14; k++) { const a = (k / 14) * Math.PI; pts.push(P(cx0 - Math.cos(a) * 0.95, j + 0.921, zV - 4 + (zE - zV + 1.5) * Math.sin(a) ** 0.6)); } pts.push(P(cx0 + 0.95, j + 0.921, zE - 2.5), P(cx0 - 0.95, j + 0.921, zE - 2.5)); poly(pts, '#c49634');
          for (let k = 1; k < 14; k += 2) { const a = (k / 14) * Math.PI, [hx, hy] = P(cx0 - Math.cos(a) * 0.95, j + 0.922, zV - 4 + (zE - zV + 1.5) * Math.sin(a) ** 0.6); px(hx, hy - 1, 2, 2, '#e8c050'); } } // 가운데 아치 (금 구슬 테)
        box(i + 0.18, j + 0.0, i1 - 0.18, j + 1.02, zE, zE + 4, '#e0b84a', '#c99a32', '#a87a22');
        poly([P(i + 0.12, j + 1.06, zE + 3), P(i1 - 0.12, j + 1.06, zE + 3), P(i1 - 0.4, j + 0.44, 95), P(i + 0.4, j + 0.44, 95)], '#e2b03a');
        poly([P(i1 - 0.12, j + 1.06, zE + 3), P(i1 - 0.12, j - 0.02, zE + 3), P(i1 - 0.4, j + 0.44, 95)], '#b88620');
        for (let x = i + 0.3; x < i1 - 0.2; x += 0.2) { const t2 = (x - i) / (i1 - i); poly([P(x, j + 1.06, zE + 3), P(x + 0.04, j + 1.06, zE + 3), P(i + 0.4 + t2 * (i1 - i - 0.8) + 0.03, j + 0.44, 95), P(i + 0.4 + t2 * (i1 - i - 0.8), j + 0.44, 95)], '#c4921e'); } // 기왓골
        quadY(j + 1.06, i + 0.12, i1 - 0.12, zE + 2, zE + 3.5, '#2a7a5a'); // 처마 끝 초록 막새
        box(i + 0.4, j + 0.4, i1 - 0.4, j + 0.5, 95, 97.5, '#d89a30', '#b8781e', '#8e5a14'); // 용마루
        for (const [x, sgn] of [[i + 0.4, -1], [i1 - 0.4, 1]] as const) { const [ex, ey] = P(x, j + 0.45, 97.5); g.fillStyle = '#c9822a'; g.beginPath(); g.moveTo(R(ex), R(ey)); g.lineTo(R(ex + sgn * 5), R(ey - 4)); g.lineTo(R(ex + sgn * 2), R(ey)); g.fill(); px(ex + sgn * 5 - 1, ey - 5, 2, 2, '#2a7a5a'); } // 치미
        for (const [x, sgn] of [[i + 0.12, -1], [i1 - 0.12, 1]] as const) { const [ex, ey] = P(x, j + 1.06, zE + 3); g.fillStyle = '#e2b03a'; g.beginPath(); g.moveTo(R(ex), R(ey)); g.lineTo(R(ex + sgn * 6), R(ey - 6)); g.lineTo(R(ex + sgn * 1), R(ey - 3)); g.fill(); } // 들린 처마 끝
        { const [qx, qy] = P(cx0, j + 0.45, 98); ell(qx, qy - 1, 2.5, 2.5, '#e8c050'); } // 가운데 구슬
        plaque(j + 1.08, zE + 3, zE + 12, '#141010', '大雄寶殿'); // 처마 위에 세운 편액
      } else {
        // ── 닫집: 초록 바탕 단청 상자 · 붉은 · 파란 · 흰 무늬 · 아래로 늘어진 풍경 · 편액 ──
        box(i + 0.18, j + 0.0, i1 - 0.18, j + 1.02, 86, 95, '#2f7a5e', '#2a6a52', '#1e5040');
        for (let x = i + 0.35; x < i1 - 0.3; x += 0.5) { quadY(j + 1.021, x, x + 0.16, 87, 94, '#b0392c'); quadY(j + 1.021, x + 0.18, x + 0.3, 88, 93, '#2e5a8e'); const [dx, dy] = P(x + 0.24, j + 1.022, 90.5); px(dx - 1, dy - 1, 2, 2, '#f4f0e6'); }
        quadY(j + 1.021, i + 0.18, i1 - 0.18, 95, 96.5, '#e8c050');
        for (let x = i + 0.3; x < i1 - 0.2; x += 0.6) { const [bx2, by2] = P(x, j + 1.02, 86); px(bx2, by2, 1, 4, '#6a5a3a'); px(bx2 - 1, by2 + 4, 3, 3, '#c9a23e'); } // 풍경
        { const [ex, ey] = P(cx0, j + 0.5, 96.5); ell(ex, ey, 6, 2.4, '#b0392c'); ell(ex, ey - 1, 3, 1.2, '#e8c050'); }
        plaque(j + 1.03, 86.5, 94.5, '#2a3a5a', '大雄殿');
      }
      // ── 앞: 불단 탁자 ──
      const tz = 24, ty0 = j + 0.98, ty1 = j1 - 0.04;
      if (kr) {
        box(i + 0.06, ty0, i1 - 0.06, ty1, tz - 4, tz, '#7a4a2a', '#5e3a20', '#4a2c18');
        B3(i + 0.14, ty0 + 0.05, i1 - 0.14, ty1 - 0.06, 0, tz - 4, '#6a3e24');
        // 앞판 꽃살 · 오색 꽃 셋
        quadY(ty1 - 0.05, i + 0.2, i1 - 0.2, 3, tz - 7, '#5a3420');
        for (let n = 0; n < 3; n++) { const x = i + 0.75 + n * 1.25; quadY(ty1 - 0.045, x - 0.42, x + 0.42, 5, tz - 9, '#2f7a5e'); const [fx2, fy2] = P(x, ty1 - 0.04, 11); ell(fx2, fy2, 5, 4, '#b0392c'); ell(fx2, fy2, 3, 2.4, '#f2a0b8'); ell(fx2, fy2, 1.2, 1.2, '#e8c050'); }
      } else {
        box(i + 0.06, ty0, i1 - 0.06, ty1, tz - 4, tz, '#9a2218', '#7a1812', '#5e120e');
        B3(i + 0.14, ty0 + 0.05, i1 - 0.14, ty1 - 0.06, 0, tz - 4, '#6e1812');
        // 수놓은 붉은 탁자보: 금 테 · 가운데 금빛 둥근 무늬 · 아래 노란 술
        const cy = ty1 + 0.005;
        quadY(cy, i + 0.12, i1 - 0.12, 2, tz - 4, '#b02a20');
        quadY(cy + 0.001, i + 0.12, i1 - 0.12, tz - 7, tz - 5, '#e8c050'); quadY(cy + 0.001, i + 0.12, i1 - 0.12, 4, 6, '#e8c050');
        { const [mx2, my2] = P(cx0, cy, 12); ell(mx2, my2, 9, 7, '#e8c050'); ell(mx2, my2, 7, 5.5, '#b02a20'); ell(mx2, my2, 4, 3, '#e8c050'); px(mx2 - 1, my2 - 1, 2, 2, '#b02a20'); }
        for (const x of [i + 0.7, i1 - 0.7]) { const [cx2, cy2] = P(x, cy, 12); g.strokeStyle = '#e8c050'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx2 - 6, cy2 + 2); g.bezierCurveTo(cx2 - 2, cy2 - 6, cx2 + 2, cy2 + 6, cx2 + 6, cy2 - 2); g.stroke(); } // 구름 무늬
        for (let x = i + 0.16; x < i1 - 0.12; x += 0.09) { const [fx2, fy2] = P(x, cy, 2); px(fx2, fy2, 1, 3, '#e8c050'); }
      }
      // ── 탁자 위 공양 ──
      const ym = j + 1.48;
      const fruit = (x: number, apples: boolean) => {
        const [fx2, fy2] = P(x, ym, tz);
        ell(fx2, fy2, 6, 2.2, '#e8e2d8'); ell(fx2, fy2 - 0.5, 5, 1.6, '#cfc8bc');
        const col = apples ? ['#c83a2a', '#e8c050'] : ['#f08a1e', '#f08a1e'];
        for (const [dx, dy, k] of [[-3, -2, 0], [0, -2, 1], [3, -2, 0], [-1.5, -5, 1], [1.5, -5, 0], [0, -8, 1]] as const) { ell(fx2 + dx, fy2 + dy, 2, 2, col[k]); px(fx2 + dx - 1, fy2 + dy - 1, 1, 1, '#ffffff'); }
      };
      const bowl = (x: number) => { const [bx2, by2] = P(x, ym, tz); ell(bx2, by2 - 2, 5, 3, '#b8902e'); ell(bx2, by2 - 4, 5, 2, '#d8b04a'); ell(bx2, by2 - 5, 4, 2.4, '#f6f2ea'); }; // 공양미
      const minicenser = (x: number) => {
        const [bx2, by2] = P(x, ym, tz);
        ell(bx2, by2 - 3, 6, 3.5, '#6a5432'); ell(bx2, by2 - 5, 6, 2.6, '#9a7e46'); ell(bx2, by2 - 5, 4.5, 1.8, '#8e8a82');
        for (const dx of [-2, 0, 2]) { px(bx2 + dx, by2 - 13, 1, 8, '#b03a2a'); px(bx2 + dx, by2 - 14, 1, 1, '#ff8a3a'); }
        smoke(bx2, by2 - 15, 22, 1, 0.18);
      };
      candle(i + 0.5, ym, tz, kr ? '#f2ece0' : '#c8281e', kr ? 12 : 15);
      candle(i1 - 0.5, ym, tz, kr ? '#f2ece0' : '#c8281e', kr ? 12 : 15);
      if (kr) { fruit(i + 1.2, true); bowl(cx0 - 0.42); minicenser(cx0 + 0.3); fruit(i1 - 1.15, true); }
      else { fruit(i + 1.2, false); minicenser(cx0); fruit(i1 - 1.2, false); for (const x of [cx0 - 0.5, cx0 + 0.45]) { const [tx2, ty2] = P(x, ym + 0.25, tz); px(tx2 - 1, ty2 - 3, 3, 3, '#f4f0e6'); px(tx2 - 1, ty2 - 3, 3, 1, '#c9a23e'); } } // 차 잔
      // 꽃병 (한국식: 연꽃 · 중국식: 국화)
      for (const x of [i + 0.85, i1 - 0.85]) {
        const [vx, vy] = P(x, j + 1.22, tz);
        px(vx - 2, vy - 9, 4, 9, kr ? '#d8d2c4' : '#2a5a8a'); px(vx - 1, vy - 10, 2, 1, kr ? '#b8b2a4' : '#e8e2d8');
        for (const [dx, dy, col] of [[-3, -15, kr ? '#f2a0b8' : '#f2c040'], [2, -17, kr ? '#f4c8d4' : '#e8a020'], [0, -13, kr ? '#e8869e' : '#f2d060']] as const) { px(vx + dx * 0.5, vy - 10 + (dy + 10) / 2, 1, -(dy + 10) / 2, '#4a7a3a'); ell(vx + dx, vy + dy, 2.4, 2, col); }
      }
      if (night) { const [gx, gy] = P(cx0, yS, 60); glow(gx, gy, 40, '255,210,140', 0.22); }
      return true;
    }
  }
  return false;
}

/** 벽 (뒤 벽 y = 1 · 왼쪽 벽 x = 1) — 중국식 붉은 사원 / 한국식 법당 */
export function drawTempleWalls164(c: WCtx) {
  const { g, P, poly, W, H, night, info } = c, kr = info.style === 'kr', mid = Math.floor(W / 2);
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const dotR = (x: number, z: number, r: number, col: string) => { const [a, b] = P(x, 1, z); g.fillStyle = col; g.beginPath(); g.ellipse(Math.round(a), Math.round(b), r, r, 0, 0, Math.PI * 2); g.fill(); };
  const dotL = (y: number, z: number, r: number, col: string) => { const [a, b] = P(1, y, z); g.fillStyle = col; g.beginPath(); g.ellipse(Math.round(a), Math.round(b), r, r, 0, 0, Math.PI * 2); g.fill(); };
  const textR = (x: number, z: number, s: string, col: string, size: number, vertical = false) => {
    const [a, b] = P(x, 1, z); g.save(); g.translate(Math.round(a), Math.round(b)); g.transform(1, 0.5, 0, 1, 0, 0);
    g.fillStyle = col; g.font = `700 ${size}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) [...s].forEach((ch, n) => g.fillText(ch, 0, n * (size + 2))); else g.fillText(s, 0, 0);
    g.restore();
  };
  // 광명등 · 인등 벽: 금 테 안에 작은 감실이 줄지어 · 감실마다 작은 불상과 불빛
  const lampWall = (x0: number, x2: number) => {
    onR(x0, x2, 30, 80, kr ? '#5a3a24' : '#c9a23e'); onR(x0 + 0.06, x2 - 0.06, 31.5, 78.5, kr ? '#2a1a12' : '#3a0e0c');
    const cols = Math.max(2, Math.floor((x2 - x0 - 0.12) / 0.3)), dx = (x2 - x0 - 0.12) / cols;
    for (let r = 0; r < 6; r++) for (let q = 0; q < cols; q++) {
      const cx = x0 + 0.06 + dx * (q + 0.5), z = 35 + r * 7.6;
      onR(cx - dx * 0.38, cx + dx * 0.38, z - 2.6, z + 3.8, kr ? '#f2ead8' : '#6a1a14');
      const [a, b] = P(cx, 1, z); g.fillStyle = '#e8c050'; g.fillRect(Math.round(a), Math.round(b) - 4, 1, 1); g.fillRect(Math.round(a) - 1, Math.round(b) - 3, 3, 3);
      const lit = (q * 7 + r * 3) % 5 !== 0;
      if (lit) { g.fillStyle = night ? '#ffd27a' : '#f08a3a'; g.fillRect(Math.round(a) + 2, Math.round(b) - 1, 1, 1); if (night) { g.fillStyle = 'rgba(255,200,110,0.18)'; g.fillRect(Math.round(a) - 3, Math.round(b) - 6, 7, 8); } }
    }
  };

  if (!kr) {
    // ── 중국식 ──
    // 검붉은 칠 허리벽 · 금줄 · 판벽 무늬
    onR(1, W - 1, 8, 28, '#5a1612'); onL(1, H - 1, 8, 28, '#4a120e');
    for (let x = 1.35; x < W - 1.4; x += 1.3) onR(x, x + 1.0, 12, 24, '#6e1c16');
    for (let y = 1.35; y < H - 1.4; y += 1.3) onL(y, y + 1.0, 12, 24, '#5e1712');
    onR(1, W - 1, 28, 30, '#c9a23e'); onL(1, H - 1, 28, 30, '#b08a30');
    // 채화 들보: 짙은 청 바탕 · 초록 칸 · 금 둥근 무늬 · 흰 테
    onR(1, W - 1, 84, 94, '#1e3f5e'); onL(1, H - 1, 84, 94, '#18334c');
    for (let x = 1.2; x < W - 1.4; x += 1.6) { onR(x, x + 0.55, 85.5, 92.5, '#2a7a5a'); onR(x + 0.55, x + 0.58, 85, 93, '#e8e4da'); dotR(x + 0.98, 89, 3.2, '#c9a23e'); dotR(x + 0.98, 89, 1.6, '#b02a20'); }
    for (let y = 1.2; y < H - 1.4; y += 1.6) { onL(y, y + 0.55, 85.5, 92.5, '#24684c'); onL(y + 0.55, y + 0.58, 85, 93, '#d8d4ca'); dotL(y + 0.98, 89, 3.2, '#b8922e'); dotL(y + 0.98, 89, 1.6, '#a02418'); }
    onR(1, W - 1, 94, 95.5, '#c9a23e'); onL(1, H - 1, 94, 95.5, '#b08a30');
    // 신감 양옆 주련(대련): 검은 판 · 금 테 · 금 글씨
    for (const [xc, s] of [[mid - 2.42, '佛光普照'], [mid + 2.42, '法輪常轉']] as const) {
      onR(xc - 0.19, xc + 0.19, 30, 82, '#c9a23e'); onR(xc - 0.15, xc + 0.15, 31.5, 80.5, '#1a1210');
      textR(xc, 74, s, '#f2d27a', 8, true);
    }
    // 광명등 벽 둘
    lampWall(1.22, mid - 2.78); lampWall(mid + 2.78, W - 1.22);
    // 왼쪽 벽: 뒤쪽 산수 족자 · 앞쪽 붉은 격자창 둘
    onL(1.62, 3.0, 84, 86, '#3a2a1e'); onL(1.62, 3.0, 30, 32, '#3a2a1e');
    onL(1.7, 2.92, 32, 84, '#c9b98a'); onL(1.82, 2.8, 37, 78, '#efe6cf');
    poly([P(1, 1.86, 46), P(1, 2.08, 64), P(1, 2.26, 54), P(1, 2.5, 70), P(1, 2.76, 46)], '#6a6a66', 0.75);
    poly([P(1, 1.86, 42), P(1, 2.2, 52), P(1, 2.46, 47), P(1, 2.76, 55), P(1, 2.76, 40), P(1, 1.86, 40)], '#3e3e3a', 0.8);
    onL(1.86, 2.76, 56, 58, '#ffffff', 0.55); onL(2.56, 2.66, 40, 43, '#b8281e');
    for (const [y0, y2] of [[4.2, 5.8], [7.0, 8.6]] as const) {
      if (y2 > H - 1.3) continue;
      onL(y0 - 0.1, y2 + 0.1, 33, 77, '#4a140e');
      onL(y0, y2, 36, 74, night ? '#d89a50' : '#f4dca4');
      for (let y = y0 + 0.2; y < y2 - 0.05; y += 0.2) onL(y, y + 0.03, 36, 74, '#7a2a1a');
      for (let z = 42; z < 74; z += 6.5) onL(y0, y2, z, z + 1, '#7a2a1a');
      const ym = (y0 + y2) / 2; dotL(ym, 55, 5, '#7a2a1a'); dotL(ym, 55, 3.5, night ? '#ffc070' : '#f8e6b8'); dotL(ym, 55, 1.2, '#c9a23e');
      onL(y0 - 0.14, y2 + 0.14, 31, 33, '#c9a23e');
    }
  } else {
    // ── 한국식 ──
    // 붉은 기둥 · 나무 허리판 · 단청 들보
    onR(1, W - 1, 8, 24, '#6e4a30'); onL(1, H - 1, 8, 24, '#5e3e28');
    onR(1, W - 1, 24, 25.5, '#3e2a1c'); onL(1, H - 1, 24, 25.5, '#3e2a1c');
    const postsR = [1.15, mid - 2.6, mid + 2.6, W - 1.15], postsL = [1.15, 4.5, 7.9].filter((y) => y < H - 1.3);
    for (const x of postsR) onR(x - 0.12, x + 0.12, 0, 84, '#8e3a26');
    for (const y of postsL) onL(y - 0.12, y + 0.12, 0, 84, '#7a3220');
    onR(1, W - 1, 84, 97, '#2f7a5e'); onL(1, H - 1, 84, 97, '#29694f');
    for (const x of postsR) { onR(x - 0.45, x + 0.45, 85, 96, '#b0392c'); dotR(x, 90.5, 4.4, '#2e5a8e'); dotR(x, 90.5, 3, '#f4f0e6'); dotR(x, 90.5, 1.6, '#e8c050'); for (const dx of [-0.3, 0.3]) dotR(x + dx, 90.5, 2, '#f2a0b8'); } // 머리초
    for (const y of postsL) { onL(y - 0.45, y + 0.45, 85, 96, '#a03426'); dotL(y, 90.5, 4.4, '#28507e'); dotL(y, 90.5, 3, '#ece8de'); dotL(y, 90.5, 1.6, '#d8b048'); }
    for (let x = 1.6; x < W - 1.4; x += 0.5) onR(x, x + 0.04, 86, 95, '#e8e4da', 0.6);
    onR(1, W - 1, 97, 98.5, '#e8c050'); onL(1, H - 1, 97, 98.5, '#d8b048');
    // 후불탱화: 금 테 · 붉은 바탕 · 줄지은 성중(聖衆) · 가운데 큰 둥근 빛
    onR(mid - 1.95, mid + 1.95, 30, 84, '#c9a23e'); onR(mid - 1.88, mid + 1.88, 32, 82, '#8e2c1e');
    dotR(mid, 64, 18, '#b8802a'); dotR(mid, 64, 15, '#d8a848');
    for (let r = 0; r < 4; r++) for (let q = 0; q < 9; q++) {
      const x = mid - 1.7 + q * 0.425, z = 40 + r * 11.5;
      if (Math.abs(x - mid) < 0.8 && z > 50) continue;
      const [a, b] = P(x, 1, z), robe = ['#2f7a5e', '#2e5a8e', '#f4f0e6', '#b0392c'][(q + r) % 4];
      g.strokeStyle = '#e8c050'; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(a) + 0.5, Math.round(b) - 5.5, 2.2, 2.2, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#f0d8b8'; g.fillRect(Math.round(a) - 1, Math.round(b) - 6, 2, 2); g.fillStyle = robe; g.fillRect(Math.round(a) - 2, Math.round(b) - 4, 4, 5);
    }
    // 인등 벽 둘
    lampWall(1.4, mid - 2.85); lampWall(mid + 2.85, W - 1.4);
    // 왼쪽 벽: 꽃살문 둘 (마름모 살 · 오색 꽃) · 뒤쪽 작은 신중탱화
    onL(1.6, 3.0, 36, 80, '#c9a23e'); onL(1.66, 2.94, 38, 78, '#7a2a1e');
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const [a, b] = P(1, 1.85 + q * 0.42, 46 + r * 12); g.fillStyle = '#e8c050'; g.fillRect(Math.round(a) - 1, Math.round(b) - 7, 2, 2); g.fillStyle = ['#2f7a5e', '#2e5a8e', '#f4f0e6'][(q + r) % 3]; g.fillRect(Math.round(a) - 2, Math.round(b) - 5, 4, 5); }
    for (const [y0, y2] of [[4.75, 6.15], [6.25, 7.65], [8.2, 9.5]] as const) {
      if (y2 > H - 1.3) continue;
      onL(y0 - 0.1, y2 + 0.1, 22, 78, '#6a4228');
      onL(y0, y2, 25, 75, night ? '#d8b070' : '#f2ead8');
      for (let y = y0; y < y2; y += 0.24) for (let z = 26; z < 74; z += 6) { const [a, b] = P(1, y + 0.12, z + 3); g.fillStyle = '#8a5a34'; g.fillRect(Math.round(a) - 2, Math.round(b), 5, 1); g.fillRect(Math.round(a), Math.round(b) - 2, 1, 5); g.fillStyle = ['#b0392c', '#2f7a5e', '#2e5a8e', '#e8c050'][Math.floor((y * 10 + z) % 4)]; g.fillRect(Math.round(a), Math.round(b), 1, 1); }
      onL((y0 + y2) / 2 - 0.02, (y0 + y2) / 2 + 0.02, 25, 75, '#6a4228');
    }
  }
}
