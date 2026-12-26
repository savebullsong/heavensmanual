// 128차 홍콩 코즈웨이베이 부두(銅鑼灣避風塘)의 소품 — 쿼터뷰 입체 (강남 소품과 같은 좌표: 칸 한가운데 바닥 = (cx, cy), i 한 칸 = (+32, +16), j 한 칸 = (−32, +16))
//   pboat 묶인 배 (o = 방향 0 · 1 + 2 × 변형: 0~3 삼판 · 4~7 요트 · 8~9 어선 · 10~11 쾌속정) · ptetra 테트라포드 무더기 · plight 방파제 끝 등대
//   pgun 정오의 대포(午炮) · pperg 검은 퍼걸러와 나무 평상 · pring 파란 고리 조형물 · pshelt 굽은 살 그늘막 · pkiosk 물결 무늬 안내 키오스크
//   prail 물가 난간 (o = 0: i 방향 · 1: j 방향) · pbuoy 주황 부표
import type { PropPic } from './propgfx.ts';
import { HARBOUR203, harbour203 } from './harbour203.ts';
import { boatPic } from './boats318.ts'; // 318차

type Pt = [number, number];
type G = CanvasRenderingContext2D;
type P3 = (i: number, j: number, z?: number) => Pt;
export const HARBOUR_KINDS = new Set(['pboat', 'ptetra', 'plight', 'pgun', 'pperg', 'pring', 'pshelt', 'pkiosk', 'prail', 'pbuoy', ...HARBOUR203]); // 203차 완차이 물가 소품
/** 물결 따라 오르내리는 것 (배 · 부표) */
export const HARBOUR_BOB = new Set(['pboat', 'pbuoy']);

const isoAt = (cx: number, cy: number): P3 => (i, j, z = 0) => [cx + (i - j) * 32, cy + (i + j) * 16 - z];
function poly(g: G, pts: Pt[], fill: string, line?: string, lw = 1) {
  g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
function ell(g: G, x: number, y: number, rx: number, ry: number, fill: string) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); }
function seg(g: G, a: Pt, b: Pt, col: string, w = 1) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function box(g: G, P: P3, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, top: string, left: string, right: string, line?: string) {
  poly(g, [P(i0, j1, z0), P(i1, j1, z0), P(i1, j1, z1), P(i0, j1, z1)], left, line);
  poly(g, [P(i1, j0, z0), P(i1, j1, z0), P(i1, j1, z1), P(i1, j0, z1)], right, line);
  poly(g, [P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top, line);
}
function post(g: G, P: P3, i: number, j: number, z0: number, z1: number, r: number, light: string, dark: string) {
  const [x0, y0] = P(i, j, z0), [, y1] = P(i, j, z1);
  g.fillStyle = dark; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r * 2)), Math.round(y0 - y1));
  g.fillStyle = light; g.fillRect(Math.round(x0 - r), Math.round(y1), Math.max(1, Math.round(r)), Math.round(y0 - y1));
}
function make(w: number, h: number, ax: number, ay: number, draw: (g: G, P: P3) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, isoAt(ax, ay));
  return { canvas: c, ax: ax / w, ay: ay / h };
}
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
};

export function harbourProp(kind: string, o: number, night: boolean): PropPic | null {
  if (kind === 'pboat') { const v = o >> 1; if (v >= 4 && v < 8) return boatPic('sail', o & 1, v, night); if (v >= 10) return boatPic('sp', o & 1, v, night); return boat(o & 1, v, night); } // 318차: 돛배 · 쾌속정은 새 그림으로
  if (kind === 'ptetra') return tetra(o);
  if (kind === 'plight') return lighthouse(night);
  if (kind === 'pgun') return noonGun();
  if (kind === 'pperg') return pergola();
  if (kind === 'pring') return ring();
  if (kind === 'pshelt') return shelter(o);
  if (kind === 'pkiosk') return kiosk();
  if (kind === 'prail') return rail(o);
  if (kind === 'pbuoy') return buoy();
  return harbour203(kind, o, night);
}

