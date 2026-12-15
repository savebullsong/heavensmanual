// 198차 뉴욕 푸드트럭: 찻길 가에 세운 상자 트럭 — 뒤쪽은 부엌 상자(손님 창 · 차양 · 메뉴판), 앞쪽은 운전석(앞유리 · 전조등).
//   종류 셋: 0 핫도그(노랑 · 빨강) · 1 버거(검정 · 빨강) · 2 커피(청록 · 크림). 상표 없이 파는 것만 크게 써 둔다 (글씨는 3배 판).
//   길이 방향(i 또는 j)에 따라 보이는 긴 면이 +j 면이거나 +i 면 — 손님 창은 보도 쪽이 보이는 면일 때만 그 면에 (반대면 장사꾼은 차 뒤편 보도에 선다)
import { TW, TH } from './gfx.ts';
import type { Building } from './zone.ts';
import { captureText, textLayer, TEXT_K, type TextLayer } from './textlayer.ts';

export const TRUCK_TOP = 78; // 땅에서 지붕 위 발전기 · 환기통 끝까지
type Pt = [number, number];
const KINDS = [
  { body: '#f2c21a', bodyD: '#c89a10', trim: '#c8302a', name: 'HOT DOGS', ink: '#b8241e', awn: ['#c8302a', '#f6f0e2'], board: '#2a2422' },
  { body: '#24242a', bodyD: '#141418', trim: '#e8362a', name: 'BURGERS', ink: '#f4ede0', awn: ['#e8362a', '#24242a'], board: '#e8e0cc' },
  { body: '#2a7a72', bodyD: '#1c5650', trim: '#f0e2c4', name: 'COFFEE', ink: '#fbf2de', awn: ['#f0e2c4', '#2a7a72'], board: '#2a2422' },
] as const;
const hx = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a: string, b: string, t: number) => { const x = hx(a), y = hx(b); return `#${x.map((v, k) => Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0')).join('')}`; };

