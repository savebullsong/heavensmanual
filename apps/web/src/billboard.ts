import { houseAdsOn } from './gamecfg.ts';
// 83차 광고판 빌딩 — 강남 테헤란로 · 수쿰빗 아속
// 1층은 유리 로비(광고 창구), 그 위로 어두운 유리 타워가 서고, 거리 쪽 면에 16:9 LED 전광판이 붙는다.
// 108차: 전광판은 15초마다 바뀐다 — 1분 = 칸 넷: 첫 칸 유료 광고(60자리 = 매시 그 분) · 셋은 관리자 광고 10자리 차례 · 빈 칸은 기본 배너 (adAt)
import { captureText, textLayer, TEXT_K, type TextLayer } from './textlayer.ts';
import type { Building } from './zone.ts';
import { frame } from './heavenworld.ts';
import * as net from './net.ts';
import type { AdBoard, AdItem } from './net.ts';

export const BB_TOP = 300;
export { AD_W, AD_H, AD_SAFE_W, AD_SAFE_H, drawAdGuide } from './adguide.ts';
import { AD_W, AD_H } from './adguide.ts';
/** 캔버스 안의 전광판 평행사변형: 왼쪽 위 꼭짓점 · 가로(전체) · 세로(전체) */
export interface BBScreen { ox: number; oy: number; ux: number; uy: number; vx: number; vy: number }

/** 광고판 빌딩 그림 (face: 전광판이 붙는 면 — L = +j 면 · R = +i 면) */
/** 90차: 건물 없이 기둥 위에 선 커다란 광고판(천국 동물원 앞) — 받침 · 금빛 기둥 둘 · 화면 뒤판 · 금 관 (화면은 세상이 따로 붙인다) */
/** 92차 지옥 유황새 곁 광고판: 녹슨 쇠기둥 둘 · 2층 높이의 네모난 판 (지상 것보다 간소하게) — 판은 북동–남서로 놓여 남동쪽(앞)에서 보인다.
 *  화면은 세상이 b.mon(R 면)으로 붙인다 */