/** 배 한 척. 몸통 윤곽(배 길이 방향 = u)을 위 · 아래 두 겹으로 잇고, 보이는 옆면만 칠한다 */
function boat(dir: number, v: number, night: boolean): PropPic {
  const kind = v < 4 ? 'sampan' : v < 8 ? 'yacht' : v < 10 ? 'junk' : 'speed';
  const L = kind === 'sampan' ? 2.3 : kind === 'yacht' ? 3.0 : kind === 'junk' ? 3.4 : 1.9;
  const B = kind === 'junk' ? 1.05 : kind === 'yacht' ? 0.95 : kind === 'sampan' ? 0.8 : 0.72;
  const Hh = kind === 'junk' ? 13 : kind === 'yacht' ? 11 : kind === 'sampan' ? 8 : 7;
  const tall = kind === 'yacht' ? 104 : kind === 'junk' ? 70 : 40;
  const W = 260, Hc = 150 + tall;
  const hullCol = kind === 'sampan' ? ['#6a4a2e', '#3c6a6a', '#7a5a34', '#2e5a7a'][v % 4] : kind === 'yacht' ? '#f2f2ee' : kind === 'junk' ? '#4a3424' : ['#f4f2ea', '#c8302a'][v % 2];
  const deckCol = kind === 'yacht' ? '#d8c8a8' : kind === 'junk' ? '#8a6a44' : kind === 'speed' ? '#e4e0d4' : '#a8825a';
  const stripe = kind === 'yacht' ? ['#1e3a7a', '#2a6aa8', '#1a1a1a', '#b8302a'][v % 4] : kind === 'speed' ? '#2a5aa8' : '#d8c8a0';
  return make(W, Hc, W / 2, Hc - 70, (g, P0) => {
    // 방향: dir 0 = 배 길이가 i 방향, 1 = j 방향
    const P: P3 = (u, w, z = 0) => (dir ? P0(w, u, z) : P0(u, w, z));
    // 물 그림자 · 뱃전 물결
    const [sx, sy] = P(0, 0);
    ell(g, sx, sy + 3, (L * 0.5 + B * 0.5) * 32 + 6, (L * 0.5 + B * 0.5) * 16 * 0.62 + 4, 'rgba(10,30,50,0.32)');
    // 몸통 윤곽 (선미는 각지고 선수는 뾰족)
    const hw = B / 2, hl = L / 2, bow = L * 0.24;
    const top: Pt[] = [[-hl, -hw], [hl - bow, -hw], [hl, 0], [hl - bow, hw], [-hl, hw]];
    const bot = top.map(([u, w]) => [u * 0.9, w * 0.78] as Pt);
    // 보이는 옆면: 화면 아래쪽(+i · +j)을 보는 면
    for (let k = 0; k < top.length; k++) {
      const a = top[k], b = top[(k + 1) % top.length], a2 = bot[k], b2 = bot[(k + 1) % bot.length];
      const nu = b[1] - a[1], nw = -(b[0] - a[0]);
      const ni = dir ? nw : nu, nj = dir ? nu : nw;
      if (ni + nj <= 0.01) continue;
      const lit = ni > nj ? 0.0 : -0.25;
      poly(g, [P(a2[0], a2[1], 0), P(b2[0], b2[1], 0), P(b[0], b[1], Hh), P(a[0], a[1], Hh)], shade(hullCol, lit - 0.08), 'rgba(0,0,0,0.25)');
      // 뱃전 줄 (위쪽 띠)
      poly(g, [P(a[0], a[1], Hh - 3), P(b[0], b[1], Hh - 3), P(b[0], b[1], Hh), P(a[0], a[1], Hh)], shade(stripe, lit));
    }
    // 갑판
    const inner = top.map(([u, w]) => [u * 0.92, w * 0.82] as Pt);
    poly(g, top.map(([u, w]) => P(u, w, Hh)), shade(hullCol, 0.12));
    poly(g, inner.map(([u, w]) => P(u, w, Hh - 1)), deckCol);
    if (kind === 'sampan') {
      // 둥근 덮개 (대나무 살 위 천막) — 배 가운데
      const tarp = ['#2e6a8a', '#7a8a3a', '#a85a2a', '#3a4a6a'][v % 4];
      for (let n = 0; n <= 8; n++) {
        const a0 = (Math.PI * n) / 8, a1 = (Math.PI * (n + 1)) / 8;
        const w0 = Math.cos(a0) * hw * 0.8, w1 = Math.cos(a1) * hw * 0.8, z0 = Hh + Math.sin(a0) * 16, z1 = Hh + Math.sin(a1) * 16;
        poly(g, [P(-hl * 0.5, w0, z0), P(hl * 0.15, w0, z0), P(hl * 0.15, w1, z1), P(-hl * 0.5, w1, z1)], shade(tarp, n < 4 ? -0.2 + n * 0.08 : 0.1 - (n - 4) * 0.06), 'rgba(0,0,0,0.18)');
      }
      for (const u of [-hl * 0.5, -hl * 0.18, hl * 0.15]) seg(g, P(u, -hw * 0.8, Hh), P(u, hw * 0.8, Hh), 'rgba(40,30,20,0.6)');
      // 노 하나 (선미에 걸친)
      seg(g, P(-hl, 0, Hh + 2), P(-hl - 0.5, 0.2, 0), '#6a4a2a', 2);
      if (v % 2) { box(g, P, hl * 0.3, -0.15, hl * 0.48, 0.12, Hh, Hh + 5, '#c8a85a', '#8a6a3a', '#a8884a'); } // 바구니
    } else if (kind === 'yacht') {
      // 선실 (낮은 흰 상자 · 검은 창 띠) · 돛대 · 감아 둔 돛 · 줄
      box(g, P, -hl * 0.45, -hw * 0.55, hl * 0.2, hw * 0.55, Hh, Hh + 9, '#f6f6f2', '#d6d8d4', '#e6e8e4', 'rgba(0,0,0,0.15)');
      poly(g, [P(-hl * 0.4, hw * 0.55, Hh + 4), P(hl * 0.15, hw * 0.55, Hh + 4), P(hl * 0.15, hw * 0.55, Hh + 7), P(-hl * 0.4, hw * 0.55, Hh + 7)], '#1e2630');
      const [mx, my] = P(hl * 0.18, 0, Hh + 9), [, mt] = P(hl * 0.18, 0, Hh + tall);
      seg(g, P(hl, 0, Hh), [mx, mt + 6], 'rgba(200,200,200,0.7)');
      seg(g, P(-hl, 0, Hh + 2), [mx, mt + 4], 'rgba(200,200,200,0.6)');
      g.fillStyle = '#c8c8c4'; g.fillRect(Math.round(mx) - 1, Math.round(mt), 3, Math.round(my - mt));
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(mx) - 1, Math.round(mt), 1, Math.round(my - mt));
      const [bx, by] = P(-hl * 0.55, 0, Hh + 14);
      seg(g, [mx, my - 6], [bx, by], '#9a9a96', 3); // 붐
      seg(g, [mx, my - 9], [bx + (mx - bx) * 0.1, by - 3], ['#e8e4d8', '#2a4a8a', '#e8e4d8', '#b8302a'][v % 4], 5); // 감아 둔 돛 덮개
      g.fillStyle = night ? '#ffffff' : '#f2f2f2'; g.fillRect(Math.round(mx) - 1, Math.round(mt) - 2, 3, 2);
    } else if (kind === 'junk') {
      // 고물의 조타실 · 그물 더미 · 깃발 줄 · 해 가리개
      box(g, P, -hl * 0.92, -hw * 0.5, -hl * 0.35, hw * 0.5, Hh, Hh + 18, '#d8d0b8', '#9a8a6a', '#b8a888', 'rgba(0,0,0,0.25)');
      poly(g, [P(-hl * 0.92, hw * 0.5, Hh + 10), P(-hl * 0.35, hw * 0.5, Hh + 10), P(-hl * 0.35, hw * 0.5, Hh + 15), P(-hl * 0.92, hw * 0.5, Hh + 15)], '#24303a');
      box(g, P, -hl * 0.98, -hw * 0.62, -hl * 0.28, hw * 0.62, Hh + 18, Hh + 20, '#2a6a4a', '#1e4a34', '#245a40');
      for (let n = 0; n < 5; n++) ell(g, ...P(hl * 0.1 + n * 0.12, (n % 2 ? 0.15 : -0.15), Hh + 3), 8, 4, n % 2 ? '#3a6a5a' : '#5a7a3a');
      const [mx, my] = P(hl * 0.05, 0, Hh), [, mt] = P(hl * 0.05, 0, Hh + tall);
      g.fillStyle = '#5a4030'; g.fillRect(Math.round(mx) - 1, Math.round(mt), 3, Math.round(my - mt));
      for (let n = 0; n < 6; n++) { const t = n / 6; const [fx, fy] = [mx + (P(hl, 0, Hh)[0] - mx) * t, mt + (P(hl, 0, Hh)[1] - mt) * t]; g.fillStyle = ['#d83a2a', '#f2c83a', '#2a8a4a'][n % 3]; g.fillRect(Math.round(fx), Math.round(fy), 4, 3); }
      seg(g, [mx, mt], P(hl, 0, Hh), 'rgba(60,40,30,0.6)');
      g.fillStyle = '#d82a1e'; g.fillRect(Math.round(mx) + 1, Math.round(mt), 9, 6); g.fillStyle = '#f2d23a'; g.fillRect(Math.round(mx) + 3, Math.round(mt) + 2, 2, 2); // 붉은 깃발
    } else {
      // 쾌속정: 앞 유리 · 뒤의 선외기
      poly(g, [P(hl * 0.05, -hw * 0.6, Hh), P(hl * 0.05, hw * 0.6, Hh), P(-hl * 0.05, hw * 0.6, Hh + 8), P(-hl * 0.05, -hw * 0.6, Hh + 8)], 'rgba(120,170,200,0.75)', 'rgba(0,0,0,0.3)');
      box(g, P, -hl - 0.12, -0.12, -hl + 0.02, 0.12, Hh - 6, Hh + 8, '#2a2a2e', '#141416', '#1e1e22');
      box(g, P, -hl * 0.4, -hw * 0.5, -hl * 0.15, hw * 0.5, Hh, Hh + 5, '#c8302a', '#8a2a24', '#a83028');
    }
    // 물에 잠긴 몸통 아래의 흰 물결 띠
    const [ax, ay] = P(-hl * 0.9, hw * 0.78, 0), [bx2, by2] = P(hl * 0.9, hw * 0.4, 0);
    seg(g, [ax, ay + 1], [bx2, by2 + 1], 'rgba(230,244,250,0.55)', 2);
  });
}

