// 120차 실내 리모델링 — 업종마다 그 가게다운 가구
// 시계점 · 보석점 · 안경점 / 양복점 / 옷 가게 / 전자 · 휴대폰 가게 / 여행사 / 피자집 · 일식집 · 고깃집
// 같은 등각 좌표계(P(i, j, z))로 그린다. 보는 사람은 +i(오른쪽 아래) · +j(왼쪽 아래) 면을 본다.
import type { InteriorInfo } from './zone.ts';

type Pt = [number, number];
export interface FCtx {
  g: CanvasRenderingContext2D;
  P: (x: number, y: number, z: number) => Pt;
  poly: (pts: Pt[], col: string, a?: number) => void;
  box: (x0: number, y0: number, x2: number, y2: number, z0: number, z1: number, top: string, left: string, right: string) => void;
  B3: (x0: number, y0: number, x2: number, y2: number, z0: number, z1: number, col: string) => void;
  i: number; j: number; i1: number; j1: number; w: number; d: number; h: number; v: number;
  night: boolean; info: InteriorInfo;
}

/** 가구가 h보다 위로 그리는 높이 (캔버스 여유) */
export const EXTRA120: Record<string, number> = {
  pawnfront: 24, pawnwall: 6, // 123차 지옥 로비 반납 창구 (전당포 세 금빛 공 · 지붕)
  grilltable: 92, pizzaoven: 40, watchbench: 36, dressform: 8, grandclock: 14, wallcase: 6, phonewall: 6, fabricwall: 6, wineshelf: 8, sakeshelf: 10,
  raftmodel: 14, machrack: 8, canepost: 26, // 311차 마체테 검술장
  towermodel: 30, renderwall: 4, // 125차 분양 사무소
  nycmodel: 40, // 187차 뉴욕 공항 빌딩 숲 모형
  dxmodel: 34, // 230차 두바이 공항 야자 잎 섬 모형
  pheater: 6, // 187차 뉴욕 옥상 야외 난로
  pastrycase: 8, cafebar: 22, cafefridge: 6, // 131차 카페: 유리 케이크 진열장 · 에스프레소 바 · 유리문 냉장고
  sushibar: 16, tower: 6, agentdesk: 22, globe: 8, fitting: 8, jbust: 18, eyetest: 20, pizzapass: 22, wallrack: 8, suitrack: 8, cuttable: 10, sewing: 22,
};

export function mix(a: string, b: string, t: number) {
  const p = (s: string) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  const h2 = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return '#' + h2(r1 + (r2 - r1) * t) + h2(g1 + (g2 - g1) * t) + h2(b1 + (b2 - b1) * t);
}

const SUITS = ['#232c44', '#3a3e46', '#5a5e66', '#2a2a2e', '#4a3a2e', '#6e6a62', '#1e2a3e', '#7a6a52'];
const GOODS = ['#d8302a', '#2a6ad8', '#e8b82a', '#2a9a6a', '#e87a3a', '#8a4ad8', '#f2f2ea', '#1e1e22', '#e85a8a', '#4ac8d8'];

