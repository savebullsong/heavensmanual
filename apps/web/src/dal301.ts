// 301차: 서울 옛 동네 — 문 닫은 작은 의원 · 빈터의 놀이터 · 겨울밤 놀이터의 두 아이 (유내 · 시연)
//  지도 자료(구역 파일)는 그대로 두고 그림만 얹는다 — 서버가 함께 쓰는 벽 · 길이 바뀌지 않게
import { TW, TH } from './gfx.ts';
import { captureText, textLayer, TEXT_K, type TextLayer } from './textlayer.ts';
import { charSet, frameOf } from './sprites.ts';
import type { Look } from './character.ts';
import type { Building, Zone } from './zone.ts';

/** 골목 어귀, 큰길에서 막 들어선 첫 집 자리 — 폐업한 작은 병원 (이름 없음) */
export const isDalClinic = (z: { id?: string; city?: string }, b: Building) => z.city === 'seoul' && !!b.hut && b.i0 === 56 && b.j0 === 319;
/** 주황 지붕 집 뒤, 계단밭이던 빈터 — 놀이터 (모래 바닥 네모와 놀이 기구 자리) */
export const DAL_PARK = { i0: 42, j0: 320, i1: 52, j1: 325 };
export const DAL_FURN: { i: number; j: number; w: number; d: number; h: number; kind: string }[] = [
  { i: 43, j: 320, w: 4, d: 1, h: 46, kind: 'swing' },
  { i: 49, j: 320, w: 2, d: 3, h: 40, kind: 'slide' },
  { i: 43, j: 323, w: 2, d: 2, h: 34, kind: 'jungle' },
  { i: 46, j: 323, w: 3, d: 1, h: 12, kind: 'seesaw' },
  { i: 42, j: 321, w: 1, d: 1, h: 92, kind: 'plamp' },
  { i: 50, j: 324, w: 2, d: 1, h: 14, kind: 'pbench' },
];
export const isDalPark = (z: Zone) => z.city === 'seoul' && !!z.homeAlley && z.W === 284;

