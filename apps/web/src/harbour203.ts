// 203차 홍콩 완차이 물가 · 부두 끝 컨테이너 바 둘레의 소품 — 쿼터뷰 입체 (harbourprop 과 같은 좌표: 칸 가운데 바닥 = (cx, cy), i 한 칸 = (+32, +16), j 한 칸 = (−32, +16))
//   pplanter 원뿔로 다듬은 나무를 심은 긴 화분 (o = 0: i 방향 · 1: j 방향) · pumb 흰 파라솔 탁자 (의자 넷) · pvend 자판기 둘 · 노란 쓰레기통
//   prock 방파제 바위 무더기 (o = 변형) · pstep 둥글게 휘어 내려가는 계단식 돌 좌석 (나무 앉음판 · 앞의 파란 칠 길)
import type { PropPic } from './propgfx.ts';

type Pt = [number, number];
type G = CanvasRenderingContext2D;
type P3 = (i: number, j: number, z?: number) => Pt;
export const HARBOUR203 = new Set(['pplanter', 'pumb', 'pvend', 'prock', 'pstep']);

const isoAt = (cx: number, cy: number): P3 => (i, j, z = 0) => [cx + (i - j) * 32, cy + (i + j) * 16 - z];
function poly(g: G, pts: Pt[], fill: string, line?: string, lw = 1) {
  g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
function ell(g: G, x: number, y: number, rx: number, ry: number, fill: string) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); }
function box(g: G, P: P3, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, top: string, left: string, right: string, line?: string) {
  poly(g, [P(i0, j1, z0), P(i1, j1, z0), P(i1, j1, z1), P(i0, j1, z1)], left, line);
  poly(g, [P(i1, j0, z0), P(i1, j1, z0), P(i1, j1, z1), P(i1, j0, z1)], right, line);
  poly(g, [P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top, line);
}
function make(w: number, h: number, ax: number, ay: number, draw: (g: G, P: P3) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, isoAt(ax, ay));
  return { canvas: c, ax: ax / w, ay: ay / h };
}
const seeded = (n: number) => { let x = (n * 2654435761) >>> 0 || 1; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); };

export function harbour203(kind: string, o: number, night: boolean): PropPic | null {
  if (kind === 'pplanter') return planter(o & 1, o >> 1);
  if (kind === 'pumb') return umbrella(o);
  if (kind === 'pvend') return vending(night);
  if (kind === 'prock') return rocks(o);
  if (kind === 'pstep') return steps(o);
  return null;
}

/** 긴 화분: 회색 화강석 상자 · 원뿔로 다듬은 나무 둘 · 사이에 낮은 덤불 */
function planter(dir: number, v: number): PropPic {
  return make(140, 120, 70, 84, (g, P0) => {
    const P: P3 = (u, w, z = 0) => (dir ? P0(w, u, z) : P0(u, w, z));
    const [sx, sy] = P(0, 0, 0); ell(g, sx + 6, sy + 4, 42, 14, 'rgba(0,0,0,0.16)');
    const a0 = -0.8, a1 = 0.8, b0 = -0.3, b1 = 0.3;
    if (dir) box(g, P0, b0, a0, b1, a1, 0, 14, '#a8a49a', '#8c887e', '#7a766c'); else box(g, P0, a0, b0, a1, b1, 0, 14, '#a8a49a', '#8c887e', '#7a766c');
    if (dir) poly(g, [P0(b0 + 0.06, a0 + 0.06, 14), P0(b1 - 0.06, a0 + 0.06, 14), P0(b1 - 0.06, a1 - 0.06, 14), P0(b0 + 0.06, a1 - 0.06, 14)], '#3a2e22');
    else poly(g, [P0(a0 + 0.06, b0 + 0.06, 14), P0(a1 - 0.06, b0 + 0.06, 14), P0(a1 - 0.06, b1 - 0.06, 14), P0(a0 + 0.06, b1 - 0.06, 14)], '#3a2e22');
    const rnd = seeded(v * 31 + dir * 7 + 3);
    for (let k = 0; k < 5; k++) { const [x, y] = P(-0.6 + k * 0.3, 0.05, 14); ell(g, x, y - 3, 7, 4, k % 2 ? '#2e5a26' : '#3e7232'); ell(g, x - 2, y - 4.5, 3, 1.8, '#64984a'); } // 낮은 덤불
    for (const u of [-0.45, 0.45]) { // 원뿔 다듬은 나무
      const [x, y] = P(u, 0, 14), hgt = 34 + Math.round(rnd() * 8);
      g.fillStyle = '#5a4430'; g.fillRect(Math.round(x) - 1, Math.round(y) - 4, 2, 4);
      g.fillStyle = '#1c4624'; g.beginPath(); g.moveTo(x, y - hgt); g.lineTo(x + 10, y - 3); g.lineTo(x - 10, y - 3); g.closePath(); g.fill();
      g.fillStyle = '#2c6430'; g.beginPath(); g.moveTo(x, y - hgt); g.lineTo(x - 10, y - 3); g.lineTo(x - 1, y - 3); g.closePath(); g.fill();
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 3 ? '#3e7c3c' : '#5a9a4a'; g.fillRect(Math.round(x - 6 + (k % 4) * 2 + (k * 7) % 3 - (k > 5 ? 0 : 0)), Math.round(y - 8 - k * (hgt - 10) / 9), 2, 1); }
    }
  });
}