export function drawHellStand(b: Building): { canvas: HTMLCanvasElement; x: number; y: number } {
  const top = 104;
  const f = frame(b, top);
  const { g, Q, poly } = f;
  const x0 = b.i0, y0 = b.j0, y1 = b.j0 + b.d;
  const xf = x0 + 0.82; // 판의 뒤판 (화면은 x0+1 면에 붙는다)
  // 기둥 둘 (녹슨 검은 쇠 · 밑동은 돌 받침)
  for (const yy of [y0 + 0.5, y1 - 0.5]) {
    const [bx, by] = Q(x0 + 0.5, yy, 0);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(bx, by, 10, 4, 0, 0, Math.PI * 2); g.fill();
    poly([Q(x0 + 0.3, yy - 0.2, 0), Q(x0 + 0.7, yy - 0.2, 0), Q(x0 + 0.7, yy + 0.2, 0), Q(x0 + 0.7, yy + 0.2, 6), Q(x0 + 0.3, yy + 0.2, 6), Q(x0 + 0.3, yy - 0.2, 6)], '#3a3230');
    const [px, py] = Q(x0 + 0.5, yy, 6), [qx, qy] = Q(x0 + 0.5, yy, top - 12);
    g.fillStyle = '#1e1816'; g.fillRect(Math.round(px) - 2, Math.round(qy), 4, Math.round(py - qy));
    g.fillStyle = '#4a3a30'; g.fillRect(Math.round(px) - 2, Math.round(qy), 1, Math.round(py - qy));
    g.fillStyle = 'rgba(160,70,30,0.5)'; for (let k = 0; k < 6; k++) g.fillRect(Math.round(px) - 1, Math.round(qy + ((py - qy) * (k + 0.5)) / 6), 2, 2); // 녹
  }
  // 가로 받침대 · 판 뒤 검은 틀 (2층 높이)
  const z0 = 36, z1 = top - 8;
  poly([Q(xf, y0 + 0.15, z0 - 4), Q(xf, y1 - 0.15, z0 - 4), Q(xf, y1 - 0.15, z1 + 4), Q(xf, y0 + 0.15, z1 + 4)], '#120e0c');
  poly([Q(xf + 0.05, y0 + 0.15, z1 + 4), Q(xf + 0.18, y0 + 0.15, z1 + 4), Q(xf + 0.18, y1 - 0.15, z1 + 4), Q(xf + 0.05, y1 - 0.15, z1 + 4)], '#3a2e28');
  for (const zz of [z0 + 6, z1 - 6]) { const [ax, ay] = Q(x0 + 0.5, y0 + 0.5, zz), [cx, cy] = Q(x0 + 0.5, y1 - 0.5, zz); g.strokeStyle = '#2a201c'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(cx, cy); g.stroke(); }
  // 위에 작은 등 둘 (판을 비춘다)
  for (const yy of [y0 + 0.9, y1 - 0.9]) { const [lx, ly] = Q(x0 + 1.05, yy, z1 + 8); g.fillStyle = '#2a201c'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 1, 6, 3); const gl = g.createRadialGradient(lx, ly + 6, 1, lx, ly + 6, 16); gl.addColorStop(0, 'rgba(255,150,80,0.55)'); gl.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = gl; g.fillRect(lx - 16, ly - 10, 32, 32); }
  return { canvas: f.c, x: f.x, y: f.y };
}
export function drawAdStand(b: Building): { canvas: HTMLCanvasElement; x: number; y: number } {
  const m = b.mon ?? { face: 'L' as const, a: b.i0, len: b.w, z0: 30 };
  const hpx = (m.len * Math.hypot(32, 16) * 132) / 224, z0 = m.z0 ?? 30, zt = z0 + hpx; // 거리 전광판과 같은 비율 (그림 224×132)
  const f = frame(b, zt + 20);
  const { box } = f;
  const j1 = b.j0 + b.d, a0 = m.a, a1 = m.a + m.len;
  for (const px of [a0 + 0.45, a1 - 0.45]) {
    box(px - 0.28, b.j0 + 0.15, px + 0.28, j1 - 0.05, 0, 7, '#f4efe4', '#e6dece', '#d4cab6'); // 대리석 받침
    box(px - 0.08, j1 - 0.42, px + 0.08, j1 - 0.26, 7, zt, '#e8c86a', '#c9a23e', '#a8862e'); // 금 기둥
  }
  box(a0 - 0.06, j1 - 0.26, a1 + 0.06, j1 - 0.04, z0 - 5, zt + 5, '#2a2c34', '#1a1c22', '#121418'); // 화면 뒤판 (두께)
  box(a0 - 0.12, j1 - 0.3, a1 + 0.12, j1 + 0.02, zt + 5, zt + 10, '#f6e2a0', '#d9b04a', '#b8902e'); // 금 관
  return { canvas: f.c, x: f.x, y: f.y };
}
export function drawBillboardTower(b: Building, face: 'L' | 'R', night: boolean, desk: string): { canvas: HTMLCanvasElement; x: number; y: number; screen: BBScreen; txt?: TextLayer | null } {
  const f = frame(b, BB_TOP + 16);
  const { g, Q, box, poly } = f;
  const texts = captureText(g); // 175차: 1층 창구 글씨는 3배 판으로
  const i0 = b.i0, j0 = b.j0, i1 = b.i0 + b.w, j1 = b.j0 + b.d;
  const line = (a: [number, number], c: [number, number], col: string, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); };
  const GF = 36, s = 0.75; // 1층 높이 · 타워가 물러난 폭
  const lite = /^#f/i.test(b.color ?? ''); // 90차 천국: 진주빛 유리 · 금 띠 (현실은 어두운 유리)
  const crown = BB_TOP - 26;
  // ── 1층: 유리 로비 ──
  box(i0, j0, i1, j1, 0, GF, lite ? '#efe6d2' : '#3a3f48', lite ? '#f6f0e2' : '#2e333b', lite ? '#e6dcc6' : '#262a31');
  const glass = night ? '#f2d9a0' : '#7d95a8', glassD = night ? '#d8b878' : '#5f7486';
  const storeL = (x0: number, x1: number) => poly([Q(x0, j1, 3), Q(x1, j1, 3), Q(x1, j1, GF - 9), Q(x0, j1, GF - 9)], glass, night ? 0.85 : 0.9);
  const storeR = (y0: number, y1: number) => poly([Q(i1, y0, 3), Q(i1, y1, 3), Q(i1, y1, GF - 9), Q(i1, y0, GF - 9)], glassD, night ? 0.85 : 0.9);
  storeL(i0 + 0.3, i1 - 0.3); storeR(j0 + 0.3, j1 - 0.3);
  // 유리 문살 · 반사
  for (let x = i0 + 0.3; x <= i1 - 0.3 + 1e-6; x += (b.w - 0.6) / 6) line(Q(x, j1, 3), Q(x, j1, GF - 9), '#1c2026', 1.2);
  for (let y = j0 + 0.3; y <= j1 - 0.3 + 1e-6; y += (b.d - 0.6) / 6) line(Q(i1, y, 3), Q(i1, y, GF - 9), '#181b20', 1.2);
  if (!night) { poly([Q(i0 + 1, j1, 6), Q(i0 + 2.2, j1, 6), Q(i0 + 1.6, j1, GF - 10), Q(i0 + 0.4, j1, GF - 10)], '#ffffff', 0.18); poly([Q(i1, j0 + 1.2, 6), Q(i1, j0 + 2, 6), Q(i1, j0 + 2.6, GF - 10), Q(i1, j0 + 1.8, GF - 10)], '#ffffff', 0.12); }
  // 문 (전광판이 붙는 면 가운데) · 그 위 간판 띠
  if (face === 'L') {
    const m = (i0 + i1) / 2;
    poly([Q(m - 0.9, j1, 0), Q(m + 0.9, j1, 0), Q(m + 0.9, j1, 22), Q(m - 0.9, j1, 22)], night ? '#ffe8b8' : '#1e252c');
    line(Q(m, j1, 0), Q(m, j1, 22), '#0c0f12', 1.2);
    poly([Q(i0 + 0.2, j1, GF - 8), Q(i1 - 0.2, j1, GF - 8), Q(i1 - 0.2, j1, GF - 1), Q(i0 + 0.2, j1, GF - 1)], '#14171c');
  } else {
    const m = (j0 + j1) / 2;
    poly([Q(i1, m - 0.9, 0), Q(i1, m + 0.9, 0), Q(i1, m + 0.9, 22), Q(i1, m - 0.9, 22)], night ? '#ffe8b8' : '#1e252c');
    line(Q(i1, m, 0), Q(i1, m, 22), '#0c0f12', 1.2);
    poly([Q(i1, j0 + 0.2, GF - 8), Q(i1, j1 - 0.2, GF - 8), Q(i1, j1 - 0.2, GF - 1), Q(i1, j0 + 0.2, GF - 1)], '#14171c');
  }
  // 간판 글씨 (면을 따라 기울여 쓴다)
  {
    const a = face === 'L' ? Q(i0 + 0.5, j1, GF - 4.5) : Q(i1, j1 - 0.5, GF - 4.5), c = face === 'L' ? Q(i1 - 0.5, j1, GF - 4.5) : Q(i1, j0 + 0.5, GF - 4.5);
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(c[1] - a[1], c[0] - a[0]));
    // 246차: 6px 글씨는 읽히지 않았다 — 1층 띠에는 금줄만 두고, 이름은 아래에서 타워 옆면에 크게 새긴다
    g.fillStyle = '#c9a23e'; g.fillRect(4, -0.6, len - 8, 1.2);
    g.restore();
  }
  // ── 타워: 어두운 유리 커튼월 ──
  const ti0 = i0 + s, tj0 = j0 + s, ti1 = i1 - s, tj1 = j1 - s;
  box(ti0, tj0, ti1, tj1, GF, crown, lite ? '#f4efe4' : '#2a2f37', lite ? (night ? '#c8c2d8' : '#eef2f6') : night ? '#1b2029' : '#2b3542', lite ? (night ? '#b4aec8' : '#dfe6ee') : night ? '#151920' : '#222a35');
  // 층 줄 · 세로 멀리언
  for (let z = GF + 14; z < crown; z += 14) { line(Q(ti0, tj1, z), Q(ti1, tj1, z), lite ? 'rgba(200,160,80,0.55)' : 'rgba(10,12,16,0.7)', 1); line(Q(ti1, tj0, z), Q(ti1, tj1, z), lite ? 'rgba(190,150,70,0.5)' : 'rgba(8,10,14,0.7)', 1); }
  for (let x = ti0 + 0.5; x < ti1; x += 0.5) line(Q(x, tj1, GF), Q(x, tj1, crown), 'rgba(140,170,200,0.12)', 1);
  for (let y = tj0 + 0.5; y < tj1; y += 0.5) line(Q(ti1, y, GF), Q(ti1, y, crown), 'rgba(140,170,200,0.08)', 1);
  if (!night) { poly([Q(ti0 + 0.6, tj1, GF + 6), Q(ti0 + 1.6, tj1, GF + 6), Q(ti0 + 0.8, tj1, crown - 8), Q(ti0 - 0.2 + 0.6, tj1, crown - 8)], '#bcd4ea', 0.08); }
  else { // 밤: 띄엄띄엄 불 켜진 창
    let seed = (b.i0 * 131 + b.j0 * 71) | 0; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    for (let z = GF + 3; z < crown - 10; z += 14) {
      for (let x = ti0 + 0.05; x < ti1 - 0.4; x += 0.5) if (rnd() < 0.3) poly([Q(x, tj1, z), Q(x + 0.42, tj1, z), Q(x + 0.42, tj1, z + 9), Q(x, tj1, z + 9)], rnd() < 0.5 ? '#f2d9a0' : '#cfe2f2', 0.75);
      for (let y = tj0 + 0.05; y < tj1 - 0.4; y += 0.5) if (rnd() < 0.3) poly([Q(ti1, y, z), Q(ti1, y + 0.42, z), Q(ti1, y + 0.42, z + 9), Q(ti1, y, z + 9)], '#e8cf96', 0.6);
    }
  }
  // 261차: 타워 옆면에 기울여 새겼던 큰 이름은 걷었다 (면과 각도가 맞지 않아 허공에 뜬 듯 보였다) — 이름은 전광판 위 명판으로
  // 왕관 띠 · 옥상 · 항공 장애등
  box(ti0 - 0.1, tj0 - 0.1, ti1 + 0.1, tj1 + 0.1, crown, crown + 12, lite ? '#e8c878' : '#3a404a', lite ? '#f2d58a' : '#4a525e', lite ? '#d8b462' : '#3a414c');
  line(Q(ti0 - 0.1, tj1 + 0.1, crown + 6), Q(ti1 + 0.1, tj1 + 0.1, crown + 6), night ? '#7ad8f0' : '#9aa8b8', 1.5);
  line(Q(ti1 + 0.1, tj0 - 0.1, crown + 6), Q(ti1 + 0.1, tj1 + 0.1, crown + 6), night ? '#5ab8d0' : '#7a8898', 1.5);
  const mast = Q((ti0 + ti1) / 2, (tj0 + tj1) / 2, crown + 12), mastTop = Q((ti0 + ti1) / 2, (tj0 + tj1) / 2, BB_TOP + 6);
  line(mast, mastTop, '#2a2e34', 2);
  g.fillStyle = '#e82a1e'; g.beginPath(); g.arc(mastTop[0], mastTop[1], 2.2, 0, Math.PI * 2); g.fill();
  if (night) { g.globalAlpha = 0.35; g.beginPath(); g.arc(mastTop[0], mastTop[1], 6, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  // ── 전광판: 거리 쪽 면에 한 뼘 띄워 — 테두리 · 받침 쇠대 ──
  const m = 0.45, zs0 = GF + 16;
  const A = face === 'L' ? Q(i0 + m, j1 + 0.12, 0) : Q(i1 + 0.12, j1 - m, 0), Bp = face === 'L' ? Q(i1 - m, j1 + 0.12, 0) : Q(i1 + 0.12, j0 + m, 0);
  const ux = Bp[0] - A[0], uy = Bp[1] - A[1], len = Math.hypot(ux, uy);
  const H = Math.round((len * AD_H) / AD_W);
  const zs1 = Math.min(crown - 8, zs0 + H);
  const Hh = zs1 - zs0;
  const P3 = (t: number, z: number): [number, number] => [A[0] + ux * t, A[1] + uy * t - z];
  // 받침 쇠대 (화면 뒤 → 타워로)
  for (const t of [0.12, 0.5, 0.88]) for (const z of [zs0 + 8, zs1 - 8]) { const p = P3(t, z), q = face === 'L' ? Q(i0 + m + (b.w - 2 * m) * t, tj1, z) : Q(ti1, j1 - m - (b.d - 2 * m) * t, z); line(p, q, '#15181c', 2); }
  // 테두리 (짙은 쇠틀 · 위아래 은빛 선)
  const bz = 5, bt = bz / len;
  poly([P3(-bt, zs0 - bz), P3(1 + bt, zs0 - bz), P3(1 + bt, zs1 + bz), P3(-bt, zs1 + bz)], '#0d0f13');
  line(P3(-bt, zs1 + bz), P3(1 + bt, zs1 + bz), '#5a636e', 1.2);
  line(P3(-bt, zs0 - bz), P3(1 + bt, zs0 - bz), '#3a414a', 1.2);
  // 아래 명판
  poly([P3(0.42, zs0 - bz - 1), P3(0.58, zs0 - bz - 1), P3(0.58, zs0 - bz - 7), P3(0.42, zs0 - bz - 7)], '#1a1d22');
  // 261차: 전광판 쇠틀 위에 얹은 이름 명판 — 화면과 같은 면 · 같은 기울기라 멀리서도 반듯하게 읽힌다 (1층만 보기에선 타워와 함께 걷힌다)
  {
    const t0 = 0.17, t1 = 0.83, pz0 = zs1 + bz + 5, pz1 = pz0 + 15;
    for (const tt of [t0 + 0.07, t1 - 0.07]) line(P3(tt, zs1 + bz), P3(tt, pz0), '#23272d', 1.8); // 받침 다리
    poly([P3(t0, pz0), P3(t1, pz0), P3(t1, pz1), P3(t0, pz1)], lite ? '#f4ead2' : '#101318');
    line(P3(t0, pz1), P3(t1, pz1), '#c9a23e', 1.2); line(P3(t0, pz0), P3(t1, pz0), '#8a6a24', 1);
    if (night) { g.globalAlpha = 0.22; poly([P3(t0 - 0.01, pz0 - 1), P3(t1 + 0.01, pz0 - 1), P3(t1 + 0.01, pz1 + 1), P3(t0 - 0.01, pz1 + 1)], '#ffd98a'); g.globalAlpha = 1; }
    const o = P3(t0, (pz0 + pz1) / 2), L2 = (t1 - t0) * len;
    g.save(); g.translate(o[0], o[1]); g.transform(ux / len, uy / len, 0, 1, 0, 0);
    let fs = 13; g.textBaseline = 'middle';
    const fnt = (n: number) => `900 ${n}px system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans Thai', sans-serif`;
    g.font = fnt(fs); while (fs > 7 && g.measureText(desk).width > L2 - 8) { fs--; g.font = fnt(fs); }
    const w2 = g.measureText(desk).width, x0 = Math.max(3, (L2 - w2) / 2);
    g.lineJoin = 'round'; g.lineWidth = 2.5; g.strokeStyle = lite ? '#8a6a24' : '#06080b'; g.strokeText(desk, x0, 0.5);
    g.fillStyle = lite ? '#c9962a' : night ? '#ffe9a8' : '#f2d27a'; g.fillText(desk, x0, 0.5);
    g.restore();
  }
  // 빈 화면 (광고가 오기 전)
  poly([P3(0, zs0), P3(1, zs0), P3(1, zs1), P3(0, zs1)], '#05070a');
  const tl = P3(0, zs1);
  return { canvas: f.c, x: f.x, y: f.y, txt: textLayer(texts, TEXT_K, 32), screen: { ox: tl[0], oy: tl[1], ux, uy, vx: 0, vy: Hh } };
}

/** 광고 한 장을 전광판 평행사변형에 붙인다 (LED 알갱이 · 유리 반사까지) */
/** 175차 광고 그림의 밀도 */
export const AD_K = 3;
/** 175차: 전광판 화면만 따로 K배 판으로 (건물 그림은 1배) — 판의 왼쪽은 건물 띠(32px)에 맞춘다. 반환 좌표는 건물 그림 안 */
export function paintScreenHi(s: BBScreen, src: CanvasImageSource, K: number, into?: HTMLCanvasElement | null): { canvas: HTMLCanvasElement; x: number; y: number; k: number } {
  const xs = [s.ox, s.ox + s.ux, s.ox + s.vx, s.ox + s.ux + s.vx], ys = [s.oy, s.oy + s.uy, s.oy + s.vy, s.oy + s.uy + s.vy];
  const x0 = Math.floor((Math.min(...xs) - 1) / 32) * 32, y0 = Math.floor(Math.min(...ys) - 1), x1 = Math.ceil(Math.max(...xs) + 1), y1 = Math.ceil(Math.max(...ys) + 1);
  const W = Math.max(1, x1 - x0) * K, H = Math.max(1, y1 - y0) * K;
  const c = into && into.width === W && into.height === H ? into : document.createElement('canvas');
  if (c.width !== W) c.width = W; if (c.height !== H) c.height = H;
  const g = c.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(K, 0, 0, K, -x0 * K, -y0 * K);
  paintScreenOn(g, s, src);
  g.setTransform(1, 0, 0, 1, 0, 0);
  return { canvas: c, x: x0, y: y0, k: K };
}
export function paintScreen(cv: HTMLCanvasElement, s: BBScreen, src: CanvasImageSource) { paintScreenOn(cv.getContext('2d')!, s, src); }
function paintScreenOn(g: CanvasRenderingContext2D, s: BBScreen, src: CanvasImageSource) {
  g.save();
  g.transform(s.ux / AD_W, s.uy / AD_W, s.vx / AD_H, s.vy / AD_H, s.ox, s.oy); // 175차: 지금 변환 위에 (K배 판에도 그대로)
  g.imageSmoothingEnabled = true;
  g.drawImage(src, 0, 0, AD_W, AD_H);
  g.globalAlpha = 0.16; g.fillStyle = '#000000';
  for (let y = 2; y < AD_H; y += 3) g.fillRect(0, y, AD_W, 1);
  for (let x = 2; x < AD_W; x += 3) g.fillRect(x, 0, 1, AD_H);
  const gr = g.createLinearGradient(0, 0, AD_W, AD_H);
  gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.02)'); gr.addColorStop(0.36, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, AD_W, AD_H);
  g.restore();
}