export function drawFoodTruck(b: Building, night: boolean): { canvas: HTMLCanvasElement; x: number; y: number; txt: TextLayer | null } {
  const ft = b.ft!, K = KINDS[ft.kind] ?? KINDS[0];
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d;
  const MX = 14, MT = 10;
  const minX = (i0 - j1) * (TW / 2) - MX, minY = (i0 + j0) * (TH / 2) - TRUCK_TOP - MT;
  const W = (w + d) * (TW / 2) + MX * 2, H = (w + d) * (TH / 2) + TRUCK_TOP + MT + 8;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const texts = captureText(g);
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const alongI = ft.along === 'i';
  /** 트럭 안의 자리 (u: 길이 0 ~ 2 · v: 폭 0 ~ 1) → 땅 칸 */
  const at = (u: number, v: number, z: number): Pt => (alongI ? P(i0 + u, j0 + v, z) : P(i0 + v, j0 + u, z));
  const poly = (pts: Pt[], fill: string | CanvasGradient, alpha = 1) => { g.globalAlpha = alpha; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.globalAlpha = 1; };
  const U0 = 0.1, U1 = 1.92, UC = 1.4, V0 = 0.16, V1 = 0.86; // 상자 뒤끝 · 앞 범퍼 · 상자와 운전석 사이 · 폭
  const ZC = 8, ZB = 56, ZK = 42; // 차체 바닥 · 상자 지붕 · 운전석 지붕
  /** 보이는 긴 면 (v = V1) 위의 네모 */
  const side = (u0: number, u1: number, z0: number, z1: number, fill: string | CanvasGradient, alpha = 1, dv = 0) => poly([at(u0, V1 + dv, z0), at(u1, V1 + dv, z0), at(u1, V1 + dv, z1), at(u0, V1 + dv, z1)], fill, alpha);
  /** 보이는 앞 끝 면 (u = uu) 위의 네모 */
  const end = (uu: number, v0: number, v1: number, z0: number, z1: number, fill: string | CanvasGradient, alpha = 1) => poly([at(uu, v0, z0), at(uu, v1, z0), at(uu, v1, z1), at(uu, v0, z1)], fill, alpha);
  const top = (u0: number, u1: number, v0: number, v1: number, z: number, fill: string, alpha = 1) => poly([at(u0, v0, z), at(u1, v0, z), at(u1, v1, z), at(u0, v1, z)], fill, alpha);
  const serveHere = alongI ? ft.side[1] > 0 : ft.side[0] > 0; // 보도(손님 창)가 보이는 긴 면 쪽인가

  // 그림자 · 바퀴 (보이는 면 둘 · 반대편은 그림자 속)
  poly([at(U0 - 0.02, V0 + 0.1, 0), at(U1 + 0.08, V0 + 0.1, 0), at(U1 + 0.08, V1 + 0.18, 0), at(U0 - 0.02, V1 + 0.18, 0)], '#000000', 0.3);
  const wheel = (u: number) => { const [x, y] = at(u, V1 - 0.02, 6); g.fillStyle = '#121214'; g.beginPath(); g.ellipse(x, y, 5.4, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a8e92'; g.beginPath(); g.ellipse(x, y, 2.2, 2.4, 0, 0, Math.PI * 2); g.fill(); };
  // 차체 아래 (검은 틀)
  side(U0 + 0.04, U1 - 0.04, 3, ZC + 1, '#1a1a1c');
  end(U1 - 0.04, V0 + 0.04, V1, 3, ZC + 1, '#141416');
  // ── 부엌 상자: 옆면 · 뒤쪽 끝(운전석 위로 드러난 띠) · 지붕
  side(U0, UC, ZC, ZB, K.body);
  side(U0, UC, ZC, ZC + 4, K.bodyD);
  side(U0, UC, ZC + 9, ZC + 12, K.trim); // 허리 띠
  side(U0, UC, ZB - 3, ZB, mixc(K.body, '#ffffff', 0.18)); // 위 테
  end(UC, V0, V1, ZK, ZB, mixc(K.body, '#000000', 0.22)); // 운전석 위로 드러난 상자 앞 면
  top(U0, UC, V0, V1, ZB, mixc(K.body, '#ffffff', 0.12));
  // 지붕: 발전기 상자 · 환기통 두 개 (김)
  const box3 = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, col: string) => { side(u0, u1, z0, z1, col, 1, v1 - V1); end(u1, v0, v1, z0, z1, mixc(col, '#000000', 0.25)); top(u0, u1, v0, v1, z1, mixc(col, '#ffffff', 0.15)); };
  box3(U0 + 0.14, U0 + 0.5, V0 + 0.12, V0 + 0.46, ZB, ZB + 9, '#9aa0a4');
  for (const u of [0.86, 1.14]) box3(u, u + 0.1, V0 + 0.3, V0 + 0.4, ZB, ZB + 7, '#c8ccd0');
  if (night) for (let k = 0; k < 3; k++) { const [x, y] = at(0.92 + k * 0.08, V0 + 0.35, ZB + 12 + k * 6); g.fillStyle = 'rgba(240,236,228,0.22)'; g.beginPath(); g.ellipse(x + k * 2, y, 3 + k, 2 + k * 0.6, 0, 0, Math.PI * 2); g.fill(); }
  // ── 보이는 긴 면: 손님 창(보도 쪽이면) · 메뉴판 · 차양 / 아니면 큰 글씨 판
  let nameU = (U0 + UC) / 2, nameZ = ZC + 14;
  if (serveHere) {
    const wa = 0.42, wb = 1.2, wz0 = 26, wz1 = 44;
    side(wa - 0.03, wb + 0.03, wz0 - 2, wz1 + 2, '#3a3a3e'); // 창틀
    const lit = night ? 1 : 0.45;
    const gr = g.createLinearGradient(0, at(wa, V1, wz1)[1], 0, at(wa, V1, wz0)[1]);
    gr.addColorStop(0, mixc('#2a2420', '#ffe6b0', lit * 0.85)); gr.addColorStop(1, mixc('#1a1612', '#d8a868', lit * 0.6));
    side(wa, wb, wz0, wz1, gr, 1, -0.01);
    // 안: 천장 불 한 줄 · 뒤 벽 선반(통 · 병)
    for (let u = wa + 0.06; u < wb - 0.04; u += 0.12) { const [x, y] = at(u, V1 - 0.02, wz1 - 3); g.fillStyle = night ? '#fff4d6' : '#d8cfc0'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); }
    side(wa + 0.04, wb - 0.04, wz0 + 7, wz0 + 8, '#5a4a3a', 0.9, -0.012);
    for (let u = wa + 0.08; u < wb - 0.08; u += 0.07) side(u, u + 0.04, wz0 + 8, wz0 + 11 + ((u * 37) % 3), ['#c8302a', '#e8c84a', '#f4f0e6', '#3a7a4a'][Math.floor(u * 29) % 4], 0.95, -0.013);
    side(wa, wb, wz0 - 1, wz0 + 1, '#b8bcc0', 1, 0.05); // 받침대 (밖으로 나온 선반)
    poly([at(wa, V1, wz0), at(wb, V1, wz0), at(wb, V1 + 0.06, wz0), at(wa, V1 + 0.06, wz0)], '#d8dcde');
    // 차양: 줄무늬 · 밖으로 비스듬히
    const az = wz1 + 3, out = 0.2;
    const n = 7;
    for (let k = 0; k < n; k++) { const a0 = wa - 0.05 + ((wb - wa + 0.1) * k) / n, a1 = wa - 0.05 + ((wb - wa + 0.1) * (k + 1)) / n; poly([at(a0, V1, az + 4), at(a1, V1, az + 4), at(a1, V1 + out, az - 3), at(a0, V1 + out, az - 3)], K.awn[k % 2]); }
    for (let k = 0; k < n; k++) { const a0 = wa - 0.05 + ((wb - wa + 0.1) * k) / n, a1 = wa - 0.05 + ((wb - wa + 0.1) * (k + 1)) / n; poly([at(a0, V1 + out, az - 3), at(a1, V1 + out, az - 3), at(a1, V1 + out, az - 7), at(a0, V1 + out, az - 7)], mixc(K.awn[k % 2], '#000000', 0.2)); } // 늘어진 단
    if (night) for (let k = 0; k <= 10; k++) { const [x, y] = at(wa - 0.04 + ((wb - wa + 0.08) * k) / 10, V1 + out, az - 8 - Math.sin((k / 10) * Math.PI) * 2); g.fillStyle = k % 2 ? '#ffe8a0' : '#fff6d8'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } // 꼬마전구
    // 메뉴판 (창 왼쪽): 판 · 분필 줄 · 값
    const ma = U0 + 0.06, mb = wa - 0.08;
    side(ma, mb, 24, 46, '#5a4a3a'); side(ma + 0.02, mb - 0.02, 25, 45, K.board, 1, 0.005);
    for (let k = 0; k < 6; k++) { const z = 42 - k * 3; const [x0, y0] = at(ma + 0.05, V1 + 0.01, z), [x1, y1] = at(mb - 0.08, V1 + 0.01, z); g.strokeStyle = K.board === '#2a2422' ? 'rgba(244,240,230,0.75)' : 'rgba(40,30,24,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const [px, py] = at(mb - 0.05, V1 + 0.01, z); g.fillStyle = K.trim; g.fillRect(Math.round(px), Math.round(py) - 1, 2, 2); }
    nameU = (wa + wb) / 2; nameZ = ZC + 15;
  } else {
    // 길 쪽 면: 큰 글씨 판 · 그림 (손님은 반대편 보도)
    side(U0 + 0.1, UC - 0.08, 24, 48, mixc(K.body, '#ffffff', 0.08));
    side(U0 + 0.1, UC - 0.08, 24, 25.5, K.trim); side(U0 + 0.1, UC - 0.08, 46.5, 48, K.trim);
    nameZ = 31;
  }
  // 글씨: 그 면을 따라 기울여 (보는 사람이 왼쪽에서 오른쪽으로 읽게)
  {
    const [sx, sy] = at(nameU, V1 + 0.012, nameZ);
    g.save(); g.translate(Math.round(sx), Math.round(sy)); g.transform(1, alongI ? 0.5 : -0.5, 0, 1, 0, 0);
    const room = (serveHere ? 0.74 : UC - U0 - 0.3) * (TW / 2);
    let fs = serveHere ? 10 : 13;
    const font = (n: number) => `900 ${n}px 'Helvetica Neue', Arial, 'Noto Sans KR', sans-serif`;
    g.font = font(fs); while (fs > 6 && g.measureText(K.name).width > room) { fs--; g.font = font(fs); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(K.name, 1, 1);
    g.fillStyle = serveHere ? K.ink : K.ink; g.fillText(K.name, 0, 0);
    g.restore();
  }
  wheel(0.34); wheel(1.0);
  // ── 운전석: 옆면(문 · 옆 창) · 앞 끝(앞유리 · 전조등 · 그릴 · 범퍼) · 지붕
  side(UC, U1, ZC, ZK, K.body);
  side(UC, U1, ZC, ZC + 4, K.bodyD);
  side(UC, U1, ZC + 9, ZC + 12, K.trim);
  side(UC + 0.1, U1 - 0.12, 24, 36, '#2a3238'); side(UC + 0.12, U1 - 0.14, 25, 35, night ? '#1c2428' : '#5a7480', 1, 0.004);
  poly([at(UC + 0.16, V1 + 0.006, 35), at(UC + 0.26, V1 + 0.006, 35), at(UC + 0.2, V1 + 0.006, 25), at(UC + 0.12, V1 + 0.006, 25)], '#ffffff', night ? 0.05 : 0.2);
  { const [x0, y0] = at(UC + 0.08, V1 + 0.005, ZC + 2), [x1, y1] = at(UC + 0.08, V1 + 0.005, 36); g.strokeStyle = mixc(K.body, '#000000', 0.4); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } // 문 틈
  side(U1 - 0.2, U1 - 0.14, 20, 21.5, '#1a1a1a', 0.8, 0.006); // 문 손잡이
  end(U1, V0, V1, ZC, ZK, mixc(K.body, '#000000', 0.12));
  end(U1, V0 + 0.06, V1 - 0.06, 24, ZK - 3, '#2a3238'); end(U1, V0 + 0.08, V1 - 0.08, 25, ZK - 4, night ? '#1a2226' : '#6a8a96');
  poly([at(U1, V0 + 0.2, ZK - 4), at(U1, V0 + 0.32, ZK - 4), at(U1, V0 + 0.22, 25), at(U1, V0 + 0.1, 25)], '#ffffff', night ? 0.05 : 0.22);
  end(U1, V0 + 0.18, V1 - 0.18, ZC + 3, ZC + 9, '#2a2a2e'); // 그릴
  for (const v of [V0 + 0.07, V1 - 0.14]) end(U1, v, v + 0.07, ZC + 5, ZC + 9, night ? '#fff2c0' : '#e8ecee');
  end(U1 + 0.04, V0, V1, ZC - 2, ZC + 2, '#9aa0a4'); top(U1, U1 + 0.04, V0, V1, ZC + 2, '#b8bec2');
  top(UC, U1, V0, V1, ZK, mixc(K.body, '#ffffff', 0.12));
  { const [x, y] = at(U1 - 0.06, V1 + 0.02, 30); g.fillStyle = '#1a1a1a'; g.fillRect(Math.round(x) + 1, Math.round(y) - 3, 3, 5); } // 옆거울
  wheel(1.62);
  // 밤: 손님 창의 불빛이 보도에 번진다
  if (night && serveHere) { const [x, y] = at(0.8, V1 + 0.5, 0); const gl = g.createRadialGradient(x, y, 2, x, y, 30); gl.addColorStop(0, 'rgba(255,214,140,0.28)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(x, y, 30, 14, 0, 0, Math.PI * 2); g.fill(); }
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts, TEXT_K, 32) };
}