export function drawFurn120(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, w, d, h, v, night } = c;
  const quadY = (yy: number, x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, yy, z0), P(x2, yy, z0), P(x2, yy, z1), P(x0, yy, z1)], col, a);
  const quadX = (xx: number, y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(xx, y0, z0), P(xx, y2, z0), P(xx, y2, z1), P(xx, y0, z1)], col, a);
  const top = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const dot = (x: number, y: number, z: number, col: string, sw = 1, sh = sw) => { const [a, b] = P(x, y, z); g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), sw, sh); };
  const disc = (x: number, y: number, z: number, rx: number, ry: number, col: string) => { const [a, b] = P(x, y, z); g.fillStyle = col; g.beginPath(); g.ellipse(Math.round(a) + 0.5, Math.round(b) + 0.5, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const line = (a: Pt, b: Pt, col: string, lw = 1) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const glow = (x: number, y: number, z: number, r: number, col: string, a: number) => {
    const [gx, gy] = P(x, y, z); const gr = g.createRadialGradient(gx, gy, 0.5, gx, gy, r);
    gr.addColorStop(0, col.replace('A', String(a))); gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r, 0, Math.PI * 2); g.fill();
  };
  /** x = xx 판 위의 둥근 것 (+i 쪽을 본다) */
  const ringX = (xx: number, yc: number, zc: number, ry: number, rz: number, col: string) => { const pts: Pt[] = []; for (let k = 0; k <= 20; k++) { const t = (k / 20) * Math.PI * 2; pts.push(P(xx, yc + Math.cos(t) * ry, zc + Math.sin(t) * rz)); } poly(pts, col); };
  /** y = yy 판 위의 둥근 것 (+j 쪽을 본다) */
  const ringY = (yy: number, xc: number, zc: number, rx: number, rz: number, col: string, a = 1) => { const pts: Pt[] = []; for (let k = 0; k <= 20; k++) { const t = (k / 20) * Math.PI * 2; pts.push(P(xc + Math.cos(t) * rx, yy, zc + Math.sin(t) * rz)); } poly(pts, col, a); };
  const lit = (a: number) => (night ? a * 1.6 : a);

  // ── 작은 물건 (화면 좌표에 바로) ──
  const watch = (x: number, y: number, z: number, n: number, lying = false) => {
    const [a, b] = P(x, y, z); const X = Math.round(a), Y = Math.round(b);
    const strap = ['#2a1a12', '#c8ccd0', '#5a3420', '#1e2430', '#d8b048'][n % 5], bez = ['#c9a23e', '#d8dce0', '#c9a23e', '#a8b0b8', '#e8c860'][(n + 2) % 5], face = ['#f4f0e4', '#1e2a3e', '#f4f0e4', '#1e1e22', '#2a5a4a'][(n * 3) % 5];
    if (lying) { g.fillStyle = strap; g.fillRect(X - 4, Y, 9, 2); g.fillStyle = bez; g.beginPath(); g.ellipse(X + 0.5, Y + 1, 2.6, 1.8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = face; g.beginPath(); g.ellipse(X + 0.5, Y + 1, 1.7, 1.1, 0, 0, Math.PI * 2); g.fill(); return; }
    g.fillStyle = '#efe6d2'; g.fillRect(X - 2, Y - 2, 5, 3); // 받침 베개
    g.fillStyle = strap; g.fillRect(X - 1, Y - 8, 3, 7);
    g.fillStyle = bez; g.beginPath(); g.arc(X + 0.5, Y - 5.5, 2.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = face; g.beginPath(); g.arc(X + 0.5, Y - 5.5, 1.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = face === '#f4f0e4' ? '#2a2a2a' : '#f4f0e4'; g.fillRect(X, Y - 7, 1, 2); g.fillRect(X + 1, Y - 5, 1, 1);
    if ((n * 7) % 3 === 0) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(X - 1, Y - 7, 1, 1); }
  };
  const ring = (x: number, y: number, z: number, n: number) => {
    const [a, b] = P(x, y, z); const X = Math.round(a), Y = Math.round(b);
    const metal = ['#e8c860', '#d8dce0', '#e8b8a0'][n % 3], gem = ['#e8f4ff', '#d83a5a', '#2a8ad8', '#2aa86a'][(n * 3) % 4];
    g.strokeStyle = metal; g.lineWidth = 1; g.beginPath(); g.ellipse(X + 0.5, Y + 0.5, 2, 1.3, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = gem; g.fillRect(X, Y - 2, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(X, Y - 2, 1, 1);
  };
  const necklace = (x: number, y: number, z: number, n: number) => {
    const [a, b] = P(x, y, z); const X = Math.round(a), Y = Math.round(b);
    g.fillStyle = '#2a1a2a'; g.beginPath(); g.moveTo(X - 3, Y); g.lineTo(X + 4, Y); g.lineTo(X + 2, Y - 8); g.lineTo(X - 1, Y - 8); g.closePath(); g.fill(); // 목 받침
    g.strokeStyle = n % 2 ? '#f4f0e8' : '#e8c860'; g.lineWidth = 1; g.beginPath(); g.moveTo(X - 1.5, Y - 7); g.quadraticCurveTo(X + 0.5, Y - 1, X + 2.5, Y - 7); g.stroke();
    g.fillStyle = ['#d83a5a', '#2a8ad8', '#e8f4ff'][n % 3]; g.fillRect(X, Y - 3, 2, 2);
  };
  const specs = (x: number, y: number, z: number, n: number, lying = false) => {
    const [a, b] = P(x, y, z); const X = Math.round(a), Y = Math.round(b) - (lying ? 0 : 3);
    const fr = ['#1e1e22', '#7a4a2a', '#c9a23e', '#3a5a8a', '#a8a8ac', '#8a2a3a'][n % 6];
    g.strokeStyle = fr; g.lineWidth = 1.2; g.beginPath(); g.ellipse(X - 2, Y, 2, lying ? 1.1 : 1.6, 0, 0, Math.PI * 2); g.ellipse(X + 3, Y, 2, lying ? 1.1 : 1.6, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = fr; g.fillRect(X, Y - 1, 1, 1);
    g.fillStyle = 'rgba(200,230,255,0.45)'; g.fillRect(X - 3, Y - 1, 2, 1); g.fillRect(X + 2, Y - 1, 2, 1);
  };
  const jar = (x: number, y: number, z: number, n: number, lying = false) => { // 유리 병 (초록 잎 · 검은 · 금 뚜껑)
    const [a, b] = P(x, y, z); const X = Math.round(a), Y = Math.round(b), bud = ['#5a8a3a', '#7aa84a', '#4a7a32', '#8aa84a'][n % 4];
    if (lying) { g.fillStyle = '#efe6d2'; g.fillRect(X - 3, Y - 1, 7, 3); g.fillStyle = bud; g.fillRect(X - 2, Y - 1, 2, 2); g.fillRect(X + 1, Y, 2, 1); return; }
    g.fillStyle = 'rgba(220,240,232,0.6)'; g.fillRect(X - 2, Y - 7, 5, 7); g.fillStyle = bud; g.fillRect(X - 1, Y - 5, 3, 4); g.fillStyle = n % 3 ? '#1e1e1e' : '#c9a23e'; g.fillRect(X - 2, Y - 9, 5, 2);
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(X - 2, Y - 6, 1, 3);
  };
  const goodsAt = (x: number, y: number, z: number, n: number, lying: boolean) => (v & 15) === 1 ? (lying ? ring(x, y, z, n) : necklace(x, y, z, n)) : (v & 15) === 2 ? specs(x, y, z, n, lying) : (v & 15) === 3 ? jar(x, y, z, n, lying) : watch(x, y, z, n, lying);

  switch (kind) {
    // ═════════ 시계 · 보석 · 안경 ═════════
    case 'wallcase': {
      // 뒤 벽 유리 진열장: 아래 서랍장 · 벨벳 뒤판 · 유리 선반 셋 위 물건 · 위 조명 띠 · 유리문 · 놋쇠 몰딩
      const k = v & 15, wood = k === 1 ? '#e6d8bc' : k === 2 ? '#eef0f2' : k === 3 ? '#2a2420' : '#3a2418', vel = k === 1 ? '#3a2242' : k === 2 ? '#d6dee4' : k === 3 ? '#121814' : '#1f3a2e';
      const yb = j + 0.08, yf = j + 0.56;
      B3(i, j, i1, yf, 0, 20, wood);
      for (let x = i + 0.08; x < i1 - 0.1; x += 1) { quadY(yf, x + 0.04, x + 0.9, 4, 17, mix(wood, '#ffffff', 0.1)); dot(x + 0.47, yf, 11, '#c9a23e', 2, 1); }
      quadY(yb, i + 0.05, i1 - 0.05, 20, h - 6, vel);
      for (let z = 22; z < h - 8; z += 6) quadY(yb + 0.01, i + 0.05, i1 - 0.05, z, z + 0.6, mix(vel, '#000000', 0.25), 0.5); // 벨벳 결
      quadY(yb + 0.02, i + 0.1, i1 - 0.1, h - 10, h - 8, '#fff2c8'); // 조명 띠
      for (let q = 0; q < 6; q++) quadY(yb + 0.03, i + 0.1, i1 - 0.1, h - 10 - q * 4, h - 10 - (q - 1) * 4, '#ffe8a8', lit(0.06 - q * 0.008));
      const shelves = [27, 38, 49].filter((z) => z < h - 12);
      shelves.forEach((z, row) => {
        top(i + 0.08, yb, i1 - 0.08, yf - 0.04, z, '#d8eef2', 0.5); quadY(yf - 0.04, i + 0.08, i1 - 0.08, z - 1, z, '#a8ccd6');
        for (let x = i + 0.32, n = 0; x < i1 - 0.2; x += 0.42, n++) goodsAt(x, (yb + yf) / 2 + 0.04, z, n + row * 3 + (v >> 4), false);
      });
      quadY(yf, i + 0.06, i1 - 0.06, 20, h - 6, '#d4ecf4', 0.14);
      for (let x = i + 0.3; x < i1 - 0.4; x += 1.6) poly([P(x, yf, 24), P(x + 0.12, yf, 24), P(x + 0.42, yf, h - 9), P(x + 0.3, yf, h - 9)], '#ffffff', 0.18); // 유리 비침
      B3(i, j, i + 0.07, yf, 20, h - 6, wood); B3(i1 - 0.07, j, i1, yf, 20, h - 6, wood);
      for (let x = i + 1; x < i1 - 0.5; x += 1) B3(x - 0.025, yf - 0.05, x + 0.025, yf, 20, h - 6, k === 0 ? '#c9a23e' : mix(wood, '#000000', 0.15));
      box(i - 0.04, j, i1 + 0.04, yf + 0.06, h - 6, h, mix(wood, '#ffffff', 0.15), wood, mix(wood, '#000000', 0.25));
      quadY(yf + 0.06, i - 0.04, i1 + 0.04, h - 7, h - 6, '#c9a23e');
      break;
    }
    case 'vitrine': {
      // 유리 진열대: 나무 몸 · 놋쇠 띠 · 벨벳 바닥에 눕혀 둔 물건 · 유리 상자 · 안 조명 (계산대면 가죽 쟁반과 확대경)
      const k = v & 15, counter = (v & 16) !== 0;
      const wood = k === 1 ? '#efe2c8' : k === 2 ? '#f2f4f6' : k === 3 ? '#2a2420' : '#3a2418', vel = k === 1 ? '#4a2a52' : k === 2 ? '#e2e8ec' : k === 3 ? '#1e2a22' : '#24453a';
      const x0 = i + 0.06, x2 = i1 - 0.06, y0 = j + 0.14, y2 = j1 - 0.14, zt = h - 9;
      B3(x0, y0, x2, y2, 0, zt, wood);
      quadY(y2, x0, x2, 0, 3, mix(wood, '#000000', 0.35)); quadX(x2, y0, y2, 0, 3, mix(wood, '#000000', 0.45));
      for (let x = x0 + 0.1; x < x2 - 0.1; x += 0.5) quadY(y2, x, x + 0.44, 6, zt - 5, mix(wood, '#ffffff', 0.08));
      quadY(y2, x0, x2, zt - 3, zt - 2, '#c9a23e'); quadX(x2, y0, y2, zt - 3, zt - 2, '#c9a23e');
      top(x0 + 0.03, y0 + 0.03, x2 - 0.03, y2 - 0.03, zt + 0.5, vel);
      for (let x = x0 + 0.25, n = 0; x < x2 - 0.15; x += 0.36, n++) for (const yy of [y0 + 0.24, y2 - 0.22]) goodsAt(x + (yy > j + 0.5 ? 0.12 : 0), yy, zt + 1, n * 2 + (yy > j + 0.5 ? 1 : 0), true);
      top(x0 + 0.05, y0 + 0.05, x2 - 0.05, y2 - 0.05, zt + 1, '#fff2c8', lit(0.08));
      quadY(y2, x0, x2, zt, h, '#d8eef4', 0.24); quadX(x2, y0, y2, zt, h, '#d8eef4', 0.16); top(x0, y0, x2, y2, h, '#eaf8fc', 0.16);
      line(P(x0, y2, h), P(x2, y2, h), '#e8d070'); line(P(x2, y0, h), P(x2, y2, h), '#e8d070'); line(P(x2, y2, zt), P(x2, y2, h), '#c9a23e');
      poly([P(x0 + 0.3, y2, zt + 1), P(x0 + 0.42, y2, zt + 1), P(x0 + 0.62, y2, h - 1), P(x0 + 0.5, y2, h - 1)], '#ffffff', 0.35);
      if (counter) {
        top(x2 - 0.9, y0 + 0.2, x2 - 0.2, y2 - 0.2, h + 0.4, '#5a2a1e'); top(x2 - 0.85, y0 + 0.25, x2 - 0.25, y2 - 0.25, h + 0.6, '#1f3a2e'); // 가죽 쟁반
        goodsAt(x2 - 0.55, j + 0.5, h + 1, 4, true);
        disc(x2 - 1.2, j + 0.55, h + 1.5, 2.2, 1.4, '#1e1e22'); dot(x2 - 1.2, j + 0.55, h + 3, '#8ab8d8', 1, 1); // 확대경
      }
      break;
    }
    case 'grandclock': {
      // 왼쪽 벽 앞 괘종시계 (+i 쪽을 본다): 받침 · 몸통의 추 창 · 머리의 문자판 · 위 장식
      const wd = '#5a3420', xa = i + 0.14, xb = i + 0.56, ya = j + 0.22, yb = j1 - 0.22, yc = (ya + yb) / 2;
      B3(xa - 0.04, ya - 0.05, xb + 0.04, yb + 0.05, 0, 8, mix(wd, '#000000', 0.25));
      B3(xa, ya + 0.06, xb, yb - 0.06, 8, h - 26, wd);
      quadX(xb + 0.005, ya + 0.14, yb - 0.14, 14, h - 32, '#1e120a');
      line(P(xb + 0.01, yc, h - 34), P(xb + 0.01, yc + 0.03, 24), '#c9a23e', 1);
      ringX(xb + 0.012, yc + 0.03, 22, 0.1, 5, '#e8c860');
      quadX(xb + 0.014, ya + 0.15, yb - 0.15, 14, h - 32, '#cfe6ee', 0.15);
      B3(xa - 0.05, ya - 0.03, xb + 0.05, yb + 0.03, h - 26, h - 4, wd);
      ringX(xb + 0.055, yc, h - 15, 0.25, 9.5, '#c9a23e'); ringX(xb + 0.06, yc, h - 15, 0.21, 8, '#f4efe0');
      for (let n = 0; n < 12; n++) { const t = (n / 12) * Math.PI * 2; const [a, b] = P(xb + 0.06, yc + Math.cos(t) * 0.17, h - 15 + Math.sin(t) * 6.6); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(a), Math.round(b), 1, 1); }
      line(P(xb + 0.06, yc, h - 15), P(xb + 0.06, yc - 0.02, h - 10), '#1e1e1e', 1); line(P(xb + 0.06, yc, h - 15), P(xb + 0.06, yc + 0.12, h - 14), '#1e1e1e', 1);
      box(xa - 0.08, ya - 0.06, xb + 0.08, yb + 0.06, h - 4, h, '#6a4028', mix(wd, '#000000', 0.1), mix(wd, '#000000', 0.3));
      for (const yy of [ya, yb]) disc(xb + 0.08, yy, h + 3, 1.5, 1.5, '#c9a23e');
      disc(xb, yc, h + 6, 2, 2, '#c9a23e');
      break;
    }
    case 'watchbench': {
      // 왼쪽 벽 수리 작업대 (+i): 서랍 기둥 둘 · 두꺼운 상판 · 초록 융 · 뜯은 무브먼트 · 핀셋 · 확대경 · 팔 달린 작업등
      const wd = '#6a4428', xa = i + 0.06, xb = i1 - 0.22, ya = j + 0.06, yb = j1 - 0.06, zt = h - 3;
      for (const [p0, p1] of [[ya, ya + 0.46], [yb - 0.46, yb]]) { B3(xa, p0, xb, p1, 0, zt, wd); for (let z = 4; z < zt - 3; z += 5) quadX(xb + 0.003, p0 + 0.05, p1 - 0.05, z, z + 4, mix(wd, '#ffffff', 0.12)); for (let z = 6; z < zt - 3; z += 5) dot(xb + 0.004, (p0 + p1) / 2, z, '#c9a23e'); }
      box(xa - 0.03, ya - 0.03, xb + 0.04, yb + 0.03, zt, h, '#8a5a36', '#6a4428', '#4e3018');
      B3(xa, ya, xa + 0.12, yb, h, h + 16, wd); for (let y = ya + 0.08; y < yb - 0.1; y += 0.22) quadX(xa + 0.122, y, y + 0.18, h + 3, h + 13, mix(wd, '#ffffff', 0.15)); // 뒤 서랍 선반
      top(xa + 0.16, ya + 0.22, xb - 0.06, yb - 0.22, h + 0.3, '#2e6a48');
      { const [a, b] = P(xa + 0.45, j + 0.48, h + 0.5); g.fillStyle = '#c8ccd0'; g.beginPath(); g.ellipse(a, b, 4, 2.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8c860'; g.beginPath(); g.ellipse(a, b, 2.4, 1.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d83a3a'; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 1, 1); g.fillRect(Math.round(a) + 1, Math.round(b), 1, 1); }
      line(P(xa + 0.3, j + 0.82, h + 0.6), P(xa + 0.6, j + 0.95, h + 0.6), '#d8dce0', 1); line(P(xa + 0.32, j + 1.1, h + 0.6), P(xa + 0.62, j + 1.2, h + 0.6), '#d8dce0', 1);
      disc(xa + 0.5, j + 1.35, h + 1.5, 1.8, 1.2, '#1e1e22');
      for (let n = 0; n < 5; n++) dot(xa + 0.3 + (n % 3) * 0.08, j + 0.3 + n * 0.05, h + 0.6, ['#e8c860', '#c8ccd0', '#d83a3a'][n % 3]);
      // 작업등: 받침 → 위로 → 융 쪽으로 꺾인 갓, 빛 원뿔
      const base = P(xa + 0.2, yb - 0.3, h), knee = P(xa + 0.2, yb - 0.3, h + 26), head = P(xa + 0.55, yb - 0.55, h + 22);
      line(base, knee, '#2a2a2e', 1.5); line(knee, head, '#2a2a2e', 1.5);
      { const [a, b] = head; g.fillStyle = '#2e5a46'; g.beginPath(); g.moveTo(a - 4, b + 1); g.lineTo(a + 4, b + 1); g.lineTo(a + 2, b - 3); g.lineTo(a - 2, b - 3); g.closePath(); g.fill(); }
      poly([P(xa + 0.45, yb - 0.6, h + 21), P(xa + 0.65, yb - 0.5, h + 21), P(xb - 0.05, yb - 0.25, h + 0.5), P(xa + 0.2, yb - 0.95, h + 0.5)], '#fff2c0', lit(0.18));
      break;
    }
    case 'jbust': {
      // 보석 흉상: 상아빛 기둥 받침 · 자줏빛 벨벳 목 · 진주 목걸이와 붉은 보석 · 유리 종
      const cx = i + 0.5, cy = j + 0.5, zt = h - 20;
      B3(cx - 0.22, cy - 0.22, cx + 0.22, cy + 0.22, 0, zt, '#efe6d6'); box(cx - 0.27, cy - 0.27, cx + 0.27, cy + 0.27, zt, zt + 2, '#f8f2e6', '#e0d6c4', '#c8bca8');
      quadY(cy + 0.22, cx - 0.22, cx + 0.22, 3, 5, '#c9a23e'); quadX(cx + 0.22, cy - 0.22, cy + 0.22, 3, 5, '#c9a23e');
      const [a, b] = P(cx, cy, zt + 2); const X = Math.round(a), Y = Math.round(b);
      g.fillStyle = '#3a2242'; g.beginPath(); g.moveTo(X - 7, Y); g.lineTo(X + 7, Y); g.lineTo(X + 4, Y - 10); g.lineTo(X + 2, Y - 13); g.lineTo(X + 2, Y - 17); g.lineTo(X - 2, Y - 17); g.lineTo(X - 2, Y - 13); g.lineTo(X - 4, Y - 10); g.closePath(); g.fill();
      g.fillStyle = '#4a2c54'; g.fillRect(X - 1, Y - 17, 2, 9);
      for (let n = 0; n <= 10; n++) { const t = n / 10; const px = X - 4 + t * 8, py = Y - 11 + Math.sin(t * Math.PI) * 5; g.fillStyle = '#f6f2ea'; g.fillRect(Math.round(px), Math.round(py), 1, 1); }
      g.fillStyle = '#d83a5a'; g.fillRect(X - 1, Y - 5, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(X - 1, Y - 5, 1, 1);
      g.fillStyle = 'rgba(220,240,250,0.18)'; g.beginPath(); g.ellipse(X, Y - 9, 9, 11, 0, Math.PI, 0); g.lineTo(X + 9, Y); g.lineTo(X - 9, Y); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, Y - 9, 9, 11, 0, Math.PI, Math.PI * 1.4); g.stroke();
      break;
    }
    case 'eyetest': {
      // 안경점 검안 의자 · 굴절 검사기(검은 몸 · 둥근 렌즈 둘)가 팔에 매달려 있다
      const cx = i + 0.5, cy = j + 0.55;
      B3(cx - 0.12, cy - 0.12, cx + 0.12, cy + 0.12, 0, 10, '#3a3e44');
      box(cx - 0.3, cy - 0.26, cx + 0.3, cy + 0.26, 10, 14, '#8a2a3a', '#6a1e2a', '#52161e');
      B3(cx - 0.3, cy - 0.3, cx - 0.18, cy + 0.26, 14, 34, '#7a2432');
      B3(cx + 0.3, cy - 0.3, cx + 0.36, cy - 0.22, 0, h + 10, '#d8dce0');
      line(P(cx + 0.33, cy - 0.26, h + 10), P(cx - 0.05, cy - 0.05, h + 10), '#c8ccd0', 2);
      const [a, b] = P(cx - 0.05, cy - 0.05, h + 4); const X = Math.round(a), Y = Math.round(b);
      g.fillStyle = '#1e1e22'; g.fillRect(X - 7, Y - 4, 14, 7); g.fillStyle = '#3a3a40'; g.fillRect(X - 7, Y - 4, 14, 1);
      for (const ox of [-4, 4]) { g.fillStyle = '#5a6a7a'; g.beginPath(); g.arc(X + ox, Y, 2.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a8d0e8'; g.beginPath(); g.arc(X + ox, Y, 1.4, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'vchair': {
      // 벨벳 안락의자 (손님용): 낮은 방석 · 둥근 팔걸이 · 등받이
      const col = v === 1 ? '#6a2a3e' : '#2e4a3e', x0 = i + 0.16, x2 = i1 - 0.16, y0 = j + 0.16, y2 = j1 - 0.16;
      for (const [x, y] of [[x0 + 0.04, y2 - 0.08], [x2 - 0.08, y2 - 0.08], [x2 - 0.08, y0 + 0.04]] as const) B3(x, y, x + 0.04, y + 0.04, 0, 4, '#2a1a10');
      B3(x0, y0, x2, y2, 4, 11, col); box(x0 + 0.04, y0 + 0.04, x2 - 0.04, y2 - 0.04, 11, 13, mix(col, '#ffffff', 0.2), col, mix(col, '#000000', 0.2));
      B3(x0, y0, x0 + 0.16, y2, 11, h, mix(col, '#000000', 0.1));
      B3(x0, y0, x2, y0 + 0.14, 11, h - 4, mix(col, '#000000', 0.05)); B3(x0, y2 - 0.14, x2, y2, 11, h - 4, mix(col, '#000000', 0.05));
      for (let y = y0 + 0.25; y < y2 - 0.1; y += 0.2) dot(x0 + 0.165, y, h - 6, '#c9a23e');
      break;
    }
    // ═════════ 양복점 · 옷 가게 ═════════
    case 'fabricwall': {
      // 뒤 벽 원단 칸장: 아래 서랍 · 칸마다 세워 꽂은 원단 두루마리(네이비 · 차콜 · 회색 · 갈색 · 줄무늬)
      const wd = '#6a4428', yb = j + 0.06, yf = j + 0.6;
      B3(i, j, i1, yf, 0, 16, wd);
      for (let x = i + 0.06; x < i1 - 0.1; x += 0.5) { quadY(yf, x + 0.03, x + 0.45, 3, 13, mix(wd, '#ffffff', 0.12)); dot(x + 0.23, yf, 8, '#c9a23e', 2, 1); }
      quadY(yb, i, i1, 16, h, mix(wd, '#000000', 0.45));
      const rows: [number, number][] = [[17, 31], [33, 47], [49, h - 4]];
      rows.forEach(([z0, z1], row) => {
        let x = i + 0.08, n = row * 5;
        while (x < i1 - 0.12) {
          const col = SUITS[(n * 5 + row) % SUITS.length], wd2 = 0.15 + (n % 3) * 0.02;
          B3(x, yb + 0.04, Math.min(x + wd2, i1 - 0.08), yf - 0.08 - (n % 2) * 0.05, z0, z1 - 1 - (n % 3), col);
          if (n % 4 === 1) for (let q = 0; q < 3; q++) quadY(yf - 0.08 - (n % 2) * 0.05, x + 0.03 + q * 0.045, x + 0.04 + q * 0.045, z0 + 1, z1 - 2, '#d8d4cc', 0.55); // 줄무늬
          quadY(yf - 0.08 - (n % 2) * 0.05, x + 0.01, Math.min(x + wd2, i1 - 0.08) - 0.01, z1 - 4 - (n % 3), z1 - 3 - (n % 3), mix(col, '#ffffff', 0.25)); // 결
          x += wd2 + 0.02; n++;
        }
        B3(i, yb, i1, yf, z1 - 1, z1, wd);
      });
      B3(i, j, i + 0.06, yf, 16, h, wd); B3(i1 - 0.06, j, i1, yf, 16, h, wd);
      for (let x = i + 1.5; x < i1 - 0.5; x += 1.5) B3(x - 0.03, yb, x + 0.03, yf, 16, h, wd);
      box(i - 0.03, j, i1 + 0.03, yf + 0.04, h, h + 4, mix(wd, '#ffffff', 0.15), wd, mix(wd, '#000000', 0.25));
      break;
    }
    case 'cuttable': {
      // 재단 탁자: 펼친 네이비 원단(분필 선) · 종이 패턴 · 큰 가위 · 노란 줄자 · 빨간 바늘꽂이
      const wd = '#7a5232', x0 = i + 0.04, x2 = i1 - 0.04, y0 = j + 0.1, y2 = j1 - 0.1;
      for (const [x, y] of [[x0 + 0.04, y0 + 0.04], [x2 - 0.12, y0 + 0.04], [x0 + 0.04, y2 - 0.12], [x2 - 0.12, y2 - 0.12]] as const) B3(x, y, x + 0.08, y + 0.08, 0, h - 4, mix(wd, '#000000', 0.2));
      B3(x0 + 0.06, y0 + 0.06, x2 - 0.06, y2 - 0.06, 6, 9, mix(wd, '#000000', 0.15)); // 아래 선반
      for (let x = x0 + 0.2; x < x2 - 0.3; x += 0.4) B3(x, y0 + 0.15, x + 0.3, y2 - 0.15, 9, 12 + ((x * 7) % 3), SUITS[Math.floor(x * 3) % SUITS.length]);
      box(x0, y0, x2, y2, h - 4, h, '#a8784a', wd, mix(wd, '#000000', 0.25));
      const fx2 = x2 - 0.6;
      top(x0 + 0.12, y0 + 0.08, fx2, y2 - 0.04, h + 0.4, '#26304a'); quadY(y2 - 0.04, x0 + 0.12, fx2, h - 9, h + 0.4, '#1e2840');
      line(P(x0 + 0.4, y0 + 0.2, h + 0.5), P(x0 + 0.8, y2 - 0.2, h + 0.5), '#e8e4dc', 1); line(P(x0 + 0.8, y0 + 0.2, h + 0.5), P(x0 + 1.4, y0 + 0.5, h + 0.5), '#e8e4dc', 1);
      poly([P(x0 + 1.5, y0 + 0.18, h + 0.6), P(x0 + 1.95, y0 + 0.2, h + 0.6), P(x0 + 1.9, y2 - 0.25, h + 0.6), P(x0 + 1.45, y2 - 0.2, h + 0.6)], '#e8d8b0');
      line(P(x0 + 1.55, y0 + 0.3, h + 0.7), P(x0 + 1.85, y0 + 0.32, h + 0.7), '#b8a070', 1);
      { const [a, b] = P(x2 - 0.35, j + 0.4, h + 0.6); const X = Math.round(a), Y = Math.round(b); g.strokeStyle = '#2a2a2e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X - 6, Y + 2); g.lineTo(X + 2, Y - 1); g.moveTo(X - 6, Y - 1); g.lineTo(X + 2, Y + 1); g.stroke(); g.beginPath(); g.arc(X + 3, Y - 2, 1.6, 0, Math.PI * 2); g.arc(X + 3, Y + 2, 1.6, 0, Math.PI * 2); g.stroke(); }
      { const pts: Pt[] = []; for (let n = 0; n <= 24; n++) { const t = n / 24; pts.push(P(x2 - 0.5 + Math.sin(t * 9) * 0.1, y0 + 0.2 + t * 0.6, h + 0.8)); } g.strokeStyle = '#f2c84a'; g.lineWidth = 1.4; g.beginPath(); pts.forEach(([a, b], n) => (n ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); }
      disc(x2 - 0.2, y2 - 0.25, h + 2, 2.6, 2, '#c8283a'); dot(x2 - 0.2, y2 - 0.25, h + 4, '#e8e8e8'); dot(x2 - 0.24, y2 - 0.28, h + 3, '#e8e8e8');
      break;
    }
    case 'dressform': {
      // 마네킹 몸통 (세 발 받침 · 기둥): 0 = 시침질한 회색 재킷(흰 실 · 핀) · 1 = 다 지은 네이비 정장 · 2 = 옷 가게 원피스
      const [a, b] = P(i + 0.5, j + 0.5, 0); const X = Math.round(a), Y = Math.round(b);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(X, Y, 8, 3.5, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#3a2a1e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X - 6, Y + 1); g.lineTo(X, Y - 3); g.lineTo(X + 6, Y + 1); g.moveTo(X, Y - 3); g.lineTo(X, Y + 3); g.stroke();
      g.fillStyle = '#c9a23e'; g.fillRect(X - 1, Y - h + 26, 2, h - 29);
      const T = Y - h; // 꼭대기
      const body = v === 0 ? '#8a8e94' : v === 1 ? '#232c44' : ['#c8384a', '#2a7a8a', '#e8b84a', '#5a3a8a'][Math.abs(c.i * 3 + c.j) % 4];
      // 몸통 (어깨 → 허리 → 엉덩이)
      g.fillStyle = v === 2 ? '#efe6da' : '#e8e0cc'; g.fillRect(X - 1, T + 1, 3, 4); g.fillStyle = '#7a5232'; g.fillRect(X - 1, T, 3, 2); // 목 · 나무 머리
      g.fillStyle = body; g.beginPath(); g.moveTo(X - 8, T + 6); g.lineTo(X + 8, T + 6); g.lineTo(X + 7, T + 13); g.lineTo(X + 5, T + 20); g.lineTo(X + 6, T + 26); g.lineTo(X - 6, T + 26); g.lineTo(X - 5, T + 20); g.lineTo(X - 7, T + 13); g.closePath(); g.fill();
      g.fillStyle = mix(body, '#000000', 0.25); g.fillRect(X + 4, T + 7, 3, 18); // 그늘 쪽
      if (v === 2) { // 원피스: 허리띠 · 치마 퍼짐
        g.fillStyle = mix(body, '#000000', 0.3); g.fillRect(X - 5, T + 18, 11, 2);
        g.fillStyle = body; g.beginPath(); g.moveTo(X - 6, T + 26); g.lineTo(X + 6, T + 26); g.lineTo(X + 8, T + 31); g.lineTo(X - 8, T + 31); g.closePath(); g.fill();
        g.fillStyle = '#efe6da'; g.fillRect(X - 2, T + 6, 5, 3);
      } else {
        g.fillStyle = '#f2f0ea'; g.beginPath(); g.moveTo(X - 2, T + 6); g.lineTo(X + 2, T + 6); g.lineTo(X, T + 14); g.closePath(); g.fill(); // 셔츠
        g.fillStyle = mix(body, '#ffffff', 0.15); g.beginPath(); g.moveTo(X - 4, T + 6); g.lineTo(X - 2, T + 6); g.lineTo(X, T + 15); g.lineTo(X - 2, T + 13); g.closePath(); g.fill(); g.beginPath(); g.moveTo(X + 4, T + 6); g.lineTo(X + 2, T + 6); g.lineTo(X, T + 15); g.lineTo(X + 2, T + 13); g.closePath(); g.fill(); // 깃
        if (v === 1) { g.fillStyle = '#8a1e2a'; g.fillRect(X, T + 7, 1, 7); g.fillStyle = '#e8e4dc'; g.fillRect(X - 6, T + 8, 2, 1); } // 넥타이 · 행커치프
        g.fillStyle = v === 1 ? '#c9a23e' : '#2a2a2a'; g.fillRect(X, T + 17, 1, 1); g.fillRect(X, T + 21, 1, 1);
        if (v === 0) { g.fillStyle = '#f8f8f2'; for (let q = 0; q < 6; q++) { g.fillRect(X - 6 + q, T + 10 + q * 2, 1, 1); g.fillRect(X + 5, T + 9 + q * 3, 1, 1); } g.fillStyle = '#d8d8e0'; g.fillRect(X - 7, T + 6, 1, 1); g.fillRect(X + 7, T + 7, 1, 1); g.fillRect(X - 3, T + 22, 1, 1); } // 시침질 · 핀
      }
      break;
    }
    case 'sewing': {
      // 재봉틀 탁자: 무쇠 다리 · 나무 상판 · 검은 재봉틀(금빛 무늬) · 실패 · 바느질 중인 천
      const x0 = i + 0.1, x2 = i1 - 0.1, y0 = j + 0.15, y2 = j1 - 0.15;
      for (const x of [x0 + 0.04, x2 - 0.1]) { B3(x, y0 + 0.05, x + 0.06, y2 - 0.05, 0, h - 3, '#2a2a2e'); line(P(x + 0.03, y0 + 0.1, 3), P(x + 0.03, y2 - 0.1, h - 8), '#3a3a3e', 1); }
      box(x0, y0, x2, y2, h - 3, h, '#8a5a36', '#6a4428', '#4e3018');
      const zb = h;
      B3(x0 + 0.15, y0 + 0.15, x2 - 0.15, y2 - 0.2, zb, zb + 3, '#1e1e22');
      B3(x2 - 0.35, y0 + 0.25, x2 - 0.18, y2 - 0.3, zb + 3, zb + 15, '#1e1e22');
      B3(x0 + 0.2, y0 + 0.25, x2 - 0.18, y2 - 0.3, zb + 12, zb + 16, '#26262a');
      B3(x0 + 0.2, y0 + 0.28, x0 + 0.34, y2 - 0.33, zb + 6, zb + 12, '#1e1e22');
      quadY(y2 - 0.3, x0 + 0.4, x2 - 0.4, zb + 13, zb + 14, '#c9a23e'); dot(x2 - 0.3, y2 - 0.3, zb + 9, '#c9a23e', 2, 2);
      B3(x0 + 0.5, y0 + 0.4, x0 + 0.58, y0 + 0.48, zb + 16, zb + 21, '#c8283a'); // 실패
      top(x0 + 0.1, y0 + 0.2, x0 + 0.5, y2 - 0.1, zb + 0.5, '#e8dcc4'); line(P(x0 + 0.27, y0 + 0.3, zb + 3), P(x0 + 0.27, y0 + 0.3, zb + 6), '#d8d8d8', 1);
      break;
    }
    case 'suitrack': {
      // 왼쪽 벽 정장 옷걸이 (+i): 기둥 둘 · 가로대 · 어깨부터 걸린 재킷이 겹겹이
      const xr = i + 0.45, ya = j + 0.1, yb = j1 - 0.1;
      for (const y of [ya, yb]) B3(xr - 0.04, y - 0.04, xr + 0.04, y + 0.04, 0, h, '#8a8a8e');
      line(P(xr, ya, h - 1), P(xr, yb, h - 1), '#c8c8cc', 2);
      let n = 0;
      for (let y = ya + 0.12; y < yb - 0.1; y += 0.16, n++) {
        const col = SUITS[(n * 3 + Math.floor(c.j)) % SUITS.length], zt = h - 3, zb = h - 38 - (n % 3) * 4;
        poly([P(xr - 0.28, y, zt - 4), P(xr - 0.08, y, zt), P(xr + 0.08, y, zt), P(xr + 0.28, y, zt - 4), P(xr + 0.28, y, zb), P(xr - 0.28, y, zb)], col);
        poly([P(xr + 0.28, y, zt - 4), P(xr + 0.28, y + 0.03, zt - 4), P(xr + 0.28, y + 0.03, zb), P(xr + 0.28, y, zb)], mix(col, '#000000', 0.3));
        line(P(xr - 0.06, y, zt), P(xr, y, zt - 14), mix(col, '#ffffff', 0.25), 1);
        line(P(xr, y, zt + 1), P(xr, y, zt + 3), '#8a8a8e', 1);
      }
      break;
    }
    case 'wallrack': {
      // 벽 옷걸이 (뒤 벽: i를 따라 · 왼쪽 벽: j를 따라): 위 선반의 개어 둔 옷 · 가방 / 가로대에 걸린 옷 (색색)
      const alongI = w >= d, L0 = alongI ? w : d;
      const at = (u: number, s: number, z: number) => alongI ? P(i + u, j + s, z) : P(i + s, j + u, z);
      const R = (u0: number, u1: number, s0: number, s1: number, z0: number, z1: number, col: string) => alongI ? B3(i + u0, j + s0, i + u1, j + s1, z0, z1, col) : B3(i + s0, j + u0, i + s1, j + u1, z0, z1, col);
      const wallFace = (u0: number, u1: number, z0: number, z1: number, col: string, a = 1) => alongI ? quadY(j + 0.04, i + u0, i + u1, z0, z1, col, a) : quadX(i + 0.04, j + u0, j + u1, z0, z1, col, a);
      wallFace(0.05, L0 - 0.05, 0, h, '#e8e2da', 0.6);
      R(0.05, L0 - 0.05, 0.05, 0.5, h - 5, h - 3, '#f2efe8'); // 위 선반
      for (let u = 0.2, n = 0; u < L0 - 0.3; u += 0.42, n++) {
        if (v === 1 && n % 2) { R(u, u + 0.3, 0.12, 0.4, h - 3, h + 5, ['#5a3420', '#1e1e22', '#c8a070'][n % 3]); continue; } // 가방
        for (let s = 0; s < 3; s++) R(u, u + 0.32, 0.12, 0.42, h - 3 + s * 2, h - 1 + s * 2, GOODS[(n * 3 + s) % GOODS.length]);
      }
      const zr = h - 14;
      line(at(0.08, 0.36, zr), at(L0 - 0.08, 0.36, zr), '#9a9aa0', 2);
      for (const u of [0.08, L0 - 0.08]) line(at(u, 0.04, zr), at(u, 0.36, zr), '#9a9aa0', 1.5);
      let n = 0;
      for (let u = 0.18; u < L0 - 0.15; u += 0.13, n++) {
        const col = GOODS[(n * 7 + Math.floor(c.i + c.j)) % GOODS.length], long = n % 3 === 0;
        const zb = zr - (long ? 34 : 22);
        const pts = [at(u, 0.08, zr - 2), at(u, 0.64, zr - 2), at(u, 0.66, zb), at(u, 0.06, zb)];
        poly(pts, col); poly([at(u, 0.64, zr - 2), at(u + 0.02, 0.64, zr - 2), at(u + 0.02, 0.66, zb), at(u, 0.66, zb)], mix(col, '#000000', 0.3));
        line(at(u, 0.36, zr), at(u, 0.36, zr - 2), '#6a6a70', 1);
      }
      if (v === 1) for (let u = 0.25, k = 0; u < L0 - 0.3; u += 0.5, k++) R(u, u + 0.28, 0.2, 0.55, 0, 6, ['#1e1e22', '#8a2a2a', '#c8a070', '#f2f0ea'][k % 4]); // 아래 구두
      break;
    }
    case 'fitting': {
      // 탈의실: 나무 틀 · 반쯤 걷힌 커튼(주름) · 안의 거울
      const x0 = i + 0.06, x2 = i1 - 0.06, y0 = j + 0.06, y2 = j1 - 0.06, wd = '#3a3a3e';
      quadY(y0 + 0.02, x0, x2, 0, h - 4, '#e8e2da'); quadX(x0 + 0.02, y0, y2, 0, h - 4, '#efe9e2');
      quadY(y0 + 0.03, x0 + 0.2, x2 - 0.2, 10, h - 14, '#b8d0dc'); // 거울
      for (const [x, y] of [[x0, y2], [x2, y2], [x2, y0]] as const) B3(x - 0.03, y - 0.03, x + 0.03, y + 0.03, 0, h, wd);
      box(x0 - 0.03, y0 - 0.03, x2 + 0.03, y2 + 0.03, h - 3, h, '#4a4a4e', wd, '#2a2a2e');
      line(P(x0, y2 - 0.02, h - 5), P(x2, y2 - 0.02, h - 5), '#9a9aa0', 1);
      const cur = v === 1 ? '#8a2a3a' : '#c8b8a0';
      for (let x = x0 + 0.02, n = 0; x < x0 + (x2 - x0) * 0.62; x += 0.08, n++) quadY(y2 - 0.02, x, x + 0.08, 2, h - 5, n % 2 ? cur : mix(cur, '#000000', 0.18));
      for (let y = y0 + 0.02, n = 0; y < y2; y += 0.08, n++) quadX(x2 - 0.02, y, y + 0.08, 2, h - 5, n % 2 ? mix(cur, '#000000', 0.1) : mix(cur, '#000000', 0.28));
      break;
    }
    // ═════════ 전자 · 휴대폰 · 컴퓨터 ═════════
    case 'phonewall': {
      // 뒤 벽 액세서리 벽: 흰 판 · 걸이에 걸린 포장(케이스 · 이어폰 · 충전선) · 위 불 켜진 띠 · 아래 서랍
      const yb = j + 0.05, yf = j + 0.45;
      B3(i, j, i1, yf, 0, 14, '#e8eaee');
      for (let x = i + 0.06; x < i1 - 0.1; x += 1) quadY(yf, x + 0.03, x + 0.95, 3, 11, '#f4f5f7');
      quadY(yb, i, i1, 14, h - 8, '#f6f7f9');
      for (let z = 18, row = 0; z < h - 16; z += 11, row++) for (let x = i + 0.18, n = 0; x < i1 - 0.2; x += 0.3, n++) {
        const k = n + row * 3, col = GOODS[(k * 3) % GOODS.length];
        line(P(x + 0.1, yb, z + 9), P(x + 0.1, yb + 0.12, z + 9), '#9aa0a8', 1);
        quadY(yb + 0.12, x, x + 0.22, z, z + 8.5, '#ffffff'); quadY(yb + 0.121, x + 0.02, x + 0.2, z + 6, z + 8, col);
        if (k % 3 === 0) quadY(yb + 0.122, x + 0.05, x + 0.17, z + 1, z + 5, mix(col, '#ffffff', 0.4)); // 투명 창 속 물건
        else if (k % 3 === 1) { const [a, b] = P(x + 0.11, yb + 0.122, z + 3.5); g.strokeStyle = '#2a2a2e'; g.lineWidth = 1; g.beginPath(); g.arc(a, b, 2, Math.PI, 0); g.stroke(); }
        else { const [a, b] = P(x + 0.11, yb + 0.122, z + 3); g.strokeStyle = '#e8e8ec'; g.lineWidth = 1; g.beginPath(); g.ellipse(a, b, 2.4, 1.6, 0, 0, Math.PI * 2); g.stroke(); }
      }
      quadY(yb + 0.01, i, i1, h - 8, h, c.info.trim); quadY(yb + 0.02, i + 0.1, i1 - 0.1, h - 6, h - 2, '#ffffff', lit(0.5));
      B3(i, j, i + 0.05, yf, 14, h, '#d8dce2'); B3(i1 - 0.05, j, i1, yf, 14, h, '#d8dce2');
      break;
    }
    case 'phonetable': {
      // 체험 탁자: 밝은 나무 상판 · 받침 위 휴대폰(불 켜진 화면) · 태블릿 / v=1 노트북 · 도난 방지 줄
      const x0 = i + 0.05, x2 = i1 - 0.05, y0 = j + 0.15, y2 = j1 - 0.15;
      B3(x0 + 0.15, y0 + 0.15, x2 - 0.15, y2 - 0.15, 0, h - 3, '#e8eaec');
      box(x0, y0, x2, y2, h - 3, h, '#d8c09a', '#c0a682', '#a08866');
      const scr = (n: number) => ['#3a6ad8', '#e85a8a', '#2aa8a8', '#f2a83a', '#6a4ad8'][n % 5];
      for (let x = x0 + 0.3, n = 0; x < x2 - 0.2; x += v === 1 ? 0.7 : 0.45, n++) {
        const y = j + 0.5;
        line(P(x, y + 0.1, h), P(x - 0.05, y2 - 0.02, h - 1), '#6a6a70', 1);
        if (v === 1) { // 노트북: 바닥판 · 세운 화면
          top(x - 0.2, y - 0.05, x + 0.2, y + 0.22, h + 0.5, '#b8bcc4');
          poly([P(x - 0.2, y - 0.05, h + 0.5), P(x + 0.2, y - 0.05, h + 0.5), P(x + 0.2, y - 0.1, h + 11), P(x - 0.2, y - 0.1, h + 11)], '#2a2a30');
          poly([P(x - 0.18, y - 0.052, h + 1.5), P(x + 0.18, y - 0.052, h + 1.5), P(x + 0.18, y - 0.098, h + 10), P(x - 0.18, y - 0.098, h + 10)], scr(n));
          poly([P(x - 0.18, y - 0.052, h + 1.5), P(x - 0.05, y - 0.052, h + 1.5), P(x + 0.05, y - 0.098, h + 10), P(x - 0.08, y - 0.098, h + 10)], '#ffffff', 0.2);
        } else if (n % 3 === 2) { // 태블릿
          poly([P(x - 0.14, y, h + 1), P(x + 0.14, y, h + 1), P(x + 0.14, y - 0.06, h + 9), P(x - 0.14, y - 0.06, h + 9)], '#1e1e22');
          poly([P(x - 0.12, y - 0.003, h + 1.8), P(x + 0.12, y - 0.003, h + 1.8), P(x + 0.12, y - 0.057, h + 8.2), P(x - 0.12, y - 0.057, h + 8.2)], scr(n));
        } else { // 휴대폰 받침
          B3(x - 0.04, y - 0.02, x + 0.04, y + 0.06, h, h + 2, '#c8ccd2');
          poly([P(x - 0.06, y, h + 2), P(x + 0.06, y, h + 2), P(x + 0.06, y - 0.04, h + 11), P(x - 0.06, y - 0.04, h + 11)], '#1e1e22');
          poly([P(x - 0.05, y - 0.002, h + 2.8), P(x + 0.05, y - 0.002, h + 2.8), P(x + 0.05, y - 0.038, h + 10.2), P(x - 0.05, y - 0.038, h + 10.2)], scr(n));
        }
        glow(x, y, h + 6, 7, 'rgba(160,200,255,A)', lit(0.12));
      }
      break;
    }
    case 'tower': {
      // 유리 진열탑: 불 켜진 칸마다 헤드폰 · 스마트워치 · 카메라
      const x0 = i + 0.2, x2 = i1 - 0.2, y0 = j + 0.2, y2 = j1 - 0.2;
      B3(x0, y0, x2, y2, 0, 10, '#2a2a30'); box(x0, y0, x2, y2, h - 4, h, '#3a3a40', '#2a2a30', '#1e1e24');
      for (let z = 12, n = 0; z < h - 8; z += 11, n++) {
        top(x0 + 0.02, y0 + 0.02, x2 - 0.02, y2 - 0.02, z, '#d8e8ee', 0.6);
        const [a, b] = P((x0 + x2) / 2, (y0 + y2) / 2, z); const X = Math.round(a), Y = Math.round(b);
        if (n % 3 === 0) { g.strokeStyle = '#1e1e22'; g.lineWidth = 1.5; g.beginPath(); g.arc(X, Y - 4, 3.5, Math.PI, 0); g.stroke(); g.fillStyle = '#1e1e22'; g.fillRect(X - 5, Y - 4, 2, 4); g.fillRect(X + 3, Y - 4, 2, 4); }
        else if (n % 3 === 1) { g.fillStyle = '#2a2a30'; g.fillRect(X - 1, Y - 7, 3, 7); g.fillStyle = '#1e1e22'; g.fillRect(X - 2, Y - 5, 5, 4); g.fillStyle = '#4ac8d8'; g.fillRect(X - 1, Y - 4, 3, 2); }
        else { g.fillStyle = '#2a2a30'; g.fillRect(X - 4, Y - 5, 8, 5); g.fillStyle = '#5a5a62'; g.beginPath(); g.arc(X + 1, Y - 2.5, 2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9ad0e8'; g.fillRect(X + 1, Y - 3, 1, 1); }
      }
      quadY(y2, x0, x2, 10, h - 4, '#d8eef4', 0.2); quadX(x2, y0, y2, 10, h - 4, '#d8eef4', 0.14);
      line(P(x2, y2, 10), P(x2, y2, h - 4), '#9aa0a8', 1);
      glow((x0 + x2) / 2, (y0 + y2) / 2, h * 0.6, 14, 'rgba(255,250,230,A)', lit(0.1));
      break;
    }
    // ═════════ 125차 분양 사무소 ═════════
    case 'raftmodel': {
      // 311차 과야킬 공항: 갈색 강 위의 물집 모형 — 짙은 받침 · 강물 판(물결) · 통나무 뗏목 · 널벽 집과 함석지붕 · 빨랫줄 · 노란 배 · 부레옥잠
      box(i, j + 0.05, i1, j1 - 0.05, 0, 10, '#3a2e24', '#2c221a', '#221a14'); quadY(j1 - 0.045, i + 0.2, i1 - 0.2, 3, 6, '#c9a23e'); top(i + 0.08, j + 0.13, i1 - 0.08, j1 - 0.13, 10.3, '#857c52'); let sd2 = 11; const q2 = () => ((sd2 = (sd2 * 16807) % 2147483647) / 2147483647);
      for (let q = 0; q < 22; q++) { const x = i + 0.2 + q2() * 2.4, y = j + 0.25 + q2() * 1.4; line(P(x, y, 10.6), P(x + 0.22, y, 10.6), q % 3 ? '#a39a6c' : '#6b6442', 1); }
      for (let q = 0; q < 7; q++) { const y = j + 0.42 + q * 0.17; box(i + 0.45, y, i + 2.2, y + 0.14, 10.5, 14.5, q % 2 ? '#c0a070' : '#b4925e', '#8a6c44', '#7a5e3a'); } for (const x of [i + 0.62, i + 1.32, i + 2.02]) line(P(x, j + 0.42, 15), P(x, j + 1.58, 15), '#5a4630', 2);
      box(i + 0.7, j + 0.5, i + 1.75, j + 1.2, 15, 38, '#d8b070', '#c49a5c', '#a67e46'); for (let q = 1; q < 6; q++) quadY(j + 1.203, i + 0.7, i + 1.75, 15 + q * 3.8, 15.4 + q * 3.8, '#a07c48'); quadY(j + 1.206, i + 1.36, i + 1.6, 15, 31, '#2f6a7a'); quadY(j + 1.206, i + 0.86, i + 1.16, 22, 31, night ? '#ffe6a0' : '#4a6478'); quadX(i + 1.753, j + 0.7, j + 1.0, 22, 31, night ? '#f2d890' : '#3e5668');
      poly([P(i + 0.58, j + 0.38, 47), P(i + 1.9, j + 0.38, 47), P(i + 1.9, j + 1.4, 36), P(i + 0.58, j + 1.4, 36)], '#aab3b1'); for (let q = 1; q < 11; q++) line(P(i + 0.58 + q * 0.12, j + 0.38, 47), P(i + 0.58 + q * 0.12, j + 1.4, 36), '#808a88', 1); poly([P(i + 1.0, j + 0.8, 42.6), P(i + 1.24, j + 0.8, 42.6), P(i + 1.24, j + 1.1, 39.4), P(i + 1.0, j + 1.1, 39.4)], '#a5674a'); poly([P(i + 1.753, j + 0.5, 38), P(i + 1.753, j + 1.2, 38), P(i + 1.753, j + 0.5, 45)], '#a67e46');
      line(P(i + 1.8, j + 1.48, 15), P(i + 1.8, j + 1.48, 34), '#5a4630', 1.5); line(P(i + 2.14, j + 0.5, 15), P(i + 2.14, j + 0.5, 34), '#5a4630', 1.5); line(P(i + 1.8, j + 1.48, 33), P(i + 2.14, j + 0.5, 33), '#e8e4d8', 1); for (let q = 0; q < 3; q++) { const u = 0.25 + q * 0.24, [a, b] = P(i + 1.8 + 0.34 * u, j + 1.48 - 0.98 * u, 33); g.fillStyle = ['#f4f1e8', '#c8302a', '#e8c23a'][q]; g.fillRect(Math.round(a) - 2, Math.round(b), 5, 7); }
      { const pts = [[2.32, 1.62], [2.5, 1.5], [2.86, 0.62], [2.8, 0.44], [2.6, 0.6], [2.26, 1.44]] as const; poly(pts.map(([a, b]) => P(i + a, j + b, 14)), '#e8b52c'); poly(pts.map(([a, b]) => P(i + 2.56 + (a - 2.56) * 0.7, j + 1.03 + (b - 1.03) * 0.78, 14.4)), '#7a5a30'); } for (const [a, b] of [[0.24, 1.6], [0.3, 0.4], [2.3, 0.34]] as const) { const [x, y] = P(i + a, j + b, 11); for (let q = 0; q < 5; q++) { g.fillStyle = '#4e8a3e'; g.beginPath(); g.ellipse(x + (q - 2) * 3, y + (q % 2) * 2, 3, 1.6, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#b08ad8'; g.fillRect(Math.round(x), Math.round(y) - 4, 2, 3); }
      break;
    }
    case 'machrack': {
      // 311차 마체테 걸이: 벽 판자에 가로대 둘 · 날 여섯(손잡이마다 다른 천) · 아래 숫돌과 물통
      box(i, j + 0.05, i1, j + 0.3, 0, h, '#7a5636', '#65452a', '#543820'); for (const z of [22, 42]) quadY(j + 0.31, i + 0.1, i1 - 0.1, z, z + 3, '#4a301c');
      for (let q = 0; q < 6; q++) { const x = i + 0.4 + q * 0.62, a = P(x, j + 0.34, 50), b = P(x + 0.16, j + 0.34, 20); g.strokeStyle = '#c4ccd0'; g.lineWidth = 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = '#f4f8fa'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0] - 1.5, a[1]); g.lineTo(b[0] - 1.5, b[1]); g.stroke(); const e = P(x - 0.03, j + 0.34, 57); g.strokeStyle = ['#c8302a', '#2a6a9a', '#e8b82a', '#2f8a4a', '#1a1a1e', '#8a5a34'][q]; g.lineWidth = 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(e[0], e[1]); g.stroke(); }
      box(i + 0.3, j + 0.35, i + 1.1, j1 - 0.15, 0, 9, '#8a8e90', '#74787a', '#626668'); box(i1 - 0.9, j + 0.4, i1 - 0.4, j1 - 0.15, 0, 11, '#3a7ab8', '#2e6296', '#265280');
      break;
    }
    case 'canepost': {
      // 311차 베기 연습: 나무 밑동에 세워 묶은 사탕수수 다발 (하나는 허리가 잘렸다)
      const cx = (i + i1) / 2, cy = (j + j1) / 2; box(cx - 0.3, cy - 0.3, cx + 0.3, cy + 0.3, 0, 8, '#8a6238', '#6e4c2a', '#5a3c20'); const cut = (c.v ?? 0) % 3 === 1, H = cut ? h * 0.55 : h;
      for (let q = 0; q < 7; q++) { const x = cx - 0.18 + (q % 4) * 0.12, y = cy - 0.1 + Math.floor(q / 4) * 0.16, a = P(x, y, 8), b = P(x + (q - 3) * 0.015, y, H + (cut ? 0 : (q * 5) % 9)); g.strokeStyle = q % 2 ? '#8aa64a' : '#a4b85a'; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); for (let z = 16; z < H - 2; z += 9) { const [n0, n1] = P(x, y, z); g.fillStyle = '#6a7a34'; g.fillRect(Math.round(n0) - 2, Math.round(n1), 4, 1); } if (!cut) { g.strokeStyle = '#5a8a3a'; g.lineWidth = 1.5; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(b[0] + d * 6, b[1] - 12, b[0] + d * 12, b[1] - 4); g.stroke(); } } }
      for (const z of [20, cut ? 26 : 36]) { const [a, b] = P(cx, cy + 0.12, z); g.fillStyle = '#c8b48a'; g.fillRect(Math.round(a) - 9, Math.round(b) - 1, 18, 3); } if (cut) { const [a, b] = P(cx + 0.1, j1 - 0.1, 0); g.strokeStyle = '#a4b85a'; g.lineWidth = 3; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(a - 10 + q * 3, b - 1 - q * 2); g.lineTo(a + 9 + q * 2, b - 5 + q * 3); g.stroke(); } }
      break;
    }
    case 'towermodel': {
      // 단지 모형: 흰 받침 · 유리 상자 · 안에 작은 고층 건물(층마다 창 줄 · 밤이면 불) · 옥상 수영장 · 둘레 나무 · 위 조명
      const x0 = i + 0.1, x2 = i1 - 0.1, y0 = j + 0.1, y2 = j1 - 0.1, base = 12;
      box(x0, y0, x2, y2, 0, base, '#f6f4ee', '#e2ded4', '#d0cabe');
      quadY(y2, x0, x2, base - 3, base - 2, c.info.trim); quadX(x2, y0, y2, base - 3, base - 2, mix(c.info.trim, '#000000', 0.15));
      top(x0 + 0.12, y0 + 0.12, x2 - 0.12, y2 - 0.12, base + 0.2, '#9ab878'); // 잔디 판
      // 길 · 작은 나무
      top(x0 + 0.15, y2 - 0.55, x2 - 0.15, y2 - 0.35, base + 0.3, '#c8c4bc');
      for (const [tx, ty] of [[x0 + 0.35, y0 + 0.35], [x2 - 0.35, y0 + 0.35], [x0 + 0.35, y2 - 0.8], [x2 - 0.35, y2 - 0.8], [x0 + 0.35, (y0 + y2) / 2]]) { const [a, b] = P(tx, ty, base); g.fillStyle = '#5a3a22'; g.fillRect(Math.round(a), Math.round(b) - 4, 1, 4); g.fillStyle = '#3a7a3a'; g.beginPath(); g.arc(a + 0.5, b - 6, 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#5aa04a'; g.beginPath(); g.arc(a - 0.5, b - 7, 1.6, 0, Math.PI * 2); g.fill(); }
      // 탑
      const cx = (x0 + x2) / 2, cy = (y0 + y2) / 2 - 0.1, hw = Math.min(0.36, (x2 - x0) * 0.14), hd = Math.min(0.32, (y2 - y0) * 0.12), zt = h - 6; // 가늘고 높은 탑
      if (c.v === 1) { // 311차 바바오요 '레시덴시알 라 리베라': 1층은 비운 기둥 회랑 · 2층 파스텔 벽과 발코니 · 함석지붕 · 곁의 갈색 강과 배 한 척
        top(x0 + 0.12, y2 - 0.75, x2 - 0.12, y2 - 0.12, base + 0.35, '#8a8258'); { const [a, b] = P(x0 + 0.9, y2 - 0.42, base + 1); g.fillStyle = '#e8b52c'; g.beginPath(); g.ellipse(a, b, 9, 3, 0.45, 0, Math.PI * 2); g.fill(); }
        for (const [px, wall] of [[cx - 0.62, '#f2d8a8'], [cx + 0.1, '#a8d4c8']] as const) { const p1 = px + 0.55, q0 = cy - 0.55, q1 = cy + 0.25;
          for (const [a, b] of [[px + 0.04, q1 - 0.06], [px + 0.27, q1 - 0.06], [p1 - 0.08, q1 - 0.06], [p1 - 0.08, q0 + 0.3]] as const) box(a, b, a + 0.05, b + 0.05, base, base + 9, '#f4f1e8', '#d8d2c4', '#c4beb0'); box(px + 0.05, q0, p1 - 0.05, q0 + 0.35, base, base + 9, '#c8bca4', '#b4a890', '#a0947c');
          box(px, q0, p1, q1, base + 9, base + 21, wall, mix(wall, '#000000', 0.1), mix(wall, '#000000', 0.24)); for (let q = 0; q < 2; q++) quadY(q1 + 0.003, px + 0.08 + q * 0.25, px + 0.22 + q * 0.25, base + 11, base + 18, night ? '#ffe6a0' : '#4a6478'); quadY(q1 + 0.05, px + 0.02, p1 - 0.02, base + 10, base + 13, '#ffffff', 0.85);
          poly([P(px - 0.05, q0 - 0.05, base + 27), P(p1 + 0.05, q0 - 0.05, base + 27), P(p1 + 0.05, q1 + 0.09, base + 21), P(px - 0.05, q1 + 0.09, base + 21)], '#a9b2b0'); for (let q = 1; q < 6; q++) line(P(px - 0.05 + q * 0.108, q0 - 0.05, base + 27), P(px - 0.05 + q * 0.108, q1 + 0.09, base + 21), '#7e8886', 1); }
      } else {
      box(cx - hw, cy - hd, cx + hw, cy + hd, base, zt, '#e8ecf0', '#c8d0da', '#aeb8c4');
      for (let z = base + 3, n = 0; z < zt - 3; z += 3.2, n++) {
        quadY(cy + hd + 0.002, cx - hw + 0.05, cx + hw - 0.05, z, z + 1.6, night && (n * 7) % 3 ? '#ffe6a0' : '#5a7a9a');
        quadX(cx + hw + 0.002, cy - hd + 0.05, cy + hd - 0.05, z, z + 1.6, night && (n * 5) % 4 ? '#f2d890' : '#4a6a8a');
      }
      box(cx - hw - 0.04, cy - hd - 0.04, cx + hw + 0.04, cy + hd + 0.04, zt, zt + 1.2, '#f2f2ee', '#d8d8d4', '#c4c4c0');
      top(cx - hw + 0.12, cy - hd + 0.12, cx + hw - 0.3, cy + hd - 0.25, zt + 1.3, '#5ac8e8'); // 옥상 수영장
      }
      // 유리 상자 (모서리 · 비침)
      const zg = h + 2;
      quadY(y2, x0, x2, base, zg, '#dff0f6', 0.16); quadX(x2, y0, y2, base, zg, '#dff0f6', 0.12);
      top(x0, y0, x2, y2, zg, '#eef8fc', 0.1);
      for (const [a, b] of [[x0, y2], [x2, y2], [x2, y0]] as const) line(P(a, b, base), P(a, b, zg), '#c9d4dc', 1);
      line(P(x0, y2, zg), P(x2, y2, zg), '#c9d4dc', 1); line(P(x2, y2, zg), P(x2, y0, zg), '#c9d4dc', 1);
      quadY(y2 + 0.003, x0 + 0.15, x0 + 0.5, base + 4, zg - 4, '#ffffff', 0.25); // 유리 반짝
      glow(cx, cy, zt + 6, 22, 'rgba(255,246,220,A)', lit(0.16));
      break;
    }
    case 'pheater': {
      // 187차 야외 난로: 둥근 받침 · 가는 은빛 기둥 · 위의 갓 · 갓 아래 붉게 달아오른 화구 (늘 따뜻한 빛)
      const cx = (i + i1) / 2, cy = (j + j1) / 2;
      disc(cx, cy, 0.5, 7, 3.5, '#3a3c40'); disc(cx, cy, 2, 6, 3, '#8a8e94');
      const [px, py] = P(cx, cy, 2), [qx, qy] = P(cx, cy, h - 10);
      g.fillStyle = '#b8bcc2'; g.fillRect(Math.round(px) - 1, Math.round(qy), 3, Math.round(py - qy)); g.fillStyle = '#e8ecf0'; g.fillRect(Math.round(px) - 1, Math.round(qy), 1, Math.round(py - qy));
      g.fillStyle = '#ff7a2a'; g.fillRect(Math.round(qx) - 2, Math.round(qy) - 6, 5, 7); g.fillStyle = '#ffd08a'; g.fillRect(Math.round(qx) - 1, Math.round(qy) - 5, 2, 5);
      const [hx, hy] = P(cx, cy, h - 2);
      g.fillStyle = '#9aa0a8'; g.beginPath(); g.moveTo(hx - 11, hy + 4); g.lineTo(hx + 11, hy + 4); g.lineTo(hx + 3, hy - 2); g.lineTo(hx - 3, hy - 2); g.closePath(); g.fill();
      g.fillStyle = '#d4d8de'; g.fillRect(Math.round(hx) - 11, Math.round(hy) + 3, 22, 2);
      glow(cx, cy, h - 12, 26, 'rgba(255,150,70,A)', lit(0.28));
      break;
    }
    case 'dxmodel': {
      // 230차 두바이 공항: 청록 바다 위 야자 잎 모양 섬 — 줄기 길 · 잎 열여섯 · 둘레의 초승달 방파제 · 잎마다 흰 집 · 줄기 끝 둥근 섬 · 물 위의 작은 다우(돛배) · 뒤편 유리 탑 셋
      const x0 = i + 0.1, x2 = i1 - 0.1, y0 = j + 0.1, y2 = j1 - 0.1, base = 9;
      box(x0, y0, x2, y2, 0, base, '#c8b48a', '#b09c74', '#94825e');
      top(x0 + 0.06, y0 + 0.06, x2 - 0.06, y2 - 0.06, base + 0.1, night ? '#1e5a6a' : '#3aa8b8'); // 바다
      top(x0 + 0.06, y0 + 0.06, x2 - 0.06, y0 + 0.32, base + 0.15, '#e8d8b0'); // 뒤편 해안 모래
      const cx = (x0 + x2) / 2, cy = (y0 + y2) / 2 + 0.12, sand = '#ecdcb4', sandD = '#d4c094', z = base + 0.6;
      const pill = (ax: number, ay: number, bx: number, by: number, wd: number, col: string) => { const nx = -(by - ay), ny = bx - ax, L = Math.hypot(nx, ny) || 1, ox = (nx / L) * wd, oy = (ny / L) * wd; poly([P(ax + ox, ay + oy, z), P(bx + ox, by + oy, z), P(bx - ox, by - oy, z), P(ax - ox, ay - oy, z)], col); };
      pill(cx, y0 + 0.3, cx, cy + 0.15, 0.07, sand); // 줄기 (뭍에서 섬으로)
      for (let k = 0; k < 8; k++) for (const sgn of [-1, 1]) { // 잎: 줄기 양옆으로 비스듬히
        const t = 0.15 + k * 0.1, ay = y0 + 0.3 + (cy + 0.1 - y0 - 0.3) * t, len = 0.42 - Math.abs(k - 3.5) * 0.04, bx = cx + sgn * len, by = ay + 0.12;
        pill(cx, ay, bx, by, 0.028, k % 2 ? sand : sandD);
        dot(bx - sgn * 0.08, by - 0.02, z + 0.4, '#f8f6f0', 2, 2); // 잎 끝의 흰 집
      }
      disc(cx, cy + 0.18, z, 7, 4, sand); dot(cx, cy + 0.18, z + 1.5, '#f2ece0', 3, 3); // 줄기 끝 둥근 섬 · 그 위 큰 호텔
      const arc: Pt[] = []; for (let k = 0; k <= 24; k++) { const a = Math.PI * (0.05 + 0.9 * (k / 24)); arc.push(P(cx + Math.cos(a) * 0.62, cy - 0.05 + Math.sin(a) * 0.5, z)); } // 초승달 방파제
      g.strokeStyle = sandD; g.lineWidth = 2; g.beginPath(); arc.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
      { const [bx, by] = P(x2 - 0.35, y2 - 0.25, base + 0.2); g.fillStyle = '#7a5230'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 1, 8, 2); g.fillStyle = '#f4eee0'; g.beginPath(); g.moveTo(bx, by - 1); g.lineTo(bx, by - 8); g.lineTo(bx + 4, by - 2); g.closePath(); g.fill(); } // 다우
      for (const [k, hh] of [[0, h * 0.55], [1, h * 0.78], [2, h * 0.42]] as const) { const tx = x0 + 0.25 + k * 0.22; box(tx, y0 + 0.1, tx + 0.14, y0 + 0.22, base, base + hh, '#b8d4e4', '#8ab0c8', '#6a90a8'); for (let zz = base + 3, n = 0; zz < base + hh - 2; zz += 3, n++) quadY(y0 + 0.222, tx + 0.02, tx + 0.12, zz, zz + 1, night && (n + k) % 2 ? '#ffe2a0' : 'rgba(30,50,70,0.5)'); } // 뒤편 유리 탑
      const zg = h + 10; // 유리 덮개
      quadY(y2, x0, x2, base, zg, '#dff0f6', 0.12); quadX(x2, y0, y2, base, zg, '#dff0f6', 0.1);
      for (const [a, b] of [[x0, y2], [x2, y2], [x2, y0]] as const) line(P(a, b, base), P(a, b, zg), '#c9d4dc', 1);
      line(P(x0, y2, zg), P(x2, y2, zg), '#c9d4dc', 1); line(P(x2, y2, zg), P(x2, y0, zg), '#c9d4dc', 1);
      break;
    }
    case 'nycmodel': {
      // 187차 뉴욕 공항: 섬 모양 받침 위 빌딩 숲 — 높이 다른 벽돌 · 유리 탑 여럿, 가운데 계단식 첨탑 하나 (아르데코), 둘레 강물 · 노란 점(택시)
      const x0 = i + 0.1, x2 = i1 - 0.1, y0 = j + 0.1, y2 = j1 - 0.1, base = 10;
      box(x0, y0, x2, y2, 0, base, '#2e3a48', '#26303c', '#1e2630');
      top(x0 + 0.08, y0 + 0.08, x2 - 0.08, y2 - 0.08, base + 0.1, '#5a86a8'); // 강물
      top(x0 + 0.3, y0 + 0.22, x2 - 0.3, y2 - 0.22, base + 0.3, '#8a8a84'); // 섬
      const bw = (x2 - x0 - 0.6) / 4, bd = (y2 - y0 - 0.44) / 2;
      const tall = [0.34, 0.62, 0.48, 0.3, 0.52, 0.4, 0.7, 0.36];
      const cols: [string, string, string][] = [['#b0683e', '#9a5a36', '#7e4a2e'], ['#cfd8e0', '#a8b6c4', '#8c9cac'], ['#8a5a44', '#764c3a', '#5e3c2e'], ['#d8cfbe', '#c0b6a4', '#a69c8a']];
      for (let r = 1; r >= 0; r--) for (let q = 0; q < 4; q++) {
        if (r === 0 && q === 1) continue; // 첨탑 자리
        const k = r * 4 + q, cx0 = x0 + 0.3 + q * bw + 0.06, cy0 = y0 + 0.22 + r * bd + 0.06, zt = base + (h - base) * tall[k], cc = cols[k % 4];
        box(cx0, cy0, cx0 + bw - 0.12, cy0 + bd - 0.12, base, zt, cc[0], cc[1], cc[2]);
        for (let z = base + 2.5, n = 0; z < zt - 1.5; z += 2.6, n++) quadY(cy0 + bd - 0.12 + 0.002, cx0 + 0.06, cx0 + bw - 0.18, z, z + 1.1, night && (n + k) % 3 ? '#ffe2a0' : 'rgba(40,52,66,0.55)');
        if (k % 3 === 0) box(cx0 + bw * 0.3, cy0 + bd * 0.3, cx0 + bw * 0.55, cy0 + bd * 0.55, zt, zt + 2.2, '#8a6440', '#6e5034', '#56402a'); // 나무 물탱크
      }
      // 가운데 계단식 첨탑
      const sx = x0 + 0.3 + bw + 0.06, sy = y0 + 0.22 + 0.06, sw = bw - 0.12, sd = bd - 0.12;
      let zz = base, inset = 0;
      for (const [hh, dd] of [[h * 0.5, 0], [h * 0.18, 0.08], [h * 0.12, 0.16], [h * 0.08, 0.24]] as const) {
        inset = dd; box(sx + inset * sw, sy + inset * sd, sx + sw - inset * sw, sy + sd - inset * sd, zz, zz + hh, '#e4dccc', '#c8bea8', '#aca28c'); zz += hh;
      }
      const tipX = sx + sw / 2, tipY = sy + sd / 2;
      line(P(tipX, tipY, zz), P(tipX, tipY, zz + 10), '#d8d4cc', 1);
      dot(tipX, tipY, zz + 10, night ? '#ff5a4a' : '#e0dcd4', 2);
      for (const [tx, ty] of [[x0 + 0.5, y2 - 0.32], [x2 - 0.8, y2 - 0.3], [x2 - 0.4, y0 + 0.9]] as const) dot(tx, ty, base + 0.4, '#f2c21a', 2, 1); // 택시
      // 유리 덮개
      const zg = h + 14;
      quadY(y2, x0, x2, base, zg, '#dff0f6', 0.12); quadX(x2, y0, y2, base, zg, '#dff0f6', 0.1);
      for (const [a, b] of [[x0, y2], [x2, y2], [x2, y0]] as const) line(P(a, b, base), P(a, b, zg), '#c9d4dc', 1);
      line(P(x0, y2, zg), P(x2, y2, zg), '#c9d4dc', 1); line(P(x2, y2, zg), P(x2, y0, zg), '#c9d4dc', 1);
      glow(tipX, tipY, zz + 4, 20, 'rgba(255,240,210,A)', lit(0.14));
      break;
    }
    case 'renderwall': {
      // 뒤 벽 가득 조감도: 금빛 틀 · 해 질 녘 하늘 · 바다 같은 도시 불빛 위로 솟은 그 단지 · 아래 금빛 띠 (불이 켜진 판)
      const yb = j + 0.12, x0 = i + 0.1, x2 = i1 - 0.1, z0 = 16, z1 = h - 4;
      quadY(yb, x0 - 0.06, x2 + 0.06, z0 - 2, z1 + 2, c.info.trim);
      const sky = night ? ['#1a2440', '#2a3458', '#4a4a6a'] : ['#3a6aa8', '#7aa8d8', '#f2c89a'];
      for (let k = 0; k < 3; k++) quadY(yb + 0.004, x0, x2, z0 + 8 + (z1 - z0 - 8) * (k / 3), z0 + 8 + (z1 - z0 - 8) * ((k + 1) / 3), sky[2 - k]);
      // 먼 도시 (낮은 건물 실루엣)
      let seed = (i * 13 + j * 7) | 0; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let x = x0; x < x2 - 0.05; ) { const ww = 0.25 + rnd() * 0.4, hh = 6 + rnd() * 14; quadY(yb + 0.006, x, Math.min(x2, x + ww), z0 + 8, z0 + 8 + hh, night ? '#141a2a' : '#5a6a84'); if (night) for (let q = 0; q < 3; q++) dot(x + 0.06 + rnd() * (ww - 0.12), yb + 0.007, z0 + 10 + rnd() * (hh - 4), '#ffd88a'); x += ww + 0.02; }
      const cx = (x0 + x2) / 2;
      if (c.v === 1) { // 311차: 강을 따라 늘어선 파스텔 이층집 · 야자수 · 물에 비친 노을
        quadY(yb + 0.0065, x0, x2, z0 + 8, z0 + 17, night ? '#1a1e1a' : '#8a7f58'); for (let q = 0; q < 26; q++) { const x = x0 + rnd() * (x2 - x0 - 0.5); quadY(yb + 0.007, x, x + 0.2 + rnd() * 0.3, z0 + 9 + rnd() * 7, z0 + 9.8 + rnd() * 7, night ? '#ffd88a' : '#f2c89a', 0.5); }
        for (let q = 0, x = x0 + 0.5; x < x2 - 1.1; x += 1.06, q++) { const w0 = ['#f2d8a8', '#a8d4c8', '#f0b8a8', '#c8d0ee', '#f4efe2'][q % 5], wall = night ? mix(w0, '#10142a', 0.55) : w0; quadY(yb + 0.008, x, x + 0.94, z0 + 17, z0 + 23, night ? '#181410' : '#6a5a48'); for (const k of [0.04, 0.44, 0.84]) quadY(yb + 0.009, x + k, x + k + 0.06, z0 + 17, z0 + 23, '#f4f1e8'); quadY(yb + 0.009, x, x + 0.94, z0 + 23, z0 + 35, wall); for (const k of [0.14, 0.56]) quadY(yb + 0.01, x + k, x + k + 0.24, z0 + 25, z0 + 33, night ? '#ffe6a0' : '#4a6478'); quadY(yb + 0.01, x - 0.04, x + 0.98, z0 + 35, z0 + 38, night ? '#4a5254' : '#b0b8b6'); }
        for (const x of [x0 + 0.36, (x0 + x2) / 2 - 0.1, x2 - 0.5]) { const [a, b] = P(x, yb + 0.012, z0 + 17); g.fillStyle = '#5a4a34'; g.fillRect(Math.round(a), Math.round(b) - 34, 2, 34); g.strokeStyle = night ? '#1e3a26' : '#3e8a46'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { const t = Math.PI * (k / 6); g.beginPath(); g.moveTo(a + 1, b - 34); g.quadraticCurveTo(a + 1 + Math.cos(t) * 8, b - 42, a + 1 + Math.cos(t) * 13, b - 32 - Math.sin(t) * 5); g.stroke(); } }
      } else {
      // 그 단지: 가운데 높이 솟은 유리 탑
      const tw = 0.55;
      quadY(yb + 0.008, cx - tw, cx + tw, z0 + 8, z1 - 3, night ? '#2a3a54' : '#8aa8c8');
      quadY(yb + 0.009, cx - tw, cx - tw + 0.12, z0 + 8, z1 - 3, night ? '#3a4e6e' : '#b8d0e6');
      for (let z = z0 + 11, n = 0; z < z1 - 6; z += 2.6, n++) quadY(yb + 0.01, cx - tw + 0.08, cx + tw - 0.08, z, z + 1, night ? ((n % 3) ? '#ffe6a0' : '#5a6a84') : '#d8e8f4');
      quadY(yb + 0.011, cx - tw - 0.05, cx + tw + 0.05, z1 - 3, z1 - 2, '#f2f2ee');
      }
      // 아래 금빛 띠 (판 아래 받침)
      quadY(yb + 0.004, x0, x2, z0, z0 + 8, '#1e1e22'); quadY(yb + 0.005, x0 + 0.3, x2 - 0.3, z0 + 3, z0 + 5, c.info.trim);
      B3(i, j, i1, yb + 0.3, 0, z0 - 2, '#f2f0ea'); // 아래 낮은 장
      quadY(yb + 0.3, i + 0.1, i1 - 0.1, 4, z0 - 6, '#e2ded4');
      glow(cx, yb + 0.1, z1, 30, 'rgba(255,240,200,A)', lit(0.12));
      break;
    }
    // ═════════ 여행사 ═════════
    case 'agentdesk': {
      // 상담 책상: 흰 상판 · 앞판 띠 · 모니터 · 자판 · 팸플릿 묶음 · 작은 지구본 장식
      const x0 = i + 0.04, x2 = i1 - 0.04, y0 = j + 0.1, y2 = j1 - 0.15;
      B3(x0, y0, x2, y2, 0, h - 3, '#f2f4f6'); quadY(y2, x0, x2, 8, 12, c.info.trim);
      box(x0 - 0.03, y0 - 0.03, x2 + 0.03, y2 + 0.03, h - 3, h, '#e2d4b8', '#c8b898', '#a89878');
      const mx = (x0 + x2) / 2 + 0.3;
      B3(mx - 0.04, y0 + 0.2, mx + 0.04, y0 + 0.28, h, h + 6, '#2a2a2e');
      poly([P(mx - 0.32, y0 + 0.22, h + 6), P(mx + 0.32, y0 + 0.22, h + 6), P(mx + 0.32, y0 + 0.22, h + 20), P(mx - 0.32, y0 + 0.22, h + 20)], '#1e1e22');
      poly([P(mx - 0.29, y0 + 0.225, h + 7.5), P(mx + 0.29, y0 + 0.225, h + 7.5), P(mx + 0.29, y0 + 0.225, h + 18.5), P(mx - 0.29, y0 + 0.225, h + 18.5)], night ? '#4a8ad8' : '#6aa8e8');
      top(mx - 0.25, y0 + 0.45, mx + 0.2, y0 + 0.6, h + 0.5, '#d8dce0');
      for (let n = 0; n < 3; n++) top(x0 + 0.2 + n * 0.22, y0 + 0.3, x0 + 0.38 + n * 0.22, y0 + 0.55, h + 0.6 + n * 0.4, ['#2a9ad8', '#f2c84a', '#2aa86a'][n]);
      break;
    }
    case 'brochures': {
      // 왼쪽 벽 팸플릿 꽂이 (+i): 칸칸이 꽂힌 바다 · 산 · 도시 그림 팸플릿
      const xa = i + 0.05, xb = i + 0.4, ya = j + 0.08, yb = j1 - 0.08;
      B3(xa, ya, xb, yb, 0, h, '#d8dce2');
      for (let z = 6, row = 0; z < h - 6; z += 9, row++) for (let y = ya + 0.08, n = 0; y < yb - 0.15; y += 0.24, n++) {
        const k = n + row * 2, bg = ['#2a9ad8', '#f2c84a', '#2aa86a', '#e85a5a', '#8a5ad8'][k % 5];
        quadX(xb + 0.01, y, y + 0.2, z, z + 8, bg); quadX(xb + 0.012, y + 0.02, y + 0.18, z + 4, z + 7, mix(bg, '#ffffff', 0.45));
        quadX(xb + 0.013, y + 0.02, y + 0.18, z + 1, z + 2, '#ffffff', 0.7);
      }
      break;
    }
    case 'globe': {
      // 지구본: 나무 세 발 받침 · 놋쇠 자오환 · 파란 바다와 초록 · 갈색 대륙
      const [a, b] = P(i + 0.5, j + 0.5, 0); const X = Math.round(a), Y = Math.round(b);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(X, Y, 8, 3, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#6a4428'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 6, Y + 1); g.lineTo(X, Y - 12); g.lineTo(X + 6, Y + 1); g.moveTo(X, Y - 12); g.lineTo(X, Y + 2); g.stroke();
      const cy = Y - h + 10;
      g.fillStyle = '#2a7ac8'; g.beginPath(); g.arc(X, cy, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5aa84a'; g.beginPath(); g.ellipse(X - 3, cy - 3, 3.5, 4.5, 0.3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(X + 4, cy + 2, 3, 2.5, -0.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8a060'; g.beginPath(); g.ellipse(X + 2, cy - 5, 2.5, 1.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(X - 3, cy - 4, 3, 2, -0.6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c9a23e'; g.lineWidth = 1.2; g.beginPath(); g.arc(X, cy, 11, -Math.PI * 0.7, Math.PI * 0.7); g.stroke();
      g.fillStyle = '#c9a23e'; g.fillRect(X - 1, cy + 10, 2, 4);
      break;
    }
    // ═════════ 피자집 ═════════
    case 'wineshelf': {
      // 뒤 벽 와인 선반: 나무 마름모 칸에 누운 병(목 · 은박) · 위 칸에 세운 병과 바구니 · 아래 작은 통
      const wd = '#5a3420', yb = j + 0.06, yf = j + 0.55;
      quadY(yb, i, i1, 0, h, mix(wd, '#000000', 0.5));
      for (let z = 6, row = 0; z < h - 16; z += 7, row++) for (let x = i + 0.14 + (row % 2) * 0.11, n = 0; x < i1 - 0.1; x += 0.22, n++) {
        const [a, b] = P(x, yf - 0.05, z); const X = Math.round(a), Y = Math.round(b);
        g.fillStyle = ['#1e3a22', '#3a1418', '#2a2e1a', '#4a1e22'][(n + row) % 4]; g.beginPath(); g.arc(X, Y - 2, 2.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = ['#c9a23e', '#a81e2a', '#e8e4dc', '#1e1e1e'][(n * 3 + row) % 4]; g.fillRect(X - 1, Y - 3, 2, 2);
      }
      for (let z = 4; z < h - 16; z += 14) { quadY(yf, i, i1, z, z + 1, wd, 0.9); }
      B3(i, j, i + 0.06, yf, 0, h - 14, wd); B3(i1 - 0.06, j, i1, yf, 0, h - 14, wd);
      for (let x = i + 0.5; x < i1 - 0.1; x += 0.5) quadY(yf + 0.002, x - 0.025, x + 0.025, 0, h - 14, wd);
      box(i - 0.03, j, i1 + 0.03, yf + 0.04, h - 14, h - 12, '#7a4a2c', wd, mix(wd, '#000000', 0.3));
      for (let x = i + 0.25, n = 0; x < i1 - 0.2; x += 0.3, n++) {
        if (n === 4) { B3(x - 0.05, j + 0.15, x + 0.35, yf - 0.05, h - 12, h - 6, '#c89a58'); for (let q = 0; q < 3; q++) disc(x + 0.05 + q * 0.1, j + 0.35, h - 5, 1.8, 1.5, ['#e8c84a', '#c8382a', '#e8e4dc'][q]); x += 0.3; continue; }
        B3(x, j + 0.25, x + 0.09, j + 0.34, h - 12, h - 2, ['#1e3a22', '#3a1418', '#2a2e1a'][n % 3]); B3(x + 0.03, j + 0.28, x + 0.06, j + 0.31, h - 2, h + 3, ['#1e3a22', '#3a1418', '#2a2e1a'][n % 3]);
        quadY(j + 0.34, x, x + 0.09, h - 9, h - 5, '#efe6d0');
      }
      break;
    }
    case 'pizzapass': {
      // 피자 작업대: 아래는 초록 타일 · 위 대리석 · 반죽 덩이 · 토마토 소스 · 치즈 · 바질 화분 · 재료 통 줄 · 나무 삽 위 피자
      const x0 = i + 0.02, x2 = i1 - 0.02, y0 = j + 0.08, y2 = j1 - 0.08;
      B3(x0, y0, x2, y2, 0, h - 3, '#e8e0d0');
      for (let x = x0 + 0.02, n = 0; x < x2 - 0.02; x += 0.2, n++) for (let z = 3, m = 0; z < h - 6; z += 4, m++) quadY(y2 + 0.002, x, x + 0.18, z, z + 3.4, (n + m) % 2 ? '#2f6a48' : '#3a7a52');
      quadY(y2 + 0.003, x0, x2, h - 6, h - 4, '#c9a23e', 0.8);
      box(x0 - 0.04, y0 - 0.04, x2 + 0.04, y2 + 0.04, h - 3, h, '#f2efe8', '#d8d4cc', '#bcb8b0');
      for (let x = x0 + 0.2, n = 0; x < x0 + 1.4; x += 0.22, n++) B3(x, y0 + 0.1, x + 0.18, y0 + 0.4, h, h + 3, ['#c8382a', '#f2e8c8', '#3a7a3a', '#e8c84a', '#8a5a3a', '#f2f0ea'][n % 6]);
      for (let n = 0; n < 4; n++) disc(x0 + 1.6 + n * 0.2, j + 0.62, h + 2, 2.6, 1.8, '#f6eedc');
      { const xm = x0 + 2.7, ym = j + 0.55; top(xm - 0.1, ym - 0.06, xm + 0.75, ym + 0.06, h + 0.5, '#b88a58'); const [a, b] = P(xm - 0.3, ym, h + 1); g.fillStyle = '#e8c870'; g.beginPath(); g.ellipse(a, b, 9, 4.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8382a'; g.beginPath(); g.ellipse(a, b, 7.5, 3.7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f6eed4'; for (const [dx, dy] of [[-3, -1], [2, 1], [4, -1], [-1, 2], [0, -2]]) g.fillRect(Math.round(a) + dx, Math.round(b) + dy, 2, 1); g.fillStyle = '#2a7a2a'; g.fillRect(Math.round(a) - 2, Math.round(b), 1, 1); g.fillRect(Math.round(a) + 3, Math.round(b) + 1, 1, 1); }
      { const xb = x2 - 0.35; B3(xb, y0 + 0.25, xb + 0.18, y0 + 0.43, h, h + 5, '#b8603a'); disc(xb + 0.09, y0 + 0.34, h + 9, 4, 3.4, '#3a8a3a'); disc(xb + 0.06, y0 + 0.3, h + 11, 2.4, 2, '#5aa84a'); }
      // 위 선반 · 걸린 냄비 · 매달린 마늘
      B3(x0, y0, x2, y0 + 0.2, h + 18, h + 20, '#7a4a2c');
      for (let x = x0 + 0.4; x < x2 - 0.3; x += 0.7) { line(P(x, y0 + 0.1, h + 18), P(x, y0 + 0.1, h + 13), '#6a6a6a', 1); disc(x, y0 + 0.1, h + 10, 3.4, 2.8, '#b8703a'); }
      break;
    }
    case 'pizzaoven': {
      // 장작 화덕: 벽돌 받침(장작 굴) · 둥근 벽돌 돔 · 앞으로 열린 아치 입 속의 불 · 위 굴뚝
      const x0 = i + 0.06, x2 = i1 - 0.06, y0 = j + 0.04, y2 = j1 - 0.04, xc = (x0 + x2) / 2, zb = 22;
      B3(x0, y0, x2, y2, 0, zb, '#a8583a');
      for (let z = 3; z < zb; z += 4) { quadY(y2 + 0.003, x0, x2, z, z + 0.6, '#7a3a24', 0.8); for (let x = x0 + ((z / 4) % 2) * 0.12; x < x2; x += 0.24) quadY(y2 + 0.003, x, x + 0.02, z - 3.4, z, '#7a3a24', 0.8); }
      ringY(y2 + 0.004, xc, 8, 0.45, 7, '#1e100a'); for (let n = 0; n < 4; n++) disc(xc - 0.25 + n * 0.17, y2, 4 + (n % 2) * 2, 2.6, 2.4, '#8a5a32'); // 장작 굴
      box(x0 - 0.04, y0, x2 + 0.04, y2 + 0.04, zb, zb + 3, '#c8b8a0', '#a89880', '#8a7a64');
      // 돔: 아래에서 위로 고리를 쌓는다 (벽돌 줄마다 색이 조금씩) — 앞은 밝게, 오른쪽은 그늘
      const rx = (x2 - x0) / 2 - 0.02, ry = (y2 - y0) / 2 - 0.02, yc0 = (y0 + y2) / 2, Hd = h - zb - 6;
      for (let z = zb + 3, r = 0; z <= zb + 3 + Hd; z += 1, r++) {
        const k = Math.sqrt(Math.max(0, 1 - ((z - zb - 3) / Hd) ** 2)); if (k < 0.05) break;
        const pts: Pt[] = []; for (let n = 0; n <= 24; n++) { const t = (n / 24) * Math.PI * 2; pts.push(P(xc + Math.cos(t) * rx * k, yc0 + Math.sin(t) * ry * k, z)); }
        poly(pts, Math.floor(r / 3) % 2 ? '#b8643e' : '#c4704a');
        if (r % 3 === 0) { const sh: Pt[] = []; for (let n = 0; n <= 8; n++) { const t = -Math.PI / 2 + (n / 8) * Math.PI; sh.push(P(xc + Math.cos(t) * rx * k, yc0 + Math.sin(t) * ry * k, z)); } g.strokeStyle = '#8a4428'; g.lineWidth = 1; g.beginPath(); sh.forEach(([a, b], n) => (n ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); }
      }
      { const pts: Pt[] = []; for (let n = 0; n <= 12; n++) { const t = -Math.PI / 2 + (n / 12) * Math.PI; pts.push(P(xc + Math.cos(t) * rx, yc0 + Math.sin(t) * ry, zb + 3)); } for (let n = 12; n >= 0; n--) { const t = -Math.PI / 2 + (n / 12) * Math.PI; pts.push(P(xc + Math.cos(t) * rx * 0.3, yc0 + Math.sin(t) * ry * 0.3, zb + 3 + Hd * 0.95)); } poly(pts, '#5a2010', 0.22); }
      const yF = yc0 + ry * 0.97; // 앞 면 (입이 열리는 곳)
      ringY(yF, xc, zb + 12, 0.55, 10, '#e8d8b8'); ringY(yF + 0.001, xc, zb + 11, 0.45, 8.5, '#1a0c08');
      ringY(yF + 0.002, xc, zb + 9, 0.32, 5, '#e8702a'); ringY(yF + 0.003, xc, zb + 8, 0.2, 3.2, '#ffd25a');
      for (const dx of [-0.15, 0.05, 0.2]) { const [a, b] = P(xc + dx, yF + 0.003, zb + 7); g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(a - 2, b + 2); g.lineTo(a, b - 5); g.lineTo(a + 2, b + 2); g.closePath(); g.fill(); }
      glow(xc, y2, zb + 9, 26, 'rgba(255,150,60,A)', lit(0.22));
      B3(xc + 0.2, y0 + 0.3, xc + 0.42, y0 + 0.52, h - 10, h + 32, '#6a6a6e'); box(xc + 0.16, y0 + 0.26, xc + 0.46, y0 + 0.56, h + 30, h + 33, '#8a8a8e', '#6a6a6e', '#4a4a4e');
      line(P(x2 + 0.03, y2 - 0.05, zb + 3), P(x2 + 0.03, y2 + 0.3, 1), '#7a5a3a', 2); line(P(x2 + 0.03, y2 + 0.3, 1), P(x2 + 0.18, y2 + 0.4, 0.5), '#7a5a3a', 3); // 기대 세운 피자 삽
      break;
    }
    case 'logs': {
      // 장작 더미 (나이테 보이는 통나무)
      for (let r = 0; r < 3; r++) for (let n = 0; n < 3 - r; n++) {
        const y = j + 0.25 + n * 0.25 + r * 0.12, z = 3 + r * 4.5;
        B3(i + 0.15, y - 0.1, i1 - 0.15, y + 0.1, z - 3, z + 3, '#6a4428');
        ringX(i1 - 0.149, y, z, 0.1, 3, '#c89a68'); ringX(i1 - 0.148, y, z, 0.05, 1.5, '#a8784a');
      }
      break;
    }
    case 'banquette': {
      // 왼쪽 벽 긴 의자 (+i): 짙은 초록 가죽 · 단추 박은 등받이 · 나무 받침
      const xa = i + 0.04, xb = i1 - 0.3, ya = j + 0.04, yb = j1 - 0.04, col = '#2f5a3a';
      B3(xa, ya, xb, yb, 0, 6, '#5a3420');
      box(xa, ya, xb, yb, 6, 11, mix(col, '#ffffff', 0.18), col, mix(col, '#000000', 0.2));
      for (let y = ya + 0.2; y < yb - 0.2; y += 0.9) quadX(xb + 0.002, y + 0.6, y + 0.62, 6, 11, mix(col, '#000000', 0.35));
      B3(xa, ya, xa + 0.2, yb, 11, h + 14, col);
      for (let y = ya + 0.2, n = 0; y < yb - 0.1; y += 0.25, n++) for (let z = 16; z < h + 12; z += 7) dot(xa + 0.202, y + (z % 2) * 0.12, z, mix(col, '#000000', 0.4));
      box(xa - 0.02, ya, xa + 0.24, yb, h + 14, h + 16, '#7a4a2c', '#5a3420', '#3a2010');
      break;
    }
    case 'checktable': {
      // 작은 식탁: 빨강 · 흰 체크 식탁보 · 촛불 꽂은 병 · 접시 둘 · 뒤에 나무 의자
      const cx = i + 0.5, cy = j + 0.5;
      B3(cx - 0.22, cy - 0.42, cx + 0.22, cy - 0.32, 0, 24, '#6a4428'); B3(cx - 0.2, cy - 0.32, cx + 0.2, cy - 0.12, 9, 11, '#7a5232'); // 의자 등 · 앉는 판
      B3(cx - 0.04, cy - 0.04, cx + 0.04, cy + 0.04, 0, h - 2, '#2a2a2a');
      const x0 = cx - 0.36, x2 = cx + 0.36, y0 = cy - 0.3, y2 = cy + 0.36, n = 6;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) top(x0 + ((x2 - x0) * a) / n, y0 + ((y2 - y0) * b) / n, x0 + ((x2 - x0) * (a + 1)) / n, y0 + ((y2 - y0) * (b + 1)) / n, h, (a + b) % 2 ? '#f6f2ea' : '#c8303a');
      for (let a = 0; a < n; a++) quadY(y2, x0 + ((x2 - x0) * a) / n, x0 + ((x2 - x0) * (a + 1)) / n, h - 6, h, a % 2 ? '#e8e2da' : '#a8262e');
      for (let b = 0; b < n; b++) quadX(x2, y0 + ((y2 - y0) * b) / n, y0 + ((y2 - y0) * (b + 1)) / n, h - 6, h, b % 2 ? '#d8d2ca' : '#8a2028');
      disc(cx - 0.15, cy + 0.12, h + 0.5, 4, 2.2, '#f6f6f2'); disc(cx + 0.18, cy - 0.08, h + 0.5, 4, 2.2, '#f6f6f2');
      disc(cx + 0.18, cy - 0.08, h + 1, 2.6, 1.4, '#e8c060');
      B3(cx - 0.03, cy - 0.12, cx + 0.05, cy - 0.04, h, h + 8, '#2a4a22'); B3(cx, cy - 0.09, cx + 0.02, cy - 0.07, h + 8, h + 11, '#f2efe0');
      glow(cx + 0.01, cy - 0.08, h + 12, 10, 'rgba(255,200,110,A)', lit(0.35)); dot(cx + 0.01, cy - 0.08, h + 12, '#ffd25a', 1, 2);
      break;
    }
    // ═════════ 일식집 ═════════
    case 'sakeshelf': {
      // 뒤 벽 술 선반: 짙은 나무 · 큰 사케 병(흰 상표) · 작은 잔 · 복고양이 하나
      const wd = '#3a2a1e', yb = j + 0.06, yf = j + 0.5;
      quadY(yb, i, i1, 0, h, mix(wd, '#000000', 0.3));
      B3(i, j, i1, yf, 0, 14, wd);
      for (let x = i + 0.06; x < i1 - 0.1; x += 0.5) quadY(yf, x + 0.03, x + 0.46, 3, 11, mix(wd, '#ffffff', 0.1));
      const rows = [14, 30, 46].filter((z) => z < h - 8);
      rows.forEach((z, row) => {
        B3(i, j, i1, yf, z, z + 1.5, mix(wd, '#ffffff', 0.12));
        for (let x = i + 0.15, n = 0; x < i1 - 0.15; x += 0.24, n++) {
          if (row === 1 && n === 5) { const [a, b] = P(x + 0.05, j + 0.3, z + 1.5); const X = Math.round(a), Y = Math.round(b); g.fillStyle = '#f6f2ea'; g.fillRect(X - 3, Y - 8, 7, 8); g.fillRect(X - 3, Y - 10, 2, 2); g.fillRect(X + 2, Y - 10, 2, 2); g.fillStyle = '#c8283a'; g.fillRect(X - 3, Y - 4, 7, 1); g.fillStyle = '#e8c84a'; g.fillRect(X, Y - 3, 1, 1); g.fillStyle = '#1e1e1e'; g.fillRect(X - 2, Y - 7, 1, 1); g.fillRect(X + 2, Y - 7, 1, 1); g.fillStyle = '#f6f2ea'; g.fillRect(X + 4, Y - 11, 2, 5); continue; }
          const col = ['#2a3a24', '#5a3a1e', '#d8e2e0', '#1e2a3a'][(n + row) % 4], tall = row < 2 ? 12 : 9;
          B3(x, j + 0.22, x + 0.14, j + 0.36, z + 1.5, z + 1.5 + tall, col); B3(x + 0.04, j + 0.26, x + 0.1, j + 0.32, z + 1.5 + tall, z + 4 + tall, col);
          quadY(j + 0.36, x + 0.02, x + 0.12, z + 4, z + 9, '#f2efe4'); quadY(j + 0.361, x + 0.05, x + 0.09, z + 5, z + 8, '#1e1e1e', 0.7);
        }
      });
      box(i - 0.03, j, i1 + 0.03, yf + 0.03, h, h + 3, mix(wd, '#ffffff', 0.15), wd, mix(wd, '#000000', 0.3));
      break;
    }
    case 'pastrycase': {
      // 131차 카페 유리 진열장: 짙은 호두나무 받침(놋쇠 발판) · 앞으로 기운 유리 · 두 단 — 아래 홀 케이크(딸기 · 초코 · 말차 · 치즈) · 위 작은 과자(마카롱 줄 · 쿠키 · 크루아상 · 컵케이크) · 유리 위 따뜻한 등 줄 · 가격 꽂이
      const x0 = i + 0.03, x2 = i1 - 0.03, y0 = j + 0.06, y2 = j1 - 0.08, wood = '#4a2e1e', zb = 11;
      B3(x0, y0, x2, y2, 0, zb, wood);
      for (let x = x0 + 0.2; x < x2 - 0.1; x += 0.4) quadY(y2 + 0.002, x, x + 0.02, 2, zb - 2, mix(wood, '#000000', 0.3));
      quadY(y2 + 0.003, x0, x2, 0.5, 2, '#c9a23e'); // 놋쇠 발판
      box(x0 - 0.02, y0, x2 + 0.02, y2 + 0.02, zb, zb + 1.2, '#efe8dc', '#d8d0c2', '#c0b8aa'); // 대리석 바닥판
      // 안쪽: 짙은 뒤판(물건이 또렷하게) · 뒤쪽 반만 덮는 윗단 (아랫단 케이크가 위에서 보이게)
      quadY(y0 + 0.04, x0 + 0.04, x2 - 0.04, zb + 1, h - 1, '#3a2418');
      top(x0 + 0.05, y0 + 0.06, x2 - 0.05, y2 - 0.1, zb + 1.25, '#f6f2ea'); // 아랫단 흰 바닥
      const z1 = zb + 1.2, z2 = zb + 8, ym = y0 + 0.42;
      top(x0 + 0.05, y0 + 0.06, x2 - 0.05, ym, z2, '#efe8dc'); quadY(ym, x0 + 0.05, x2 - 0.05, z2 - 0.8, z2, '#c8bfae');
      quadX(x0 + 0.06, y0 + 0.06, ym, zb + 1.2, z2, '#5a3a28'); // 윗단 받침 옆판
      // 아랫단(앞): 홀 케이크 — 한 조각씩 잘라 낸 단면
      const cakes: [string, string, string][] = [['#f6e6da', '#e83a4a', '#fbf2ea'], ['#5a3424', '#2a160e', '#7a4a32'], ['#cfe2a8', '#6a9a2a', '#eef4dc'], ['#f8e8b8', '#e8a83a', '#fff8e4']];
      const n1 = Math.max(2, Math.floor((x2 - x0) / 0.5));
      for (let k = 0; k < n1; k++) {
        const cx = x0 + 0.27 + k * ((x2 - x0 - 0.54) / Math.max(1, n1 - 1)), cy = y2 - 0.3, [body, deco, cream] = cakes[k % cakes.length];
        disc(cx, cy, z1 + 0.2, 7.4, 3.7, '#e8e4dc'); disc(cx, cy, z1 + 0.6, 7, 3.5, '#d8d2c6'); // 접시
        for (let zz = z1 + 0.8; zz < z1 + 6; zz += 0.7) disc(cx, cy, zz, 5.8, 2.9, Math.floor((zz - z1) / 1.6) % 2 ? cream : body);
        disc(cx, cy, z1 + 6.2, 5.8, 2.9, cream); disc(cx - 0.01, cy - 0.01, z1 + 6.4, 4.6, 2.2, mix(cream, '#ffffff', 0.4));
        for (let q = 0; q < 6; q++) { const t2 = (q / 6) * Math.PI * 2; dot(cx + Math.cos(t2) * 0.13, cy + Math.sin(t2) * 0.13, z1 + 7.4, deco, 2, 2); }
        dot(cx, cy, z1 + 8, deco, 3, 2);
        const [ax, ay] = P(cx + 0.06, cy + 0.1, z1 + 6.2); g.fillStyle = mix(body, '#000000', 0.18); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 6, ay + 1.6); g.lineTo(ax + 6, ay + 7.4); g.lineTo(ax, ay + 5.6); g.fill(); // 잘라 낸 자리
        g.fillStyle = cream; g.fillRect(Math.round(ax), Math.round(ay + 2.4), 6, 1);
      }
      // 윗단(뒤): 마카롱 줄 · 쿠키 · 크루아상 · 컵케이크
      const mac = ['#f6b8c8', '#b8e0c8', '#f6e08a', '#c8b8f0', '#f6c89a', '#a8d8f0'];
      let x = x0 + 0.14, n = 0; const yy = y0 + 0.26;
      while (x < x2 - 0.2) {
        const kind2 = n % 4;
        if (kind2 === 0) { for (let q = 0; q < 4; q++) { const col = mac[(n + q) % mac.length]; disc(x + q * 0.08, yy, z2 + 1.2, 2.4, 1.3, col); disc(x + q * 0.08, yy, z2 + 2.3, 2.4, 1.1, '#fff6ec'); disc(x + q * 0.08, yy, z2 + 3.2, 2.4, 1.3, col); } x += 0.42; }
        else if (kind2 === 1) { for (let q = 0; q < 3; q++) { disc(x + q * 0.1, yy + 0.02, z2 + 0.9 + q * 1.2, 3, 1.5, '#c8904a'); dot(x + q * 0.1, yy + 0.02, z2 + 1.6 + q * 1.2, '#4a2a18', 1, 1); dot(x + q * 0.1 + 0.03, yy + 0.02, z2 + 1.4 + q * 1.2, '#4a2a18', 1, 1); } x += 0.38; }
        else if (kind2 === 2) { const [cx2, cy2] = P(x + 0.13, yy, z2 + 2.4); g.fillStyle = '#d89a48'; g.beginPath(); g.ellipse(cx2, cy2, 6, 3, 0, Math.PI, 0); g.fill(); g.fillStyle = '#b8742e'; for (let q = -2; q <= 2; q++) g.fillRect(Math.round(cx2 + q * 2.2), Math.round(cy2 - 2.4), 1, 2); g.fillStyle = '#f2c070'; g.fillRect(Math.round(cx2 - 3), Math.round(cy2 - 2), 2, 1); x += 0.34; }
        else { disc(x + 0.09, yy, z2 + 1.6, 2.6, 1.4, '#c86a3a'); for (let q = 0; q < 3; q++) disc(x + 0.09, yy, z2 + 3 + q * 1.1, 2.8 - q * 0.7, 1.4 - q * 0.3, ['#f6c8d8', '#fbe0ea', '#ffffff'][q]); dot(x + 0.09, yy, z2 + 6.6, '#d8283a', 2, 2); x += 0.28; }
        n++;
      }
      // 가격 꽂이 (작은 흰 팻말)
      for (let k = 0; k < n1; k++) { const cx = x0 + 0.27 + k * ((x2 - x0 - 0.54) / Math.max(1, n1 - 1)) + 0.16; quadY(y2 - 0.08, cx - 0.07, cx + 0.07, z1 + 0.2, z1 + 2.6, '#fbfaf6'); dot(cx - 0.03, y2 - 0.08, z1 + 1.8, '#3a2a22', 2, 1); }
      // 유리: 앞으로 기운 앞판 · 윗판 · 옆판 · 빛줄기
      const yf = y2 - 0.02, yb = y2 - 0.22;
      poly([P(x0, yf, zb + 1.2), P(x2, yf, zb + 1.2), P(x2, yb, h), P(x0, yb, h)], night ? '#cfe8f2' : '#e4f4f8', night ? 0.12 : 0.08);
      poly([P(x0, y0, h), P(x2, y0, h), P(x2, yb, h), P(x0, yb, h)], '#f0fafc', 0.1);
      quadX(x2, y0, yf, zb + 1.2, h, '#e4f4f8', 0.1);
      for (let q = 0; q < 2; q++) { const xa = x0 + 0.25 + q * (x2 - x0) * 0.45; poly([P(xa, yf, zb + 3), P(xa + 0.08, yf, zb + 3), P(xa + 0.18, yb, h - 1), P(xa + 0.1, yb, h - 1)], '#ffffff', 0.35); }
      line(P(x0, yb, h), P(x2, yb, h), '#c9a23e', 1); line(P(x0, yf, zb + 1.2), P(x2, yf, zb + 1.2), '#c9a23e', 1);
      line(P(x2, y0, h), P(x2, yb, h), '#c9a23e', 1); line(P(x2, yf, zb + 1.2), P(x2, yb, h), '#c9a23e', 1);
      // 위의 따뜻한 등 줄
      for (let xx = x0 + 0.2; xx < x2 - 0.1; xx += 0.35) glow(xx, y0 + 0.2, h - 1.5, 6, 'rgba(255,214,140,A)', lit(0.35));
      break;
    }
    case 'cafebar': {
      // 131차 에스프레소 바 (손님 쪽 계산대): 세로 나무 판 몸 · 밝은 원목 상판 — 왼쪽부터 쌓은 흰 잔 · 계산기(작은 화면) · 팁 유리병 · 원두 그라인더(콩 호퍼) · 두 구 에스프레소 머신(크롬 · 붉은 판 · 압력계 둘 · 스팀 막대 · 위에 데우는 잔)
      //   직원이 가려지지 않게 무엇이든 상판에서 16 이하
      const x0 = i + 0.02, x2 = i1 - 0.02, y0 = j + 0.06, y2 = j1 - 0.08, wood = '#6a4a32';
      B3(x0, y0, x2, y2, 0, h - 3, wood);
      for (let x = x0 + 0.08; x < x2 - 0.04; x += 0.16) quadY(y2 + 0.002, x, x + 0.1, 3, h - 5, mix(wood, x % 0.32 < 0.16 ? '#ffffff' : '#000000', 0.08));
      quadY(y2 + 0.003, x0, x2, h - 6, h - 5, '#c9a23e');
      box(x0 - 0.05, y0 - 0.02, x2 + 0.05, y2 + 0.06, h - 3, h, '#e8d2b0', '#d2b890', '#b89a72');
      const zt = h;
      // 쌓은 잔 (두 줄)
      for (let q = 0; q < 2; q++) for (let s2 = 0; s2 < 4; s2++) { const cx = x0 + 0.18 + q * 0.16; disc(cx, y0 + 0.35, zt + 1 + s2 * 1.6, 2.6, 1.3, '#f6f4ee'); disc(cx, y0 + 0.35, zt + 1.6 + s2 * 1.6, 2.4, 1.1, '#e2ded4'); }
      // 계산기
      { const xa = x0 + 0.55, xb = xa + 0.38; B3(xa, y0 + 0.3, xb, y2 - 0.12, zt, zt + 3, '#2a2a2e'); poly([P(xa + 0.04, y0 + 0.32, zt + 3), P(xb - 0.04, y0 + 0.32, zt + 3), P(xb - 0.04, y0 + 0.38, zt + 9), P(xa + 0.04, y0 + 0.38, zt + 9)], '#1e1e22'); poly([P(xa + 0.07, y0 + 0.335, zt + 3.8), P(xb - 0.07, y0 + 0.335, zt + 3.8), P(xb - 0.07, y0 + 0.37, zt + 8.2), P(xa + 0.07, y0 + 0.37, zt + 8.2)], night ? '#7ad8ff' : '#9ae0f6'); }
      // 팁 유리병
      { const cx = x0 + 1.08; disc(cx, j + 0.55, zt, 2.6, 1.3, '#cfe6ee'); quadY(j + 0.55, cx - 0.06, cx + 0.06, zt, zt + 5, '#e4f4f8', 0.4); dot(cx - 0.02, j + 0.55, zt + 2, '#3a8a4a', 2, 2); dot(cx + 0.02, j + 0.55, zt + 3, '#c9a23e', 1, 1); }
      // 그라인더: 검은 몸 · 위 투명 호퍼 속 원두
      { const cx = x2 - 1.05; B3(cx - 0.1, y0 + 0.28, cx + 0.1, y0 + 0.5, zt, zt + 8, '#2a2622'); poly([P(cx - 0.12, y0 + 0.39, zt + 8), P(cx + 0.12, y0 + 0.39, zt + 8), P(cx + 0.16, y0 + 0.39, zt + 15), P(cx - 0.16, y0 + 0.39, zt + 15)], '#5a3a24'); poly([P(cx - 0.12, y0 + 0.4, zt + 8), P(cx + 0.12, y0 + 0.4, zt + 8), P(cx + 0.16, y0 + 0.4, zt + 15), P(cx - 0.16, y0 + 0.4, zt + 15)], '#e8f4f8', 0.3); for (let q = 0; q < 5; q++) dot(cx - 0.1 + q * 0.05, y0 + 0.4, zt + 10 + (q % 2), '#3a2218', 1, 1); }
      // 에스프레소 머신
      {
        const xa = x2 - 0.88, xb = x2 - 0.08, ya = y0 + 0.12, yb = y0 + 0.62;
        box(xa, ya, xb, yb, zt, zt + 11, '#dfe4e8', '#aab3ba', '#8a949c');
        box(xa - 0.02, ya - 0.02, xb + 0.02, yb + 0.02, zt + 11, zt + 12, '#8a949c', '#d8dde0', '#c0c6ca'); // 잔 데우는 쇠 윗판 (짙게 — 흰 잔이 보이게)
        quadY(yb + 0.002, xa + 0.04, xb - 0.04, zt + 5, zt + 10, '#b8282a'); // 붉은 앞판
        for (const q of [0.3, 0.7]) { const xm = xa + (xb - xa) * q; ringY(yb + 0.004, xm, zt + 8.2, 0.07, 1.5, '#f6f4ee'); ringY(yb + 0.005, xm, zt + 8.2, 0.045, 1, '#ffffff'); dot(xm, yb + 0.006, zt + 8.6, '#c8282a', 1, 1); } // 압력계
        for (const q of [0.32, 0.68]) { const xm = xa + (xb - xa) * q; B3(xm - 0.05, yb - 0.02, xm + 0.05, yb + 0.06, zt + 3, zt + 5, '#2a2a2e'); line(P(xm, yb + 0.06, zt + 4), P(xm + 0.02, yb + 0.22, zt + 4), '#1e1e1e', 2); } // 추출구 · 포터필터 손잡이
        box(xa + 0.06, yb - 0.04, xb - 0.06, yb + 0.12, zt, zt + 1, '#8a9298', '#6a7278', '#5a6268'); // 받침
        line(P(xb - 0.02, yb, zt + 7), P(xb + 0.04, yb + 0.06, zt + 2), '#c8ced2', 1.5); // 스팀 막대
        for (let q = 0; q < 3; q++) { disc(xa + 0.18 + q * 0.22, (ya + yb) / 2, zt + 12.4, 2.6, 1.3, '#f6f4ee'); disc(xa + 0.18 + q * 0.22, (ya + yb) / 2, zt + 14, 2.4, 1.1, '#ffffff'); } // 데우는 잔 (엎어 둔)
        line(P(xa, yb, zt + 11), P(xb, yb, zt + 11), '#ffffff', 1);
      }
      break;
    }
    case 'cafefridge': {
      // 131차 카페 유리문 냉장고: 크림색 틀 · 위 원목 띠 · 칸마다 유리문(가는 금테 · 세로 손잡이) · 안: 병 주스(오렌지 · 초록 · 붉은) · 우유병 · 물 · 샌드위치 · 컵 디저트 · 안쪽 하얀 불빛
      const x0 = i + 0.04, x2 = i1 - 0.04, y0 = j + 0.06, y2 = j1 - 0.1;
      B3(x0, y0, x2, y2, 0, h, '#ece6da');
      quadY(y2 + 0.002, x0 + 0.02, x2 - 0.02, h - 7, h - 1.5, '#8a6242'); quadY(y2 + 0.003, x0 + 0.06, x2 - 0.06, h - 4.8, h - 3.8, '#f2d9a8', 0.9);
      const doors = Math.max(1, Math.round(x2 - x0));
      for (let dI = 0; dI < doors; dI++) {
        const a0 = x0 + dI * ((x2 - x0) / doors) + 0.05, a1 = x0 + (dI + 1) * ((x2 - x0) / doors) - 0.05;
        quadY(y2 + 0.003, a0, a1, 3, h - 9, night ? '#f4f2e6' : '#faf8f0'); // 안쪽 빛
        const shelves = [6, 15, 24, 33, 42].filter((z) => z < h - 12);
        shelves.forEach((z, row) => {
          quadY(y2 + 0.004, a0 + 0.02, a1 - 0.02, z - 0.8, z, '#d0d6da');
          let x = a0 + 0.06, n = 0;
          while (x < a1 - 0.1) {
            const k = (row * 5 + n + dI * 3) % 7;
            if (row === 0 && k % 2 === 0) { const [sx, sy] = P(x + 0.1, y2 + 0.005, z); g.fillStyle = '#f2e2c0'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 7, sy); g.lineTo(sx + 3.5, sy - 5); g.fill(); g.fillStyle = '#7aa84a'; g.fillRect(Math.round(sx + 1), Math.round(sy - 2), 5, 1); x += 0.24; n++; continue; } // 샌드위치
            if (row === 1 && k % 3 === 0) { quadY(y2 + 0.005, x, x + 0.12, z, z + 5, '#e8f4f8', 0.8); quadY(y2 + 0.006, x, x + 0.12, z, z + 2, '#5a3424'); quadY(y2 + 0.006, x, x + 0.12, z + 2, z + 4, '#fbf2e4'); dot(x + 0.03, y2 + 0.006, z + 4.6, '#e83a4a', 1, 1); x += 0.17; n++; continue; } // 컵 디저트
            const col = ['#f29a2a', '#7ab83a', '#d8303a', '#f6f4ee', '#cfe6f0', '#f2c84a', '#9a3a8a'][k];
            quadY(y2 + 0.005, x, x + 0.08, z, z + 6, col); quadY(y2 + 0.006, x + 0.02, x + 0.06, z + 6, z + 7.5, k === 3 ? '#3a7ac8' : '#f6f4ee');
            if (k === 3) quadY(y2 + 0.006, x, x + 0.08, z + 2, z + 4, '#3a7ac8'); // 우유 띠
            x += 0.11; n++;
          }
        });
        quadY(y2 + 0.007, a0, a1, 3, h - 9, night ? '#bfe4f2' : '#dff2fa', night ? 0.16 : 0.2); // 유리
        poly([P(a0 + 0.08, y2 + 0.008, 6), P(a0 + 0.14, y2 + 0.008, 6), P(a0 + 0.24, y2 + 0.008, h - 12), P(a0 + 0.18, y2 + 0.008, h - 12)], '#ffffff', 0.3);
        line(P(a0, y2 + 0.008, 3), P(a1, y2 + 0.008, 3), '#c9a23e', 1); line(P(a0, y2 + 0.008, h - 9), P(a1, y2 + 0.008, h - 9), '#c9a23e', 1);
        line(P(a1 - 0.08, y2 + 0.01, h * 0.38), P(a1 - 0.08, y2 + 0.01, h * 0.62), '#b8a070', 2); // 손잡이
      }
      quadX(x2, y0, y2, 3, h - 2, '#d8d0c2');
      break;
    }
    case 'sushibar': {
      // 초밥 카운터: 짙은 나무 몸 · 두꺼운 히노키 상판 · 손님 쪽 앞 턱 · 주방 쪽 유리 냉장 진열장(연어 · 참치 · 흰살 · 새우 · 성게 · 초록 잎)
      const x0 = i + 0.02, x2 = i1 - 0.02, y0 = j + 0.04, y2 = j1 - 0.1, dk = '#3a2a1e';
      B3(x0, y0, x2, y2, 0, h - 4, dk);
      for (let x = x0 + 0.25; x < x2 - 0.1; x += 0.5) quadY(y2 + 0.002, x, x + 0.03, 4, h - 6, mix(dk, '#000000', 0.3));
      box(x0 - 0.05, y0, x2 + 0.05, y2 + 0.08, h - 4, h, '#e0c08a', '#c8a470', '#a88654');
      const yc0 = y0 + 0.06, yc1 = y0 + 0.42, zc = h + 1;
      B3(x0 + 0.1, yc0, x2 - 0.1, yc1, h, zc, '#c8ccd0');
      top(x0 + 0.12, yc0 + 0.02, x2 - 0.12, yc1 - 0.02, zc + 0.2, '#e8eef0');
      const fish = ['#f08a5a', '#c8283a', '#f2ece0', '#f6a07a', '#e8b83a', '#f08a5a', '#a81e2a'];
      for (let x = x0 + 0.25, n = 0; x < x2 - 0.25; x += 0.3, n++) {
        const col = fish[n % fish.length];
        if (n % 4 === 3) { top(x, yc0 + 0.1, x + 0.2, yc1 - 0.1, zc + 0.5, '#3a8a3a'); continue; }
        B3(x, yc0 + 0.1, x + 0.22, yc1 - 0.1, zc, zc + 3, col);
        if (col === '#f08a5a' || col === '#f6a07a') for (let q = 0; q < 3; q++) top(x + 0.04 + q * 0.06, yc0 + 0.1, x + 0.06 + q * 0.06, yc1 - 0.1, zc + 3.1, '#fde8d8', 0.8);
      }
      poly([P(x0 + 0.1, yc1, zc), P(x2 - 0.1, yc1, zc), P(x2 - 0.1, yc1 - 0.1, zc + 12), P(x0 + 0.1, yc1 - 0.1, zc + 12)], '#d8eef4', 0.28);
      top(x0 + 0.1, yc0, x2 - 0.1, yc1 - 0.1, zc + 12, '#e8f6fa', 0.18);
      line(P(x0 + 0.1, yc1 - 0.1, zc + 12), P(x2 - 0.1, yc1 - 0.1, zc + 12), '#c8d0d6', 1);
      for (let x = x0 + 0.6; x < x2 - 0.3; x += 1.2) { top(x, y2 - 0.25, x + 0.3, y2 - 0.08, h + 0.4, '#5a7a3a'); disc(x + 0.45, y2 - 0.16, h + 0.6, 2, 1.2, '#2a1a12'); line(P(x - 0.2, y2 - 0.12, h + 1), P(x + 0.1, y2 - 0.12, h + 1), '#c8a070', 1); }
      break;
    }
    case 'jpback': {
      // 일식 주방 뒤 조리대 (벽에 붙음, 위 찬장 없음): 짙은 나무 문짝 · 스테인리스 상판 · 큰 밥솥 · 쌓은 나무 그릇 · 도마와 칼 · 간장 병 · 작은 냄비
      const dk = '#3a2a1e', x0 = i + 0.02, x2 = i1 - 0.02, y0 = j + 0.04, y2 = j1 - 0.2;
      B3(x0, y0, x2, y2, 0, h - 3, dk);
      for (let x = x0 + 0.05; x < x2 - 0.05; x += 0.5) { quadY(y2 + 0.002, x, x + 0.46, 3, h - 6, mix(dk, '#ffffff', 0.08)); dot(x + 0.4, y2, h - 10, '#c8ccd0', 1, 3); }
      box(x0 - 0.02, y0, x2 + 0.02, y2 + 0.03, h - 3, h, '#d8dce0', '#b8bcc0', '#9a9ea2');
      { const xr = x0 + 0.6; B3(xr - 0.25, y0 + 0.12, xr + 0.25, y2 - 0.12, h, h + 12, '#d8dce0'); box(xr - 0.27, y0 + 0.1, xr + 0.27, y2 - 0.1, h + 12, h + 14, '#e8ecee', '#c8ccd0', '#a8acb0'); dot(xr, y2 - 0.12, h + 6, '#2aa86a', 2, 1); }
      for (let n = 0; n < 4; n++) disc(x0 + 1.5, j + 0.45, h + 1 + n * 2.4, 4.2 - n * 0.2, 2, n % 2 ? '#8a5a32' : '#a06a3a');
      top(x0 + 2.3, y0 + 0.15, x0 + 3.2, y2 - 0.08, h + 1.2, '#e8d8b0'); line(P(x0 + 2.5, j + 0.45, h + 1.6), P(x0 + 3.0, j + 0.4, h + 1.6), '#d8dce0', 1.5);
      B3(x0 + 3.6, y0 + 0.3, x0 + 3.7, y0 + 0.4, h, h + 7, '#2a1a12'); B3(x0 + 3.62, y0 + 0.32, x0 + 3.68, y0 + 0.38, h + 7, h + 9, '#c8283a');
      disc(x2 - 0.9, j + 0.45, h + 3, 5, 2.6, '#9aa0a6'); disc(x2 - 0.9, j + 0.45, h + 4, 4.2, 2, '#c8ccd0');
      disc(x2 - 0.4, j + 0.45, h + 3, 4, 2.2, '#2a2a2e'); dot(x2 - 0.4, j + 0.45, h + 6, '#e8e8e8', 1, 2);
      break;
    }
    case 'jtable': {
      // 낮은 좌식 탁자: 짙은 나무 · 쟁반 · 찻주전자와 잔 · 간장병 · 양쪽 방석
      const cx = i + 0.5, cy = j + 0.5;
      for (const yy of [cy - 0.38, cy + 0.38]) box(cx - 0.22, yy - 0.1, cx + 0.22, yy + 0.1, 0, 2.5, '#8a2a32', '#6a1e26', '#52161c');
      for (const [x, y] of [[cx - 0.32, cy - 0.22], [cx + 0.26, cy - 0.22], [cx - 0.32, cy + 0.18], [cx + 0.26, cy + 0.18]] as const) B3(x, y, x + 0.06, y + 0.06, 0, h - 3, '#2a1e14');
      box(cx - 0.38, cy - 0.28, cx + 0.38, cy + 0.28, h - 3, h, '#4a3424', '#3a2a1e', '#2a1e14');
      top(cx - 0.25, cy - 0.15, cx + 0.1, cy + 0.15, h + 0.4, '#1e1e1e'); top(cx - 0.23, cy - 0.13, cx + 0.08, cy + 0.13, h + 0.5, '#8a2a2a');
      disc(cx - 0.08, cy, h + 4, 3, 2.6, '#5a6a5a'); dot(cx - 0.08, cy, h + 7, '#3a4a3a', 2, 1);
      disc(cx + 0.22, cy - 0.1, h + 1.5, 1.6, 1.2, '#f2efe4'); disc(cx + 0.22, cy + 0.12, h + 1.5, 1.6, 1.2, '#f2efe4');
      B3(cx + 0.24, cy - 0.24, cx + 0.3, cy - 0.18, h, h + 5, '#e8e4dc'); B3(cx + 0.25, cy - 0.23, cx + 0.29, cy - 0.19, h + 5, h + 7, '#c8283a');
      break;
    }
    // ═════════ 고깃집 ═════════
    case 'grilltable': {
      // 불판 식탁 (두 칸): 스테인리스 상판 가운데 숯불 · 석쇠 위 고기 · 반찬 접시 · 위에서 내려오는 은빛 배기 덕트 · 뒤 둥근 의자
      const x0 = i + 0.08, x2 = i1 - 0.08, y0 = j + 0.12, y2 = j1 - 0.12;
      for (let x = x0 + 0.2; x < x2 - 0.1; x += 0.55) B3(x, j + 0.02, x + 0.24, j + 0.12, 0, 11, '#8a2a22'); // 뒤 둥근 의자
      for (const [x, y] of [[x0 + 0.05, y0 + 0.05], [x2 - 0.13, y0 + 0.05], [x0 + 0.05, y2 - 0.13], [x2 - 0.13, y2 - 0.13]] as const) B3(x, y, x + 0.08, y + 0.08, 0, h - 3, '#3a3a3e');
      B3(x0 + 0.1, y0 + 0.1, x2 - 0.1, y2 - 0.1, h - 10, h - 3, '#5a5a5e');
      box(x0, y0, x2, y2, h - 3, h, '#c8ccd0', '#a8acb0', '#8a8e92');
      const xc = (x0 + x2) / 2, yc = (y0 + y2) / 2;
      const [gx, gy] = P(xc, yc, h + 0.5); const GX = Math.round(gx), GY = Math.round(gy);
      g.fillStyle = '#1e1e1e'; g.beginPath(); g.ellipse(GX, GY, 11, 5.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = night ? '#ff6a2a' : '#e8502a'; g.beginPath(); g.ellipse(GX, GY, 8.5, 4.2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffb04a'; for (const [dx, dy] of [[-4, 0], [2, -1], [5, 1], [-1, 2], [-6, -1]]) g.fillRect(GX + dx, GY + dy, 2, 1);
      g.strokeStyle = '#6a6a6e'; g.lineWidth = 1; for (let k = -8; k <= 8; k += 2) { g.beginPath(); g.moveTo(GX + k, GY - 4.2 * Math.sqrt(Math.max(0, 1 - (k / 9) ** 2))); g.lineTo(GX + k, GY + 4.2 * Math.sqrt(Math.max(0, 1 - (k / 9) ** 2))); g.stroke(); }
      for (const [dx, dy, col] of [[-5, -1, '#d87a6a'], [-1, 1, '#c86a5a'], [3, -1, '#b8584a'], [6, 1, '#d88a7a']] as const) { g.fillStyle = col; g.fillRect(GX + dx, GY + dy, 4, 2); g.fillStyle = '#f2e0d8'; g.fillRect(GX + dx, GY + dy, 4, 1); }
      for (const [x, y, col] of [[x0 + 0.2, y2 - 0.2, '#c8302a'], [x0 + 0.38, y2 - 0.16, '#5a8a3a'], [x2 - 0.38, y2 - 0.16, '#e8c84a'], [x2 - 0.2, y2 - 0.2, '#f2f0ea'], [x0 + 0.2, y0 + 0.2, '#3a7a3a'], [x2 - 0.2, y0 + 0.2, '#c8302a']] as const) { disc(x, y, h + 0.6, 2.8, 1.6, '#f6f6f2'); disc(x, y, h + 1, 1.8, 1, col); }
      for (const x of [x0 + 0.5, x2 - 0.5]) { line(P(x, y2 - 0.08, h + 0.6), P(x + 0.2, y2 - 0.08, h + 0.6), '#d8dce0', 1); disc(x - 0.1, y2 - 0.1, h + 1, 1.3, 1, '#2a8a3a'); }
      // 배기 덕트: 불판 위 종 모양 후드 → 천장까지 곧은 관 (마디 띠)
      const zh = h + 22, zt = 96;
      const hood: Pt[] = []; for (let n = 0; n <= 16; n++) { const t = (n / 16) * Math.PI * 2; hood.push(P(xc + Math.cos(t) * 0.24, yc + Math.sin(t) * 0.24, zh)); }
      poly([P(xc - 0.24, yc + 0.17, zh), P(xc + 0.17, yc - 0.24, zh), P(xc + 0.09, yc - 0.09, zh + 8), P(xc - 0.09, yc + 0.09, zh + 8)], '#b8bcc0');
      poly(hood, '#d8dce0'); { const [a, b] = P(xc, yc, zh); g.fillStyle = '#4a4a4e'; g.beginPath(); g.ellipse(a, b, 8, 4, 0, 0, Math.PI * 2); g.fill(); }
      const pw = 0.09; poly([P(xc - pw, yc + pw, zh + 8), P(xc + pw, yc - pw, zh + 8), P(xc + pw, yc - pw, zt), P(xc - pw, yc + pw, zt)], '#c8ccd0');
      poly([P(xc - pw * 0.2, yc + pw * 0.2, zh + 8), P(xc + pw * 0.2, yc - pw * 0.2, zh + 8), P(xc + pw * 0.2, yc - pw * 0.2, zt), P(xc - pw * 0.2, yc + pw * 0.2, zt)], '#eef0f2');
      for (let z = zh + 20; z < zt; z += 22) poly([P(xc - pw, yc + pw, z), P(xc + pw, yc - pw, z), P(xc + pw, yc - pw, z + 2), P(xc - pw, yc + pw, z + 2)], '#9a9ea2');
      if (night) glow(xc, yc, h + 3, 16, 'rgba(255,120,50,A)', 0.25);
      break;
    }
    default: return false;
  }
  return true;
}

// ═════════ 벽 (뒤 벽 y = 1 · 왼쪽 벽 x = 1) ═════════
export interface WCtx {
  g: CanvasRenderingContext2D;
  P: (x: number, y: number, z: number) => Pt;
  poly: (pts: Pt[], col: string, a?: number) => void;
  W: number; H: number; night: boolean; info: InteriorInfo; seoul: boolean;
  sconce: (x: number, y: number, cold?: boolean) => void;
}
/** 왼쪽 벽 창을 그리지 않는 업종 (벽을 제 살림으로 채운다) */
export const NOWIN120 = new Set(['dispensary', 'watch', 'jewel', 'optic', 'tailor', 'boutique', 'gadget', 'travel', 'pizza', 'jp', 'kbbq', 'cn', 'kr']); // 164차 사원 · 법당은 제 창(격자창 · 꽃살문)
/** 120차 업종별 벽 장식 — 글자는 쓰지 않는다 (그림 · 모양으로만) */
export function drawStyleWalls(c: WCtx) {
  const { g, P, poly, W, H, night, info } = c, st = info.style ?? '';
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const ringR = (xc: number, zc: number, rx: number, rz: number, col: string, a = 1) => { const pts: Pt[] = []; for (let k = 0; k <= 22; k++) { const t = (k / 22) * Math.PI * 2; pts.push(P(xc + Math.cos(t) * rx, 1, zc + Math.sin(t) * rz)); } poly(pts, col, a); };
  const ringL = (yc: number, zc: number, ry: number, rz: number, col: string, a = 1) => { const pts: Pt[] = []; for (let k = 0; k <= 22; k++) { const t = (k / 22) * Math.PI * 2; pts.push(P(1, yc + Math.cos(t) * ry, zc + Math.sin(t) * rz)); } poly(pts, col, a); };
  const handR = (xc: number, zc: number, ang: number, len: number, col: string) => { const a = P(xc, 1, zc), b = P(xc + Math.sin(ang) * len, 1, zc + Math.cos(ang) * len * 30); g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const frameR = (x0: number, x2: number, z0: number, z1: number, inner: string, edge: string) => { onR(x0, x2, z0, z1, edge); onR(x0 + 0.07, x2 - 0.07, z0 + 2, z1 - 2, inner); };
  const frameL = (y0: number, y2: number, z0: number, z1: number, inner: string, edge: string) => { onL(y0, y2, z0, z1, edge); onL(y0 + 0.07, y2 - 0.07, z0 + 2, z1 - 2, inner); };
  const sconceR = (x: number, z: number, cold = false) => { const [a, b] = P(x, 1, z); c.sconce(a, b, cold); };
  const sconceL = (y: number, z: number, cold = false) => { const [a, b] = P(1, y, z); c.sconce(a, b, cold); };
  const wains = (col: string, z1: number, rail: string) => { onR(1, W - 1, 0, z1, col); onL(1, H - 1, 0, z1, mix(col, '#000000', 0.15)); for (let x = 1.6; x < W - 1; x += 1.2) onR(x, x + 0.03, 3, z1 - 3, mix(col, '#000000', 0.3)); for (let y = 1.6; y < H - 1; y += 1.2) onL(y, y + 0.03, 3, z1 - 3, mix(col, '#000000', 0.35)); onR(1, W - 1, z1, z1 + 1.5, rail); onL(1, H - 1, z1, z1 + 1.5, rail); };
  const trackLights = (cold: boolean) => {
    onR(1.2, W - 1.2, 95, 96.5, '#1e1e22'); onL(1.2, H - 1.2, 95, 96.5, '#1e1e22');
    for (let x = 2; x < W - 1.5; x += 2.2) { const [a, b] = P(x, 1, 93); g.fillStyle = '#1e1e22'; g.fillRect(Math.round(a) - 2, Math.round(b) - 2, 4, 4); const gr = g.createLinearGradient(a, b, a, b + 40); gr.addColorStop(0, `rgba(255,${cold ? 250 : 236},${cold ? 240 : 190},${night ? 0.32 : 0.2})`); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(a - 2, b + 2); g.lineTo(a + 2, b + 2); g.lineTo(a + 12, b + 40); g.lineTo(a - 12, b + 40); g.closePath(); g.fill(); }
    for (let y = 2.2; y < H - 1.5; y += 2.2) { const [a, b] = P(1, y, 93); g.fillStyle = '#1e1e22'; g.fillRect(Math.round(a) - 2, Math.round(b) - 2, 4, 4); }
  };

  if (st === 'dispensary') {
    // 짙은 나무 허리벽 · 계산대 뒤 초록 네온 잎 (글자 없이) · 왼쪽 벽 액자 둘 · 초록빛 벽등
    wains('#2a2420', 28, '#3ac86a');
    { const xc = 7.9, zc = 70; const [cx, cy] = P(xc, 1, zc); const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 40); gr.addColorStop(0, `rgba(90,255,140,${night ? 0.35 : 0.18})`); gr.addColorStop(1, 'rgba(90,255,140,0)'); g.fillStyle = gr; g.fillRect(cx - 40, cy - 40, 80, 80);
      for (const [ang, len] of [[0, 18], [0.55, 15], [-0.55, 15], [1.1, 11], [-1.1, 11], [1.55, 7], [-1.55, 7]] as const) { const tip = P(xc + Math.sin(ang) * len / 30, 1, zc + Math.cos(ang) * len), l = P(xc + Math.sin(ang - 0.18) * len / 60, 1, zc + Math.cos(ang - 0.18) * len / 2), r = P(xc + Math.sin(ang + 0.18) * len / 60, 1, zc + Math.cos(ang + 0.18) * len / 2); g.strokeStyle = night ? '#8affb0' : '#3ac86a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(l[0], l[1]); g.lineTo(tip[0], tip[1]); g.lineTo(r[0], r[1]); g.closePath(); g.stroke(); }
      const st2 = P(xc, 1, zc - 14); g.beginPath(); g.moveTo(cx, cy); g.lineTo(st2[0], st2[1]); g.stroke(); }
    frameL(2.2, 3.6, 48, 80, '#2e4a32', '#c9a23e'); frameL(5.4, 6.8, 48, 80, '#3a5a2a', '#c9a23e');
    sconceL(4.5, 66); sconceR(9.6, 66);
    return;
  }
  if (st === 'watch' || st === 'jewel' || st === 'optic') {
    if (st === 'watch') {
      wains('#2e1e14', 30, '#c9a23e');
      // 진열장 위 시계 넷 (금 · 은 · 팔각 · 네모, 가리키는 때가 저마다)
      [[1.9, '#c9a23e', '#f4efe0', 0], [3.15, '#d8dce0', '#1e2a3e', 1], [4.4, '#5a3420', '#f4efe0', 2], [5.6, '#c9a23e', '#24372f', 3]].forEach(([x, rim, face, n]) => {
        const xc = x as number, k = n as number;
        if (k === 2) { onR(xc - 0.36, xc + 0.36, 69, 91, rim as string); onR(xc - 0.3, xc + 0.3, 71, 89, face as string); } else { ringR(xc, 80, 0.38, 11, rim as string); ringR(xc, 80, 0.31, 9, face as string); }
        handR(xc, 80, 0.3 + k * 1.7, 0.18, face === '#f4efe0' ? '#1e1e1e' : '#f4efe0'); handR(xc, 80, 2.4 + k * 0.9, 0.26, face === '#f4efe0' ? '#1e1e1e' : '#e8c860');
      });
      // 계산대 뒤 세계 시계판: 짙은 나무 판 · 놋쇠 테 · 시계 셋 · 이름 없는 놋쇠 판
      onR(6.2, W - 1.3, 46, 92, '#c9a23e'); onR(6.28, W - 1.38, 48, 90, '#3a2418');
      for (let q = 0; q < 3; q++) { const xc = 6.9 + q * 1.05; ringR(xc, 74, 0.38, 11, '#c9a23e'); ringR(xc, 74, 0.32, 9.4, '#f4efe0'); handR(xc, 74, q * 2.1, 0.16, '#1e1e1e'); handR(xc, 74, 1 + q * 1.4, 0.25, '#1e1e1e'); onR(xc - 0.3, xc + 0.3, 56, 59, '#c9a23e'); }
      // 왼쪽 벽: 시계 광고 액자 (짙은 초록 · 큰 금빛 문자판)
      frameL(5.1, 6.9, 54, 90, '#1f3a2e', '#c9a23e');
      ringL(6, 72, 0.5, 13, '#c9a23e'); ringL(6, 72, 0.42, 11, '#f4efe0');
      { const a = P(1, 6, 72), b = P(1, 5.85, 78), d2 = P(1, 6.22, 70); g.strokeStyle = '#1e1e1e'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(a[0], a[1]); g.lineTo(d2[0], d2[1]); g.stroke(); }
      sconceL(2.3, 66); sconceL(7.9, 66); sconceR(9.6, 66);
    } else if (st === 'jewel') {
      wains('#e8dcc4', 26, '#b8902e');
      for (let q = 0; q < 3; q++) { const x0 = 1.4 + q * 1.5; onR(x0, x0 + 1.2, 62, 94, '#b8902e'); onR(x0 + 0.06, x0 + 1.14, 64, 92, night ? '#7a8aa0' : '#d8e4ea'); poly([P(x0 + 0.25, 1, 66), P(x0 + 0.38, 1, 66), P(x0 + 0.72, 1, 90), P(x0 + 0.59, 1, 90)], '#ffffff', 0.4); ringR(x0 + 0.6, 94, 0.6, 5, '#b8902e'); }
      // 계산대 뒤 자줏빛 벨벳 휘장 (주름 · 금 술 끈)
      for (let x = 6.2, n = 0; x < W - 1.2; x += 0.22, n++) onR(x, x + 0.22, 28, 94, n % 2 ? '#5a1e3a' : '#4a1830');
      onR(6.2, W - 1.2, 92, 96, '#b8902e');
      for (const x of [6.5, W - 1.6]) { onR(x - 0.05, x + 0.05, 52, 60, '#e8c860'); ringR(x, 50, 0.12, 3, '#e8c860'); }
      frameL(4.9, 6.9, 52, 90, '#3a2242', '#b8902e');
      { const [a, b] = P(1, 5.9, 72); const X = Math.round(a), Y = Math.round(b); for (let n = 0; n <= 14; n++) { const t = n / 14; g.fillStyle = '#f6f2ea'; g.fillRect(Math.round(X - 8 + t * 16), Math.round(Y - 4 + t * 8 * -0.5 + Math.sin(t * Math.PI) * 9), 2, 2); } g.fillStyle = '#d83a5a'; g.fillRect(X - 1, Y + 7, 3, 4); }
      sconceL(2.3, 66); sconceL(7.9, 66); sconceR(9.6, 66);
    } else {
      onR(1, W - 1, 0, 20, '#dfe6ea'); onR(1, W - 1, 20, 21.5, info.trim);
      onR(1.2, 6, 64, 70, info.trim); onR(1.3, 5.9, 66, 68, '#ffffff', night ? 0.9 : 0.6);
      frameR(6.3, W - 1.4, 40, 90, '#e6eef4', '#2a5a8a');
      { const [a, b] = P(8, 1, 64); const X = Math.round(a), Y = Math.round(b); g.strokeStyle = '#1e1e22'; g.lineWidth = 3; g.beginPath(); g.ellipse(X - 9, Y + 4, 8, 6, 0.46, 0, Math.PI * 2); g.ellipse(X + 9, Y - 5, 8, 6, 0.46, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(X - 2, Y - 1); g.lineTo(X + 2, Y - 2); g.stroke(); }
      // 왼쪽 벽 시력표
      onL(1.7, 2.7, 40, 84, '#f6f6f2'); for (let r = 0; r < 7; r++) { const half = 0.32 - r * 0.04; onL(2.2 - half, 2.2 + half, 78 - r * 5.4, 80.5 - r * 5.4, '#1e1e1e'); }
      sconceL(7.9, 66, true); sconceR(9.6, 66, true);
    }
    return;
  }
  if (st === 'tailor') {
    wains('#5a3a26', 24, '#8a5a36');
    for (let q = 0; q < 3; q++) { // 원단장 위 양복 그림 셋
      const x0 = 1.4 + q * 1.55; frameR(x0, x0 + 1.15, 64, 94, '#f2ead6', '#3a2418');
      const [a, b] = P(x0 + 0.58, 1, 84); const X = Math.round(a), Y = Math.round(b);
      g.fillStyle = '#3a3a40'; g.fillRect(X - 1, Y - 6, 2, 3); g.beginPath(); g.moveTo(X - 4, Y - 3); g.lineTo(X + 4, Y - 3); g.lineTo(X + 3, Y + 8); g.lineTo(X - 3, Y + 8); g.closePath(); g.fill();
      g.fillStyle = '#f2ead6'; g.beginPath(); g.moveTo(X - 1, Y - 3); g.lineTo(X + 1, Y - 3); g.lineTo(X, Y + 2); g.closePath(); g.fill(); g.fillStyle = '#3a3a40'; g.fillRect(X - 3, Y + 8, 2, 7); g.fillRect(X + 1, Y + 8, 2, 7);
    }
    // 재단 탁자 뒤: 종이 패턴 걸이 · 걸린 줄자 · 큰 가위 그림판
    onR(6.2, W - 1.3, 88, 90, '#3a2418');
    for (let q = 0; q < 4; q++) { const x = 6.5 + q * 0.75; onR(x + 0.02, x + 0.06, 84, 88, '#8a8a8a'); poly([P(x - 0.2, 1, 84), P(x + 0.3, 1, 84), P(x + 0.36, 1, 58 - q * 3), P(x - 0.1, 1, 52 - (q % 2) * 6)], ['#e8d8b0', '#dcc898', '#f2e6c8', '#e2d0a4'][q]); }
    { const a = P(W - 1.6, 1, 86); g.strokeStyle = '#f2c84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + 1, a[1] + 34); g.stroke(); g.fillStyle = '#c8283a'; g.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) + 32, 3, 3); }
    // 왼쪽 벽 원단 견본판 (작은 네모 칸)
    frameL(1.6, 3.4, 40, 84, '#efe6d2', '#3a2418');
    for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) onL(1.78 + q * 0.38, 2.08 + q * 0.38, 46 + r * 7.4, 51.5 + r * 7.4, SUITS[(r * 4 + q) % SUITS.length]);
    sconceL(7.9, 66); sconceR(5.9, 98 - 10);
    return;
  }
  if (st === 'boutique') {
    onR(1, W - 1, 0, 6, '#2a2a2e'); onL(1, H - 1, 0, 6, '#1e1e22');
    // 계산대 뒤 큰 패션 사진 (긴 실루엣 · 원피스)
    frameR(6.3, W - 1.3, 34, 92, '#e8dcd4', '#2a2a2e');
    { const [a, b] = P(8, 1, 62); const X = Math.round(a), Y = Math.round(b); g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(X, Y - 20, 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8384a'; g.beginPath(); g.moveTo(X - 4, Y - 16); g.lineTo(X + 4, Y - 16); g.lineTo(X + 3, Y - 6); g.lineTo(X + 9, Y + 14); g.lineTo(X - 9, Y + 14); g.lineTo(X - 3, Y - 6); g.closePath(); g.fill(); g.fillStyle = '#2a2a2e'; g.fillRect(X - 3, Y + 14, 2, 8); g.fillRect(X + 1, Y + 14, 2, 8); }
    trackLights(false);
    return;
  }
  if (st === 'gadget') {
    onR(1, W - 1, 0, 8, '#d8dce2'); onL(1, H - 1, 0, 8, '#ccd0d6');
    const elec = (info.from.bd as { pois?: { t: string }[] } | undefined)?.pois?.[0]?.t === 'electronics';
    const scene = (draw: (x0: number, x2: number, z0: number, z1: number) => void, x0: number, x2: number, z0: number, z1: number, k: number) => {
      const sky = [['#2a5a9a', '#6aa8e8', '#f2c88a'], ['#3a2a6a', '#c85a8a', '#f2a85a'], ['#1e6a8a', '#4ac8c8', '#e8f2f2']][k % 3];
      for (let n = 0; n < 3; n++) draw(x0, x2, z1 - ((z1 - z0) * (n + 1)) / 3, z1 - ((z1 - z0) * n) / 3), poly([P(x0, 1, z1 - ((z1 - z0) * (n + 1)) / 3), P(x2, 1, z1 - ((z1 - z0) * (n + 1)) / 3), P(x2, 1, z1 - ((z1 - z0) * n) / 3), P(x0, 1, z1 - ((z1 - z0) * n) / 3)], sky[n]);
      poly([P(x0, 1, z0), P(x0 + (x2 - x0) * 0.4, 1, z0 + (z1 - z0) * 0.45), P(x0 + (x2 - x0) * 0.7, 1, z0 + (z1 - z0) * 0.25), P(x2, 1, z0 + (z1 - z0) * 0.4), P(x2, 1, z0)], '#1e2a3a', 0.85);
    };
    if (elec) { // 계산대 뒤 TV 벽 2 × 2
      for (let q = 0; q < 4; q++) { const x0 = 6.3 + (q % 2) * 1.75, z0 = q < 2 ? 62 : 34; onR(x0, x0 + 1.65, z0, z0 + 25, '#121216'); scene(() => undefined, x0 + 0.08, x0 + 1.57, z0 + 2, z0 + 23, q); }
    } else { // 큰 휴대폰 광고판 (둥근 모서리 몸 · 빛나는 화면)
      frameR(6.3, W - 1.3, 34, 92, '#eef2f6', '#2a2a2e');
      onR(7.6, 8.6, 40, 86, '#1e1e22'); scene(() => undefined, 7.66, 8.54, 43, 83, 1);
      onR(8.02, 8.18, 84, 85, '#3a3a40');
    }
    // 왼쪽 벽 납작한 TV 셋
    for (let q = 0; q < 3; q++) { const y0 = 1.8 + q * 2.1; poly([P(1, y0, 44), P(1, y0 + 1.6, 44), P(1, y0 + 1.6, 70), P(1, y0, 70)], '#121216'); const sky = ['#2a5a9a', '#c85a8a', '#4ac8c8'][q]; poly([P(1, y0 + 0.07, 46), P(1, y0 + 1.53, 46), P(1, y0 + 1.53, 68), P(1, y0 + 0.07, 68)], sky); poly([P(1, y0 + 0.07, 46), P(1, y0 + 0.8, 46), P(1, y0 + 1.53, 58), P(1, y0 + 1.53, 46)], '#1e2a3a', 0.6); poly([P(1, y0 + 0.2, 48), P(1, y0 + 0.4, 48), P(1, y0 + 0.9, 66), P(1, y0 + 0.7, 66)], '#ffffff', 0.15); }
    onR(1.2, W - 1.2, 97, 99, '#ffffff', night ? 1 : 0.8); onL(1.2, H - 1.2, 97, 99, '#ffffff', night ? 1 : 0.8);
    { const [a, b] = P(W / 2, 1, 98); const gr = g.createLinearGradient(a, b, a, b + 50); gr.addColorStop(0, `rgba(240,248,255,${night ? 0.25 : 0.12})`); gr.addColorStop(1, 'rgba(240,248,255,0)'); g.fillStyle = gr; g.fillRect(a - 140, b, 280, 50); }
    return;
  }
  if (st === 'travel') {
    onR(1, W - 1, 0, 10, info.trim); onL(1, H - 1, 0, 10, mix(info.trim, '#000000', 0.2));
    // 뒤 벽 세계 지도 (바다 · 대륙 · 붉은 점선 항로 · 작은 비행기)
    frameR(1.5, W - 1.5, 50, 94, '#bfe0ee', '#2a4a5a');
    const land = (pts: [number, number][], col: string) => poly(pts.map(([x, z]) => P(x, 1, z)), col);
    land([[2.0, 86], [2.9, 88], [3.4, 82], [3.0, 72], [2.6, 66], [2.4, 74], [1.9, 80]], '#8ac08a'); land([[2.7, 62], [3.1, 64], [3.2, 56], [2.9, 53], [2.7, 56]], '#8ac08a');
    land([[4.3, 86], [5.2, 89], [6.0, 87], [7.4, 88], [8.4, 84], [8.0, 76], [7.0, 72], [6.0, 74], [5.0, 76], [4.5, 80]], '#9ac890'); land([[4.9, 72], [5.6, 72], [5.8, 62], [5.3, 56], [4.9, 62]], '#e2d29a');
    land([[7.7, 60], [8.6, 62], [8.8, 56], [8.1, 54]], '#e2d29a');
    for (let t = 0; t <= 1; t += 0.06) { const x = 3 + t * 4.4, z = 76 + Math.sin(t * Math.PI) * 12; const [a, b] = P(x, 1, z); g.fillStyle = '#d8302a'; g.fillRect(Math.round(a), Math.round(b), 2, 1); }
    { const [a, b] = P(5.2, 1, 88); const X = Math.round(a), Y = Math.round(b); g.fillStyle = '#ffffff'; g.fillRect(X - 3, Y, 7, 1); g.fillRect(X, Y - 2, 1, 5); g.fillRect(X + 3, Y - 1, 1, 2); }
    // 왼쪽 벽 바다 포스터 · 설산 포스터
    frameL(1.6, 3.0, 44, 86, '#7ac8e8', '#ffffff');
    onL(1.68, 2.92, 46, 58, '#e8d8a8'); onL(1.68, 2.92, 58, 66, '#2a8ab8'); ringL(2.5, 78, 0.18, 5, '#f8d86a');
    { const [a, b] = P(1, 2.0, 58); const X = Math.round(a), Y = Math.round(b); g.fillStyle = '#6a4428'; g.fillRect(X, Y - 16, 2, 16); g.fillStyle = '#2a8a3a'; for (const [dx, dy] of [[-5, -16], [2, -17], [-2, -19], [4, -14]]) { g.beginPath(); g.ellipse(X + dx, Y + dy, 4, 2, dx * 0.1, 0, Math.PI * 2); g.fill(); } }
    frameL(6.1, 7.6, 34, 70, '#cfe6f2', '#ffffff');
    poly([P(1, 6.18, 38), P(1, 6.6, 58), P(1, 6.9, 52), P(1, 7.2, 64), P(1, 7.52, 42), P(1, 7.52, 38)], '#5a6a7a'); poly([P(1, 6.5, 54), P(1, 6.6, 58), P(1, 6.72, 54)], '#ffffff'); poly([P(1, 7.1, 60), P(1, 7.2, 64), P(1, 7.3, 60)], '#ffffff');
    sconceL(4.9, 70); sconceR(9.6, 70);
    return;
  }
  if (st === 'pizza') {
    // 벽돌 허리벽 · 초록 띠 · 칠판(서울은 한국어 메뉴판이 대신) · 왼쪽 벽 토스카나 풍경화 · 창 하나 · 줄 전구
    const brick = (along: 'R' | 'L', a0: number, a1: number, z1: number) => {
      const q = along === 'R' ? onR : onL;
      q(a0, a1, 0, z1, '#b0603e');
      for (let z = 4, r = 0; z < z1; z += 4, r++) { q(a0, a1, z, z + 0.6, '#e8d8c0', 0.7); for (let a = a0 + (r % 2) * 0.16; a < a1; a += 0.32) q(a, a + 0.03, z - 3.4, z, '#e8d8c0', 0.7); }
    };
    brick('R', 1, W - 1, 40); brick('L', 1, H - 1, 26); onR(1, W - 1, 40, 42, info.trim); onL(1, H - 1, 26, 28, info.trim);
    if (!c.seoul) {
      onR(4.4, 7.6, 52, 86, '#5a3a22'); onR(4.48, 7.52, 54, 84, '#2a2e2a');
      { const [a, b] = P(5.2, 1, 70); const X = Math.round(a), Y = Math.round(b); g.strokeStyle = '#efe8d8'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, Y, 9, 7, 0.46, 0, Math.PI * 2); g.stroke(); for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI; g.beginPath(); g.moveTo(X - Math.cos(t) * 9, Y - Math.sin(t) * 7 - Math.cos(t) * 4); g.lineTo(X + Math.cos(t) * 9, Y + Math.sin(t) * 7 + Math.cos(t) * 4); g.stroke(); } }
      for (let r = 0; r < 5; r++) { const [a, b] = P(6.0, 1, 80 - r * 5), [a2, b2] = P(7.3 - (r % 2) * 0.3, 1, 80 - r * 5); g.strokeStyle = '#efe8d8'; g.beginPath(); g.moveTo(a, b); g.lineTo(a2, b2); g.stroke(); }
    }
    frameL(4.9, 7.4, 46, 80, '#c8d8a8', '#5a3a22');
    poly([P(1, 4.97, 48), P(1, 4.97, 62), P(1, 5.6, 66), P(1, 6.3, 60), P(1, 7.33, 66), P(1, 7.33, 48)], '#7aa84a'); poly([P(1, 4.97, 48), P(1, 4.97, 54), P(1, 6.0, 58), P(1, 7.33, 52), P(1, 7.33, 48)], '#c8a85a');
    for (const y of [5.6, 6.6]) poly([P(1, y - 0.06, 58), P(1, y + 0.06, 58), P(1, y, 74)], '#2a4a22');
    poly([P(1, 2.0, 34), P(1, 3.4, 34), P(1, 3.4, 74), P(1, 2.0, 74)], mix(info.trim, '#000000', 0.3)); poly([P(1, 2.08, 37), P(1, 3.32, 37), P(1, 3.32, 71), P(1, 2.08, 71)], night ? '#22304a' : '#a8c8d8');
    const bulbs = (along: 'R' | 'L', a0: number, a1: number) => { for (let a = a0; a < a1; a += 0.5) { const sag = Math.sin(((a - a0) / 1.5) * Math.PI) * 3; const [x, y] = along === 'R' ? P(a, 1, 92 - Math.abs(sag)) : P(1, a, 92 - Math.abs(sag)); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 2); g.fillStyle = night ? '#ffe08a' : '#f6e2a8'; g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 3, 3); if (night) { const gr = g.createRadialGradient(x, y + 2, 0.5, x, y + 2, 9); gr.addColorStop(0, 'rgba(255,210,120,0.5)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(x - 9, y - 7, 18, 18); } } };
    bulbs('R', 1.3, W - 1.2); bulbs('L', 1.3, H - 1.2);
    sconceL(4.2, 66);
    return;
  }
  if (st === 'jp') {
    // 검은 나무 기둥과 들보 · 주방 위 쪽빛 노렌(흰 문장) · 흰 종이 등 둘 · 왼쪽 벽 장지문(빛이 비친다)
    for (const x of [1.05, 4, W - 1.05]) onR(x - 0.06, x + 0.06, 0, 100, '#3a2a1e');
    onR(1, W - 1, 94, 100, '#3a2a1e'); onL(1, H - 1, 94, 100, '#2e2016');
    const n0 = c.seoul ? 7.0 : 4.3, nn = Math.floor((W - 1.2 - n0) / 1.22); // 서울은 왼쪽에 한국어 메뉴판이 걸린다
    for (let q = 0; q < nn; q++) { const x = n0 + q * 1.22; onR(x, x + 1.16, 70, 93, '#1e3a6a'); onR(x, x + 1.16, 91, 93, '#16305a'); }
    { const xm = n0 + 1.22 * (nn / 2) - 0.03; ringR(xm, 81, 0.42, 7.5, '#f2efe4'); ringR(xm, 81, 0.3, 5.2, '#1e3a6a'); ringR(xm, 81, 0.14, 2.6, '#f2efe4'); }
    const lantern = (x: number, z: number) => {
      const [a, b] = P(x, 1.4, z); const X = Math.round(a), Y = Math.round(b);
      g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, Y - 18); g.lineTo(X, Y - 10); g.stroke();
      if (night) { const gr = g.createRadialGradient(X, Y, 1, X, Y, 26); gr.addColorStop(0, 'rgba(255,220,150,0.45)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(X - 26, Y - 26, 52, 52); }
      g.fillStyle = '#1e1e1e'; g.fillRect(X - 4, Y - 11, 8, 2); g.fillRect(X - 4, Y + 9, 8, 2);
      g.fillStyle = night ? '#fff2d0' : '#f6f0e2'; g.beginPath(); g.ellipse(X, Y, 6, 9.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8283a'; g.fillRect(X - 6, Y - 2, 12, 4); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = -6; k <= 6; k += 3) g.fillRect(X - 6, Y + k, 12, 1);
    };
    lantern(2.4, 74); lantern(W - 1.8, 74);
    for (let y = 1.6; y < H - 1.4; y += 1.6) { poly([P(1, y, 16), P(1, y + 1.5, 16), P(1, y + 1.5, 84), P(1, y, 84)], '#3a2a1e'); poly([P(1, y + 0.06, 18), P(1, y + 1.44, 18), P(1, y + 1.44, 82), P(1, y + 0.06, 82)], night ? '#f6dca0' : '#f6f2e6'); for (let q = 1; q < 3; q++) poly([P(1, y + q * 0.5 - 0.015, 18), P(1, y + q * 0.5 + 0.015, 18), P(1, y + q * 0.5 + 0.015, 82), P(1, y + q * 0.5 - 0.015, 82)], '#3a2a1e'); for (let z = 30; z < 82; z += 13) poly([P(1, y + 0.06, z), P(1, y + 1.44, z), P(1, y + 1.44, z + 1), P(1, y + 0.06, z + 1)], '#3a2a1e'); }
    return;
  }
  if (st === 'kbbq') {
    // 나무 판벽 · (서울 밖) 먹글씨 나무 메뉴 패(글자 없이) · 왼쪽 벽 초록 병 포스터 · 고기 사진 액자
    for (let x = 1, n = 0; x < W - 1; x += 0.4, n++) onR(x, Math.min(x + 0.4, W - 1), 0, 100, n % 2 ? '#b89068' : '#a8805a');
    for (let y = 1, n = 0; y < H - 1; y += 0.4, n++) onL(y, Math.min(y + 0.4, H - 1), 0, 100, n % 2 ? '#a07a54' : '#94704c');
    onR(1, W - 1, 30, 32, '#5a3a22'); onL(1, H - 1, 30, 32, '#4a2e1a');
    if (!c.seoul) for (let q = 0; q < 6; q++) { const x = 1.5 + q * 0.7; onR(x, x + 0.52, 56, 90, '#e8d0a0'); onR(x, x + 0.52, 88, 90, '#6a4428'); for (let r = 0; r < 3; r++) onR(x + 0.2, x + 0.3, 80 - r * 7, 85 - r * 7, '#2a1a10'); onR(x + 0.14, x + 0.38, 59, 62, '#a81e1a'); }
    frameL(2.2, 3.6, 40, 84, '#d8ecd4', '#2a6a3a');
    { const [a, b] = P(1, 2.9, 50); const X = Math.round(a), Y = Math.round(b); g.fillStyle = '#2e8a4a'; g.fillRect(X - 2, Y - 26, 5, 22); g.fillRect(X - 1, Y - 31, 3, 6); g.fillStyle = '#f2f0ea'; g.fillRect(X - 2, Y - 18, 5, 6); g.fillStyle = '#e8f6ee'; g.fillRect(X + 6, Y - 9, 4, 5); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(X - 1, Y - 25, 1, 18); }
    frameL(5.6, 7.2, 50, 76, '#e8c8a0', '#3a2418');
    { const [a, b] = P(1, 6.4, 63); const X = Math.round(a), Y = Math.round(b); g.fillStyle = '#1e1e1e'; g.beginPath(); g.ellipse(X, Y, 9, 6, 0, 0, Math.PI * 2); g.fill(); for (const [dx, dy, col] of [[-5, -2, '#d87a6a'], [0, 1, '#c86a5a'], [4, -2, '#e08a7a']] as const) { g.fillStyle = col; g.fillRect(X + dx, Y + dy, 5, 3); g.fillStyle = '#f6e6de'; g.fillRect(X + dx, Y + dy, 5, 1); } }
    sconceL(4.7, 68); sconceR(9.6, 70);
    return;
  }
}