/** 테트라포드 무더기: 네 다리 콘크리트 덩이 두세 개가 엉켜 있다 · 밑동에 부서지는 물결 */
function tetra(v: number): PropPic {
  return make(96, 80, 48, 54, (g, P) => {
    ell(g, 48, 58, 34, 12, 'rgba(230,244,250,0.45)');
    const pods: [number, number, number, number][] = [[-0.18, 0.1, 0, 0.2], [0.22, -0.12, 4, 1.4], [0.05, 0.28, 2, 2.6]].slice(0, 2 + (v % 2)) as [number, number, number, number][];
    for (const [i, j, z, rot] of pods) {
      const [cx, cy] = P(i, j, 10 + z);
      const legs: Pt[] = [];
      for (let k = 0; k < 3; k++) { const a = rot + (k * Math.PI * 2) / 3 + v * 0.4; legs.push([cx + Math.cos(a) * 17, cy + Math.sin(a) * 8 + 8]); }
      legs.push([cx + 2, cy - 18]);
      for (const [lx, ly] of legs.slice().sort((a, b) => a[1] - b[1])) {
        g.strokeStyle = '#6e6c66'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(lx, ly); g.stroke();
        g.strokeStyle = '#a8a59c'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 1, cy - 2); g.lineTo(lx - 1, ly - 2); g.stroke();
        ell(g, lx, ly, 5, 4, '#8e8b84'); ell(g, lx - 1, ly - 1, 3, 2, '#b8b4aa');
      }
      ell(g, cx, cy, 7, 6, '#9a978e'); ell(g, cx - 2, cy - 2, 4, 3, '#c2beb4');
    }
    for (let k = 0; k < 6; k++) ell(g, 20 + k * 11, 60 + (k % 2) * 3, 4, 1.5, 'rgba(255,255,255,0.7)');
  });
}