const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`; };
type Pt = [number, number];

export const CLINIC_TOP = 96;
/**
 * 폐업한 동네 의원: 흰 타일을 붙인 두 층짜리 네모 건물 — 타일은 군데군데 떨어지고 빗물 자국이 흘렀다.
 * 앞면엔 색 바랜 초록 간판(이름 없이 십자 마크와 글자 자국만 — 303차), 내려진 셔터 · 못질한 판자 · 붙여 둔 안내문, 위층은 깨진 창과 빈 종이.
 * 옥상엔 불 꺼진 십자 네온과 물탱크.
 */
export function drawDalClinic(b: Building, night: boolean, snow: boolean): { canvas: HTMLCanvasElement; x: number; y: number; txt?: TextLayer | null } {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, H = 66, M = 24, top = CLINIC_TOP + 16;
  const minX = (i0 - j1) * (TW / 2) - M, minY = (i0 + j0) * (TH / 2) - top;
  const c = document.createElement('canvas'); c.width = (w + d) * (TW / 2) + M * 2; c.height = (w + d) * (TH / 2) + top + 10;
  const g = c.getContext('2d')!;
  const texts = captureText(g);
  const P = (x: number, y: number, z: number): Pt => [Math.round((x - y) * (TW / 2) - minX), Math.round((x + y) * (TH / 2) - z - minY)];
  const poly = (pts: Pt[], fill: string) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); };
  const L = (x0: number, x1: number, z0: number, z1: number, col: string) => poly([P(x0, j1, z0), P(x1, j1, z0), P(x1, j1, z1), P(x0, j1, z1)], col); // 앞 왼쪽 면
  const S = (y0: number, y1: number, z0: number, z1: number, col: string) => poly([P(i1, y0, z0), P(i1, y1, z0), P(i1, y1, z1), P(i1, y0, z1)], col); // 앞 오른쪽 면 (골목 쪽)
  const line = (a: Pt, e: Pt, col: string, lw = 1) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(e[0], e[1]); g.stroke(); };
  poly([P(i0 + 0.1, j1 + 0.25, 0), P(i1 + 0.4, j1 + 0.25, 0), P(i1 + 0.4, j0 + 0.1, 0), P(i1 + 0.1, j0, 0)], 'rgba(20,16,14,0.32)');
  // 타일 벽
  const t1 = '#c9c6bb', t2 = '#a19f97';
  L(i0, i1, 0, H, t1); S(j0, j1, 0, H, t2);
  for (let z = 4; z < H; z += 4) { line(P(i0, j1, z), P(i1, j1, z), 'rgba(120,116,106,0.42)'); line(P(i1, j0, z), P(i1, j1, z), 'rgba(84,82,76,0.42)'); }
  for (let t = 0.2; t < w; t += 0.2) line(P(i0 + t, j1, 0), P(i0 + t, j1, H), 'rgba(120,116,106,0.2)');
  for (let t = 0.2; t < d; t += 0.2) line(P(i1, j0 + t, 0), P(i1, j0 + t, H), 'rgba(84,82,76,0.22)');
  for (let k = 0; k < 46; k++) { // 떨어진 타일 · 누렇게 뜬 타일
    const z = 4 + Math.floor(hash(k, 3) * 15) * 4, u = Math.floor(hash(k, 9) * w * 5) / 5, fell = hash(k, 5) < 0.4;
    if (k % 2) L(i0 + u, i0 + u + 0.2, z, z + 4, fell ? '#8a8478' : '#d8d2be'); else S(j0 + u, j0 + u + 0.2, z, z + 4, fell ? '#6e6a60' : '#b0aa98');
  }
  for (let k = 0; k < 11; k++) { // 빗물 자국
    const u = hash(k, 21) * w, z0 = H - 2, len = 14 + hash(k, 23) * 30; const a = k % 2 ? P(i0 + u, j1, z0) : P(i1, j0 + u, z0);
    const gr = g.createLinearGradient(0, a[1], 0, a[1] + len); gr.addColorStop(0, 'rgba(58,54,44,0.5)'); gr.addColorStop(1, 'rgba(58,54,44,0)'); g.fillStyle = gr; g.fillRect(a[0], a[1], 2 + (k % 3), len);
  }
  L(i0, i1, 0, 5, '#7e7a72'); S(j0, j1, 0, 5, '#625f59');
  // 층 사이 처마
  L(i0 - 0.02, i1 + 0.02, 30, 33, '#e0ddd2'); S(j0 - 0.02, j1 + 0.02, 30, 33, '#b8b5ab');
  // ── 앞 왼쪽 면: 유리문(판자) · 접수창
  L(i0 + 0.35, i0 + 1.15, 0, 25, '#2e3a3c'); L(i0 + 0.4, i0 + 0.73, 1, 24, '#445458'); L(i0 + 0.77, i0 + 1.1, 1, 24, '#3a484c');
  for (const [za, zb] of [[6, 11], [15, 19]] as const) { poly([P(i0 + 0.25, j1, za), P(i0 + 1.25, j1, zb - 3), P(i0 + 1.25, j1, zb), P(i0 + 0.25, j1, za + 3)], '#8a6a44'); line(P(i0 + 0.25, j1, za + 3), P(i0 + 1.25, j1, zb), '#a88658'); }
  L(i0 + 1.55, i0 + 2.7, 9, 25, '#33474c'); L(i0 + 1.6, i0 + 2.65, 10, 24, '#5a6a66'); // 안쪽에서 신문지를 발랐다
  for (let k = 0; k < 9; k++) L(i0 + 1.64 + (k % 3) * 0.34, i0 + 1.94 + (k % 3) * 0.34, 10.5 + Math.floor(k / 3) * 4.6, 14.4 + Math.floor(k / 3) * 4.6, ['#b8b09a', '#a8a08a', '#c4bca6'][(k * 5) % 3]);
  // ── 앞 오른쪽 면(골목 쪽): 내려진 셔터 · 안내문 · 우편물
  S(j0 + 1.1, j0 + 2.5, 0, 26, '#585e60');
  for (let z = 1; z < 26; z += 2) { line(P(i1, j0 + 1.12, z), P(i1, j0 + 2.48, z), z % 4 === 1 ? '#7e8688' : '#464c4e'); }
  S(j0 + 1.08, j0 + 2.52, 25, 29, '#3e4446');
  S(j0 + 1.42, j0 + 1.86, 12, 22, '#e8e2cc'); for (let k = 0; k < 4; k++) line(P(i1, j0 + 1.48, 20 - k * 2), P(i1, j0 + 1.8 - (k === 3 ? 0.12 : 0), 20 - k * 2), '#6a5a4a'); // 폐업 안내문
  S(j0 + 2.02, j0 + 2.3, 9, 13, '#c8452e'); S(j0 + 2.06, j0 + 2.36, 5, 8, '#d8b43a'); // 겹겹이 붙은 전단
  for (let k = 0; k < 5; k++) { const [x, y] = P(i1 + 0.14 + hash(k, 2) * 0.16, j0 + 1.3 + k * 0.2, 0); g.fillStyle = ['#d8d2c0', '#c4b48a', '#e4dcc8'][k % 3]; g.fillRect(x - 3, y - 2, 6, 3); g.fillStyle = 'rgba(40,34,28,0.4)'; g.fillRect(x - 3, y + 1, 6, 1); }
  S(j0 + 0.3, j0 + 0.95, 12, 25, '#2a3a3e'); S(j0 + 0.35, j0 + 0.9, 13, 24, night ? '#1e2a30' : '#44565c'); line(P(i1, j0 + 0.62, 13), P(i1, j0 + 0.62, 24), '#8a8a82');
  line(P(i1, j0 + 0.4, 22), P(i1, j0 + 0.6, 15), 'rgba(210,224,226,0.55)');
  // ── 위층 창 (하나는 깨졌고 하나엔 '임대' 종이)
  for (const [k, u] of [[0, 0.35], [1, 1.25], [2, 2.12]] as const) {
    L(i0 + u, i0 + u + 0.62, 38, 55, '#e4e0d4'); L(i0 + u + 0.05, i0 + u + 0.57, 39, 54, k === 1 ? '#1c2426' : night ? '#1e2a30' : '#46585c'); line(P(i0 + u + 0.31, j1, 39), P(i0 + u + 0.31, j1, 54), '#c4c0b4');
    if (k === 1) { poly([P(i0 + u + 0.05, j1, 39), P(i0 + u + 0.3, j1, 39), P(i0 + u + 0.16, j1, 47), P(i0 + u + 0.05, j1, 50)], '#6e8488'); poly([P(i0 + u + 0.57, j1, 54), P(i0 + u + 0.57, j1, 44), P(i0 + u + 0.44, j1, 52)], '#6e8488'); }
    if (k === 2) L(i0 + u + 0.12, i0 + u + 0.5, 42, 51, '#f0ead6');
    S(j0 + u, j0 + u + 0.62, 38, 55, '#b8b4a8'); S(j0 + u + 0.05, j0 + u + 0.57, 39, 54, night ? '#18222a' : '#3a4a50'); line(P(i1, j0 + u + 0.31, 39), P(i1, j0 + u + 0.31, 54), '#8e8a80');
    if (k === 0) for (let q = 0; q < 6; q++) line(P(i1, j0 + u + 0.05, 40 + q * 2.4), P(i1, j0 + u + 0.57, 40 + q * 2.4), 'rgba(190,190,176,0.5)'); // 처진 블라인드
  }
  // 녹슨 실외기 · 홈통
  S(j0 + 1.0, j0 + 1.22, 34, 38, '#8e9292');
  { const [x, y] = P(i1, j0 + 0.08, H); g.fillStyle = '#6a5a4c'; g.fillRect(x, y, 2, H - 2); }
  // ── 옥상: 난간 벽 · 물탱크 · 불 꺼진 십자 네온
  poly([P(i0, j0, H), P(i1, j0, H), P(i1, j1, H), P(i0, j1, H)], snow ? '#dfe6ec' : '#77746c');
  poly([P(i0 + 0.14, j0 + 0.14, H - 1), P(i1 - 0.14, j0 + 0.14, H - 1), P(i1 - 0.14, j1 - 0.14, H - 1), P(i0 + 0.14, j1 - 0.14, H - 1)], snow ? '#eef2f6' : '#5e6a58');
  L(i0, i1, H, H + 5, '#d2cfc4'); S(j0, j1, H, H + 5, '#a8a59b');
  line(P(i0, j1, H + 5), P(i1, j1, H + 5), snow ? '#f4f8fb' : '#e8e5da', snow ? 3 : 1); line(P(i1, j0, H + 5), P(i1, j1, H + 5), snow ? '#dfe8f0' : '#bebbb0', snow ? 3 : 1);
  { const [x, y] = P(i0 + 0.8, j0 + 0.8, H); g.fillStyle = '#2f6a9a'; g.fillRect(x - 9, y - 18, 18, 16); g.fillStyle = '#4a8abc'; g.fillRect(x - 9, y - 18, 6, 16); g.beginPath(); g.ellipse(x, y - 18, 9, 4, 0, 0, Math.PI * 2); g.fillStyle = snow ? '#eef4f8' : '#5a9acc'; g.fill(); g.beginPath(); g.ellipse(x, y - 2, 9, 4, 0, 0, Math.PI); g.fillStyle = '#2a5a86'; g.fill(); }
  { const [x, y] = P(i1 - 0.35, j1 - 0.35, H); // 십자 네온: 꺼져 있고 유리관이 깨졌다
    g.fillStyle = '#4a4a46'; g.fillRect(x - 1, y - 14, 3, 14);
    g.fillStyle = '#26302a'; g.fillRect(x - 9, y - 26, 19, 7); g.fillRect(x - 3, y - 32, 7, 19);
    g.fillStyle = '#4e7a5e'; g.fillRect(x - 8, y - 25, 17, 5); g.fillRect(x - 2, y - 31, 5, 17);
    g.fillStyle = '#26302a'; g.fillRect(x + 5, y - 25, 4, 3); g.fillRect(x - 1, y - 17, 2, 3);
    g.fillStyle = '#8ab09a'; g.fillRect(x - 7, y - 24, 6, 1); g.fillRect(x, y - 30, 1, 5); }
  // ── 간판: 골목 쪽 처마 위 초록 판 (글씨는 3배 판으로) · 앞면 세로 간판
  const sign = (a: Pt, e: Pt, h2: number, marks: number, bg: string) => {
    g.save(); g.translate(a[0], a[1]); g.transform(1, (e[1] - a[1]) / (e[0] - a[0]), 0, 1, 0, 0);
    const w2 = e[0] - a[0];
    g.fillStyle = shade(bg, 0.6); g.fillRect(-1, -1, w2 + 2, h2 + 2); g.fillStyle = bg; g.fillRect(0, 0, w2, h2); g.fillStyle = 'rgba(232,236,220,0.16)'; g.fillRect(0, 0, w2, 2);
    for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(46,40,30,0.35)'; g.fillRect(Math.floor(hash(k, 77) * w2), Math.floor(hash(k, 78) * h2), 3, 2); }
    // 303차: 이름 없이 — 십자 마크와 글자를 떼어 낸 옅은 자국만
    { const m = Math.round(w2 / 2), y = Math.round(h2 / 2); g.fillStyle = '#dfe6d6'; g.fillRect(m - 1, y - 4, 3, 8); g.fillRect(m - 4, y - 1, 9, 2); }
    for (let k = 0; k < marks; k++) { g.fillStyle = 'rgba(20,34,26,0.16)'; const q = (k < marks / 2 ? 0.1 : 0.2) + (k / marks) * 0.72; g.fillRect(Math.round(w2 * q), 3, 5, h2 - 5); }
    g.restore();
  };
  sign(P(i1, j1 - 0.12, 37), P(i1, j0 + 0.12, 37), 10, 6, '#3f6a56');
  sign(P(i0 + 0.12, j1, 37), P(i1 - 0.12, j1, 37), 10, 6, '#4c7462');
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts, TEXT_K, 32) };
}

/** 놀이터 바닥: 모래 네모 · 시멘트 테두리 · 타이어 화단 · 발자국 (겨울엔 눈이 덮고 그네 밑만 파였다) */
export function drawDalParkGround(snow: boolean): { canvas: HTMLCanvasElement; x: number; y: number } {
  const { i0, j0, i1, j1 } = DAL_PARK, M = 12;
  const minX = (i0 - j1) * (TW / 2) - M, minY = (i0 + j0) * (TH / 2) - M - 8;
  const c = document.createElement('canvas'); c.width = (i1 - i0 + j1 - j0) * (TW / 2) + M * 2; c.height = (i1 - i0 + j1 - j0) * (TH / 2) + M * 2 + 16;
  const g = c.getContext('2d')!;
  const P = (x: number, y: number, z = 0): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); };
  const o = 0.14;
  poly([P(i0 - o, j1 + o), P(i1 + o, j1 + o), P(i1 + o, j1 + o, -7), P(i0 - o, j1 + o, -7)], '#6e6a62'); // 앞 왼쪽 축대
  poly([P(i1 + o, j0 - o), P(i1 + o, j1 + o), P(i1 + o, j1 + o, -7), P(i1 + o, j0 - o, -7)], '#56524c');
  for (let t = i0; t < i1; t += 0.7) { const [x, y] = P(t, j1 + o); g.fillStyle = 'rgba(30,28,24,0.5)'; g.fillRect(Math.round(x), Math.round(y), 1, 6); }
  for (let t = j0; t < j1; t += 0.7) { const [x, y] = P(i1 + o, t); g.fillStyle = 'rgba(20,18,16,0.5)'; g.fillRect(Math.round(x), Math.round(y), 1, 6); }
  poly([P(i0 - o, j0 - o), P(i1 + o, j0 - o), P(i1 + o, j1 + o), P(i0 - o, j1 + o)], snow ? '#d4dce4' : '#a8a398');
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], snow ? ((i * 3 + j * 5) % 7 < 3 ? '#e6ecf2' : '#eef2f6') : (i * 3 + j * 5) % 7 < 3 ? '#c9b183' : '#d2bc90');
    for (let n = 0; n < 5; n++) { const [x, y] = P(i + hash(i + n * 3, j), j + hash(j + n, i)); g.fillStyle = snow ? (n % 2 ? '#c9d4e0' : '#fbfdff') : n % 3 ? '#b39a6c' : '#e2cfa4'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
  }
  const dent = (x: number, y: number, rx: number, ry: number, col: string) => { const [a, b] = P(x, y); g.fillStyle = col; g.beginPath(); g.ellipse(a, b, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  for (const x of [44.5, 45.5]) { dent(x, 320.7, 13, 6, snow ? 'rgba(150,132,100,0.75)' : 'rgba(140,112,70,0.5)'); dent(x, 320.72, 8, 3.4, snow ? 'rgba(120,102,74,0.7)' : 'rgba(118,92,56,0.5)'); } // 그네 밑이 파였다
  dent(50, 323.1, 14, 6, snow ? 'rgba(170,152,120,0.6)' : 'rgba(140,112,70,0.45)');
  for (let k = 0; k < 9; k++) dent(46.2 + k * 0.33 + (k % 2) * 0.1, 322.4 + (k % 2) * 0.16, 2, 1.1, snow ? 'rgba(120,136,156,0.75)' : 'rgba(150,122,80,0.6)'); // 발자국
  // 반쯤 묻은 색 타이어 (앞 가장자리)
  for (let k = 0; k < 7; k++) {
    const [x, y] = P(i0 + 0.5 + k * 0.62, j1 - 0.12); const col = ['#c8452e', '#e0b23a', '#3a7ab0', '#4a8a5a'][k % 4];
    g.strokeStyle = shade(col, 0.6); g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 7, 8, 0, Math.PI, 0); g.stroke(); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 7, 8, 0, Math.PI, 0); g.stroke();
    if (snow) { g.fillStyle = '#f4f8fb'; g.fillRect(Math.round(x) - 5, Math.round(y) - 11, 10, 3); }
  }
  // 두고 간 모래 놀이 통 · 삽 · 바람 빠진 공
  { const [x, y] = P(48.3, 324.5).map(Math.round) as Pt; if (!snow) { g.fillStyle = '#d8402a'; g.fillRect(x - 3, y - 6, 7, 6); g.fillStyle = '#f0a094'; g.fillRect(x - 3, y - 6, 7, 1); g.fillStyle = '#2a7ac8'; g.fillRect(x + 7, y - 2, 8, 2); } g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x + 40, y - 14, 6, 2.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8d4c8'; g.beginPath(); g.ellipse(x + 40, y - 17, 5, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a3a3a'; g.fillRect(x + 38, y - 19, 3, 2); }
  return { canvas: c, x: minX, y: minY };
}

/** 놀이터 이름판 (글씨 없는 칠 벗겨진 나무판에 해 · 꽃) · 용수철 말 — 거리 소품처럼 하나씩 세운다 */
export function drawDalPony(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 46; c.height = 46; const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(23, 41, 13, 4, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#4a4e54'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(23, 39 - k * 3, 6, 2.4, 0, 0, Math.PI * 2); g.stroke(); }
  const body = '#d86a3a', dk = '#a0451f', lt = '#f09a62';
  g.fillStyle = dk; g.beginPath(); g.moveTo(8, 24); g.quadraticCurveTo(23, 31, 36, 23); g.lineTo(36, 17); g.lineTo(8, 17); g.fill();
  g.fillStyle = body; g.beginPath(); g.moveTo(7, 22); g.quadraticCurveTo(22, 28, 34, 20); g.lineTo(41, 12); g.lineTo(36, 4); g.lineTo(31, 6); g.lineTo(28, 14); g.lineTo(10, 14); g.closePath(); g.fill();
  g.fillStyle = lt; g.fillRect(11, 14, 17, 2); g.fillRect(32, 6, 4, 2);
  g.fillStyle = '#3a2418'; g.fillRect(27, 5, 4, 9); g.fillRect(5, 14, 4, 9); g.fillRect(36, 9, 2, 2); // 갈기 · 꼬리 · 눈
  g.fillStyle = '#e8c84a'; g.fillRect(24, 9, 10, 2); g.fillStyle = '#3a5a8a'; g.fillRect(14, 12, 10, 3); // 손잡이 · 안장
  return c;
}

// ───────── 겨울밤의 두 아이 ─────────
/** 어른 롱패딩 그림에서 몸은 줄이고 머리는 덜 줄여 아이 키로 — 외투 빛은 분홍 열쇠색으로 받아 다시 칠한다 */
export async function coatKid(coat: string, pants: string, shoe: string, hair: number, dir: string, extra: (g: CanvasRenderingContext2D, h: { x0: number; x1: number; y0: number; y1: number; fl: number; fr: number }) => void, outfit: 'padding' | 'casualL' = 'padding'): Promise<{ canvas: HTMLCanvasElement; ax: number; ay: number }> { // 337차: 교실의 두 아이는 외투 대신 긴소매 (casualL)
  const look: Look = { sex: 'f', build: 0, skin: 0, hair, hairColor: 0, top: 0, bottom: 0, outfit, cols: outfit === 'casualL' ? { 2: '#2a1c16', 3: '#d020d0', 9: '#d020d0', 4: pants, 5: shoe } : { 2: '#2a1c16', 3: '#d020d0', 4: pants, 5: shoe } };
  const cs = await charSet(look, null, [], true);
  const f = frameOf(cs, 'idle', dir as never, 0) as unknown as { tex: { frame: { x: number; y: number; width: number; height: number }; source: { resource: CanvasImageSource } } };
  const r = f.tex.frame, W = r.width, H = r.height;
  const src = document.createElement('canvas'); src.width = W; src.height = H; const sg = src.getContext('2d', { willReadFrequently: true })!;
  sg.drawImage(f.tex.source.resource, r.x, r.y, W, H, 0, 0, W, H);
  const im = sg.getImageData(0, 0, W, H), a = im.data;
  const cc = [1, 3, 5].map((k) => parseInt(coat.slice(k, k + 2), 16));
  const isCoat = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) { const [R, G, B] = [a[k * 4], a[k * 4 + 1], a[k * 4 + 2]]; if (a[k * 4 + 3] && R - G > 34 && B - G > 34) { isCoat[k] = 1; const v = Math.max(R, B) / 208; for (let q = 0; q < 3; q++) a[k * 4 + q] = Math.max(0, Math.min(255, Math.round(cc[q] * v))); } }
  sg.putImageData(im, 0, 0);
  // 머리만: 목 위(머리카락 · 얼굴)는 외투 빛이 아닌 점들
  const neck = Math.round(H * 0.265), hairEnd = Math.round(H * 0.4);
  const head = document.createElement('canvas'); head.width = W; head.height = H; const hg = head.getContext('2d')!; hg.drawImage(src, 0, 0);
  const hi = hg.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; const dark = hi.data[k * 4] + hi.data[k * 4 + 1] + hi.data[k * 4 + 2] < 210; if (y > hairEnd || (y > neck && (isCoat[k] || !dark))) hi.data[k * 4 + 3] = 0; } hg.putImageData(hi, 0, 0);
  const bs = 0.63, hs = 0.9, bw = 0.78, bodyH = Math.round((H - neck) * bs), headH = Math.round(neck * hs);
  const out = document.createElement('canvas'); out.width = W + 12; out.height = bodyH + headH + 14; const g = out.getContext('2d')!; g.imageSmoothingEnabled = false;
  const cx = out.width / 2, T0 = 10, y0 = headH + T0;
  g.drawImage(src, 0, neck - 3, W, H - neck + 3, Math.round(cx - (W * bw) / 2), y0 - 2, Math.round(W * bw), bodyH + 2);
  g.drawImage(head, 0, 0, W, hairEnd + 1, Math.round(cx - (W * hs) / 2), T0, Math.round(W * hs), Math.round((hairEnd + 1) * hs));
  // 머리 상자 (소품을 얹을 자리): 목 위 점들의 테두리
  let bx0 = W, bx1 = 0, by0 = H; for (let y = 0; y < neck; y++) for (let x = 0; x < W; x++) if (hi.data[(y * W + x) * 4 + 3] > 40) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); }
  let fl = W, fr = 0; { const y = Math.round(neck * 0.78); for (let yy = y - 2; yy <= y + 1; yy++) for (let x = 0; x < W; x++) { const k = (yy * W + x) * 4; if (hi.data[k + 3] && hi.data[k] > 130 && hi.data[k] > hi.data[k + 2] + 24) { fl = Math.min(fl, x); fr = Math.max(fr, x); } } }
  const ox = Math.round(cx - (W * hs) / 2);
  extra(g, { x0: ox + Math.round(bx0 * hs), x1: ox + Math.round((bx1 + 1) * hs), y0: T0 + Math.round(by0 * hs), y1: T0 + Math.round(neck * hs), fl: ox + Math.round(fl * hs), fr: ox + Math.round(fr * hs) });
  return { canvas: out, ax: 0.5, ay: (y0 + bodyH - 3) / out.height };
}
export interface KidArt { canvas: HTMLCanvasElement; ax: number; ay: number }
/** 땋아 내린 머리 한 가닥: 마디마다 빛나는 자리 · 끝에 머리끈 */
export function braid(g: CanvasRenderingContext2D, x: number, y: number, len: number, tie: string) {
  g.fillStyle = '#160e0c'; g.fillRect(x - 1, y, 7, len + 6);
  for (let k = 0; k < len; k += 4) { const s = (k / 4) % 2; g.fillStyle = '#3a2a24'; g.fillRect(x + s, y + k, 4, 4); g.fillStyle = '#6a5044'; g.fillRect(x + s + (s ? 2 : 0), y + k, 2, 1); }
  g.fillStyle = tie; g.fillRect(x, y + len, 5, 2); g.fillStyle = '#3a2a24'; g.fillRect(x + 1, y + len + 2, 3, 3);
}
/** 유내(왼쪽 · 빛바랜 붉은 패딩 · 노란 머리끈) · 시연(오른쪽 · 여자아이 — 털모자 밑으로 땋아 내린 긴 머리 · 물려받은 하늘빛 패딩 · 목도리 · 빨간 코) — 서로 마주 본다 (343차: 머리가 짧아 남자아이로 보이던 것) */
export async function duoKids(): Promise<[KidArt, KidArt]> {
  return Promise.all([
    coatKid('#c2503f', '#3a4258', '#e8e0d0', 3, 'e', (g, h) => { // 오른쪽을 본다: 뒤통수(왼쪽)에 묶은 노란 머리끈 · 털 달린 모자가 등에
      const y = h.y0 + Math.round((h.y1 - h.y0) * 0.66);
      g.fillStyle = '#a8801c'; g.fillRect(h.x0 + 1, y, 5, 4); g.fillStyle = '#f6d23e'; g.fillRect(h.x0 + 1, y, 5, 2); g.fillStyle = '#fff0a0'; g.fillRect(h.x0 + 2, y, 2, 1);
      g.fillStyle = '#7e2e24'; g.fillRect(h.x0 + 2, h.y1 + 2, 6, 5); g.fillStyle = '#e8dcc6'; g.fillRect(h.x0 + 2, h.y1 + 1, 8, 2);
    }),
    coatKid('#7f9fc4', '#8a4a5c', '#c8606e', 3, 'w', (g, h) => { // 왼쪽을 본다: 방울 달린 털모자 · 목도리 · 빨개진 코 · 땋은 머리
      const w = h.x1 - h.x0 - 3, x = h.x0 + 1, y = h.y0 + 1;
      g.fillStyle = '#241c20'; g.fillRect(x + 1, y - 2, w - 2, 3); g.fillRect(x - 1, y, w + 2, 11);
      g.fillStyle = '#e4dac6'; g.fillRect(x + 2, y - 1, w - 4, 3); g.fillRect(x, y + 1, w, 6);
      g.fillStyle = '#c6b89e'; for (let k = 2; k < w - 1; k += 3) g.fillRect(x + k, y, 1, 7);
      g.fillStyle = '#b06a72'; g.fillRect(x, y + 7, w, 3); g.fillStyle = '#cf8c92'; g.fillRect(x, y + 7, w, 1);
      g.fillStyle = '#241c20'; g.fillRect(x + w / 2 - 3, y - 8, 7, 7); g.fillStyle = '#f6efe2'; g.fillRect(x + w / 2 - 2, y - 7, 5, 5); g.fillStyle = '#d6cab4'; g.fillRect(x + w / 2 + 1, y - 4, 2, 2);
      g.fillStyle = '#e2564e'; g.fillRect(h.x0 + 4, h.y1 - 10, 2, 1); // 코끝
      g.fillStyle = '#4a1826'; g.fillRect(x - 1, h.y1 - 3, w + 3, 8); g.fillStyle = '#a83e54'; g.fillRect(x, h.y1 - 2, w + 1, 6); g.fillStyle = '#c86478'; g.fillRect(x, h.y1 - 2, w + 1, 2);
      g.fillStyle = '#4a1826'; g.fillRect(x + 1, h.y1 + 4, 6, 13); g.fillStyle = '#96344a'; g.fillRect(x + 2, h.y1 + 4, 4, 11); for (let k = 0; k < 2; k++) g.fillRect(x + 2 + k * 2, h.y1 + 15, 1, 3); // 목도리 끝은 가슴 앞으로
      braid(g, x + w - 4, y + 9, 25, '#e2564e');
    }),
  ]);
}

// ───────── 글 ─────────
interface X301T {
  clinicName: string; closed: string; parkName: string;
  clinic: string[];
  park: string;
  look: string[];
  yunae: string; siyeon: string;
  scene: [0 | 1, string][];
  after: string[];
  near: string[];
}
export const X301: Record<'ko' | 'th' | 'en', X301T> = {
  ko: {
    clinicName: '문 닫은 병원', closed: '폐업', parkName: '놀이터',
    clinic: ['셔터에 자물쇠가 두 개 걸려 있다. 간판에서 이름만 떼어 갔다.', '안내문이 붙어 있다. 「그동안 감사했습니다. 원장이 늙어 문을 닫습니다. 약봉지에 적힌 대로 드시고, 감기 조심하십시오.」', '문에 귀를 대 보았다. 대기실 벽시계만 아직 간다.', '우편함이 넘쳤다. 맨 위 봉투는 건강검진 안내문이다.', '유리에 신문지를 발라 놓았다. 틈으로 보이는 진찰대에 이불이 개어져 있다.', '누가 셔터에 못으로 적어 놓았다. 「선생님 주사 안 아팠어요」'],
    park: '주인 없는 놀이터. 낮은 담 너머로 그네가 혼자 흔들린다.',
    look: ['…겨울이다. 입김이 하얗게 번진다. 여기는 골목 뒤 놀이터다.', '가로등 하나가 깜빡거린다. 패딩을 입은 여자애 둘이 마주 서 있다.'],
    yunae: '유내', siyeon: '시연',
    scene: [
      [0, '이제부터 우리는 떠날 거야.'],
      [1, '어디로?'],
      [0, '5만 원을 모았어. 비행기는 어려울 거야. 배를 타자. 외국으로 가자.'],
      [1, '그래서 외국에 가서 뭘 해야 돼?'],
      [0, '어디든 여기보다 낫겠지. 더운 나라로 가고 싶어.'],
      [1, '이 정도 인생이면 잘 태어났어. 꽤 따뜻한데.'],
      [0, '너는 겨울이면 항상 감기에 걸리잖아. 뭐가 따뜻해. 그리고 네가 잘 태어났다니, 꼬질꼬질한 게 낙천적이네. 우리는 겨울 체질이 아니야. 더운 나라로 떠나자.'],
      [1, '그래. 근데 돈 좀 더 모으고 말해.'],
    ],
    after: ['둘은 이쪽을 보지 않는다. 처음부터 내가 없는 자리다.', '유내가 주머니 속 돈을 다시 센다. 접힌 지폐 다섯 장에서 소리가 나지 않는다.', '시연이 코를 훌쩍인다. 유내가 제 목도리를 풀어 한 번 더 감아 준다.'],
    near: ['말을 걸어도 목소리가 나가지 않는다. 입김만 나간다.', '손을 뻗었다. 눈송이만 잡힌다.', '…이 아이의 감기는 그해 봄까지 낫지 않았다. 왜 그걸 아는지는 모르겠다.'],
  },
  th: {
    clinicName: 'โรงพยาบาลเล็กที่ปิดแล้ว', closed: 'ปิดกิจการแล้ว', parkName: 'สนามเด็กเล่น',
    clinic: ['ประตูเหล็กม้วนคล้องกุญแจไว้สองดอก บนป้ายเหลือแต่รอยชื่อที่ถูกแกะออก', 'มีประกาศแปะอยู่ "ขอบคุณที่ไว้ใจกันมาตลอด หมอแก่แล้วจึงขอปิดร้าน กินยาตามที่เขียนไว้บนซอง และระวังเป็นหวัดด้วย"', 'ลองเอาหูแนบประตู มีแต่นาฬิกาผนังในห้องรอที่ยังเดินอยู่', 'ตู้จดหมายล้นแล้ว ซองบนสุดคือใบแจ้งตรวจสุขภาพ', 'กระจกถูกแปะด้วยหนังสือพิมพ์ มองผ่านช่องเห็นผ้าห่มพับไว้บนเตียงตรวจ', 'มีคนเอาตะปูขูดไว้บนประตูเหล็ก "คุณหมอคะ ฉีดยาไม่เจ็บเลย"'],
    park: 'สนามเด็กเล่นที่ไม่มีเจ้าของ หลังกำแพงเตี้ย ชิงช้าแกว่งอยู่ลำพัง',
    look: ['…ฤดูหนาว ลมหายใจออกมาเป็นสีขาว ที่นี่คือสนามเด็กเล่นหลังซอย', 'ไฟถนนดวงเดียวกะพริบอยู่ เด็กผู้หญิงสองคนใส่เสื้อกันหนาวบุนวม ยืนหันหน้าเข้าหากัน'],
    yunae: 'ยูแน', siyeon: 'ชียอน',
    scene: [
      [0, 'ต่อไปนี้พวกเราจะไปจากที่นี่'],
      [1, 'ไปไหน'],
      [0, 'เก็บได้ห้าหมื่นวอนแล้ว เครื่องบินคงยาก นั่งเรือกันเถอะ ไปต่างประเทศกัน'],
      [1, 'แล้วไปต่างประเทศ ต้องไปทำอะไรล่ะ'],
      [0, 'ที่ไหนก็คงดีกว่าที่นี่ อยากไปประเทศร้อน ๆ'],
      [1, 'ชีวิตได้เท่านี้ก็ถือว่าเกิดมาดีแล้ว ก็อุ่นดีออก'],
      [0, 'พอหน้าหนาวทีไรเธอเป็นหวัดทุกที อุ่นตรงไหน แล้วยังจะบอกว่าเกิดมาดีอีก มอมแมมขนาดนี้ยังมองโลกแง่ดีได้ พวกเราไม่ใช่คนหน้าหนาวหรอก ไปประเทศร้อนกันเถอะ'],
      [1, 'ก็ได้ แต่เก็บเงินให้มากกว่านี้อีกหน่อยค่อยมาพูดนะ'],
    ],
    after: ['ทั้งสองไม่หันมาทางนี้ ที่ตรงนี้ไม่มีเราอยู่ตั้งแต่แรก', 'ยูแนนับเงินในกระเป๋าอีกรอบ ธนบัตรพับห้าใบไม่มีเสียงสักนิด', 'ชียอนสูดน้ำมูก ยูแนคลายผ้าพันคอของตัวเองมาพันให้อีกรอบ'],
    near: ['พูดออกไปก็ไม่มีเสียง มีแต่ไอขาว ๆ', 'ยื่นมือออกไป คว้าได้แค่เกล็ดหิมะ', '…หวัดของเด็กคนนี้ไม่หายจนถึงฤดูใบไม้ผลิปีนั้น ไม่รู้เหมือนกันว่าทำไมเราถึงรู้'],
  },
  en: {
    clinicName: 'Closed clinic', closed: 'Closed for good', parkName: 'Playground',
    clinic: ['Two padlocks hang on the shutter. Only the name has been taken off the sign.', 'A notice is taped up. "Thank you for all these years. The doctor has grown old, so we are closing. Take your pills as written on the packet, and mind the cold."', 'You put an ear to the door. Only the waiting-room clock is still going.', 'The mailbox is overflowing. The top envelope is a reminder for a health check.', 'Newspaper covers the glass. Through a gap you see a blanket folded on the exam table.', 'Someone scratched on the shutter with a nail. "Doctor, the needle didn\'t hurt."'],
    park: 'A playground that belongs to no one. Beyond the low wall, a swing moves by itself.',
    look: ['…It is winter. Your breath spreads white. This is the playground behind the alley.', 'A single streetlight flickers. Two little girls in padded coats stand facing each other.'],
    yunae: 'Yunae', siyeon: 'Siyeon',
    scene: [
      [0, 'From now on, we\'re leaving.'],
      [1, 'Where to?'],
      [0, 'I saved up fifty thousand won. A plane won\'t work. Let\'s take a boat. Let\'s go abroad.'],
      [1, 'So what do we do once we\'re abroad?'],
      [0, 'Anywhere has to be better than here. I want to go to a hot country.'],
      [1, 'If this is the life we got, we were born lucky. It\'s pretty warm.'],
      [0, 'You catch a cold every single winter. What\'s warm about it? And you, born lucky? You\'re all grubby and still so cheerful. We\'re not made for winter. Let\'s go to a hot country.'],
      [1, 'Okay. But save a bit more money before you bring it up.'],
    ],
    after: ['Neither of them looks this way. You were never in this place to begin with.', 'Yunae counts the money in her pocket again. Five folded bills make no sound.', 'Siyeon sniffles. Yunae unwinds her own scarf and wraps it around her once more.'],
    near: ['You speak, but no voice comes out. Only white breath.', 'You reach out. All you catch is a snowflake.', '…That cold didn\'t leave her until spring that year. You don\'t know why you know that.'],
  },
};