// ───────── 광고 시간표 · 그림 ─────────
let board: AdBoard | null = null, off = 0, fetchedAt = -1e9, inflight = false, failed = 0;
/** 시간표를 1분마다 새로 받는다 (전광판이 보이는 구역에서만 부른다) */
export function ensureAds() {
  const now = performance.now();
  if (inflight || now - fetchedAt < (failed ? Math.min(300000, 60000 * failed) : 60000)) return;
  inflight = true;
  void net.adNow().then((bd) => {
    inflight = false; fetchedAt = performance.now();
    if (bd) { board = bd; off = bd.now - Date.now(); failed = 0; } else failed++;
  });
}
export function adBoardNow() { return board; }
/** 246차: 시간표를 지금 바로 다시 받는다 (내 광고 창에서 다음 송출까지 남은 시간을 보여 주려고) */
export async function adsRefresh() {
  const bd = await net.adNow();
  fetchedAt = performance.now();
  if (bd) { board = bd; off = bd.now - Date.now(); failed = 0; }
  return board;
}
/** 246차: 이 광고가 다음에 전광판에 걸리기까지 남은 ms (0 = 지금 나가는 중 · null = 시간표에 없음) — 40칸 × 15초, 10분에 한 번 */
export function adNextIn(id: number, nowMs = Date.now() + off): number | null {
  const s = board?.list?.findIndex((x) => x.id === id) ?? -1;
  if (s < 0) return null;
  const turn = Math.floor(nowMs / 15000), cur = turn % AD_SLOTS;
  if (cur === s) return 0;
  return (turn + ((s - cur + AD_SLOTS) % AD_SLOTS)) * 15000 - nowMs;
}
/** 지금 이 순간의 광고 (모두가 같은 순간에 같은 광고를 본다 — 서버 시각 기준) */
/**
 * 116차 기본 배너 10 — 모든 곳(현실 · 천국 · 지옥 · 나라)에 같다: 0 게임 이름 · 1 이 자리에 광고를 · 2 회개하라 · 3 천국으로 오세요 · 4 서울 ·
 * 5 태국 · 6 종교행사(천국 의뢰) · 7 우주의 구원자(천국) · 8 홍콩 · 9 지옥군단병 모병 · 10 프랑스(163차) · 11 뉴욕(188차). 관리자가 기본 배너를 끄면 0 · 1만 돈다
 */