/** 흰 파라솔 탁자: 네모 나무 탁자 · 의자 넷 · 위로 펼친 베이지 파라솔 */
function umbrella(v: number): PropPic {
  return make(150, 170, 75, 130, (g, P) => {
    const [sx, sy] = P(0, 0, 0); ell(g, sx + 4, sy + 3, 48, 16, 'rgba(0,0,0,0.14)');
    for (const [a, b] of [[-0.42, 0], [0, -0.42]] as Pt[]) box(g, P, a - 0.14, b - 0.14, a + 0.14, b + 0.14, 0, 12, '#3a4a5a', '#2a3644', '#222c38'); // 뒤 의자
    box(g, P, -0.3, -0.3, 0.3, 0.3, 16, 19, '#c89a64', '#9a7446', '#8a6638'); // 탁자 판
    for (const [a, b] of [[-0.24, 0.24], [0.24, 0.24], [0.24, -0.24]] as Pt[]) { const [x, y] = P(a, b, 0), [, y1] = P(a, b, 16); g.fillStyle = '#3a3e42'; g.fillRect(Math.round(x) - 1, Math.round(y1), 2, Math.round(y - y1)); }
    for (const [a, b] of [[0.42, 0], [0, 0.42]] as Pt[]) box(g, P, a - 0.14, b - 0.14, a + 0.14, b + 0.14, 0, 12, '#3a4a5a', '#2a3644', '#222c38'); // 앞 의자
    const [px, py] = P(0, 0, 19), [tx, ty] = P(0, 0, 86);
    g.fillStyle = '#6a5a48'; g.fillRect(Math.round(px) - 1, Math.round(ty), 2, Math.round(py - ty));
    const col = ['#efe4cc', '#e8dcc0', '#f2ead6'][v % 3];
    g.fillStyle = col; g.beginPath(); g.moveTo(tx, ty - 12); g.lineTo(tx + 40, ty + 6); g.lineTo(tx, ty + 18); g.lineTo(tx - 40, ty + 6); g.closePath(); g.fill();
    g.fillStyle = 'rgba(150,130,100,0.35)'; g.beginPath(); g.moveTo(tx, ty - 12); g.lineTo(tx + 40, ty + 6); g.lineTo(tx, ty + 18); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,100,70,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx - 40, ty + 6); g.lineTo(tx, ty + 18); g.lineTo(tx + 40, ty + 6); g.stroke();
    for (const [x0, y0] of [[tx - 40, ty + 6], [tx, ty + 18], [tx + 40, ty + 6]] as Pt[]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x0 < tx ? 3 : x0 > tx ? -3 : 0), y0 + 4); g.stroke(); } // 늘어진 술
  });
}

/** 자판기 둘 (파랑 · 하양 — 음료 칸과 불 켜진 진열창) · 곁의 노란 쓰레기통 */
function vending(night: boolean): PropPic {
  return make(130, 150, 65, 110, (g, P) => {
    const [sx, sy] = P(0, 0, 0); ell(g, sx + 4, sy + 3, 40, 13, 'rgba(0,0,0,0.18)');
    const machine = (b0: number, b1: number, body: string, side: string, top: string, panel: string) => {
      box(g, P, -0.28, b0, 0.28, b1, 0, 62, top, body, side);
      poly(g, [P(-0.22, b1, 22), P(0.16, b1, 22), P(0.16, b1, 56), P(-0.22, b1, 56)], night ? '#fff6e0' : panel); // 진열창
      for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const [x, y] = P(-0.19 + k * 0.075, b1, 25 + r * 8); g.fillStyle = ['#e83a3a', '#3a8ad8', '#f2c832', '#3ab46a', '#ffffff'][(k + r) % 5]; g.fillRect(Math.round(x), Math.round(y) - 4, 2, 4); }
      poly(g, [P(-0.22, b1, 6), P(0.16, b1, 6), P(0.16, b1, 12), P(-0.22, b1, 12)], '#1a1e24'); // 꺼내는 칸
    };
    machine(-0.62, -0.06, '#2a7ad0', '#1e62ac', '#3a8ae0', '#cfe6f6');
    machine(0.0, 0.56, '#f2f4f6', '#d2d6da', '#ffffff', '#e8f0f6');
    box(g, P, 0.36, 0.14, 0.62, 0.4, 0, 26, '#f2c832', '#e2b01e', '#c89a14'); // 쓰레기통
    poly(g, [P(0.38, 0.16, 26), P(0.6, 0.16, 26), P(0.6, 0.38, 26), P(0.38, 0.38, 26)], '#3a3a3a');
  });
}