/** 방파제 끝 등대: 흰 몸에 초록 띠 · 꼭대기 초록 불 (피풍당 들목의 오른쪽 등) */
function lighthouse(night: boolean): PropPic {
  return make(80, 150, 40, 130, (g, P) => {
    ell(g, 40, 132, 26, 11, 'rgba(0,0,0,0.25)');
    box(g, P, -0.42, -0.42, 0.42, 0.42, 0, 8, '#b8b4aa', '#8a867e', '#a29e96');
    for (let z = 8; z < 92; z += 1) {
      const r = 13 - (z - 8) * 0.04, band = Math.floor((z - 8) / 14) % 2 === 1;
      const [x, y] = P(0, 0, z);
      g.fillStyle = band ? '#2a8a4a' : '#f2f0ea'; g.fillRect(Math.round(x - r), Math.round(y), Math.round(r), 1);
      g.fillStyle = band ? '#1e6a38' : '#cfccc4'; g.fillRect(Math.round(x), Math.round(y), Math.round(r), 1);
    }
    const [lx, ly] = P(0, 0, 92);
    box(g, P, -0.3, -0.3, 0.3, 0.3, 92, 95, '#3a3a3a', '#222', '#2e2e2e');
    g.fillStyle = night ? '#8affb0' : '#58c878'; g.fillRect(Math.round(lx) - 7, Math.round(ly) - 15, 14, 12);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 13, 3, 8);
    poly(g, [[lx - 10, ly - 15], [lx + 10, ly - 15], [lx, ly - 25]], '#2a2a2a');
    seg(g, [lx, ly - 25], [lx, ly - 31], '#2a2a2a', 2);
    if (night) { g.fillStyle = 'rgba(120,255,170,0.25)'; g.beginPath(); g.arc(lx, ly - 9, 18, 0, Math.PI * 2); g.fill(); }
  });
}