export type AdWhere = 'bkk' | 'seoul' | 'hell' | 'heaven' | '';
const HOUSE_ALL = [1, 5, 2, 7, 0, 8, 3, 6, 4, 9, 10, 11, 12]; // 230차 12 = 두바이 (City of Gold · 바다 위 야자 잎 섬) // 163차 10 = 프랑스 (Dream big, Live slow · France, lentement) · 188차 11 = 뉴욕 (The City That Never Sleeps)
/**
 * 116차 옥외 디지털 광고(DOOH) 시간표 — 10분 = 15초 칸 40개. 칸 s의 광고는 board.list[s] (운영 광고가 앞, 유저 광고는 하루 입찰가 높은 순).
 * 한 광고가 10분에 한 번 · 24시간에 144번. 빈 칸은 기본 배너가 돌아가며 채운다 (10분마다 자리를 바꿔 같은 칸에 늘 같은 배너가 오지 않게).
 * 모든 광고판(현실 · 천국 · 지옥)이 서버 시각으로 같은 순간 같은 광고를 낸다
 */
export const AD_SLOTS = 40;
export function adAt(nowMs = Date.now() + off, where: AdWhere = ''): { key: string; item?: AdItem; def?: number } {
  void where;
  const turn = Math.floor(nowMs / 15000), s = turn % AD_SLOTS, cyc = Math.floor(turn / AD_SLOTS);
  const it = board?.list?.[s];
  if (it) return { key: `${it.id}`, item: it };
  const list = houseAdsOn() ? HOUSE_ALL : [1, 0];
  const k = list[(s + cyc * 3) % list.length];
  return { key: `d${k}`, def: k };
}
export function adLeft(nowMs = Date.now() + off) { return 15 - ((nowMs / 1000) % 15); }

const imgs = new Map<number, HTMLImageElement | 'wait' | 'none'>();
/** 그림 광고의 그림 (처음엔 'wait' → 받으면 다시 그린다) */
export function adImage(id: number): HTMLImageElement | null | 'wait' {
  const v = imgs.get(id);
  if (v === 'none') return null;
  if (v === 'wait') return 'wait';
  if (v) return v;
  imgs.set(id, 'wait');
  if (imgs.size > 40) { const first = imgs.keys().next().value; if (first !== undefined && first !== id) imgs.delete(first); }
  void net.adImg(id).then((src) => {
    if (!src) { imgs.set(id, 'none'); return; }
    const im = new Image(); im.onload = () => imgs.set(id, im); im.onerror = () => imgs.set(id, 'none'); im.src = src;
  });
  return 'wait';
}

