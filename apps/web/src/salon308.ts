/**
 * 308차 유내 미용실의 새 살림 (가구 그림): 전구 달린 거울 화장대 · 거울을 보는 미용 의자(등받이는 이쪽) · 보자기 두른 손님의 어깨 ·
 * 팔걸이 소파 · 입구 오른쪽 접수 카운터 · 이동식 도구 수레 · 샴푸 선반 · 삼색 기둥.
 * 손님은 그림이 아니라 진짜 몸(world.ts 의 q308 'cust')이 의자에 앉는다 — 의자는 몸 앞뒤로 나뉘어 그려진다 (schair 뒤 · schairb 앞).
 */
import { Rectangle, Texture } from 'pixi.js';
import type { FCtx } from './furn120.ts';
import type { CharSet } from './sprites.ts';

export const EXTRA308: Record<string, number> = { svanity: 8, schair: 6, schairb: 10, scounter: 22, strolley: 14, sshelf: 6, spole: 6, slounge: 6 };
/** 앉은 사람보다 앞에 놓이는 것 (깊이) */
export const FRONT308 = new Set(['schairb']);

export function drawFurn308(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  const E = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const dot = (x: number, y: number, col: string, w = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, hh); };
  /** y = 자리의 앞을 보는 세로 판 (x0~x2 · z0~z1) */
  const pane = (y: number, x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col, a);
  /** x = 자리의 옆을 보는 세로 판 */
  const side = (x: number, y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], col, a);
  switch (kind) {
    case 'svanity': { // 거울 화장대: 벽에 붙은 큰 거울(분홍 테 · 전구) · 얇은 선반 · 서랍 · 병과 빗 · 드라이어 걸이 (v 1 = 앞에 손님이 앉아 얼굴이 비친다)
      const y = j + 0.06, x0 = i + 0.04, x2 = i1 - 0.04;
      pane(y, x0 - 0.05, x2 + 0.05, 25, h + 3, '#8e3e58'); pane(y + 0.01, x0, x2, 27, h + 1, '#e6b8c6');
      pane(y + 0.02, x0 + 0.07, x2 - 0.07, 30, h - 2, night ? '#5d7186' : '#b7d3df');
      pane(y + 0.025, x0 + 0.07, x2 - 0.07, 30, 40, night ? '#4a5c70' : '#a3c2cf'); // 거울 속 바닥 쪽은 어둡다
      if (v === 2) { // 337차 회상: 거울에 비친 것은 짧은 머리의 나
        const [mx, my] = P(i + 0.5, y, 47); g.save(); g.globalAlpha = 0.9; poly([P(i + 0.2, y + 0.03, 30), P(i + 0.8, y + 0.03, 30), P(i + 0.68, y + 0.03, 40), P(i + 0.33, y + 0.03, 40)], '#dfe5ea');
        E(mx, my + 1, 4.2, 5, '#dcb494'); E(mx, my - 3.4, 4.6, 2.6, '#241c1a'); dot(mx - 4.6, my - 3, '#241c1a', 1, 3); dot(mx + 3.6, my - 3, '#241c1a', 1, 3); dot(mx - 2, my + 1, '#2a1c18'); dot(mx + 1, my + 2, '#2a1c18'); dot(mx - 1, my + 4, '#a0604e', 2, 1); g.restore();
      }
      if (v === 1) { // 거울에 비친 손님: 흰 보자기 · 얼굴 · 젖은 앞머리
        const [mx, my] = P(i + 0.5, y, 47); g.save(); g.globalAlpha = 0.9;
        poly([P(i + 0.2, y + 0.03, 30), P(i + 0.8, y + 0.03, 30), P(i + 0.68, y + 0.03, 40), P(i + 0.33, y + 0.03, 40)], '#dfe5ea');
        E(mx, my + 1, 4.2, 5, '#e6c2a4'); E(mx, my - 2.6, 4.8, 3.2, '#2c2220'); dot(mx - 4.6, my - 2, '#2c2220', 2, 5); dot(mx + 3, my - 1, '#2c2220', 2, 5);
        dot(mx - 2, my + 1, '#2a1c18'); dot(mx + 1, my + 2, '#2a1c18'); dot(mx - 1, my + 4, '#b0685a', 2, 1); g.restore();
      }
      poly([P(x0 + 0.12, y + 0.03, 60), P(x0 + 0.24, y + 0.03, 60), P(x0 + 0.5, y + 0.03, 32), P(x0 + 0.38, y + 0.03, 32)], '#ffffff', 0.28); // 비스듬한 빛
      for (const z of [32, 41, 50, 59]) for (const x of [x0 + 0.02, x2 - 0.02]) { const [bx, by] = P(x, y + 0.03, z); g.save(); g.globalAlpha = 0.28; E(bx, by, 4, 4, '#fff0c0'); g.restore(); E(bx, by, 1.6, 1.6, '#fff8de'); }
      box(x0, y, x2, j + 0.44, 18, 22, '#f4ece2', '#d9c8b6', '#bfa990'); // 선반
      box(x0 + 0.06, y, x2 - 0.06, j + 0.38, 9, 18, '#e3d2c0', '#c9b29a', '#ae957c'); pane(j + 0.385, x0 + 0.14, x2 - 0.14, 13, 14, '#8e3e58');
      for (const [u, hh, col] of [[0.12, 9, '#c94a6a'], [0.22, 7, '#3f8aa0'], [0.3, 10, '#f2efe6'], [0.78, 8, '#d8a030']] as const) { const [bx, by] = P(i + u, j + 0.24, 22); dot(bx - 1, by - hh, col, 4, hh); dot(bx, by - hh - 2, '#3a3030', 2, 2); dot(bx - 1, by - hh, '#ffffff'); }
      { const [cx, cy] = P(i + 0.52, j + 0.3, 22); dot(cx - 5, cy - 1, '#2a2226', 9, 1); for (let k = 0; k < 4; k++) dot(cx - 4 + k * 2, cy, '#2a2226'); } // 빗
      { const [dx, dy] = P(i + 0.93, j + 0.4, 15); dot(dx - 2, dy - 4, '#38323a', 6, 4); dot(dx - 4, dy - 3, '#6a6070', 2, 2); dot(dx + 1, dy, '#38323a', 2, 5); } // 옆에 건 드라이어
      return true;
    }
    case 'schair': { // 미용 의자의 뒤 몫: 둥근 크롬 발판 · 기둥 · 발 받침 · 방석 · 저쪽 팔걸이 (v 1 = 손님 · 발치에 떨어진 머리카락)
      const [cx, cy] = P(i + 0.5, j + 0.52, 0);
      E(cx, cy + 1, 15, 7.4, 'rgba(30,18,24,0.28)'); E(cx, cy, 12, 5.8, '#7f858c'); E(cx, cy - 1.4, 11.4, 5.2, '#c9ced4'); E(cx - 3, cy - 2.4, 4.4, 1.6, '#f2f5f7');
      box(i + 0.44, j + 0.46, i + 0.56, j + 0.58, 1, 9, '#e2e6ea', '#a8aeb6', '#868c94');
      box(i + 0.3, j + 0.02, i + 0.7, j + 0.14, 4, 6, '#d6dadf', '#9aa0a8', '#7f858c'); // 발 받침 (거울 쪽)
      box(i + 0.17, j + 0.2, i1 - 0.17, j1 - 0.2, 8, 15, '#a23a52', '#7c2438', '#5e1828');
      box(i + 0.08, j + 0.24, i + 0.18, j1 - 0.22, 15, 23, '#a23a52', '#7c2438', '#5e1828'); // 저쪽 팔걸이
      if (v === 1) for (let k = 0; k < 11; k++) { const a = k * 2.4, [hx, hy] = P(i + 0.5 + Math.cos(a) * (0.42 + (k % 3) * 0.05), j + 0.62 + Math.sin(a) * 0.4, 0); dot(hx, hy, k % 3 ? '#2c2220' : '#4a3a34', 2 + (k % 2), 1); }
      return true;
    }
    case 'schairb': { // 미용 의자의 앞 몫: 이쪽 팔걸이 · 등받이(누빔 단추) · 머리 받침 (v 1 = 보자기를 두른 손님의 어깨가 등받이 위로)
      if (v === 1) { // 흰 바탕에 옅은 줄무늬 보자기: 목에서 어깨로 퍼져 팔걸이를 덮는다
        const top = P(i + 0.5, j + 0.5, 31);
        poly([P(i + 0.38, j + 0.5, 31), P(i + 0.62, j + 0.46, 31), P(i + 0.9, j + 0.44, 24), P(i1 + 0.0, j + 0.5, 14), P(i + 0.98, j1 - 0.14, 12), P(i + 0.06, j1 - 0.1, 13), P(i + 0.03, j + 0.62, 21)], '#e4e9ed');
        poly([P(i + 0.62, j + 0.46, 31), P(i + 0.9, j + 0.44, 24), P(i1 + 0.0, j + 0.5, 14), P(i + 0.98, j1 - 0.14, 12), P(i + 0.72, j1 - 0.14, 24)], '#c5cdd5');
        g.strokeStyle = 'rgba(120,140,160,0.45)'; g.lineWidth = 1; for (const u of [0.16, 0.3, 0.46, 0.62]) { const a = P(i + 0.4 + u * 0.3, j + 0.52, 32), b = P(i + 0.04 + u, j1 - 0.12, 14); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        dot(top[0] - 4, top[1] - 1, '#8e3e58', 8, 2); // 목 띠
      }
      box(i1 - 0.18, j + 0.24, i1 - 0.08, j1 - 0.22, 15, 23, '#a23a52', '#7c2438', '#5e1828');
      if (v === 1) poly([P(i1 - 0.2, j + 0.36, 24), P(i1 - 0.05, j + 0.36, 23), P(i1 - 0.05, j1 - 0.3, 21), P(i1 - 0.2, j1 - 0.26, 24)], '#d6dde3');
      const y0 = j1 - 0.24, y2 = j1 - 0.1;
      box(i + 0.17, y0, i1 - 0.17, y2, 11, 28, '#b8485f', '#8c2c42', '#6a1c2e');
      pane(y2 + 0.005, i + 0.21, i1 - 0.21, 13, 26, '#9c3850'); for (const [u, z] of [[0.32, 17], [0.5, 17], [0.68, 17], [0.41, 22], [0.59, 22]] as const) { const [bx, by] = P(i + u, y2, z); dot(bx, by, '#5e1828', 2, 2); dot(bx, by, '#cf6a80'); }
      if (v !== 1) { box(i + 0.36, y0 + 0.02, i1 - 0.36, y2 - 0.02, 28, 31, '#c9ced4', '#9aa0a8', '#7f858c'); box(i + 0.3, y0, i1 - 0.3, y2, 31, 37, '#b8485f', '#8c2c42', '#6a1c2e'); }
      return true;
    }
    case 'slounge': { // 기다리는 자리: 두 사람이 앉는 팔걸이 소파 (왼쪽 벽에 등을 대고 방을 본다)
      const bk = ['#d8b6a0', '#c49c84', '#a9826a'] as const, st = ['#ead0bc', '#d2ad94', '#b48f76'] as const;
      for (const y of [j + 0.14, j1 - 0.22]) for (const x of [i + 0.14, i1 - 0.2]) B3(x, y, x + 0.08, y + 0.08, 0, 4, '#4a3024');
      box(i + 0.06, j + 0.06, i1 - 0.08, j1 - 0.06, 4, 10, st[0], st[1], st[2]);
      box(i + 0.06, j + 0.06, i + 0.32, j1 - 0.06, 10, 27, bk[0], bk[1], bk[2]); // 등받이 (벽 쪽)
      const mid = (j + j1) / 2;
      for (const [a, b] of [[j + 0.27, mid - 0.02], [mid + 0.02, j1 - 0.27]] as const) { box(i + 0.32, a, i1 - 0.1, b, 10, 15, '#f2dccb', '#dcb9a2', '#be9880'); side(i + 0.325, a + 0.06, b - 0.06, 16, 25, '#cfa78f'); for (const q of [0.35, 0.65]) { const [bx, by] = P(i + 0.33, a + (b - a) * q, 21); dot(bx, by, '#8f6a54', 2, 2); } }
      for (const y of [j + 0.06, j1 - 0.26]) box(i + 0.06, y, i1 - 0.08, y + 0.2, 10, 20, bk[0], bk[1], bk[2]); // 팔걸이 둘
      { box(i + 0.36, mid + 0.14, i + 0.5, mid + 0.44, 15, 25, '#8e3e58', '#74304a', '#5a2238'); const [bx, by] = P(i + 0.5, mid + 0.29, 20); dot(bx - 1, by, '#e6b8c6', 3, 1); dot(bx, by - 1, '#e6b8c6', 1, 3); } // 자수 쿠션
      return true;
    }
    case 'scounter': { // 입구 오른쪽 접수 카운터: 흰 대리석 상판 · 분홍 골판 앞면 · 금전 등록기 · 전화 · 꽃병 · 명함 — 장부가 있던 자리는 비어 있다
      box(i + 0.04, j + 0.14, i1 - 0.02, j1 - 0.12, 0, h - 3, '#e8c4ce', '#cf98a8', '#ac7486');
      for (let x = i + 0.14; x < i1 - 0.08; x += 0.17) pane(j1 - 0.115, x, x + 0.07, 3, h - 5, '#dcaaba');
      pane(j1 - 0.11, i + 0.06, i1 - 0.04, 0, 2.4, '#7a4456');
      box(i, j + 0.06, i1, j1 - 0.04, h - 3, h, '#faf6f0', '#e2d8ce', '#c4b6aa');
      g.strokeStyle = 'rgba(150,130,140,0.4)'; g.lineWidth = 1; for (const [a, b] of [[0.3, 0.62], [1.4, 1.75], [2.2, 2.45]] as const) { const p0 = P(i + a, j + 0.2, h), p1 = P(i + b, j1 - 0.14, h); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); } // 대리석 결
      box(i + 0.3, j + 0.2, i + 0.86, j + 0.66, h, h + 7, '#4c4650', '#34303a', '#242028'); box(i + 0.36, j + 0.2, i + 0.8, j + 0.3, h + 7, h + 14, '#4c4650', '#34303a', '#242028'); pane(j + 0.305, i + 0.42, i + 0.74, h + 8.5, h + 12.5, night ? '#8affc0' : '#5ad89a'); // 등록기
      for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const [bx, by] = P(i + 0.42 + k * 0.1, j + 0.42 + r * 0.11, h + 7); dot(bx, by, k === 3 ? '#e85a4a' : '#d8d4dc', 2, 1); }
      { const x = i + 1.24, y = j + 0.3; for (const [a, b, z, col] of [[0, 0.5, 0.01, '#d9cfc4'], [0.04, 0.46, 0.02, '#f0e8de']] as const) poly([P(x + a, y + a * 0.6, h + z), P(x + b, y + a * 0.6, h + z), P(x + b, y + b * 0.8, h + z), P(x + a, y + b * 0.8, h + z)], col); const [px, py] = P(x + 0.52, y + 0.2, h); dot(px, py - 1, '#c9502e', 6, 1); } // 장부가 놓였던 자리 (먼지 없는 네모 · 연필만)
      { const [tx, ty] = P(i + 2.05, j + 0.4, h); dot(tx - 6, ty - 5, '#b83a4a', 12, 6); dot(tx - 7, ty - 8, '#d85a68', 14, 3); dot(tx - 7, ty - 6, '#8c2434', 3, 2); dot(tx + 4, ty - 6, '#8c2434', 3, 2); dot(tx - 2, ty - 4, '#f2e2d8', 4, 3); } // 붉은 전화
      { const [vx, vy] = P(i1 - 0.3, j + 0.34, h); dot(vx - 3, vy - 9, '#a8d0e0', 6, 9); dot(vx - 2, vy - 9, '#e2f2f8', 1, 8); for (const [dx, dy, col] of [[-5, -15, '#f2a8bc'], [0, -18, '#ffffff'], [4, -14, '#f2c85a'], [-1, -13, '#e8788e']] as const) { g.strokeStyle = '#4a8a4a'; g.beginPath(); g.moveTo(vx, vy - 8); g.lineTo(vx + dx, vy + dy); g.stroke(); E(vx + dx, vy + dy, 2.6, 2.4, col); dot(vx + dx, vy + dy, '#c88a2a'); } }
      return true;
    }
    case 'strolley': { // 바퀴 달린 도구 수레 세 단: 롤 · 집게 · 염색 그릇 · 분무기
      for (const [x, y] of [[0.24, 0.3], [0.76, 0.3], [0.24, 0.74], [0.76, 0.74]] as const) { box(i + x - 0.02, j + y - 0.02, i + x + 0.03, j + y + 0.03, 2, h, '#d6dadf', '#a0a6ae', '#7f858c'); const [wx, wy] = P(i + x, j + y, 0); E(wx, wy, 1.8, 1.5, '#2a262c'); }
      const cols = [['#e85a7a', '#5ab0d8', '#f2c44a', '#7ac07a'], ['#2f2a30', '#c8ccd2', '#2f2a30', '#c8ccd2'], ['#f4f0ea', '#8a5ac8', '#c86a2a', '#f4f0ea']];
      [4, 13, h - 3].forEach((z, r) => { box(i + 0.2, j + 0.26, i + 0.8, j + 0.78, z, z + 3, '#f2eef0', '#cfc6cc', '#aaa0a8'); for (let k = 0; k < 6; k++) { const [bx, by] = P(i + 0.29 + (k % 3) * 0.19, j + 0.36 + Math.floor(k / 3) * 0.22, z + 3); if (r === 0) { dot(bx - 1, by - 4, cols[0][(k + 1) % 4], 4, 4); dot(bx - 1, by - 4, '#ffffff'); } else if (r === 1) dot(bx - 2, by - 2, cols[1][k % 4], 5, 2); else if (k % 2) { E(bx, by - 1, 3, 1.8, cols[2][k % 4]); } else { dot(bx - 1, by - 7, cols[2][(k + 1) % 4], 3, 7); dot(bx - 1, by - 9, '#3a3038', 4, 2); } } });
      return true;
    }
    case 'sshelf': { // 왼쪽 벽 샴푸 선반: 분홍 뒤판 · 네 단 · 병 줄줄이 · 접은 수건
      box(i + 0.04, j + 0.04, i + 0.4, j1 - 0.04, 0, h, '#f4ece6', '#e0d0c8', '#d2beb4'); side(i + 0.405, j + 0.1, j1 - 0.1, 4, h - 4, '#a8707f');
      const row = ['#c94a6a', '#3f8aa0', '#e8b23a', '#5a9a6a', '#8a5ab0', '#e87a4a', '#f2efe6'];
      for (let r = 0; r < 4; r++) { const z = 5 + r * ((h - 8) / 4); box(i + 0.3, j + 0.1, i + 0.46, j1 - 0.1, z, z + 1.6, '#fff8f2', '#e6d6cc', '#c8b4a8');
        let n = 0; for (let y = j1 - 0.24; y > j + 0.12; y -= 0.17, n++) { const [bx, by] = P(i + 0.44, y, z + 1.6); if (r === 0) { if (n % 2) continue; dot(bx - 3, by - 6, '#ffffff', 7, 3); dot(bx - 3, by - 3, '#e6b8c6', 7, 3); } else { const hh = 7 + ((n + r) % 3), col = row[(n * 3 + r * 2 + v) % row.length]; dot(bx - 1, by - hh, col, 4, hh); dot(bx - 1, by - hh, '#ffffff', 1, hh - 2); dot(bx, by - hh - 2, '#3a3038', 2, 2); dot(bx, by - Math.floor(hh / 2), '#fff4e8', 2, 2); } } }
      return true;
    }
    case 'spole': { // 문 옆 삼색 기둥
      const [cx, cy] = P(i + 0.5, j + 0.5, 0); E(cx, cy + 1, 9, 4.4, 'rgba(30,18,24,0.3)'); E(cx, cy, 7, 3.6, '#7f858c'); E(cx, cy - 1.4, 6.6, 3.2, '#c9ced4'); dot(cx - 2, cy - 12, '#a8aeb6', 4, 11);
      dot(cx - 5, cy - h + 4, '#f4f6f8', 10, h - 16); g.save(); g.beginPath(); g.rect(Math.round(cx) - 5, Math.round(cy - h + 4), 10, h - 16); g.clip(); for (let k = -2; k < 9; k++) { const y = cy - h + 4 + k * 7; g.fillStyle = k % 2 ? '#c8323e' : '#2f5fae'; g.beginPath(); g.moveTo(cx - 5, y + 6); g.lineTo(cx + 5, y); g.lineTo(cx + 5, y + 3.4); g.lineTo(cx - 5, y + 9.4); g.closePath(); g.fill(); } g.restore();
      dot(cx - 5, cy - h + 4, 'rgba(255,255,255,0.5)', 2, h - 16); dot(cx + 3, cy - h + 4, 'rgba(20,20,40,0.22)', 2, h - 16);
      dot(cx - 6, cy - 13, '#c9ced4', 12, 3); dot(cx - 6, cy - h + 2, '#c9ced4', 12, 3); E(cx, cy - h, 5, 3.4, night ? '#fff2c0' : '#f0f4f6');
      return true;
    }
  }
  return false;
}

/** 의자에 앉은 사람: 서 있는 몸의 허리 위만 오려 낸다 (발 자리 = 허리) — 다리와 허리 아래는 의자와 보자기가 가린다 */
const busts = new WeakMap<CharSet, CharSet>();
export function bustSet(cs: CharSet): CharSet {
  const hit = busts.get(cs); if (hit) return hit;
  const frames: CharSet['frames'] = new Map();
  for (const [k, f] of cs.frames) {
    if (!k.startsWith('idle-')) continue;
    const r = f.tex.frame, hh = Math.round(r.height * 0.52);
    frames.set(k, { ...f, tex: new Texture({ source: f.tex.source, frame: new Rectangle(r.x, r.y, r.width, hh) }), h: hh, ay: 1 });
  }
  const out: CharSet = { ...cs, attack: null, frames, counts: { idle: cs.counts.idle ?? 1 }, eight: false, hold2: false };
  busts.set(cs, out); return out;
}