/** 방파제 바위: 거칠게 깬 회색 화강석 덩이들 (틈엔 이끼 · 물에 닿은 아래는 어둡다) */
function rocks(v: number): PropPic {
  return make(110, 80, 55, 54, (g, P) => {
    const rnd = seeded(v * 17 + 5);
    const [sx, sy] = P(0, 0, 0); ell(g, sx, sy + 4, 38, 12, 'rgba(10,26,40,0.28)');
    const n = 4 + (v % 3);
    const items: [number, number, number][] = [];
    for (let k = 0; k < n; k++) items.push([(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8, 8 + rnd() * 9]);
    items.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    for (const [a, b, r] of items) {
      const [x, y] = P(a, b, 2);
      const pts: Pt[] = [];
      for (let q = 0; q < 7; q++) { const ang = (q / 7) * Math.PI * 2 + rnd() * 0.5, rr = r * (0.75 + rnd() * 0.35); pts.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.62 - r * 0.25]); }
      poly(g, pts, '#7e7c76', 'rgba(40,40,38,0.5)');
      g.save(); g.beginPath(); pts.forEach(([px, py], q) => (q ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.clip();
      ell(g, x - r * 0.3, y - r * 0.5, r * 0.7, r * 0.4, '#a8a59c'); // 빛 받은 윗면
      ell(g, x + r * 0.4, y + r * 0.2, r * 0.7, r * 0.45, '#5e5c58'); // 그늘
      if (rnd() < 0.6) ell(g, x + r * 0.1, y + r * 0.35, r * 0.5, r * 0.18, 'rgba(60,90,50,0.6)'); // 이끼
      g.restore();
    }
    for (let k = 0; k < 5; k++) ell(g, 20 + k * 15, 60 + (k % 2) * 3, 4, 1.4, 'rgba(255,255,255,0.65)'); // 물결
  });
}

/** 계단식 돌 좌석: 둥글게 휘어 물가 쪽으로 내려간다 (회색 화강석 단 · 나무 앉음판) · 앞 보도의 파란 칠 길과 흰 X 표 · o = 0: 물이 +j 쪽 · 1: 물이 +i 쪽 */
function steps(o: number): PropPic {
  return make(300, 200, 150, 120, (g, P0) => {
    const P: P3 = (u, w, z = 0) => (o ? P0(w, u, z) : P0(u, w, z));
    // 파란 칠 길: 좌석 앞을 감싸 도는 띠 (안쪽 · 바깥 두 호)
    const arc = (r0: number, r1: number, col: string) => { g.beginPath(); for (let k = 0; k <= 24; k++) { const a = Math.PI * 0.05 + (k / 24) * Math.PI * 0.9, [x, y] = P(Math.cos(a) * r1 - 0.2, Math.sin(a) * r1 * 0.9 - 0.6, 0); if (k) g.lineTo(x, y); else g.moveTo(x, y); } for (let k = 24; k >= 0; k--) { const a = Math.PI * 0.05 + (k / 24) * Math.PI * 0.9, [x, y] = P(Math.cos(a) * r0 - 0.2, Math.sin(a) * r0 * 0.9 - 0.6, 0); g.lineTo(x, y); } g.closePath(); g.fillStyle = col; g.fill(); };
    arc(2.2, 2.75, '#3a5ab0'); arc(2.8, 3.0, '#4a6ac0');
    { const a = Math.PI * 0.5, [x, y] = P(Math.cos(a) * 2.45 - 0.2, Math.sin(a) * 2.45 * 0.9 - 0.6, 0); g.strokeStyle = 'rgba(240,244,250,0.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 7, y - 3); g.lineTo(x + 7, y + 3); g.moveTo(x + 7, y - 3); g.lineTo(x - 7, y + 3); g.stroke(); }
    // 단: 뒤(높은 단)부터 앞(낮은 단)으로 — 단마다 돌 옆면 · 나무 앉음판
    const tiers = 3;
    for (let t = 0; t < tiers; t++) {
      const r = 1.9 - t * 0.5, z1 = (tiers - t) * 10;
      const ring = (rr: number, z: number): Pt[] => { const pts: Pt[] = []; for (let k = 0; k <= 18; k++) { const a = Math.PI * 0.05 + (k / 18) * Math.PI * 0.9; pts.push(P(Math.cos(a) * rr - 0.2, Math.sin(a) * rr * 0.9 - 0.6, z)); } return pts; };
      const outer = ring(r, z1), outerB = ring(r, z1 - 10), inner = ring(r - 0.5, z1);
      poly(g, [...outer, ...outerB.reverse()], t % 2 ? '#9a968e' : '#a6a29a', 'rgba(60,58,54,0.25)'); // 돌 옆면
      poly(g, [...outer, ...inner.reverse()], '#c4a27a', 'rgba(90,60,30,0.35)'); // 나무 앉음판
      g.strokeStyle = 'rgba(110,80,50,0.35)'; g.lineWidth = 1;
      for (let k = 1; k < 18; k += 2) { const a = Math.PI * 0.05 + (k / 18) * Math.PI * 0.9, [x0, y0] = P(Math.cos(a) * r - 0.2, Math.sin(a) * r * 0.9 - 0.6, z1), [x1, y1] = P(Math.cos(a) * (r - 0.5) - 0.2, Math.sin(a) * (r - 0.5) * 0.9 - 0.6, z1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    }
  });
}