/** 정오의 대포 (午炮): 낮은 돌 단 위 회색 포신 · 놋쇠 띠 · 둘레의 쇠사슬 말뚝 */
function noonGun(): PropPic {
  return make(140, 100, 70, 70, (g, P) => {
    ell(g, 70, 74, 50, 18, 'rgba(0,0,0,0.22)');
    box(g, P, -0.7, -0.7, 0.7, 0.7, 0, 6, '#c8c2b4', '#9a948a', '#b2ac9e');
    box(g, P, -0.32, -0.32, 0.32, 0.32, 6, 16, '#5a5e60', '#3a3e40', '#4a4e50');
    // 포신: 북서(바다)쪽으로 — 아래 대각선에서 위로 굵게
    const a = P(0.1, 0.1, 22), b = P(-0.9, -0.9, 30);
    g.strokeStyle = '#2e3236'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.strokeStyle = '#6a7076'; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0] - 1, a[1] - 3); g.lineTo(b[0] - 1, b[1] - 3); g.stroke();
    for (const t of [0.15, 0.55]) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; ell(g, x, y, 6, 6, '#c8a048'); ell(g, x - 1, y - 1, 3, 3, '#f0d070'); }
    ell(g, b[0], b[1], 5, 5, '#141618');
    for (const [i, j] of [[-0.9, 0.9], [0.9, 0.9], [0.9, -0.9]] as Pt[]) post(g, P, i, j, 0, 14, 2, '#5a5a5a', '#2a2a2a');
    seg(g, P(-0.9, 0.9, 11), P(0.9, 0.9, 11), '#3a3a3a', 1); seg(g, P(0.9, 0.9, 11), P(0.9, -0.9, 11), '#3a3a3a', 1);
  });
}

/** 활력 피풍당의 검은 퍼걸러: 가는 쇠기둥 넷 · 살 지붕 · 안에 나무 평상과 앉을 자리 */
function pergola(): PropPic {
  return make(200, 170, 100, 120, (g, P) => {
    box(g, P, -1, -1, 1, 1, 0, 3, '#b8864a', '#8a6034', '#a07444', 'rgba(0,0,0,0.2)');
    for (let k = -0.8; k < 0.9; k += 0.2) seg(g, P(k, -1, 3), P(k, 1, 3), 'rgba(90,60,30,0.5)');
    box(g, P, -0.55, -0.25, 0.55, 0.25, 3, 14, '#c8965a', '#94683a', '#ae7e4a');
    for (const [i, j] of [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]] as Pt[]) post(g, P, i, j, 3, 78, 2, '#3a3c40', '#141518');
    for (let k = -1; k <= 1.001; k += 0.18) seg(g, P(k, -1, 78), P(k, 1, 78), '#1c1d20', 3);
    seg(g, P(-1, -1, 78), P(1, -1, 78), '#141518', 3); seg(g, P(-1, 1, 78), P(1, 1, 78), '#141518', 3);
    seg(g, P(-1, -1, 78), P(-1, 1, 78), '#141518', 3); seg(g, P(1, -1, 78), P(1, 1, 78), '#141518', 3);
  });
}

/** 파란 고리 조형물: 바다를 보는 커다란 고리 (두 겹 띠) */
function ring(): PropPic {
  return make(140, 150, 70, 120, (g, P) => {
    ell(g, 70, 124, 30, 10, 'rgba(0,0,0,0.22)');
    box(g, P, -0.3, -0.3, 0.3, 0.3, 0, 5, '#d8d4c8', '#a8a498', '#c0bcb0');
    const [cx, cy] = P(0, 0, 52);
    for (const [r, w, col] of [[44, 9, '#1e5aa8'], [44, 4, '#5a9ae0'], [36, 2, '#9ac8f4']] as [number, number, string][]) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(cx, cy, r * 0.62, r, -0.45, 0, Math.PI * 2); g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, 44 * 0.62, 44, -0.45, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  });
}