const FONT = `system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans Thai', sans-serif`;
/** 배경 색에 맞는 글자 색 (밝은 바탕엔 검정) */
function inkOn(hex: string) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#14161a' : '#ffffff'; }
/** 글자를 칸에 맞춰 두 줄까지 (긴 낱말은 줄여 쓴다) */
function fitText(g: CanvasRenderingContext2D, text: string, maxW: number, maxH: number, weight = 900): { lines: string[]; px: number } {
  const words = text.split(/\s+/).filter(Boolean);
  let best: { lines: string[]; px: number } = { lines: [text], px: 10 };
  for (let px = 64; px >= 12; px -= 2) {
    g.font = `${weight} ${px}px ${FONT}`;
    if (g.measureText(text).width <= maxW && px * 1.15 <= maxH) return { lines: [text], px };
    if (words.length > 1 && px * 2.3 <= maxH) {
      let bi = 1, bw = 1e9;
      for (let k = 1; k < words.length; k++) { const a = words.slice(0, k).join(' '), c = words.slice(k).join(' '); const w = Math.max(g.measureText(a).width, g.measureText(c).width); if (w < bw) { bw = w; bi = k; } }
      if (bw <= maxW) return { lines: [words.slice(0, bi).join(' '), words.slice(bi).join(' ')], px };
    }
    best = { lines: [text], px };
  }
  return best;
}
/** 광고 한 장을 그린다 (글자 광고 · 그림 광고 · 기본 배너) — 늘 불투명하게 */
export function renderAd(a: { item?: AdItem; def?: number }, L: { bbDef: string[][]; bbTag: string }, img: HTMLImageElement | null): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = AD_W * AD_K; c.height = AD_H * AD_K; // 175차: 광고 한 장은 3배로 (전광판에서 글씨가 늘어나 흐렸다) — 그리는 단위는 그대로 AD_W × AD_H
  const g = c.getContext('2d')!;
  g.scale(AD_K, AD_K);
  if (a.item && a.item.kind === 'img' && img) {
    const k = Math.max(AD_W / img.width, AD_H / img.height), w = img.width * k, h = img.height * k;
    g.fillStyle = '#000'; g.fillRect(0, 0, AD_W, AD_H);
    g.drawImage(img, (AD_W - w) / 2, (AD_H - h) / 2, w, h);
    return c;
  }
  if (a.item) {
    const bg = a.item.color ?? '#101820', ink = inkOn(bg);
    const gr = g.createLinearGradient(0, 0, 0, AD_H); gr.addColorStop(0, bg); gr.addColorStop(1, mix(bg, '#000000', 0.28));
    g.fillStyle = gr; g.fillRect(0, 0, AD_W, AD_H);
    g.globalAlpha = 0.08; g.fillStyle = ink; g.beginPath(); g.arc(AD_W * 0.86, AD_H * 0.1, 90, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    const { lines, px } = fitText(g, a.item.body || ' ', AD_W - 40, AD_H - 50);
    g.font = `900 ${px}px ${FONT}`; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lh = px * 1.15, y0 = AD_H / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((ln, n) => g.fillText(ln, AD_W / 2, y0 + n * lh));
    g.font = `800 10px ${FONT}`; g.textAlign = 'right'; g.globalAlpha = 0.6; g.fillText(L.bbTag, AD_W - 10, AD_H - 10); g.globalAlpha = 1;
    return c;
  }
  // 기본 배너: 0 게임 이름 · 1 이 자리에 광고를 · 2 장기 광고 문의 · 3~8 곳마다 다른 공익/홍보 배너 (92차)
  const k = a.def ?? 0;
  const [l1, l2] = L.bbDef[k] ?? ['', ''];
  if (k >= 2) { houseBanner(g, k, l1, l2); return c; }
  if (k === 0) {
    const gr = g.createLinearGradient(0, 0, AD_W, AD_H); gr.addColorStop(0, '#0b1030'); gr.addColorStop(0.55, '#1c1648'); gr.addColorStop(1, '#3a1830');
    g.fillStyle = gr; g.fillRect(0, 0, AD_W, AD_H);
    let seed = 83; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let n = 0; n < 70; n++) { g.globalAlpha = 0.3 + r() * 0.7; g.fillStyle = r() < 0.2 ? '#ffe6a8' : '#ffffff'; g.fillRect(Math.floor(r() * AD_W), Math.floor(r() * AD_H), 1, 1); }
    g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `46px 'HM Logo', Georgia, serif`; g.fillStyle = '#f2d27a'; g.shadowColor = 'rgba(242,210,122,0.55)'; g.shadowBlur = 14;
    g.fillText('Heaven’s Manual', AD_W / 2, AD_H / 2 - 12, AD_W - 30);
    g.shadowBlur = 0; g.font = `700 13px ${FONT}`; g.fillStyle = '#e8e2f6'; g.fillText(l2, AD_W / 2, AD_H / 2 + 32, AD_W - 30);
  } else {
    const gr = g.createLinearGradient(0, 0, 0, AD_H); gr.addColorStop(0, k === 1 ? '#f2c53a' : '#1a2a3a'); gr.addColorStop(1, k === 1 ? '#e8952a' : '#0e1620');
    g.fillStyle = gr; g.fillRect(0, 0, AD_W, AD_H);
    const ink = k === 1 ? '#17120a' : '#f4f1ea';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
    const t1 = fitText(g, l1, AD_W - 36, 80);
    g.font = `900 ${t1.px}px ${FONT}`;
    const lh = t1.px * 1.12, y0 = AD_H / 2 - 18 - ((t1.lines.length - 1) * lh) / 2;
    t1.lines.forEach((ln, n) => g.fillText(ln, AD_W / 2, y0 + n * lh));
    g.font = `700 14px ${FONT}`; g.globalAlpha = 0.85; g.fillText(l2, AD_W / 2, AD_H - 34, AD_W - 30); g.globalAlpha = 1;
    g.strokeStyle = ink; g.globalAlpha = 0.35; g.lineWidth = 2; g.strokeRect(8, 8, AD_W - 16, AD_H - 16); g.globalAlpha = 1;
  }
  return c;
}
/** 92차 기본 배너 → 116차: 모든 곳에 같은 열 장 — 글자만으로 또렷하게, 바탕과 작은 무늬로 분위기를 낸다 (2 회개 · 3 천국으로 · 4 서울 · 5 태국 · 6 종교행사 · 7 우주의 구원자 · 8 홍콩 · 9 지옥군단병) */
function houseBanner(g: CanvasRenderingContext2D, k: number, l1: string, l2: string) {
  const W = AD_W, H = AD_H;
  const lines = (t1: string, ink: string, sub: string, subInk: string, y = H / 2 - 10, maxH = 86, font = FONT, weight = 900, subPx = 14) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
    const f = fitText(g, t1, W - 44, maxH, weight);
    g.font = `${weight} ${f.px}px ${font}`;
    const lh = f.px * 1.12, y0 = y - ((f.lines.length - 1) * lh) / 2;
    f.lines.forEach((ln, n) => g.fillText(ln, W / 2, y0 + n * lh, W - 30));
    if (sub) { g.font = `700 ${subPx}px ${FONT}`; g.fillStyle = subInk; g.fillText(sub, W / 2, H - 30, W - 36); }
  };
  let seed = 9000 + k; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = (n: number, a0 = 0.3) => { for (let q = 0; q < n; q++) { g.globalAlpha = a0 + r() * (1 - a0); g.fillStyle = r() < 0.18 ? '#ffe6a8' : '#ffffff'; const sz = r() < 0.08 ? 2 : 1; g.fillRect(Math.floor(r() * W), Math.floor(r() * H * 0.8), sz, sz); } g.globalAlpha = 1; };
  if (k === 2) { // 지옥 회개: 검붉은 바탕 · 아래에서 오르는 불티 · 흰 글자
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a0604'); gr.addColorStop(0.6, '#4a0e08'); gr.addColorStop(1, '#8a2a0a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let n = 0; n < 46; n++) { const x = r() * W, y = H - r() * r() * H; g.globalAlpha = 0.25 + r() * 0.6; g.fillStyle = r() < 0.5 ? '#ff8a2a' : '#ffd46a'; g.fillRect(Math.floor(x), Math.floor(y), 2, 2); }
    g.globalAlpha = 1;
    g.fillStyle = '#ffcf7a'; g.fillRect(24, 26, W - 48, 2); g.fillRect(24, H - 52, W - 48, 1);
    lines(l1, '#fff4e6', l2, '#ffc890', H / 2 - 12, 72);
  } else if (k === 3) { // 지옥 → 천국: 아래 붉은 어둠에서 위로 열리는 금빛 하늘 · 구름
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fff4d6'); gr.addColorStop(0.45, '#f6d27a'); gr.addColorStop(0.8, '#b8502a'); gr.addColorStop(1, '#3a0e08');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, rr] of [[40, 34, 22], [70, 30, 18], [250, 28, 20], [280, 36, 16], [160, 20, 14]] as const) { g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); }
    const rays = g.createRadialGradient(W / 2, -20, 10, W / 2, -20, 200); rays.addColorStop(0, 'rgba(255,255,240,0.7)'); rays.addColorStop(1, 'rgba(255,255,240,0)');
    g.fillStyle = rays; g.fillRect(0, 0, W, H);
    g.shadowColor = 'rgba(60,20,0,0.55)'; g.shadowBlur = 6;
    lines(l1, '#3a1406', l2, '#5a2a10', H / 2 - 6, 78);
    g.shadowBlur = 0;
  } else if (k === 4) { // 서울: 흰 바탕 · 남색 큰 글자 · 붉은 점 하나
    g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1a2a5a'; g.globalAlpha = 0.12; for (let x = -H; x < W; x += 14) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke(); } g.globalAlpha = 1;
    lines(l1, '#1a2a5a', l2, '#c8283a', H / 2 - 8, 70);
    g.fillStyle = '#e0303a'; g.beginPath(); g.arc(W - 40, 40, 7, 0, Math.PI * 2); g.fill();
  } else if (k === 5) { // 태국: 보랏빛 저녁에서 금빛으로 · 연꽃 · 쩨디 실루엣 · 기울인 세리프
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2a0848'); gr.addColorStop(0.38, '#a3125a'); gr.addColorStop(0.72, '#f06a24'); gr.addColorStop(1, '#ffc94a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const sun = g.createRadialGradient(W * 0.8, H * 0.36, 4, W * 0.8, H * 0.36, 90); sun.addColorStop(0, 'rgba(255,236,170,0.95)'); sun.addColorStop(0.25, 'rgba(255,200,110,0.45)'); sun.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = sun; g.fillRect(0, 0, W, H);
    for (let q = 0; q < 22; q++) { const x = r() * W, y = r() * H * 0.7, rr = 1 + r() * 3.5; g.globalAlpha = 0.08 + r() * 0.18; g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    // 쩨디(종 모양 탑) 셋 — 오른쪽 아래 실루엣
    g.fillStyle = 'rgba(42,8,40,0.82)';
    const chedi = (cx: number, base: number, s0: number) => { g.beginPath(); g.moveTo(cx - 16 * s0, base); g.lineTo(cx - 12 * s0, base - 6 * s0); g.quadraticCurveTo(cx - 13 * s0, base - 22 * s0, cx - 4 * s0, base - 28 * s0); g.lineTo(cx - 1.5 * s0, base - 52 * s0); g.lineTo(cx, base - 60 * s0); g.lineTo(cx + 1.5 * s0, base - 52 * s0); g.lineTo(cx + 4 * s0, base - 28 * s0); g.quadraticCurveTo(cx + 13 * s0, base - 22 * s0, cx + 12 * s0, base - 6 * s0); g.lineTo(cx + 16 * s0, base); g.fill(); };
    chedi(W - 46, H, 1.05); chedi(W - 84, H, 0.7); chedi(W - 16, H, 0.6);
    // 연꽃 셋 — 왼쪽 아래
    const lotus = (cx: number, cy: number, s0: number) => { for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6 * s0, -10 * s0, 0, -20 * s0); g.quadraticCurveTo(6 * s0, -10 * s0, 0, 0); g.fillStyle = a === 0 ? 'rgba(255,230,240,0.85)' : 'rgba(255,190,215,0.7)'; g.fill(); g.restore(); } };
    lotus(30, H - 8, 1.1); lotus(58, H - 4, 0.75);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(80,10,50,0.6)'; g.shadowBlur = 8;
    g.fillStyle = '#ffe9b8'; g.font = `700 13px ${FONT}`; g.fillText((l1.split(' ')[0] ?? '').toUpperCase().split('').join(' '), W / 2 - 18, H / 2 - 34);
    const rest = l1.split(' ').slice(1).join(' ') || l1;
    g.fillStyle = '#ffffff'; g.font = `italic 700 46px Georgia, 'Times New Roman', serif`; g.fillText(rest, W / 2 - 14, H / 2 + 2, W - 70);
    g.shadowBlur = 0;
    g.fillStyle = '#fff3d6'; g.font = `600 13px ${FONT}`; g.fillText(l2.split('').join('\u200a'), W / 2 - 14, H / 2 + 38, W - 80);
    g.fillStyle = '#ffd16a'; g.fillRect(W / 2 - 50, H / 2 + 24, 72, 1.5);
  } else if (k === 6) { // 종교행사 (천국이 낸 광고): 상아 바탕 · 위에서 내리는 금빛 · 촛불 셋 · 금 테
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(1, '#f1e4c4');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, -10);
    for (let q = 0; q < 18; q++) { const a = Math.PI * (0.18 + q * 0.036); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 260 - 0, Math.sin(a) * 260); g.lineTo(Math.cos(a + 0.016) * 260, Math.sin(a + 0.016) * 260); g.closePath(); g.fillStyle = q % 2 ? 'rgba(214,172,70,0.10)' : 'rgba(214,172,70,0.05)'; g.fill(); }
    g.restore();
    g.strokeStyle = '#c9a23e'; g.lineWidth = 3; g.strokeRect(10, 10, W - 20, H - 20); g.lineWidth = 1; g.strokeRect(16, 16, W - 32, H - 32);
    for (const [cx, hh] of [[W / 2 - 16, 16], [W / 2, 22], [W / 2 + 16, 16]] as const) {
      const base = 50;
      g.fillStyle = '#f8f2e2'; g.fillRect(cx - 3, base - hh, 6, hh); g.fillStyle = '#d8c8a0'; g.fillRect(cx + 1, base - hh, 2, hh);
      const fl = g.createRadialGradient(cx, base - hh - 6, 1, cx, base - hh - 6, 12); fl.addColorStop(0, 'rgba(255,214,120,0.9)'); fl.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = fl; g.beginPath(); g.arc(cx, base - hh - 6, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff9a2a'; g.beginPath(); g.ellipse(cx, base - hh - 5, 2.4, 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff4c0'; g.beginPath(); g.ellipse(cx, base - hh - 4, 1, 2.6, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#c9a23e'; g.fillRect(W / 2 - 34, 51, 68, 2);
    lines(l1, '#1e2a48', l2, '#8a6a2a', H / 2 + 14, 52, FONT, 900, 13);
  } else if (k === 7) { // 우주의 구원자 (천국): 깊은 밤하늘 · 지구의 빛나는 가장자리 · 금빛 후광
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04081c'); gr.addColorStop(0.65, '#12204e'); gr.addColorStop(1, '#1d3a7a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    stars(90, 0.25);
    const earth = g.createRadialGradient(W / 2, H + 252, 200, W / 2, H + 252, 262); earth.addColorStop(0, '#0e3a7a'); earth.addColorStop(0.86, '#2a7ad8'); earth.addColorStop(0.93, '#9fd8ff'); earth.addColorStop(1, 'rgba(159,216,255,0)');
    g.fillStyle = earth; g.beginPath(); g.arc(W / 2, H + 252, 262, 0, Math.PI * 2); g.fill();
    const beam = g.createLinearGradient(0, 0, 0, H * 0.7); beam.addColorStop(0, 'rgba(255,240,190,0.38)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = beam; g.beginPath(); g.moveTo(W / 2 - 10, 0); g.lineTo(W / 2 + 10, 0); g.lineTo(W / 2 + 64, H * 0.7); g.lineTo(W / 2 - 64, H * 0.7); g.fill();
    g.save(); g.shadowColor = 'rgba(255,214,120,0.9)'; g.shadowBlur = 12; g.strokeStyle = '#f2d27a'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(W / 2, 30, 34, 8, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    g.shadowColor = 'rgba(255,220,140,0.7)'; g.shadowBlur = 10;
    lines(l1, '#fff4d0', l2, '#cfe2ff', H / 2 + 2, 60);
    g.shadowBlur = 0;
  } else if (k === 8) { // 홍콩: 밤 항구 · 불 켜진 빌딩 실루엣 · 물에 번지는 네온
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#070a22'); gr.addColorStop(0.55, '#1c1342'); gr.addColorStop(1, '#0a0a1a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    stars(26, 0.2);
    const sky = H * 0.66;
    let x = -4;
    while (x < W) {
      const bw = 10 + Math.floor(r() * 18), bh = 22 + Math.floor(r() * 62) + (Math.abs(x - W * 0.62) < 16 ? 46 : 0);
      g.fillStyle = r() < 0.5 ? '#0d0f26' : '#121434'; g.fillRect(x, sky - bh, bw, bh);
      if (Math.abs(x - W * 0.62) < 16) { g.fillRect(x + bw / 2 - 1, sky - bh - 12, 2, 12); }
      for (let wy = sky - bh + 4; wy < sky - 3; wy += 5) for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (r() < 0.42) { g.fillStyle = r() < 0.7 ? 'rgba(255,214,140,0.85)' : 'rgba(170,220,255,0.85)'; g.fillRect(wx, wy, 2, 2); }
      x += bw + 1;
    }
    g.fillStyle = '#05061a'; g.fillRect(0, sky, W, H - sky);
    const neon = ['#ff3d8a', '#3dd8ff', '#ffd23d', '#ff5a3d'];
    for (let q = 0; q < 70; q++) { const nx = r() * W, ny = sky + 2 + r() * (H - sky - 4); g.globalAlpha = 0.18 + r() * 0.4; g.fillStyle = neon[q % neon.length]; g.fillRect(nx, ny, 1 + r() * 8, 1); }
    g.globalAlpha = 1;
    g.fillStyle = '#ff3d8a'; g.fillRect(0, sky, W, 1);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff3d8a'; g.shadowBlur = 12; g.fillStyle = '#ffffff';
    const f = fitText(g, l1, W - 40, 44, 900); g.font = `900 ${f.px}px ${FONT}`; g.fillText(f.lines.join(' '), W / 2, 46, W - 30);
    g.shadowColor = '#ff2a3a'; g.shadowBlur = 10; g.fillStyle = '#ff4a5a'; g.font = `900 30px 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ${FONT}`; g.fillText(l2, W / 2, 88, W - 30);
    g.shadowBlur = 0;
  } else if (k === 10) { // 163차 프랑스: 해 질 녘 라벤더 밭 · 사이프러스 · 돌집 — 문구는 어느 말이든 그대로 (Dream big, Live slow · FRANCE, LENTEMENT — 275차: 실제 관광청 문구를 지어낸 문구로)
    const sky = g.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, '#1b2147'); sky.addColorStop(0.4, '#5d4677'); sky.addColorStop(0.72, '#d9826a'); sky.addColorStop(1, '#f5c983');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    stars(16, 0.15);
    const sx = W * 0.74, sy = H * 0.58;
    const halo = g.createRadialGradient(sx, sy, 6, sx, sy, 90); halo.addColorStop(0, 'rgba(255,228,160,0.6)'); halo.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    const sun = g.createRadialGradient(sx, sy - 6, 2, sx, sy, 20); sun.addColorStop(0, '#fff6d6'); sun.addColorStop(1, '#f6c06e');
    g.fillStyle = sun; g.beginPath(); g.arc(sx, sy, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(214,122,110,0.6)'; g.fillRect(W * 0.55, sy - 6, W * 0.42, 1.5); g.fillRect(W * 0.6, sy - 1, W * 0.36, 1);
    const hill = (base: number, amp: number, col: string, ph: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) { const u = x / W; g.lineTo(x, base - amp * (Math.sin(u * 5.1 + ph) * 0.6 + Math.sin(u * 2.2 - ph) * 0.5)); } g.lineTo(W, H); g.closePath(); g.fill(); };
    hill(H * 0.63, 5, '#8a7395', 0.4); hill(H * 0.68, 5, '#5f6650', 1.7);
    const cyp = (x: number, y: number, h: number) => { g.fillStyle = '#26352a'; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + h * 0.2, y - h * 0.4, x + h * 0.06, y); g.lineTo(x - h * 0.06, y); g.quadraticCurveTo(x - h * 0.2, y - h * 0.4, x, y - h); g.fill(); };
    for (const [x, h] of [[W * 0.5, 17], [W * 0.535, 22], [W * 0.565, 14], [W * 0.93, 18], [W * 0.96, 13]] as const) cyp(x, H * 0.69, h);
    g.fillStyle = '#d8b487'; g.fillRect(W * 0.6, H * 0.655, 13, 7); g.fillStyle = '#9c4f36'; g.beginPath(); g.moveTo(W * 0.6 - 1, H * 0.655); g.lineTo(W * 0.6 + 6.5, H * 0.625); g.lineTo(W * 0.6 + 14, H * 0.655); g.fill();
    g.fillStyle = 'rgba(255,214,140,0.95)'; g.fillRect(W * 0.6 + 8, H * 0.665, 2, 2);
    const vy = H * 0.69, vx = W * 0.72;
    const fld = g.createLinearGradient(0, vy, 0, H); fld.addColorStop(0, '#6a4d8c'); fld.addColorStop(1, '#3b2660');
    g.fillStyle = fld; g.fillRect(0, vy, W, H - vy);
    for (let q = -12; q <= 16; q++) { const a = vx + q * 44, b = vx + (q + 0.55) * 44; const gr = g.createLinearGradient(0, vy, 0, H); gr.addColorStop(0, 'rgba(160,128,206,0.2)'); gr.addColorStop(1, 'rgba(176,146,222,0.95)'); g.fillStyle = gr; g.beginPath(); g.moveTo(vx, vy); g.lineTo(a, H); g.lineTo(b, H); g.closePath(); g.fill(); }
    for (let q = 0; q < 160; q++) { const v = vy + 4 + Math.pow(r(), 0.7) * (H - vy - 4), d = (v - vy) / (H - vy); g.fillStyle = r() < 0.5 ? `rgba(200,176,238,${0.3 + d * 0.5})` : `rgba(90,60,140,${0.3 + d * 0.5})`; g.fillRect(r() * W, v, 1 + d, 1 + d * 2); }
    const shade = g.createLinearGradient(0, 0, W * 0.5, 0); shade.addColorStop(0, 'rgba(12,10,32,0.42)'); shade.addColorStop(1, 'rgba(12,10,32,0)');
    g.fillStyle = shade; g.fillRect(0, 0, W * 0.6, H);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(20,10,30,0.45)'; g.shadowBlur = 3; g.shadowOffsetY = 1;
    g.fillStyle = '#f7efdc';
    g.font = `italic 400 30px Georgia, 'Times New Roman', 'Noto Serif', serif`; g.fillText('Dream big,', 20, 50);
    g.font = `400 30px Georgia, 'Times New Roman', 'Noto Serif', serif`; g.fillText('Live slow', 38, 84);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = 'rgba(247,239,220,0.75)'; g.fillRect(38, 94, 96, 1);
    g.fillStyle = 'rgba(24,14,44,0.4)'; g.fillRect(18, H - 34, 138, 20);
    g.fillStyle = '#f7efdc'; g.font = `700 11px 'Helvetica Neue', Arial, ${FONT}`;
    let tx = 26; for (const ch of 'FRANCE,  LENTEMENT') { g.fillText(ch, tx, H - 19.5); tx += g.measureText(ch).width + 3.2; }
    g.fillStyle = '#2b4a98'; g.fillRect(26, H - 12, 8, 2); g.fillStyle = '#f4f1ea'; g.fillRect(34, H - 12, 8, 2); g.fillStyle = '#c8322e'; g.fillRect(42, H - 12, 8, 2);
    void l1; void l2;
  } else if (k === 11) { // 188차 뉴욕: 해 진 직후의 강 건너 빌딩 숲 · 아르데코 첨탑 · 물에 비친 불빛 · 노란 택시 불빛 줄 — 문구는 어느 말이든 그대로 (The City That Never Sleeps · NEW YORK)
    const sky = g.createLinearGradient(0, 0, 0, H * 0.66);
    sky.addColorStop(0, '#0c1230'); sky.addColorStop(0.5, '#2c2a5c'); sky.addColorStop(0.82, '#a8546a'); sky.addColorStop(1, '#f0a868');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    stars(22, 0.2);
    const base = H * 0.66;
    const tower = (x: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, base - h, w, h); for (let yy = base - h + 4; yy < base - 3; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (r() < 0.42) { g.fillStyle = r() < 0.2 ? '#cfe2ff' : '#ffd890'; g.fillRect(xx, yy, 1, 2); } };
    for (let x = -4; x < W; x += 9 + Math.floor(r() * 8)) tower(x, 8 + Math.floor(r() * 10), 18 + r() * 34, '#181a34');
    for (let x = 4; x < W; x += 16 + Math.floor(r() * 12)) tower(x, 10 + Math.floor(r() * 12), 28 + r() * 46, '#101226');
    // 아르데코 첨탑 (계단식 · 바늘)
    const sx = W * 0.68; g.fillStyle = '#0c0e20';
    g.fillRect(sx - 12, base - 74, 24, 74); g.fillRect(sx - 8, base - 92, 16, 18); g.fillRect(sx - 5, base - 104, 10, 12); g.fillRect(sx - 2, base - 112, 4, 8); g.fillRect(sx - 0.5, base - 128, 1, 16);
    for (let yy = base - 70; yy < base - 4; yy += 5) for (let xx = sx - 10; xx < sx + 10; xx += 3) if (r() < 0.5) { g.fillStyle = '#ffd890'; g.fillRect(xx, yy, 1, 2); }
    g.fillStyle = '#ffe6b0'; g.fillRect(sx - 6, base - 100, 12, 2); g.fillStyle = '#ff4a3a'; g.fillRect(sx - 1, base - 130, 2, 2);
    // 강물: 비친 불빛 기둥
    const wat = g.createLinearGradient(0, base, 0, H); wat.addColorStop(0, '#1a1c3a'); wat.addColorStop(1, '#0a0c1c'); g.fillStyle = wat; g.fillRect(0, base, W, H - base);
    for (let n = 0; n < 70; n++) { const x = r() * W, y = base + 2 + r() * (H - base - 26); g.globalAlpha = 0.25 + r() * 0.5; g.fillStyle = r() < 0.3 ? '#cfe2ff' : '#ffc870'; g.fillRect(Math.floor(x), Math.floor(y), 2 + Math.floor(r() * 5), 1); }
    g.globalAlpha = 1;
    // 강가 길: 노란 택시 불빛 줄 · 붉은 뒷불
    g.fillStyle = '#05060e'; g.fillRect(0, H - 24, W, 24);
    for (let n = 0; n < 14; n++) { const x = r() * W, ln = 18 + r() * 40; g.fillStyle = n % 3 === 0 ? 'rgba(255,70,60,0.85)' : 'rgba(255,206,60,0.9)'; g.fillRect(Math.floor(x), H - 15 + (n % 2) * 4, Math.floor(ln), 1); }
    const shade = g.createLinearGradient(0, 0, W * 0.55, 0); shade.addColorStop(0, 'rgba(8,8,24,0.5)'); shade.addColorStop(1, 'rgba(8,8,24,0)'); g.fillStyle = shade; g.fillRect(0, 0, W * 0.6, H);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(8,6,20,0.6)'; g.shadowBlur = 4; g.shadowOffsetY = 1; g.fillStyle = '#f6f0e2';
    g.font = `italic 400 26px Georgia, 'Times New Roman', 'Noto Serif', serif`; g.fillText('The City', 18, 42);
    g.font = `400 26px Georgia, 'Times New Roman', 'Noto Serif', serif`; g.fillText('That Never Sleeps', 18, 72, W * 0.62);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = 'rgba(246,240,226,0.75)'; g.fillRect(18, 82, 92, 1);
    g.fillStyle = 'rgba(6,6,18,0.55)'; g.fillRect(16, H - 48, 112, 20);
    g.fillStyle = '#f6f0e2'; g.font = `700 11px 'Helvetica Neue', Arial, ${FONT}`;
    let tx = 24; for (const ch of 'NEW  YORK') { g.fillText(ch, tx, H - 33.5); tx += g.measureText(ch).width + 3.4; }
    g.fillStyle = '#f2c21a'; g.fillRect(24, H - 27, 26, 2);
    void l1; void l2;
  } else if (k === 12) { // 230차 두바이: 해 지는 걸프 바다 · 사막 언덕 · 유리 탑 숲 · 바다 위 야자 잎 섬 · 돛을 편 다우 — 문구는 별명 그대로 (City of Gold · DUBAI · دبي)
    const sky = g.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, '#1e2a52'); sky.addColorStop(0.45, '#7a5a7a'); sky.addColorStop(0.8, '#e89a5a'); sky.addColorStop(1, '#f8d48a');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    stars(10, 0.16);
    const sunX = W * 0.74, sunY = H * 0.56; const sg = g.createRadialGradient(sunX, sunY, 2, sunX, sunY, 40); sg.addColorStop(0, 'rgba(255,240,190,1)'); sg.addColorStop(0.3, 'rgba(255,200,110,0.7)'); sg.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = sg; g.beginPath(); g.arc(sunX, sunY, 40, 0, Math.PI * 2); g.fill();
    const base = H * 0.6;
    // 사막 언덕 (왼쪽 멀리)
    g.fillStyle = '#c8885a'; g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= W * 0.45; x += 4) g.lineTo(x, base - 10 - Math.sin(x / 26) * 6 - Math.sin(x / 11) * 2); g.lineTo(W * 0.45, base); g.fill();
    // 유리 탑 숲 (가운데 · 꼭대기 붉은 항공등)
    for (let x = W * 0.3; x < W * 0.66; x += 7 + Math.floor(r() * 6)) { const w0 = 5 + Math.floor(r() * 6), h0 = 26 + r() * 62; g.fillStyle = r() < 0.5 ? '#2a3050' : '#363a5c'; g.fillRect(x, base - h0, w0, h0); for (let yy = base - h0 + 3; yy < base - 2; yy += 3) if (r() < 0.55) { g.fillStyle = r() < 0.3 ? '#ffe2a0' : 'rgba(200,220,255,0.55)'; g.fillRect(x + 1 + Math.floor(r() * (w0 - 2)), yy, 1, 1); } g.fillStyle = '#ff4a3a'; g.fillRect(x + Math.floor(w0 / 2), base - h0 - 2, 1, 1); }
    // 바다
    const wat = g.createLinearGradient(0, base, 0, H); wat.addColorStop(0, '#d88a5a'); wat.addColorStop(0.25, '#5a6a8a'); wat.addColorStop(1, '#1a2a48'); g.fillStyle = wat; g.fillRect(0, base, W, H - base);
    for (let n = 0; n < 40; n++) { const y = base + 2 + r() * (H - base - 4); g.fillStyle = `rgba(255,${190 + Math.floor(r() * 50)},140,${0.2 + r() * 0.4})`; g.fillRect(sunX - 20 + r() * 40, y, 3 + r() * 9, 1); }
    // 바다 위 야자 잎 섬 (원근으로 납작하게): 줄기 · 잎 · 초승달
    const cx = W * 0.5, cy = base + (H - base) * 0.48, sx = 1, sy = 0.32;
    g.strokeStyle = '#e8cfa0'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy + 22 * sy); g.lineTo(cx, cy - 26 * sy); g.stroke();
    g.lineWidth = 1.3; for (let k2 = 0; k2 < 8; k2++) { const yy = cy - 22 * sy + k2 * 5.5 * sy; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx, yy); g.lineTo(cx + sd * (18 - Math.abs(k2 - 3.5) * 2) * sx, yy - 6 * sy); g.stroke(); } }
    g.beginPath(); g.ellipse(cx, cy - 4 * sy, 30, 34 * sy, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    // 돛을 편 다우 (오른쪽)
    const bx = W * 0.82, by = H - 22; g.fillStyle = '#2a1a10'; g.beginPath(); g.moveTo(bx - 14, by); g.lineTo(bx + 14, by); g.lineTo(bx + 10, by + 4); g.lineTo(bx - 10, by + 4); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 2, by - 24); g.stroke(); g.fillStyle = 'rgba(250,236,210,0.92)'; g.beginPath(); g.moveTo(bx - 2, by - 24); g.lineTo(bx + 12, by - 4); g.lineTo(bx - 1, by - 3); g.closePath(); g.fill();
    const shade = g.createLinearGradient(0, 0, W * 0.5, 0); shade.addColorStop(0, 'rgba(20,14,34,0.5)'); shade.addColorStop(1, 'rgba(20,14,34,0)'); g.fillStyle = shade; g.fillRect(0, 0, W * 0.6, H);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(20,10,20,0.55)'; g.shadowBlur = 4; g.shadowOffsetY = 1; g.fillStyle = '#fbefd6';
    g.font = `italic 400 28px Georgia, 'Times New Roman', 'Noto Serif', serif`; g.fillText('City of Gold', 18, 46);
    g.font = `400 16px Georgia, 'Times New Roman', 'Noto Serif', serif`; g.fillText('where the desert meets the sea', 20, 68, W * 0.5);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = 'rgba(232,192,110,0.85)'; g.fillRect(20, 78, 96, 1);
    g.fillStyle = 'rgba(14,10,24,0.5)'; g.fillRect(16, H - 48, 120, 20);
    g.fillStyle = '#f2d48a'; g.font = `700 11px 'Helvetica Neue', Arial, ${FONT}`;
    let tx = 24; for (const ch of 'DUBAI') { g.fillText(ch, tx, H - 33.5); tx += g.measureText(ch).width + 3.4; }
    g.font = `700 12px 'Noto Naskh Arabic', 'Geeza Pro', 'Segoe UI', Tahoma, sans-serif`; g.fillText('دبي', tx + 8, H - 33.5);
    g.fillStyle = '#c8102e'; g.fillRect(24, H - 27, 8, 2); g.fillStyle = '#1e7a3a'; g.fillRect(32, H - 27, 8, 2); g.fillStyle = '#f4f2ec'; g.fillRect(40, H - 27, 8, 2); g.fillStyle = '#141414'; g.fillRect(48, H - 27, 8, 2);
    void l1; void l2;
  } else { // 9 지옥군단병 모병: 핏빛 선전 벽보 · 뻗는 빛살 · 뿔 투구 · 엇갈린 창 · 불티
    g.fillStyle = '#5a0606'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, 54);
    for (let q = 0; q < 24; q++) { const a = (q / 24) * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 400, Math.sin(a) * 400); g.lineTo(Math.cos(a + 0.13) * 400, Math.sin(a + 0.13) * 400); g.closePath(); g.fillStyle = q % 2 ? 'rgba(0,0,0,0.22)' : 'rgba(255,120,60,0.07)'; g.fill(); }
    g.restore();
    // 엇갈린 창 두 자루
    g.strokeStyle = '#1a0a08'; g.lineWidth = 3;
    for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 - sgn * 58, 92); g.lineTo(W / 2 + sgn * 46, 12); g.stroke(); g.fillStyle = '#d8d0c4'; g.beginPath(); const tx = W / 2 + sgn * 46, ty = 12; g.moveTo(tx, ty - 6); g.lineTo(tx + sgn * 4, ty + 4); g.lineTo(tx - sgn * 3, ty + 3); g.closePath(); g.fill(); }
    // 뿔 투구
    g.fillStyle = '#120606';
    g.beginPath(); g.moveTo(W / 2 - 18, 70); g.quadraticCurveTo(W / 2 - 20, 38, W / 2, 34); g.quadraticCurveTo(W / 2 + 20, 38, W / 2 + 18, 70); g.lineTo(W / 2 + 10, 74); g.lineTo(W / 2 - 10, 74); g.closePath(); g.fill();
    for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + sgn * 14, 44); g.quadraticCurveTo(W / 2 + sgn * 34, 38, W / 2 + sgn * 36, 18); g.quadraticCurveTo(W / 2 + sgn * 28, 34, W / 2 + sgn * 10, 40); g.closePath(); g.fill(); }
    g.fillStyle = '#ff5a1e'; g.shadowColor = '#ff5a1e'; g.shadowBlur = 8; g.fillRect(W / 2 - 9, 54, 6, 2); g.fillRect(W / 2 + 3, 54, 6, 2); g.shadowBlur = 0;
    for (let n = 0; n < 40; n++) { g.globalAlpha = 0.25 + r() * 0.6; g.fillStyle = r() < 0.5 ? '#ff8a2a' : '#ffd46a'; g.fillRect(Math.floor(r() * W), Math.floor(H - r() * r() * H), 2, 2); }
    g.globalAlpha = 1;
    g.fillStyle = '#120606'; g.fillRect(0, H - 72, W, 2); g.fillRect(0, H - 22, W, 22);
    lines(l1, '#ffe8c8', '', '', H - 47, 40);
    g.fillStyle = '#ffb08a'; g.font = `800 12px ${FONT}`; g.textAlign = 'center'; g.fillText(l2, W / 2, H - 11, W - 30);
  }
}
function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

/** 올린 그림을 전광판 크기(320×180)로 — 가운데를 꽉 채워 자르고, 150KB 안으로 줄인다 */
export async function fitAdImage(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement('canvas'); c.width = AD_W; c.height = AD_H;
    const g = c.getContext('2d')!;
    const k = Math.max(AD_W / im.width, AD_H / im.height), w = im.width * k, h = im.height * k;
    g.fillStyle = '#000'; g.fillRect(0, 0, AD_W, AD_H);
    g.imageSmoothingEnabled = k < 1; // 작은 도트 그림은 키울 때 또렷하게
    g.drawImage(im, (AD_W - w) / 2, (AD_H - h) / 2, w, h);
    for (const [type, q] of [['image/png', 1], ['image/webp', 0.92], ['image/jpeg', 0.9], ['image/jpeg', 0.75], ['image/jpeg', 0.6]] as const) {
      const d = c.toDataURL(type, q);
      if (d.startsWith(`data:${type}`) && d.length <= 150000) return d;
    }
    return null;
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}