/** 굽은 살 그늘막: 바다를 향해 둥글게 휜 철제 살 (사진의 코즈웨이베이 물가) · 아래 돌 벤치 */
function shelter(o: number): PropPic {
  return make(260, 200, 130, 140, (g, P0) => {
    const P: P3 = (u, w, z = 0) => (o ? P0(w, u, z) : P0(u, w, z));
    box(g, P, -1.2, -0.3, 1.2, 0.3, 0, 9, '#c8c4b8', '#9a968a', '#b0ac9e');
    for (let n = 0; n < 13; n++) {
      const u = -1.4 + n * (2.8 / 12);
      let prev: Pt | null = null;
      for (let k = 0; k <= 12; k++) {
        const a = (Math.PI * k) / 12, w = -Math.cos(a) * 0.95, z = Math.sin(a) * 86;
        const p = P(u, w, z);
        if (prev) seg(g, prev, p, k < 6 ? '#3e4246' : '#5a5f64', 3);
        prev = p;
      }
    }
    seg(g, P(-1.4, -0.95, 0), P(1.4, -0.95, 0), '#2a2d30', 3);
    seg(g, P(-1.4, 0.95, 0), P(1.4, 0.95, 0), '#2a2d30', 3);
  });
}

/** 안내 키오스크: 흰 상자에 파랑 · 청록 물결과 갈매기 그림 · 문 */
function kiosk(): PropPic {
  return make(200, 170, 100, 130, (g, P) => {
    ell(g, 100, 134, 70, 22, 'rgba(0,0,0,0.2)');
    box(g, P, -1.1, -0.6, 1.1, 0.6, 0, 56, '#f2f4f4', '#e2e6e8', '#eef2f2', 'rgba(0,0,0,0.2)');
    for (let k = 0; k < 3; k++) {
      const col = ['#2a6ad8', '#3ac0c8', '#8ac8f0'][k];
      g.fillStyle = col; g.beginPath();
      for (let s = 0; s <= 24; s++) { const u = -1.1 + (2.2 * s) / 24; const [x, y] = P(u, 0.6, 8 + k * 9 + Math.sin(s * 0.7 + k) * 5); if (s) g.lineTo(x, y); else g.moveTo(x, y); }
      for (let s = 24; s >= 0; s--) { const u = -1.1 + (2.2 * s) / 24; const [x, y] = P(u, 0.6, 2 + k * 7); g.lineTo(x, y); }
      g.closePath(); g.fill();
    }
    poly(g, [P(0.2, 0.6, 2), P(0.7, 0.6, 2), P(0.7, 0.6, 40), P(0.2, 0.6, 40)], '#dfe4e8', 'rgba(0,0,0,0.25)');
    const [bx, by] = P(-0.5, 0.6, 44); seg(g, [bx - 6, by + 3], [bx, by], '#2a6ad8', 2); seg(g, [bx, by], [bx + 6, by + 3], '#2a6ad8', 2);
    box(g, P, -1.15, -0.65, 1.15, 0.65, 56, 59, '#d8dcde', '#b8bcbe', '#c8ccce');
  });
}

/** 물가 난간: 아연 도금 기둥 · 세 줄 가로대 (o = 0: i 방향, 북쪽 가장자리 · 1: j 방향, 서쪽 가장자리) */
function rail(o: number): PropPic {
  return make(96, 80, 48, 54, (g, P0) => {
    const P: P3 = (u, w, z = 0) => (o ? P0(w - 0.46, u, z) : P0(u, w - 0.46, z));
    for (const u of [-0.5, 0, 0.5]) post(g, P, u, 0, 0, 26, 1.5, '#c4cacc', '#7a8084');
    for (const z of [9, 17, 25]) seg(g, P(-0.5, 0, z), P(0.5, 0, z), z === 25 ? '#d8dee0' : '#9aa0a4', z === 25 ? 2 : 1);
  });
}

function buoy(): PropPic {
  return make(40, 44, 20, 30, (g) => {
    ell(g, 20, 31, 13, 5, 'rgba(230,244,250,0.5)');
    ell(g, 20, 24, 9, 9, '#e8661e'); ell(g, 17, 21, 4, 4, '#f8a04a');
    g.fillStyle = '#f2f2ee'; g.fillRect(12, 23, 16, 3);
    g.fillStyle = '#3a3a3a'; g.fillRect(19, 9, 2, 8); g.fillRect(16, 7, 8, 3);
  });
}
