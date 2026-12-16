// 지옥의 집과 큰 덩어리 (1배 점 그림, 거리 건물과 같은 밀도)
// 집: 초가집(둥근 짚 지붕) · 감옥(쇠창살 감방) · 뼈집(뼈를 쌓은 벽, 갈비뼈 지붕에 가죽)
// 덩어리: 대형 짐승 시체(갈비뼈 아치와 썩은 살, 뿔 달린 해골) · 뼈 무더기 · 내장 더미
// 모두 바닥 칸을 차지하고 지나갈 수 없다. 층 색(재·늪·피)에 따라 조금씩 다르다.
import { TW, TH } from './gfx.ts';
import type { Building, HellBuildKind } from './zone.ts';
import type { Theme } from './hell.ts';

type Pt = [number, number];
const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BONE = '#ddd2b6', BONE2 = '#b8ab8c', BONE3 = '#857a62', HOLE = '#140c0a';

function canvasFor(b: Building, top: number, pad = 10) {
  const { i0, j0, w, d } = b;
  const minX = (i0 - (j0 + d)) * (TW / 2) - pad, minY = (i0 + j0) * (TH / 2) - top - pad;
  const W = (w + d) * (TW / 2) + pad * 2, H = (w + d) * (TH / 2) + top + pad * 2;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); };
  const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const line = (a: Pt, bb: Pt, wdt: number, col: string) => { g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke(); };
  const finish = () => {
    const im = g.getImageData(0, 0, W, H), D = im.data;
    for (let k = 3; k < D.length; k += 4) D[k] = D[k] < 120 ? 0 : 255;
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 0;
    const out: number[] = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1))) out.push(x, y);
    for (let k = 0; k < out.length; k += 2) { const o = (out[k + 1] * W + out[k]) * 4; D[o] = 12; D[o + 1] = 7; D[o + 2] = 6; D[o + 3] = 255; }
    g.putImageData(im, 0, 0);
  };
  return { c, g, P, poly, R, line, finish, minX, minY };
}
type Cv = ReturnType<typeof canvasFor>;

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

/** 작은 해골 (화면 기준 5×5 점) */
/** 46차: 작은 해골도 빛 · 그늘 · 이 · 콧구멍 (s ≥ 2 면 금 간 자국과 눈 속 불씨) */
function skull(cv: Cv, x: number, y: number, s = 1, ember = false) {
  const { R } = cv;
  R(x - 2 * s, y - 2 * s, 5 * s, 4 * s, BONE); R(x - 1.5 * s, y - 2.6 * s, 4 * s, Math.max(1, 0.6 * s), BONE);
  R(x + 2 * s, y - 2 * s, Math.max(1, s), 4 * s, BONE2); R(x - 2 * s, y - 2 * s, Math.max(1, s), Math.max(1, s), '#f4ecd8'); // 그늘 · 빛
  R(x - 1 * s, y + 2 * s, 3 * s, 1 * s, BONE2); if (s >= 2) for (let k = 0; k < 3; k++) R(x - 1 * s + k * s, y + 2 * s, 1, s, HOLE); // 턱 · 이 사이
  R(x - 1.5 * s, y - 0.5 * s, s, s, HOLE); R(x + 0.5 * s, y - 0.5 * s, s, s, HOLE); R(x, y + 1 * s, 1, 1, HOLE);
  if (ember) { R(x - 1.5 * s + s / 2 - 0.5, y - 0.5 * s + s / 2 - 0.5, 1, 1, '#ff5a1a'); R(x + 0.5 * s + s / 2 - 0.5, y - 0.5 * s + s / 2 - 0.5, 1, 1, '#ff5a1a'); }
  if (s >= 2) { R(x + 0.5 * s, y - 2.4 * s, 1, s, BONE3); R(x + s, y - 1.6 * s, 1, s * 0.6, BONE3); } // 금
}
/** 46차: 뿔 달린 짐승 해골 (뼈 무더기 · 뼈집의 장식) */
function beastSkull(cv: Cv, x: number, y: number, s = 1, f = 1) {
  const { R, line } = cv;
  line([x - 2 * s * f, y - 2 * s], [x - 8 * s * f, y - 7 * s], 2 * s, BONE2); line([x - 8 * s * f, y - 7 * s], [x - 9 * s * f, y - 12 * s], 1.4 * s, BONE); // 뒤 뿔
  R(x - 3 * s, y - 3 * s, 6 * s, 4 * s, BONE); R(x + 1 * s * f, y - 1 * s, 5 * s, 3 * s, BONE2); R(x + 5 * s * (f > 0 ? 1 : -1.4), y, 2 * s, 2 * s, BONE3); // 머리 · 길쭉한 주둥이
  R(x - 1 * s, y - 2 * s, 2 * s, 2 * s, HOLE); R(x + 4 * s * f, y, Math.max(1, s), Math.max(1, s), HOLE);
  for (let k = 0; k < 4; k++) R(x + (1 + k) * s * f, y + 2 * s, 1, Math.max(1, s * 0.8), '#f0e8d4'); // 이
  line([x + 1 * s * f, y - 3 * s], [x + 6 * s * f, y - 8 * s], 2 * s, BONE2); line([x + 6 * s * f, y - 8 * s], [x + 5 * s * f, y - 13 * s], 1.4 * s, BONE); // 앞 뿔
  R(x - 2 * s, y - 3 * s, Math.max(1, s), Math.max(1, s), '#f4ecd8');
}

/** 벽 두 면을 칠한다: col(face, u, z) → 색. face 0 = 왼쪽 앞면(y = j1), 1 = 오른쪽 앞면(x = i1) */
function walls(cv: Cv, b: Building, Hw: number, col: (face: number, u: number, z: number) => string) {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const { R, P } = cv;
  // 왼쪽 면: x = i0..i1 (화면에서 오른쪽 아래로), 오른쪽 면: y = j1..j0 (화면에서 오른쪽 위로)
  const LW = w * (TW / 2), RWd = d * (TW / 2);
  for (let k = 0; k < LW; k++) {
    const x = i0 + k / (TW / 2);
    const [sx, sy] = P(x, j1, 0);
    for (let z = 0; z < Hw; z++) R(sx, sy - z - 1, 1, 1, col(0, k, z));
  }
  for (let k = 0; k < RWd; k++) {
    const y = j1 - k / (TW / 2);
    const [sx, sy] = P(i1, y, 0);
    for (let z = 0; z < Hw; z++) R(sx, sy - z - 1, 1, 1, col(1, k, z));
  }
}

/** 둥근 우진각 지붕: 처마에서 용마루까지 볼록하게 솟는다 (sin 곡선). 보이는 앞 경사와 오른쪽 끝 경사를 화면 좌표로 */
function roundRoof(cv: Cv, b: Building, z0: number, rise: number, ov: number, k = 0.85) {
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const jm = (j0 + j1) / 2;
  const inset = Math.min(d / 2, w / 2) * k;
  const r0 = i0 + inset, r1 = i1 - inset;
  const N = 10, zf = (a: number) => z0 + rise * Math.sin((a * Math.PI) / 2);
  const front: Pt[] = [], side: Pt[] = [];
  for (let n = 0; n <= N; n++) { const a = n / N; front.push(cv.P(i0 - ov + a * (r0 - (i0 - ov)), j1 + ov - a * (j1 + ov - jm), zf(a))); }
  for (let n = N; n >= 0; n--) { const a = n / N; front.push(cv.P(i1 + ov - a * (i1 + ov - r1), j1 + ov - a * (j1 + ov - jm), zf(a))); }
  for (let n = 0; n <= N; n++) { const a = n / N; side.push(cv.P(i1 + ov - a * (i1 + ov - r1), j1 + ov - a * (j1 + ov - jm), zf(a))); }
  for (let n = N; n >= 0; n--) { const a = n / N; side.push(cv.P(i1 + ov - a * (i1 + ov - r1), j0 - ov + a * (jm - (j0 - ov)), zf(a))); }
  return { front, side, zf, jm, r0, r1 };
}

// ───────── 초가집: 흙벽, 나무 기둥, 둥근 짚 지붕 (새끼줄 그물), 문 위 해골 ─────────
function thatch(b: Building, theme: Theme) {
  const Hw = b.h, rise = 14 + Math.min(b.w, b.d) * 7, ov = 0.16;
  const cv = canvasFor(b, Hw + rise + 8);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 131 + j0 * 71;
  const mud = theme === 'ash' ? '#6e6252' : theme === 'swamp' ? '#5e5640' : '#704a38';
  walls(cv, b, Hw, (face, u, z) => {
    const n = hash(Math.floor(u / 2), Math.floor(z / 2), seed + face);
    let c = shade(mud, (face ? 0.7 : 1) * (0.9 + n * 0.18));
    if (n > 0.93) c = theme === 'swamp' ? '#8a8a5a' : '#a8946a'; // 짚 부스러기
    if (z < 3) c = shade(mud, face ? 0.5 : 0.65);
    if (theme === 'swamp' && z < 7 && hash(u, z, seed) < 0.4) c = '#3e4a26'; // 이끼
    if (theme === 'market' && z > Hw - 6 && hash(u >> 1, 3, seed) < 0.12) c = '#5a0e0a'; // 핏자국
    return c;
  });
  // 나무 기둥
  for (const x of [i0, i0 + w / 2, i1]) { const [sx, sy] = P(x, j1, 0); R(sx - 1, sy - Hw, 2, Hw, '#3a2618'); }
  for (const y of [j0, j0 + d / 2]) { const [sx, sy] = P(i1, y, 0); R(sx - 1, sy - Hw, 2, Hw, '#2a1a10'); }
  // 문 (왼쪽 면 가운데): 어두운 입구 + 거적
  const m = i0 + w / 2;
  poly([P(m - 0.28, j1, 0), P(m + 0.28, j1, 0), P(m + 0.28, j1, 19), P(m - 0.28, j1, 19)], '#2a1a10');
  poly([P(m - 0.22, j1, 0), P(m + 0.22, j1, 0), P(m + 0.22, j1, 17), P(m - 0.22, j1, 17)], HOLE);
  poly([P(m - 0.22, j1, 8), P(m + 0.05, j1, 4), P(m + 0.05, j1, 17), P(m - 0.22, j1, 17)], theme === 'market' ? '#6a1a14' : '#5a4a32');
  { const [sx, sy] = P(m, j1, 22); skull(cv, sx, sy, 1); }
  // 오른쪽 면: 살창 사이로 새는 불빛
  const wm = j0 + d / 2;
  poly([P(i1, wm - 0.22, 9), P(i1, wm + 0.22, 9), P(i1, wm + 0.22, 18), P(i1, wm - 0.22, 18)], '#2a1a10');
  poly([P(i1, wm - 0.18, 10), P(i1, wm + 0.18, 10), P(i1, wm + 0.18, 17), P(i1, wm - 0.18, 17)], '#e8862a');
  for (const t of [-0.08, 0.02, 0.12]) line(P(i1, wm + t, 10), P(i1, wm + t, 17), 1, '#3a2418');
  // 둥근 짚 지붕
  const roofZ = Hw - 2;
  const rf = roundRoof(cv, b, roofZ, rise, ov, 0.95);
  const straw = theme === 'ash' ? ['#8a7e66', '#6e6452', '#a09276', '#4e463a'] : theme === 'swamp' ? ['#7e7a4a', '#62603a', '#9a9460', '#3e3e24'] : ['#9a6e42', '#7a5432', '#b8865a', '#4e3220'];
  const side = rf.side, front = rf.front;
  // 처마 두께 (지붕 아래 그늘)
  poly([P(i0 - ov, j1 + ov, roofZ), P(i1 + ov, j1 + ov, roofZ), P(i1 + ov, j1 + ov, roofZ - 5), P(i0 - ov, j1 + ov, roofZ - 5)], straw[3]);
  poly([P(i1 + ov, j0 - ov, roofZ), P(i1 + ov, j1 + ov, roofZ), P(i1 + ov, j1 + ov, roofZ - 5), P(i1 + ov, j0 - ov, roofZ - 5)], shade(straw[3], 0.8));
  poly(side, straw[1]);
  poly(front, straw[0]);
  // 짚결: 경사를 따라 내려오는 짧은 결 (지붕 안쪽만)
  const strands = (pts: Pt[], base: string, light: string, dark: string, k0: number) => {
    g.save(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let n = 0; n < (x1 - x0) * (y1 - y0) / 9; n++) {
      const x = x0 + hash(n, 1, seed + k0) * (x1 - x0), y = y0 + hash(n, 2, seed + k0) * (y1 - y0);
      g.fillStyle = hash(n, 3, seed + k0) < 0.5 ? light : dark;
      g.fillRect(Math.round(x), Math.round(y), 1, 3 + Math.floor(hash(n, 4, seed) * 3));
    }
    g.fillStyle = base;
    g.restore();
  };
  strands(front, straw[0], straw[2], straw[1], 1);
  strands(side, straw[1], straw[0], straw[3], 2);
  // 새끼줄 그물 (앞 경사를 가로지르는 사선)
  g.save(); g.beginPath(); g.moveTo(front[0][0], front[0][1]); for (const p of front.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
  for (let k = -6; k <= w * 4 + 6; k++) {
    const x = i0 - ov + k * 0.45;
    line(P(x, j1 + ov, roofZ), P(x + 0.9, (j0 + j1) / 2, roofZ + rise), 1, straw[3]);
    line(P(x, j1 + ov, roofZ), P(x - 0.9, (j0 + j1) / 2, roofZ + rise), 1, straw[3]);
  }
  g.restore();
  // 처마 끝 술 (늘어진 짚)
  for (let k = 0; k <= (w + 2 * ov) * 10; k++) {
    const [sx, sy] = P(i0 - ov + k / 10, j1 + ov, roofZ - 4);
    R(sx, sy, 1, 2 + (k % 3), k % 2 ? straw[1] : straw[3]);
  }
  for (let k = 0; k <= (d + 2 * ov) * 10; k++) {
    const [sx, sy] = P(i1 + ov, j1 + ov - k / 10, roofZ - 4);
    R(sx, sy, 1, 2 + (k % 3), k % 2 ? shade(straw[1], 0.8) : straw[3]);
  }
  // 3층: 처마 끝에 매단 붉은 등
  if (theme === 'market') { const [sx, sy] = P(i1 + ov, j1 + ov, roofZ - 5); R(sx - 2, sy, 1, 3, '#2a1a10'); R(sx - 4, sy + 3, 5, 6, '#b8180e'); R(sx - 3, sy + 4, 2, 3, '#ff5a2a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 감옥: 낮고 두꺼운 돌덩이, 쇠창살 감방, 창살을 쥔 손, 쇠문, 사슬, 횃불 ─────────
function prison(b: Building, theme: Theme) {
  const Hw = b.h;
  const cv = canvasFor(b, Hw + 16);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 97 + j0 * 53;
  const stone = theme === 'swamp' ? '#4a4c44' : theme === 'market' ? '#4e3e3a' : '#4a4644';
  walls(cv, b, Hw, (face, u, z) => {
    const row = Math.floor(z / 6), off = (row % 2) * 6;
    const brick = Math.floor((u + off) / 12);
    const mortar = z % 6 === 0 || (u + off) % 12 === 0;
    const n = hash(brick, row, seed + face);
    let c = mortar ? '#1e1a18' : shade(stone, (face ? 0.68 : 1) * (0.82 + n * 0.3));
    if (!mortar && hash(u, z, seed) < 0.05) c = shade(stone, 0.6);
    if (theme === 'swamp' && z < 9 && hash(u >> 1, z >> 1, seed) < 0.45) c = face ? '#2e3a1c' : '#3e4a26';
    if (theme === 'ash' && z > Hw - 8 && hash(u >> 1, z, seed) < 0.5) c = '#2a2624';
    return c;
  });
  // 감방 창: 왼쪽 면에 2~4칸
  const cells = Math.max(1, Math.floor(w * 1.1));
  for (let k = 0; k < cells; k++) {
    const a = i0 + (k + 0.5) * (w / cells) - 0.26, bb = a + 0.52;
    poly([P(a - 0.04, j1, 9), P(bb + 0.04, j1, 9), P(bb + 0.04, j1, 27), P(a - 0.04, j1, 27)], '#24201e');
    poly([P(a, j1, 10), P(bb, j1, 10), P(bb, j1, 26), P(a, j1, 26)], '#0c0808');
    // 안의 갇힌 자: 창살을 쥔 두 손 또는 해골 얼굴
    const [cx, cy] = P((a + bb) / 2, j1, 18);
    if (hash(k, 7, seed) < 0.6) { R(cx - 6, cy - 2, 3, 4, '#8a7a6a'); R(cx + 3, cy - 3, 3, 4, '#8a7a6a'); R(cx - 2, cy - 6, 4, 4, '#3a302a'); R(cx - 1, cy - 5, 1, 1, '#d8a050'); R(cx + 1, cy - 5, 1, 1, '#d8a050'); }
    else skull(cv, cx, cy - 2, 1);
    for (let t = 0; t <= 4; t++) { const x = a + (t / 4) * (bb - a); line(P(x, j1, 10), P(x, j1, 26), 1.4, '#6e6a64'); }
    line(P(a, j1, 18), P(bb, j1, 18), 1, '#5a5650');
    if (theme === 'market') R(cx - 1, cy + 6, 1, 6 + (k % 2) * 4, '#6a0a08');
  }
  // 오른쪽 면: 쇠문 (징 박힌 판)
  const dm = j0 + d / 2;
  poly([P(i1, dm - 0.32, 0), P(i1, dm + 0.32, 0), P(i1, dm + 0.32, 26), P(i1, dm - 0.32, 26)], '#1a1816');
  poly([P(i1, dm - 0.27, 0), P(i1, dm + 0.27, 0), P(i1, dm + 0.27, 24), P(i1, dm - 0.27, 24)], '#3a3634');
  for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { const [sx, sy] = P(i1, dm - 0.2 + q * 0.2, 4 + r * 6); R(sx, sy, 1, 1, '#8a8680'); }
  { const [sx, sy] = P(i1, dm + 0.12, 12); R(sx - 1, sy - 1, 3, 3, '#6a6660'); }
  // 지붕: 평평한 돌판 + 앞 가장자리의 쇠꼬챙이
  poly([P(i0, j0, Hw), P(i1, j0, Hw), P(i1, j1, Hw), P(i0, j1, Hw)], shade(stone, 0.55));
  poly([P(i0, j1, Hw), P(i1, j1, Hw), P(i1, j1, Hw - 3), P(i0, j1, Hw - 3)], shade(stone, 0.8));
  for (let k = 0; k <= w * 4; k++) { const [sx, sy] = P(i0 + k / 4, j1, Hw); line([sx, sy], [sx, sy - 7], 1, '#5a5652'); }
  for (let k = 0; k <= d * 4; k++) { const [sx, sy] = P(i1, j1 - k / 4, Hw); line([sx, sy], [sx, sy - 7], 1, '#4a4642'); }
  // 처마에서 늘어진 사슬과 족쇄
  { const [sx, sy] = P(i0 + 0.25, j1, Hw - 3); for (let k = 0; k < 6; k++) R(sx + (k % 2), sy + k * 3, 2, 2, '#6a6660'); R(sx - 1, sy + 18, 4, 3, '#5a5650'); }
  // 문 옆 횃불
  { const [sx, sy] = P(i1, dm - 0.5, 22); R(sx - 1, sy, 2, 7, '#3a2618'); R(sx - 2, sy - 4, 4, 4, '#ff8a2a'); R(sx - 1, sy - 7, 2, 3, '#ffd26a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 뼈집: 뼈를 가로로 쌓은 벽, 박힌 해골, 상아 엄니 문, 갈비뼈 지붕에 씌운 가죽, 용마루 끝 뿔 해골 ─────────
function bonehouse(b: Building, theme: Theme) {
  const Hw = b.h, rise = 20, ov = 0.18;
  const cv = canvasFor(b, Hw + rise + 22);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 61 + j0 * 89;
  walls(cv, b, Hw, (face, u, z) => {
    const row = Math.floor(z / 5), off = Math.floor(hash(row, 1, seed + face) * 9);
    const L = 9 + Math.floor(hash(row, 2, seed) * 6);
    const pos = (u + off) % L;
    const gap = z % 5 === 0;
    if (gap) return '#1a120e';
    const knob = pos < 2 || pos > L - 3; // 뼈 끝 마디
    const zz = z % 5;
    let c = knob ? (zz === 2 ? BONE : BONE2) : zz === 1 ? BONE : zz === 4 ? BONE3 : BONE2;
    if (pos === 0 && zz !== 2) c = '#1a120e';
    if (face) c = shade(c, 0.74);
    if (theme === 'market' && hash(u >> 2, z >> 3, seed) < 0.08) c = '#7a1410';
    if (theme === 'swamp' && z < 6 && hash(u, z, seed) < 0.4) c = '#5a6030';
    return c;
  });
  // 벽에 박힌 해골
  for (let k = 0; k < w * 3; k++) { if (hash(k, 3, seed) < 0.45) continue; const [sx, sy] = P(i0 + (k + 0.5) / 3, j1, 8 + (k % 2) * 10); skull(cv, sx, sy, 1); }
  for (let k = 0; k < d * 3; k++) { if (hash(k, 4, seed) < 0.55) continue; const [sx, sy] = P(i1, j1 - (k + 0.5) / 3, 10 + (k % 2) * 8); skull(cv, sx, sy, 1); }
  // 문: 가죽 휘장 + 양옆으로 휘어 오른 상아 엄니
  const m = i0 + w / 2;
  poly([P(m - 0.26, j1, 0), P(m + 0.26, j1, 0), P(m + 0.26, j1, 18), P(m - 0.26, j1, 18)], HOLE);
  poly([P(m - 0.24, j1, 18), P(m + 0.24, j1, 18), P(m + 0.1, j1, 2), P(m - 0.2, j1, 6)], '#6a3a2a');
  for (const sd of [-1, 1]) {
    const [bx, by] = P(m + sd * 0.34, j1, 0);
    for (let t = 0; t < 14; t++) { const a = t / 13; R(bx + sd * Math.sin(a * 2.2) * 6 - 1, by - a * 26, 3 - a * 1.5, 2, a > 0.85 ? BONE : BONE2); }
  }
  { const [sx, sy] = P(m, j1, 22); skull(cv, sx, sy, 2, true); for (const sd of [-1, 1]) { const [bx, by] = P(m + sd * 0.42, j1, 20); R(bx - 1, by, 2, 6, BONE2); R(bx - 2, by + 6, 4, 2, BONE); } } // 46차: 문 위의 해골 (눈 속 불씨) · 양옆 뼈 술
  // 지붕: 우진각 위에 씌운 가죽, 그 위를 지나는 갈비뼈
  const roofZ = Hw - 1;
  const rf = roundRoof(cv, b, roofZ, rise, ov, 0.4);
  const side = rf.side, front = rf.front;
  const hide = theme === 'swamp' ? ['#5a5034', '#423a26'] : theme === 'market' ? ['#7a3426', '#5a2418'] : ['#6a4a3a', '#4a3428'];
  poly(side, hide[1]); poly(front, hide[0]);
  // 꿰맨 자국
  const xs = front.map((p) => p[0]), ys = front.map((p) => p[1]);
  g.save(); g.beginPath(); g.moveTo(front[0][0], front[0][1]); for (const p of front.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
  for (let k = 0; k < 60; k++) { const x = Math.min(...xs) + hash(k, 9, seed) * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + hash(k, 10, seed) * (Math.max(...ys) - Math.min(...ys)); R(x, y, 2, 1, shade(hide[0], 0.65)); }
  // 갈비뼈: 가죽 위를 처마에서 용마루로 (표면을 따라)
  const jm = rf.jm;
  for (let k = 0; k <= w * 2.5; k++) {
    const x = i0 - ov + k * ((w + 2 * ov) / (w * 2.5));
    const xr = Math.max(rf.r0, Math.min(rf.r1, x));
    const pts: Pt[] = [];
    for (let t = 0; t <= 8; t++) { const a = t / 8; pts.push(P(x + (xr - x) * a, j1 + ov - a * (j1 + ov - jm), rf.zf(a) + 1)); }
    for (let t = 0; t < 8; t++) line(pts[t], pts[t + 1], 2.2, t > 5 ? BONE : BONE2);
  }
  g.restore();
  // 용마루 끝의 뿔 달린 짐승 해골
  { const [sx, sy] = P(rf.r1, jm, roofZ + rise + 4);
    R(sx - 5, sy - 4, 10, 7, BONE); R(sx - 3, sy + 3, 6, 4, BONE2); R(sx - 3, sy - 1, 2, 2, HOLE); R(sx + 1, sy - 1, 2, 2, HOLE);
    for (const sd of [-1, 1]) for (let t = 0; t < 8; t++) R(sx + sd * (5 + t * 1.2), sy - 4 - Math.sin(t / 7 * 2.4) * 6, 2, 2, t > 5 ? BONE : BONE2); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 대형 짐승 시체: 땅에 누운 등뼈, 솟은 갈비뼈 아치, 늘어진 썩은 살, 뿔 달린 해골, 고인 피 ─────────
function carcass(b: Building, theme: Theme) {
  const Hc = b.h;
  const cv = canvasFor(b, Hc + 14, 14);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 41 + j0 * 67;
  const alongI = w >= d;
  const L = alongI ? w : d, Wd = alongI ? d : w;
  // 축 좌표 (s: 몸 길이 방향 0..L, c: 옆 방향 -Wd/2..Wd/2) → 격자
  const at = (s: number, c: number, z: number): Pt => alongI ? P(i0 + s, j0 + Wd / 2 + c, z) : P(i0 + Wd / 2 + c, j0 + s, z);
  const ooze = theme === 'swamp' ? ['#2e3a16', '#4a5a24'] : ['#3a0606', '#6a0e0a'];
  // 고인 피·고름
  const pool: Pt[] = [];
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; const rr = 0.85 + hash(k, 1, seed) * 0.25; pool.push(at(L / 2 + Math.cos(a) * (L / 2) * rr, Math.sin(a) * (Wd / 2) * rr, 0)); }
  poly(pool, ooze[0]);
  for (let k = 0; k < 6; k++) { const [x, y] = at(0.4 + hash(k, 2, seed) * (L - 0.8), (hash(k, 3, seed) - 0.5) * Wd * 0.6, 0); R(x, y, 4, 1, ooze[1]); }
  const flesh = theme === 'swamp' ? ['#5a4a3a', '#3a3022', '#7a6a4a'] : ['#6a1a22', '#4a0e16', '#9a3a3a'];
  const ribs = Math.round(L * 3.2);
  const ribPts = (k: number, side: number): Pt[] => {
    const s = 0.7 + (k / (ribs - 1)) * (L - 1.4);
    const hh = Hc * (0.55 + 0.45 * Math.sin((k / (ribs - 1)) * Math.PI)) * (0.9 + hash(k, 4, seed) * 0.15);
    const broken = hash(k, side + 5, seed) < 0.18 ? 0.55 : 1; // 부러진 갈비
    const out: Pt[] = [];
    for (let t = 0; t <= 10 * broken; t++) { const a = t / 10; out.push(at(s, side * Math.sin(a * Math.PI / 2) * (Wd / 2) * 0.92, 6 + Math.cos(a * Math.PI / 2) * hh)); }
    return out;
  };
  const drawRib = (pts: Pt[], col: string, dark: string) => { for (let t = 0; t < pts.length - 1; t++) { const thick = 3.2 - (t / pts.length) * 1.4; line(pts[t], pts[t + 1], thick, t < 2 ? col : dark); } };
  // 뒤쪽 갈비 (먼 쪽 = 화면 위) 먼저
  const back = alongI ? -1 : -1;
  for (let k = 0; k < ribs; k++) drawRib(ribPts(k, back), BONE2, BONE3);
  // 50차 등뼈: 갈비가 솟아오른 꼭대기를 따라 이어진다 (갈비는 등뼈에서 내려와 땅에 닿는다 — 예전엔 등뼈가 땅에 따로 누워 있었다)
  const ridge = (sv: number) => 6 + Hc * (0.55 + 0.45 * Math.sin(Math.max(0, Math.min(1, (sv - 0.7) / Math.max(0.1, L - 1.4))) * Math.PI)) * 0.98;
  const spineAt = (sv: number): Pt => sv < 0.7 ? at(sv, 0, 6 + (ridge(0.7) - 6) * (sv / 0.7)) : sv > L - 0.7 ? at(sv, 0, ridge(L - 0.7) + (10 + 6 - ridge(L - 0.7)) * ((sv - (L - 0.7)) / 0.7)) : at(sv, 0, ridge(sv));
  const vert = (sv: number, k: number) => { const [x, y] = spineAt(sv); const X = Math.round(x), Y = Math.round(y); R(X - 3, Y - 1, 6, 4, BONE3); R(X - 3, Y - 2, 5, 3, k % 2 ? BONE : BONE2); R(X - 1, Y - 5, 2, 3, BONE2); R(X - 1, Y - 5, 1, 2, BONE); }; // 마디 · 위로 솟은 가시돌기
  // 갈비 사이에 늘어진 썩은 살
  for (let k = 0; k < ribs - 1; k++) {
    if (hash(k, 6, seed) < 0.45) continue;
    const a = ribPts(k, back), bb = ribPts(k + 1, back);
    const n = Math.min(a.length, bb.length) - 1, t0 = Math.floor(hash(k, 7, seed) * 3), t1 = Math.min(n, t0 + 3 + Math.floor(hash(k, 8, seed) * 4));
    const pts: Pt[] = [...a.slice(t0, t1 + 1), ...bb.slice(t0, t1 + 1).reverse()];
    if (pts.length > 2) { poly(pts, flesh[0]); for (let q = t0; q < t1; q += 2) R(a[q][0] + 2, a[q][1] + 2, 1, 4 + (q % 3) * 2, flesh[1]); }
  }
  for (let k = 0, sv = 0.25; sv <= L + 0.05; sv += 0.12, k++) vert(sv, k);
  // 앞쪽 갈비 (가까운 쪽)
  for (let k = 0; k < ribs; k++) drawRib(ribPts(k, -back), BONE, BONE2);
  // 앞쪽에도 군데군데 살점
  for (let k = 0; k < ribs; k++) { if (hash(k, 9, seed) < 0.6) continue; const p = ribPts(k, -back); const q = p[Math.min(p.length - 1, 3 + (k % 3))]; R(q[0] - 2, q[1], 5, 4, flesh[0]); R(q[0] - 1, q[1] + 4, 2, 3, flesh[1]); R(q[0] - 1, q[1], 2, 1, flesh[2]); }
  // 50차 뿔 달린 짐승 해골: 둥근 머리뼈 · 길게 뻗은 주둥이(콧구멍 · 윗니) · 벌어진 아래턱 · 깊은 눈구멍 · 뒤로 휘어 오른 두 뿔. 목뼈로 등뼈에 이어진다
  { const [x, y] = at(L + 0.15, 0.05, 12); const X = Math.round(x), Y = Math.round(y), f = alongI ? 1 : -1;
    const Q = (pts: [number, number][], col: string) => poly(pts.map(([px, py]) => [X + px * f, Y + py] as Pt), col);
    const hornC = theme === 'swamp' ? ['#5a5240', '#8a8064'] : ['#5a4836', '#8e7a5e'];
    // 먼 쪽 뿔 (먼저)
    Q([[-4, -6], [-10, -14], [-18, -18], [-24, -16], [-27, -10], [-24, -12], [-18, -14], [-12, -10], [-6, -3]], hornC[0]);
    // 아래턱 (살짝 벌어짐)
    Q([[-4, 4], [6, 6], [18, 10], [20, 12], [6, 10], [-4, 8]], BONE3);
    for (let t = 0; t < 5; t++) R(X + (6 + t * 2.6) * f - (f < 0 ? 1 : 0), Y + 6 + t * 0.7, 1, 2, BONE);
    // 머리뼈 · 주둥이
    Q([[-9, -2], [-7, -7], [-1, -9], [5, -7], [10, -3], [22, 2], [24, 5], [21, 7], [8, 5], [-2, 6], [-8, 4]], BONE2);
    Q([[-7, -6], [-1, -8], [5, -6], [10, -3], [21, 2], [12, 0], [2, -3], [-5, -2]], BONE); // 윗면 빛
    Q([[-9, 1], [-2, 6], [8, 5], [21, 7], [18, 8], [6, 7], [-3, 8], [-9, 4]], BONE3); // 아랫면 그늘
    // 눈구멍 · 광대 · 콧구멍 · 윗니
    g.fillStyle = HOLE; g.beginPath(); g.ellipse(X + 1 * f, Y - 2, 3.2, 2.6, 0, 0, Math.PI * 2); g.fill();
    R(X + (f > 0 ? -2 : -1), Y + 1, 6, 1, BONE3);
    Q([[18, 1], [22, 2], [21, 4], [17, 3]], HOLE);
    for (let t = 0; t < 6; t++) R(X + (8 + t * 2.3) * f - (f < 0 ? 1 : 0), Y + 5 + t * 0.35, 1, 2, '#efe6cc');
    // 금 · 얼룩
    R(X - 4 * f, Y - 6, 1, 3, BONE3); R(X - 3 * f, Y - 4, 1, 1, BONE3);
    // 가까운 쪽 뿔 (굵은 밑동에서 뒤로 휘어 올라 끝이 뾰족하다 · 결이 진다)
    Q([[-3, -7], [-8, -15], [-15, -21], [-23, -22], [-29, -17], [-30, -10], [-27, -13], [-22, -17], [-15, -16], [-9, -11], [-4, -3]], hornC[1]);
    for (const [px, py] of [[-8, -13], [-13, -17], [-19, -19], [-24, -18]] as [number, number][]) R(X + px * f, Y + py, 2, 1, hornC[0]);
    R(X + -29 * f, Y - 12, 1, 2, '#efe6cc');
    // 목뼈: 머리뼈 뒤에서 등뼈 끝으로
    for (let t = 0; t <= 4; t++) { const sv = L - 0.55 + t * 0.12; const [vx, vy] = spineAt(Math.min(L, sv)); R(Math.round(vx) - 2, Math.round(vy) - 1, 4, 3, t % 2 ? BONE : BONE2); } }
  // 꼬리뼈
  for (let k = 0; k < 8; k++) { const [x, y] = at(0.3 - k * 0.09, -0.05 * k, 6 - k * 0.6); R(x - 1, y - 1, 3 - k * 0.2, 2, BONE2); }
  // 파리 떼
  for (let k = 0; k < 14; k++) { const [x, y] = at(hash(k, 11, seed) * L, (hash(k, 12, seed) - 0.5) * Wd, Hc * 0.5 + hash(k, 13, seed) * Hc * 0.7); R(x, y, 1, 1, '#0a0606'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 뼈 무더기: 원뿔로 쌓인 뼈와 해골 ─────────
function bonepile(b: Building, theme: Theme) {
  const Hm = b.h;
  const cv = canvasFor(b, Hm + 8, 12);
  const { g, P, R, line, finish } = cv;
  const { i0, j0, w, d } = b;
  const seed = i0 * 29 + j0 * 83;
  const ci = i0 + w / 2, cj = j0 + d / 2, rad = Math.min(w, d) / 2 * 0.95;
  const items: { x: number; y: number; z: number; a: number; l: number; sk: boolean }[] = [];
  for (let n = 0; n < 260 * w * d / 4; n++) {
    const rr = Math.sqrt(hash(n, 1, seed)) * rad, a = hash(n, 2, seed) * Math.PI * 2;
    const surf = Hm * Math.pow(1 - rr / rad, 0.85);
    const z = surf * (0.7 + hash(n, 3, seed) * 0.3);
    items.push({ x: ci + Math.cos(a) * rr, y: cj + Math.sin(a) * rr, z, a: hash(n, 4, seed) * Math.PI, l: 3 + hash(n, 5, seed) * 5, sk: hash(n, 6, seed) < 0.12 });
  }
  // 뒤에서 앞으로 (화면 아래로 갈수록 나중)
  items.sort((p, q) => (p.x + p.y) * 16 - p.z - ((q.x + q.y) * 16 - q.z));
  { const [x, y] = P(ci, cj, 0); g.fillStyle = theme === 'market' ? '#3a0606' : '#1a120e'; g.beginPath(); g.ellipse(x, y, rad * 34, rad * 17, 0, 0, Math.PI * 2); g.fill(); }
  for (const it of items) {
    const [x, y] = P(it.x, it.y, it.z);
    if (it.sk) { skull(cv, x, y, 1, hash(Math.round(x), 7, seed) < 0.1); continue; }
    const dx = Math.cos(it.a) * it.l, dy = Math.sin(it.a) * it.l * 0.5;
    const kind = hash(Math.round(x * 3), Math.round(y * 5), seed);
    if (kind < 0.06) { // 갈비 한 짝 (휘어진 살 넷)
      for (let r2 = 0; r2 < 4; r2++) { g.strokeStyle = r2 % 2 ? BONE2 : BONE; g.lineWidth = 1; g.beginPath(); g.arc(x, y + r2 * 2, 4 - r2 * 0.4, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
      R(x - 0.5, y - 4, 1, 9, BONE3); continue;
    }
    line([x - dx, y - dy + 0.6], [x + dx, y + dy + 0.6], 2, BONE3); // 아래 그늘
    line([x - dx, y - dy], [x + dx, y + dy], 2, hash(Math.round(x), Math.round(y), seed) < 0.5 ? BONE2 : BONE);
    line([x - dx, y - dy - 0.6], [x + dx, y + dy - 0.6], 1, BONE);
    for (const sg of [-1, 1]) { R(x + sg * dx - 1.5, y + sg * dy - 1, 3, 2, BONE); R(x + sg * dx - 1.5, y + sg * dy + 1, 3, 1, BONE3); R(x + sg * dx - 0.5, y + sg * dy - 1, 1, 1, BONE2); } // 마디 (가운데 홈)
  }
  // 꼭대기: 뿔 달린 짐승 해골 하나와 큰 해골 (눈 속 불씨)
  { const [x, y] = P(ci - 0.5, cj + 0.3, Hm * 0.7); beastSkull(cv, x, y, 1.3, hash(1, 9, seed) < 0.5 ? 1 : -1); }
  { const [x, y] = P(ci, cj, Hm + 2); skull(cv, x, y, 2, theme === 'forge' || theme === 'ash'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}


// ───────── 고깃간: 기둥 넷에 얹은 누더기 차양, 갈고리에 매단 고깃덩이, 피 밴 도마와 칼, 바닥의 핏물 ─────────
function butcher(b: Building, theme: Theme) {
  const Hw = b.h;
  const cv = canvasFor(b, Hw + 12, 14);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 37 + j0 * 91;
  const cloth = theme === 'swamp' ? ['#5a5a3a', '#4a4a2e'] : theme === 'market' ? ['#6a1a14', '#4a100c'] : ['#5a4a3a', '#463a2e'];
  // 바닥 핏물
  g.globalAlpha = 0.75; g.fillStyle = '#3a0606'; { const [x, y] = P(i0 + w / 2, j1 + 0.15, 0); g.beginPath(); g.ellipse(x, y, 20, 6, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  // 도마 상 (앞쪽): 두꺼운 나무 판 + 다리
  const tz = 15;
  for (const [x, y] of [[i0 + 0.1, j1 - 0.1], [i1 - 0.1, j1 - 0.1], [i1 - 0.1, j0 + 0.15]] as const) { const [sx, sy] = P(x, y, 0); R(sx - 1, sy - tz, 2, tz, '#2a1a10'); }
  poly([P(i0, j0 + 0.1, tz), P(i1, j0 + 0.1, tz), P(i1, j1, tz), P(i0, j1, tz)], '#6a4a30');
  poly([P(i0, j1, tz), P(i1, j1, tz), P(i1, j1, tz - 4), P(i0, j1, tz - 4)], '#4a3020');
  poly([P(i1, j0 + 0.1, tz), P(i1, j1, tz), P(i1, j1, tz - 4), P(i1, j0 + 0.1, tz - 4)], '#3a2418');
  // 도마 위: 고깃덩이·갈비·칼
  for (let k = 0; k < 3; k++) {
    const [x, y] = P(i0 + 0.35 + k * (w - 0.6) / 2, j0 + d * 0.55, tz);
    g.fillStyle = '#8a2a22'; g.beginPath(); g.ellipse(x, y - 2, 6, 3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c84a3a'; g.beginPath(); g.ellipse(x - 1, y - 3, 3.5, 1.6, 0, 0, Math.PI * 2); g.fill();
    R(x - 3, y - 3, 6, 1, '#e8d8c0');
  }
  { const [x, y] = P(i1 - 0.4, j1 - 0.2, tz); line([x - 8, y - 1], [x + 2, y - 4], 2, '#9aa0a8'); R(x + 2, y - 5, 3, 2, '#2a1a10'); }
  { const [x, y] = P(i0 + 0.45, j1 - 0.35, tz); R(x - 4, y - 5, 8, 5, '#5a3a22'); R(x - 4, y - 6, 8, 1, '#8a6a42'); R(x + 3, y - 5, 1, 5, '#3a2416'); R(x - 1, y - 12, 5, 6, '#9aa0a8'); R(x - 1, y - 12, 5, 1, '#d0d4da'); R(x + 3, y - 15, 1, 4, '#3a2416'); R(x - 2, y - 3, 3, 1, '#7a0a0a'); } // 도마 덩이에 박힌 큰 칼
  for (let k = 0; k < 5; k++) { const [x, y] = P(i0 + 0.2 + k * 0.18, j1 - 0.05, tz - 2); g.fillStyle = k % 2 ? '#8a3a2a' : '#7a2a1e'; g.beginPath(); g.ellipse(x, y + 1 + (k % 2), 2, 1.6, 0, 0, Math.PI * 2); g.fill(); } // 판 끝에 늘어뜨린 순대
  // 차양 기둥 넷
  const top = Hw;
  const jm = j0 + Math.max(0.6, d * 0.5); // 46차: 차양은 뒤 절반만 — 앞 가로대에 매단 고기와 도마 위가 보이게
  for (const [x, y] of [[i0, jm], [i1, jm], [i1, j0], [i0, j0]] as const) { const [sx, sy] = P(x, y, 0); R(sx - 1, sy - top, 2, top, x === i0 && y === j0 ? '#1e140c' : '#3a2618'); }
  // 누더기 차양 (구멍 난 천, 처진 가장자리)
  const ov = 0.12;
  const roof = [P(i0 - ov, j0 - ov, top + 2), P(i1 + ov, j0 - ov, top + 2), P(i1 + ov, jm + ov, top - 3), P(i0 - ov, jm + ov, top - 3)];
  poly(roof, cloth[0]);
  for (let k = 0; k < 14; k++) { const [x, y] = P(i0 + hash(k, 1, seed) * w, j0 + hash(k, 2, seed) * (jm - j0), top); R(x, y, 2 + Math.floor(hash(k, 7, seed) * 3), 1, k % 3 ? cloth[1] : '#2a1a10'); }
  for (let k = 0; k <= w * 6; k++) { const [x, y] = P(i0 - ov + k / 6, jm + ov, top - 3); R(x, y, 1, 2 + (k % 3) + (hash(k, 9, seed) < 0.2 ? 4 : 0), cloth[1]); }
  for (let k = 0; k <= (jm - j0) * 6; k++) { const [x, y] = P(i1 + ov, jm + ov - k / 6, top - 3); R(x, y, 1, 2 + (k % 2), shade(cloth[1], 0.8)); }
  // 가로대와 갈고리에 매단 고기 (뒤쪽 가로대)
  line(P(i0, jm, top - 4), P(i1, jm, top - 4), 2, '#2a1a10');
  for (let k = 0; k < Math.max(2, w * 2); k++) {
    const [x, y] = P(i0 + 0.25 + k * ((w - 0.5) / Math.max(1, w * 2 - 1)), jm, top - 4);
    R(x, y, 1, 4, '#8a8680');
    const big = hash(k, 3, seed) < 0.4;
    R(x - 1, y + 3, 3, 1, '#8a8680'); R(x + 1, y + 4, 1, 2, '#8a8680'); // 갈고리
    if (big) { // 갈비짝 (기름 · 갈비 마디 · 등뼈)
      g.fillStyle = '#7a1e18'; g.fillRect(Math.round(x) - 4, Math.round(y) + 5, 8, 16);
      R(x + 2, y + 5, 2, 16, '#5a1410'); R(x - 4, y + 5, 8, 2, '#e8d0b8');
      for (let r2 = 0; r2 < 5; r2++) { R(x - 4, y + 8 + r2 * 3, 7, 1, '#e8d8c0'); R(x + 2, y + 8 + r2 * 3, 1, 1, '#b8a890'); }
      R(x - 4, y + 5, 2, 16, '#a83a2a'); R(x - 3, y + 7, 1, 10, '#c84a3a');
    } else { // 넓적다리 (껍질 · 기름 · 뼈 끝)
      g.fillStyle = hash(k, 4, seed) < 0.5 ? '#8a2a22' : '#6a1a16'; g.beginPath(); g.ellipse(x + 0.5, y + 12, 3.5, 7, 0, 0, Math.PI * 2); g.fill();
      R(x - 2, y + 9, 2, 5, '#c84a3a'); R(x + 2, y + 9, 1, 6, '#4a0e0c'); R(x - 1, y + 7, 3, 1, '#e8d0b8'); R(x - 1, y + 5, 2, 3, '#e8d8c0'); R(x - 2, y + 4, 4, 1, '#f0e8d4');
    }
    if (hash(k, 5, seed) < 0.6) R(x, y + 20, 1, 3 + Math.floor(hash(k, 6, seed) * 5), '#5a0606'); // 떨어지는 핏방울
  }
  // 파리
  for (let k = 0; k < 8; k++) { const [x, y] = P(i0 + hash(k, 11, seed) * w, j0 + hash(k, 12, seed) * d, tz + 4 + hash(k, 13, seed) * 16); R(x, y, 1, 1, '#0a0606'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 잡동사니 좌판: 궤짝 위 널판, 기운 천막, 쌓인 해골 잔·녹슨 쇠붙이·누더기·항아리 ─────────
// ───────── 31차: 장사마다 다른 좌판 — 물장수(나무 가판 · 물통) · 장사꾼(선반 달린 나무 가판 · 줄무늬 차양) · 넝마주이(리어카) · 약장수(보자기 씌운 탁자) · 무기상(나무 거치대) ─────────
function boxOn(cv: Cv, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, top: string, left: string, right: string) {
  const { P, poly } = cv;
  poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], right);
  poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], left);
  poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top);
}
const WOOD = ['#8a6440', '#6a4a2e', '#4e3420'] as const;
function plank(cv: Cv, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) {
  boxOn(cv, x0, y0, x1, y1, z0, z1, WOOD[0], WOOD[1], WOOD[2]);
  const { P, line } = cv;
  for (let z = z0 + 3; z < z1 - 1; z += 3) line(P(x0, y1, z), P(x1, y1, z), 1, '#3a2616'); // 널판 결
}
/** 46차 좌판 물건 하나 (화면 x, y = 물건 밑 가운데). 빛 · 그늘 · 테를 한 점씩 넣는다
 *  0 병 · 1 항아리 · 2 작은 궤짝 · 3 천 두루마리 · 4 자루 · 5 해골 잔과 초 · 6 노전 무더기 · 7 초 묶음 · 8 눈알 사발 · 9 말린 풀 · 10 구슬 꿰미 · 11 놋 등잔 · 12 쥐포(말린 박쥐) */
function ware(cv: Cv, x: number, y: number, t: number, c: string) {
  const { R, line } = cv;
  x = Math.round(x); y = Math.round(y);
  switch (t % 13) {
    case 0: R(x - 1, y - 6, 3, 6, c); R(x + 1, y - 6, 1, 6, shade(c, 0.65)); R(x - 1, y - 5, 1, 3, shade(c, 1.6)); R(x, y - 8, 1, 2, shade(c, 0.8)); R(x, y - 9, 1, 1, '#8a6a3a'); R(x - 1, y - 3, 3, 1, '#e8dcc0'); break;
    case 1: R(x - 3, y - 5, 6, 5, c); R(x - 2, y - 6, 4, 1, c); R(x + 1, y - 5, 2, 5, shade(c, 0.72)); R(x - 2, y - 4, 1, 2, shade(c, 1.35)); R(x - 2, y - 7, 4, 1, shade(c, 0.55)); R(x - 3, y - 3, 6, 1, '#c8a860'); break;
    case 2: R(x - 3, y - 4, 6, 4, '#7a5a3a'); R(x - 3, y - 5, 6, 1, '#9a7a52'); R(x + 2, y - 4, 1, 4, '#4e3420'); R(x - 1, y - 5, 1, 5, '#3a2616'); R(x - 3, y - 2, 5, 1, '#5a3e26'); break;
    case 3: R(x - 4, y - 3, 8, 3, c); R(x - 4, y - 3, 8, 1, shade(c, 1.3)); R(x - 2, y - 3, 1, 3, shade(c, 0.65)); R(x + 1, y - 3, 1, 3, shade(c, 0.65)); R(x + 4, y - 3, 1, 3, shade(c, 1.45)); R(x + 4, y - 2, 1, 1, shade(c, 0.5)); break;
    case 4: R(x - 3, y - 4, 6, 4, '#9a8a62'); R(x - 2, y - 5, 4, 1, '#9a8a62'); R(x + 1, y - 4, 2, 4, '#7a6a4a'); R(x - 1, y - 6, 2, 1, '#5a4a2a'); R(x - 1, y - 7, 2, 1, '#b8a87a'); R(x - 2, y - 3, 1, 1, '#b8a87a'); R(x + 3, y - 1, 1, 1, c); break;
    case 5: skull(cv, x, y - 3, 1); R(x, y - 8, 1, 3, '#e8dcc0'); R(x, y - 9, 1, 1, '#ffc24a'); break;
    case 6: R(x - 3, y - 2, 6, 2, '#a8822a'); R(x - 2, y - 3, 5, 1, '#c9a23e'); R(x - 1, y - 4, 3, 1, '#e8c86a'); R(x + 2, y - 1, 1, 1, '#6a4a12'); R(x - 3, y - 1, 1, 1, '#e8c86a'); break;
    case 7: for (const [dx, h] of [[-2, 3], [0, 5], [2, 4]]) { R(x + dx, y - h, 1, h, '#e8dcc0'); R(x + dx, y - h - 1, 1, 1, '#ffb04a'); } R(x - 2, y - 1, 5, 1, '#c8b896'); break;
    case 8: R(x - 3, y - 2, 6, 2, '#6a5a4a'); R(x - 2, y, 4, 1, '#4a3a2a'); for (const [dx, dy, iris] of [[-2, -4, '#3a6aa8'], [0, -4, '#a8281e'], [-1, -5, '#2a6a3a']] as const) { R(x + dx, y + dy, 2, 2, '#f0ece4'); R(x + dx + 1, y + dy + 1, 1, 1, iris); } break;
    case 9: line([x - 3, y], [x + 3, y - 3], 2, '#4a6a2a'); R(x - 1, y - 2, 2, 2, '#c8a860'); R(x + 2, y - 4, 2, 1, '#6a8a3a'); R(x + 3, y - 3, 1, 1, '#8aa84a'); break;
    case 10: for (let k = 0; k < 6; k++) R(x - 3 + k, y - 1 - Math.round(Math.sin((k / 5) * Math.PI) * 2), 1, 1, ['#c8281e', '#e8c86a', '#3a6aa8', '#e8e4dc', '#8a4a8a', '#4a8a4a'][k]); break;
    case 11: R(x - 1, y - 5, 3, 4, '#c9a23e'); R(x, y - 4, 1, 2, '#ffd07a'); R(x - 1, y - 6, 3, 1, '#8a6a1a'); R(x - 2, y - 1, 5, 1, '#8a6a1a'); R(x + 1, y - 5, 1, 4, '#a8822a'); break;
    default: R(x - 2, y - 3, 5, 2, '#5a4a40'); R(x - 3, y - 4, 2, 1, '#4a3a34'); R(x + 2, y - 4, 2, 1, '#4a3a34'); R(x - 1, y - 4, 1, 1, '#ff3a1a'); R(x + 1, y - 2, 1, 1, '#2a1e1a'); break;
  }
}
/** 처마 끈에 매단 것 (x, y = 끈 끝) — 0 박 바가지 · 1 말린 박쥐 · 2 마늘 꿰미 · 3 작은 해골 · 4 풀 다발 */
function hang(cv: Cv, x: number, y: number, t: number) {
  const { R } = cv;
  x = Math.round(x); y = Math.round(y);
  R(x, y, 1, 3, '#2a1a10');
  switch (t % 5) {
    case 0: R(x - 2, y + 3, 4, 4, '#c8a050'); R(x - 1, y + 2, 2, 1, '#a88038'); R(x + 1, y + 3, 1, 4, '#8a6a2a'); R(x - 1, y + 4, 1, 1, '#e8c878'); break;
    case 1: R(x - 1, y + 3, 2, 4, '#3a2e2a'); R(x - 4, y + 3, 3, 2, '#2a1e1a'); R(x + 1, y + 3, 3, 2, '#2a1e1a'); R(x - 4, y + 5, 1, 1, '#2a1e1a'); R(x + 3, y + 5, 1, 1, '#2a1e1a'); break;
    case 2: for (let k = 0; k < 3; k++) { R(x - 1, y + 3 + k * 2, 3, 2, '#e8e0cc'); R(x + 1, y + 3 + k * 2, 1, 2, '#c8b896'); } break;
    case 3: skull(cv, x, y + 5, 1); break;
    default: R(x - 1, y + 3, 3, 1, '#c8a860'); for (let k = -1; k <= 1; k++) R(x + k, y + 4, 1, 4 + (k & 1), k ? '#5a7a32' : '#6a8a3a'); break;
  }
}
/** 물장수: 나무 가판 위 항아리 · 뒤에 쇠테 두른 물통 둘 · 널빤지 지붕 · 물방울 간판 */
function stallWater(b: Building, cv: Cv) {
  const { g, P, R, line } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  for (const [x, y] of [[i0 + 0.35, j0 + 0.35], [i1 - 0.35, j0 + 0.35]] as const) {
    const [cx, cy] = P(x, y, 0);
    R(cx - 7, cy - 22, 14, 22, '#6a4a2e'); R(cx - 7, cy - 22, 3, 22, '#4e3420'); R(cx + 4, cy - 22, 3, 22, '#7a5a3a');
    for (const z of [5, 16]) R(cx - 7, cy - z - 2, 14, 2, '#3a3a40');
    g.fillStyle = '#4e3420'; g.beginPath(); g.ellipse(cx, cy - 22, 7, 3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a4a4a'; g.beginPath(); g.ellipse(cx, cy - 22, 5.5, 2, 0, 0, Math.PI * 2); g.fill(); // 흐린 물
  }
  plank(cv, i0 + 0.05, j0 + 0.55, i1 - 0.05, j1 - 0.02, 0, 14);
  for (let k = 0; k < w * 2 + d; k++) {
    const [x, y] = P(i0 + 0.3 + (k / (w * 2 + d)) * (w - 0.5), j0 + 0.55 + (j1 - j0 - 0.6) / 2, 14);
    g.fillStyle = k % 2 ? '#8a4a2a' : '#7a3a22'; g.beginPath(); g.ellipse(x, y - 4, 3.5, 4.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5a2a16'; g.beginPath(); g.ellipse(x + 1, y - 3, 2.5, 3.5, 0, -Math.PI / 2, Math.PI / 2); g.fill(); // 그늘 반쪽
    R(x - 2, y - 9, 4, 2, '#5a2a16'); R(x - 1, y - 6, 1, 2, '#c88a5a'); R(x - 2, y - 2, 4, 1, '#6a3a1e'); R(x - 1, y - 10, 2, 1, '#2a4a4a'); // 빛 · 띠 · 물 비침
    if (k % 3 === 0) R(x + 3, y - 1, 2, 1, '#2a4a5a'); // 흘린 물
  }
  { const [x, y] = P(i1 - 0.25, j1 - 0.3, 14); line([x - 6, y - 1], [x + 2, y - 6], 1.5, '#a8a49c'); g.fillStyle = '#8a8680'; g.beginPath(); g.ellipse(x + 3, y - 6, 2.5, 1.5, 0, 0, Math.PI * 2); g.fill(); } // 국자
  // 뒤쪽 반만 덮는 널빤지 차양 (앞의 항아리가 보이게)
  const hb = b.h + 6, hf = b.h, jm = j0 + Math.min(0.55, d * 0.45);
  for (const [x, y, hh] of [[i0, j0, hb], [i1, j0, hb]] as const) { const [sx, sy] = P(x, y, 0); R(sx - 1, sy - hh, 2, hh, '#3a2616'); }
  for (let k = 0; k < 5; k++) { const a = i0 - 0.1 + (k / 5) * (w + 0.2), bb = a + (w + 0.2) / 5; cv.poly([P(a, j0 - 0.1, hb + 1), P(bb, j0 - 0.1, hb + 1), P(bb, jm, hf - 1), P(a, jm, hf - 1)], k % 2 ? '#6a4a2e' : '#5a3e26'); }
  for (let k = 0; k < Math.max(2, w * 2); k++) { const [x, y] = P(i0 + 0.25 + k * ((w - 0.5) / Math.max(1, w * 2 - 1)), jm, hf - 1); if (Math.abs(x - P(i0 + w / 2, jm, 0)[0]) > 8) hang(cv, x, y, k % 2 ? 0 : 4); } // 처마에 매단 박 바가지 · 풀
  { const [x, y] = P(i0 + w / 2, jm, hf - 1); R(x - 5, y, 1, 4, '#2a1a10'); R(x + 4, y, 1, 4, '#2a1a10'); R(x - 6, y + 4, 12, 9, '#7a5a3a'); R(x - 6, y + 4, 12, 1, '#9a7a52'); g.fillStyle = '#4a8aa8'; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + 3, y + 10, x, y + 11); g.quadraticCurveTo(x - 3, y + 10, x, y + 6); g.fill(); }
}
/** 장사꾼: 나무 진열대(병 · 궤짝 · 천 두루마리) · 한쪽 끝에 선반 달린 높은 나무 가판 · 바랜 줄무늬 차양 (장사꾼은 진열대 뒤에 선다) */
function stallTrader(b: Building, cv: Cv) {
  const { P, R } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const long = w >= d;
  const goods = ['#c9a23e', '#3a5a7a', '#8a2a22', '#e8dcc0', '#4a6a3a', '#7a4a8a'];
  // 끝의 높은 선반 (긴 쪽의 오른쪽 끝 · 세로 좌판은 뒤쪽 끝)
  const sx0 = long ? i1 - 0.4 : i0, sy0 = j0, sx1 = i1, sy1 = long ? j1 : j0 + 0.4;
  boxOn(cv, sx0, sy0, sx1, sy1, 0, 34, WOOD[1], WOOD[2], '#3a2616');
  for (const z of [11, 21, 31]) {
    for (let k = 0; k < 3; k++) {
      const t = (k + 0.5) / 3;
      const [x, y] = long ? P(sx0, sy0 + t * (sy1 - sy0), z) : P(sx0 + t * (sx1 - sx0), sy1, z);
      const c = goods[(k * 3 + z) % goods.length];
      ware(cv, x, y, [0, 1, 11, 7, 0, 10, 1, 6, 0][(k * 3 + z) % 9], c);
    }
    cv.poly(long ? [P(sx0, sy0, z), P(sx0, sy1, z), P(sx0, sy1, z - 1.5), P(sx0, sy0, z - 1.5)] : [P(sx0, sy1, z), P(sx1, sy1, z), P(sx1, sy1, z - 1.5), P(sx0, sy1, z - 1.5)], '#a87a4e');
  }
  // 진열대
  const cx1 = long ? sx0 - 0.05 : i1 - 0.05, cy0 = long ? j0 + 0.15 : sy1 + 0.05;
  plank(cv, i0 + 0.05, cy0, cx1, j1 - 0.05, 0, 12);
  for (let k = 0; k < 14; k++) {
    const u = hash(k, 7, i0), v = hash(k, 8, j0);
    const [x, y] = P(i0 + 0.2 + u * (cx1 - i0 - 0.35), cy0 + 0.15 + v * (j1 - cy0 - 0.3), 12);
    const c = goods[k % goods.length];
    ware(cv, x, y, [3, 0, 2, 4, 6, 8, 3, 1, 9, 10, 5, 12][k % 12], c);
  }
  const hb = b.h + 6, hf = b.h - 2, jm = j0 + Math.max(0.5, d * 0.45); // 46차: 차양은 뒤 절반만 (진열대 위 물건이 보이게)
  for (const [x, y, hh] of [[i0, jm, hf], [i1, jm, hf], [i0, j0, hb]] as const) { const [px, py] = P(x, y, 0); R(px - 1, py - hh, 2, hh, '#3a2616'); }
  const nS = 6;
  for (let k = 0; k < nS; k++) { const a = i0 - 0.1 + (k / nS) * (w + 0.2), bb = a + (w + 0.2) / nS; cv.poly([P(a, j0 - 0.05, hb), P(bb, j0 - 0.05, hb), P(bb, jm + 0.1, hf - 1), P(a, jm + 0.1, hf - 1)], k % 2 ? '#8a2a22' : '#c8b896'); }
  for (let k = 0; k <= (w + 0.2) * 6; k++) { const [x, y] = P(i0 - 0.1 + k / 6, jm + 0.1, hf - 1); R(x, y, 2, 2 + (k % 2), k % 2 ? '#8a2a22' : '#c8b896'); }
  for (let k = 0; k < w * 2 - 1; k++) { const [x, y] = P(i0 + 0.4 + k * 0.5, jm + 0.08, hf - 3); hang(cv, x, y, [2, 1, 4, 0][k % 4]); } // 차양 끝에 매단 마늘 꿰미 · 말린 박쥐 · 풀 다발
}
/** 넝마주이: 리어카 — 큰 바퀴 둘 · 앞으로 뻗은 손잡이 · 짐칸에 수북한 고물(녹슨 쇠 · 뼈 · 누더기 · 부러진 우산 · 깡통) */
function stallCart(b: Building, cv: Cv) {
  const { g, P, R, line } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const long = w >= d;
  const x0 = i0 + 0.1, y0 = j0 + 0.15, x1 = i1 - (long ? 0.45 : 0.15), y1 = j1 - (long ? 0.15 : 0.45);
  // 손잡이 (짐칸 끝에서 땅으로)
  for (const off of [0.15, 0.75]) {
    if (long) line(P(x1, y0 + off * (y1 - y0) + 0.05, 12), P(i1 + 0.1, y0 + off * (y1 - y0) + 0.05, 3), 2, '#5a4028');
    else line(P(x0 + off * (x1 - x0) + 0.05, y1, 12), P(x0 + off * (x1 - x0) + 0.05, j1 + 0.1, 3), 2, '#5a4028');
  }
  // 고물 더미 (짐칸 위로 봉긋)
  const junk = ['#6a6660', '#8a4a2a', '#5a5448', '#7a6a4a', '#3a3a40', '#9a8a62', '#a83a22'];
  for (let k = 0; k < 26; k++) {
    const u = hash(k, 1, i0), v = hash(k, 2, j0), hgt = 14 + (1 - Math.abs(u - 0.5) * 2) * (1 - Math.abs(v - 0.5) * 2) * 16;
    const [x, y] = P(x0 + 0.1 + u * (x1 - x0 - 0.2), y0 + 0.1 + v * (y1 - y0 - 0.2), hgt);
    const c = junk[Math.floor(hash(k, 3, i0 + j0) * junk.length)];
    const t = k % 6;
    if (t === 0) skull(cv, x, y - 2, 1);
    else if (t === 1) line([x - 5, y], [x + 4, y - 4], 1.5, '#7a7670');
    else if (t === 2) { g.strokeStyle = '#3a3a40'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 3, 4, 0, Math.PI * 2); g.stroke(); } // 바퀴테
    else if (t === 3) { R(x - 2, y - 5, 4, 5, '#8a8680'); R(x - 2, y - 5, 4, 1, '#aaa6a0'); } // 깡통
    else { g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 2, 4 + (k % 3), 2.5, 0, 0, Math.PI * 2); g.fill(); }
  }
  { const [x, y] = P(x0 + 0.3, y0 + 0.3, 28); line([x, y], [x + 7, y - 9], 1, '#2a2a2e'); g.fillStyle = '#1e1e24'; g.beginPath(); g.moveTo(x + 7, y - 9); g.lineTo(x + 1, y - 13); g.lineTo(x + 13, y - 11); g.fill(); } // 부러진 우산
  // 짐칸 옆판 (앞 · 오른쪽)
  boxOn(cv, x0, y0, x1, y1, 8, 15, '#00000000', WOOD[1], WOOD[2]);
  cv.poly([P(x0, y1, 15), P(x1, y1, 15), P(x1, y1, 14), P(x0, y1, 14)], WOOD[0]);
  // 바퀴 (보이는 쪽)
  const [wx, wy] = long ? P(x0 + (x1 - x0) / 2, y1 + 0.02, 8) : P(x1 + 0.02, y0 + (y1 - y0) / 2, 8);
  g.fillStyle = '#1e1a16'; g.beginPath(); g.ellipse(wx, wy, 9, 9, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#3a3430'; g.beginPath(); g.ellipse(wx, wy, 6.5, 6.5, 0, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; line([wx, wy], [wx + Math.cos(a) * 6, wy + Math.sin(a) * 6], 1, '#6a6660'); }
  R(wx - 1, wy - 1, 3, 3, '#8a8680');
}
/** 약장수: 쪽빛 보자기(흰 매듭 무늬 · 붉은 테)를 씌운 탁자 — 약병 · 말린 풀 묶음 · 약사발 · 보자기에 싼 약첩 */
function stallCloth(b: Building, cv: Cv) {
  const { g, P, R, line, poly } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const tz = 14, x0 = i0 + 0.08, y0 = j0 + 0.2, x1 = i1 - 0.08, y1 = j1 - 0.05;
  const BLUE = '#26345e', BLUE_D = '#1a2444', BLUE_L = '#34467a';
  poly([P(x1, y0, 2), P(x1, y1, 2), P(x1, y1, tz), P(x1, y0, tz)], BLUE_D);
  poly([P(x0, y1, 2), P(x1, y1, 2), P(x1, y1, tz), P(x0, y1, tz)], BLUE);
  poly([P(x0, y0, tz), P(x1, y0, tz), P(x1, y1, tz), P(x0, y1, tz)], BLUE_L);
  // 늘어진 단의 붉은 테 · 흰 매듭 무늬 · 모서리 매듭
  poly([P(x0, y1, 2), P(x1, y1, 2), P(x1, y1, 4), P(x0, y1, 4)], '#a8281e');
  poly([P(x1, y0, 2), P(x1, y1, 2), P(x1, y1, 4), P(x1, y0, 4)], '#7a1a14');
  for (let k = 0; k < (x1 - x0) * 4; k++) { const [x, y] = P(x0 + 0.15 + k * 0.25, y1, 9); R(x - 1, y - 1, 3, 1, '#e8e4dc'); R(x, y - 2, 1, 3, '#e8e4dc'); }
  for (const [x, y] of [[x0, y1], [x1, y1]] as const) { const [cx, cy] = P(x, y, 3); g.fillStyle = BLUE_D; g.beginPath(); g.ellipse(cx, cy + 1, 3, 2, 0, 0, Math.PI * 2); g.fill(); R(cx - 1, cy + 2, 2, 3, BLUE_D); }
  // 위에 늘어놓은 약
  const liq = ['#6a9a3a', '#a8281e', '#c9a23e', '#5a7aa8', '#8a4a8a'];
  for (let k = 0; k < Math.round((x1 - x0) * (y1 - y0) * 9); k++) {
    const u = hash(k, 5, i0), v = hash(k, 6, j0);
    const [x, y] = P(x0 + 0.15 + u * (x1 - x0 - 0.3), y0 + 0.15 + v * (y1 - y0 - 0.3), tz);
    const t = k % 6;
    if (t === 0 || t === 4) ware(cv, x, y, 0, liq[k % liq.length]); // 약병
    else if (t === 1) ware(cv, x, y, 9, '#4a6a2a'); // 말린 풀
    else if (t === 2) { g.fillStyle = '#8a8274'; g.beginPath(); g.ellipse(x, y - 1, 4, 2, 0, 0, Math.PI * 2); g.fill(); R(x - 2, y - 2, 4, 1, '#3a5a2a'); line([x + 1, y - 2], [x + 4, y - 6], 1, '#6a6458'); } // 약사발 (빻은 풀)
    else if (t === 5) ware(cv, x, y, 8, '#6a5a4a'); // 눈알 사발
    else { R(x - 3, y - 3, 6, 3, '#c8a860'); R(x - 3, y - 3, 6, 1, '#e0c480'); R(x - 1, y - 5, 2, 2, '#a8281e'); R(x + 2, y - 3, 1, 3, '#a8904a'); } // 약첩
  }
}
/** 무기상: 낮은 나무 진열대(화살 묶음 · 쇠뇌) · 한쪽 끝에 나무 거치대(걸어 둔 활 · 기대 놓은 창 · 화살통) */
function stallArms(b: Building, cv: Cv) {
  const { g, P, R, line } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const long = w >= d;
  // 진열대
  plank(cv, i0 + 0.05, j0 + 0.15, i1 - 0.05, j1 - 0.05, 0, 9);
  const L = long ? w : d;
  for (let k = 0; k < L + 1; k++) { const t = (k + 0.5) / (L + 1); const [x, y] = long ? P(i0 + 0.2 + t * (w - 0.6), j0 + 0.5, 9) : P(i0 + 0.5, j0 + 0.2 + t * (d - 0.6), 9); for (let n = 0; n < 4; n++) line([x - 5, y - n], [x + 5, y - 2 - n], 1, '#c8b48a'); R(x - 1, y - 4, 2, 4, '#3a2616'); } // 화살 묶음
  { const [x, y] = P(i1 - 0.35, j1 - 0.3, 9); line([x - 6, y - 2], [x + 4, y - 4], 2, '#4e3420'); line([x - 2, y - 7], [x + 1, y + 2], 1.5, '#8a8680'); } // 쇠뇌
  { const [x, y] = P(i0 + (long ? w * 0.55 : 0.6), j1 - (long ? 0.3 : d * 0.45), 9); R(x - 3, y - 4, 6, 4, '#6a6e76'); R(x - 2, y - 5, 4, 1, '#8a8e96'); R(x - 3, y - 2, 6, 1, '#3a3e46'); R(x - 1, y - 3, 1, 1, '#1a1a1e'); R(x + 1, y - 3, 1, 1, '#1a1a1e'); R(x + 2, y - 4, 1, 2, '#a8acb4'); } // 녹슨 투구
  { const [x, y] = P(i0 + (long ? w * 0.3 : 0.45), j1 - (long ? 0.25 : d * 0.7), 9); line([x - 6, y], [x + 5, y - 3], 1.5, '#b8bec6'); R(x - 8, y, 3, 1, '#5a3a22'); R(x - 6, y - 2, 1, 4, '#8a6a2a'); R(x + 3, y - 3, 1, 1, '#e8ecf0'); } // 칼 한 자루
  // 끝의 거치대 (긴 좌판은 왼쪽 끝을 가로질러 · 세로 좌판은 뒤쪽 끝)
  const A = long ? P(i0 + 0.12, j0 + 0.05, 0) : P(i0 + 0.05, j0 + 0.12, 0), B = long ? P(i0 + 0.12, j1 - 0.05, 0) : P(i1 - 0.05, j0 + 0.12, 0);
  const up = (p: number[], z: number) => [p[0], p[1] - z] as [number, number];
  for (const p of [A, B]) line(up(p, 0), up(p, 44), 2, '#4e3420');
  for (const z of [40, 26]) line(up(A, z), up(B, z), 2, '#6a4a2e');
  for (let k = 0; k < 4; k++) {
    const t = 0.15 + k * 0.24, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t;
    if (k % 2 === 0) { g.strokeStyle = '#7a5a32'; g.lineWidth = 2; g.beginPath(); g.arc(x - 2, y - 30, 9, -Math.PI / 2.2, Math.PI / 2.2); g.stroke(); line([x - 2, y - 38], [x - 2, y - 22], 1, '#d8d0c0'); }
    else { line([x, y], [x + 3, y - 50], 1.5, '#5a4028'); g.fillStyle = '#a8aeb6'; g.beginPath(); g.moveTo(x + 3, y - 56); g.lineTo(x + 1, y - 49); g.lineTo(x + 5, y - 49); g.fill(); }
  }
  { const x = B[0], y = B[1]; R(x - 3, y - 20, 5, 13, '#5a3a22'); for (let k = 0; k < 3; k++) R(x - 2 + k * 1.5, y - 23, 1, 4, k === 1 ? '#c8281e' : '#e8e0d0'); } // 화살통
}

/** 61차 후속: 클라비스의 열쇠 노점 — 쇠테 두른 낮은 궤짝 진열대(자물쇠 · 열쇠 꾸러미 · 작은 금고) + 뒤에 세운 검은 널판(못에 건 열쇠 수십 개 · 사슬에 꿴 자물쇠) + 꼭대기의 큰 열쇠 간판 · 녹슨 등잔 */
function stallKeys(b: Building, cv: Cv) {
  const { g, P, R, line, poly } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const IRON = ['#4a4e56', '#33363c', '#24262b'] as const, BRASS = '#c9a23e', BRASS_D = '#8a6a1e', BRASS_L = '#ecd27a', RUST = '#7a3a1e';
  const key = (x: number, y: number, len: number, c: string, rot = 0) => {
    // 고리(동그란 머리) · 대 · 이빨 둘 — rot: 0 아래로 늘어뜨림 · 1 눕힘
    x = Math.round(x); y = Math.round(y);
    const dk = shade(c, 0.6), lt = shade(c, 1.35);
    if (!rot) {
      g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y + 2, 2.2, 0, Math.PI * 2); g.stroke();
      R(x, y + 4, 1, len, c); R(x + 1, y + 4, 1, len, dk);
      R(x + 1, y + 3 + len - 2, 2, 1, c); R(x + 1, y + 3 + len, 3, 1, c); R(x - 1, y + 1, 1, 1, lt);
    } else {
      g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.arc(x - len / 2 - 2, y, 2.2, 0, Math.PI * 2); g.stroke();
      R(x - len / 2, y, len, 1, c); R(x - len / 2, y + 1, len, 1, dk);
      R(x + len / 2 - 3, y + 1, 1, 2, c); R(x + len / 2 - 1, y + 1, 1, 3, c); R(x - len / 2 - 3, y - 1, 1, 1, lt);
    }
  };
  const padlock = (x: number, y: number, c: string, open = false) => {
    x = Math.round(x); y = Math.round(y);
    g.strokeStyle = '#8a8e96'; g.lineWidth = 1.4; g.beginPath(); open ? g.arc(x + 1, y - 5, 2.4, Math.PI, Math.PI * 1.9) : g.arc(x, y - 5, 2.4, Math.PI, 0); g.stroke();
    R(x - 3, y - 5, 6, 5, c); R(x - 3, y - 5, 6, 1, shade(c, 1.4)); R(x + 2, y - 4, 1, 4, shade(c, 0.6)); R(x - 1, y - 3, 1, 2, '#141210');
  };
  // ① 뒤에 세운 검은 널판 (못에 건 열쇠) — 긴 쪽 뒤 가장자리를 따라
  const bz0 = 10, bz1 = 46;
  poly([P(i0 + 0.05, j0 + 0.05, bz0), P(i1 - 0.05, j0 + 0.05, bz0), P(i1 - 0.05, j0 + 0.05, bz1), P(i0 + 0.05, j0 + 0.05, bz1)], '#241c18');
  poly([P(i1 - 0.05, j0 + 0.05, bz0), P(i1 - 0.05, j0 + 0.2, bz0), P(i1 - 0.05, j0 + 0.2, bz1), P(i1 - 0.05, j0 + 0.05, bz1)], '#161210');
  poly([P(i0 + 0.05, j0 + 0.05, bz1), P(i1 - 0.05, j0 + 0.05, bz1), P(i1 - 0.05, j0 + 0.2, bz1), P(i0 + 0.05, j0 + 0.2, bz1)], '#3a2e26');
  for (const z of [bz0 + 1, bz1 - 2]) line(P(i0 + 0.05, j0 + 0.2, z), P(i1 - 0.05, j0 + 0.2, z), 1.2, IRON[0]); // 쇠띠
  for (const [x, y] of [P(i0 + 0.08, j0 + 0.2, 0), P(i1 - 0.08, j0 + 0.2, 0)]) { R(x - 1, y - bz1 - 6, 3, bz1 + 6, IRON[1]); R(x - 1, y - bz1 - 6, 1, bz1 + 6, IRON[0]); } // 쇠기둥
  const cols = Math.max(5, Math.round(w * 4.5));
  for (let r = 0; r < 3; r++) for (let k = 0; k < cols; k++) {
    const u = (k + 0.5) / cols, z = bz1 - 5 - r * 11;
    const [x, y] = P(i0 + 0.15 + u * (w - 0.3), j0 + 0.2, z);
    R(x, y - 1, 1, 1, '#8a8680'); // 못
    const h0 = hash(k, r, i0 + j0), c = h0 < 0.45 ? BRASS : h0 < 0.75 ? '#9aa0a8' : h0 < 0.9 ? RUST : '#e8e0cc'; // 놋 · 쇠 · 녹 · 뼈 열쇠
    key(x, y, 4 + Math.floor(hash(k, r + 5, j0) * 4), c);
  }
  // 널판을 가로지른 사슬 + 꿴 자물쇠
  { const a = P(i0 + 0.12, j0 + 0.2, bz0 + 6), c = P(i1 - 0.12, j0 + 0.2, bz0 + 6);
    for (let k = 0; k <= 14; k++) { const t = k / 14, x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t + Math.sin(t * Math.PI) * 5; g.strokeStyle = k % 2 ? '#6a6e76' : '#8a8e96'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 1.6, 1, k % 2 ? 0 : Math.PI / 2, 0, Math.PI * 2); g.stroke(); }
    for (const t of [0.25, 0.55, 0.8]) { const x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t + Math.sin(t * Math.PI) * 5 + 7; padlock(x, y, t === 0.55 ? BRASS : '#5a5e66'); } }
  // ② 쇠테 두른 궤짝 진열대 (앞)
  boxOn(cv, i0 + 0.05, j0 + 0.3, i1 - 0.05, j1 - 0.05, 0, 13, '#5a4430', '#4a3624', '#33261a');
  for (const z of [2, 11]) { poly([P(i0 + 0.05, j1 - 0.05, z), P(i1 - 0.05, j1 - 0.05, z), P(i1 - 0.05, j1 - 0.05, z + 1.4), P(i0 + 0.05, j1 - 0.05, z + 1.4)], IRON[0]); poly([P(i1 - 0.05, j0 + 0.3, z), P(i1 - 0.05, j1 - 0.05, z), P(i1 - 0.05, j1 - 0.05, z + 1.4), P(i1 - 0.05, j0 + 0.3, z + 1.4)], IRON[1]); }
  for (let k = 0; k <= w * 2; k++) { const [x, y] = P(i0 + 0.1 + k * ((w - 0.2) / (w * 2)), j1 - 0.05, 7); R(x, y - 5, 1, 1, '#a8acb4'); R(x, y + 3, 1, 1, '#a8acb4'); } // 징
  { const [x, y] = P(i0 + w / 2, j1 - 0.05, 7); R(x - 2, y - 2, 4, 4, BRASS_D); R(x - 1, y - 1, 2, 2, '#141210'); R(x - 2, y - 2, 4, 1, BRASS_L); } // 궤짝 앞 열쇠 구멍
  // 진열대 위: 큰 자물쇠 · 열쇠 꾸러미(고리에 여럿) · 작은 금고 · 눕힌 열쇠
  const top = 13;
  for (let k = 0; k < Math.round(w * 5); k++) {
    const u = hash(k, 11, i0), v = hash(k, 12, j0);
    const [x, y] = P(i0 + 0.25 + u * (w - 0.5), j0 + 0.45 + v * (d - 0.65), top);
    const t2 = k % 5;
    if (t2 === 0) padlock(x, y, BRASS, k % 2 === 1);
    else if (t2 === 1) { g.strokeStyle = '#8a8e96'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y - 3, 3.5, 2, 0, 0, Math.PI * 2); g.stroke(); for (let q = 0; q < 4; q++) key(x - 3 + q * 2, y - 2, 3 + (q % 2), q % 2 ? BRASS : '#9aa0a8'); } // 열쇠 꾸러미
    else if (t2 === 2) { R(x - 4, y - 7, 8, 7, IRON[1]); R(x - 4, y - 7, 8, 1, IRON[0]); R(x + 3, y - 6, 1, 6, IRON[2]); g.strokeStyle = '#a8acb4'; g.lineWidth = 1; g.beginPath(); g.arc(x - 0.5, y - 3.5, 1.8, 0, Math.PI * 2); g.stroke(); R(x - 1, y - 4, 1, 1, BRASS_L); } // 작은 금고 (다이얼)
    else if (t2 === 3) key(x, y - 1, 7, BRASS, 1);
    else padlock(x, y, '#6a4a2a');
  }
  // ③ 꼭대기 간판: 큰 열쇠 (놋, 금빛 테두리) — 사슬 둘로 매달았다
  { const [x, y] = P(i0 + w / 2, j0 + 0.2, bz1 + 12);
    line([x - 9, y - 6], [x - 9, y + 2], 1, '#6a6e76'); line([x + 9, y - 6], [x + 9, y + 2], 1, '#6a6e76');
    g.strokeStyle = BRASS_D; g.lineWidth = 3.4; g.beginPath(); g.arc(x - 9, y + 5, 4, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = BRASS; g.lineWidth = 2; g.beginPath(); g.arc(x - 9, y + 5, 4, 0, Math.PI * 2); g.stroke();
    R(x - 5, y + 4, 16, 3, BRASS); R(x - 5, y + 6, 16, 1, BRASS_D); R(x - 5, y + 4, 16, 1, BRASS_L);
    R(x + 6, y + 7, 2, 4, BRASS); R(x + 9, y + 7, 2, 3, BRASS); R(x + 11, y + 7, 1, 2, BRASS_D); }
  // 녹슨 등잔 (널판 오른쪽 기둥에 걸었다) — 쇠창살 안 흐린 불
  { const [x, y] = P(i1 - 0.08, j0 + 0.2, bz1 - 4); line([x, y], [x + 5, y], 1, IRON[0]); R(x + 3, y + 1, 5, 7, IRON[2]); R(x + 4, y + 2, 3, 5, '#e89a3a'); R(x + 5, y + 3, 1, 2, '#ffe0a0'); R(x + 3, y + 1, 5, 1, IRON[0]); for (const dx of [3, 5, 7]) R(x + dx, y + 2, 1, 5, IRON[1]); }
}

function stall(b: Building, theme: Theme) {
  // 31차: 장사꾼이 정해진 좌판은 그 장사의 모양으로
  if (b.vend === 'water' || b.vend === 'trader' || b.vend === 'junk' || b.vend === 'medic' || b.vend === 'arms' || b.vend === 'clavis') {
    const cv = canvasFor(b, b.h + (b.vend === 'clavis' ? 46 : 26), 16);
    if (b.vend === 'clavis') stallKeys(b, cv); // 61차 후속: 열쇠 · 자물쇠 노점
    else if (b.vend === 'water') stallWater(b, cv);
    else if (b.vend === 'trader') stallTrader(b, cv);
    else if (b.vend === 'junk') stallCart(b, cv);
    else if (b.vend === 'medic') stallCloth(b, cv);
    else stallArms(b, cv);
    cv.finish();
    return { canvas: cv.c, x: cv.minX, y: cv.minY };
  }
  const Hw = b.h;
  const cv = canvasFor(b, Hw + 10, 14);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 53 + j0 * 29;
  const cloth = theme === 'swamp' ? ['#4e5a3a', '#3a4428', '#6a6a44'] : theme === 'market' ? ['#7a3a1a', '#5a2a12', '#8a1a14'] : ['#5e544a', '#4a423a', '#7a6a52'];
  const tz = 12;
  // 궤짝 둘 위의 널판
  for (const x of [i0 + 0.1, i1 - 0.45]) { poly([P(x, j1 - 0.05, 0), P(x + 0.35, j1 - 0.05, 0), P(x + 0.35, j1 - 0.05, tz - 2), P(x, j1 - 0.05, tz - 2)], '#5a4028'); line(P(x, j1 - 0.05, 2), P(x + 0.35, j1 - 0.05, tz - 4), 1, '#3a2818'); }
  poly([P(i0, j0 + 0.15, tz), P(i1, j0 + 0.15, tz), P(i1, j1, tz), P(i0, j1, tz)], '#7a5a3a');
  poly([P(i0, j1, tz), P(i1, j1, tz), P(i1, j1, tz - 2), P(i0, j1, tz - 2)], '#4a3424');
  // 팔 것들
  const goods = ['#ddd2b6', '#6a6660', '#8a4a2a', '#3a4a5a', '#a88a4a', '#5a1a14', '#c9a23e'];
  for (let k = 0; k < w * 5; k++) {
    const [x, y] = P(i0 + 0.12 + (k / (w * 5)) * (w - 0.2), j0 + 0.35 + hash(k, 1, seed) * (d - 0.5), tz);
    const t = Math.floor(hash(k, 2, seed) * 5);
    const c = goods[Math.floor(hash(k, 3, seed) * goods.length)];
    if (t === 2) { line([x - 4, y - 1], [x + 4, y - 3], 1.5, '#7a7670'); R(x - 1, y - 3, 2, 1, '#8a4a2a'); } // 녹슨 쇠 (녹 자국)
    else ware(cv, x, y, [5, 1, 0, 3, 7, 4, 6, 12][(t + k) % 8], c);
  }
  // 기운 천막: 뒤쪽 기둥 둘이 높고 앞은 낮다, 천은 기운 조각
  const hb = Hw, hf = Hw - 4, jm = j0 + Math.max(0.5, d * 0.45); // 46차: 기운 천막은 뒤 절반만 (널판 위 물건이 보이게)
  for (const [x, y, hh] of [[i0, j0, hb], [i1, j0, hb], [i0, jm, hf], [i1, jm, hf]] as const) { const [sx, sy] = P(x, y, 0); R(sx - 1, sy - hh, 2, hh, '#2e2014'); }
  const ov = 0.15;
  const nP = 4;
  for (let k = 0; k < nP; k++) {
    const a = i0 - ov + (k / nP) * (w + 2 * ov), bb = a + (w + 2 * ov) / nP;
    poly([P(a, j0 - ov, hb + 1), P(bb, j0 - ov, hb + 1), P(bb, jm + ov, hf - 2), P(a, jm + ov, hf - 2)], cloth[Math.floor(hash(k, 4, seed) * 3)]);
    const [sx, sy] = P(a + 0.1, j0 + 0.2, hb - 2); R(sx, sy, 3, 2, shade(cloth[Math.floor(hash(k, 4, seed) * 3)], 0.7)); // 기운 자국
  }
  for (let k = 0; k <= (w + 2 * ov) * 5; k++) { const [x, y] = P(i0 - ov + k / 5, jm + ov, hf - 2); R(x, y, 1, 1 + (k % 3), cloth[1]); }
  // 끈에 매단 물건 (앞 처마)
  for (let k = 0; k < w * 2; k++) { const [x, y] = P(i0 + 0.3 + k * 0.5, jm + ov * 0.6, hf - 2); hang(cv, x, y, [3, 1, 0, 2][k % 4]); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 불탄 건물: 지붕이 무너지고 창이 뚫린 숯 검정 벽, 위로 갈수록 부서진 윤곽, 그을음과 남은 불씨 ─────────
function burnt(b: Building, theme: Theme) {
  // 71차: 검은 격자처럼 보이던 그림을 다시 — 층마다 튀어나온 바닥판 · 창마다 안쪽 옆면과 창턱 · 창 위로 번진 그을음 · 허물어진 윗단의 벽 두께 ·
  // 안쪽 벽에 남은 층 바닥 턱 · 비스듬히 걸친 숯이 된 들보 · 불씨가 남은 창 몇 곳
  const Hw = b.h, PX = TW / 2, T = 0.16;
  const cv = canvasFor(b, Hw + 18, 10);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 71 + j0 * 13 + Hw;
  const WALL = theme === 'forge' ? '#4a3e38' : '#46403a';
  const LW = Math.round(w * PX), RWd = Math.round(d * PX);
  const floorH = 22, BAY = 16;
  const vn = (u: number, s: number, sp: number) => { const a = Math.floor(u / sp), t = u / sp - a, m = t * t * (3 - 2 * t); return hash(a, s, seed) * (1 - m) + hash(a + 1, s, seed) * m; };
  const step = (u: number, s: number, k: number) => Math.max(10, Math.round(Hw - Math.pow(vn(u, s, 22), 1.6) * Hw * k * 1.5 - vn(u, s + 7, 7) * 7 - (hash(Math.floor(u / 3), s + 2, seed) < 0.3 ? 2 : 0)));
  const hL = (u: number) => step(u, 1, 0.4), hR = (u: number) => step(u, 3, 0.5);
  /** 창 칸: 0 = 벽, 1 = 창(어둠), 2 = 불씨 남은 창, 3 = 숯이 된 창틀이 남은 창 */
  const bay = (face: number, u: number, story: number) => { if (u < 4 || u > (face ? RWd : LW) - 5) return 0; const h = hash(Math.floor(u / BAY), story, seed + face * 5); return h < 0.12 ? 0 : h < 0.2 ? 2 : h < 0.42 ? 3 : 1; };
  const wallPx = (face: number, u: number, z: number, top: number) => {
    const k = face ? 0.66 : 1, story = Math.floor(z / floorH), zz = z % floorH, cell = u % BAY, kind = bay(face, u, story);
    const inWin = kind && cell >= 4 && cell <= 11 && zz >= 7 && zz <= 17;
    if (zz <= 1 && z > 2) return shade('#6a625a', k * (0.9 + hash(u >> 2, story, seed + 9) * 0.15)); // 튀어나온 바닥판 끝
    if (zz === 2 && z > 2) return shade(WALL, k * 0.42); // 바닥판 밑 그늘
    if (inWin) {
      const jamb = face ? cell >= 10 : cell <= 5; // 보이는 안쪽 옆면 (왼쪽 면은 창 왼쪽, 오른쪽 면은 창 오른쪽)
      if (zz === 7) return shade('#5e564e', k); // 창턱
      if (jamb) return shade('#2e2824', k);
      if (kind === 3 && (cell === 7 || cell === 8 || zz === 12)) return '#24160e'; // 숯이 된 창틀
      if (kind === 2) return zz < 10 ? '#d8601a' : zz < 13 ? '#8a2a0e' : '#3a120a';
      return '#0a0807';
    }
    let f = 0.78 + hash(u >> 1, z >> 1, seed + face) * 0.3;
    // 그을음: 창 위로 위로 번진다
    const wt = story * floorH + 17, dz = z - wt, below = bay(face, u, story);
    if (below && dz > 0 && dz < 16 && cell >= 3 - (dz >> 2) && cell <= 12 + (dz >> 2)) f *= 0.3 + (dz / 16) * 0.6 + hash(u, z, seed) * 0.12;
    const prev = story > 0 ? bay(face, u, story - 1) : 0, dz2 = zz + floorH - 17;
    if (prev && zz < 6 && cell >= 2 && cell <= 13) f *= 0.4 + (dz2 / 16) * 0.5;
    if (z > top - 3) f *= 0.45; // 무너진 윗선은 숯
    if (z < 9 && hash(u >> 2, z >> 2, seed) < 0.35) return shade('#6a6660', 0.9 + hash(u, z, seed + 4) * 0.2); // 벽 밑 재
    return shade(WALL, k * f);
  };
  // ── 안쪽: 잿더미 바닥, 뒤쪽 두 벽 안쪽 면 (창 구멍 · 층 바닥 턱) ──
  poly([P(i0, j0, 0), P(i1, j0, 0), P(i1, j1, 0), P(i0, j1, 0)], '#1a1614');
  for (let k = 0; k < 14; k++) { const [x, y] = P(i0 + 0.3 + hash(k, 31, seed) * (w - 0.6), j0 + 0.3 + hash(k, 32, seed) * (d - 0.6), 0); ell(cv, x, y, 3 + hash(k, 33, seed) * 6, 2 + hash(k, 34, seed) * 2, k % 3 ? '#3a3632' : '#4e4a44'); if (k % 5 === 0) R(x, y - 1, 1, 1, '#ff6a1a'); }
  const inner = (face: number, u: number, z: number) => {
    const story = Math.floor(z / floorH), zz = z % floorH, cell = u % BAY;
    if (zz <= 2 && z > 3) return zz === 2 ? '#4e4842' : '#2a2522'; // 남은 층 바닥 턱
    if (bay(face + 2, u, story) && cell >= 4 && cell <= 11 && zz >= 7 && zz <= 17) return '#050403';
    return shade('#2a2522', (face ? 0.55 : 0.72) * (0.75 + hash(u >> 1, z >> 1, seed + 21 + face) * 0.35));
  };
  const topB = (u: number, s: number) => Math.round(Hw - 1 - Math.pow(vn(u, s, 30), 2.2) * Hw * 0.5 - vn(u, s + 9, 6) * 4);
  for (let k = 0; k < LW; k++) { const [sx, sy] = P(i0 + k / PX, j0 + T, 0), tz = topB(k, 41); for (let z = 0; z < tz; z++) R(sx, sy - z - 1, 1, 1, inner(0, k, z)); }
  for (let k = 0; k < RWd; k++) { const [sx, sy] = P(i0 + T, j1 - k / PX, 0), tz = topB(k, 42); for (let z = 0; z < tz; z++) R(sx, sy - z - 1, 1, 1, inner(1, k, z)); }
  for (let k = 0; k < LW; k++) { const x = i0 + k / PX, xn = x + 1 / PX, tz = topB(k, 41), tn = topB(k + 1, 41); poly([P(x, j0, tz), P(xn, j0, tz), P(xn, j0 + T, tz), P(x, j0 + T, tz)], '#3e3834'); if (tn < tz) poly([P(xn, j0, tn), P(xn, j0 + T, tn), P(xn, j0 + T, tz), P(xn, j0, tz)], '#262120'); }
  for (let k = 0; k < RWd; k++) { const y = j1 - k / PX, yn = y - 1 / PX, tz = topB(k, 42), tn = topB(k + 1, 42); poly([P(i0, y, tz), P(i0, yn, tz), P(i0 + T, yn, tz), P(i0 + T, y, tz)], '#363130'); if (tn > tz) poly([P(i0, yn, tz), P(i0 + T, yn, tz), P(i0 + T, yn, tn), P(i0, yn, tn)], '#2e2826'); }
  // 안에 쓰러진 들보
  for (let k = 0; k < 3; k++) { const x = i0 + 0.5 + hash(k, 35, seed) * (w - 1), y = j0 + 0.5 + hash(k, 36, seed) * (d - 1); line(P(x, y, 0), P(x + 0.8, y - 0.5, 14 + hash(k, 37, seed) * 20), 3, '#1e130c'); line(P(x, y, 1), P(x + 0.8, y - 0.5, 15 + hash(k, 37, seed) * 20), 1, '#4a2e1a'); }
  // ── 앞 두 벽: 윗면(벽 두께)과 끊긴 단면 먼저, 벽면은 그 위에 ──
  for (let k = 0; k < LW; k++) { const x = i0 + k / PX, tz = hL(k), xn = x + 1 / PX; poly([P(x, j1, tz), P(xn, j1, tz), P(xn, j1 - T, tz), P(x, j1 - T, tz)], shade('#5a524a', 0.85 + hash(k >> 2, 51, seed) * 0.2)); const tn = k + 1 < LW ? hL(k + 1) : tz; if (tn < tz) poly([P(xn, j1, tn), P(xn, j1 - T, tn), P(xn, j1 - T, tz), P(xn, j1, tz)], '#2e2824'); }
  for (let k = 0; k < RWd; k++) { const y = j1 - k / PX, tz = hR(k), yn = y - 1 / PX; poly([P(i1, y, tz), P(i1, yn, tz), P(i1 - T, yn, tz), P(i1 - T, y, tz)], shade('#4e4740', 0.85 + hash(k >> 2, 52, seed) * 0.2)); const tn = k + 1 < RWd ? hR(k + 1) : tz; if (tn > tz) poly([P(i1, yn, tz), P(i1 - T, yn, tz), P(i1 - T, yn, tn), P(i1, yn, tn)], '#3a342e'); }
  for (let k = 0; k < LW; k++) { const [sx, sy] = P(i0 + k / PX, j1, 0), top = hL(k); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, wallPx(0, k, z, top)); }
  for (let k = 0; k < RWd; k++) { const [sx, sy] = P(i1, j1 - k / PX, 0), top = hR(k); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, wallPx(1, k, z, top)); }
  // 벽 위로 삐져나온 숯 들보와 휜 철근
  for (let k = 0; k < Math.max(2, Math.round(w * 0.8)); k++) {
    const u = 6 + hash(k, 8, seed) * (LW - 12), tz = hL(u), x = i0 + u / PX;
    const tip = P(x + 0.35 + hash(k, 9, seed) * 0.4, j1 - 0.6 - hash(k, 10, seed) * 0.6, tz + 6 + hash(k, 11, seed) * 12);
    line(P(x, j1 - T / 2, tz - 2), tip, 3, '#1a110a'); line(P(x, j1 - T / 2, tz - 1), [tip[0], tip[1] + 1], 1, '#4e3220'); R(tip[0], tip[1], 1, 1, k % 2 ? '#ff7a2a' : '#5a3a24');
  }
  for (let k = 0; k < 5; k++) { const u = hash(k, 12, seed) * LW, [sx, sy] = P(i0 + u / PX, j1, hL(u)); line([sx, sy], [sx + (hash(k, 13, seed) - 0.5) * 8, sy - 4 - hash(k, 14, seed) * 6], 1, '#6a5446'); }
  // 불씨 남은 창 위의 붉은 빛 번짐
  for (let story = 0; story * floorH < Hw; story++) for (let bc = 0; bc * BAY < LW; bc++) {
    const u = bc * BAY + 8; if (bay(0, u, story) !== 2 || story * floorH + 18 > hL(u)) continue;
    const [sx, sy] = P(i0 + u / PX, j1, story * floorH + 19); R(sx - 3, sy - 2, 6, 1, '#7a2a10'); R(sx - 1, sy - 3, 2, 1, '#c8501a');
  }
  // 벽 밑 잔해 (입체 덩어리)
  const deb: [number, number, number, number][] = [];
  for (let k = 0; k < 6 + w * 2; k++) deb.push([i0 + hash(k, 14, seed) * w, j1 + 0.04 + hash(k, 15, seed) * 0.22, 0.08 + hash(k, 16, seed) * 0.12, 3 + hash(k, 17, seed) * 5]);
  for (let k = 0; k < 3 + d; k++) deb.push([i1 + 0.04 + hash(k, 18, seed) * 0.22, j0 + hash(k, 19, seed) * d, 0.08 + hash(k, 20, seed) * 0.12, 3 + hash(k, 21, seed) * 5]);
  deb.sort((A, B) => A[0] + A[1] - B[0] - B[1]);
  for (const [x, y, sz, h] of deb) box(cv, x, x + sz, y, y + sz, 0, h, '#5a544c', '#3e3934', '#2a2622');
  void g;
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 지옥의 집·덩어리 한 채 */
/** 24차 4층 조형물: 거대한 모루 — 그 위에 박힌 대장장이 망치, 감긴 쇠사슬, 위에서 쇳물을 붓는 도가니 (분노를 두들겨 펴는 곳) */
function greatAnvil(b: Building) {
  // 71차: 화면 네모로 그리던 모루를 입체로 — 발 · 잘록한 허리 · 넓은 머리(윤나는 윗면) · 점점 가늘어지며 내려가는 뿔 · 굽 쪽 네모 구멍.
  // 윗면에 머리를 박은 거대한 망치(가죽 감은 자루) · 허리를 감은 쇠사슬 · 쇠 틀에 매달린 도가니에서 쇳물이 떨어져 달군 쇳덩이에 닿는다
  const top = b.h + 70;
  const cv = canvasFor(b, top, 20);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const hot = '#ff8a1a', white = '#fff2b8';
  plinth(cv, b, 0, 10, 0.1, '#2e2a28', '#221e1c', '#161312');
  plinth(cv, b, 10, 18, 0.6, '#3a3634', '#2a2624', '#1a1716');
  const ci = i0 + w / 2 - 0.1, cj = j0 + d / 2 + 0.05;
  const I = ['#6a625a', '#3e3834', '#262220'];
  // 쇠 틀 (뒤 기둥 둘과 들보)
  const ZB = b.h + 50;
  box(cv, i0 + 0.55, i0 + 0.7, j0 + 0.55, j0 + 0.7, 18, ZB, '#4a4440', '#2e2a28', '#1e1a18');
  box(cv, i0 + 0.55, i0 + 0.7, j1 - 0.7, j1 - 0.55, 18, ZB, '#4a4440', '#2e2a28', '#1e1a18');
  box(cv, i0 + 0.52, i0 + 0.73, j0 + 0.5, j1 - 0.5, ZB, ZB + 8, '#5a5450', '#3a3430', '#26221e');
  // 모루: 발 → 허리 → 머리
  const hz = 52, hz2 = 64;
  box(cv, ci - 0.62, ci + 0.5, cj - 0.42, cj + 0.42, 18, 26, I[0], I[1], I[2]);
  box(cv, ci - 0.32, ci + 0.22, cj - 0.22, cj + 0.22, 26, hz, '#5a534c', '#36302c', '#221e1c');
  // 허리를 감은 쇠사슬 (앞 반쪽)
  for (let k = 0; k <= 14; k++) { const t = Math.PI * 0.05 + (k / 14) * Math.PI * 0.9, u = ci - 0.05 + Math.cos(t) * 0.36, v = cj + Math.sin(t) * 0.3, [x, y] = P(u, v, 34 + Math.cos(t) * 6); g.fillStyle = k % 2 ? '#8a8078' : '#4e4842'; g.beginPath(); g.ellipse(x, y, k % 2 ? 2 : 3, k % 2 ? 3 : 2, 0, 0, Math.PI * 2); g.fill(); }
  box(cv, ci - 0.9, ci + 0.55, cj - 0.32, cj + 0.32, hz, hz2, '#9a9288', I[1], I[2]);
  line(P(ci - 0.9, cj + 0.32, hz2), P(ci + 0.55, cj + 0.32, hz2), 1, '#c8c0b4'); // 윗면 앞 모서리 빛
  { const [x, y] = P(ci - 0.7, cj, hz2); poly([[x - 3, y], [x, y - 1.5], [x + 3, y], [x, y + 1.5]], '#141110'); } // 굽 쪽 네모 구멍
  // 뿔: +i 쪽으로 가늘어지는 원뿔 (윗면은 밝고 앞면은 아래로 갈수록 어둡다)
  { const bu = ci + 0.55, tu = ci + 1.22, tz = hz2 - 7, r = 0.3;
    poly([P(bu, cj - r, hz2), P(bu, cj + r, hz2), P(tu, cj, tz)], '#9a9288');
    for (let k = 0; k < 5; k++) { const z0 = hz2 - (k / 5) * (hz2 - hz), z1 = hz2 - ((k + 1) / 5) * (hz2 - hz); poly([P(bu, cj + r, z0), P(tu, cj, tz - (k / 5) * 2), P(tu, cj, tz - ((k + 1) / 5) * 2), P(bu, cj + r, z1)], shade('#6a625a', 1 - k * 0.12)); }
    line(P(bu, cj + r, hz2), P(tu, cj, tz), 1, '#c8c0b4'); }
  // 달군 쇳덩이 (굽 쪽) 와 그 위에 매달린 도가니 — 쇳물 줄기가 쇳덩이에 떨어진다
  { const gi = ci - 0.55, gj = cj + 0.04;
    box(cv, gi - 0.15, gi + 0.15, gj - 0.12, gj + 0.12, hz2, hz2 + 5, white, hot, '#c8420e');
    const [ix, iy] = P(gi, gj, hz2 + 5), cx = ix - 10, cy = iy - 34;
    const bi = i0 + 0.62, bj = bi - (cx + cv.minX) / 32; // 들보에서 도가니 바로 위 자리
    for (const dx of [-6, 8]) line(P(bi, bj - dx / 32, ZB), [cx + dx, cy - 16], 1, '#6a625a');
    poly([[cx - 11, cy - 14], [cx + 9, cy - 18], [cx + 7, cy], [cx - 7, cy + 3]], '#2a2420'); poly([[cx + 9, cy - 18], [cx + 12, cy - 16], [cx + 10, cy + 1], [cx + 7, cy]], '#1a1614');
    ell(cv, cx - 1, cy - 16, 10, 3, '#c8420e'); ell(cv, cx - 2, cy - 16.5, 6, 1.8, hot); R(cx + 8, cy - 19, 3, 3, hot);
    R(ix - 1, cy - 17, 3, iy - (cy - 17), hot); R(ix, cy - 17, 1, iy - (cy - 17), white);
    for (let q = 0; q < 8; q++) R(ix - 12 + hash(q, 7, i0) * 24, iy - 2 - hash(q, 8, i0) * 12, 1, 1, q % 2 ? hot : white); }
  // 머리를 박은 거대한 망치: 쇠머리(입체) · 가죽 감은 자루
  { const hi = ci + 0.2, hj = cj - 0.04; box(cv, hi - 0.16, hi + 0.16, hj - 0.34, hj + 0.34, hz2, hz2 + 18, '#7a726a', '#4a4440', '#2e2a28'); box(cv, hi - 0.05, hi + 0.05, hj - 0.05, hj + 0.05, hz2 + 18, hz2 + 66, '#7a5a3a', '#5a3e24', '#3e2a18'); for (let k = 0; k < 4; k++) box(cv, hi - 0.06, hi + 0.06, hj - 0.06, hj + 0.06, hz2 + 40 + k * 6, hz2 + 43 + k * 6, '#3a2a1a', '#2a1e12', '#1e140c'); box(cv, hi - 0.07, hi + 0.07, hj - 0.07, hj + 0.07, hz2 + 66, hz2 + 69, '#8a8278', '#5a544e', '#3a3632'); }
  // 받침 둘레로 흘러내린 쇳물과 흩어진 불티
  for (let k = 0; k < 5; k++) { const [x, y] = P(i0 + 0.3 + k * (w - 0.6) / 4, j1 - 0.1, 18); R(x, y, 1, 8 + (k * 5) % 9, k % 2 ? hot : '#c8420e'); }
  for (let k = 0; k < 14; k++) { const [x, y] = P(i0 + hash(k, 1, i0) * w, j1 + 0.1 + hash(k, 2, j0) * 0.4, 0); R(x, y - 1, 1, 1, hash(k, 3) < 0.5 ? hot : white); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 굴뚝 꼭대기 (불꽃을 올릴 자리): 건물 바닥 칸 좌표와 높이 */
export function smithyChimney(b: Building): [number, number, number] { return [b.i0 + b.w * 0.78, b.j0 + 0.32, b.h + 50]; }
/**
 * 34차 4층 칼드렉의 대장간: 낡고 그을린 대장간 — 아래는 검게 탄 돌, 위는 숯이 된 널빤지, 내려앉은 슬레이트 지붕(구멍 숭숭).
 * 왼쪽 앞면에 크게 벌어진 화덕 아가리(안에서 숯불이 붉다), 오른쪽 면엔 붉은 빛이 새는 덧문과 걸린 집게·망치,
 * 뒤 모서리엔 벽돌 굴뚝(꼭대기에서 붉은 불꽃이 솟는다 — 불꽃은 장면이 따로 움직인다), 앞엔 담금질 통·쇠막대 더미·숫돌, 망치 간판
 */
function smithy(b: Building) {
  const Hw = b.h;
  const top = Hw + 64;
  const cv = canvasFor(b, top, 14);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 37 + j0 * 11;
  const LW = w * (TW / 2), RWd = d * (TW / 2);
  const stoneH = 18;
  const mouth = (u: number, z: number) => u > LW * 0.28 && u < LW * 0.74 && z < 30 - Math.pow((u - LW * 0.51) / (LW * 0.23), 2) * 8;
  const shutter = (u: number, z: number) => u > RWd * 0.3 && u < RWd * 0.66 && z > 24 && z < 40;
  walls(cv, b, Hw - 8, (face, u, z) => {
    if (face === 0 && mouth(u, z)) {
      // 화덕 아가리 안: 아래는 숯불, 위로 갈수록 검다
      if (z < 5) return hash(u, z, seed) < 0.4 ? '#ffd26a' : '#ff6a1a';
      if (z < 10) return hash(u >> 1, z, seed) < 0.5 ? '#c8320e' : '#7a1a0a';
      return shade('#1a0c08', 0.8 + hash(u, z >> 2, seed) * 0.3);
    }
    if (face === 1 && shutter(u, z)) return (u % 4 === 0 || z % 5 === 0) ? '#1a0e0a' : (hash(u, z, seed) < 0.5 ? '#c8401a' : '#8a2410');
    if (z < stoneH) {
      const row = Math.floor(z / 6), off = row % 2 ? 5 : 0;
      if (z % 6 === 0 || (u + off) % 10 === 0) return '#120e0c';
      return shade(face ? '#2e2a28' : '#3a3532', 0.7 + hash((u + off) >> 3, row, seed + face) * 0.4);
    }
    if (u % 6 === 0) return '#120c08'; // 널빤지 틈
    let c = shade(face ? '#241a12' : '#2e2216', 0.65 + hash(u >> 1, z >> 3, seed + 9 + face) * 0.45);
    if (hash(u, z >> 1, seed + 4) < 0.012) c = '#ff5a1a'; // 숯이 된 나무 속 불씨
    return c;
  });
  // 화덕 아가리 위 돌 아치 테두리와 그을음
  for (let k = 0; k < LW; k++) { const z = 30 - Math.pow((k - LW * 0.51) / (LW * 0.23), 2) * 8; if (k > LW * 0.26 && k < LW * 0.76) { const [sx, sy] = P(i0 + k / (TW / 2), j1, z); R(sx, sy - 3, 1, 3, '#5a524c'); R(sx, sy - 9, 1, 6, 'rgba(10,6,4,0.55)'); } }
  // 내려앉은 슬레이트 외쪽 지붕 (앞이 낮고 뒤가 높다, 구멍 몇)
  const zf = Hw - 8, zb = Hw + 10;
  poly([P(i0 - 0.15, j1 + 0.15, zf), P(i1 + 0.15, j1 + 0.15, zf - 3), P(i1 + 0.15, j0 - 0.1, zb - 2), P(i0 - 0.15, j0 - 0.1, zb)], '#2a2624');
  poly([P(i1 + 0.15, j1 + 0.15, zf - 3), P(i1 + 0.15, j0 - 0.1, zb - 2), P(i1 + 0.15, j0 - 0.1, zb - 6), P(i1 + 0.15, j1 + 0.15, zf - 7)], '#1a1716');
  poly([P(i0 - 0.15, j1 + 0.15, zf), P(i1 + 0.15, j1 + 0.15, zf - 3), P(i1 + 0.15, j1 + 0.15, zf - 7), P(i0 - 0.15, j1 + 0.15, zf - 4)], '#141211');
  for (let r = 1; r < 6; r++) { const t2 = r / 6; line(P(i0 - 0.15, j1 + 0.15 - (d + 0.25) * t2, zf + (zb - zf) * t2), P(i1 + 0.15, j1 + 0.15 - (d + 0.25) * t2, zf - 3 + (zb - 2 - zf + 3) * t2), 1, '#3a3532'); }
  for (let k = 0; k < 4; k++) { const [hx, hy] = P(i0 + 0.3 + hash(k, 1, seed) * (w - 0.6), j0 + 0.3 + hash(k, 2, seed) * (d - 0.6), zf + (zb - zf) * 0.5); R(hx - 2, hy - 1, 4 + (k % 2) * 2, 2, '#0a0706'); }
  // 벽돌 굴뚝 (뒤 모서리) — 위로 갈수록 그을린다
  const [cxw, cyw, czt] = smithyChimney(b);
  const c0 = cxw - 0.18, c1 = cxw + 0.18, e0 = cyw - 0.18, e1 = cyw + 0.18;
  for (let z = zb - 8; z < czt; z += 1) {
    const soot = (z - zb) / (czt - zb);
    const brick = (u: number) => (Math.floor(z / 4) % 2 ? u % 6 === 0 : (u + 3) % 6 === 0) || z % 4 === 0;
    for (let u = 0; u < 12; u++) { const [sx, sy] = P(c0 + (u / 12) * 0.36, e1, z); R(sx, sy, 1, 1, brick(u) ? '#1a0c0a' : shade('#6a2a1e', 1 - soot * 0.65 + hash(u >> 1, z >> 2, seed) * 0.15)); }
    for (let u = 0; u < 12; u++) { const [sx, sy] = P(c1, e1 - (u / 12) * 0.36, z); R(sx, sy, 1, 1, brick(u) ? '#120806' : shade('#4a1e16', 1 - soot * 0.65 + hash(u >> 1, z >> 2, seed + 5) * 0.15)); }
  }
  poly([P(c0 - 0.05, e0 - 0.05, czt), P(c1 + 0.05, e0 - 0.05, czt), P(c1 + 0.05, e1 + 0.05, czt), P(c0 - 0.05, e1 + 0.05, czt)], '#2a2422');
  poly([P(c0 + 0.05, e0 + 0.05, czt + 0.5), P(c1 - 0.05, e0 + 0.05, czt + 0.5), P(c1 - 0.05, e1 - 0.05, czt + 0.5), P(c0 + 0.05, e1 - 0.05, czt + 0.5)], '#ff4a1a');
  // 오른쪽 면: 걸린 집게 · 망치 둘
  for (let k = 0; k < 3; k++) { const [tx, ty] = P(i1, j1 - 0.25 - k * 0.22, 40); line([tx, ty], [tx + (k - 1) * 0.5, ty + 14], 1.5, k === 1 ? '#7a6e64' : '#4a3a2a'); R(tx - 2 + (k - 1) * 0.5, ty + 12, 5, 3, '#5a524c'); }
  // 망치 간판 (지붕 앞 모서리에 쇠사슬로)
  { const [ax, ay] = P(i0 + 0.15, j1 + 0.15, zf - 2); line([ax, ay], [ax - 2, ay + 8], 1, '#5a5652'); line([ax + 12, ay - 2], [ax + 12, ay + 7], 1, '#5a5652'); R(ax - 6, ay + 8, 22, 12, '#4a3020'); R(ax - 5, ay + 9, 20, 10, '#3a2416'); R(ax - 1, ay + 11, 9, 3, '#8a8078'); R(ax + 3, ay + 14, 2, 4, '#6a4a2a'); }
  // 앞: 담금질 통 · 쇠막대 더미 · 숫돌 바퀴 · 바닥의 재와 불티
  { const [bx, by] = P(i0 + 0.2, j1 + 0.45, 0); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(bx) - 7, Math.round(by) - 12, 14, 12); g.fillStyle = '#4a3020'; g.fillRect(Math.round(bx) - 7, Math.round(by) - 12, 14, 2); g.fillStyle = '#1a2a2a'; g.fillRect(Math.round(bx) - 6, Math.round(by) - 12, 12, 2); g.fillStyle = '#7a6e64'; g.fillRect(Math.round(bx) - 7, Math.round(by) - 7, 14, 1); }
  for (let k = 0; k < 6; k++) { const [sx, sy] = P(i1 - 0.2, j1 + 0.15 + k * 0.05, 1 + k); line([sx - 8, sy], [sx + 6, sy - 3], 1.5, k % 2 ? '#5a524c' : '#3a3634'); }
  { const [gx, gy] = P(i1 + 0.35, j1 - 0.6, 10); g.fillStyle = '#6a625a'; g.beginPath(); g.ellipse(gx, gy, 4, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a3634'; g.fillRect(Math.round(gx) - 1, Math.round(gy) - 1, 2, 2); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(gx) - 1, Math.round(gy) + 6, 2, 6); }
  for (let k = 0; k < 16; k++) { const [x, y] = P(i0 + hash(k, 21, seed) * w, j1 + 0.05 + hash(k, 22, seed) * 0.5, 0); R(x, y - 1, 1, 1, hash(k, 23) < 0.35 ? '#ff7a2a' : '#3a3634'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

export function drawHellBuild(b: Building, kind: HellBuildKind, theme: Theme): { canvas: HTMLCanvasElement; x: number; y: number } {
  if (kind === 'smithy') return smithy(b);
  if (kind === 'maskhouse') return maskHouse(b);
  if (kind === 'puppetshop') return puppetShop(b);
  if (kind === 'mineshaft') return mineShaft(b);
  if (kind === 'puppetidol') return puppetIdol(b);
  if (kind === 'junkyard') return junkyard(b); // 60차 3단계
  if (kind === 'library') return library(b);
  if (kind === 'flaghall') return flaghall(b);
  if (kind === 'demontemple') return demonTemple(b);
  if (kind === 'apostle') return apostle(b);
  if (kind === 'lordstatue') return lordStatue(b);
  if (kind === 'dragonbones') return dragonBones(b);
  if (kind === 'edgeseat') return edgeSeat(b);
  if (kind === 'sealstair') return sealStair(b);
  if (kind === 'navewall') return naveWall(b); // 145차 찬송의 대회당 안쪽
  if (kind === 'navepillar') return navePillar(b);
  if (kind === 'pew') return pew(b);
  if (kind === 'hymnorgan') return hymnOrgan(b);
  if (kind === 'navedoor') return naveDoor(b);
  if (kind === 'rothall') return rotHall(b);
  if (kind === 'bookstack') return bookStack(b);
  if (kind === 'palaceruin') return palaceRuin(b);
  if (kind === 'abyssshard') return abyssShard(b);
  if (kind === 'idol') return theme === 'bakery' ? breadScale(b) : theme === 'ash' ? demonIdol(b) : theme === 'swamp' ? hungryMaw(b) : theme === 'forge' ? greatAnvil(b) : theme === 'mask' ? maskIdol(b) : theme === 'mirror' ? mirrorIdol(b) : theme === 'prison' ? lockIdol(b) : theme === 'forest' ? huntIdol(b) : theme === 'clock' ? clockIdol(b) : theme === 'rot' ? rotIdol(b) : theme === 'abyss' ? abyssIdol(b) : bloodScale(b);
  if (kind === 'capsule') return capsulePod(b);
  if (kind === 'well14') return well14(b);
  if (kind === 'upwell') return linkWell(b, 15); // 208차 15층 → 14층 우물
  if (kind === 'bigwell') return bigWell(b); // 206차 15층
  if (kind === 'drywell') return dryWell(b);
  if (kind === 'cistern') return cistern(b);
  if (kind === 'watertax') return waterTax(b);
  if (kind === 'naveladder') return naveLadder(b);
  if (kind === 'bakehouse') return bakeHouse(b);
  if (kind === 'ration') return rationWindow(b);
  if (kind === 'ovenrow') return ovenRow(b);
  if (kind === 'hunthut') return huntHut(b);
  if (kind === 'clockhouse') return clockHouse(b);
  if (kind === 'kennel') return kennel(b);
  if (kind === 'oldpost') return oldPost(b);
  if (kind === 'mirrorhall') return mirrorHall(b);
  if (kind === 'cellblock') return cellBlock(b);
  if (kind === 'chaingiant') return chainGiant(b);
  if (kind === 'thatch') return thatch(b, theme);
  if (kind === 'prison') return prison(b, theme);
  if (kind === 'bonehouse') return bonehouse(b, theme);
  if (kind === 'carcass') return carcass(b, theme);
  if (kind === 'butcher') return butcher(b, theme);
  if (kind === 'stall') return stall(b, theme);
  if (kind === 'burnt') return burnt(b, theme);
  if (kind === 'bonepile') return bonepile(b, theme);
  return guts(b, theme);
}


// ───────── 17차: 마을의 조형물 (들어갈 수 없는 건물 대신) — 층마다 다르다 ─────────
/** 계단식 돌 받침 (위에서 본 네모 두 단) */
function plinth(cv: Cv, b: Building, z0: number, z1: number, inset: number, top: string, left: string, right: string) {
  const { P, poly } = cv;
  const { i0, j0, w, d } = b, a0 = i0 + inset, a1 = i0 + w - inset, c0 = j0 + inset, c1 = j0 + d - inset;
  poly([P(a0, c1, z0), P(a1, c1, z0), P(a1, c1, z1), P(a0, c1, z1)], left);
  poly([P(a1, c1, z0), P(a1, c0, z0), P(a1, c0, z1), P(a1, c1, z1)], right);
  poly([P(a0, c0, z1), P(a1, c0, z1), P(a1, c1, z1), P(a0, c1, z1)], top);
}

/** 1층: 재의 악마상 — 두 단 현무암 받침 위에 무릎 꿇은 거대한 뿔 달린 악마. 접은 박쥐 날개, 불씨 눈, 앞으로 내민 손에 공물 그릇.
 *  받침 앞에는 화로 둘과 공물(해골·촛불), 둘레에는 재 더미. 영혼들이 그 앞에 엎드려 빈다 */
function demonIdol(b: Building) {
  const top = b.h + 24;
  const cv = canvasFor(b, top, 22);
  const { g, P, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  plinth(cv, b, 0, 7, 0.05, '#4a4642', '#3a3634', '#2a2624');
  plinth(cv, b, 7, 13, 0.5, '#56524c', '#403c38', '#2e2a28');
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 13);
  const K = 1.85; // 상의 크기
  const stone = '#2c2826', stoneL = '#4a4440', stoneD = '#1a1614', ember = '#ff7a2a', ember2 = '#ffd27a';
  const X = (a: number) => cx + a * K, Y = (a: number) => cy + a * K;
  const E = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const EK = (a: number, b2: number, rx: number, ry: number, col: string) => E(X(a), Y(b2), rx * K, ry * K, col);
  const LK = (a: [number, number], b2: [number, number], wd: number, col: string) => line([X(a[0]), Y(a[1])], [X(b2[0]), Y(b2[1])], wd * K, col);
  // 접은 날개 (몸 뒤로 솟은 뼈대와 막)
  for (const sx of [-1, 1]) {
    g.fillStyle = stoneD; g.beginPath();
    for (const [n, [a, b2]] of ([[6, -44], [26, -78], [30, -60], [22, -40], [24, -24], [10, -18]] as [number, number][]).entries()) { if (n === 0) g.moveTo(X(sx * a), Y(b2)); else g.lineTo(X(sx * a), Y(b2)); }
    g.closePath(); g.fill();
    LK([sx * 6, -44], [sx * 26, -78], 1.1, stoneL); LK([sx * 26, -78], [sx * 22, -40], 0.6, stone); LK([sx * 26, -78], [sx * 12, -22], 0.6, stone);
    for (let k = 0; k < 3; k++) LK([sx * (24 - k * 3), -70 + k * 10], [sx * (14 - k * 2), -26 + k * 2], 0.4, '#24201e'); // 날개막 결
  }
  // 무릎 꿇은 다리와 몸통
  EK(-8, -4, 9, 5, stone); EK(8, -4, 9, 5, stone); EK(-10, -6, 4, 3, stoneL);
  EK(0, -22, 13, 16, stone); EK(-3, -26, 8, 10, stoneL);
  for (let k = 0; k < 4; k++) R(X(-7), Y(-30 + k * 4), 14 * K, K, stoneD); // 갈비 같은 근육 결
  // 어깨와 앞으로 내민 팔, 손바닥 위 공물 그릇 (안에 불씨)
  EK(-12, -34, 6, 5, stoneL); EK(12, -34, 6, 5, stone);
  LK([-14, -32], [-10, -14], 5, stone); LK([14, -32], [10, -14], 5, stone);
  EK(0, -12, 10, 4, stoneD); EK(0, -13, 8, 2.5, '#4a1a0a'); R(X(-3), Y(-15), 6 * K, 2 * K, ember); R(X(-1), Y(-17), 2 * K, 2 * K, ember2);
  // 머리: 짐승 같은 주둥이, 불씨 눈, 크게 말린 숫양 뿔
  EK(0, -46, 7, 8, stone); EK(0, -41, 5, 4, stoneL);
  for (const sx of [-1, 1]) { R(X(sx * 3 - 1), Y(-48), 2 * K, 2 * K, ember); R(X(sx * 3 - 1), Y(-48), K, K, ember2); }
  R(X(-3), Y(-39), 6 * K, K, '#140c0a'); R(X(-3), Y(-40), K, 2 * K, '#c8bca8'); R(X(2), Y(-40), K, 2 * K, '#c8bca8'); // 송곳니
  for (const sx of [-1, 1]) {
    let px = 5 * sx, py = -52;
    for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI * 1.4; const nx = sx * (6 + Math.sin(a) * 11), ny = -54 - Math.cos(a) * 9 + k * 0.6; LK([px, py], [nx, ny], Math.max(0.8, 2.2 - k * 0.16), k % 2 ? '#3a2e26' : '#4a3c30'); px = nx; py = ny; }
  }
  // 재가 쌓인 머리와 어깨
  R(X(-6), Y(-54), 12 * K, 2, '#8a8580'); R(X(-16), Y(-39), 8 * K, 2, '#8a8580'); R(X(9), Y(-39), 8 * K, 2, '#7a7570');
  // 받침 앞: 화로 둘 · 해골 공물 · 촛불
  for (const x of [i0 + 0.3, i1 - 0.4]) {
    const [fx, fy] = P(x, j1 + 0.1, 0);
    R(fx - 1, fy - 14, 3, 14, '#1a1412'); E(fx + 0.5, fy - 15, 6, 2, '#2a2420');
    R(fx - 3, fy - 21, 7, 5, ember); R(fx - 1, fy - 25, 3, 4, ember2); R(fx, fy - 27, 1, 2, '#fff0c0');
  }
  for (let k = 0; k < 3; k++) { const [x, y] = P(i0 + 0.9 + k * 0.5, j1 + 0.15, 7); skull(cv, x, y - 2); }
  for (let k = 0; k < 6; k++) { const [x, y] = P(i0 + 0.6 + k * 0.32, j1 + 0.2, 0); R(x, y - 4, 1, 4, '#efe6d0'); R(x, y - 6, 1, 2, '#ffc04a'); }
  for (let k = 0; k < 7; k++) { const [x, y] = P(i0 + hash(k, 1, i0) * w, j0 + hash(k, 2, j0) * d, 0); E(x, y, 4 + hash(k, 3) * 4, 2, '#6a6560'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 2층: 굶주린 아가리 — 진흙 늪에 반쯤 잠긴 거대한 돌 얼굴. 턱이 빠질 듯 벌린 입 속은 끝없는 어둠, 깨진 이빨,
 *  눈구멍에서 흘러내린 이끼 물, 입 앞에 놓인 빈 그릇과 뼈다귀 (먹을 것을 바쳐도 채워지지 않는다) */
function hungryMaw(b: Building) {
  const top = b.h + 10;
  const cv = canvasFor(b, top, 16);
  const { g, P, R, line, finish } = cv;
  const { i0, j0, w, d } = b, j1 = j0 + d;
  const E = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 0);
  // 둘레의 진흙 웅덩이
  E(cx, cy + 4, 40, 13, '#2e2618'); E(cx, cy + 3, 34, 10, '#3a3020');
  // 머리통 (이끼 낀 녹회색 돌)
  const st = '#4a5040', stL = '#5e6650', stD = '#2e3428';
  E(cx, cy - 30, 30, 30, st); E(cx - 8, cy - 40, 16, 14, stL);
  // 이마 주름과 눈두덩, 텅 빈 눈구멍에서 흘러내린 물때
  for (let k = 0; k < 3; k++) line([cx - 18, cy - 50 + k * 4], [cx + 18, cy - 51 + k * 4], 1, stD);
  for (const sx of [-1, 1]) {
    E(cx + sx * 11, cy - 36, 6, 4, '#0e100c');
    R(cx + sx * 11 - 1, cy - 33, 2, 10, '#2e3e22'); R(cx + sx * 11, cy - 24, 1, 5, '#3e5a2a');
  }
  // 벌린 입: 위턱 이빨 → 끝없는 어둠 → 아래턱이 진흙에 잠긴다
  g.fillStyle = '#050605'; g.beginPath(); g.moveTo(cx - 20, cy - 24); g.quadraticCurveTo(cx, cy - 30, cx + 20, cy - 24); g.quadraticCurveTo(cx + 22, cy - 2, cx, cy + 2); g.quadraticCurveTo(cx - 22, cy - 2, cx - 20, cy - 24); g.fill();
  for (let k = 0; k < 7; k++) { const x = cx - 16 + k * 5.3, h = k === 2 ? 2 : 4 + (k % 2) * 2; g.fillStyle = '#b8b098'; g.beginPath(); g.moveTo(x - 2, cy - 26 + Math.abs(k - 3) * 0.6); g.lineTo(x + 2, cy - 26 + Math.abs(k - 3) * 0.6); g.lineTo(x, cy - 26 + h + Math.abs(k - 3) * 0.6); g.fill(); }
  for (let k = 0; k < 6; k++) { const x = cx - 13 + k * 5.2; g.fillStyle = k === 4 ? '#6a6250' : '#a8a088'; g.beginPath(); g.moveTo(x - 2, cy - 1); g.lineTo(x + 2, cy - 1); g.lineTo(x, cy - 5 - (k % 2)); g.fill(); }
  // 입에서 늘어진 침 (녹빛)
  for (const x of [cx - 9, cx + 6]) { R(x, cy - 22, 1, 12, '#8ab05a'); R(x, cy - 10, 2, 2, '#a8d06a'); }
  // 이끼 덩어리와 진흙 튄 자국
  for (let k = 0; k < 14; k++) { const a = hash(k, 1, i0) * Math.PI * 2, rr = 22 + hash(k, 2, j0) * 8; E(cx + Math.cos(a) * rr * 0.9, cy - 30 + Math.sin(a) * rr * 0.9, 3 + hash(k, 3) * 3, 2, hash(k, 4) < 0.5 ? '#3e5a2a' : '#56702e'); }
  // 입 앞: 빈 그릇 넷과 뼈다귀 (먹을 것은 없다)
  for (let k = 0; k < 4; k++) { const [x, y] = P(i0 + 0.5 + k * 0.6, j1 + 0.25, 0); E(x, y - 1, 4, 1.6, '#5a4a36'); E(x, y - 1.6, 3, 1, '#1a140e'); }
  for (let k = 0; k < 3; k++) { const [x, y] = P(i0 + 0.8 + k * 0.7, j1 + 0.45, 0); line([x - 3, y], [x + 3, y - 1], 2, BONE2); R(x - 4, y - 1, 2, 2, BONE); R(x + 3, y - 2, 2, 2, BONE); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 3층: 피의 저울 — 핏빛 돌 받침 위 쇠기둥, 가로대 양 끝에 사슬로 매단 두 접시: 한쪽엔 뛰는 심장, 한쪽엔 노전 더미.
 *  늘 노전 쪽으로 기운다. 가로대 끝의 붉은 등롱, 받침을 타고 흐르는 피, 바닥에 흩어진 동전 */
function bloodScale(b: Building) {
  const top = b.h + 24;
  const cv = canvasFor(b, top, 18);
  const { g, P, R, line, finish } = cv;
  const { i0, j0, w, d } = b, j1 = j0 + d;
  const E = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  plinth(cv, b, 0, 10, 0.1, '#5a2a24', '#4a1e1a', '#36140f');
  plinth(cv, b, 10, 18, 0.7, '#6a3028', '#521f1a', '#3a1410');
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 18);
  const iron = '#3a3634', gold = '#c9a23e', goldD = '#8a6a2a';
  // 기둥과 꼭대기 장식 (눈 하나)
  R(cx - 2, cy - 74, 5, 74, iron); R(cx - 1, cy - 74, 1, 74, '#5a5652');
  E(cx + 0.5, cy - 78, 5, 5, gold); E(cx + 0.5, cy - 78, 2.5, 2.5, '#2a0a06'); R(cx, cy - 79, 1, 1, '#ff4a2a');
  // 기운 가로대 (노전 쪽 = 왼쪽이 낮다)
  const L: Pt = [cx - 30, cy - 66], Rr: Pt = [cx + 31, cy - 74];
  line(L, Rr, 3, goldD); line([L[0], L[1] - 1], [Rr[0], Rr[1] - 1], 1, gold);
  // 사슬과 접시
  const pan = (p: Pt, drop: number, fill: (x: number, y: number) => void) => {
    for (const dx of [-7, 0, 7]) for (let k = 0; k < drop; k += 3) R(p[0] + (dx * k) / drop, p[1] + k, 1, 2, '#6a6660');
    E(p[0], p[1] + drop, 10, 3, goldD); E(p[0], p[1] + drop - 1, 9, 2, gold);
    fill(p[0], p[1] + drop - 2);
  };
  pan(L, 30, (x, y) => { for (let k = 0; k < 9; k++) E(x - 6 + (k % 5) * 3, y - 1 - Math.floor(k / 5) * 2, 2, 1, k % 2 ? '#d9b44a' : '#f2d27a'); });
  pan(Rr, 22, (x, y) => { E(x, y - 3, 4, 4, '#8a0e0c'); E(x - 1, y - 4, 2, 2, '#d8281e'); R(x + 1, y - 8, 1, 3, '#5a0606'); R(x - 2, y - 7, 1, 2, '#5a0606'); });
  // 가로대 끝의 붉은 등롱
  for (const p of [L, Rr]) {
    const x = p[0] + (p === L ? -4 : 4), y = p[1] + 2;
    R(x, y, 1, 4, '#1a0c08'); R(x - 3, y + 4, 7, 7, '#6a0a08'); R(x - 2, y + 4, 5, 7, '#d8281e'); R(x - 1, y + 6, 2, 3, '#ff8a4a'); R(x, y + 11, 1, 3, gold);
  }
  // 받침을 타고 흐르는 피와 바닥에 흩어진 동전
  for (let k = 0; k < 5; k++) { const [x, y] = P(i0 + 0.3 + k * (w - 0.6) / 4, j1 - 0.1, 18); R(x, y, 1, 8 + (k * 5) % 9, '#7a0a08'); }
  for (let k = 0; k < 10; k++) { const [x, y] = P(i0 + hash(k, 1, i0) * w, j1 + 0.1 + hash(k, 2, j0) * 0.4, 0); R(x, y - 1, 2, 1, hash(k, 3) < 0.5 ? '#d9b44a' : '#a8823a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}


// ───────── 43차 5층 가면의 도시 ─────────
/** 안과 밖이 다른 집: 길 쪽(왼쪽 앞면)은 흰 회벽에 꽃 상자와 웃는 가면을 단 말끔한 얼굴, 옆면(오른쪽)은 썩어 갈라진 돌과 핏물 얼룩·뜯긴 판자 */
function maskHouse(b: Building) {
  const Hw = b.h;
  const top = Hw + 34;
  const cv = canvasFor(b, top, 12);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 41 + j0 * 13;
  const LW = w * (TW / 2), RWd = d * (TW / 2);
  const win = (u: number, z: number, L: number) => { const n = Math.max(1, Math.round(L / 22)); const cell = L / n; const uu = u % cell; return uu > cell * 0.3 && uu < cell * 0.7 && ((z > 14 && z < 28) || (z > Hw * 0.55 && z < Hw * 0.55 + 14)); };
  walls(cv, b, Hw, (face, u, z) => {
    if (face === 0) {
      // 말끔한 얼굴: 흰 회벽 · 검은 창틀의 창 (안은 따뜻한 빛) · 바닥 띠 · 처마 아래 붉은 줄
      if (z > Hw - 4) return '#a82a3a';
      if (z < 5) return '#5a5650';
      if (win(u, z, LW)) { const n = Math.max(1, Math.round(LW / 22)), cell = LW / n, uu = u % cell; return (Math.abs(uu - cell / 2) < 1 || z === 21 || z === Math.round(Hw * 0.55 + 7)) ? '#141216' : '#e8c878'; }
      return shade('#ece6da', 0.92 + hash(u >> 2, z >> 2, seed) * 0.08);
    }
    // 썩은 옆면: 갈라진 검은 돌 · 핏물 자국 · 뜯긴 판자 사이로 어둠
    if (hash(u >> 2, z >> 3, seed + 7) < 0.12) return '#08060a';
    const row = Math.floor(z / 7), off = row % 2 ? 4 : 0;
    if (z % 7 === 0 || (u + off) % 9 === 0) return '#141018';
    let c = shade('#3a3440', 0.6 + hash((u + off) >> 3, row, seed + 3) * 0.4);
    if (hash(u, z >> 1, seed + 11) < 0.05 && z > 10) c = '#5a0e14';
    return c;
  });
  // 썩은 면의 흘러내린 핏물 줄기 몇
  for (let k = 0; k < 4; k++) { const [sx, sy] = P(i1, j1 - 0.3 - k * (d - 0.6) / 3, Hw - 6 - (k % 2) * 10); R(sx, sy, 1, 10 + (k * 7) % 14, '#6a0a12'); }
  // 말끔한 면의 꽃 상자 (창 아래) · 문 위의 웃는 가면
  const n = Math.max(1, Math.round(LW / 22));
  for (let q = 0; q < n; q++) { const [fx, fy] = P(i0 + ((q + 0.5) / n) * w, j1, 13); R(fx - 5, fy, 10, 3, '#5a3a22'); for (let k = 0; k < 5; k++) R(fx - 4 + k * 2, fy - 2, 1, 2, k % 2 ? '#e85a7a' : '#f2d27a'); }
  { const [mx, my] = P(i0 + w * 0.5, j1, Hw * 0.42); R(mx - 5, my - 6, 10, 11, '#f2eee6'); R(mx - 3, my - 3, 2, 1, '#141014'); R(mx + 2, my - 3, 2, 1, '#141014'); for (let k = 0; k < 6; k++) R(mx - 3 + k, my + 2 + (k === 0 || k === 5 ? -1 : 0), 1, 1, '#b8283a'); }
  // 지붕: 말끔한 검푸른 기와 (앞쪽 반) · 뒤쪽은 내려앉아 구멍
  const zr = Hw, zt = Hw + 22;
  poly([P(i0 - 0.15, j1 + 0.15, zr), P(i1 + 0.15, j1 + 0.15, zr), P(i1 + 0.15, (j0 + j1) / 2, zt), P(i0 - 0.15, (j0 + j1) / 2, zt)], '#2a3048');
  poly([P(i0 - 0.15, (j0 + j1) / 2, zt), P(i1 + 0.15, (j0 + j1) / 2, zt), P(i1 + 0.15, j0 - 0.15, zr), P(i0 - 0.15, j0 - 0.15, zr)], '#1a1a24');
  poly([P(i1 + 0.15, j1 + 0.15, zr), P(i1 + 0.15, (j0 + j1) / 2, zt), P(i1 + 0.15, j0 - 0.15, zr)], '#1e1a22');
  for (let r = 1; r < 5; r++) { const t2 = r / 5; line(P(i0 - 0.15, j1 + 0.15 - (d / 2 + 0.15) * t2, zr + (zt - zr) * t2), P(i1 + 0.15, j1 + 0.15 - (d / 2 + 0.15) * t2, zr + (zt - zr) * t2), 1, '#3a4260'); }
  for (let k = 0; k < 3; k++) { const [hx, hy] = P(i1 - 0.2 - hash(k, 1, seed) * 0.6, j0 + 0.3 + hash(k, 2, seed) * (d / 2 - 0.4), zr + 8); R(hx - 2, hy - 1, 4, 2, '#0a0810'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 5층 한가운데의 큰 가면 조형물: 두 단 흰 돌 받침 위에 선 거대한 가면 — 왼쪽 반은 웃고 오른쪽 반은 운다. 금 테두리, 붉은 눈물. 둘레엔 작은 가면과 촛불 */
function maskIdol(b: Building) {
  // 71차: 종이처럼 납작하던 가면을 도자기 껍데기로 — 비스듬히 앞을 보는 판에 얹어 금빛 안감 테두리의 두께가 보이고,
  // 가운데가 볼록하게 솟아 왼쪽 위가 밝다. 눈은 뚫린 구멍(아래 안쪽 면이 보인다) · 코 등 · 비틀린 입 · 붉은 눈물. 뒤에서 쇠 기둥이 받치고 양옆에 리본
  const top = b.h + 40;
  const cv = canvasFor(b, top, 24);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, j1 = j0 + d;
  plinth(cv, b, 0, 10, 0.05, '#c8c2b8', '#a8a298', '#8a847a');
  plinth(cv, b, 10, 20, 0.5, '#dcd6cc', '#bcb6ac', '#9a948a');
  const ci = i0 + w / 2, cj = j0 + d / 2, H = b.h - 10, MZ = 20 + H * 0.58, RX = 0.76, RZ = H * 0.5;
  const n = [0.5, 0.866], hv = [0.866, -0.5];
  const M = (x: number, z: number, e: number): Pt => P(ci + hv[0] * x + n[0] * e, cj + hv[1] * x + n[1] * e, MZ + z);
  const outline = (sc: number, e: number, dx = 0, dz = 0) => { const pts: Pt[] = []; for (let k = 0; k < 48; k++) { const t = (k / 48) * Math.PI * 2, chin = Math.sin(t) < 0 ? 0.86 + 0.14 * (1 + Math.sin(t)) : 1; pts.push(M(dx + Math.cos(t) * RX * sc * chin, dz + Math.sin(t) * RZ * sc, e)); } return pts; };
  // 받침 쇠 기둥 (가면 뒤)
  { const [x0, y0] = P(ci - 0.05, cj - 0.1, 20), [, y1] = P(ci - 0.05, cj - 0.1, MZ); R(x0 - 2, y1, 4, y0 - y1, '#2a2a30'); R(x0 - 2, y1, 1, y0 - y1, '#4a4a52'); R(x0 - 6, y0 - 4, 12, 4, '#1e1e24'); }
  // 테두리 두께 (금빛 안감) → 볼록한 앞면 (층마다 작아지고 밝아진다)
  for (let e = -0.12; e < 0; e += 0.02) poly(outline(1, e), '#7a5e1e');
  poly(outline(1, 0), '#c8a040');
  poly(outline(0.97, 0.01), '#a8a094');
  const LAY = 8;
  for (let k = 0; k < LAY; k++) { const t = k / (LAY - 1), sc = Math.sqrt(1 - t * t * 0.92) * 0.95, e = 0.02 + t * 0.2; poly(outline(sc, e, -t * 0.12, t * 6), shade('#f4f0e8', 0.8 + t * 0.2)); }
  const surf = (x: number, z: number) => 0.02 + 0.2 * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (z / RZ) ** 2));
  const S = (x: number, z: number): Pt => M(x, z, surf(x, z) + 0.01);
  // 눈: 왼쪽은 웃는 초승달, 오른쪽은 처진 눈 — 뚫린 구멍, 아래 안쪽 면이 보인다
  const eye = (ex: number, ez: number, smile: boolean) => {
    const topL: Pt[] = [], bot: Pt[] = [];
    for (let k = 0; k <= 10; k++) { const s2 = k / 5 - 1, b2 = 1 - s2 * s2, x = ex + s2 * 0.17; topL.push(S(x, smile ? ez + 2 + b2 * 5 : ez + 3 - b2 * 1)); bot.push(S(x, smile ? ez + b2 * 2 : ez - b2 * 5)); }
    poly([...topL, ...bot.reverse()], '#141014');
    for (let k = 1; k < 10; k++) { const p = bot[k]; R(p[0], p[1] - 1, 1, 1, '#6a5e50'); } // 구멍 아래 안쪽 면
  };
  eye(-0.3, 10, true); eye(0.28, 10, false);
  // 코 등 (왼쪽은 빛, 오른쪽은 그늘)
  for (let z = 6; z > -10; z -= 1) { const a = S(-0.015, z), c = S(0.04, z); R(a[0], a[1], 1, 1, '#fffcf4'); R(c[0], c[1], 1, 1, '#bcb4a4'); }
  { const p = S(0.03, -11); R(p[0] - 2, p[1], 4, 1, '#a89e8e'); }
  // 입: 왼쪽 반은 올라가고 오른쪽 반은 내려간다
  { const up: Pt[] = [], dn: Pt[] = []; for (let k = 0; k <= 12; k++) { const x = -0.34 + (k / 12) * 0.68, z = -22 + (x < 0 ? -x * 14 : -x * 12); up.push(S(x, z + 1.2)); dn.push(S(x, z - 1.2)); } poly([...up, ...dn.reverse()], '#141014'); }
  // 붉은 눈물: 오른쪽 눈 밑에서 볼을 따라 흘러내린다
  for (let z = 4; z > -26; z -= 1) { const p = S(0.27 + (4 - z) * 0.002, z); R(p[0], p[1], 2, 1, '#a82030'); }
  { const p = S(0.33, -27); R(p[0], p[1], 3, 3, '#a82030'); R(p[0], p[1], 1, 1, '#e05060'); }
  // 금이 간 자국 (이마)
  { let x = 0.05, z = RZ * 0.85; for (let k = 0; k < 6; k++) { const nx = x + (k % 2 ? 0.04 : -0.03), nz = z - 4; line(S(x, z), S(nx, nz), 1, '#8a8274'); x = nx; z = nz; } }
  // 양옆의 리본 (붉은 것 · 금빛 것) — 바람 없이 늘어졌다가 끝이 말린다
  const ribbon = (x0: number, col: string, dark: string, sgn: number) => {
    const a = M(x0, RZ * 0.3, -0.04); let px = a[0], py = a[1];
    for (let k = 0; k < 14; k++) { const nx = a[0] + sgn * (4 + Math.sin(k * 0.6) * 5 + k * 0.6), ny = a[1] + k * 4.2; poly([[px, py], [px + 4, py], [nx + 4, ny], [nx, ny]], k % 3 === 1 ? dark : col); px = nx; py = ny; }
    poly([[px, py], [px + 4, py], [px + 2 + sgn * 3, py + 5]], dark);
  };
  ribbon(-RX * 0.98, '#a82a3a', '#7a1a28', -1); ribbon(RX * 0.98, '#d8b048', '#a8862e', 1);
  // 받침 둘레의 작은 가면과 촛불
  const E = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  for (let k = 0; k < 7; k++) { const [x, y] = P(i0 + 0.2 + k * (w - 0.4) / 6, j1 + 0.15, 0); E(x + 1, y - 5, 3, 4, '#7a6a4a'); E(x, y - 5, 3, 4, k % 3 === 1 ? '#d8b048' : k % 3 === 2 ? '#a82a3a' : '#f2eee6'); R(x - 2, y - 6, 1, 1, '#141014'); R(x + 1, y - 6, 1, 1, '#141014'); }
  for (let k = 0; k < 4; k++) { const [x, y] = P(i0 + 0.1 + hash(k, 5, i0) * w, j1 + 0.35, 0); R(x, y - 6, 2, 6, '#ece6da'); R(x, y - 8, 2, 2, '#ffd27a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 44차 4층 광산 갱도 입구: 쇳물빛 바위 언덕을 파고 들어간 굴, 굵은 통나무 틀과 버팀목, 레일과 광석 수레, 입구 위 붉은 등 */
function mineShaft(b: Building) {
  const top = b.h + 20;
  const cv = canvasFor(b, top, 16);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 31 + j0 * 17;
  // 바위 언덕: 울퉁불퉁한 덩어리 셋 (앞면 · 옆면 · 윗면)
  const hill = (cx: number, cy: number, rx: number, h: number, col: string) => {
    const [x, y] = P(cx, cy, 0);
    g.fillStyle = col; g.beginPath(); g.moveTo(x - rx, y); g.quadraticCurveTo(x - rx * 0.7, y - h, x, y - h - 4); g.quadraticCurveTo(x + rx * 0.8, y - h * 0.9, x + rx, y); g.closePath(); g.fill();
  };
  hill(i0 + w * 0.3, j0 + d * 0.4, 58, b.h, '#3a3032');
  hill(i0 + w * 0.75, j0 + d * 0.3, 48, b.h * 0.8, '#2e2628');
  hill(i0 + w * 0.5, j0 + d * 0.8, 70, b.h * 0.55, '#463a3a');
  for (let k = 0; k < 60; k++) { const [x, y] = P(i0 + hash(k, 1, seed) * w, j0 + hash(k, 2, seed) * d, hash(k, 3, seed) * b.h * 0.6); R(x, y, 2, 1, hash(k, 4, seed) < 0.15 ? '#ff7a1a' : '#5a4c4c'); } // 바위 결 · 쇳물빛 광맥
  // 갱도 입구: 앞면 가운데 검은 굴 + 통나무 틀
  const m = i0 + w / 2;
  poly([P(m - 0.7, j1, 0), P(m + 0.7, j1, 0), P(m + 0.7, j1, 30), P(m - 0.7, j1, 30)], '#0a0606');
  for (const x of [m - 0.78, m + 0.62]) poly([P(x, j1 + 0.02, 0), P(x + 0.16, j1 + 0.02, 0), P(x + 0.16, j1 + 0.02, 34), P(x, j1 + 0.02, 34)], '#6a4a2a');
  poly([P(m - 0.9, j1 + 0.02, 30), P(m + 0.9, j1 + 0.02, 30), P(m + 0.9, j1 + 0.02, 36), P(m - 0.9, j1 + 0.02, 36)], '#7a5632');
  for (let k = 0; k < 5; k++) { const [x, y] = P(m - 0.6 + k * 0.3, j1 + 0.03, 32); R(x, y, 1, 3, '#3a2a1a'); }
  // 입구 위 붉은 등 · 레일 (굴에서 앞으로) · 광석 수레
  { const [x, y] = P(m, j1 + 0.05, 42); R(x - 2, y, 5, 5, '#ff5a2a'); R(x - 1, y + 1, 3, 3, '#ffd08a'); line([x, y - 6], [x, y], 1, '#2a2020'); }
  for (const dx of [-0.25, 0.25]) line(P(m + dx, j1, 0), P(m + dx, j1 + 1.2, 0), 1, '#8a8e96');
  for (let k = 0; k < 6; k++) line(P(m - 0.35, j1 + k * 0.2, 0), P(m + 0.35, j1 + k * 0.2, 0), 1, '#4a3420');
  { const cx = m + 0.6, cy = j1 + 0.55;
    poly([P(cx - 0.3, cy - 0.2, 4), P(cx + 0.3, cy - 0.2, 4), P(cx + 0.3, cy + 0.2, 4), P(cx - 0.3, cy + 0.2, 4)], '#5a5e66');
    poly([P(cx - 0.3, cy + 0.2, 4), P(cx + 0.3, cy + 0.2, 4), P(cx + 0.3, cy + 0.2, 14), P(cx - 0.3, cy + 0.2, 14)], '#3a3e46');
    for (let k = 0; k < 7; k++) { const [x, y] = P(cx - 0.2 + hash(k, 7, seed) * 0.4, cy - 0.1 + hash(k, 8, seed) * 0.2, 16); R(x, y, 3, 2, k % 3 ? '#4a3a3a' : '#c8642a'); } }
  void i1;
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 44차 5층 마을 바깥 인형 조형물: 교수대처럼 높은 두 기둥 사이 거대한 마리오네트 십자 막대, 실에 매달려 고개를 꺾은 거인 나무 인형 (흰 얼굴 · 붉은 볼 · 깨진 금) */
function puppetIdol(b: Building) {
  const top = b.h + 30;
  const cv = canvasFor(b, top, 20);
  const { g, P, R, line, finish } = cv;
  const { i0, j0, w, d } = b;
  plinth(cv, b, 0, 8, 0.05, '#c8c2b8', '#a8a298', '#8a847a');
  const cx0 = i0 + w / 2, cy0 = j0 + d / 2;
  const [bx, by] = P(cx0, cy0, 8);
  const H = b.h;
  // 두 기둥과 가로대
  for (const dx of [-1.15, 1.15]) { const [x, y] = P(cx0 + dx * 0.7, cy0 - dx * 0.7, 8); R(x - 3, y - H, 6, H, '#3a2a1e'); R(x - 3, y - H, 2, H, '#5a4230'); }
  { const [xl, yl] = P(cx0 - 0.8, cy0 + 0.8, H + 8), [xr, yr] = P(cx0 + 0.8, cy0 - 0.8, H + 8); line([xl, yl], [xr, yr], 6, '#4a3424'); }
  // 매달린 십자 막대
  const cy = by - H + 6;
  R(bx - 22, cy, 44, 4, '#6a4a2a'); R(bx - 2, cy - 10, 4, 24, '#6a4a2a');
  // 인형: 머리(꺾인) · 몸통(붉은 외투) · 팔다리(나무 막대 · 공 관절)
  const hy = cy + 34, sy = hy + 20;
  const strings: [number, number][] = [];
  const E = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  // 몸통
  g.fillStyle = '#a8281e'; g.beginPath(); g.moveTo(bx - 14, sy); g.lineTo(bx + 14, sy); g.lineTo(bx + 11, sy + 34); g.lineTo(bx - 11, sy + 34); g.closePath(); g.fill();
  R(bx - 1, sy + 2, 2, 30, '#d8b048'); for (let k = 0; k < 4; k++) R(bx - 5, sy + 6 + k * 7, 2, 2, '#e0b437');
  // 팔: 한쪽은 들리고 한쪽은 축 늘어졌다
  line([bx - 14, sy + 3], [bx - 30, sy - 8], 4, '#b88a5a'); E(bx - 31, sy - 9, 4, 4, '#6a4a2a'); strings.push([bx - 31, sy - 12]);
  line([bx + 14, sy + 3], [bx + 22, sy + 30], 4, '#b88a5a'); E(bx + 22, sy + 31, 4, 4, '#6a4a2a'); strings.push([bx + 22, sy + 28]);
  // 다리: 땅에 닿지 않고 흔들린다
  line([bx - 6, sy + 34], [bx - 10, sy + 62], 5, '#b88a5a'); line([bx + 6, sy + 34], [bx + 4, sy + 64], 5, '#b88a5a');
  E(bx - 10, sy + 64, 5, 3, '#141014'); E(bx + 4, sy + 66, 5, 3, '#141014');
  strings.push([bx - 8, sy + 46], [bx + 5, sy + 48]);
  // 머리: 옆으로 꺾인 흰 얼굴 (그린 눈 · 붉은 볼 · 깨진 금) · 검은 모자
  E(bx + 6, hy, 13, 15, '#efe8dc');
  R(bx + 1, hy - 3, 3, 2, '#141014'); R(bx + 10, hy - 1, 3, 2, '#141014');
  R(bx - 1, hy + 4, 3, 2, '#e07a7a'); R(bx + 13, hy + 6, 3, 2, '#e07a7a');
  for (let k = 0; k < 6; k++) R(bx + 3 + k, hy + 9 + (k % 2), 1, 1, '#141014');
  for (let k = 0; k < 8; k++) R(bx + 12 - k * 0.6, hy - 14 + k * 2, 1, 2, '#6a5a50'); // 금
  R(bx - 6, hy - 22, 24, 8, '#141014'); R(bx - 9, hy - 15, 30, 3, '#141014');
  strings.push([bx + 6, hy - 22]);
  // 실: 십자 막대에서 내려온다
  g.strokeStyle = '#ece8e0'; g.lineWidth = 1;
  const ends: [number, number][] = [[bx - 22, cy + 2], [bx + 22, cy + 2], [bx - 12, cy + 2], [bx + 12, cy + 2], [bx, cy + 12]];
  strings.forEach(([x, y], k) => { const [ex, ey] = ends[k % ends.length]; g.beginPath(); g.moveTo(ex, ey); g.lineTo(x, y); g.stroke(); });
  // 받침 앞 작은 인형 공물 · 촛불
  for (let k = 0; k < 5; k++) { const [x, y] = P(i0 + 0.3 + k * (w - 0.6) / 4, j0 + d + 0.2, 0); E(x, y - 6, 3, 3, '#efe8dc'); R(x - 2, y - 3, 4, 4, ['#a8281e', '#2a4a7a', '#d8b048'][k % 3]); R(x - 1, y - 7, 1, 1, '#141014'); R(x + 1, y - 7, 1, 1, '#141014'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 인형 진열창의 인형 얼굴 자리 (장면이 몇몇 인형의 눈을 굴린다): [x, y, z] 칸 좌표 */
export function puppetEyes(b: Building): [number, number, number][] {
  const out: [number, number, number][] = [];
  const { i0, j0, w, d } = b, j1 = j0 + d;
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) if ((k * 7 + row * 3) % 4 === 1) out.push([i0 + 0.3 + (k + 0.5) * (w - 0.6) / 6, j1 + 0.02, 14 + row * 11 + 6]);
  return out;
}
/** 인형술사 마리의 공방: 낡은 나무 가게 · 왼쪽 앞면 큰 진열창에 세 줄로 앉힌 인형 수십 개 (흰 얼굴 · 빨간 볼) · 오른쪽 면엔 실에 매달린 마리오네트 · 가위와 실패 간판 */
function puppetShop(b: Building) {
  const Hw = b.h;
  const top = Hw + 30;
  const cv = canvasFor(b, top, 14);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 29 + j0 * 7;
  const LW = w * (TW / 2);
  const glass = (u: number, z: number) => u > LW * 0.08 && u < LW * 0.92 && z > 10 && z < 46;
  walls(cv, b, Hw, (face, u, z) => {
    if (face === 0 && glass(u, z)) return (z === 21 || z === 32) ? '#3a2416' : shade('#3a2a2a', 0.8 + hash(u >> 3, z >> 3, seed) * 0.3); // 진열창 안 (선반 둘)
    if (z < 6) return '#2a1c14';
    if (u % 7 === 0) return '#1e140e';
    return shade(face ? '#5a3a24' : '#6a4630', 0.75 + hash(u >> 1, z >> 3, seed + face) * 0.35);
  });
  // 진열창의 인형들: 세 줄, 흰 얼굴 · 빨간 볼 · 알록달록한 옷
  const cols = ['#a82a3a', '#2a4a7a', '#d8b048', '#3a6a3a', '#6a3a7a', '#ece6da'];
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
    const [x, y] = P(i0 + 0.3 + (k + 0.5) * (w - 0.6) / 6, j1 + 0.02, 14 + row * 11);
    R(x - 2, y - 4, 5, 4, cols[(k + row * 2) % cols.length]);
    R(x - 2, y - 9, 5, 5, '#f2eee6'); R(x - 1, y - 7, 1, 1, '#141014'); R(x + 1, y - 7, 1, 1, '#141014'); R(x - 2, y - 6, 1, 1, '#e88a8a'); R(x + 2, y - 6, 1, 1, '#e88a8a');
    R(x - 2, y - 10, 5, 1, ['#2a1a12', '#d8b048', '#141014'][(k + row) % 3]);
  }
  // 오른쪽 면: 처마 끝에서 실에 매달린 마리오네트 셋
  for (let k = 0; k < 3; k++) {
    const [ax, ay] = P(i1 + 0.05, j1 - 0.35 - k * (d - 0.7) / 2, Hw - 2);
    line([ax, ay], [ax, ay + 14], 1, '#ece8e0');
    R(ax - 2, ay + 14, 5, 5, '#f2eee6'); R(ax - 2, ay + 19, 5, 7, cols[k + 1]); R(ax - 4, ay + 19, 2, 6, '#b88a5a'); R(ax + 3, ay + 19, 2, 6, '#b88a5a'); R(ax - 1, ay + 26, 1, 6, '#b88a5a'); R(ax + 1, ay + 26, 1, 6, '#b88a5a');
    R(ax - 1, ay + 16, 1, 1, '#141014'); R(ax + 1, ay + 16, 1, 1, '#141014');
  }
  // 앞으로 튀어나온 처마 (줄무늬 천) · 실패와 가위 간판
  const ze = Hw;
  poly([P(i0 - 0.1, j1 + 0.45, ze - 8), P(i1 + 0.1, j1 + 0.45, ze - 8), P(i1 + 0.1, j1, ze), P(i0 - 0.1, j1, ze)], '#7a1e2a');
  for (let k = 0; k < 6; k++) { const x0 = i0 - 0.1 + (k / 6) * (w + 0.2), x1 = x0 + (w + 0.2) / 12; poly([P(x0, j1 + 0.45, ze - 8), P(x1, j1 + 0.45, ze - 8), P(x1, j1, ze), P(x0, j1, ze)], '#ece6da'); }
  poly([P(i0 - 0.1, j0 - 0.1, ze + 16), P(i1 + 0.1, j0 - 0.1, ze + 16), P(i1 + 0.1, j1, ze), P(i0 - 0.1, j1, ze)], '#2a1e18');
  poly([P(i1 + 0.1, j0 - 0.1, ze + 16), P(i1 + 0.1, j1, ze), P(i1 + 0.1, j1, ze - 3), P(i1 + 0.1, j0 - 0.1, ze + 13)], '#1a120e');
  { const [sx, sy] = P(i0 + w * 0.5, j1 + 0.45, ze - 10); R(sx - 8, sy, 16, 10, '#2a1a12'); R(sx - 7, sy + 1, 14, 8, '#d8c8a8'); R(sx - 4, sy + 3, 3, 4, '#a82a3a'); R(sx - 3, sy + 2, 1, 6, '#5a3a22'); R(sx + 1, sy + 3, 1, 4, '#5a5652'); R(sx + 3, sy + 3, 1, 4, '#5a5652'); R(sx + 1, sy + 6, 3, 1, '#5a5652'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 59차 6층 거울 미궁 · 7층 사슬의 감옥해 ─────────
/** 6층 한가운데: 금테 두른 거대한 타원 거울 — 한가운데가 깨져 떨어져 나간 구멍으로 어둠이 보이고, 받침 둘레에 거울 조각이 수북하다 */
function mirrorIdol(b: Building) {
  // 71차: 납작한 타원 대신 비스듬히 선 거울 — 금 틀의 두께와 안쪽 경사, 뒤에 받친 쇠 이젤 다리, 깨진 구멍과 그 속의 붉은 눈, 금 간 줄, 꼭대기 왕관
  const top = b.h + 40;
  const cv = canvasFor(b, top, 22);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, j1 = j0 + d;
  plinth(cv, b, 0, 10, 0.05, '#4a505c', '#3a3e48', '#2a2e36');
  plinth(cv, b, 10, 20, 0.5, '#5a606c', '#464c58', '#343842');
  const ci = i0 + w / 2, cj = j0 + d / 2, H = b.h - 14, MZ = 24 + H * 0.5, RX = 0.78, RZ = H * 0.48;
  const n = [0.5, 0.866], hv = [0.866, -0.5];
  const M = (x: number, z: number, e: number): Pt => P(ci + hv[0] * x + n[0] * e, cj + hv[1] * x + n[1] * e, MZ + z);
  const oval = (sc: number, e: number, dx = 0, dz = 0) => { const pts: Pt[] = []; for (let k = 0; k < 48; k++) { const t = (k / 48) * Math.PI * 2; pts.push(M(dx + Math.cos(t) * RX * sc, dz + Math.sin(t) * RZ * sc, e)); } return pts; };
  // 뒤 버팀 다리 (이젤)
  { const a = M(0, RZ * 0.3, -0.16), [bx, by] = P(ci - n[0] * 0.7, cj - n[1] * 0.7, 20); line(a, [bx, by], 4, '#1c1e24'); line([a[0] - 1, a[1]], [bx - 1, by], 1, '#3a3e48'); }
  // 틀: 뒤판 → 옆 두께 → 앞 금테 → 안쪽 경사 → 유리
  poly(oval(1.08, -0.14), '#2a2414');
  for (let e = -0.12; e < 0; e += 0.02) poly(oval(1.08, e), '#6a5420');
  poly(oval(1.08, 0), '#a88a3a');
  poly(oval(1.04, 0.01, -0.02, 1), '#e0c470');
  poly(oval(0.98, 0.01), '#c8a850');
  poly(oval(0.9, 0.0), '#7a6224'); // 안쪽 경사 (유리 쪽으로 꺾인다)
  poly(oval(0.86, -0.02), '#6a7484');
  poly(oval(0.8, -0.02, -0.08, 6), '#8a94a4');
  poly(oval(0.5, -0.02, -0.28, RZ * 0.3), '#b4bed0');
  poly(oval(0.2, -0.02, -0.38, RZ * 0.42), '#dfe8f4');
  // 앞 다리 둘 (쇠, 틀 옆구리에서 받침으로 벌어진다)
  for (const sx of [-1, 1]) { const a = M(sx * RX * 0.86, -RZ * 0.55, 0.02), [bx, by] = P(ci + hv[0] * sx * 1.0 + n[0] * 0.25, cj + hv[1] * sx * 1.0 + n[1] * 0.25, 20); line(a, [bx, by], 4, '#22252c'); line([a[0] - 1, a[1]], [bx - 1, by], 1, '#4a505c'); R(bx - 3, by - 2, 6, 3, '#1a1c22'); }
  // 95차: 깨진 구멍 속 붉은 눈(사람 · 괴물이 들어 있는 것처럼 보이던 것)을 지웠다 — 그냥 큰 거울: 비스듬한 빛 띠 두 줄 · 테 가장자리에서 들어온 가는 금 한 줄
  { const a = M(-RX * 0.55, RZ * 0.55, -0.015), b2 = M(-RX * 0.05, -RZ * 0.6, -0.015); line(a, b2, 3, '#eef4fc'); const c = M(-RX * 0.2, RZ * 0.7, -0.015), d2 = M(RX * 0.15, -RZ * 0.25, -0.015); line(c, d2, 1, '#e4ecf8'); }
  { let [x, y] = M(RX * 0.84, -RZ * 0.3, -0.015); for (let k = 0; k < 5; k++) { const nx = x - 5 - hash(k, 4, i0) * 6, ny = y + (hash(k, 5, i0) - 0.4) * 9; line([x + 1, y + 1], [nx + 1, ny + 1], 1, '#4a5262'); line([x, y], [nx, ny], 1, '#f6f9ff'); x = nx; y = ny; } }
  // 꼭대기 왕관 (틀 위에 얹힌 입체)
  { const c = M(0, RZ * 1.06, 0); poly([[c[0] - 13, c[1] + 2], [c[0] - 9, c[1] - 10], [c[0] - 4, c[1] - 2], [c[0], c[1] - 13], [c[0] + 4, c[1] - 2], [c[0] + 9, c[1] - 10], [c[0] + 13, c[1] + 2]], '#d8b860'); poly([[c[0] + 4, c[1] - 2], [c[0] + 9, c[1] - 10], [c[0] + 13, c[1] + 2], [c[0] + 4, c[1] + 2]], '#a8883a'); R(c[0] - 1, c[1] - 7, 2, 2, '#a82a3a'); R(c[0] - 13, c[1] + 1, 26, 2, '#8a6a2a'); }
  // 받침 둘레의 조각 더미 (빛나는 점)
  for (let k = 0; k < 16; k++) { const [x, y] = P(i0 + 0.1 + hash(k, 21, i0) * (w - 0.2), j1 + 0.1 + hash(k, 22, i0) * 0.35, 0); g.fillStyle = k % 3 ? '#9aa4b4' : '#e8f0ff'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 3, y); g.lineTo(x - 2, y + 1); g.closePath(); g.fill(); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 7층 한가운데: 받침 위의 거대한 자물통 — 네 귀퉁이 말뚝으로 쇠사슬이 팽팽하다. 열쇠 구멍에서 푸른 빛 */
function lockIdol(b: Building) {
  // 71차: 앞면만 있던 자물통을 상자로 — 앞(+j) · 오른쪽(+i) · 윗면이 다른 밝기, 쇠띠가 두 면을 감고, 리벳 · 녹물.
  // 고리는 굵은 쇠 관(그늘 · 몸 · 빛 세 겹), 열쇠 구멍은 판에 박힌 놋쇠 판 안에서 푸르게 빛난다. 네 귀퉁이 말뚝에서 사슬이 몸통을 잡아당긴다
  const top = b.h + 34;
  const cv = canvasFor(b, top, 20);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, S = i0 * 5 + j0;
  plinth(cv, b, 0, 12, 0.05, '#3a3e40', '#2c3032', '#1e2224');
  const ci = i0 + w / 2, cj = j0 + d / 2, BHt = (b.h - 30) * 0.7, Z1 = 12 + BHt;
  const a0 = ci - 0.8, a1 = ci + 0.8, c0 = cj - 0.28, c1 = cj + 0.28;
  // 네 귀퉁이 말뚝과 사슬 (몸통 옆구리 고리로) — 뒤 둘은 몸통보다 먼저, 앞 둘은 나중에
  const hooks: [number, number, number][] = [[a0, c1, Z1 - 8], [a1, c1, Z1 - 8], [a1, c0, Z1 - 8], [a0, c0, Z1 - 8]];
  const corners: [number, number][] = [[i0 + 0.15, j1 - 0.15], [i1 - 0.15, j1 - 0.15], [i1 - 0.15, j0 + 0.15], [i0 + 0.15, j0 + 0.15]];
  const chain = (q: number) => {
    const [a, c] = corners[q], [hx, hy, hz] = hooks[q];
    box(cv, a - 0.06, a + 0.06, c - 0.06, c + 0.06, 12, 44, '#3a3e42', '#2a2e32', '#1c1e22');
    box(cv, a - 0.09, a + 0.09, c - 0.09, c + 0.09, 44, 48, '#5a5e64', '#44484e', '#30343a');
    const [px, py] = P(a, c, 42), [lx, ly] = P(hx, hy, hz);
    for (let s2 = 0; s2 <= 12; s2++) { const t = s2 / 12, x = px + (lx - px) * t, y = py + (ly - py) * t + Math.sin(t * Math.PI) * 7; g.fillStyle = s2 % 2 ? '#5a5e64' : '#34383e'; g.beginPath(); g.ellipse(x, y, s2 % 2 ? 2 : 3, s2 % 2 ? 3 : 2, 0, 0, Math.PI * 2); g.fill(); }
  };
  chain(3); chain(2);
  // 고리 (U자 쇠 관): 몸통 윗면에서 솟는다
  const shackle = (dj: number, k: number) => {
    const pts: Pt[] = [], r = 0.52, zl = Z1 + 22;
    pts.push(P(ci - r, cj + dj, Z1 - 2));
    for (let s2 = 0; s2 <= 16; s2++) { const t = Math.PI - (s2 / 16) * Math.PI; pts.push(P(ci + Math.cos(t) * r, cj + dj, zl + Math.sin(t) * r * 30)); }
    pts.push(P(ci + r, cj + dj, Z1 + 6));
    for (const [wdt, col, ox, oy] of [[11, '#1e2226', 0, 0], [8, shade('#4e535a', k), 0, 0], [3, shade('#8a9098', k), -1.5, -1.5]] as [number, string, number, number][]) { g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0] + ox, pts[0][1] + oy); for (const p2 of pts.slice(1)) g.lineTo(p2[0] + ox, p2[1] + oy); g.stroke(); }
  };
  shackle(0, 1);
  // 몸통: 세 면
  box(cv, a0, a1, c0, c1, 12, Z1, '#8a7440', '#64522c', '#43361e');
  // 윗면 테두리 빛 · 쇠띠 (두 면을 감는다)
  line(P(a0, c1, Z1), P(a1, c1, Z1), 1, '#a8925a');
  for (const zb of [12 + BHt * 0.18, 12 + BHt * 0.82]) { poly([P(a0, c1 + 0.01, zb - 3), P(a1, c1 + 0.01, zb - 3), P(a1, c1 + 0.01, zb + 3), P(a0, c1 + 0.01, zb + 3)], '#3a3a3e'); poly([P(a1 + 0.01, c1, zb - 3), P(a1 + 0.01, c0, zb - 3), P(a1 + 0.01, c0, zb + 3), P(a1 + 0.01, c1, zb + 3)], '#2a2a2e'); line(P(a0, c1 + 0.01, zb + 3), P(a1, c1 + 0.01, zb + 3), 1, '#5a5a60'); for (let k = 0; k < 7; k++) { const [x, y] = P(a0 + 0.1 + k * 0.21, c1 + 0.01, zb); R(x - 1, y - 1, 2, 2, '#6a6a70'); } }
  // 녹물 (앞면 · 옆면)
  for (let k = 0; k < 8; k++) { const u = a0 + 0.08 + hash(k, 4, S) * (a1 - a0 - 0.16), zt = 12 + BHt * (0.3 + hash(k, 5, S) * 0.5), [x, y] = P(u, c1 + 0.01, zt); R(x, y, 1, 5 + hash(k, 6, S) * 10, k % 2 ? '#6a3a1a' : '#7a4420'); }
  for (let k = 0; k < 4; k++) { const v = c0 + 0.06 + hash(k, 7, S) * (c1 - c0 - 0.12), zt = 12 + BHt * (0.3 + hash(k, 8, S) * 0.5), [x, y] = P(a1 + 0.01, v, zt); R(x, y, 1, 4 + hash(k, 9, S) * 8, '#4a2a14'); }
  // 열쇠 구멍 판 (앞면 가운데, 놋쇠) 과 푸른 빛
  const K = (x: number, z: number, e = 0.02): Pt => P(ci + x, c1 + e, 12 + BHt * 0.5 + z);
  { const pl: Pt[] = []; for (let k = 0; k < 24; k++) { const t = (k / 24) * Math.PI * 2; pl.push(K(Math.cos(t) * 0.22, Math.sin(t) * 13)); } poly(pl, '#5a4a20'); const pl2: Pt[] = []; for (let k = 0; k < 24; k++) { const t = (k / 24) * Math.PI * 2; pl2.push(K(Math.cos(t) * 0.19 - 0.01, Math.sin(t) * 11 + 1, 0.03)); } poly(pl2, '#b8963e'); }
  { const hole: Pt[] = []; for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; hole.push(K(Math.cos(t) * 0.07, 4 + Math.sin(t) * 4, 0.04)); } poly(hole, '#071012'); poly([K(-0.04, 2, 0.04), K(0.04, 2, 0.04), K(0.06, -8, 0.04), K(-0.06, -8, 0.04)], '#071012'); const c = K(0, 4, 0.05); R(c[0] - 1, c[1] - 1, 3, 3, '#7ad0d0'); R(c[0], c[1] + 2, 1, 7, '#5ab0b0'); R(c[0], c[1], 1, 1, '#d8ffff'); }
  chain(0); chain(1);
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 6층: 거울로 벽을 두른 정자 — 검은 쇠기둥 사이 은박 판마다 빛 띠, 지붕은 검푸른 쇠 */
function mirrorHall(b: Building) {
  const Hw = b.h, top = Hw + 30;
  const cv = canvasFor(b, top, 12);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 31 + j0 * 17;
  const LW = w * (TW / 2), RWd = d * (TW / 2);
  walls(cv, b, Hw, (face, u, z) => {
    const L = face === 0 ? LW : RWd, n = Math.max(2, Math.round(L / 18)), cell = L / n, uu = u % cell;
    if (z < 6) return face === 0 ? '#2a2e36' : '#1c1e24';
    if (uu < 2 || z > Hw - 4) return face === 0 ? '#1c1e24' : '#121418';
    const k = Math.floor(u / cell), band = Math.abs(((uu + z * 0.45 + hash(k, 1, seed) * 30) % 26) - 8) < 2.2;
    if (band) return face === 0 ? '#dce4f0' : '#a8b2c2';
    if (hash(k, Math.floor(z / 9), seed) < 0.05) return '#3a404c'; // 금 간 판
    return shade(face === 0 ? '#8a94a4' : '#626c7c', 0.9 + (z / Hw) * 0.18);
  });
  // 95차: 판에 비치던 사람 그림자는 지웠다 (그냥 거울)
  const zr = Hw, zt = Hw + 18;
  poly([P(i0 - 0.15, j1 + 0.15, zr), P(i1 + 0.15, j1 + 0.15, zr), P((i0 + i1) / 2, (j0 + j1) / 2, zt)], '#2a3448');
  poly([P(i1 + 0.15, j1 + 0.15, zr), P(i1 + 0.15, j0 - 0.15, zr), P((i0 + i1) / 2, (j0 + j1) / 2, zt)], '#1a2030');
  { const [tx, ty] = P((i0 + i1) / 2, (j0 + j1) / 2, zt); line([tx, ty], [tx, ty - 10], 2, '#2a2e36'); R(tx - 2, ty - 14, 4, 4, '#c8d8f0'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 7층: 돌로 쌓은 감방 동 — 줄지은 쇠창살 창(안은 어둠, 가끔 매달린 손), 녹물 줄기, 무거운 쇠문 */
function cellBlock(b: Building) {
  const Hw = b.h, top = Hw + 16;
  const cv = canvasFor(b, top, 12);
  const { P, poly, R, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 29 + j0 * 11;
  const LW = w * (TW / 2), RWd = d * (TW / 2);
  const winAt = (u: number, z: number, L: number) => { const n = Math.max(1, Math.round(L / 16)), cell = L / n, uu = u % cell; const row = z > 12 && z < 24 ? 0 : z > Hw * 0.55 && z < Hw * 0.55 + 12 ? 1 : -1; return row >= 0 && uu > cell * 0.28 && uu < cell * 0.72 ? { bar: Math.round(uu) % 3 === 0 } : null; };
  walls(cv, b, Hw, (face, u, z) => {
    const L = face === 0 ? LW : RWd;
    const wv = winAt(u, z, L);
    if (wv) return wv.bar ? '#4a4e54' : '#06070a';
    const row = Math.floor(z / 6), off = row % 2 ? 5 : 0;
    if (z % 6 === 0 || (u + off) % 11 === 0) return face === 0 ? '#1a1c1e' : '#101214';
    let c = shade(face === 0 ? '#4a4c4a' : '#343634', 0.75 + hash((u + off) >> 3, row, seed) * 0.3);
    if (hash(u >> 1, z >> 3, seed + 5) < 0.06 && z > 8) c = '#5a3a24';
    return c;
  });
  for (let k = 0; k < 5; k++) { const [sx, sy] = P(i0 + 0.4 + k * (w - 0.8) / 4, j1, Hw - 4); R(sx, sy, 1, 14 + (k * 9) % 18, '#5a3a1e'); }
  // 쇠문 (앞면 가운데)
  { const [dx, dy] = P(i0 + w * 0.5, j1, 0); R(dx - 6, dy - 22, 12, 22, '#2a2e32'); R(dx - 6, dy - 22, 12, 2, '#5a5e64'); for (let q = 0; q < 3; q++) R(dx - 5 + q * 4, dy - 20, 1, 18, '#4a4e54'); R(dx + 3, dy - 12, 2, 2, '#c9a23e'); }
  // 창살 밖으로 내민 손 하나
  if (hash(1, 1, seed) < 0.6) { const [hx, hy] = P(i0 + w * 0.25, j1, 18); R(hx, hy, 2, 5, '#a89a8a'); R(hx - 1, hy + 5, 4, 2, '#a89a8a'); }
  // 평평한 지붕 · 둘레 턱
  poly([P(i0, j0, Hw), P(i1, j0, Hw), P(i1, j1, Hw), P(i0, j1, Hw)], '#2a2c2c');
  poly([P(i0, j1, Hw), P(i1, j1, Hw), P(i1, j1, Hw + 5), P(i0, j1, Hw + 5)], '#3a3c3c');
  poly([P(i1, j1, Hw), P(i1, j0, Hw), P(i1, j0, Hw + 5), P(i1, j1, Hw + 5)], '#262828');
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 60차 8층 검은 사냥숲 · 9층 멈춘 시간의 도시 ─────────
/** 8층 한가운데: 사냥 토템 — 검은 통나무 기둥에 사슴뿔을 층층이 묶고, 꼭대기엔 뿔 달린 큰 머리뼈. 기둥 아래 쌓인 머리뼈들 · 매달린 가죽 */
function huntIdol(b: Building) {
  const top = b.h + 50;
  const cv = canvasFor(b, top, 26);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, j1 = j0 + d;
  plinth(cv, b, 0, 8, 0.1, '#2a2418', '#1e1a12', '#14120c');
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 8);
  const H = b.h;
  line([cx, cy], [cx, cy - H], 16, '#16130e'); line([cx - 4, cy - 4], [cx - 4, cy - H + 6], 3, '#3a3226');
  for (let k = 0; k < 6; k++) R(cx - 8, cy - 18 - k * (H / 7), 16, 3, '#5a4a2e'); // 묶은 밧줄
  // 층층이 묶은 뿔 (양옆으로 갈라지며 위로)
  const antler = (x: number, y: number, sd: number, s: number) => {
    let ax = x, ay = y;
    for (let q = 0; q < 4; q++) { const nx = ax + sd * (8 + q * 2) * s, ny = ay - (10 + q * 3) * s; line([ax, ay], [nx, ny], Math.max(1.5, 4 - q) * s, '#c8bca0'); line([nx, ny], [nx + sd * 3 * s, ny - 9 * s], 1.6 * s, '#ddd2b6'); ax = nx; ay = ny; }
  };
  for (let k = 0; k < 4; k++) { const y = cy - H * (0.3 + k * 0.17); antler(cx - 6, y, -1, 0.9 - k * 0.12); antler(cx + 6, y, 1, 0.9 - k * 0.12); }
  // 꼭대기 큰 머리뼈 (뿔 둘 · 긴 주둥이)
  const sy = cy - H - 6;
  g.fillStyle = BONE; g.beginPath(); g.ellipse(cx, sy, 12, 10, 0, 0, Math.PI * 2); g.fill();
  poly([[cx - 6, sy + 4], [cx + 6, sy + 4], [cx + 4, sy + 22], [cx - 4, sy + 22]], BONE2);
  R(cx - 6, sy - 2, 4, 4, HOLE); R(cx + 2, sy - 2, 4, 4, HOLE); R(cx - 5, sy - 1, 1, 1, '#d8ff6a'); R(cx + 4, sy - 1, 1, 1, '#d8ff6a');
  for (let k = 0; k < 3; k++) R(cx - 3 + k * 2, sy + 22, 1, 3, '#f0e8d4');
  antler(cx - 8, sy - 6, -1, 1.25); antler(cx + 8, sy - 6, 1, 1.25);
  // 매달린 가죽 두 장
  for (const sd of [-1, 1]) { const x = cx + sd * 22, y = cy - H * 0.52; line([cx + sd * 6, y - 8], [x, y - 4], 1, '#8a7a5a'); poly([[x - 7, y - 4], [x + 7, y - 4], [x + 9, y + 24], [x + 2, y + 18], [x - 4, y + 26], [x - 9, y + 16]], sd < 0 ? '#4a3020' : '#3a2618'); R(x - 1, y + 20, 2, 6, '#7a1a14'); }
  // 기둥 아래 머리뼈 무더기
  for (let k = 0; k < 14; k++) { const [x, y] = P(i0 + 0.4 + hash(k, 31, i0) * (w - 0.8), j1 - 0.2 - hash(k, 32, i0) * 0.7, 8 + (k % 3) * 4); skull(cv, x, y, k % 4 === 0 ? 2 : 1); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 9층 한가운데: 무너진 시계탑 — 반쯤 허물어진 돌탑, 깨진 큰 시계판(바늘이 떨어져 걸려 있다), 드러난 톱니바퀴. 떨어지던 돌이 허공에 멈춰 있다 */
function clockIdol(b: Building) {
  // 71차: 납작한 판 대신 진짜 탑 — 돌 블록을 쌓은 두 벽면(오른쪽은 그늘) · 모서리 귀돌 · 돌림띠 · 허물어진 윗단의 벽 두께와 안쪽 벽 ·
  // 무너진 앞 모서리 너머로 보이는 안의 큰 톱니 · 벽면에 붙은 시계판(테두리 두께, 깨진 틈의 톱니, 늘어진 분침) · 공중에 멈춘 돌덩이
  const H = b.h, ZS = 30, PX = TW / 2;
  const cv = canvasFor(b, H + 40, 28);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const S = (i0 * 31 + j0 * 17) | 0;
  plinth(cv, b, 0, 8, 0.05, '#55555a', '#434347', '#303034');
  plinth(cv, b, 8, 14, 0.3, '#64646a', '#4e4e54', '#39393e');
  const a0 = i0 + 0.5, a1 = i1 - 0.5, c0 = j0 + 0.5, c1 = j1 - 0.5, T = 0.24, Z0 = 24;
  box(cv, a0 - 0.08, a1 + 0.08, c0 - 0.08, c1 + 0.08, 14, Z0, '#8e8a82', '#6c6861', '#4a4743'); // 탑 받침돌
  const STONE = '#7a766e', BL = 14, BH = 9, TP = Math.round(T * PX);
  const LW = Math.round((a1 - a0) * PX), RW = Math.round((c1 - c0) * PX);
  const q = (z: number) => Z0 + Math.round((z - Z0) / BH) * BH;
  const jag = (bc: number, s: number) => (hash(bc, s, S) - 0.5) * 12;
  // 윗단 윤곽 (블록 단위 계단). 왼쪽 앞면은 시계 위까지 높다가 앞 모서리로 무너져 내리고, 오른쪽 앞면은 뒤로 갈수록 다시 높다. 뒤 두 벽은 가장 높고 뒤 모서리가 뾰족하게 남았다
  const topL = (k: number) => q(H * 0.98 + jag(Math.floor(k / BL), 9)); // 왼쪽 뒤 벽 (x = a0), k: c0 → c1
  const topR = (k: number) => q(H * 0.9 + jag(Math.floor(k / BL), 10)); // 오른쪽 뒤 벽 (y = c0), k: a0 → a1
  const top0 = (k: number) => { if (k < TP) return topL(RW - 1); const bc = Math.floor(k / BL), u = (bc + 0.5) * BL / LW; return q((u < 0.68 ? H * 0.94 : H * 0.94 - ((u - 0.68) / 0.32) * H * 0.47) + jag(bc, 7)); };
  const top1 = (k: number) => { if (k >= RW - TP) return topR(LW - 1); const bc = Math.floor(k / BL), v = (bc + 0.5) * BL / RW; return q(H * 0.47 + v * H * 0.22 + jag(bc, 8)); };
  const Zs = q(H * 0.34), Zc = q(H * 0.8);
  /** 돌 블록 한 점의 색: u = 벽을 따라 몇 번째 점, k = 면 밝기, len = 면 길이(0 이면 귀돌 없음) */
  const mason = (u: number, z: number, k: number, face: number, len: number) => {
    const zz = z - Z0, row = Math.floor(zz / BH), r9 = zz % BH;
    if ((z >= Zs && z < Zs + 4) || (z >= Zc && z < Zc + 4)) return shade('#948f86', k * (z === Zs + 3 || z === Zc + 3 ? 1.14 : 0.96)); // 돌림띠
    if (z === Zs - 1 || z === Zc - 1) return shade(STONE, k * 0.5); // 돌림띠 밑 그늘
    if (len > 0) { // 귀돌: 모서리마다 길고 짧은 밝은 돌이 번갈아 (앞 모서리에서 두 면이 서로 맞물린다)
      const qa = row % 2 ? 12 : 6, qb = (row + 1) % 2 ? 12 : 6;
      if (u < qa || u >= len - qb) {
        if (r9 === 0 || u === qa - 1 || u === len - qb) return shade(STONE, k * 0.6);
        return shade('#9e998f', k * (0.94 + hash(row, face * 7 + (u < qa ? 0 : 1), S) * 0.1) * (r9 === BH - 1 ? 1.1 : 1));
      }
    }
    const off = row % 2 ? 7 : 0, uu = u + off, bc = Math.floor(uu / BL);
    if (r9 === 0 || uu % BL === 0) return shade(STONE, k * 0.62); // 줄눈
    let f = 0.86 + hash(bc, row, S + face) * 0.22;
    if (r9 === BH - 1) f += 0.07; // 블록 윗모서리 빛
    if (uu % BL === 1) f += 0.04;
    if (hash(bc, row, S + face + 3) > 0.94) f *= 0.74; // 떨어져 나간 블록
    if (zz < 6) f *= 0.8; // 바닥 그늘
    return shade(STONE, k * f);
  };
  const column = (sx: number, sy: number, zTop: number, col: (z: number) => string) => { for (let z = Z0; z < zTop; z++) R(sx, sy - z - 1, 1, 1, col(z)); };
  // ── 안쪽: 어두운 바닥, 뒤 두 벽의 안쪽 면, 그 벽 윗면(두께) ──
  poly([P(a0 + T, c0 + T, Z0), P(a1 - T, c0 + T, Z0), P(a1 - T, c1 - T, Z0), P(a0 + T, c1 - T, Z0)], '#121216');
  for (let k = TP; k < RW - TP; k++) { const y = c0 + k / PX, [sx, sy] = P(a0 + T, y, 0); column(sx, sy, topL(k), (z) => mason(k, z, 0.4, 2, 0)); }
  for (let k = TP; k < LW - TP; k++) { const x = a0 + k / PX, [sx, sy] = P(x, c0 + T, 0); column(sx, sy, topR(k), (z) => mason(k, z, 0.52, 3, 0)); }
  const capCol = (k: number, s: number) => shade('#a39e94', 0.9 + hash(k >> 2, s, S) * 0.16);
  for (let k = 0; k < RW; k++) { const y = c0 + k / PX, tz = topL(k); poly([P(a0, y, tz), P(a0 + T, y, tz), P(a0 + T, y + 1 / PX, tz), P(a0, y + 1 / PX, tz)], capCol(k, 11)); }
  for (let k = 0; k < LW; k++) { const x = a0 + k / PX, tz = topR(k); poly([P(x, c0, tz), P(x + 1 / PX, c0, tz), P(x + 1 / PX, c0 + T, tz), P(x, c0 + T, tz)], capCol(k, 12)); }
  { // 뒤 모서리에 홀로 남은 높은 돌기둥
    const sp = 0.36, SN = Math.round(sp * PX), zt = q(H * 1.06);
    for (let k = 0; k < SN; k++) { const [sx, sy] = P(a0 + k / PX, c0 + sp, 0); column(sx, sy, zt, (z) => mason(k, z, 0.56, 4, SN)); }
    for (let k = 0; k < SN; k++) { const [sx, sy] = P(a0 + sp, c0 + sp - k / PX, 0); column(sx, sy, zt, (z) => mason(k, z, 0.42, 5, SN)); }
    poly([P(a0, c0, zt), P(a0 + sp, c0, zt), P(a0 + sp, c0 + sp, zt), P(a0, c0 + sp, zt)], '#a6a196');
  }
  // 안의 큰 톱니 (무너진 앞 모서리 너머로 보인다): 오른쪽 벽과 나란한 판
  const FI = (gx: number, gy: number, gz: number) => (a: number, r: number, e: number): Pt => P(gx + e, gy - Math.cos(a) * r, gz + Math.sin(a) * r * ZS);
  const gear = (f: (a: number, r: number, e: number) => Pt, r: number, n: number, col: string, dark: string, rot = 0, th = 0.07) => {
    for (const [e, c] of [[-th, dark], [0, col]] as [number, string][]) {
      const pts: Pt[] = [];
      for (let s = 0; s < n * 4; s++) { const a = rot + (s / (n * 4)) * Math.PI * 2; pts.push(f(a, s % 4 < 2 ? r * 1.18 : r, e)); }
      poly(pts, c);
    }
    const rim: Pt[] = []; for (let s = 0; s < 24; s++) rim.push(f((s / 24) * Math.PI * 2, r * 0.78, 0)); poly(rim, shade(col, 0.78));
    const hub: Pt[] = []; for (let s = 0; s < 16; s++) hub.push(f((s / 16) * Math.PI * 2, r * 0.26, 0)); poly(hub, col);
    for (let s = 0; s < 5; s++) { const a = rot + (s / 5) * Math.PI * 2; line(f(a, r * 0.26, 0), f(a, r * 0.74, 0), 2, col); }
    const ax: Pt[] = []; for (let s = 0; s < 10; s++) ax.push(f((s / 10) * Math.PI * 2, r * 0.1, 0)); poly(ax, dark);
  };
  gear(FI(a1 - T - 0.42, c1 - T - 0.55, H * 0.66), 0.5, 12, '#a8843a', '#4a3816', 0.2);
  gear(FI(a1 - T - 0.62, c1 - T - 1.12, H * 0.78), 0.28, 8, '#8e6e2e', '#3a2c12', 0.5);
  line(P(a1 - T - 0.5, c1 - T - 0.2, H * 0.96), P(a1 - T - 0.5, c1 - T - 0.2, H * 0.52), 2, '#2a2a2e'); // 늘어진 쇠사슬
  for (let z = H * 0.54; z < H * 0.95; z += 5) { const [x, y] = P(a1 - T - 0.5, c1 - T - 0.2, z); R(x - 1, y, 3, 2, '#4a4a50'); }
  // ── 앞 두 벽: 윗면(두께)과 끊긴 단면을 먼저, 벽면은 그 위에 (더 높은 앞 벽이 뒤 윗면을 가린다) ──
  for (let k = 0; k < LW; k++) {
    const x = a0 + k / PX, tz = top0(k), xn = x + 1 / PX;
    poly([P(x, c1, tz), P(xn, c1, tz), P(xn, c1 - T, tz), P(x, c1 - T, tz)], capCol(k, 13));
    const tn = k + 1 < LW ? top0(k + 1) : tz;
    if (tn < tz) poly([P(xn, c1, tn), P(xn, c1 - T, tn), P(xn, c1 - T, tz), P(xn, c1, tz)], shade('#5a5650', 0.9 + hash(k, 14, S) * 0.15)); // 끊긴 단면 (+i 를 본다)
  }
  for (let k = 0; k < RW; k++) {
    const y = c1 - k / PX, tz = top1(k), yn = y - 1 / PX;
    poly([P(a1, y, tz), P(a1, yn, tz), P(a1 - T, yn, tz), P(a1 - T, y, tz)], capCol(k, 15));
    const tn = k + 1 < RW ? top1(k + 1) : tz;
    if (tn > tz) poly([P(a1, yn, tz), P(a1 - T, yn, tz), P(a1 - T, yn, tn), P(a1, yn, tn)], shade('#6e6a62', 0.9 + hash(k, 16, S) * 0.15)); // 끊긴 단면 (+j 를 본다)
  }
  for (let k = 0; k < LW; k++) { const [sx, sy] = P(a0 + k / PX, c1, 0); column(sx, sy, top0(k), (z) => mason(k, z, 1, 0, LW)); }
  for (let k = 0; k < RW; k++) { const [sx, sy] = P(a1, c1 - k / PX, 0); column(sx, sy, top1(k), (z) => mason(k, z, 0.66, 1, RW)); }
  // 윗단 끝 블록의 밝은 모서리 (벽 두께가 읽히게)
  for (let k = 0; k < LW; k++) { const [sx, sy] = P(a0 + k / PX, c1, top0(k)); R(sx, sy, 1, 1, '#b8b2a6'); }
  for (let k = 0; k < RW; k++) { const [sx, sy] = P(a1, c1 - k / PX, top1(k)); R(sx, sy, 1, 1, '#8e897f'); }
  // 금: 무너진 자리에서 아래로
  const crack = (pts: [number, number][], face: 0 | 1) => { for (let n = 1; n < pts.length; n++) { const A = pts[n - 1], B = pts[n]; line(face ? P(a1 + 0.01, A[0], A[1]) : P(A[0], c1 + 0.01, A[1]), face ? P(a1 + 0.01, B[0], B[1]) : P(B[0], c1 + 0.01, B[1]), 1, '#2a2826'); } };
  crack([[a0 + 1.44, H * 0.8], [a0 + 1.5, H * 0.66], [a0 + 1.4, H * 0.55], [a0 + 1.52, H * 0.42], [a0 + 1.46, H * 0.3]], 0);
  crack([[c1 - 0.4, H * 0.5], [c1 - 0.5, H * 0.38], [c1 - 0.42, H * 0.27], [c1 - 0.55, H * 0.2]], 1);
  // 좁은 아치 창: 어두운 구멍 · 안쪽으로 보이는 창 옆면과 창턱 (벽 두께)
  const arch = (map: (u: number, z: number, e?: number) => Pt, uA: number, uB: number, zA: number, zB: number, light: number) => {
    const um = (uA + uB) / 2, rr = (uB - uA) / 2, pts: Pt[] = [map(uA, zA), map(uB, zA)];
    for (let n = 0; n <= 10; n++) { const a = (n / 10) * Math.PI; pts.push(map(um + Math.cos(a) * rr, zB + Math.sin(a) * rr * ZS)); }
    const outer: Pt[] = [map(uA - 0.07, zA - 3), map(uB + 0.07, zA - 3)];
    for (let n = 0; n <= 10; n++) { const a = (n / 10) * Math.PI; outer.push(map(um + Math.cos(a) * (rr + 0.07), zB + Math.sin(a) * (rr + 0.1) * ZS)); }
    poly(outer, shade('#a29d93', light));
    poly(pts, '#0e0e11');
    return { um, rr };
  };
  arch((u, z) => P(u, c1, z), a0 + 0.2, a0 + 0.46, H * 0.76, H * 0.85, 1);
  poly([P(a0 + 0.2, c1, H * 0.76), P(a0 + 0.2, c1 - T, H * 0.76), P(a0 + 0.2, c1 - T, H * 0.85), P(a0 + 0.2, c1, H * 0.85)], '#4e4a45'); // 왼쪽 창 옆면 (+i)
  poly([P(a0 + 0.2, c1, H * 0.76), P(a0 + 0.46, c1, H * 0.76), P(a0 + 0.46, c1 - T, H * 0.76), P(a0 + 0.2, c1 - T, H * 0.76)], '#8e897f'); // 창턱
  arch((u, z) => P(a1, u, z), c0 + 0.34, c0 + 0.58, H * 0.5, H * 0.6, 0.66);
  poly([P(a1, c0 + 0.34, H * 0.5), P(a1 - T, c0 + 0.34, H * 0.5), P(a1 - T, c0 + 0.34, H * 0.6), P(a1, c0 + 0.34, H * 0.6)], '#5e5a54'); // 오른쪽 창 옆면 (+j)
  poly([P(a1, c0 + 0.34, H * 0.5), P(a1, c0 + 0.58, H * 0.5), P(a1 - T, c0 + 0.58, H * 0.5), P(a1 - T, c0 + 0.34, H * 0.5)], '#6e6a62');
  // ── 큰 시계판 (왼쪽 앞면에 붙어 있다): 돌 테 · 청동 테두리 두께 · 빛바랜 판 · 깨진 틈 속 톱니 · 시침, 늘어진 분침 ──
  const F0 = (cx: number, cz: number) => (a: number, r: number, e: number): Pt => P(cx + Math.cos(a) * r, c1 + e, cz + Math.sin(a) * r * ZS);
  const disk = (f: (a: number, r: number, e: number) => Pt, r: number, e: number, col: string, from = 0, to = Math.PI * 2, n = 44) => { const pts: Pt[] = []; for (let s = 0; s <= n; s++) pts.push(f(from + ((to - from) * s) / n, r, e)); poly(pts, col); };
  const cx = a0 + 0.68, cz = H * 0.6, CR = 0.6, f0 = F0(cx, cz);
  // 녹청 물자국: 시계 아래로 흘러내렸다
  for (let s = 0; s < 9; s++) { const dx = (hash(s, 61, S) - 0.5) * CR * 1.6, x = cx + dx, zt = cz - Math.sqrt(Math.max(0, CR * CR - dx * dx)) * ZS, len = 10 + hash(s, 62, S) * 34; const [sx, sy] = P(x, c1, zt); R(sx, sy, 1, len, s % 3 ? '#52705e' : '#6a8a74'); }
  disk(f0, CR + 0.17, 0, '#9a958b'); disk(f0, CR + 0.12, 0, '#7c776d'); disk(f0, CR + 0.03, 0, '#262422');
  for (let e = 0; e < 0.1; e += 0.015) disk(f0, CR, e, '#5c4620');
  disk(f0, CR, 0.1, '#a8823a');
  for (let s = 0; s < 12; s++) { const a = 1.5 + s * 0.16; line(f0(a, CR * 0.95, 0.1), f0(a + 0.16, CR * 0.95, 0.1), 1.5, '#e2bc62'); } // 테두리 위쪽 빛
  disk(f0, CR * 0.88, 0.1, '#cfc7b0');
  disk(F0(cx - 0.03, cz + 1.5), CR * 0.84, 0.1, '#e8e1cd'); // 판 (아래 오른쪽이 조금 어둡다)
  for (let s = 0; s < 40; s++) { const a = (s / 40) * Math.PI * 2; line(f0(a, CR * 0.74, 0.1), f0(a + Math.PI / 20, CR * 0.74, 0.1), 1, '#b4aa8e'); }
  for (let s = 0; s < 12; s++) { const a = Math.PI / 2 - (s * Math.PI) / 6, big = s % 3 === 0; line(f0(a, CR * (big ? 0.56 : 0.64), 0.1), f0(a, CR * 0.78, 0.1), big ? 2.5 : 1.5, '#2c2824'); }
  // 깨진 틈 (위 오른쪽): 안쪽 어둠과 톱니
  const hole: Pt[] = [f0(0.55, CR * 0.12, 0.1)];
  for (let s = 0; s <= 10; s++) { const a = -0.25 + s * 0.15; hole.push(f0(a, CR * (0.86 + hash(s, 63, S) * 0.12), 0.1)); }
  for (let s = 0; s <= 5; s++) { const a = 1.25 - s * 0.25; hole.push(f0(a, CR * (0.32 + hash(s, 64, S) * 0.22), 0.1)); }
  poly(hole, '#0c0b0a');
  g.save(); g.beginPath(); g.moveTo(hole[0][0], hole[0][1]); for (const p of hole.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip();
  const fg = (ca: number, cr: number) => (a: number, r: number, e: number): Pt => { const [px, pz] = [cx + Math.cos(ca) * cr, cz + Math.sin(ca) * cr * ZS]; return P(px + Math.cos(a) * r, c1 + 0.03 + e, pz + Math.sin(a) * r * ZS); };
  gear(fg(0.45, CR * 0.58), 0.2, 10, '#c09a42', '#4a3816', 0.1, 0.03);
  gear(fg(1.0, CR * 0.82), 0.12, 8, '#9a7a34', '#3a2c12', 0.3, 0.03);
  gear(fg(-0.1, CR * 0.86), 0.1, 7, '#b08c3c', '#3a2c12', 0, 0.03);
  g.restore();
  for (let s = 0; s < 4; s++) { const a = -0.3 - s * 0.5, r0 = CR * 0.3; line(f0(a + 0.2, r0, 0.1), f0(a, CR * 0.8, 0.1), 1, '#6a6250'); } // 판의 금
  line(f0(0, 0, 0.12), f0(2.3, CR * 0.46, 0.12), 3.5, '#1c1a18'); line(f0(0, 0, 0.13), f0(2.3, CR * 0.42, 0.13), 1, '#5a5650'); // 시침
  line(f0(0, CR * 0.05, 0.13), f0(-Math.PI / 2 - 0.12, CR * 1.5, 0.16), 2.5, '#1c1a18'); line(f0(-Math.PI / 2 - 0.12, CR * 1.5, 0.16), f0(-Math.PI / 2 - 0.2, CR * 1.62, 0.16), 4, '#1c1a18'); // 빠져서 늘어진 분침
  disk(f0, 0.07, 0.14, '#c8a24a'); disk(f0, 0.035, 0.15, '#3a2a14');
  // ── 작은 시계판 (오른쪽 앞면, 그늘): 판은 거의 떨어져 나가고 테두리 반쪽과 조각만 ──
  const F1 = (cy: number, cz2: number) => (a: number, r: number, e: number): Pt => P(a1 + e, cy - Math.cos(a) * r, cz2 + Math.sin(a) * r * ZS);
  const f1 = F1(c1 - 1.1, H * 0.36), SR = 0.4;
  disk(f1, SR + 0.13, 0, '#68645c'); disk(f1, SR + 0.03, 0, '#1a1918'); disk(f1, SR * 0.9, 0, '#0c0b0a');
  g.save(); { const hp: Pt[] = []; for (let s = 0; s < 30; s++) hp.push(f1((s / 30) * Math.PI * 2, SR * 0.9, 0)); g.beginPath(); g.moveTo(hp[0][0], hp[0][1]); for (const p of hp.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip(); }
  gear((a, r, e) => { const [px, pz] = [c1 - 1.1 - SR * 0.2, H * 0.36 - 4]; return P(a1 - 0.05 + e, px - Math.cos(a) * r, pz + Math.sin(a) * r * ZS); }, 0.24, 10, '#7e6228', '#2a2010', 0.4, 0.04);
  g.restore();
  const band = (f: (a: number, r: number, e: number) => Pt, rO: number, rI: number, e: number, from: number, to: number, col: string) => { const pts: Pt[] = []; for (let s = 0; s <= 20; s++) pts.push(f(from + ((to - from) * s) / 20, rO, e)); for (let s = 20; s >= 0; s--) pts.push(f(from + ((to - from) * s) / 20, rI, e)); poly(pts, col); };
  for (let e = 0; e < 0.08; e += 0.02) band(f1, SR, SR * 0.86, e, 1.3, 4.5, '#3e2e14');
  band(f1, SR, SR * 0.86, 0.08, 1.3, 4.5, '#7a5e28');
  poly([f1(3.3, SR * 0.86, 0.08), f1(4.3, SR * 0.86, 0.08), f1(4.0, SR * 0.4, 0.08), f1(3.5, SR * 0.5, 0.08)], '#b4ac96'); // 남은 판 조각
  line(f1(3.6, SR * 0.8, 0.09), f1(3.7, SR * 0.62, 0.09), 1.5, '#2c2824');
  // ── 무너진 돌: 앞 모서리 아래 받침 위에 쌓였다 (입체 블록) ──
  const rub: [number, number, number, number, number][] = [];
  for (let k = 0; k < 7; k++) rub.push([a1 + 0.1 + hash(k, 71, S) * 0.18, c1 - 1.3 + hash(k, 72, S) * 1.25, 0.13 + hash(k, 73, S) * 0.1, 5 + hash(k, 74, S) * 5, 14]);
  for (let k = 0; k < 7; k++) rub.push([a1 - 1.25 + hash(k, 75, S) * 1.2, c1 + 0.1 + hash(k, 76, S) * 0.18, 0.13 + hash(k, 77, S) * 0.1, 5 + hash(k, 78, S) * 5, 14]);
  for (let k = 0; k < 6; k++) rub.push([a1 + 0.3 + hash(k, 79, S) * 0.25, c1 + 0.05 + hash(k, 80, S) * 0.3, 0.12 + hash(k, 81, S) * 0.12, 4 + hash(k, 82, S) * 6, 8]);
  rub.sort((A, B) => (A[0] + A[1]) - (B[0] + B[1]));
  for (const [x, y, s, h, z] of rub) { const t = 0.88 + hash(Math.round(x * 50), Math.round(y * 50), S) * 0.2; box(cv, x, x + s, y, y + s, z, z + h, shade('#9a958b', t), shade('#726e66', t), shade('#4e4b46', t)); }
  // ── 공중에 멈춘 돌: 무너지던 앞 모서리에서 튕겨 나간 그대로 시간이 멈췄다 ──
  const cube = (x: number, y: number, s: number, tilt: number, t: number) => {
    const h = s * 0.95, A: Pt = [x - s, y + tilt], B: Pt = [x, y - s * 0.5], C: Pt = [x + s, y - tilt], D: Pt = [x, y + s * 0.5];
    poly([A, B, C, D], shade('#a49f95', t));
    poly([A, D, [D[0], D[1] + h], [A[0], A[1] + h]], shade('#77736b', t));
    poly([D, C, [C[0], C[1] + h], [D[0], D[1] + h]], shade('#514e48', t));
    if (s >= 6) R(A[0] + 1, A[1] + h * 0.5, s - 1, 1, shade('#5a5650', t)); // 줄눈
  };
  const [kx, ky] = P(a1, c1, H * 0.5);
  const fly: [number, number, number, number][] = [];
  for (let k = 0; k < 12; k++) { const t = k / 11; fly.push([kx + 14 + t * 92 + (hash(k, 83, S) - 0.5) * 12, ky - 26 - Math.sin(t * Math.PI * 0.85) * 58 - hash(k, 84, S) * 14 + t * 18, 2.5 + (1 - t) * 5 + hash(k, 85, S) * 2.5, (hash(k, 86, S) - 0.5) * 3]); }
  fly.push([kx - 8, ky - 30, 7, 1.5], [kx + 4, ky - 50, 6, -1], [kx - 18, ky - 62, 5, 1], [kx + 12, ky - 74, 4, 0]); // 무너진 틈 바로 위
  fly.sort((A, B) => A[1] - B[1]);
  for (const [x, y, s, tl] of fly) cube(x, y, s, tl, 0.9 + hash(Math.round(x), Math.round(y), S) * 0.2);
  for (let k = 0; k < 18; k++) R(kx + 10 + hash(k, 87, S) * 100, ky - 20 - hash(k, 88, S) * 70, 1, 1, '#c2bcae'); // 멈춘 먼지
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 8층 사냥꾼 오두막: 검은 통나무를 쌓은 벽 · 이끼 낀 너와 지붕 · 처마에 걸린 가죽과 뿔 · 문 옆 장작더미 */
function huntHut(b: Building) {
  const Hw = b.h, top = Hw + 34;
  const cv = canvasFor(b, top, 14);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 37 + j0 * 13;
  walls(cv, b, Hw, (face, u, z) => {
    const log = Math.floor(z / 7), dz = z % 7;
    if (dz === 0) return '#080604';
    const c = shade(face === 0 ? '#2a221a' : '#1a1610', 0.8 + hash(log, Math.floor(u / 40), seed) * 0.3);
    return dz === 1 ? shade(c, 1.35) : dz === 6 ? shade(c, 0.7) : c;
  });
  { const [dx, dy] = P(i0 + w * 0.45, j1, 0); R(dx - 7, dy - 26, 14, 26, '#0a0806'); R(dx - 7, dy - 27, 14, 2, '#4a3a26'); } // 문
  { const [wx, wy] = P(i0 + w * 0.8, j1, 0); R(wx - 4, wy - Hw * 0.62, 8, 6, '#c86a2a'); R(wx - 4, wy - Hw * 0.62 + 2, 8, 1, '#2a1a10'); } // 희미한 불빛 창
  // 지붕
  const zr = Hw, rise = 22 + Math.min(w, d) * 4, jm = (j0 + j1) / 2;
  poly([P(i0 - 0.2, j1 + 0.25, zr - 2), P(i1 + 0.2, j1 + 0.25, zr - 2), P(i1 + 0.2, jm, zr + rise), P(i0 - 0.2, jm, zr + rise)], '#1e2414');
  poly([P(i1 + 0.2, j1 + 0.25, zr - 2), P(i1 + 0.2, jm, zr + rise), P(i1 + 0.2, j0 - 0.25, zr - 2)], '#14180c');
  for (let q = 0; q < 6; q++) { const t = (q + 0.5) / 6; line(P(i0 - 0.2 + (i1 - i0 + 0.4) * t, j1 + 0.25, zr - 2), P(i0 - 0.2 + (i1 - i0 + 0.4) * t, jm, zr + rise), 1, '#0e120a'); }
  for (let q = 0; q < 10; q++) { const [x, y] = P(i0 + hash(q, 3, seed) * w, j1 - hash(q, 4, seed) * d * 0.4, zr + rise * 0.4); R(x, y, 4, 2, '#3a5226'); } // 이끼
  // 처마의 가죽 · 뿔
  for (let q = 0; q < 3; q++) {
    const [x, y] = P(i0 + w * (0.2 + q * 0.3), j1 + 0.25, zr - 4);
    if (q === 1) { line([x, y], [x - 8, y - 12], 2, '#c8bca0'); line([x, y], [x + 8, y - 12], 2, '#c8bca0'); line([x - 6, y - 8], [x - 11, y - 9], 1.5, '#ddd2b6'); line([x + 6, y - 8], [x + 11, y - 9], 1.5, '#ddd2b6'); R(x - 3, y - 2, 6, 5, BONE); }
    else { R(x, y, 1, 6, '#8a7a5a'); poly([[x - 5, y + 6], [x + 5, y + 6], [x + 6, y + 22], [x, y + 18], [x - 6, y + 22]], q ? '#3a2618' : '#4a3020'); }
  }
  // 장작더미
  { const [x, y] = P(i1, j1 - 0.6, 0); for (let r0 = 0; r0 < 3; r0++) for (let q = 0; q < 4 - r0; q++) { R(x + 4 + q * 6 + r0 * 3, y - 6 - r0 * 5, 6, 5, '#4a3a26'); R(x + 5 + q * 6 + r0 * 3, y - 5 - r0 * 5, 3, 3, '#8a7050'); } }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 9층 시계집: 좁고 높은 잿빛 돌집 · 박공 위에 큰 시계 (집마다 다른 시각에 멈춰 있다) · 길쭉한 창 */
function clockHouse(b: Building) {
  const Hw = b.h, top = Hw + 46;
  const cv = canvasFor(b, top, 14);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 41 + j0 * 7;
  const LW = w * (TW / 2), RWd = d * (TW / 2);
  walls(cv, b, Hw, (face, u, z) => {
    const L = face === 0 ? LW : RWd, n = Math.max(1, Math.round(L / 22)), cell = L / n, uu = u % cell;
    const win = uu > cell * 0.35 && uu < cell * 0.65 && z > 18 && (z % 34) > 6 && (z % 34) < 26 && z < Hw - 10;
    if (win) return hash(Math.floor(u / cell), Math.floor(z / 34), seed) < 0.15 ? '#6a5a3a' : '#141418';
    if (z < 8) return face === 0 ? '#2a2a2c' : '#1c1c1e';
    const row = Math.floor(z / 8), off = row % 2 ? 6 : 0;
    if (z % 8 === 0 || (u + off) % 13 === 0) return face === 0 ? '#3e3c38' : '#2a2826';
    return shade(face === 0 ? '#625e58' : '#46423e', 0.85 + hash((u + off) >> 3, row, seed) * 0.25);
  });
  { const [dx, dy] = P(i0 + w * 0.5, j1, 0); R(dx - 6, dy - 22, 12, 22, '#2a2018'); R(dx - 7, dy - 24, 14, 3, '#6a5a3a'); }
  // 박공 지붕 (남쪽 면에 삼각 박공)
  const zr = Hw, zt = Hw + 30, im = (i0 + i1) / 2;
  poly([P(i0, j1, zr), P(i1, j1, zr), P(im, j1, zt)], '#56524c');
  poly([P(i1, j1, zr), P(i1, j0, zr), P(im, j0, zt), P(im, j1, zt)], '#2e2e34');
  line(P(im, j1, zt), P(im, j0, zt), 2, '#4a4a52');
  // 박공의 시계
  const [mx, my] = P(im, j1, zr + 10);
  g.fillStyle = '#8a7240'; g.beginPath(); g.ellipse(mx, my, 10, 11, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8e2d0'; g.beginPath(); g.ellipse(mx, my, 8, 9, 0, 0, Math.PI * 2); g.fill();
  const ah = hash(1, 2, seed) * Math.PI * 2, am = hash(3, 4, seed) * Math.PI * 2;
  line([mx, my], [mx + Math.sin(ah) * 4, my - Math.cos(ah) * 5], 2, '#1a1a1c'); line([mx, my], [mx + Math.sin(am) * 6, my - Math.cos(am) * 7], 1, '#1a1a1c');
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 8층 루카의 사육장: 검은 나무 울짱 · 쇠창살 우리 셋 (안에 웅크린 그림자와 빛나는 눈) · 낮은 판잣집 · 문 앞 고깃덩이 갈고리 */
function kennel(b: Building) {
  const Hw = b.h, top = Hw + 30;
  const cv = canvasFor(b, top, 16);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 19 + j0 * 23;
  // 뒤쪽 판잣집 (검은 나무)
  const hb: Building = { ...b, i0: i0 + w * 0.45, j0, w: w * 0.55, d: d * 0.6 };
  walls(cv, hb, Hw, (face, u, z) => { if (u % 9 === 0) return '#060504'; return shade(face === 0 ? '#1e1a14' : '#141210', 0.8 + hash(Math.floor(u / 9), Math.floor(z / 20), seed) * 0.3); });
  { const ii0 = hb.i0, ii1 = hb.i0 + hb.w, jj1 = hb.j0 + hb.d; poly([P(ii0 - 0.1, jj1 + 0.15, Hw), P(ii1 + 0.1, jj1 + 0.15, Hw), P(ii1 + 0.1, j0, Hw + 16), P(ii0 - 0.1, j0, Hw + 16)], '#2a2620'); poly([P(ii1 + 0.1, jj1 + 0.15, Hw), P(ii1 + 0.1, j0, Hw + 16), P(ii1 + 0.1, j0 - 0.1, Hw)], '#1a1814'); }
  // 쇠창살 우리 셋 (앞줄)
  const cage = (ci: number, cj: number, cw: number, ch: number, k: number) => {
    const A = P(ci, cj + 0.8, 0), B = P(ci + cw, cj + 0.8, 0), C = P(ci + cw, cj, 0);
    poly([[A[0], A[1] - ch], [B[0], B[1] - ch], [C[0], C[1] - ch], [C[0] + (A[0] - B[0]), C[1] - ch + (A[1] - B[1])]], '#1a1a1c'); // 지붕
    poly([[A[0], A[1]], [B[0], B[1]], [B[0], B[1] - ch], [A[0], A[1] - ch]], '#0a0a0c'); // 안의 어둠
    // 웅크린 짐승 그림자와 눈
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    g.fillStyle = '#16141a'; g.beginPath(); g.ellipse(mx, my - 8, 12, 7, 0, 0, Math.PI * 2); g.fill();
    if (hash(k, 7, seed) < 0.8) { R(mx - 5, my - 12, 2, 1, k % 2 ? '#d8ff6a' : '#ff5a3a'); R(mx - 1, my - 12, 2, 1, k % 2 ? '#d8ff6a' : '#ff5a3a'); }
    for (let q = 0; q <= 8; q++) { const t = q / 8, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t; line([x, y], [x, y - ch], q === 0 || q === 8 ? 3 : 1.5, q === 0 || q === 8 ? '#3a3a40' : '#5a5a62'); }
    for (let q = 0; q <= 4; q++) { const t = q / 4, x = B[0] + (C[0] - B[0]) * t, y = B[1] + (C[1] - B[1]) * t; line([x, y], [x, y - ch], 1.5, '#3e3e46'); }
    line([A[0], A[1] - ch], [B[0], B[1] - ch], 2, '#4a4a52'); line([A[0], A[1] - ch * 0.5], [B[0], B[1] - ch * 0.5], 1, '#4a4a52');
    R(B[0] - 10, (A[1] + B[1]) / 2 - ch * 0.5 - 2, 4, 5, '#7a6a3a'); // 자물통
  };
  cage(i0 + 0.05, j1 - 1, 1.2, 26, 0); cage(i0 + 1.35, j1 - 1, 1.1, 22, 1); cage(i0 + 2.55, j1 - 1, 1.3, 30, 2);
  // 검은 나무 울짱 (오른쪽 옆)
  for (let q = 0; q <= 6; q++) { const [x, y] = P(i1, j1 - (q / 6) * d, 0); line([x, y], [x, y - 22 - (q % 2) * 4], 3, '#16130e'); R(x - 1, y - 26 - (q % 2) * 4, 3, 3, '#16130e'); }
  { const a = P(i1, j1, 14), c = P(i1, j0, 14); line(a, c, 2, '#2a2218'); }
  // 갈고리에 걸린 고깃덩이
  { const [x, y] = P(i0 + w * 0.5, j1 - 0.2, 40); line([x, y - 10], [x, y], 1, '#6a6a70'); g.fillStyle = '#7a2a20'; g.beginPath(); g.ellipse(x, y + 7, 5, 7, 0, 0, Math.PI * 2); g.fill(); R(x - 2, y + 4, 3, 3, '#e8dcc8'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 9층 템포의 낡은 우체국: 바랜 붉은 벽돌 · 아치 문 위 '우편' 나팔 문장 · 정면에 시계 다섯 (저마다 다른 시각) · 문 옆 녹슨 우체통 */
function oldPost(b: Building) {
  const Hw = b.h, top = Hw + 34;
  const cv = canvasFor(b, top, 16);
  const { g, P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 43 + j0 * 29;
  walls(cv, b, Hw, (face, u, z) => {
    if (z < 10) return face === 0 ? '#2a2624' : '#1c1a18';
    if (z > Hw - 8) return face === 0 ? '#6a5a3a' : '#4a3e28';
    const row = Math.floor(z / 7), off = row % 2 ? 6 : 0;
    if (z % 7 === 0 || (u + off) % 12 === 0) return face === 0 ? '#3a2420' : '#2a1a16';
    return shade(face === 0 ? '#6a3a30' : '#4a2a24', 0.8 + hash((u + off) >> 3, row, seed) * 0.3);
  });
  // 아치 문
  { const [dx, dy] = P(i0 + w * 0.5, j1, 0); R(dx - 9, dy - 30, 18, 30, '#16120e'); g.fillStyle = '#16120e'; g.beginPath(); g.arc(dx, dy - 30, 9, Math.PI, 0); g.fill(); g.strokeStyle = '#8a7240'; g.lineWidth = 2; g.beginPath(); g.arc(dx, dy - 30, 10, Math.PI, 0); g.stroke(); R(dx - 1, dy - 18, 2, 6, '#c9a23e');
    // 나팔 문장
    const ny = dy - 50; R(dx - 12, ny - 6, 24, 12, '#2a3a5a'); g.fillStyle = '#c9a23e'; g.beginPath(); g.moveTo(dx - 8, ny - 1); g.lineTo(dx + 4, ny - 3); g.lineTo(dx + 9, ny - 6); g.lineTo(dx + 9, ny + 6); g.lineTo(dx + 4, ny + 3); g.lineTo(dx - 8, ny + 1); g.closePath(); g.fill(); g.beginPath(); g.arc(dx - 3, ny + 4, 3, 0, Math.PI); g.strokeStyle = '#c9a23e'; g.lineWidth = 1; g.stroke(); }
  // 시계 다섯: 앞면 위에 한 줄
  for (let q = 0; q < 5; q++) {
    const [cx, cy] = P(i0 + w * (0.1 + q * 0.2), j1, Hw * 0.78);
    g.fillStyle = '#8a7240'; g.beginPath(); g.ellipse(cx, cy, 7, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = q === 2 ? '#f4f0e4' : '#e0dac8'; g.beginPath(); g.ellipse(cx, cy, 5.5, 6.5, 0, 0, Math.PI * 2); g.fill();
    const ah = hash(q, 11, seed) * Math.PI * 2, am = hash(q, 12, seed) * Math.PI * 2;
    line([cx, cy], [cx + Math.sin(ah) * 3, cy - Math.cos(ah) * 3.5], 1.5, '#1a1a1c'); line([cx, cy], [cx + Math.sin(am) * 4.5, cy - Math.cos(am) * 5], 1, '#1a1a1c');
  }
  // 지붕: 낮은 맞배 · 꼭대기 풍향계(멈춘 바람)
  const zr = Hw, zt = Hw + 20, jm = (j0 + j1) / 2;
  poly([P(i0 - 0.1, j1 + 0.15, zr), P(i1 + 0.1, j1 + 0.15, zr), P(i1 + 0.1, jm, zt), P(i0 - 0.1, jm, zt)], '#2a3448');
  poly([P(i1 + 0.1, j1 + 0.15, zr), P(i1 + 0.1, jm, zt), P(i1 + 0.1, j0 - 0.15, zr)], '#1c2232');
  { const [tx, ty] = P((i0 + i1) / 2, jm, zt); line([tx, ty], [tx, ty - 18], 2, '#4a4a52'); poly([[tx, ty - 18], [tx + 12, ty - 16], [tx, ty - 14]], '#8a7240'); }
  // 녹슨 우체통
  { const [x, y] = P(i1 - 0.1, j1 + 0.4, 0); R(x - 5, y - 24, 10, 24, '#7a2a20'); R(x - 5, y - 24, 10, 3, '#9a3a2a'); g.fillStyle = '#7a2a20'; g.beginPath(); g.arc(x, y - 24, 5, Math.PI, 0); g.fill(); R(x - 3, y - 18, 6, 1, '#141210'); R(x + 1, y - 12, 2, 6, '#4a3a2a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 60차 3단계 10~13층: 부패의 궁정 · 무명의 서고 · 왕관 없는 황궁 · 심연의 옥좌 ─────────
/** 상자 하나 (앞 왼쪽 면 · 오른쪽 면 · 윗면) */
function box(cv: Cv, a0: number, a1: number, c0: number, c1: number, z0: number, z1: number, top: string, left: string, right: string) {
  const { P, poly } = cv;
  poly([P(a0, c1, z0), P(a1, c1, z0), P(a1, c1, z1), P(a0, c1, z1)], left);
  poly([P(a1, c1, z0), P(a1, c0, z0), P(a1, c0, z1), P(a1, c1, z1)], right);
  poly([P(a0, c0, z1), P(a1, c0, z1), P(a1, c1, z1), P(a0, c1, z1)], top);
}
const ell = (cv: Cv, x: number, y: number, rx: number, ry: number, col: string) => { const g = cv.g; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); };
/** 촛불 (가는 초 · 흘러내린 촛농 · 작은 불꽃) */
function candle(cv: Cv, x: number, y: number, h = 8) { const { R } = cv; R(x - 1, y - h, 3, h, '#e8dcb0'); R(x + 1, y - h + 2, 1, 3, '#d8cca0'); R(x - 1, y - 2, 4, 2, '#d8cca0'); R(x, y - h - 3, 1, 3, '#ffb04a'); R(x, y - h - 4, 1, 1, '#fff0a0'); }

/** 10층 한가운데: 썩은 연회상 — 받침 위의 긴 식탁, 얼룩진 식탁보, 곰팡이 핀 고기 접시들, 가운데 무너질 듯한 케이크 탑과 꼭대기의 해골, 양옆 촛대 */
function rotIdol(b: Building) {
  const top = b.h + 30;
  const cv = canvasFor(b, top, 24);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  plinth(cv, b, 0, 6, 0.02, '#3a341e', '#2a2614', '#1e1a0c');
  const a0 = i0 + 0.2, a1 = i1 - 0.2, c0 = j0 + 0.55, c1 = j1 - 0.55, tz = 24;
  for (const [x, y] of [[a0 + 0.1, c1 - 0.1], [a1 - 0.1, c1 - 0.1], [a1 - 0.1, c0 + 0.1]] as const) { const [lx, ly] = P(x, y, 6); line([lx, ly], [lx, ly - (tz - 6)], 3, '#2a1e10'); }
  box(cv, a0, a1, c0, c1, tz - 3, tz, '#c8b890', '#a89870', '#86784e');
  // 식탁보 늘어진 자락 (앞)
  for (let q = 0; q < 14; q++) { const t = q / 14, x0 = a0 + (a1 - a0) * t, x1 = a0 + (a1 - a0) * (t + 1 / 14), hang = 6 + (q % 3) * 3; poly([P(x0, c1, tz - 3), P(x1, c1, tz - 3), P(x1, c1, tz - 3 - hang), P(x0, c1, tz - 3 - hang + 2)], q % 2 ? '#b8a880' : '#a89870'); }
  for (let k = 0; k < 10; k++) { const [x, y] = P(a0 + hash(k, 1, i0) * (a1 - a0), c0 + hash(k, 2, i0) * (c1 - c0), tz); ell(cv, x, y, 2 + hash(k, 3, i0) * 3, 1.4, k % 3 ? '#6a2a1a' : '#5a6a2a'); } // 얼룩
  // 접시와 썩은 고기
  for (let k = 0; k < 6; k++) { const u = a0 + 0.3 + (k % 3) * ((a1 - a0 - 0.6) / 2), v = k < 3 ? c1 - 0.2 : c0 + 0.25, [x, y] = P(u, v, tz); ell(cv, x, y, 7, 3, '#c8c2b6'); ell(cv, x, y - 2, 5, 3, '#5a3a1e'); ell(cv, x - 1, y - 3, 3, 1.6, '#7a4a28'); ell(cv, x + 2, y - 3, 1.6, 1, '#7a8a2a'); R(x - 6, y - 1, 1, 4, BONE); }
  // 가운데 케이크 탑
  const [cx, cy] = P((a0 + a1) / 2, (c0 + c1) / 2, tz);
  const tiers: [number, number][] = [[22, 26], [16, 24], [11, 22], [7, 18]];
  let z = 0;
  tiers.forEach(([rr, hh], k) => {
    const y = cy - z;
    R(cx - rr, y - hh, rr * 2, hh, shade('#c8b890', 0.95 - k * 0.04)); R(cx + rr * 0.3, y - hh, rr * 0.7, hh, shade('#a89870', 0.95 - k * 0.04));
    ell(cv, cx, y, rr, rr * 0.35, '#8a7a50'); ell(cv, cx, y - hh, rr, rr * 0.35, '#d8c8a0');
    for (let q = 0; q < 5; q++) R(cx - rr + 2 + q * (rr * 2 - 4) / 5, y - hh, 2, 3 + hash(q, k, i0) * 6, '#e8dcc0'); // 흘러내린 크림
    for (let q = 0; q < 4; q++) ell(cv, cx - rr * 0.7 + hash(q, k + 9, i0) * rr * 1.4, y - hh * (0.3 + hash(q, k + 19, i0) * 0.5), 2 + hash(q, k, i0) * 2, 1.6, '#5a7a2a'); // 곰팡이
    z += hh;
  });
  { const y = cy - z - 6; R(cx - 5, y - 4, 11, 9, BONE); R(cx - 3, y - 1, 2, 2, HOLE); R(cx + 2, y - 1, 2, 2, HOLE); R(cx - 2, y + 4, 6, 2, BONE2); R(cx - 6, y - 8, 13, 3, '#c9a23e'); for (let q = 0; q < 4; q++) R(cx - 6 + q * 4, y - 11, 2, 3, '#c9a23e'); } // 왕관 쓴 해골
  // 양옆 촛대
  for (const sd of [-1, 1]) {
    const [bx, by] = P(sd < 0 ? a0 + 0.25 : a1 - 0.25, (c0 + c1) / 2, tz);
    line([bx, by], [bx, by - 46], 2, '#8a7a3a'); line([bx - 9, by - 34], [bx + 9, by - 34], 2, '#8a7a3a');
    for (const dx of [-9, 0, 9]) candle(cv, bx + dx, by - (dx ? 34 : 46), 7);
    R(bx - 4, by - 2, 8, 2, '#6a5a2a');
  }
  // 바닥에 흩어진 것: 엎어진 잔 · 뼈 · 파리
  for (let k = 0; k < 10; k++) { const [x, y] = P(i0 + hash(k, 41, i0) * w, j1 - hash(k, 42, i0) * 0.4, 6); if (k % 3 === 0) skull(cv, x, y, 1); else R(x - 3, y, 6, 1, BONE2); }
  for (let k = 0; k < 22; k++) R(cx - 40 + hash(k, 51, i0) * 80, cy - 20 - hash(k, 52, i0) * (z + 30), 1, 1, '#0a0806');
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 13층 한가운데: 검은 옥좌 — 세 단 흑요석 단 위의 거대한 빈 옥좌. 등받이는 부서진 별처럼 뾰족하게 솟고, 금마다 보랏빛 · 둘레에 떠 있는 돌조각 */
function abyssIdol(b: Building) {
  const top = b.h + 50;
  const cv = canvasFor(b, top, 30);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  plinth(cv, b, 0, 8, 0.02, '#1e1a26', '#16121c', '#0e0c14');
  plinth(cv, b, 8, 16, 0.45, '#26222e', '#1a1622', '#121018');
  plinth(cv, b, 16, 24, 0.9, '#2e2a38', '#201c28', '#16121e');
  for (const k of [0.02, 0.45, 0.9]) { const z = k === 0.02 ? 8 : k === 0.45 ? 16 : 24; line(P(i0 + k, j1 - k, z), P(i1 - k, j1 - k, z), 1, '#7a4aff'); }
  const a0 = i0 + 1.15, a1 = i1 - 1.15, c0 = j0 + 1.1, c1 = j1 - 1.4, sz = 24;
  // 좌대 · 팔걸이
  box(cv, a0, a1, c0 + 0.4, c1, sz, sz + 18, '#2a2634', '#1c1824', '#121018');
  box(cv, a0 - 0.15, a0 + 0.2, c0 + 0.3, c1, sz + 18, sz + 34, '#2e2a38', '#1e1a26', '#141018');
  box(cv, a1 - 0.2, a1 + 0.15, c0 + 0.3, c1, sz + 18, sz + 34, '#2e2a38', '#1e1a26', '#141018');
  // 높은 등받이 (뒤쪽 · 뾰족한 끝 다섯)
  const [bl, bt] = P(a0 - 0.1, c0 + 0.2, sz + 18), [br, brt] = P(a1 + 0.1, c0 + 0.2, sz + 18);
  const H = b.h - 30;
  const spikes: [number, number][] = [[0, 0.62], [0.16, 0.82], [0.32, 0.7], [0.5, 1], [0.68, 0.7], [0.84, 0.82], [1, 0.62]];
  const pts: [number, number][] = [[bl, bt]];
  spikes.forEach(([t, h2], k) => { const x = bl + (br - bl) * t, y = bt + (brt - bt) * t - H * h2; pts.push([x, y]); if (k < spikes.length - 1) { const t2 = (t + spikes[k + 1][0]) / 2; pts.push([bl + (br - bl) * t2, bt + (brt - bt) * t2 - H * Math.min(h2, spikes[k + 1][1]) * 0.82]); } });
  pts.push([br, brt]);
  poly(pts, '#141018');
  const inner = pts.map(([x, y], k) => [x + (k === 0 ? 8 : k === pts.length - 1 ? -8 : 0), y + 10] as [number, number]); poly(inner, '#1e1a26');
  // 등받이 안의 밤하늘 (별 몇 개)
  { const mx = (bl + br) / 2, my = (bt + brt) / 2 - H * 0.55; ell(cv, mx, my, 16, 22, '#06040e'); for (let k = 0; k < 9; k++) R(mx - 12 + hash(k, 61, i0) * 24, my - 18 + hash(k, 62, i0) * 36, 1, 1, k % 3 ? '#b8c0ff' : '#ffffff'); }
  // 보랏빛 금
  for (let k = 0; k < 5; k++) { let x = bl + 10 + hash(k, 71, i0) * (br - bl - 20), y = bt - H * (0.15 + hash(k, 72, i0) * 0.4); for (let q = 0; q < 6; q++) { const nx = x + (hash(k, q + 80, i0) - 0.5) * 8, ny = y + 3 + hash(k, q + 90, i0) * 5; line([x, y], [nx, ny], 1, q % 2 ? '#9a6aff' : '#5a2ac8'); x = nx; y = ny; } }
  // 떠 있는 돌조각 · 별빛
  for (let k = 0; k < 10; k++) { const x = (bl + br) / 2 - 70 + hash(k, 101, i0) * 140, y = bt - 20 - hash(k, 102, i0) * (H + 30), s = 3 + hash(k, 103, i0) * 7; poly([[x - s, y], [x, y - s * 0.7], [x + s, y], [x + s * 0.2, y + s * 0.8]], k % 2 ? '#26222e' : '#1a1622'); R(x - s * 0.5, y - 1, Math.max(1, s * 0.8), 1, '#4a4060'); }
  for (let k = 0; k < 18; k++) R((bl + br) / 2 - 80 + hash(k, 111, i0) * 160, bt + 20 - hash(k, 112, i0) * (H + 60), 1, 1, k % 4 ? '#a8b0ff' : '#ffffff');
  g.globalAlpha = 0.25; ell(cv, (bl + br) / 2, bt - H * 0.4, 50, 70, '#5a2ac8'); g.globalAlpha = 1;
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 10층 몰로의 고물 더미: 버려진 갑옷 · 투구 · 방패 · 부러진 칼이 산처럼 · 꼭대기에 꽂힌 깃대 · 녹물 */
function junkyard(b: Building) {
  const top = b.h + 24;
  const cv = canvasFor(b, top, 16);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 0);
  const [lx, ly] = P(i0, j1, 0), [rx, ry] = P(i1, j0, 0), [fx, fy] = P(i1, j1, 0);
  // 더미의 몸 (울퉁불퉁한 언덕)
  const hill: [number, number][] = [[lx, ly], [fx, fy], [rx, ry]];
  for (let q = 0; q <= 12; q++) { const t = q / 12, x = rx + (lx - rx) * t, y = ry + (ly - ry) * t - Math.sin(t * Math.PI) * b.h - (hash(q, 1, i0) - 0.5) * 12; hill.push([x, y]); }
  poly(hill, '#3a3028');
  poly([[fx, fy], [rx, ry], ...hill.slice(3, 9)], '#2a2220');
  const METAL = ['#6a6460', '#7a6a5a', '#5a5450', '#8a7a6a', '#4a4440'], RUST = ['#7a3a1a', '#8a4a22', '#5a2a14'];
  for (let k = 0; k < 46; k++) {
    const t = hash(k, 3, i0), s = hash(k, 4, i0), x = rx + (lx - rx) * t + (fx - (rx + lx) / 2) * s * 0.6, y = ry + (ly - ry) * t - Math.sin(t * Math.PI) * b.h * (0.2 + hash(k, 5, i0) * 0.8) + (fy - (ry + ly) / 2) * s * 0.6;
    const kind = k % 5, col = METAL[k % METAL.length];
    if (kind === 0) { ell(cv, x, y, 6, 5, col); R(x - 4, y, 8, 2, '#1a1614'); R(x - 1, y - 4, 2, 2, '#9a948a'); } // 투구
    else if (kind === 1) { ell(cv, x, y, 7, 8, col); ell(cv, x, y, 3, 3, '#c9a23e'); } // 방패
    else if (kind === 2) { const a = hash(k, 6, i0) * Math.PI - Math.PI / 2; line([x, y], [x + Math.cos(a) * 18, y - Math.abs(Math.sin(a)) * 18 - 6], 2, '#9a9a9e'); R(x - 3, y - 1, 6, 2, '#5a4a2a'); } // 칼
    else if (kind === 3) { poly([[x - 7, y - 6], [x + 7, y - 6], [x + 5, y + 6], [x - 5, y + 6]], col); R(x - 1, y - 6, 2, 12, '#2a2622'); } // 흉갑
    else { R(x - 4, y - 2, 8, 4, RUST[k % RUST.length]); }
  }
  // 깃대와 찢긴 천 · 녹물
  { const [tx, ty] = [cx, cy - b.h + 4]; line([tx, ty], [tx + 3, ty - 30], 2, '#3a3028'); poly([[tx + 3, ty - 30], [tx + 18, ty - 27], [tx + 12, ty - 22], [tx + 17, ty - 18], [tx + 3, ty - 20]], '#5a4a2a'); }
  for (let k = 0; k < 6; k++) { const [x, y] = P(i0 + 0.3 + hash(k, 21, i0) * (w - 0.6), j1 + 0.1, 0); ell(cv, x, y, 6, 2, '#4a2a14'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 11층 무명의 서고: 잿빛 돌 몸채 · 길고 좁은 아치 창 · 앞의 기둥 넷 · 둥근 지붕 · 창틈과 문에서 쪽지가 새어 나와 날린다 */
function library(b: Building) {
  const Hw = Math.round(b.h * 0.62), top = b.h + 40;
  const cv = canvasFor(b, top, 22);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, seed = i0 * 31 + j0;
  walls(cv, b, Hw, (face, u, z) => {
    const row = Math.floor(z / 8), dz = z % 8, col = Math.floor((u + (row % 2) * 9) / 18);
    if (dz === 0 || (u + (row % 2) * 9) % 18 === 0) return face === 0 ? '#2a2620' : '#1e1a16';
    return shade(face === 0 ? '#6a645a' : '#4a463e', 0.86 + hash(row, col, seed) * 0.22);
  });
  // 아치 창 (불빛 없는 검은 창 · 안에 책장 그림자)
  for (let q = 0; q < 5; q++) { const t = (q + 0.5) / 5, [x, y] = P(i0 + w * t, j1, 0); R(x - 5, y - Hw + 14, 10, Hw - 34, '#14120e'); ell(cv, x, y - Hw + 14, 5, 5, '#14120e'); for (let z = 0; z < 4; z++) R(x - 4, y - Hw + 22 + z * ((Hw - 40) / 4), 8, 1, '#3a2a1a'); R(x - 6, y - 20, 12, 2, '#8a8478'); }
  for (let q = 0; q < 3; q++) { const t = (q + 0.5) / 3, [x, y] = P(i1, j1 - d * t, 0); R(x - 4, y - Hw + 16, 8, Hw - 38, '#0e0c0a'); ell(cv, x, y - Hw + 16, 4, 4, '#0e0c0a'); }
  // 처마 · 앞 기둥 넷 · 문
  box(cv, i0 - 0.1, i1 + 0.1, j0 - 0.1, j1 + 0.1, Hw, Hw + 8, '#7a746a', '#5a564c', '#3e3a34');
  for (let q = 0; q < 4; q++) { const t = 0.2 + q * 0.2, [x, y] = P(i0 + w * t, j1 + 0.35, 0); R(x - 4, y - Hw, 8, Hw, '#8a8478'); R(x + 2, y - Hw, 2, Hw, '#6a645a'); R(x - 6, y - Hw, 12, 4, '#9a948a'); R(x - 6, y - 4, 12, 4, '#6a645a'); }
  { const [dx, dy] = P(i0 + w * 0.5, j1, 0); R(dx - 9, dy - 34, 18, 34, '#0a0806'); ell(cv, dx, dy - 34, 9, 8, '#0a0806'); R(dx - 10, dy - 2, 20, 2, '#3a3428'); }
  // 둥근 지붕 (돔 · 납빛 · 꼭대기 깃펜 모양 첨탑)
  const [mx, my] = P(i0 + w / 2, j0 + d / 2, Hw + 8);
  const rr = Math.min(w, d) * 13;
  g.fillStyle = '#3a4048'; g.beginPath(); g.ellipse(mx, my, rr, rr * 0.9, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#2a3036'; g.beginPath(); g.ellipse(mx + rr * 0.25, my, rr * 0.75, rr * 0.88, 0, Math.PI * 1.5, 0); g.fill();
  for (let q = 1; q < 6; q++) { const a = Math.PI + (q / 6) * Math.PI; line([mx, my - rr * 0.9], [mx + Math.cos(a) * rr, my + Math.sin(a) * rr * 0.9], 1, '#22262c'); }
  ell(cv, mx, my, rr, 4, '#5a564c');
  line([mx, my - rr * 0.9], [mx + 4, my - rr * 0.9 - 26], 3, '#e8e0cc'); line([mx + 1, my - rr * 0.9 - 4], [mx + 5, my - rr * 0.9 - 24], 1, '#a8a090');
  // 날리는 쪽지
  for (let k = 0; k < 16; k++) { const x = mx - 80 + hash(k, 31, seed) * 160, y = my - 20 + hash(k, 32, seed) * (Hw + 30); poly([[x, y], [x + 5, y + 1], [x + 4, y + 6], [x - 1, y + 5]], k % 3 ? '#e8e0cc' : '#c0b498'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 12층 레갈의 회관 (망한 나라들의 회관): 검은 대리석 몸채 · 금 띠 · 앞면에 줄지어 걸린 망국의 깃발들 · 지붕 위 찌그러진 양철 왕관 간판 */
function flaghall(b: Building) {
  const Hw = Math.round(b.h * 0.7), top = b.h + 36;
  const cv = canvasFor(b, top, 18);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, seed = i0 * 17 + j0;
  walls(cv, b, Hw, (face, u, z) => {
    if (z < 10) return face === 0 ? '#2a2826' : '#1c1a18';
    if (z === 10 || z === Hw - 8) return face === 0 ? '#c8a040' : '#8a7030';
    const v = Math.sin(u * 0.3 + z * 0.17 + hash(Math.floor(u / 12), Math.floor(z / 12), seed) * 3);
    return shade(face === 0 ? '#3a3632' : '#28241f', 0.9 + v * 0.08);
  });
  // 성가퀴 지붕
  box(cv, i0 - 0.08, i1 + 0.08, j0 - 0.08, j1 + 0.08, Hw, Hw + 6, '#4a4640', '#36322c', '#24201c');
  for (let q = 0; q < 8; q++) { const t = (q + 0.5) / 8; box(cv, i0 + w * t - 0.15, i0 + w * t + 0.15, j1 - 0.25, j1 + 0.05, Hw + 6, Hw + 14, '#4a4640', '#36322c', '#24201c'); }
  // 깃발
  const FLAGS = ['#4a2a6a', '#8a1a1a', '#1e2a5a', '#2a4a2a', '#a84a1a', '#141016', '#c8c2b6'];
  for (let q = 0; q < 7; q++) {
    const t = (q + 0.5) / 7, [x, y] = P(i0 + w * t, j1 + 0.05, Hw - 14), col = FLAGS[q], hh = 30 + hash(q, 1, seed) * 22;
    line([x - 5, y], [x + 5, y], 2, '#5a4a2a');
    poly([[x - 5, y + 1], [x + 5, y + 1], [x + 5, y + hh], [x + 1, y + hh - 6 - hash(q, 2, seed) * 5], [x - 2, y + hh - 1], [x - 5, y + hh - 8]], col);
    R(x - 2, y + 8, 4, 4, q === 6 ? '#8a1a1a' : '#c8a040'); if (hash(q, 3, seed) < 0.5) R(x - 4, y + hh * 0.6, 3, 4, '#0a0806'); // 문장 · 불탄 구멍
  }
  // 문
  { const [dx, dy] = P(i0 + w * 0.5, j1, 0); R(dx - 8, dy - 30, 16, 30, '#0a0806'); R(dx - 9, dy - 32, 18, 3, '#c8a040'); }
  // 양철 왕관 간판 (찌그러졌다)
  { const [cx, cy] = P(i0 + w * 0.5, j0 + d * 0.5, Hw + 14); poly([[cx - 18, cy], [cx - 18, cy - 14], [cx - 10, cy - 6], [cx - 3, cy - 20], [cx + 4, cy - 8], [cx + 11, cy - 16], [cx + 18, cy - 4], [cx + 18, cy]], '#a8a49a'); poly([[cx + 4, cy - 8], [cx + 11, cy - 16], [cx + 18, cy - 4], [cx + 18, cy], [cx + 4, cy]], '#7a766e'); R(cx - 18, cy - 3, 36, 3, '#6a665e'); line([cx - 18, cy], [cx - 18, cy + 8], 2, '#3a3630'); line([cx + 18, cy], [cx + 18, cy + 8], 2, '#3a3630'); R(cx - 1, cy - 12, 3, 3, '#a82030'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 12층 지옥 군주의 신전: 넓은 계단 받침 · 앞의 검은 기둥 여섯 · 뿔 달린 해골을 새긴 박공 · 붉게 달아오른 문 · 문 앞 화로 둘 */
function demonTemple(b: Building) {
  const top = b.h + 30;
  const cv = canvasFor(b, top, 26);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  for (let k = 0; k < 4; k++) plinth(cv, b, k * 5, k * 5 + 5, k * 0.28, shade('#2a2026', 1 + k * 0.06), shade('#1e161a', 1 + k * 0.06), shade('#140e12', 1 + k * 0.06));
  const bz = 20, a0 = i0 + 1.4, a1 = i1 - 1.4, c0 = j0 + 1.0, c1 = j1 - 1.4, Hw = Math.round(b.h * 0.55);
  box(cv, a0, a1, c0, c1, bz, bz + Hw, '#1e161a', '#2a2024', '#1a1216');
  // 문 (붉은 빛)
  { const [dx, dy] = P((a0 + a1) / 2, c1, bz); R(dx - 14, dy - 56, 28, 56, '#2a0606'); ell(cv, dx, dy - 56, 14, 12, '#2a0606'); g.globalAlpha = 0.7; R(dx - 10, dy - 50, 20, 50, '#a8140e'); ell(cv, dx, dy - 50, 10, 9, '#a8140e'); g.globalAlpha = 1; R(dx - 4, dy - 40, 8, 40, '#ff4a1a'); }
  // 앞 기둥 여섯 (주랑)
  const pc = c1 + 0.9;
  for (let q = 0; q < 6; q++) { const t = q / 5, [x, y] = P(a0 + 0.1 + (a1 - a0 - 0.2) * t, pc, bz); R(x - 6, y - Hw - 10, 12, Hw + 10, '#16101a'); R(x + 2, y - Hw - 10, 4, Hw + 10, '#0c080e'); R(x - 4, y - Hw - 10, 2, Hw + 10, '#2e2430'); R(x - 8, y - Hw - 14, 16, 5, '#2a2026'); R(x - 8, y - 4, 16, 4, '#2a2026'); }
  // 들보 · 박공
  box(cv, a0 - 0.2, a1 + 0.2, c0 - 0.1, pc + 0.3, bz + Hw + 10, bz + Hw + 20, '#2a2026', '#1e161a', '#140e12');
  const [pl, ply] = P(a0 - 0.2, pc + 0.3, bz + Hw + 20), [pr, pry] = P(a1 + 0.2, pc + 0.3, bz + Hw + 20), pm: Pt = [(pl + pr) / 2, (ply + pry) / 2 - 46];
  poly([[pl, ply], [pr, pry], pm], '#1e161a'); poly([[pl + 10, ply - 2], [pr - 10, pry - 2], [pm[0], pm[1] + 10]], '#2a2026');
  // 박공의 뿔 달린 해골
  { const [sx, sy] = [pm[0], pm[1] + 30]; ell(cv, sx, sy, 11, 9, BONE2); R(sx - 6, sy - 2, 4, 4, HOLE); R(sx + 2, sy - 2, 4, 4, HOLE); R(sx - 5, sy - 1, 1, 1, '#ff4a1a'); R(sx + 4, sy - 1, 1, 1, '#ff4a1a'); R(sx - 4, sy + 6, 8, 3, BONE3); line([sx - 8, sy - 6], [sx - 20, sy - 20], 3, BONE2); line([sx + 8, sy - 6], [sx + 20, sy - 20], 3, BONE2); line([sx - 20, sy - 20], [sx - 18, sy - 28], 2, BONE2); line([sx + 20, sy - 20], [sx + 18, sy - 28], 2, BONE2); }
  // 지붕 경사 (뒤로)
  { const [b0x, b0y] = P(a1 + 0.2, c0 - 0.1, bz + Hw + 20); poly([[pr, pry], [b0x, b0y], [b0x + (pm[0] - pr), b0y + (pm[1] - pry)], pm], '#140e12'); }
  // 문 앞 화로 둘
  for (const t of [0.15, 0.85]) { const [x, y] = P(a0 + (a1 - a0) * t, j1 - 0.3, 15); R(x - 6, y - 14, 12, 14, '#2a2026'); ell(cv, x, y - 14, 8, 3, '#3a2e34'); for (let q = 0; q < 5; q++) R(x - 5 + q * 2, y - 18 - hash(q, 3, i0) * 10, 2, 6, q % 2 ? '#ff6a1a' : '#ffb04a'); g.globalAlpha = 0.25; ell(cv, x, y - 20, 18, 14, '#ff4a1a'); g.globalAlpha = 1; }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 12층 신전 앞길의 열두 사도상: 저마다 다른 뿔 · 손에 든 것 (사도 번호 n) — 잿빛 돌, 받침에 이름 판 */
function apostle(b: Building) {
  const n = b.n ?? 0, top = b.h + 20;
  const cv = canvasFor(b, top, 22);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b;
  plinth(cv, b, 0, 14, 0.05, '#4a4448', '#363034', '#26222a');
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 14), H = b.h - 14;
  const st = '#5a5458', stL = '#7a7478', stD = '#3a3438';
  // 두루마기 몸
  poly([[cx - 10, cy], [cx + 10, cy], [cx + 7, cy - H * 0.66], [cx - 7, cy - H * 0.66]], st); poly([[cx + 2, cy], [cx + 10, cy], [cx + 7, cy - H * 0.66], [cx + 2, cy - H * 0.66]], stD);
  for (let q = 0; q < 3; q++) line([cx - 6 + q * 4, cy - 2], [cx - 4 + q * 3, cy - H * 0.6], 1, stD);
  // 머리 · 뿔 (번호마다 모양이 다르다)
  const hy = cy - H * 0.74; ell(cv, cx, hy, 6, 7, stL); R(cx - 3, hy - 1, 2, 2, stD); R(cx + 1, hy - 1, 2, 2, stD);
  const horn = n % 4;
  if (horn === 0) { line([cx - 4, hy - 5], [cx - 9, hy - 16], 2.5, stD); line([cx + 4, hy - 5], [cx + 9, hy - 16], 2.5, stD); }
  else if (horn === 1) { line([cx - 5, hy - 4], [cx - 12, hy - 8], 2.5, stD); line([cx - 12, hy - 8], [cx - 10, hy - 16], 2, stD); line([cx + 5, hy - 4], [cx + 12, hy - 8], 2.5, stD); line([cx + 12, hy - 8], [cx + 10, hy - 16], 2, stD); }
  else if (horn === 2) { for (let q = 0; q < 5; q++) line([cx - 6 + q * 3, hy - 6], [cx - 7 + q * 3.5, hy - 12 - (q % 2) * 4], 1.5, stD); }
  else { line([cx - 3, hy - 6], [cx - 2, hy - 20], 2.5, stD); line([cx + 3, hy - 6], [cx + 2, hy - 20], 2.5, stD); }
  // 손에 든 것
  const hand = n % 6, hx = cx + 10, hyy = cy - H * 0.45;
  line([cx + 6, cy - H * 0.6], [hx, hyy], 3, st);
  if (hand === 0) line([hx, hyy + 18], [hx, hyy - 30], 2, stD); // 지팡이
  else if (hand === 1) { R(hx - 3, hyy - 4, 7, 8, stL); R(hx - 2, hyy - 6, 5, 2, stD); } // 잔
  else if (hand === 2) { line([hx, hyy + 6], [hx + 2, hyy - 26], 2, '#8a8a90'); R(hx - 4, hyy + 4, 9, 2, stD); } // 칼
  else if (hand === 3) { R(hx - 4, hyy - 6, 8, 10, '#8a7a5a'); R(hx - 4, hyy - 6, 8, 1, stD); } // 책
  else if (hand === 4) { ell(cv, hx, hyy, 4, 4, '#c9a23e'); } // 금화
  else { for (let q = 0; q < 4; q++) R(hx - 1, hyy + q * 3, 2, 2, '#4a4e54'); } // 사슬
  // 이름 판
  { const [px, py] = P(i0 + w / 2, j0 + d, 7); R(px - 7, py - 4, 14, 5, '#8a7a5a'); R(px - 5, py - 2, 10, 1, '#3a3020'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 12층 지옥 군주의 상: 높은 받침 위에 선 거대한 뿔 달린 군주 — 펼친 날개 · 대검을 짚은 두 손 · 얼굴은 일부러 깎지 않은 매끈한 돌 */
function lordStatue(b: Building) {
  const top = b.h + 30;
  const cv = canvasFor(b, top, 60);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b;
  plinth(cv, b, 0, 12, 0.0, '#2a2228', '#1e181c', '#141014');
  plinth(cv, b, 12, 34, 0.35, '#342a32', '#261e24', '#1a1418');
  const [cx, cy] = P(i0 + w / 2, j0 + d / 2, 34), H = b.h - 34;
  const st = '#2e2630', stL = '#4a3e4a', stD = '#1a141c';
  // 날개
  for (const sd of [-1, 1]) {
    const pts: [number, number][] = [[cx + sd * 10, cy - H * 0.7], [cx + sd * 48, cy - H * 1.02], [cx + sd * 60, cy - H * 0.86], [cx + sd * 52, cy - H * 0.62], [cx + sd * 56, cy - H * 0.46], [cx + sd * 34, cy - H * 0.5], [cx + sd * 18, cy - H * 0.44]];
    poly(pts, stD); line([cx + sd * 10, cy - H * 0.7], [cx + sd * 48, cy - H * 1.02], 3, stL);
    for (let q = 0; q < 3; q++) line([cx + sd * (44 - q * 8), cy - H * (0.96 - q * 0.08)], [cx + sd * (26 - q * 4), cy - H * 0.5], 1, st);
  }
  // 몸 (긴 갑주 두루마기)
  poly([[cx - 16, cy], [cx + 16, cy], [cx + 13, cy - H * 0.7], [cx - 13, cy - H * 0.7]], st);
  poly([[cx + 3, cy], [cx + 16, cy], [cx + 13, cy - H * 0.7], [cx + 3, cy - H * 0.7]], stD);
  for (let q = 0; q < 5; q++) line([cx - 13, cy - H * (0.15 + q * 0.12)], [cx + 13, cy - H * (0.15 + q * 0.12)], 1, stL);
  // 어깨 · 머리 (얼굴 없음) · 뿔 왕관
  poly([[cx - 22, cy - H * 0.7], [cx + 22, cy - H * 0.7], [cx + 16, cy - H * 0.78], [cx - 16, cy - H * 0.78]], stL);
  const hy = cy - H * 0.86; ell(cv, cx, hy, 9, 11, '#3a303a'); ell(cv, cx - 2, hy - 2, 6, 8, '#4a3e4a');
  for (let q = 0; q < 5; q++) { const a = -Math.PI / 2 + (q - 2) * 0.42; line([cx + Math.cos(a) * 7, hy - 8], [cx + Math.cos(a) * 18, hy - 22 - (q === 2 ? 10 : 0)], 3 - Math.abs(q - 2) * 0.5, stD); }
  // 대검 (두 손으로 짚었다)
  line([cx, cy - H * 0.52], [cx, cy + 4], 6, '#4a4450'); line([cx - 1, cy - H * 0.5], [cx - 1, cy], 1, '#6a6470'); R(cx - 14, cy - H * 0.54, 28, 4, stD); R(cx - 5, cy - H * 0.62, 10, 8, st);
  ell(cv, cx - 5, cy - H * 0.58, 5, 4, stL); ell(cv, cx + 5, cy - H * 0.58, 5, 4, st);
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 13층 용의 뼈: 길게 누운 거대한 용의 해골 — 활처럼 휜 등뼈 · 하늘로 솟은 갈비뼈 · 뿔 달린 머리뼈와 벌린 턱 · 찢긴 막이 남은 날개뼈 · 가늘어지는 꼬리 */
function dragonBones(b: Building) {
  const top = b.h + 40;
  const cv = canvasFor(b, top, 40);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, jm = j0 + d / 2;
  const spine = (t: number): Pt => P(i0 + 0.6 + t * (w - 1.2), jm + Math.sin(t * Math.PI * 1.3) * 0.6, 10 + Math.sin(Math.min(1, t * 1.4) * Math.PI) * 40 * (t < 0.75 ? 1 : 0.4));
  // 땅에 박힌 그림자와 흩어진 작은 뼈
  for (let k = 0; k < 18; k++) { const [x, y] = P(i0 + hash(k, 1, i0) * w, j0 + hash(k, 2, i0) * d, 0); R(x - 3, y, 6, 1, BONE3); }
  // 오른쪽(뒤)부터 그린다: 꼬리 → 갈비 → 등뼈 → 머리
  // 날개뼈 (뒤쪽 하나는 땅에 늘어지고 · 앞쪽 하나는 하늘로)
  { const [sx, sy] = spine(0.32); const fingers: [number, number][] = [[60, -b.h * 0.95], [86, -b.h * 0.7], [100, -b.h * 0.42], [92, -b.h * 0.18]];
    const tips = fingers.map(([dx, dy]) => [sx + dx * 0.9, sy + dy * 0.9 - 10] as Pt);
    for (let q = 0; q < tips.length - 1; q++) poly([[sx, sy - 6], tips[q], [(tips[q][0] + tips[q + 1][0]) / 2 - 6, (tips[q][1] + tips[q + 1][1]) / 2 + 14], tips[q + 1]], q % 2 ? 'rgba(58,40,52,0.95)' : 'rgba(46,30,42,0.95)');
    line([sx, sy - 6], [sx + 30, sy - b.h * 0.8], 5, BONE2); for (const tp of tips) line([sx + 30, sy - b.h * 0.8], tp, 2.4, BONE); }
  // 갈비뼈
  for (let q = 0; q < 11; q++) { const t = 0.2 + q * 0.045, [x, y] = spine(t), hh = 34 + Math.sin((q / 10) * Math.PI) * 30; for (const sd of [-1, 1]) { const ex = x + sd * (14 + Math.sin((q / 10) * Math.PI) * 10), ey = y + 18; const g = cv.g; g.strokeStyle = sd < 0 ? BONE2 : BONE; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sd * (24 + hh * 0.3), y - hh * 0.2, ex, ey); g.stroke(); } }
  // 등뼈 마디 · 등가시
  for (let q = 0; q <= 40; q++) { const t = q / 40, [x, y] = spine(t), s = t < 0.1 ? 5 : 6 - t * 4; ell(cv, x, y, s + 1, s, q % 2 ? BONE2 : BONE); if (q % 3 === 0 && t < 0.8) { line([x, y - s], [x - 2, y - s - 10 + t * 6], 2, BONE2); } }
  // 꼬리 끝
  { const [x, y] = spine(1); line([x, y], [x + 30, y + 16], 3, BONE2); line([x + 30, y + 16], [x + 44, y + 12], 2, BONE3); poly([[x + 44, y + 12], [x + 54, y + 4], [x + 50, y + 16]], BONE2); }
  // 머리뼈 (앞쪽 · 땅에 턱을 괴었다)
  { const [hx, hy] = P(i0 + 0.3, jm + 0.4, 18);
    poly([[hx - 34, hy + 6], [hx - 6, hy - 18], [hx + 20, hy - 14], [hx + 24, hy + 2], [hx - 2, hy + 8]], BONE);
    poly([[hx - 30, hy + 12], [hx - 4, hy + 10], [hx + 18, hy + 6], [hx + 16, hy + 16], [hx - 26, hy + 20]], BONE2); // 아래턱 (벌렸다)
    for (let q = 0; q < 7; q++) { R(hx - 28 + q * 6, hy + 6, 2, 4, '#f4ecd8'); R(hx - 26 + q * 6, hy + 10, 2, 3, '#f4ecd8'); } // 이빨
    ell(cv, hx + 6, hy - 8, 6, 4, HOLE); R(hx + 5, hy - 9, 2, 2, '#5a2ac8'); ell(cv, hx - 22, hy - 2, 2.5, 1.6, HOLE); // 눈구멍 · 콧구멍
    line([hx + 14, hy - 14], [hx + 34, hy - 44], 4, BONE2); line([hx + 34, hy - 44], [hx + 30, hy - 58], 3, BONE2); line([hx + 6, hy - 16], [hx + 18, hy - 46], 3, BONE); line([hx + 18, hy - 46], [hx + 12, hy - 58], 2, BONE); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 13층 부서진 대륙의 끝: 별을 세는 자가 앉는 자리 — 금 간 낮은 돌 의자 · 검은 방석 · 옆의 주판 · 가장자리로 굴러떨어지는 작은 돌 */
function edgeSeat(b: Building) {
  // 71차: 네모 덩어리 대신 — 별을 세는 자의 흑요석 의자. 두 단 받침(보랏빛 맥) · 팔걸이와 소용돌이 끝 · 뾰족 아치 등받이에 새긴 별자리 ·
  // 해진 보랏빛 방석 · 팔걸이 위 혼천의 · 발치의 주판과 숫자를 적은 종이 더미 · 촛불
  const top = b.h + 46;
  const cv = canvasFor(b, top, 20);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, S = i0 * 7 + j0 * 3;
  const OB = ['#3a3448', '#2a2436', '#1c1826'];
  box(cv, i0 + 0.1, i1 - 0.1, j0 + 0.1, j1 - 0.1, 0, 6, OB[0], OB[1], OB[2]);
  box(cv, i0 + 0.3, i1 - 0.3, j0 + 0.3, j1 - 0.3, 6, 12, '#44405a', '#322c42', '#221e30');
  for (const [x0, y0, x1, y1] of [[i0 + 0.3, j1 - 0.1, i0 + 0.9, j1 - 0.1], [i1 - 0.1, j1 - 0.6, i1 - 0.1, j0 + 0.5]] as [number, number, number, number][]) { // 받침 옆면의 보랏빛 맥
    let [x, y] = P(x0, y0, 4); const [ex, ey] = P(x1, y1, 2); for (let q = 0; q < 6; q++) { const nx = x + (ex - x) / (6 - q), ny = y + (ey - y) / (6 - q) + (q % 2 ? -1.5 : 1.5); line([x, y], [nx, ny], 1, '#8a5aff'); x = nx; y = ny; }
  }
  // 등받이 (뒤 i0 쪽, +i 를 본다): 뾰족 아치 꼭대기
  const ba = i0 + 0.45, bb = i0 + 0.7, c0 = j0 + 0.45, c1 = j1 - 0.45, BH = b.h + 30;
  box(cv, ba, bb, c0, c1, 12, BH, OB[0], OB[1], OB[2]);
  { const cm = (c0 + c1) / 2; poly([P(bb, c1, BH), P(bb, cm, BH + 16), P(bb, c0, BH), P(ba, c0, BH), P(ba, cm, BH + 16)], OB[2]); poly([P(ba, c1, BH), P(bb, c1, BH), P(bb, cm, BH + 16), P(ba, cm, BH + 16)], OB[0]); }
  { // 등받이 앞(+i)면에 새긴 별자리: 연한 별과 가는 줄
    const st: [number, number][] = []; for (let k = 0; k < 9; k++) st.push([c0 + 0.08 + hash(k, 1, S) * (c1 - c0 - 0.16), 22 + hash(k, 2, S) * (BH - 30)]);
    for (let k = 1; k < st.length; k++) if (hash(k, 3, S) < 0.75) line(P(bb + 0.01, st[k - 1][0], st[k - 1][1]), P(bb + 0.01, st[k][0], st[k][1]), 1, '#4a3e7a');
    for (const [y, z] of st) { const [x, yy] = P(bb + 0.01, y, z); R(x, yy, 1, 1, '#d8ccff'); R(x - 1, yy, 3, 1, '#7a6ac8'); R(x, yy - 1, 1, 3, '#7a6ac8'); R(x, yy, 1, 1, '#f4f0ff'); }
    const [ox, oy] = P(bb + 0.01, (c0 + c1) / 2, BH + 4); ell(cv, ox, oy, 3, 3, '#1a1626'); R(ox - 1, oy - 1, 2, 2, '#a88aff'); // 꼭대기 박힌 보석
  }
  // 앉는 자리와 방석
  box(cv, bb, i1 - 0.45, c0, c1, 12, 22, OB[0], OB[1], OB[2]);
  box(cv, bb + 0.04, i1 - 0.5, c0 + 0.08, c1 - 0.08, 22, 26, '#5a3a7a', '#46285e', '#321c46');
  { const [x, y] = P((bb + i1 - 0.5) / 2, (c0 + c1) / 2, 26); ell(cv, x, y, 7, 2.6, '#4a2c66'); R(x + 3, y - 1, 2, 1, '#8a6aa8'); R(x - 6, y + 1, 3, 1, '#c8b890'); } // 해진 자리
  // 팔걸이 (왼쪽 앞 · 오른쪽 뒤) 와 소용돌이 끝
  const arm = (cA: number, cB: number) => { box(cv, bb, i1 - 0.42, cA, cB, 22, 34, '#4a445e', '#36304a', '#262034'); const [x, y] = P(i1 - 0.42, (cA + cB) / 2, 34); ell(cv, x, y + 2, 3.5, 4, '#2a2438'); ell(cv, x, y + 2, 2, 2.4, '#4a445e'); R(x - 1, y + 1, 1, 1, '#8a5aff'); };
  arm(c0, c0 + 0.16); arm(c1 - 0.16, c1);
  // 오른쪽 팔걸이 위 혼천의 (금 고리 셋, 가운데 작은 별)
  { const [x, y] = P(i1 - 0.62, c0 + 0.08, 34); R(x - 1, y - 6, 2, 6, '#7a6020'); const cy = y - 15; g.lineWidth = 1.5; for (const [rx, ry, rot, col] of [[8, 8, 0, '#c8a24a'], [8, 3, 0.3, '#a8883a'], [3, 8, -0.4, '#e0bc5a']] as [number, number, number, string][]) { g.strokeStyle = col; g.beginPath(); g.ellipse(x, cy, rx, ry, rot, 0, Math.PI * 2); g.stroke(); } R(x - 1, cy - 1, 2, 2, '#f4f0ff'); }
  // 촛불 둘 (받침 앞 모서리)
  for (const [u, v] of [[i0 + 0.35, j1 - 0.2], [i1 - 0.2, j0 + 0.35]] as [number, number][]) { const [x, y] = P(u, v, 6); candle(cv, x, y, 7); }
  // 발치의 주판 (입체 틀과 알)
  { const ax = i1 - 0.05, ay = j1 + 0.05; box(cv, ax - 0.55, ax, ay, ay + 0.22, 0, 3, '#6a4a26', '#4a3218', '#3a2610'); for (let q = 0; q < 4; q++) { const [x0, y0] = P(ax - 0.52, ay + 0.04 + q * 0.05, 3); const [x1, y1] = P(ax - 0.03, ay + 0.04 + q * 0.05, 3); line([x0, y0], [x1, y1], 1, '#2a1a0c'); for (let m = 0; m < 5; m++) { const t = 0.1 + m * 0.13 + (q % 2) * 0.05; R(x0 + (x1 - x0) * t - 1, y0 + (y1 - y0) * t - 1, 2, 2, m === 2 ? '#a83a2a' : '#c8b890'); } } }
  // 숫자를 적어 쌓은 종이 (별을 센 기록)
  for (let k = 0; k < 9; k++) { const u = i0 + 0.15 + hash(k, 11, S) * (w - 0.3), v = j1 + 0.12 + hash(k, 12, S) * 0.4, [x, y] = P(u, v, 0); poly([[x - 4, y], [x, y - 2], [x + 4, y], [x, y + 2]], k % 3 ? '#d8d0bc' : '#bcb49c'); for (let m = 0; m < 3; m++) R(x - 2 + m * 2, y - 1 + (m % 2), 1, 1, '#4a4058'); }
  { const [x, y] = P(i0 + 0.25, j1 + 0.1, 0); for (let m = 0; m < 5; m++) poly([[x - 5, y - m * 2], [x, y - 2 - m * 2], [x + 5, y - m * 2], [x, y + 2 - m * 2]], m % 2 ? '#d0c8b2' : '#e2dac6'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 13층 봉인된 층계: 검은 돌 아치 아래로 내려가는 계단 — 입구를 가로지른 쇠사슬과 보랏빛 봉인 고리 (14층으로 가는 길) */
function sealStair(b: Building) {
  const top = b.h + 24;
  const cv = canvasFor(b, top, 20);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  // 내려가는 구멍 (계단)
  poly([P(i0 + 0.3, j0 + 0.3, 0), P(i1 - 0.3, j0 + 0.3, 0), P(i1 - 0.3, j1 - 0.3, 0), P(i0 + 0.3, j1 - 0.3, 0)], '#020104');
  for (let q = 0; q < 5; q++) { const t = 0.3 + q * 0.12; poly([P(i0 + 0.3, j0 + t, -q * 6), P(i1 - 0.3, j0 + t, -q * 6), P(i1 - 0.3, j0 + t + 0.1, -q * 6), P(i0 + 0.3, j0 + t + 0.1, -q * 6)], shade('#2a2634', 1 - q * 0.16)); }
  // 아치 기둥 둘 · 이맛돌
  for (const [u, v] of [[i0 + 0.15, j1 - 0.15], [i1 - 0.15, j0 + 0.15]] as const) box(cv, u - 0.18, u + 0.18, v - 0.18, v + 0.18, 0, b.h - 20, '#2e2a38', '#201c28', '#16121e');
  { const [ax, ay] = P(i0 + 0.15, j1 - 0.15, b.h - 20), [bx, by] = P(i1 - 0.15, j0 + 0.15, b.h - 20), mx = (ax + bx) / 2, my = (ay + by) / 2 - 24; g.strokeStyle = '#2e2a38'; g.lineWidth = 12; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx, my - 10, bx, by); g.stroke(); g.strokeStyle = '#3e3848'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay - 5); g.quadraticCurveTo(mx, my - 15, bx, by - 5); g.stroke(); R(mx - 5, my - 8, 10, 10, '#16121e'); }
  // 쇠사슬 X · 봉인 고리
  const [l0x, l0y] = P(i0 + 0.15, j1 - 0.15, b.h * 0.6), [r0x, r0y] = P(i1 - 0.15, j0 + 0.15, 10), [l1x, l1y] = P(i0 + 0.15, j1 - 0.15, 10), [r1x, r1y] = P(i1 - 0.15, j0 + 0.15, b.h * 0.6);
  for (const [a, c] of [[[l0x, l0y], [r0x, r0y]], [[l1x, l1y], [r1x, r1y]]] as [Pt, Pt][]) for (let q = 0; q <= 12; q++) { const t = q / 12; R(a[0] + (c[0] - a[0]) * t - 1.5, a[1] + (c[1] - a[1]) * t - 1.5, 3, 3, q % 2 ? '#4a4e54' : '#6a6e74'); }
  { const mx = (l0x + r0x) / 2, my = (l0y + r0y) / 2; g.globalAlpha = 0.35; ell(cv, mx, my, 22, 22, '#7a4aff'); g.globalAlpha = 1; g.strokeStyle = '#9a6aff'; g.lineWidth = 2; g.beginPath(); g.arc(mx, my, 11, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#d8c8ff'; g.lineWidth = 1; g.beginPath(); g.arc(mx, my, 7, 0, Math.PI * 2); g.stroke(); for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2; R(mx + Math.cos(a) * 9 - 0.5, my + Math.sin(a) * 9 - 0.5, 1, 1, '#ffffff'); } R(mx - 1, my - 1, 2, 2, '#ffffff'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 10층 들판: 곰팡이가 뒤덮은 연회장 정자 — 기둥 넷 · 처진 천 지붕 · 차려진 채 썩어 가는 작은 식탁 */
function rotHall(b: Building) {
  // 71차: 판 한 장 지붕 대신 — 줄무늬 천막 지붕(꼭대기로 모이는 천 폭) · 처진 처마 · 물결 장식천과 술 · 묶어 젖힌 휘장 · 뒤쪽 천벽 ·
  // 썩은 마루 단 · 긴 연회상과 곰팡이 핀 접시 · 천의 구멍과 곰팡이
  const H = b.h, rise = 26 + Math.min(b.w, b.d) * 4;
  const cv = canvasFor(b, H + rise + 14, 16);
  const { P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, S = i0 * 13 + j0 * 7;
  const L = i0 + 0.18, Rr = i1 - 0.18, B0 = j0 + 0.18, F = j1 - 0.18, FL = 6;
  // 썩은 마루 단
  box(cv, i0 + 0.04, i1 - 0.04, j0 + 0.04, j1 - 0.04, 0, FL, '#6a5634', '#4e3e24', '#3a2e1a');
  for (let k = 1; k < w * 4; k++) line(P(i0 + 0.04 + k / 4, j0 + 0.06, FL), P(i0 + 0.04 + k / 4, j1 - 0.06, FL), 1, '#4a3a22');
  for (let k = 0; k < 6; k++) { const [x, y] = P(i0 + 0.3 + hash(k, 1, S) * (w - 0.6), j0 + 0.3 + hash(k, 2, S) * (d - 0.6), FL); ell(cv, x, y, 3 + hash(k, 3, S) * 4, 1.5 + hash(k, 4, S) * 1.5, '#3e4a1a'); }
  // 뒤쪽 천벽 (안쪽 면 — 주름진 천이 처마에서 바닥 가까이까지)
  const CLOTH = '#5e2a1c', GOLD = '#a8883a';
  const sagZ = (t: number) => H - Math.sin(t * Math.PI) * 7;
  for (let k = 0; k <= (Rr - L) * 32; k++) { const t = k / ((Rr - L) * 32), x = L + (Rr - L) * t, [sx, sy] = P(x, B0, 0), zt = sagZ(t) - 4; const f = 0.42 + 0.14 * Math.sin(k * 0.7) + hash(k >> 1, 5, S) * 0.06; for (let z = FL + 6; z < zt; z++) R(sx, sy - z - 1, 1, 1, shade(CLOTH, f * (z < FL + 12 ? 0.8 : 1))); }
  for (let k = 0; k <= (F - B0) * 32; k++) { const t = k / ((F - B0) * 32), y = F - (F - B0) * t, [sx, sy] = P(L, y, 0), zt = sagZ(t) - 4; const f = 0.34 + 0.12 * Math.sin(k * 0.7) + hash(k >> 1, 6, S) * 0.06; for (let z = FL + 6; z < zt; z++) R(sx, sy - z - 1, 1, 1, shade(CLOTH, f)); }
  // 기둥 (뒤 셋) — 금띠와 꼭대기 장식
  const post = (u: number, v: number) => { box(cv, u - 0.07, u + 0.07, v - 0.07, v + 0.07, FL, H, '#4a3a20', '#3a2c18', '#261c10'); for (const z of [H - 6, FL + 6]) box(cv, u - 0.085, u + 0.085, v - 0.085, v + 0.085, z, z + 3, '#c8a24a', GOLD, '#7a6020'); };
  post(L, B0); post(Rr, B0); post(L, F);
  // 긴 연회상: 얼룩진 식탁보, 곰팡이 핀 고기 접시, 넘어진 잔, 촛대
  const tA = i0 + 0.7, tB = i1 - 0.7, tc = (j0 + j1) / 2;
  box(cv, tA, tB, tc - 0.36, tc + 0.36, FL, FL + 14, '#c2b48c', '#a49470', '#7e7052');
  for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8; const [x, y] = P(tA + (tB - tA) * t, tc + 0.36, FL + 14); R(x - 1, y, 2, 4 + (k % 3), '#a49470'); } // 늘어진 식탁보 끝
  for (let k = 0; k < 5; k++) { const [x, y] = P(tA + 0.3 + hash(k, 7, S) * (tB - tA - 0.6), tc - 0.2 + hash(k, 8, S) * 0.4, FL + 14); ell(cv, x, y, 5, 2.4, '#d8d0c0'); ell(cv, x, y - 1, 3.4, 1.6, k % 2 ? '#6a3a1e' : '#5a6a2a'); R(x - 1, y - 2, 1, 1, '#c8d070'); }
  { const [x, y] = P((tA + tB) / 2, tc, FL + 14); R(x - 1, y - 8, 3, 8, '#8a7030'); candle(cv, x - 4, y - 8, 7); candle(cv, x + 4, y - 8, 7); candle(cv, x, y - 9, 9); }
  { const [x, y] = P(tB - 0.25, tc + 0.2, FL + 14); R(x - 2, y - 2, 5, 2, '#7a2a20'); R(x + 3, y - 1, 4, 1, '#5a0e0a'); } // 넘어진 잔
  // 앞 기둥 둘
  post(Rr, F);
  // 묶어 젖힌 휘장: 앞 두 면의 양 끝에서 기둥 쪽으로 모였다가 다시 퍼진다
  const drape = (top0: [number, number], top1: [number, number], postAt: [number, number], k: number) => {
    const zt = H - 3, zg = H * 0.5;
    const A = P(top0[0], top0[1], zt), Bp = P(top1[0], top1[1], zt), G = P(postAt[0], postAt[1], zg), D0 = P(postAt[0], postAt[1], FL + 2);
    poly([A, Bp, [G[0] + (Bp[0] > A[0] ? 2 : -2), G[1]], [G[0], G[1] + 2]], shade(CLOTH, k));
    poly([[G[0], G[1]], [G[0] + (Bp[0] > A[0] ? 6 : -6), D0[1] - 2], [D0[0], D0[1]]], shade(CLOTH, k * 0.85));
    for (let n = 1; n < 4; n++) { const t = n / 4; line([A[0] + (Bp[0] - A[0]) * t, A[1] + (Bp[1] - A[1]) * t], [G[0], G[1]], 1, shade(CLOTH, k * 0.6)); }
    R(G[0] - 2, G[1] - 1, 5, 3, GOLD); R(G[0] - 1, G[1] + 2, 2, 5, '#c8a24a'); // 묶은 끈과 술
  };
  drape([L, F], [L + 0.45, F], [L, F], 1);
  drape([Rr - 0.45, F], [Rr, F], [Rr, F], 1);
  drape([Rr, F - 0.01], [Rr, F - 0.45], [Rr, F], 0.72);
  drape([Rr, B0 + 0.45], [Rr, B0], [Rr, B0], 0.72);
  // 줄무늬 천막 지붕: 처마는 기둥 사이에서 처지고, 천 폭은 꼭대기로 모인다
  const pk = P((L + Rr) / 2, (B0 + F) / 2, H + rise), N = 6;
  const face = (ax: number, ay: number, bx: number, by: number, k: number, s: number) => {
    for (let n = 0; n < N; n++) {
      const t0 = n / N, t1 = (n + 1) / N, tm = (t0 + t1) / 2;
      const e0 = P(ax + (bx - ax) * t0, ay + (by - ay) * t0, sagZ(t0)), e1 = P(ax + (bx - ax) * t1, ay + (by - ay) * t1, sagZ(t1)), em = P(ax + (bx - ax) * tm, ay + (by - ay) * tm, sagZ(tm) - 2);
      poly([pk, e0, em, e1], shade(n % 2 ? '#625630' : '#743226', k * (0.9 + hash(n, s, S) * 0.12)));
      line(pk, e0, 1, shade('#3a2a14', k));
    }
    // 곰팡이와 구멍
    for (let q = 0; q < 7; q++) { const t = hash(q, s + 1, S), h = 0.25 + hash(q, s + 2, S) * 0.6; const e = P(ax + (bx - ax) * t, ay + (by - ay) * t, sagZ(t)); const x = e[0] + (pk[0] - e[0]) * h, y = e[1] + (pk[1] - e[1]) * h; if (q < 2) { ell(cv, x, y, 3, 2, '#120c06'); R(x - 3, y - 2, 1, 1, '#120c06'); } else { ell(cv, x, y, 2.5 + hash(q, s + 3, S) * 3, 1.5 + hash(q, s + 4, S) * 1.5, k > 0.9 ? '#5a6a2a' : '#46521e'); R(x, y - 1, 1, 1, '#a8b85a'); } }
  };
  face(L, F, Rr, F, 1, 11); // 앞 왼쪽 면
  face(Rr, F, Rr, B0, 0.74, 21); // 앞 오른쪽 면
  // 물결 장식천 (처마 아래로 늘어뜨린 천, 반원 끝단) + 금실 + 술
  const valance = (ax: number, ay: number, bx: number, by: number, k: number) => {
    const M = Math.round(Math.hypot(bx - ax, by - ay) * 4);
    for (let n = 0; n < M; n++) {
      const t0 = n / M, t1 = (n + 1) / M, a = P(ax + (bx - ax) * t0, ay + (by - ay) * t0, sagZ(t0)), c = P(ax + (bx - ax) * t1, ay + (by - ay) * t1, sagZ(t1));
      const pts: [number, number][] = [a, c, [c[0], c[1] + 6]];
      for (let q = 1; q < 6; q++) { const u = q / 6; pts.push([c[0] + (a[0] - c[0]) * u, c[1] + 6 + (a[1] - c[1]) * u + Math.sin(u * Math.PI) * 4]); }
      pts.push([a[0], a[1] + 6]);
      poly(pts, shade('#4a1c12', k * (0.9 + hash(n, 31, S) * 0.2)));
      line(a, c, 1, shade(GOLD, k));
      R(a[0], a[1] + 6, 1, 4, shade('#c8a24a', k)); R(a[0] - 1, a[1] + 10, 3, 2, shade(GOLD, k));
    }
  };
  valance(L, F, Rr, F, 1);
  valance(Rr, F, Rr, B0, 0.74);
  // 꼭대기 장식: 녹슨 금 구슬과 찢어진 깃발
  R(pk[0] - 1, pk[1] - 10, 2, 10, '#4a3a20'); ell(cv, pk[0], pk[1] - 11, 3, 3, '#b08c3c'); R(pk[0] - 1, pk[1] - 12, 1, 1, '#f0d070');
  poly([[pk[0] + 1, pk[1] - 18], [pk[0] + 12, pk[1] - 15], [pk[0] + 8, pk[1] - 13], [pk[0] + 11, pk[1] - 10], [pk[0] + 1, pk[1] - 12]], '#6a2418');
  line([pk[0], pk[1] - 8], [pk[0], pk[1] - 19], 1, '#2a2010');
  // 기둥 꼭대기의 금 구슬 (앞 셋)
  for (const [u, v] of [[L, F], [Rr, F], [Rr, B0]] as [number, number][]) { const [x, y] = P(u, v, sagZ(0) + 2); ell(cv, x, y - 2, 2.5, 2.5, '#c8a24a'); R(x - 1, y - 3, 1, 1, '#f0d070'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 11층 들판: 무너질 듯 쌓인 책 더미 탑 — 엇갈려 쌓은 책들 (표지색 · 누런 종이 단면) · 꼭대기에 펼친 책 */
function bookStack(b: Building) {
  const top = b.h + 20;
  const cv = canvasFor(b, top, 18);
  const { P, R, finish } = cv;
  const { i0, j0, w, d } = b;
  const COLS = ['#5a2a1a', '#2a3a5a', '#4a4a2a', '#6a1a2a', '#3a2a4a', '#5a4a2a', '#2a4a3a', '#7a6a4a', '#1e1e24'];
  let z = 0, k = 0;
  const cu = i0 + w / 2, cvv = j0 + d / 2;
  while (z < b.h - 6) {
    const hh = 5 + Math.floor(hash(k, 1, i0) * 6), ox = (hash(k, 2, i0) - 0.5) * 0.4 + Math.sin(z * 0.03) * 0.25, oy = (hash(k, 3, i0) - 0.5) * 0.4, sw = (w / 2 - 0.25) * (0.75 + hash(k, 4, i0) * 0.3), sd = (d / 2 - 0.25) * (0.75 + hash(k, 5, i0) * 0.3);
    const col = COLS[Math.floor(hash(k, 6, i0) * COLS.length)];
    box(cv, cu + ox - sw, cu + ox + sw, cvv + oy - sd, cvv + oy + sd, z, z + hh, col, '#d8ccb0', '#b8ac90');
    const [x, y] = P(cu + ox - sw, cvv + oy + sd, z); R(x, y - hh, 2, hh, shade(col, 0.8)); // 등
    z += hh; k++;
  }
  { const [x, y] = P(cu, cvv, z); cv.poly([[x - 14, y], [x, y - 5], [x, y + 3]], '#efe8d6'); cv.poly([[x + 14, y], [x, y - 5], [x, y + 3]], '#e0d6bc'); R(x - 10, y - 1, 6, 1, '#5a5448'); R(x + 4, y - 1, 6, 1, '#5a5448'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 78차 조형물 2차: 부피를 그리는 도구 (빛은 왼쪽 위에서) ─────────
/** 둥근 덩어리: 그늘 바탕 → 몸 색 → 밝은 면 → 반짝임 */
function vol(cv: Cv, x: number, y: number, rx: number, ry: number, base: string, rot = 0, gloss = 1.7) {
  const g = cv.g;
  const E = (ex: number, ey: number, a: number, bb: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(ex, ey, Math.max(0.6, a), Math.max(0.6, bb), rot, 0, Math.PI * 2); g.fill(); };
  E(x, y, rx, ry, shade(base, 0.55));
  E(x - rx * 0.1, y - ry * 0.13, rx * 0.84, ry * 0.8, base);
  E(x - rx * 0.3, y - ry * 0.36, rx * 0.44, ry * 0.36, shade(base, 1.25));
  if (gloss > 0 && rx > 2.5) E(x - rx * 0.42, y - ry * 0.5, Math.max(0.7, rx * 0.13), Math.max(0.7, ry * 0.1), shade(base, gloss));
}
/** 굵은 관 (팔 · 창자 · 핏줄): 아래 그늘 → 몸 → 위쪽 빛 줄기 */
function tube(cv: Cv, pts: Pt[], wdt: number, base: string, lit = 1.32) {
  const g = cv.g;
  const run = (dx: number, dy: number, lw: number, col: string) => {
    g.strokeStyle = col; g.lineWidth = Math.max(1.3, lw); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let k = 1; k < pts.length; k++) g.lineTo(pts[k][0] + dx, pts[k][1] + dy); g.stroke();
  };
  run(0, 0, wdt, shade(base, 0.52));
  run(-wdt * 0.07, -wdt * 0.12, wdt * 0.7, base);
  run(-wdt * 0.17, -wdt * 0.27, wdt * 0.24, shade(base, lit));
}
/** 쇠사슬: a→b 를 sag 만큼 처지게. 고리는 번갈아 옆모습(막대) · 앞모습(구멍 난 고리) */
function chainLinks(cv: Cv, a: Pt, b: Pt, sag: number, link = 5, iron = '#4a4e56') {
  const g = cv.g;
  const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * sag];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.abs(sag);
  const n = Math.max(2, Math.round(len / (link * 1.35)));
  for (let q = 0; q <= n; q++) {
    const t = q / n, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.02)), [x1, y1] = at(Math.max(0, t - 0.02));
    const ang = Math.atan2(y2 - y1, x2 - x1);
    if (q % 2) {
      g.fillStyle = shade(iron, 0.45); g.beginPath(); g.ellipse(x, y, link, link * 0.64, ang, 0, Math.PI * 2); g.fill();
      g.fillStyle = iron; g.beginPath(); g.ellipse(x - 0.4, y - 0.6, link * 0.8, link * 0.46, ang, 0, Math.PI * 2); g.fill();
      g.fillStyle = shade(iron, 0.28); g.beginPath(); g.ellipse(x, y, link * 0.44, link * 0.2, ang, 0, Math.PI * 2); g.fill();
      g.fillStyle = shade(iron, 1.7); g.fillRect(Math.round(x - Math.cos(ang) * link * 0.5 - 1), Math.round(y - link * 0.5), 2, 1);
    } else {
      const ca = Math.cos(ang) * link * 0.85, sa = Math.sin(ang) * link * 0.85;
      g.lineCap = 'round';
      g.strokeStyle = shade(iron, 0.45); g.lineWidth = Math.max(2, link * 0.56); g.beginPath(); g.moveTo(x - ca, y - sa); g.lineTo(x + ca, y + sa); g.stroke();
      g.strokeStyle = shade(iron, 1.4); g.lineWidth = Math.max(1.3, link * 0.22); g.beginPath(); g.moveTo(x - ca, y - sa - 0.8); g.lineTo(x + ca, y + sa - 0.8); g.stroke();
    }
  }
}
/** 선 원기둥: 세로 한 줄씩 빛의 세기를 매겨 둥글게. broken 이면 위 끝이 이빨처럼 깨지고 그 단면이 보인다 */
function roundShaft(cv: Cv, bx: number, by: number, hgt: number, rx: number, tones: string[], flutes: number, broken: number | null) {
  const ry = rx / 2, W = Math.ceil(rx);
  const toneAt = (t: number) => { const c = Math.sqrt(Math.max(0, 1 - t * t)), l = -t * 0.8 + c * 0.3; return l > 0.62 ? tones[0] : l > 0.25 ? tones[1] : l > -0.15 ? tones[2] : l > -0.5 ? tones[3] : tones[4]; };
  for (let dx = -W; dx <= W; dx++) {
    const t = dx / (rx + 0.5); if (Math.abs(t) > 1) continue;
    const c = Math.sqrt(1 - t * t), yb = by + ry * c;
    const sp = broken !== null ? hash(dx + 40, 3, broken) * 5 + (Math.abs(dx) < rx * 0.5 ? hash(Math.floor((dx + 40) / 2), 5, broken) * 11 : 0) : 0;
    const yt = by - hgt + ry * c - sp;
    cv.R(bx + dx, yt, 1, yb - yt, toneAt(t));
    if (broken !== null) {
      const yBack = by - hgt - ry * c - hash(dx + 9, 4, broken) * 3;
      if (yBack < yt) cv.R(bx + dx, yBack, 1, yt - yBack, (dx * 7 + broken) % 5 === 0 ? tones[3] : (dx % 3 === 0 ? tones[2] : tones[1]));
    }
  }
  for (let k = 0; k < flutes; k++) {
    const th = -Math.PI / 2 + (k + 0.5) * Math.PI / flutes, s = Math.sin(th);
    if (Math.abs(s) > 0.88) continue;
    const dx = Math.round(s * rx), c = Math.cos(th);
    const t0 = by - hgt + ry * c + (broken !== null ? 14 : 3), t1 = by + ry * c - 2;
    if (t1 > t0) cv.R(bx + dx, t0, 1, t1 - t0, shade(toneAt(s), 0.84));
  }
}

/** 7층 바다 끝: 쇠사슬에 매달린 거인 — 허리까지 검은 바다에 잠겨 무릎 꿇은 채, 두 팔이 양옆 부러진 현무암 말뚝에 사슬로 들려 있다.
 *  고개는 꺾여 떨궜고 헝클어진 머리칼 틈으로 눈 하나만 희미하게 빛난다. 목엔 쇠 목줄, 가슴엔 감옥의 낙인과 채찍 자국 */
function chainGiant(b: Building) {
  const top = b.h + 20;
  const cv = canvasFor(b, top, 44);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b;
  const S = b.h / 210;
  const ci = i0 + w / 2, cj = j0 + d / 2;
  const [cx, cy] = P(ci, cj, 0);
  const X = (v: number) => cx + v * S, Y = (v: number) => cy - v * S;
  const E = (x: number, y: number, rx: number, ry: number, col: string, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.6, rx), Math.max(0.6, ry), rot, 0, Math.PI * 2); g.fill(); };
  const arc = (x: number, y: number, rx: number, ry: number, a0: number, a1: number, lw: number, col: string) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0, a1); g.stroke(); };
  const SK = '#5a665e', SKD = '#36403a', SKDD = '#1e2622', SKL = '#7c887e', SKH = '#a6b0a0';
  const IR = '#4a4e56', BLOOD = '#5a0a0c', BLOOD2 = '#8a1416';
  // 1) 검은 바다 — 거인을 중심으로 퍼지는 물결 (뒤쪽 반)
  E(cx, cy + 8, 150 * S, 52 * S, '#060c10'); E(cx, cy + 6, 136 * S, 45 * S, '#0a1418');
  for (const [rx, ry, col] of [[64, 18, '#16262c'], [90, 27, '#122026'], [116, 37, '#101c22']] as [number, number, string][]) arc(cx, cy + 2, rx * S, ry * S, Math.PI * 1.05, Math.PI * 1.95, 2, col);
  // 2) 말뚝: 부러진 현무암 오벨리스크 (붉게 타는 글자 · 꼭대기 쇠고리 · 녹물 자국)
  const obel = (u: number, v: number, hz: number, sd: number): Pt => {
    const s = 0.25;
    box(cv, u - s, u + s, v - s, v + s, -10, hz, '#46444e', '#302e38', '#1c1a22');
    for (let z = 24; z < hz - 10; z += 26 + Math.floor(hash(z, 1, sd) * 8)) { line(P(u - s, v + s, z), P(u + s, v + s, z), 1.6, '#18161e'); line(P(u + s, v + s, z), P(u + s, v - s, z), 1.6, '#100e14'); }
    const a = P(u - s, v + s, hz), bb = P(u + s, v + s, hz), c2 = P(u + s, v - s, hz);
    poly([a, [a[0] + 3, a[1] - 9 * S], [(a[0] + bb[0]) / 2 - 2, (a[1] + bb[1]) / 2 - 4], [bb[0] - 4, bb[1] - 15 * S], bb], '#302e38');
    poly([bb, [bb[0] + 5, bb[1] - 11 * S], [(bb[0] + c2[0]) / 2 + 3, (bb[1] + c2[1]) / 2 - 3], c2], '#1c1a22');
    line([a[0] + 3, a[1] - 9 * S], [bb[0] - 4, bb[1] - 15 * S], 1.4, '#5a5864');
    // 글자: 왼쪽 면에 세로로, 안쪽이 불씨처럼 탄다
    for (let k = 0; k < 6; k++) {
      const [x, y] = P(u - s * 0.15, v + s, hz * (0.22 + k * 0.11)), f = hash(k, 2, sd);
      R(x - 3, y - 4, 5, 6, '#24141a');
      if (f < 0.33) { R(x - 2, y - 3, 1, 4, '#a8281a'); R(x - 2, y - 3, 3, 1, '#d8481e'); R(x, y - 1, 1, 2, '#ff8a3a'); }
      else if (f < 0.66) { R(x - 2, y - 3, 3, 1, '#a8281a'); R(x - 1, y - 2, 1, 3, '#ff6a2a'); R(x - 2, y + 1, 3, 1, '#a8281a'); }
      else { R(x - 2, y - 3, 1, 1, '#d8481e'); R(x - 1, y - 2, 1, 1, '#ff8a3a'); R(x, y - 1, 1, 1, '#d8481e'); R(x - 2, y, 3, 1, '#a8281a'); }
    }
    const ring = P(u + s, v + s, hz - 16 * S);
    R(ring[0] - 1, ring[1] + 4, 3, 34 * S, '#4a2412'); R(ring[0], ring[1] + 4, 1, 24 * S, '#7a3e1c');
    E(ring[0], ring[1], 6, 5, '#1e2026'); E(ring[0] - 0.5, ring[1] - 0.6, 4.6, 3.6, IR); E(ring[0], ring[1], 2.4, 1.6, '#101216'); R(ring[0] - 3, ring[1] - 4, 2, 1, '#8a8e96');
    // 물에 닿은 밑동: 물이끼 · 거품
    const f0 = P(u - s, v + s, 0), f1 = P(u + s, v + s, 0), f2 = P(u + s, v - s, 0);
    line([f0[0], f0[1] - 2], [f1[0], f1[1] - 2], 4, '#1e2a1e'); line([f1[0], f1[1] - 2], [f2[0], f2[1] - 2], 4, '#141c14');
    for (let k = 0; k < 5; k++) R(f0[0] + (f1[0] - f0[0]) * (k / 5) + 1, f0[1] + (f1[1] - f0[1]) * (k / 5) - 6 - hash(k, 3, sd) * 6, 1, 3 + hash(k, 4, sd) * 4, '#2e3e26');
    arc((f0[0] + f2[0]) / 2, f1[1] + 1, 24 * S, 7 * S, 0.15, Math.PI - 0.15, 2, '#5a7a7e');
    return ring;
  };
  const ringL = obel(ci - 2.15 * S, cj + 1.6 * S, 184 * S, 7);
  // 3) 허리 뒤쪽 물결부터
  // 허리 뒤쪽 물결 테 (몸이 물에 잠긴 깊이감)
  arc(cx, cy - 1, 46 * S, 13 * S, Math.PI * 1.02, Math.PI * 1.98, 2.4, '#4a6a70');
  // 4) 몸통: 넓은 어깨에서 허리로 좁아드는 마른 근육, 젖은 잿빛 살
  const tor = new Path2D();
  tor.moveTo(X(-36), Y(-12));
  tor.bezierCurveTo(X(-38), Y(24), X(-46), Y(56), X(-56), Y(88));
  tor.bezierCurveTo(X(-62), Y(104), X(-66), Y(116), X(-52), Y(126));
  tor.bezierCurveTo(X(-36), Y(134), X(-14), Y(136), X(0), Y(136));
  tor.bezierCurveTo(X(14), Y(136), X(36), Y(134), X(52), Y(126));
  tor.bezierCurveTo(X(66), Y(116), X(62), Y(104), X(56), Y(88));
  tor.bezierCurveTo(X(46), Y(56), X(38), Y(24), X(38), Y(-12));
  tor.closePath();
  g.fillStyle = SKD; g.fill(tor);
  g.save(); g.clip(tor);
  E(X(-6), Y(66), 50 * S, 84 * S, SK);
  E(X(-32), Y(80), 22 * S, 50 * S, SKL);
  E(X(50), Y(62), 16 * S, 80 * S, SKD);
  E(X(0), Y(-2), 60 * S, 16 * S, SKD); // 물에 닿는 아랫배는 젖어 어둡다
  // 갈비 (오른쪽은 살이 꺼져 뼈가 드러났다) · 왼쪽 옆구리 톱니근
  for (let k = 0; k < 3; k++) { arc(X(46), Y(80 - k * 12), 16 * S, 6 * S, Math.PI * 0.95, Math.PI * 1.5, 2, SKDD); arc(X(46), Y(81 - k * 12), 16 * S, 6 * S, Math.PI * 1.05, Math.PI * 1.4, 1.3, shade(SK, 1.06)); }
  for (let k = 0; k < 3; k++) line([X(-46), Y(78 - k * 10)], [X(-38), Y(73 - k * 10)], 1.6, SKD);
  // 가슴 · 배 (배는 네모진 근육 여섯 칸: 윗변 · 왼변에 빛, 아랫변에 그늘)
  vol(cv, X(-21), Y(100), 23 * S, 13 * S, SKL, 0, 1.25); vol(cv, X(21), Y(99), 22 * S, 13 * S, SK, 0, 1.2);
  arc(X(-21), Y(96), 22 * S, 12 * S, 0.15, Math.PI - 0.3, 2.2, SKDD); arc(X(21), Y(95), 21 * S, 12 * S, 0.3, Math.PI - 0.15, 2.2, SKDD);
  for (let r = 0; r < 3; r++) for (const sd of [-1, 1]) {
    const x = X(sd * 10 - 7 * S), y = Y(76 - r * 16), base = sd < 0 ? shade(SK, 1.08) : shade(SK, 0.94), bw = 14 * S, bh = 12 * S;
    R(x, y, bw, bh, base); R(x + 1, y, bw - 2, 1, shade(base, 1.12)); R(x, y + bh - 2, bw, 2, shade(SKD, 1.12)); R(x + bw - 1, y + 1, 1, bh - 2, shade(base, 0.86));
  }
  line([X(0), Y(86)], [X(0), Y(4)], 2, SKDD); R(X(0) - 1, Y(10), 3, 2, SKDD);
  // 상처: 비스듬한 채찍 자국 셋 · 흘러내린 피
  for (const [x0, y0, x1, y1] of [[-36, 62, -12, 44], [-30, 40, -6, 24], [8, 54, 30, 38]]) {
    line([X(x0), Y(y0)], [X(x1), Y(y1)], 3.2, '#2a0606'); line([X(x0) + 0.5, Y(y0) - 0.5], [X(x1) + 0.5, Y(y1) - 0.5], 1.4, BLOOD2);
    for (let q = 0; q < 3; q++) { const t = 0.2 + q * 0.3; R(X(x0 + (x1 - x0) * t), Y(y0 + (y1 - y0) * t) + 1, 1, 4 + q * 3, BLOOD); }
  }
  // 감옥의 낙인 (오른쪽 가슴): 둥근 테에 쇠창살 셋
  { const x = X(26), y = Y(100); arc(x, y, 6, 4, 0, Math.PI * 2, 1.6, '#2a1410'); for (let k = -1; k <= 1; k++) R(x + k * 2.5, y - 3, 1, 6, '#3a1a10'); R(x - 1, y - 1, 1, 1, '#8a3a1a'); }
  // 젖은 빛
  for (let k = 0; k < 14; k++) R(X(-50 + hash(k, 5, 3) * 70), Y(20 + hash(k, 6, 3) * 100), 1, 1, SKH);
  g.restore();
  // 5) 두 팔: 어깨에서 위로 비틀려 들린 채, 손목의 쇠고랑에서 사슬이 말뚝으로 팽팽하다
  const arm = (sd: number, sh: Pt, el: Pt, wr: Pt, base: string) => {
    tube(cv, [sh, el], 25 * S, base, 1.3);
    vol(cv, (sh[0] + el[0]) / 2 - sd * 1, (sh[1] + el[1]) / 2, 12 * S, 9 * S, base, Math.atan2(el[1] - sh[1], el[0] - sh[0]), 1.3);
    tube(cv, [el, wr], 20 * S, base, 1.3);
    vol(cv, el[0], el[1], 9 * S, 8 * S, base, 0, 1.2);
    for (let k = 0; k < 2; k++) line([el[0] + sd * 2 + k * 3, el[1] - 4], [wr[0] + sd * 1 + k * 3, wr[1] + 10], 1.2, SKD); // 핏줄
    const dx = wr[0] - el[0], dy = wr[1] - el[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const fist: Pt = [wr[0] + ux * 10 * S, wr[1] + uy * 10 * S];
    vol(cv, fist[0], fist[1], 10 * S, 10 * S, base, 0, 1.25);
    for (let k = 0; k < 3; k++) line([fist[0] - 5 * S + k * 4 * S, fist[1] - 8 * S], [fist[0] - 6 * S + k * 4 * S, fist[1] - 3 * S], 1.4, SKDD); // 움켜쥔 손가락
    line([fist[0] + sd * 7 * S, fist[1] + 2], [fist[0] + sd * 3 * S, fist[1] + 5], 3, shade(base, 0.8)); // 엄지
    tube(cv, [[wr[0] - ux * 6, wr[1] - uy * 6], [wr[0] + ux * 2, wr[1] + uy * 2]], 22 * S, IR, 1.6);
    for (let k = -1; k <= 1; k++) R(wr[0] - uy * k * 7 - 1, wr[1] + ux * k * 7 - 1, 2, 2, '#8a8e96');
    R(wr[0] - 2, wr[1] + 9, 2, 12, '#4a2412'); // 녹물 · 피
    return [wr[0] - ux * 2, wr[1] - uy * 2] as Pt;
  };
  vol(cv, X(-58), Y(108), 18 * S, 15 * S, SKL, 0, 1.3);
  const cuffL = arm(-1, [X(-60), Y(112)], [X(-86), Y(146)], [X(-100), Y(170)], SK);
  vol(cv, X(58), Y(106), 18 * S, 15 * S, SK, 0, 1.2);
  const cuffR = arm(1, [X(60), Y(110)], [X(88), Y(142)], [X(102), Y(166)], shade(SK, 0.88));
  chainLinks(cv, cuffL, ringL, 3, 5.5, IR);
  // 6) 숙인 머리 → 늘어진 머리칼 → 턱 아래 쇠 목줄 고리에서 물속으로 떨어지는 사슬
  // 부러진 뿔: 정수리 양옆에서 밖으로 휘어 오르다 끝이 꺾였다
  for (const sd of [-1, 1]) {
    tube(cv, [[X(sd * 11), Y(118)], [X(sd * 20), Y(126)], [X(sd * 24), Y(136)]], 7 * S, '#3a3226', 1.45);
    tube(cv, [[X(sd * 24), Y(136)], [X(sd * 23), Y(143)]], 4 * S, '#4e4434', 1.4);
    R(X(sd * 23) - 2, Y(145), 4, 2, '#9a8a66');
    for (let k = 0; k < 3; k++) R(X(sd * (13 + k * 3.5)) - 1, Y(120 + k * 4.5), 3, 1, '#221c14'); // 뿔 마디
  }
  // 고개 떨군 얼굴: 그늘진 이마 · 꺼진 눈두덩(한쪽 눈만 희미하게 탄다) · 콧날 · 벌어진 입
  vol(cv, X(3), Y(93), 17 * S, 15 * S, '#46524c', 0, 0);
  R(X(-10), Y(101), 26 * S, 3, '#26302c');
  R(X(-8), Y(98), 7, 3, '#0c1010'); R(X(5), Y(98), 7, 3, '#0c1010');
  R(X(7), Y(97), 3, 2, '#9af0e8'); R(X(8), Y(97), 1, 1, '#ffffff'); R(X(-6), Y(97), 1, 1, '#2a4a48');
  R(X(1), Y(95), 3, 6, '#5e6a62'); R(X(4), Y(95), 1, 6, '#26302c'); R(X(0), Y(89), 5, 1, '#26302c');
  R(X(-4), Y(87), 12, 5, '#140808'); for (let k = 0; k < 4; k++) R(X(-3) + k * 3, Y(87), 2, 2, '#c8bca0'); R(X(-1), Y(83), 2, 1, '#8a7a5a');
  R(X(4), Y(83), 1, 10, BLOOD); R(X(1), Y(83), 1, 6, BLOOD);
  // 정수리 (내려다보이는 머리) — 헝클어진 머리칼
  vol(cv, X(2), Y(113), 21 * S, 12 * S, '#1e2622', 0, 1.25);
  arc(X(-4), Y(116), 10 * S, 4 * S, Math.PI * 1.1, Math.PI * 1.7, 1.4, '#3e4a44');
  // 양옆으로 늘어진 머리칼 (얼굴 앞은 몇 가닥만)
  for (let k = 0; k < 14; k++) {
    const sd = k < 7 ? -1 : 1, kk = k % 7, x0 = X(sd * (11 + kk * 2)), y0 = Y(110 - kk * 0.8), len = (24 + hash(k, 7, 5) * 18 + kk * 2) * S, sw = sd * (2 + hash(k, 8, 5) * 5);
    tube(cv, [[x0, y0], [x0 + sw * 0.4, y0 + len * 0.35], [x0 + sw * 0.2, y0 + len * 0.7], [x0 + sw * 0.7, y0 + len]], 3.2, kk % 2 ? '#1a201e' : '#262e2a', 1.45);
  }
  for (const [x, ln] of [[-4, 20], [15, 16]]) tube(cv, [[X(x), Y(106)], [X(x + 1), Y(106 - ln * 0.5)], [X(x - 1), Y(106 - ln)]], 2, '#1e2622', 1.5);
  const ringF: Pt = [X(5), Y(76)];
  E(ringF[0], ringF[1], 5, 4, '#1e2026'); E(ringF[0] - 0.4, ringF[1] - 0.5, 3.8, 2.8, IR); E(ringF[0], ringF[1], 1.8, 1.2, '#101216');
  chainLinks(cv, ringF, [X(18), Y(-4)], 6, 4.5, IR);
  // 7) 허리를 감싼 물 — 몸 아래를 덮고, 허리 둘레에 거품 테와 앞쪽 물결
  g.fillStyle = '#0a1418'; g.beginPath(); g.ellipse(cx, cy - 1, 56 * S, 18 * S, 0, 0, Math.PI); g.fill();
  arc(cx, cy - 1, 46 * S, 13 * S, 0.05, Math.PI - 0.05, 2.6, '#4a6a70'); arc(cx, cy - 1.5, 43 * S, 11 * S, 0.3, Math.PI * 0.6, 1.4, '#9ab8b6');
  for (const [rx, ry, col] of [[78, 23, '#1a2e34'], [100, 31, '#16282e'], [124, 40, '#122228']] as [number, number, string][]) arc(cx, cy + 2, rx * S, ry * S, 0.12, Math.PI - 0.12, 2, col);
  for (let k = 0; k < 18; k++) { const a = hash(k, 9, 2) * Math.PI, r = 0.45 + hash(k, 10, 2) * 0.5; R(cx + Math.cos(a) * 130 * S * r, cy + 4 + Math.sin(a) * 42 * S * r, 3 + hash(k, 11, 2) * 4, 1, '#2a4248'); }
  for (const [x, y] of [[X(-86), Y(118)], [X(-48), Y(40)], [X(90), Y(112)]] as Pt[]) for (let k = 0; k < 3; k++) R(x + k, y + 6 + k * 7, 1, 2, '#6a8a8e'); // 물방울
  // 8) 앞 말뚝 (오른쪽) · 사슬 · 말뚝 위 까마귀
  const ringR = obel(ci + 2.2 * S, cj - 1.6 * S, 196 * S, 13);
  chainLinks(cv, cuffR, ringR, 3, 5.5, IR);
  { const [x, y] = P(ci - 2.15 * S, cj + 1.6 * S, 184 * S); const bx = x - 2, by = y - 9 * S; R(bx - 3, by - 4, 7, 4, '#0c0a0e'); R(bx + 3, by - 6, 3, 3, '#0c0a0e'); R(bx + 6, by - 5, 2, 1, '#3a3640'); R(bx - 6, by - 3, 3, 2, '#0c0a0e'); R(bx - 1, by, 1, 3, '#2a2630'); R(bx + 4, by - 5, 1, 1, '#c84a2a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 내장 더미: 핏물 웅덩이 위에 쏟아 놓은 속 — 엉켜 접힌 창자 몇 가닥, 그 아래 굵은 창자 고리와 간 · 허파,
 *  옆으로 누운 등뼈에서 갈비가 활처럼 휘어 더미를 덮었다(몇은 부러졌다). 늪(2층)은 썩어 잿빛 · 구더기, 저잣거리(3층)엔 꽂힌 식칼, 잿더미(1층)엔 묻힌 해골 */
function guts(b: Building, theme: Theme) {
  const Hm = b.h;
  const cv = canvasFor(b, Hm + 18, 14);
  const { P, R, line, finish } = cv;
  const { i0, j0, w, d } = b;
  const seed = i0 * 53 + j0 * 37;
  const hr = (k: number, s: number) => hash(k, s, seed);
  const sw = theme === 'swamp';
  const C = sw
    ? { pool: '#24240e', pool2: '#363214', gloss: '#6a6a3a', meat: '#4a3228', gutL: '#7a5e52', gutS: '#987a68', liver: '#3a261c', heart: '#4e2622', stom: '#94826a', lung: '#6e6058', fat: '#a49a64', rib: '#a89a7c', ribD: '#6a5e48', vessel: '#3e2424' }
    : { pool: '#320406', pool2: '#520a10', gloss: '#a82a34', meat: '#561018', gutL: '#8a3442', gutS: '#ac5262', liver: '#420c10', heart: '#5c0a14', stom: '#b47e80', lung: '#a86a74', fat: '#d2bc84', rib: '#d4c8aa', ribD: '#8a3a30', vessel: '#30080e' };
  const ci = i0 + w / 2, cj = j0 + d / 2, sc = Math.min(w, d) / 2;
  const [cx, cy] = P(ci, cj, 0);
  const RX = 31 * sc, RY = 15.5 * sc, HH = Hm * 0.95;
  const hgt = (q: number) => HH * Math.max(0, 1 - q * q) * (0.85 + 0.15 * Math.cos(q * 9));
  const at = (q: number, a: number, lift = 0): Pt => [cx + Math.cos(a) * RX * q, cy + Math.sin(a) * RY * q - hgt(q) - lift];
  const front = (a: number) => Math.sin(a) > -0.15;
  const drawGut = (pts: Pt[], wdt: number, col: string, ridge: number) => {
    let run: Pt[] = [];
    const flush = () => {
      if (run.length > 1) {
        tube(cv, run, wdt, col, 1.4);
        for (let k = ridge; k < run.length - 1; k += ridge) { const [x, y] = run[k], [x2, y2] = run[k + 1], an = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; line([x + Math.cos(an) * wdt * 0.34, y + Math.sin(an) * wdt * 0.34 - 1], [x - Math.cos(an) * wdt * 0.34, y - Math.sin(an) * wdt * 0.34 - 1], 1.1, shade(col, 0.58)); }
      }
      run = [];
    };
    for (const p of pts) { if (Number.isNaN(p[0])) flush(); else run.push(p); }
    flush();
  };
  // 1) 핏물 웅덩이 — 번진 자국, 짙은 안쪽, 흘러나간 줄기, 번들거림
  for (let k = 0; k < 9; k++) { const a = hr(k, 1) * Math.PI * 2, rr = 0.75 + hr(k, 2) * 0.55; ell(cv, cx + Math.cos(a) * RX * rr, cy + 3 + Math.sin(a) * RY * rr, (7 + hr(k, 3) * 10) * sc, (3.5 + hr(k, 4) * 4) * sc, C.pool); }
  ell(cv, cx, cy + 3, RX * 1.12, RY * 1.18, C.pool);
  ell(cv, cx + 4 * sc, cy + 6, RX * 0.9, RY * 0.8, C.pool2);
  line([cx + RX * 0.7, cy + RY * 0.8], [cx + RX * 1.3, cy + RY * 1.35], 4 * sc, C.pool); line([cx - RX * 0.9, cy + RY * 0.6], [cx - RX * 1.4, cy + RY * 0.95], 3 * sc, C.pool);
  for (let k = 0; k < 7; k++) R(cx - RX * 0.9 + hr(k, 5) * RX * 1.9, cy + RY * (0.75 + hr(k, 6) * 0.45), 2 + Math.round(hr(k, 7) * 2), 1, C.gloss);
  // 2) 뒤: 간(왼쪽) · 허파(오른쪽) · 굵은 창자 고리 뒤쪽 반
  { const [x, y] = at(0.6, -2.4); vol(cv, x, y + 2, 14 * sc, 7.5 * sc, C.liver, -0.3, 1.9); vol(cv, x + 9 * sc, y + 4, 9 * sc, 5.5 * sc, shade(C.liver, 1.1), 0.25, 1.9); }
  { const [x, y] = at(0.6, -0.8); vol(cv, x, y + 2, 10 * sc, 7 * sc, C.lung, 0.2, 1.35); for (let k = 0; k < 12; k++) R(x - 7 * sc + hr(k, 10) * 13 * sc, y - 3 * sc + hr(k, 11) * 9 * sc, 1, 1, shade(C.lung, 0.7)); }
  const bigLoop: Pt[][] = [[], []];
  { const a0 = hr(1, 12) * Math.PI * 2; let cur = -1;
    for (let s = 0; s <= 60; s++) { const t = s / 60, a = a0 + t * Math.PI * 1.35, q = 0.76 + Math.sin(t * 7 + a0) * 0.12, f = front(a) ? 1 : 0; if (f !== cur) { if (bigLoop[f].length) bigLoop[f].push([NaN, NaN]); cur = f; } bigLoop[f].push(at(q, a, 1)); } }
  drawGut(bigLoop[0], 7 * sc, C.gutL, 5);
  // 3) 울퉁불퉁한 살덩이 언덕
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + hr(k, 13), q = 0.35 + hr(k, 14) * 0.35, [x, y] = at(q, a); vol(cv, x, y + 3, (7 + hr(k, 15) * 5) * sc, (5 + hr(k, 16) * 3) * sc, shade(C.meat, 0.9 + hr(k, 17) * 0.25), 0, 1.5); }
  vol(cv, cx - 2, cy - HH * 0.6, RX * 0.46, RY * 0.42 + HH * 0.3, C.meat, 0, 1.5);
  vol(cv, cx + 6 * sc, cy - HH * 0.8, RX * 0.25, RY * 0.3, shade(C.meat, 1.1), 0, 1.6);
  // 4) 엉켜 접힌 가는 창자 세 가닥 (안팎으로 들락날락하며 더미를 가로지른다)
  for (let st = 0; st < 3; st++) {
    const a0 = hr(st, 18) * Math.PI * 2, span = Math.PI * (1.1 + hr(st, 19) * 0.6), ph = hr(st, 20) * 6, pts: Pt[] = [];
    for (let s = 0; s <= 60; s++) { const t = s / 60, a = a0 + span * t + Math.sin(t * 11 + ph) * 0.45, q = 0.18 + 0.5 * Math.abs(Math.sin(t * 3.4 + ph)); pts.push(at(q, a, 3 + st * 1.5)); }
    drawGut(pts, (5.2 - st * 0.4) * sc, st === 1 ? shade(C.gutS, 0.92) : C.gutS, 99);
  }
  // 5) 등을 대고 누운 짐승의 흉곽: 뒤쪽에 등뼈가 비스듬히 놓였고, 갈비가 활처럼 휘어 앞으로 더미를 덮었다 (몇은 부러졌다)
  {
    const mid = at(0.42, -1.05, 3), L = 24 * sc, dx = 0.894, dy = 0.447;
    const sA: Pt = [mid[0] - dx * L / 2, mid[1] - dy * L / 2], sB: Pt = [mid[0] + dx * L / 2, mid[1] + dy * L / 2];
    const nr = 4 + Math.round(sc), ms = Math.min(1.3, sc);
    for (let k = 0; k <= nr; k++) { const t = k / nr, x = sA[0] + (sB[0] - sA[0]) * t, y = sA[1] + (sB[1] - sA[1]) * t; vol(cv, x, y, 3 * ms, 2.3 * ms, C.rib, 0, 1.3); R(x - 1, y - 4 * ms, 2, 2 * ms, shade(C.rib, 0.85)); }
    for (let k = 0; k < nr; k++) {
      const t = (k + 0.5) / nr, S0: Pt = [sA[0] + (sB[0] - sA[0]) * t, sA[1] + (sB[1] - sA[1]) * t];
      const span = (20 + hr(k, 21) * 6) * sc * (0.75 + 0.5 * Math.sin(t * Math.PI)), E0: Pt = [S0[0] - span * 0.894, S0[1] + span * 0.447 + 3 * sc], hh = (9 + hr(k, 22) * 4) * sc;
      const cut = hr(k, 23) < 0.35 ? 0.5 + hr(k, 24) * 0.25 : 1;
      const pts: Pt[] = [];
      for (let q = 0; q <= 12; q++) { const u = (q / 12) * cut; pts.push([S0[0] + (E0[0] - S0[0]) * u, S0[1] + (E0[1] - S0[1]) * u - Math.sin(Math.min(1, u * 1.15) * Math.PI) * hh]); }
      tube(cv, pts, 2.6 * ms, C.rib, 1.15);
      if (cut === 1) tube(cv, pts.slice(10), 2.4 * ms, C.ribD, 1.2);
      else { const [x, y] = pts[pts.length - 1]; R(x - 1, y - 1, 2, 2, '#f0e6cc'); R(x - 2, y + 1, 1, 1, C.rib); }
    }
  }
  // 6) 앞: 굵은 창자 고리 앞 반, 옆으로 누운 염통, 밥통, 콩팥, 웅덩이로 흘러내린 창자 끝
  drawGut(bigLoop[1], 7 * sc, C.gutL, 5);
  { const [x, y] = at(0.62, 2.1, 2); tube(cv, [[x + 3, y - 4], [x + 6, y - 8 * sc], [x + 10, y - 8 * sc]], 3.4 * sc, C.vessel, 1.5); vol(cv, x, y, 7 * sc, 5.5 * sc, C.heart, -0.5, 1.7); line([x - 4, y - 3], [x + 3, y + 3], 1.2, shade(C.heart, 0.6)); R(x - 3, y - 6 * sc, 6, 2, C.fat); }
  { const [x, y] = at(0.7, 0.75, 1); vol(cv, x, y, 7.5 * sc, 5 * sc, shade(C.stom, 0.86), -0.35, 1.5); line([x - 4 * sc, y - 2], [x + 2 * sc, y + 1], 1.2, shade(C.stom, 0.6)); }
  { const [x, y] = at(0.8, 1.6, 1); vol(cv, x, y, 5 * sc, 3.4 * sc, shade(C.liver, 1.4), 0.4, 1.8); }
  { const [x, y] = at(0.86, 1.15, 2); tube(cv, [[x, y], [x + 4 * sc, y + 6], [cx + RX * 0.95, cy + RY * 0.75], [cx + RX * 1.25, cy + RY * 0.95]], 4.6 * sc, C.gutS, 1.4); }
  // 7) 기름 · 흘러내림
  for (let k = 0; k < 5; k++) { const a = hr(k, 25) * Math.PI * 2, [x, y] = at(0.4 + hr(k, 26) * 0.35, a, 4); if (front(a)) line([x - 3, y], [x + 2, y + 1], 1.5, C.fat); }
  for (let k = 0; k < 7; k++) { const a = 0.15 + hr(k, 27) * (Math.PI - 0.3), [x, y] = at(0.84, a); R(x, y, 1, 3 + hr(k, 28) * 5, C.pool2); }
  // 8) 층마다 다른 것
  if (sw) {
    for (let k = 0; k < 16; k++) { const a = hr(k, 29) * Math.PI * 2, [x, y] = at(hr(k, 30) * 0.75, a, 5); if (front(a)) R(x, y, 2, 1, '#e8e0bc'); }
    for (let k = 0; k < 4; k++) { const [x, y] = at(0.3 + hr(k, 31) * 0.4, hr(k, 32) * 3, 4); R(x, y, 2, 2, '#6a7a28'); }
  } else if (theme === 'market') {
    const [x, y] = at(0.55, -2.4, 9);
    cv.poly([[x - 2, y], [x + 9, y - 6], [x + 11, y - 2], [x, y + 4]], '#8a8e96'); cv.poly([[x - 2, y], [x + 9, y - 6], [x + 9, y - 5], [x - 1, y + 1]], '#c8ccd4');
    line([x - 2, y + 2], [x - 9, y + 6], 3, '#3a2414'); R(x - 6, y + 3, 1, 1, '#8a6a3a'); R(x + 4, y - 2, 2, 2, '#5a1418');
  } else {
    const [x, y] = at(0.92, 2.9, -2); skull(cv, x, y, 2, theme === 'ash');
    for (let k = 0; k < 10; k++) R(cx - RX * 1.1 + hr(k, 33) * RX * 2.2, cy + RY * (0.9 + hr(k, 34) * 0.4), 2, 1, '#5a5450');
  }
  // 9) 파리
  for (let k = 0; k < 10; k++) { const [x, y] = at((hr(k, 35) - 0.5) * 1.6, hr(k, 36) * 6.3, HH * 0.3 + hr(k, 37) * Hm * 0.6); R(x, y, 1, 1, '#0a0606'); if (k % 3 === 0) R(x - 1, y - 1, 1, 1, '#8a8a92'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 12층 들판: 왕관 없는 황궁의 회랑 — 세 단 대리석 기단 위에 홈 파인 둥근 기둥이 한 줄. 온전한 기둥엔 금박이 벗겨진 머리 장식과
 *  그 위에 얹힌 들보, 들보엔 찢긴 진홍 깃발(왕관 문장에 그어진 칼자국). 부러진 기둥은 이빨처럼 깨진 단면을 드러낸다.
 *  기단 위엔 쓰러진 기둥 토막과 떨어진 머리 장식, 돌 부스러기, 계단 끝에 금 간 왕관 하나 */
function palaceRuin(b: Building) {
  const top = b.h + 36;
  const cv = canvasFor(b, top, 22);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, along = w >= d;
  const seed = i0 * 31 + j0 * 17;
  const hr = (k: number, s: number) => hash(k, s, seed);
  const M = ['#f2ece0', '#dcd3c2', '#bcb19c', '#8d8370', '#5c5446'];
  const AU = ['#f6dc8a', '#d2a640', '#8c6420'];
  const Z = 12;
  // 길이 방향 t(0~1) · 가로 방향 s(-1 뒤 ~ +1 앞) → 땅 좌표
  const half = (along ? d : w) / 2 - 0.34;
  const at = (t: number, s: number): [number, number] => along ? [i0 + w * t, j0 + d / 2 + s * half] : [i0 + w / 2 + s * half, j0 + d * t];
  // 1) 세 단 기단 + 판석 이음매 · 금 · 검은 얼룩
  box(cv, i0 + 0.04, i1 - 0.04, j0 + 0.04, j1 - 0.04, 0, 4, M[2], M[3], M[4]);
  box(cv, i0 + 0.18, i1 - 0.18, j0 + 0.18, j1 - 0.18, 4, 8, M[1], M[2], M[3]);
  box(cv, i0 + 0.32, i1 - 0.32, j0 + 0.32, j1 - 0.32, 8, Z, M[0], M[1], M[2]);
  const span = along ? w : d;
  for (let k = 1; k < span * 2; k++) { const t = k / (span * 2); line(P(...at(t, -1.0), Z), P(...at(t, 1.0), Z), 1, '#d0c6b2'); }
  line(P(...at(0.02, 0), Z), P(...at(0.98, 0), Z), 1, '#d0c6b2');
  for (let k = 0; k < 6; k++) {
    const t = 0.05 + hr(k, 1) * 0.9, z0 = k % 2 ? 8 : 4, inset = k % 2 ? 0.18 : 0.04;
    const [u, v] = along ? [i0 + w * t, j1 - inset] : [i1 - inset, j0 + d * t];
    const p0 = P(u, v, z0), pts: Pt[] = [[p0[0], p0[1] - 0.5]];
    for (let q = 1; q <= 3; q++) pts.push([p0[0] + (hr(k, q + 2) - 0.5) * 5, p0[1] + q * 1.4]);
    for (let q = 1; q < pts.length; q++) line(pts[q - 1], pts[q], 1, M[4]);
  }
  for (let k = 0; k < 4; k++) { const t = hr(k, 7), p = P(...at(t, 1.25), 4); R(p[0] - 3, p[1] - 1, 7, 2, '#4a4236'); R(p[0] - 1, p[1] + 1, 3, 2, '#3a3428'); }
  // 2) 기둥들 (먼 쪽부터)
  const n = Math.max(w, d), rx = 8;
  const intact: boolean[] = [];
  for (let q = 0; q < n; q++) intact.push(hr(q, 30) > 0.4 || q === 1 || q === 2);
  if (intact.every(Boolean)) intact[n - 1] = false;
  const Hcol = b.h - 22;
  const capTop: number[] = [];
  for (let q = 0; q < n; q++) {
    const t = (q + 0.5) / n, [u, v] = at(t, 0);
    box(cv, u - 0.27, u + 0.27, v - 0.27, v + 0.27, Z, Z + 4, M[1], M[2], M[3]);
    const [bx, by] = P(u, v, Z + 4);
    ell(cv, bx, by - 1, rx + 3, (rx + 3) / 2, M[3]); ell(cv, bx - 1, by - 2.5, rx + 2, (rx + 2) / 2, M[1]); R(bx - rx, by - 4, 4, 1, M[0]);
    const [sx, sy] = P(u, v, Z + 7);
    const hgt = intact[q] ? Hcol : Hcol * (0.24 + hr(q, 31) * 0.42);
    roundShaft(cv, sx, sy, hgt, rx, M, 10, intact[q] ? null : seed + q * 13);
    // 밑동의 그을음 (아래로 갈수록 짙다)
    for (let dx = -rx + 1; dx < rx; dx++) { const t = dx / (rx + 0.5), yb = sy + (rx / 2) * Math.sqrt(1 - t * t), ln = 3 + Math.round(hr(dx + 20, q + 60) * 7); R(sx + dx, yb - ln, 1, ln - 1, t < 0 ? '#a49882' : '#6e6454'); }
    // 흘러내린 검은 얼룩 (위에서 아래로 몇 줄)
    for (let k = 0; k < 3; k++) { const dx = Math.round((hr(q * 3 + k, 32) - 0.6) * rx * 1.4); R(sx + dx, sy - hgt + 12 + hr(k, 33) * 10, 1, 8 + hr(q + k, 34) * hgt * 0.4, '#7a6e5c'); }
    if (intact[q]) {
      const ys = sy - hgt;
      R(sx - rx, ys + 2, rx * 2 + 1, 2, M[3]); // 목 고리
      for (let k = 0; k < 9; k++) { const hw = rx + k * 0.6, y = ys - k; R(sx - hw, y, hw * 0.7, 1, M[1]); R(sx - hw * 0.3, y, hw * 0.8, 1, M[2]); R(sx + hw * 0.5, y, hw * 0.5 + 1, 1, M[3]); }
      // 금박 잎: 군데군데 벗겨져 흰 돌이 드러났다
      for (let k = 0; k < 5; k++) {
        const x = sx - rx * 0.95 + k * rx * 0.48, y = ys - 2;
        if (hr(q * 7 + k, 35) < 0.3) { R(x, y - 5, 1, 4, M[3]); continue; }
        R(x - 1, y - 7, 3, 6, AU[1]); R(x - 1, y - 7, 1, 4, AU[0]); R(x + 1, y - 4, 1, 3, AU[2]); R(x, y - 8, 1, 1, AU[0]);
      }
      for (const sd of [-1, 1]) { const x = sx + sd * (rx + 4), y = ys - 9; R(x - 1, y, 3, 3, AU[1]); R(x, y + 1, 1, 1, AU[2]); R(x - 1, y, 1, 1, AU[0]); }
      box(cv, u - 0.31, u + 0.31, v - 0.31, v + 0.31, Z + 7 + hgt + 9, Z + 7 + hgt + 13, M[0], M[1], M[2]);
      line(P(u - 0.31, v + 0.31, Z + 7 + hgt + 9.5), P(u + 0.31, v + 0.31, Z + 7 + hgt + 9.5), 1.3, AU[1]);
      capTop.push(Z + 7 + hgt + 13);
    } else {
      capTop.push(-1);
      // 부러진 기둥의 검은 가시덩굴
      if (hr(q, 36) < 0.6) {
        let px = sx - rx + 2, py = sy;
        for (let k = 0; k < 7; k++) { const nx = px + (k % 2 ? 5 : -2) + 1, ny = py - hgt * 0.12; line([px, py], [nx, ny], 1.6, '#1e1612'); R(nx + (k % 2 ? 1 : -2), ny + 2, 2, 1, '#1e1612'); px = nx; py = ny; if (py < sy - hgt + 6) break; }
      }
    }
  }
  // 3) 들보: 이웃한 온전한 기둥 둘 위에 얹힌 돌 들보 (아래 금띠 · 위 처마)
  let flagDone = false, prevOn = false;
  for (let q = 0; q < n - 1; q++) {
    if (capTop[q] < 0 || capTop[q + 1] < 0 || (prevOn && hr(q, 42) < 0.35)) { prevOn = false; continue; } // 들보 가운데가 무너져 끊긴 곳
    prevOn = true;
    const z0 = capTop[q], z1 = z0 + 8, z2 = z1 + 4;
    const tA = (q + 0.5) / n, tB = (q + 1.5) / n;
    const [a0, c0] = at(tA, 0), [a1, c1] = at(tB, 0);
    const lo = along ? [a0 - 0.34, a1 + 0.34, c0 - 0.26, c0 + 0.26] : [a0 - 0.26, a0 + 0.26, c0 - 0.34, c1 + 0.34];
    box(cv, lo[0], lo[1], lo[2], lo[3], z0, z1, M[1], M[2], M[3]);
    // 긴 면 장식: 세로 홈(트리글리프) · 아래 금띠
    for (let k = 1; k < 9; k++) { const t = k / 9; const p = along ? P(lo[0] + (lo[1] - lo[0]) * t, lo[3], z1 - 1.5) : P(lo[1], lo[3] - (lo[3] - lo[2]) * t, z1 - 1.5); R(p[0], p[1], 1, 4, along ? M[3] : M[4]); }
    along ? line(P(lo[0], lo[3], z0 + 1), P(lo[1], lo[3], z0 + 1), 1.4, AU[1]) : line(P(lo[1], lo[3], z0 + 1), P(lo[1], lo[2], z0 + 1), 1.4, AU[2]);
    box(cv, lo[0] - 0.05, lo[1] + 0.05, lo[2] - 0.05, lo[3] + 0.05, z1, z2, M[0], M[1], M[2]);
    // 깨진 처마 끝
    { const e = along ? P(lo[1] + 0.05, lo[3] + 0.05, z2) : P(lo[1] + 0.05, lo[2] - 0.05, z2); poly([[e[0] - 6, e[1] - 1], [e[0] - 3, e[1] + 4], [e[0] + 1, e[1] + 1]], M[4]); }
    // 찢긴 진홍 깃발 (첫 들보에만)
    if (!flagDone) {
      flagDone = true;
      const L = 34 + hr(q, 40) * 14, zt = z0 - 1;
      const A = (f: number, z: number) => along ? P(lo[0] + 0.36 + (lo[1] - lo[0] - 0.72) * f, lo[3] + 0.02, z) : P(lo[1] + 0.02, lo[3] - 0.36 - (lo[3] - lo[2] - 0.72) * f, z);
      const pts: Pt[] = [A(0, zt), A(1, zt)];
      for (let k = 8; k >= 0; k--) { const f = k / 8; pts.push(A(f, zt - L * (0.72 + hr(k, 41) * 0.28) - (k % 2 ? 6 : 0))); }
      poly(pts, '#5a0c1a');
      for (let k = 0; k < 4; k++) { const f = 0.12 + k * 0.25; line(A(f, zt - 2), A(f + 0.02, zt - L * 0.7), 2, k % 2 ? '#3e0612' : '#761a28'); }
      line(A(0.02, zt - 1.5), A(0.98, zt - 1.5), 2, AU[1]); line(A(0.04, zt - 2), A(0.04, zt - L * 0.7), 1.4, AU[2]); line(A(0.96, zt - 2), A(0.96, zt - L * 0.7), 1.4, AU[2]);
      // 왕관 문장 — 그 위로 그어진 칼자국
      const [ex, ey] = A(0.5, zt - L * 0.38);
      R(ex - 5, ey, 11, 3, '#a8822e'); for (let k = 0; k < 3; k++) poly([[ex - 5 + k * 4, ey], [ex - 3 + k * 4, ey - 5], [ex - 1 + k * 4, ey]], '#a8822e');
      line([ex - 7, ey - 6], [ex + 7, ey + 6], 2, '#1a0408'); line([ex - 6, ey - 6], [ex + 8, ey + 5], 1, '#c89a9a');
      { const [hx, hy] = A(0.72, zt - L * 0.6); poly([[hx - 2, hy - 3], [hx + 3, hy - 2], [hx + 2, hy + 3], [hx - 3, hy + 2]], '#1a0408'); }
    }
  }
  // 계단을 타고 흘러내려 말라붙은 핏자국
  for (let k = 0; k < 3; k++) {
    const t = 0.12 + hr(k, 60) * 0.76;
    for (const [inset, z] of [[0.32, 12], [0.18, 8], [0.04, 4]] as [number, number][]) { const p = P(along ? i0 + w * t : i1 - inset, along ? j1 - inset : j0 + d * t, z); R(p[0] + (inset === 0.18 ? 1 : 0), p[1], 2, 4, '#5a1014'); R(p[0], p[1], 1, 3, '#7a1a1e'); }
    const p0 = P(along ? i0 + w * t : i1 + 0.06, along ? j1 + 0.06 : j0 + d * t, 0); ell(cv, p0[0] + 2, p0[1] + 1, 5, 2, '#4a0c10');
  }
  // 4) 기단 위 앞쪽: 쓰러진 기둥 토막, 떨어진 머리 장식, 돌 부스러기, 계단 끝 금 간 왕관
  {
    const [u, v] = at(0.28 + hr(1, 50) * 0.3, 0.62);
    const rr = 6.5;
    const A = P(u - (along ? 0.55 : 0.18), v - (along ? 0.12 : 0.55), Z + rr), B2 = P(u + (along ? 0.45 : 0.12), v + (along ? 0.12 : 0.45), Z + rr);
    line(A, B2, rr * 2, M[3]); line([A[0] - 0.5, A[1] - rr * 0.35], [B2[0] - 0.5, B2[1] - rr * 0.35], rr * 1.3, M[2]); line([A[0] - 1, A[1] - rr * 0.7], [B2[0] - 1, B2[1] - rr * 0.7], rr * 0.5, M[1]);
    for (const o of [-0.2, 0.25]) line([A[0], A[1] + rr * o], [B2[0], B2[1] + rr * o], 1, M[3]);
    const ang = Math.atan2(B2[1] - A[1], B2[0] - A[0]);
    g.fillStyle = M[2]; g.beginPath(); g.ellipse(B2[0], B2[1], rr * 0.55, rr, ang, 0, Math.PI * 2); g.fill();
    g.fillStyle = M[1]; g.beginPath(); g.ellipse(B2[0] - 0.5, B2[1] - 0.5, rr * 0.4, rr * 0.8, ang, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 4; k++) R(B2[0] - 2 + hr(k, 51) * 3, B2[1] - 4 + hr(k, 52) * 7, 1, 1, M[3]);
  }
  {
    const [u, v] = at(0.72 + hr(2, 50) * 0.2, 0.55);
    box(cv, u - 0.22, u + 0.22, v - 0.22, v + 0.22, Z, Z + 5, M[0], M[1], M[2]);
    const p = P(u - 0.22, v + 0.22, Z + 2.5), q2 = P(u + 0.22, v + 0.22, Z + 2.5);
    for (let k = 0; k < 4; k++) { const f = (k + 0.5) / 4, x = p[0] + (q2[0] - p[0]) * f, y = p[1] + (q2[1] - p[1]) * f; if (hr(k, 53) < 0.35) continue; R(x - 1, y - 2, 2, 4, AU[1]); R(x - 1, y - 2, 1, 2, AU[0]); }
  }
  for (let k = 0; k < 9; k++) {
    const [u, v] = at(hr(k, 54), -0.8 + hr(k, 55) * 1.8), s = 0.05 + hr(k, 56) * 0.08;
    box(cv, u - s, u + s, v - s, v + s, Z, Z + 2 + hr(k, 57) * 4, M[1], M[2], M[3]);
  }
  {
    const [u, v] = along ? [i0 + w * (0.62 + hr(3, 50) * 0.25), j1 - 0.11] : [i1 - 0.11, j0 + d * (0.62 + hr(3, 50) * 0.25)];
    const [x, y] = P(u, v, 4);
    R(x - 5, y - 3, 11, 3, AU[1]); R(x - 5, y - 1, 11, 1, AU[2]); R(x - 5, y - 3, 11, 1, AU[0]);
    for (let k = 0; k < 3; k++) { poly([[x - 5 + k * 4, y - 3], [x - 3 + k * 4, y - 8 + (k === 2 ? 2 : 0)], [x - 1 + k * 4, y - 3]], k === 1 ? AU[0] : AU[1]); }
    R(x - 3, y - 2, 1, 1, '#a01020'); R(x + 1, y - 2, 1, 1, '#2040a0'); R(x + 4, y - 2, 1, 1, '#a01020');
    line([x + 2, y - 7], [x + 3, y], 1, AU[2]);
  }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 13층 들판: 심연 조각 — 땅이 꺼진 구멍(보랏빛이 바닥 없는 어둠 끝에서 올라온다) 위에, 면이 깎인 검은 결정 하나가 거꾸로 떠 있다.
 *  허리를 따라 보랏빛 실금이 타고, 부서진 파편들이 둘레를 돈다. 구멍 둘레엔 기울어진 돌 · 사방으로 갈라진 금 */
function abyssShard(b: Building) {
  const top = b.h + 26;
  const cv = canvasFor(b, top, 24);
  const { g, P, R, line, poly, finish } = cv;
  const { i0, j0, w, d } = b;
  const seed = i0 * 41 + j0 * 23;
  const hr = (k: number, s: number) => hash(k, s, seed);
  const m = Math.min(w, d), ci = i0 + w / 2, cj = j0 + d / 2, H = b.h;
  type V3 = [number, number, number];
  const pp = (v: V3) => P(v[0], v[1], v[2]);
  // 1) 사방으로 갈라진 땅 (금 속에 보랏빛)
  const pr = m * 0.5;
  for (let k = 0; k < 8 + m * 2; k++) {
    const a = hr(k, 1) * Math.PI * 2; let u = ci + Math.cos(a) * pr * 0.95, v = cj + Math.sin(a) * pr * 0.95;
    const pts: Pt[] = [P(u, v, 0)];
    for (let s = 0; s < 3; s++) { const aa = a + (hr(k, s + 2) - 0.5) * 1.1; u += Math.cos(aa) * 0.17 * m; v += Math.sin(aa) * 0.17 * m; pts.push(P(u, v, 0)); }
    for (let q = 1; q < pts.length; q++) { line(pts[q - 1], pts[q], 3.2 - q * 0.6, '#0a0610'); if (q < 3) line(pts[q - 1], pts[q], 1, '#6a3ad0'); }
  }
  // 2) 구멍 둘레 돌 — 뒤쪽 반은 구멍보다 먼저
  const N = 14 + 6 * m;
  const stones = Array.from({ length: N }, (_, k) => { const a = (k / N) * Math.PI * 2 + hr(k, 9) * 0.25; return { a, dep: Math.cos(a) + Math.sin(a), s: (0.05 + hr(k, 10) * 0.05) * m * 0.55 + 0.03, h: 1 + hr(k, 11) * 8, r: pr * (0.98 + hr(k, 12) * 0.26) }; }).sort((A, B) => A.dep - B.dep);
  const stone = (st: (typeof stones)[number]) => { const u = ci + Math.cos(st.a) * st.r, v = cj + Math.sin(st.a) * st.r; box(cv, u - st.s, u + st.s, v - st.s, v + st.s, -2, st.h, '#3c3648', '#2a2434', '#1a1624'); const p = P(u - st.s, v - st.s, st.h); R(p[0] + 1, p[1], 3, 1, '#5a5268'); };
  for (const st of stones) if (st.dep <= 0 && hr(Math.round(st.a * 100), 13) > 0.15) stone(st);
  // 3) 구멍: 테 → 먼 안쪽 벽(아래서 오른 보랏빛이 비친다) → 바닥 없는 어둠
  const [px, py] = P(ci, cj, 0), prx = pr * 45, pry = pr * 22.6;
  ell(cv, px, py, prx, pry, '#1e1630');
  g.save(); g.beginPath(); g.ellipse(px, py + 1, prx * 0.9, pry * 0.86, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#24163e'; g.fillRect(px - prx, py - pry, prx * 2, pry * 2);
  for (const [dy, col] of [[0.05, '#2e1c50'], [0.22, '#3e2670'], [0.36, '#5a36a8']] as [number, string][]) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.ellipse(px, py + pry * dy, prx * 0.9, pry * 0.86, 0, Math.PI, Math.PI * 2); g.stroke(); }
  for (let k = 0; k < 10; k++) { const x = px - prx * 0.8 + hr(k, 13) * prx * 1.6; R(x, py - pry * 0.5 + hr(k, 14) * pry * 0.4, 1, 3 + hr(k, 15) * 4, '#160c28'); }
  g.fillStyle = '#020106'; g.beginPath(); g.ellipse(px, py + pry * 0.55, prx * 0.9, pry * 0.86, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#7a4aff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, py + pry * 0.55, prx * 0.9, pry * 0.86, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  for (let k = 0; k < 8; k++) R(px - prx * 0.5 + hr(k, 16) * prx, py + pry * (0.1 + hr(k, 17) * 0.5), 1, 1, k % 2 ? '#8a5aff' : '#4a2a9a');
  g.restore();
  for (const st of stones) if (st.dep > 0 && hr(Math.round(st.a * 100), 13) > 0.15) stone(st);
  // 4) 결정: 허리 7각, 아래로 길게 뾰족, 위로 짧게. 조금 기울었다
  const n = 8, rb = m * 0.3;
  const zB = H * 0.66, zT0 = H * 0.1, zT1 = H * 0.86 + 6;
  const tip0: V3 = [ci + 0.18 * m * (hr(1, 20) - 0.5), cj + 0.18 * m * (hr(2, 20) - 0.5), zT0];
  const tip1: V3 = [ci - 0.07 * m, cj + 0.05 * m, zT1];
  const belt: V3[] = [];
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + hr(k, 21) * 0.5; const r = rb * (0.65 + hr(k, 22) * 0.6); belt.push([ci + Math.cos(a) * r, cj + Math.sin(a) * r, zB + (hr(k, 23) - 0.5) * H * 0.12]); }
  const K = 1 / 32, cen: V3 = [ci, cj, (zT0 + zT1 + zB * 2) / 4];
  type F = { v: V3[]; n: V3; dep: number; lower: boolean };
  const faces: F[] = [];
  const add = (a: V3, b2: V3, c: V3, lower: boolean) => {
    const ux = b2[0] - a[0], uy = b2[1] - a[1], uz = (b2[2] - a[2]) * K, vx = c[0] - a[0], vy = c[1] - a[1], vz = (c[2] - a[2]) * K;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const mx = (a[0] + b2[0] + c[0]) / 3 - cen[0], my = (a[1] + b2[1] + c[1]) / 3 - cen[1], mz = ((a[2] + b2[2] + c[2]) / 3 - cen[2]) * K;
    let vs = [a, b2, c];
    if (nx * mx + ny * my + nz * mz < 0) { nx = -nx; ny = -ny; nz = -nz; vs = [a, c, b2]; }
    const L = Math.hypot(nx, ny, nz) || 1;
    faces.push({ v: vs, n: [nx / L, ny / L, nz / L], dep: (a[0] + a[1] + b2[0] + b2[1] + c[0] + c[1]) / 3 + (a[2] + b2[2] + c[2]) / 3 * K, lower });
  };
  for (let k = 0; k < n; k++) { const A = belt[k], B = belt[(k + 1) % n]; add(A, B, tip0, true); add(B, A, tip1, false); }
  // 보이는 면: 바깥 법선이 눈 쪽(땅 좌표로 (1, 1, 16px) 방향)을 향한 면
  const vis = faces.filter((f) => f.n[0] + f.n[1] + f.n[2] * 16 * K > 0.02).sort((A, B) => A.dep - B.dep);
  const Lx = -0.42, Ly = 0.5, Lz = 0.76;
  const col = (f: F) => {
    const dot = Math.max(0, f.n[0] * Lx + f.n[1] * Ly + f.n[2] * Lz), lum = Math.round((0.16 + dot * 0.84) * 5) / 5, up = Math.round(Math.max(0, -f.n[2]) * 3) / 3;
    const r = 30 + lum * 104 + up * 70, gg = 18 + lum * 78 + up * 20, bb = 48 + lum * 150 + up * 120; // 94차: 더 밝고 맑은 보랏빛 (어둠 속에서 눈에 띄게)
    const hx = (x: number) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
    return `#${hx(r)}${hx(gg)}${hx(bb)}`;
  };
  // 둘레 파편 (뒤쪽은 결정보다 먼저)
  const frags = Array.from({ length: 5 + m }, (_, k) => { const a = hr(k, 24) * Math.PI * 2, r = rb * (1.7 + hr(k, 25) * 0.7); return { u: ci + Math.cos(a) * r, v: cj + Math.sin(a) * r, z: zB + (hr(k, 26) - 0.5) * H * 0.45, s: 2.5 + hr(k, 27) * 3.5, dep: Math.cos(a) + Math.sin(a), glow: hr(k, 28) < 0.4 }; });
  const frag = (f: (typeof frags)[number]) => { const [x, y] = P(f.u, f.v, f.z), s = f.s; poly([[x, y - s * 1.5], [x - s, y - s * 0.1], [x, y + s * 0.9]], '#5e527e'); poly([[x, y - s * 1.5], [x + s * 0.9, y], [x, y + s * 0.9]], '#1e1830'); R(x - 1, y - s * 1.2, 1, 2, '#b8a8e8'); if (f.glow) R(x, y - 1, 1, 2, '#9a5aff'); };
  const orbit = (frontHalf: boolean) => { for (let k = 0; k < 40; k += 2) { const a = (k / 40) * Math.PI * 2, dep = Math.cos(a) + Math.sin(a); if ((dep > 0) !== frontHalf || k % 6 === 4) continue; const [x, y] = P(ci + Math.cos(a) * rb * 2, cj + Math.sin(a) * rb * 2, zB - 8); R(x, y, 2, 1, '#4a2a8a'); } };
  orbit(false);
  for (const f of frags) if (f.dep <= 0) frag(f);
  // 구멍에서 끝으로 오르는 빛 실 · 티끌
  { const [tx, ty] = pp(tip0);
    for (const ph of [0, 2.1]) { let prev: Pt = [px, py + pry * 0.3]; for (let s = 1; s <= 12; s++) { const t = s / 12, p: Pt = [px + (tx - px) * t + Math.sin(t * 9 + ph) * 3, py + pry * 0.3 + (ty - py - pry * 0.3) * t]; line(prev, p, 1.6, ph ? '#5a2ab0' : '#7a4aff'); prev = p; } }
    for (let k = 0; k < 10; k++) { const t = hr(k, 29); R(px + (tx - px) * t + (hr(k, 30) - 0.5) * 18, py + (ty - py) * t, 1, 2, k % 3 ? '#9a6aff' : '#e0d4ff'); } }
  for (const f of vis) poly(f.v.map(pp), col(f));
  // 모서리 빛 · 허리의 보랏빛 실금 · 결을 따라 갈라진 금
  for (const f of vis) {
    const ps = f.v.map(pp);
    if (!f.lower && f.n[2] > 0.4) { line(ps[0], ps[1], 1, '#8a7cb4'); }
    if (f.lower) { const be = f.v.filter((p) => p !== tip0).map(pp); if (be.length === 2) { line(be[0], be[1], 2.2, '#4a22a0'); line(be[0], be[1], 1, '#b08aff'); } }
  }
  for (let k = 0; k < 3; k++) {
    const f = vis[Math.floor(hr(k, 31) * vis.length)]; if (!f) continue;
    const ps = f.v.map(pp), c: Pt = [(ps[0][0] + ps[1][0] + ps[2][0]) / 3, (ps[0][1] + ps[1][1] + ps[2][1]) / 3];
    const s0 = ps[Math.floor(hr(k, 32) * 3)], mid: Pt = [(s0[0] + c[0]) / 2 + (hr(k, 33) - 0.5) * 4, (s0[1] + c[1]) / 2];
    line(s0, mid, 2, '#5a2ac0'); line(mid, c, 2, '#5a2ac0'); line(s0, mid, 1, '#d8c8ff'); line(mid, c, 1, '#c0a8ff');
  }
  { const [x, y] = pp(tip0); R(x - 1, y - 2, 2, 3, '#c8b0ff'); R(x, y + 2, 1, 3, '#8a5aff'); R(x, y + 7, 1, 2, '#6a3ad0'); }
  // 94차: 결정 속 심장 — 허리 안쪽에서 숨 쉬는 흰 빛 (바깥 번짐은 world가 더한다)
  { const [x, y] = P(ci, cj, zB); poly([[x, y - 9], [x - 4, y], [x, y + 7], [x + 4, y]], '#cfc0ff'); poly([[x, y - 6], [x - 2, y], [x, y + 4], [x + 2, y]], '#f4efff'); for (let k = 0; k < 6; k++) R(x + (hr(k, 40) - 0.5) * 26, y + (hr(k, 41) - 0.5) * 40, 1, 1, '#f4efff'); }
  for (const f of frags) if (f.dep > 0) frag(f);
  orbit(true);
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

// ───────── 145차 13층 찬송의 대회당 안쪽 (인시토르의 인스턴트) ─────────
const NV = '#3c3648', NVD = '#262230', NVK = '#16121e';
const navStone = (seed: number, base = NV) => (face: number, u: number, z: number) => {
  const row = Math.floor(z / 8), off = (row % 2) * 9, mortar = z % 8 === 0 || (u + off) % 18 === 0;
  const n = hash(Math.floor((u + off) / 18), row, seed + face);
  if (mortar) return '#141018';
  if (hash(u, z, seed + 7) < 0.02) return '#0a080c';
  return shade(base, (face ? 0.66 : 1) * (0.8 + n * 0.3));
};
/** 무너진 옆벽 한 토막: 위가 들쭉날쭉 허물어졌고 · 가운데 긴 창 구멍(심연이 비친다) · 벽 밑에 떨어진 돌 */
function naveWall(b: Building) {
  const cv = canvasFor(b, b.h + 20, 14);
  const { g, P, R, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, seed = (b.n ?? 0) * 31 + j0;
  const LW = Math.round(w * (TW / 2)), RW = Math.round(d * (TW / 2));
  const topAt = (face: number, u: number) => b.h - Math.round(Math.pow(hash(Math.floor(u / 6), face, seed), 1.6) * 34 + hash(u, face + 2, seed) * 5);
  const col = navStone(seed);
  for (let u = 0; u < LW; u++) { const top = topAt(0, u), [sx, sy] = P(i0 + u / (TW / 2), j1, 0); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, col(0, u, z)); R(sx, sy - top - 1, 1, 2, '#5a5268'); }
  for (let u = 0; u < RW; u++) { const top = topAt(1, u), [sx, sy] = P(i1, j1 - u / (TW / 2), 0); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, col(1, u, z)); R(sx, sy - top - 1, 1, 2, '#463e52'); }
  // 긴 창 구멍 (긴 면 쪽) — 안은 별빛 도는 심연
  const longR = d >= w;
  for (let q = 0; q < Math.max(1, Math.floor((longR ? d : w) / 2.5)); q++) {
    const c = (longR ? j0 : i0) + 0.9 + q * 2.5;
    const z0 = 24, z1 = Math.min(b.h - 22, 70);
    if (z1 - z0 < 16) continue;
    const pts = longR
      ? [P(i1 + 0.01, c - 0.3, z0), P(i1 + 0.01, c + 0.3, z0), P(i1 + 0.01, c + 0.3, z1 - 10), P(i1 + 0.01, c, z1), P(i1 + 0.01, c - 0.3, z1 - 10)]
      : [P(c - 0.3, j1 + 0.01, z0), P(c + 0.3, j1 + 0.01, z0), P(c + 0.3, j1 + 0.01, z1 - 10), P(c, j1 + 0.01, z1), P(c - 0.3, j1 + 0.01, z1 - 10)];
    poly(pts as Pt[], '#06040c');
    for (let s = 0; s < 5; s++) { const [x, y] = longR ? P(i1 + 0.02, c - 0.2 + hash(s, 1, seed + q) * 0.4, z0 + 4 + hash(s, 2, seed + q) * (z1 - z0 - 14)) : P(c - 0.2 + hash(s, 1, seed + q) * 0.4, j1 + 0.02, z0 + 4 + hash(s, 2, seed + q) * (z1 - z0 - 14)); R(x, y, 1, 1, s % 2 ? '#b8a8ff' : '#e8e0ff'); }
  }
  // 벽 밑 무너진 돌
  for (let s = 0; s < 4 + d; s++) { const [x, y] = P(i1 + 0.1 + hash(s, 5, seed) * 0.45, j0 + hash(s, 6, seed) * d, 0); g.fillStyle = s % 2 ? '#4a4258' : '#36303e'; g.fillRect(Math.round(x), Math.round(y - 3), 3 + Math.round(hash(s, 7, seed) * 3), 3); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 둥근 돌기둥 (둘은 허리에서 부러졌다) · 기둥머리 · 받침 */
function navePillar(b: Building) {
  const top = Math.max(b.h, 60) + 24;
  const cv = canvasFor(b, top, 14);
  const { P, finish } = cv;
  const { i0, j0 } = b, broken = b.h < 100 ? (b.n ?? 1) * 7 + 3 : null;
  const [bx, by] = P(i0 + 0.5, j0 + 0.5, 0);
  box(cv, i0 + 0.08, i0 + 0.92, j0 + 0.08, j0 + 0.92, 0, 8, '#4e4660', NVD, NVK);
  roundShaft(cv, Math.round(bx), Math.round(by) - 8, b.h - 8 - (broken === null ? 10 : 0), 9, ['#6a6280', '#544c68', '#3e3850', '#2c2838', '#1c1826'], 6, broken);
  if (broken === null) box(cv, i0 + 0.04, i0 + 0.96, j0 + 0.04, j0 + 0.96, b.h - 10, b.h, '#5a526e', '#3a3448', '#26222e');
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 신도석: 낮은 나무 긴 의자 (등받이 · 팔걸이) — 아무도 앉아 있지 않다 */
function pew(b: Building) {
  const cv = canvasFor(b, b.h + 22, 8);
  const { finish } = cv;
  const { i0, j0, w } = b, i1 = i0 + w;
  const WOOD = '#4a3024', WD = '#3a241a', WK = '#22140e';
  // 150차: 앉은 사람이 북쪽 제단(연단)을 보도록 — 등받이는 남쪽(입구 쪽)에 (예전엔 북쪽에 있어 의자가 입구를 보고 있었다)
  for (const x of [i0 + 0.12, i1 - 0.3]) box(cv, x, x + 0.18, j0 + 0.22, j0 + 0.68, 0, 8, WD, WK, WK); // 다리
  box(cv, i0 + 0.05, i1 - 0.05, j0 + 0.18, j0 + 0.74, 8, 11, '#6a4a34', WOOD, WD); // 앉는 판
  for (const x of [i0 + 0.02, i1 - 0.14]) box(cv, x, x + 0.12, j0 + 0.16, j0 + 0.88, 8, 17, '#6a4a34', WD, WK); // 팔걸이
  box(cv, i0 + 0.05, i1 - 0.05, j0 + 0.74, j0 + 0.88, 8, 24, '#5a3e2c', WOOD, WD); // 등받이 (남쪽)
  box(cv, i0 + 0.02, i1 - 0.02, j0 + 0.72, j0 + 0.9, 24, 26, '#7a5a40', WD, WK);
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 확성기 오르간: 북쪽 끝 벽을 가득 채운 파이프 · 그 사이사이 회색 확성기 · 가운데 연주대 (아무도 없는데 건반이 눌려 있다) */
function hymnOrgan(b: Building) {
  const cv = canvasFor(b, b.h + 30, 16);
  const { g, P, R, poly, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, seed = i0 * 7 + j0;
  // 뒷벽 (어두운 돌) · 아랫단 나무 상자
  box(cv, i0, i1, j0, j0 + 0.6, 0, b.h - 24, '#2e283a', '#221e2c', '#18141e');
  box(cv, i0 + 0.2, i1 - 0.2, j0 + 0.6, j1 - 0.3, 0, 30, '#5a3e2c', '#3a241a', '#2a180e');
  for (let q = 0; q < 9; q++) { const x = i0 + 0.5 + q * ((w - 1) / 8); poly([P(x - 0.25, j1 - 0.28, 6), P(x + 0.25, j1 - 0.28, 6), P(x + 0.25, j1 - 0.28, 26), P(x - 0.25, j1 - 0.28, 26)], '#2a180e'); }
  // 파이프: 가운데가 가장 높다 (금속 빛 띠)
  const n = Math.round(w * 3.4);
  for (let q = 0; q < n; q++) {
    const t = q / (n - 1), x = i0 + 0.25 + t * (w - 0.5), u = Math.abs(t - 0.5) * 2;
    const hgt = 46 + (1 - u * u) * (b.h - 70) + (q % 2 ? -8 : 0);
    const [sx, sy] = P(x, j0 + 0.85, 30);
    const rw = 3;
    for (let dx = -rw; dx <= rw; dx++) { const l = 1 - Math.abs(dx + 1) / (rw + 1.5); R(sx + dx, sy - hgt, 1, hgt, shade('#8a8696', 0.55 + l * 0.75)); }
    R(sx - rw, sy - hgt - 2, rw * 2 + 1, 2, '#c8c4d4');
    R(sx - 1, sy - 12, 3, 4, '#0e0c12'); // 입
  }
  // 파이프 사이 확성기 (넷) · 늘어진 전선
  for (let q = 0; q < 4; q++) {
    const x = i0 + 1.6 + q * ((w - 3.2) / 3), [hx, hy] = P(x, j0 + 1.3, b.h - 40 - (q % 2) * 22);
    g.fillStyle = '#6e6a72'; g.beginPath(); g.moveTo(hx - 3, hy - 4); g.lineTo(hx - 13, hy - 12); g.lineTo(hx - 13, hy + 10); g.lineTo(hx - 3, hy + 4); g.closePath(); g.fill();
    R(hx - 15, hy - 12, 3, 22, '#a8a4b0'); R(hx - 3, hy - 4, 6, 8, '#2a262e');
    line([hx + 2, hy], [hx + 8 + q * 3, hy + 40 + hash(q, 2, seed) * 20], 1, '#141018');
  }
  // 연주대 · 눌린 건반 · 아무도 없는 의자
  box(cv, i0 + w / 2 - 1.1, i0 + w / 2 + 1.1, j1 - 0.3, j1 + 0.25, 0, 22, '#6a4a34', '#4a3024', '#3a241a');
  for (let q = 0; q < 14; q++) { const [x, y] = P(i0 + w / 2 - 0.95 + q * 0.135, j1 + 0.05, 22); R(x, y - 1, 2, 2, q === 5 || q === 9 ? '#8a8476' : '#efe8d8'); }
  box(cv, i0 + w / 2 - 0.4, i0 + w / 2 + 0.4, j1 + 0.4, j1 + 0.75, 0, 9, '#5a3e2c', '#3a241a', '#2a180e');
  // 맨 위 빈 네모 틀 (회당과 같은 · 무엇의 표지도 아닌)
  { const [ax, ay] = P(i0 + w / 2, j0 + 0.3, b.h - 4), qx = Math.round(ax) - 6, qy = Math.round(ay) - 12;
    g.fillStyle = '#5a4416'; g.fillRect(qx - 1, qy - 1, 14, 14); g.fillStyle = '#d8b04a'; g.fillRect(qx, qy, 12, 12); g.clearRect(qx + 3, qy + 3, 6, 6); g.fillStyle = '#f6dc8a'; g.fillRect(qx, qy, 12, 1); g.fillRect(qx, qy, 1, 12); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 나가는 큰 문 (안에서 본 남쪽 끝): 겹 아치 · 두 짝 문 · 틈으로 바깥의 붉은 어둠 */
function naveDoor(b: Building) {
  const cv = canvasFor(b, b.h + 20, 14);
  const { g, P, R, poly, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, seed = i0 * 5 + j0;
  const col = navStone(seed);
  const LW = Math.round(w * (TW / 2)), RW = Math.round(d * (TW / 2));
  for (let u = 0; u < LW; u++) { const [sx, sy] = P(i0 + u / (TW / 2), j1, 0); const top = b.h - Math.round(hash(Math.floor(u / 7), 1, seed) * 14); for (let z = 0; z < top; z++) R(sx, sy - z - 1, 1, 1, col(0, u, z)); }
  for (let u = 0; u < RW; u++) { const [sx, sy] = P(i1, j1 - u / (TW / 2), 0); for (let z = 0; z < b.h - 6; z++) R(sx, sy - z - 1, 1, 1, col(1, u, z)); }
  const m = i0 + w / 2;
  const arch = (hw: number, zt: number, dd: number): Pt[] => { const pts: Pt[] = [P(m + hw, j1 + dd, 0), P(m - hw, j1 + dd, 0)]; for (let a = 0; a <= 18; a++) { const t = a / 18, x = m - hw + t * 2 * hw, u = Math.abs(t - 0.5) * 2; pts.push(P(x, j1 + dd, zt - 26 + 26 * Math.sqrt(1 - u * u) * (1 - u * 0.35))); } return pts; };
  poly(arch(1.7, b.h - 10, 0.02), shade(NV, 1.3));
  poly(arch(1.5, b.h - 16, 0.03), '#0c080e');
  poly(arch(1.36, b.h - 20, 0.04), '#3a2418');
  for (const [a2, b2] of [[m - 1.3, m - 0.04], [m + 0.04, m + 1.3]] as const) for (const zz of [18, 42, 64]) { const [x0, y0] = P(a2 + 0.06, j1 + 0.05, zz), [x1, y1] = P(b2 - 0.06, j1 + 0.05, zz); g.strokeStyle = '#4a4044'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  { const [ax, ay] = P(m, j1 + 0.06, 0), [, by] = P(m, j1 + 0.06, b.h - 30); R(Math.round(ax) - 1, Math.round(by), 2, Math.round(ay - by), '#ff6a3a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}


// ───────── 147차 14층 반쪽빵 골목: 굴뚝끝 빵집 · 배급 창 · 화덕 줄 · 마을 한가운데 반쪽빵 저울 ─────────
const BRICK = ['#6a3a2a', '#4e2a1e', '#3a1e16'], SOOT = '#1a1210', EMBER = '#ff7a1a', FLOUR = '#e8e0cc';
/** 벽돌 면에 줄눈 (iso 앞면 · 옆면 위를 따라) */
function brickLines(cv: Cv, a0: number, a1: number, c: number, z0: number, z1: number, side: 'l' | 'r', col: string) {
  const { P, line } = cv;
  for (let z = z0 + 6; z < z1; z += 6) {
    if (side === 'l') line(P(a0, c, z), P(a1, c, z), 1, col); else line(P(c, a0, z), P(c, a1, z), 1, col);
  }
}
/** 둥근 화덕 아가리 (반달 모양 그을음 위로 붉은 불빛) — 앞 왼쪽 면 위 a 자리 */
function ovenMouth(cv: Cv, a: number, c: number, z: number, r: number, lit: boolean) {
  const { P, g } = cv;
  const [x, y] = P(a, c, z);
  g.fillStyle = SOOT; g.beginPath(); g.ellipse(x, y - r * 0.2, r * 1.5, r * 1.25, 0, Math.PI, 0); g.fill(); // 반달 그을음 (아가리 위로)
  g.fillStyle = lit ? '#2a0e06' : '#0a0606'; g.beginPath(); g.ellipse(x, y + r * 0.35, r, r * 0.9, 0, Math.PI, 0); g.lineTo(x + r, y + r * 0.6); g.lineTo(x - r, y + r * 0.6); g.closePath(); g.fill();
  if (lit) { const gr = g.createRadialGradient(x, y + r * 0.4, 0, x, y + r * 0.4, r); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(0.45, EMBER); gr.addColorStop(1, 'rgba(120,20,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y + r * 0.4, r * 0.85, r * 0.6, 0, Math.PI, 0); g.fill(); }
}
/** 굴뚝끝 빵집: 낮고 긴 벽돌집 · 앞면에 화덕 아가리 셋(하나는 꺼졌다) · 지붕 위로 하늘을 찌르는 높은 굴뚝 둘 · 처마에 반달 간판 · 문 옆에 식은 빵 판자 */
function bakeHouse(b: Building) {
  const Hw = b.h, top = Hw + 150;
  const cv = canvasFor(b, top, 16);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  box(cv, i0 + 0.05, i1 - 0.05, j0 + 0.05, j1 - 0.05, 0, Hw * 0.55, '#3a2a22', BRICK[0], BRICK[1]);
  brickLines(cv, i0 + 0.05, i1 - 0.05, j1 - 0.05, 0, Hw * 0.55, 'l', '#3a1e14');
  brickLines(cv, j0 + 0.05, j1 - 0.05, i1 - 0.05, 0, Hw * 0.55, 'r', '#2a140e');
  // 지붕: 그을린 기와 경사 (앞뒤로 기운다)
  const zr = Hw * 0.55, zp = Hw * 0.85, jm = (j0 + j1) / 2;
  poly([P(i0 - 0.1, j1 + 0.15, zr), P(i1 + 0.1, j1 + 0.15, zr), P(i1 + 0.1, jm, zp), P(i0 - 0.1, jm, zp)], '#2e2622');
  poly([P(i1 + 0.1, j1 + 0.15, zr), P(i1 + 0.1, j0 - 0.15, zr), P(i1 + 0.1, jm, zp)], '#221a16');
  for (let k = 1; k < 7; k++) { const a = i0 + (w * k) / 7; line(P(a, j1 + 0.12, zr + 1), P(a, jm, zp), 1, '#1a1412'); }
  // 화덕 아가리 셋 (가운데는 꺼졌다 — 빈 화덕)
  for (let k = 0; k < 3; k++) ovenMouth(cv, i0 + w * (0.22 + k * 0.28), j1 - 0.05, Hw * 0.16, 7, k !== 1);
  // 높은 굴뚝 둘 (위로 갈수록 검댕) · 연기 대신 불티
  for (const [ci, h] of [[i0 + w * 0.3, 1.0], [i0 + w * 0.72, 0.82]] as [number, number][]) {
    const z0 = zp - 6, z1 = zp + 96 * h;
    box(cv, ci - 0.22, ci + 0.22, jm - 0.22, jm + 0.22, z0, z1, '#141010', '#4a2a1e', '#341c14');
    for (let z = z0 + 8; z < z1; z += 7) line(P(ci - 0.22, jm + 0.22, z), P(ci + 0.22, jm + 0.22, z), 1, z > z1 - 40 ? '#120c0a' : '#2a160e');
    box(cv, ci - 0.27, ci + 0.27, jm - 0.27, jm + 0.27, z1, z1 + 4, '#0e0a08', '#2a1a14', '#1e120e');
    const [tx, ty] = P(ci, jm, z1 + 4); R(tx - 1, ty - 6, 2, 2, '#ffb04a'); R(tx + 3, ty - 12, 1, 1, EMBER); R(tx - 4, ty - 17, 1, 1, '#c8501a');
  }
  // 처마 반달 간판 · 문
  { const [x, y] = P(i0 + w * 0.5, j1 + 0.1, zr - 4); cv.g.fillStyle = '#2a1a10'; cv.g.beginPath(); cv.g.arc(x, y, 9, Math.PI, 0); cv.g.fill(); cv.g.fillStyle = '#e8c070'; cv.g.beginPath(); cv.g.arc(x, y, 7, Math.PI, 0); cv.g.lineTo(x, y); cv.g.fill(); line([x, y - 9], [x, y - 14], 1, '#1a1210'); }
  poly([P(i1 - 0.05, jm - 0.35, 0), P(i1 - 0.05, jm + 0.35, 0), P(i1 - 0.05, jm + 0.35, Hw * 0.34), P(i1 - 0.05, jm - 0.35, Hw * 0.34)], '#1a100c');
  R(P(i1 - 0.05, jm + 0.6, 2)[0], P(i1 - 0.05, jm + 0.6, 2)[1] - 10, 6, 10, '#6a4a2a'); // 식은 빵 판자
  for (let k = 0; k < 3; k++) { const [x, y] = P(i1 - 0.05, jm + 0.62, 6 + k * 3); R(x + 1, y - 2, 4, 2, k === 1 ? '#c89a5a' : '#a8783a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 배급 창: 작은 벽돌 초소 · 앞면 왼쪽에 쇠창살 달린 반달 창구 · 창턱에 빈 저울 · 위에 '반' 자 간판 (반쪽빵을 돌려주는 곳)
 *  213차: 212차에 안으로 들어가게 되면서 문이 없던 것 — 앞면 오른쪽(문 앞 칸 쪽)에 쇠띠 두른 나무 문 · 문 위 등잔 */
function rationWindow(b: Building) {
  const Hw = b.h, top = Hw + 30;
  const cv = canvasFor(b, top, 12);
  const { P, poly, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  box(cv, i0 + 0.1, i1 - 0.1, j0 + 0.1, j1 - 0.1, 0, Hw, '#2a2220', BRICK[1], BRICK[2]);
  brickLines(cv, i0 + 0.1, i1 - 0.1, j1 - 0.1, 0, Hw, 'l', '#2a140e');
  box(cv, i0, i1, j0, j1, Hw, Hw + 4, '#1a1412', '#2a1e18', '#1e1612');
  // 문 (앞면 오른쪽 — 문 앞 칸이 이쪽): 돌 문틀 · 쇠띠 두 줄 · 둥근 손잡이 · 문지방
  { const a0 = i0 + w * 0.56, a1 = i0 + w * 0.88, dh = Hw * 0.72, jf = j1 - 0.09;
    poly([P(a0 - 0.05, jf, 0), P(a1 + 0.05, jf, 0), P(a1 + 0.05, jf, dh + 3), P(a0 - 0.05, jf, dh + 3)], '#3a3230'); // 문틀
    poly([P(a0, jf + 0.01, 0), P(a1, jf + 0.01, 0), P(a1, jf + 0.01, dh), P(a0, jf + 0.01, dh)], '#3a2416');
    for (let k = 1; k < 4; k++) { const a = a0 + ((a1 - a0) * k) / 4; line(P(a, jf + 0.02, 1), P(a, jf + 0.02, dh - 1), 1, '#2a180e'); } // 널빤지 틈
    for (const z of [dh * 0.25, dh * 0.75]) poly([P(a0, jf + 0.02, z - 1.5), P(a1, jf + 0.02, z - 1.5), P(a1, jf + 0.02, z + 1.5), P(a0, jf + 0.02, z + 1.5)], '#4a4442'); // 쇠띠
    { const [hx, hy] = P(a0 + (a1 - a0) * 0.22, jf + 0.03, dh * 0.48); g.fillStyle = '#8a7a5a'; g.beginPath(); g.arc(hx, hy, 1.8, 0, Math.PI * 2); g.fill(); } // 손잡이
    poly([P(a0 - 0.08, jf, 0), P(a1 + 0.08, jf, 0), P(a1 + 0.08, jf + 0.18, 0), P(a0 - 0.08, jf + 0.18, 0)], '#4a3e38'); // 문지방
    const [lx, ly] = P((a0 + a1) / 2, jf + 0.02, dh + 7); R(lx - 1, ly - 3, 2, 4, '#3a2a1a'); g.fillStyle = 'rgba(255,170,80,0.9)'; g.beginPath(); g.arc(lx, ly + 2, 1.8, 0, Math.PI * 2); g.fill(); // 문 위 등잔
    g.fillStyle = 'rgba(255,150,60,0.16)'; g.beginPath(); g.ellipse(lx, ly + 4, 9, 6, 0, 0, Math.PI * 2); g.fill(); }
  const [x, y] = P(i0 + w * 0.3, j1 - 0.1, Hw * 0.42);
  g.fillStyle = '#0a0606'; g.beginPath(); g.ellipse(x, y, 11, 10, 0, Math.PI, 0); g.lineTo(x + 11, y + 4); g.lineTo(x - 11, y + 4); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,150,60,0.35)'; g.beginPath(); g.ellipse(x, y + 2, 8, 5, 0, Math.PI, 0); g.fill(); // 안쪽 등잔 빛
  for (let k = -2; k <= 2; k++) line([x + k * 4, y - Math.sqrt(Math.max(0, 100 - (k * 4) ** 2)) + 1], [x + k * 4, y + 4], 1, '#5a5048');
  R(x - 13, y + 4, 26, 3, '#4a3a2a'); // 창턱
  line([x + 4, y + 3], [x + 4, y - 3], 1, '#8a7a5a'); line([x - 1, y - 3], [x + 9, y - 3], 1, '#8a7a5a'); R(x - 2, y - 2, 3, 1, '#8a7a5a'); R(x + 7, y - 2, 3, 1, '#8a7a5a'); // 빈 저울
  const [sx, sy] = P((i0 + i1) / 2, j1, Hw + 10);
  R(sx - 9, sy - 9, 18, 12, '#3a2414'); R(sx - 7, sy - 7, 14, 8, '#d8b070');
  g.fillStyle = '#3a2414'; g.beginPath(); g.arc(sx, sy - 3, 3, Math.PI * 0.5, Math.PI * 1.5); g.fill(); // 반달 (반쪽빵)
  poly([P(i0 + 0.1, j1 - 0.1, 0), P(i0 + w * 0.5, j1 - 0.1, 0), P(i0 + w * 0.5, j1 + 0.25, 0), P(i0 + 0.1, j1 + 0.25, 0)], 'rgba(232,224,204,0.25)'); // 흘린 밀가루 (창구 앞)
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 들판의 화덕 줄: 둥근 벽돌 화덕 · 반달 그을음 · 불 · 몇몇은 무너져 비었다(빈 화덕 틈 — 수레를 피하는 자리) */
function ovenRow(b: Building) {
  const Hw = b.h, top = Hw + 40;
  const cv = canvasFor(b, top, 12);
  const { P, finish, g, R } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d;
  const seed = i0 * 31 + j0 * 17, empty = seed % 3 === 0;
  plinth(cv, b, 0, 4, 0.04, '#2a2220', '#3a2a22', '#2a1e18');
  const n = Math.max(1, Math.round(w));
  for (let k = 0; k < n; k++) {
    const ci = i0 + (k + 0.5) * (w / n), cj = (j0 + j1) / 2;
    if (empty && k === Math.floor(n / 2)) { const [x, y] = P(ci, cj, 4); R(x - 6, y - 3, 12, 3, '#1e1612'); R(x - 3, y - 5, 2, 2, BRICK[2]); R(x + 2, y - 4, 3, 2, BRICK[1]); continue; } // 무너진 빈 화덕
    const rr = Math.min(0.45, w / n * 0.45);
    box(cv, ci - rr, ci + rr, cj - rr, cj + rr, 4, 4 + Hw * 0.45, '#3a2a22', BRICK[(k + seed) % 2], BRICK[2]);
    const [x, y] = P(ci, cj, 4 + Hw * 0.45);
    g.fillStyle = BRICK[0]; g.beginPath(); g.ellipse(x, y + 4, rr * 30, rr * 22, 0, Math.PI, 0); g.fill(); // 둥근 지붕
    g.fillStyle = '#2a1812'; g.beginPath(); g.ellipse(x, y + 4, rr * 30, rr * 8, 0, 0, Math.PI); g.fill();
    ovenMouth(cv, ci, cj + rr, 4 + Hw * 0.18, 5, (seed + k) % 4 !== 1);
  }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 굴뚝끝 한가운데: 거대한 저울 — 한쪽 접시엔 반쪽빵이 산처럼, 다른 쪽엔 빈 배급표 다발. 저울은 늘 빵 쪽으로 기울어 있다 */
function breadScale(b: Building) {
  const top = b.h + 40;
  const cv = canvasFor(b, top, 22);
  const { P, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, ci = i0 + w / 2, cj = j0 + d / 2;
  plinth(cv, b, 0, 8, 0.1, '#3a2e26', '#2a201a', '#1e1612');
  const [bx, by] = P(ci, cj, 8), H = b.h;
  R(bx - 3, by - H, 6, H, '#3a2e26'); R(bx - 2, by - H, 2, H, '#5a4a3a'); // 기둥
  const tilt = 0.18, L = 34;
  const ax = bx - L * Math.cos(tilt), ay = by - H + L * Math.sin(tilt), cx = bx + L * Math.cos(tilt), cy = by - H - L * Math.sin(tilt);
  line([ax, ay], [cx, cy], 3, '#4a3a2a'); line([ax, ay - 1], [cx, cy - 1], 1, '#8a6a3a');
  for (const [px, py, bread] of [[ax, ay, true], [cx, cy, false]] as [number, number, boolean][]) {
    line([px, py], [px - 9, py + 20], 1, '#6a5a4a'); line([px, py], [px + 9, py + 20], 1, '#6a5a4a');
    g.fillStyle = '#2a201a'; g.beginPath(); g.ellipse(px, py + 21, 13, 4, 0, 0, Math.PI * 2); g.fill();
    if (bread) for (let k = 0; k < 9; k++) { const qx = px - 10 + (k % 4) * 6 + (k > 3 ? 3 : 0), qy = py + 17 - Math.floor(k / 4) * 4; g.fillStyle = k % 2 ? '#b8823a' : '#c89a4a'; g.beginPath(); g.arc(qx, qy, 3.2, Math.PI, 0); g.fill(); g.fillStyle = FLOUR; R(qx - 1, qy - 2, 1, 1, FLOUR); }
    else for (let k = 0; k < 5; k++) R(px - 6 + k * 2, py + 14 - k, 6, 4, k % 2 ? '#d8d0b8' : '#c8c0a8');
  }
  R(bx - 4, by - H - 5, 8, 5, '#5a4a3a');
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 148차 대회당 제단 뒤 사다리 문: 무너진 벽에 낸 좁은 돌 아치 — 안은 바닥이 없는 어둠, 쇠사다리 머리가 걸려 아래로 내려간다 · 아래에서 화덕 불빛이 희미하게 올라온다 (14층 반쪽빵 골목) */
function naveLadder(b: Building) {
  const Hw = b.h, top = Hw + 16;
  const cv = canvasFor(b, top, 10);
  const { P, poly, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, m = i0 + w / 2;
  box(cv, i0, i0 + 0.35, j0, j1, 0, Hw, '#141018', '#2a2630', '#1e1a24');
  box(cv, i1 - 0.35, i1, j0, j1, 0, Hw, '#141018', '#2a2630', '#1e1a24');
  box(cv, i0, i1, j0, j1, Hw - 14, Hw, '#1a1620', '#2e2a34', '#221e28');
  const [ax, ay] = P(m, j1, Hw - 14);
  g.fillStyle = '#2e2a34'; g.beginPath(); g.arc(ax, ay, (P(i1 - 0.35, j1, 0)[0] - P(i0 + 0.35, j1, 0)[0]) / 2, Math.PI, 0); g.fill(); // 아치 머리
  poly([P(i0 + 0.35, j1, 0), P(i1 - 0.35, j1, 0), P(i1 - 0.35, j1, Hw - 14), P(i0 + 0.35, j1, Hw - 14)], '#060408'); // 안쪽 어둠
  const [fx, fy] = P(m, j1, 2); const gr = g.createRadialGradient(fx, fy, 0, fx, fy, 26); gr.addColorStop(0, 'rgba(255,120,40,0.45)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(fx - 26, fy - 26, 52, 30); // 아래의 화덕 불빛
  for (const s of [-0.28, 0.28]) line(P(m + s, j1 + 0.02, -6), P(m + s, j1 + 0.02, 30), 2, '#6a625a');
  for (let z = -2; z < 30; z += 6) line(P(m - 0.28, j1 + 0.02, z), P(m + 0.28, j1 + 0.02, z), 2, z < 6 ? '#3a342e' : '#5a524a');
  for (let k = 0; k < 4; k++) { const [x, y] = P(m - 0.3 + k * 0.2, j1, 4 + k * 5); R(x, y, 1, 1, '#ff8a3a'); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/** 208차 14층 ↔ 15층을 잇는 두 우물 (한 쌍 — 같은 팔각 돌 우물틀 · 앞돌에 같은 도르래 바퀴 무늬를 새겼다)
 *  14층(그을린 돌 · 밀가루 먼지): 봉인을 풀어 무쇠 뚜껑을 옆에 세워 두었다 — 늘 열려 있다. 바닥 모를 어둠 아래 15층의 마른 모랫빛이 희미하고 먼지가 올라온다.
 *  15층(사암 · 소금): 층주가 쓰러지기 전엔 모래가 꽉 들어찬 마른 우물(줄은 끊겼다) — 쓰러지면 모래가 꺼져 내려 구멍이 뚫리고, 위쪽 14층 화덕 불빛이 비친다 (b.n = 1) */
function linkWell(b: Building, side: 14 | 15) {
  const open = side === 14 || b.n === 1;
  const Hw = b.h, top = Hw + 52;
  const cv = canvasFor(b, top, 14);
  const { P, poly, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, ci = i0 + w / 2, cj = j0 + d / 2, r = Math.min(w, d) / 2 - 0.12, h = 24, seed = i0 * 31 + j0 * 7;
  const ST = side === 14 ? ['#4a4038', '#352d27', '#5c5046'] : [SAND[0], SAND[1], SAND[2]];
  const DUST = side === 14 ? '#d8d0bc' : '#eee6d4';
  const pt = (a: number, rr: number, z: number) => P(ci + Math.cos(a) * rr, cj + Math.sin(a) * rr, z);
  const N = 8, A = (k: number) => (k / N) * Math.PI * 2 + Math.PI / 8;
  { const [x, y] = P(ci, cj, 0); g.fillStyle = 'rgba(16,10,6,0.4)'; g.beginPath(); g.ellipse(x + 3, y + 3, r * 70, r * 35, 0, 0, Math.PI * 2); g.fill(); }
  // 안쪽 벽 (뒤쪽 반이 보인다) — 위에서 들여다본 우물 속
  const ri = r * 0.7;
  for (let k = 0; k < N; k++) {
    const a0 = A(k), a1 = A(k + 1), am = (a0 + a1) / 2;
    if (Math.sin(am) + Math.cos(am) > 0.2) continue;
    poly([pt(a0, ri, h), pt(a1, ri, h), pt(a1, ri, h - 16), pt(a0, ri, h - 16)], shade(ST[1], 0.55));
    line(pt(a0, ri, h - 6), pt(a1, ri, h - 6), 1, shade(ST[1], 0.4));
  }
  // 구멍: 열렸으면 바닥 모를 어둠 · 닫혔으면(15층) 꽉 들어찬 마른 모래
  { const hole = Array.from({ length: N }, (_, k) => pt(A(k), ri, h - 15));
    if (open) poly(hole, '#040303');
    else { poly(Array.from({ length: N }, (_, k) => pt(A(k), ri, h - 4)), '#b89c74'); for (let k = 0; k < 6; k++) { const a = hash3(seed, k, 1) * 6.28, q = hash3(seed, k, 2) * ri * 0.8; line(pt(a, q, h - 4), pt(a + 0.5, q * 0.7, h - 4), 1, '#6e5638'); } } }
  // 바깥 옆면 (앞쪽 반) — 돌 두 켜 · 줄눈 · 금
  for (let k = 0; k < N; k++) {
    const a0 = A(k), a1 = A(k + 1), am = (a0 + a1) / 2;
    if (Math.sin(am) + Math.cos(am) < -0.2) continue;
    const lit = Math.cos(am - 2.4) * 0.5 + 0.5, col = shade(ST[1], 0.7 + lit * 0.45);
    poly([pt(a0, r, 0), pt(a1, r, 0), pt(a1, r, h), pt(a0, r, h)], col);
    line(pt(a0, r, h / 2), pt(a1, r, h / 2), 1, shade(col, 0.6));
    line(pt((a0 + a1) / 2, r, 0), pt((a0 + a1) / 2, r, h / 2), 1, shade(col, 0.62));
    line(pt(a0 + 0.12, r, h / 2), pt(a0 + 0.12, r, h), 1, shade(col, 0.62));
    if (hash3(seed, k, 3) < 0.45) line(pt(am + 0.1, r, h * 0.62), pt(am + 0.2, r, h * 0.9), 1, shade(col, 0.5)); // 금
    if (side === 14 && hash3(seed, k, 4) < 0.6) R(pt(am, r, h * 0.3)[0] - 3, pt(am, r, h * 0.3)[1], 6, 4, 'rgba(10,8,6,0.55)'); // 그을음
  }
  // 앞돌의 도르래 바퀴 무늬 (두 우물이 한 쌍이라는 표시 — 글은 없다)
  { const am = Math.PI / 4, [x, y] = pt(am, r, h * 0.55); g.strokeStyle = shade(ST[1], 0.42); g.lineWidth = 1.3; g.beginPath(); g.ellipse(x, y, 5, 4.2, 0, 0, Math.PI * 2); g.stroke(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; line([x, y], [x + Math.cos(a) * 4.4, y + Math.sin(a) * 3.6], 1, shade(ST[1], 0.42)); } }
  // 윗돌 (팔각 테 · 돌마다 결)
  for (let k = 0; k < N; k++) { const a0 = A(k), a1 = A(k + 1); poly([pt(a0, r + 0.04, h), pt(a1, r + 0.04, h), pt(a1, ri, h), pt(a0, ri, h)], k % 2 ? ST[0] : shade(ST[0], 0.9)); line(pt(a0, r + 0.04, h), pt(a0, ri, h), 1, shade(ST[0], 0.6)); }
  for (let k = 0; k < 7; k++) { const a = hash3(seed, k, 5) * 6.28, [x, y] = pt(a, (r + ri) / 2, h); R(x - 2, y - 1, 3 + (k % 3), 1, DUST); } // 밀가루 먼지 · 소금
  // 도르래 틀: 기둥 둘 · 감긴 줄 굴대 · 손잡이
  const pz = h + 44;
  for (const a of [ci - r * 0.98, ci + r * 0.98]) { box(cv, a - 0.1, a + 0.1, cj - 0.1, cj + 0.1, h - 2, pz, side === 14 ? '#3a2c22' : '#6a4a2e', side === 14 ? '#4e3c2e' : '#7a5838', side === 14 ? '#2e221a' : '#4a3220'); line(P(a - 0.1, cj + 0.1, pz - 10), P(a + 0.1, cj + 0.1, pz - 14), 1, '#20160e'); }
  box(cv, ci - r * 0.98 + 0.1, ci + r * 0.98 - 0.1, cj - 0.07, cj + 0.07, pz - 6, pz + 2, side === 14 ? '#4a3a2c' : '#7a5838', side === 14 ? '#5a4836' : '#8a6844', side === 14 ? '#3a2c20' : '#5a4028');
  for (let k = 0; k < 7; k++) { const x0 = ci - 0.42 + k * 0.12; line(P(x0, cj + 0.07, pz - 5), P(x0 + 0.06, cj + 0.07, pz + 1), 2, open ? '#a8865a' : '#8a7050'); } // 굴대에 감긴 줄
  { const [x, y] = P(ci + r * 0.98 + 0.1, cj, pz - 2); line([x, y], [x + 8, y + 2], 2, '#3a3a3c'); line([x + 8, y + 2], [x + 8, y + 11], 2, '#3a3a3c'); R(x + 6, y + 10, 4, 5, '#5a4028'); } // 손잡이
  // 줄 · 두레박: 열렸으면 줄이 어둠 속으로 곧게 늘어지고 테두리 안에 두레박 머리가 보인다 · 닫혔으면(15층) 끊긴 줄이 대롱거린다
  { const [x, y] = P(ci, cj, pz - 4);
    if (open) { line([x, y], [x, y + 46], 2, '#a8865a'); line([x - 1, y], [x - 1, y + 46], 1, '#6a5034'); const [bx, by] = P(ci, cj, h - 3); poly([[bx - 7, by - 6], [bx + 7, by - 6], [bx + 6, by + 2], [bx - 6, by + 2]], '#5a3e26'); R(bx - 7, by - 6, 14, 2, '#3a3a3c'); line([bx - 7, by - 6], [x, y + 30], 1, '#3a3a3c'); line([bx + 7, by - 6], [x, y + 30], 1, '#3a3a3c'); }
    else { line([x, y], [x + 1, y + 14], 2, '#8a7050'); for (let q = 0; q < 4; q++) line([x + 1, y + 14], [x - 2 + q * 2, y + 19 + q], 1, '#8a7050'); } }
  // 14층: 봉인을 풀어 옆에 세워 둔 무쇠 뚜껑 · 끊긴 사슬
  if (side === 14) {
    const lx = ci + r + 0.2, ly = cj + 0.1;
    poly([P(lx, ly - 0.55, 0), P(lx, ly + 0.55, 0), P(lx - 0.08, ly + 0.5, 30), P(lx - 0.08, ly - 0.5, 30)], '#24201e');
    line(P(lx + 0.01, ly - 0.45, 6), P(lx - 0.06, ly + 0.4, 26), 1, '#4a4440');
    for (let k = 0; k < 6; k++) { const [x, y] = P(ci - r - 0.25 + k * 0.1, cj + r + 0.15 + (k % 2) * 0.05, 0); g.strokeStyle = '#4a4440'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - 1, 2.6, 1.6, k % 2 ? 0 : 1.2, 0, Math.PI * 2); g.stroke(); }
  } else if (!open) { // 15층 닫힌 우물 곁: 모래에 반쯤 묻힌 빈 두레박
    const [x, y] = P(ci - r - 0.15, cj + r * 0.5, 0); poly([[x - 7, y - 3], [x + 6, y - 8], [x + 9, y - 2], [x - 4, y + 3]], '#5a3e26'); R(x - 6, y - 4, 2, 6, '#3a2a1a'); R(x - 9, y + 1, 18, 3, '#b89c74');
  }
  finish();
  // 열린 우물 속 빛 (14층: 아래 15층의 마른 모랫빛 · 15층: 위쪽 14층 화덕 불빛) + 피어오르는 먼지
  if (open) {
    const [x, y] = P(ci, cj, h - 15), col = side === 14 ? '200,176,128' : '255,140,60', gr = g.createRadialGradient(x, y, 0, x, y, 22);
    gr.addColorStop(0, `rgba(${col},0.55)`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 22, 11, 0, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 9; k++) { const px = x - 12 + hash3(seed, k, 7) * 24, py = y - 4 - hash3(seed, k, 8) * 40; g.fillStyle = `rgba(${col},${0.35 + hash3(seed, k, 9) * 0.4})`; g.fillRect(Math.round(px), Math.round(py), 1, 1); }
  }
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 148차 14층 북쪽 끝 우물 — 208차: 15층 우물과 한 쌍으로 다시 지었다 */
function well14(b: Building) { return linkWell(b, 14); }

// ───────── 206차 15층 갈라진 우물터 ─────────
const SAND = ['#c2ac86', '#a48c68', '#786048'], MUDC = '#2a1c12'; // 사암 (불빛에 붉어지니 조금 노랗고 밝게)
/** 둥근 돌 테두리 (cx, cy 칸 가운데 · r 칸 · 높이 h) — 사암 돌을 한 줄씩 쌓았다 (앞쪽 반만 옆면이 보인다) · 돌마다 금 */
function wellRing(cv: Cv, cx: number, cy: number, r: number, h: number, seed: number) {
  const { P, poly, line } = cv;
  const N = 28, pt = (a: number, rr: number, z: number) => P(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z);
  for (let k = 0; k < N; k++) { // 옆면 (앞쪽 반)
    const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
    if (Math.sin(am) + Math.cos(am) < -0.2) continue;
    const lit = Math.cos(am - 2.4) * 0.5 + 0.5, col = shade(SAND[1], 0.72 + lit * 0.4);
    poly([pt(a0, r, 0), pt(a1, r, 0), pt(a1, r, h), pt(a0, r, h)], col);
    for (let z = h / 3; z < h - 1; z += h / 3) line(pt(a0, r, z), pt(a1, r, z), 1, shade(col, 0.6));
    if (hash3(k, seed, 3) < 0.5) line(pt(am, r, h * 0.2), pt(am + 0.04, r, h * 0.7), 1, shade(col, 0.55));
    line(pt(a0, r, (k % 2) * h / 3), pt(a0, r, (k % 2) * h / 3 + h / 3), 1, shade(col, 0.62));
  }
  for (let k = 0; k < N; k++) { const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2; poly([pt(a0, r, h), pt(a1, r, h), pt(a1, r * 0.74, h), pt(a0, r * 0.74, h)], k % 2 ? SAND[0] : shade(SAND[0], 0.92)); line(pt(a0, r, h), pt(a0, r * 0.74, h), 1, '#6e5640'); } // 윗돌
}
const hash3 = (a: number, b: number, c: number) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** 15층 네 우물 터의 큰 우물: 둥근 사암 테두리 두 겹 · 검은 우물 구멍(오늘 마을의 우물만 밑바닥에서 찬 물빛이 비친다) · 두 기둥 위 큰 도르래 바퀴 · 
 *  마을 우물은 굵은 밧줄이 구멍 속으로 늘어졌다(뛰어내리는 우물) · 나머지는 끊긴 줄 · 기둥에 못 박은 물세 고지(붉은 도장) · 발치의 마른 돌 물통 */
function bigWell(b: Building) {
  const live = (b.n ?? 0) >= 10;
  const Hw = b.h, top = Hw + 60;
  const cv = canvasFor(b, top, 16);
  const { P, poly, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, ci = i0 + w / 2, cj = j0 + d / 2, rr = Math.min(w, d) / 2 - 0.1;
  // 둘레 판석 마당 그림자
  { const [x, y] = P(ci, cj, 0); g.fillStyle = 'rgba(20,12,6,0.35)'; g.beginPath(); g.ellipse(x, y + 2, rr * 64, rr * 32, 0, 0, Math.PI * 2); g.fill(); }
  wellRing(cv, ci, cj, rr, 10, i0 * 7 + j0);
  wellRing(cv, ci, cj, rr * 0.78, 22, i0 * 3 + j0 + 1);
  // 구멍: 검은 어둠 · 가장자리 이끼 대신 하얀 소금 · 마을 우물은 아주 깊은 곳에 찬 물빛
  { const [x, y] = P(ci, cj, 22); g.fillStyle = '#050403'; g.beginPath(); g.ellipse(x, y, rr * 0.58 * 64 * 0.9, rr * 0.58 * 32 * 0.9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(232,224,210,0.55)'; g.beginPath(); g.ellipse(x, y - 1, rr * 0.58 * 58, rr * 0.58 * 27, 0, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 1; g.strokeStyle = 'rgba(232,224,210,0.5)'; g.stroke();
    if (live) R(x - 3, y + 3, 6, 1, '#bfeaf4'); }
  // 기둥 둘 · 가로대 · 도르래 바퀴
  const pz = Hw + 30;
  for (const a of [ci - rr * 0.95, ci + rr * 0.95]) { box(cv, a - 0.12, a + 0.12, cj - 0.12, cj + 0.12, 10, pz, '#5a4028', '#7a5838', '#4a3220'); for (let z = 24; z < pz; z += 18) line(P(a - 0.12, cj + 0.12, z), P(a + 0.12, cj + 0.12, z - 2), 1, '#3a2614'); }
  box(cv, ci - rr - 0.1, ci + rr + 0.1, cj - 0.1, cj + 0.1, pz, pz + 7, '#6a4a2e', '#7a5838', '#4a3220');
  { const [x, y] = P(ci, cj, pz + 3); g.strokeStyle = '#3a2614'; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 12, 13, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#7a5838'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y + 12, 13, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.3; line([x, y + 12], [x + Math.cos(a) * 12, y + 12 + Math.sin(a) * 12], 1.5, '#5a4028'); }
    R(x - 2, y + 10, 4, 4, '#2a2420');
    if (live) { line([x - 13, y + 12], [x - 12, y + 70], 2, '#a8865a'); line([x - 12, y + 70], [x - 12, y + 92], 2, '#6a5034'); for (let z = 0; z < 5; z++) R(x - 14, y + 20 + z * 14, 4, 2, '#8a6a44'); } // 굵은 밧줄이 구멍 속으로
    else { line([x - 13, y + 12], [x - 14, y + 32], 2, '#8a6a44'); for (let q = 0; q < 4; q++) line([x - 14, y + 32], [x - 17 + q * 2, y + 38 + q], 1, '#8a6a44'); } // 끊긴 줄 (풀린 끝)
  }
  // 물세 고지: 기둥에 못 박은 종이 · 붉은 도장
  { const [x, y] = P(ci + rr * 0.95, cj + 0.13, Hw * 0.7); R(x - 6, y - 10, 12, 14, '#d8ccb0'); for (let k = 0; k < 4; k++) R(x - 4, y - 7 + k * 3, 8 - (k % 2) * 3, 1, '#5a4a3a'); R(x + 1, y + 1, 4, 3, '#a8281e'); R(x - 1, y - 11, 2, 2, '#3a3a3a'); }
  // 발치의 마른 돌 물통 (깨진 귀퉁이)
  box(cv, ci + rr * 0.25, ci + rr * 0.95, cj + rr + 0.05, cj + rr + 0.45, 0, 8, '#8a7458', SAND[1], SAND[2]);
  { const [x, y] = P(ci + rr * 0.6, cj + rr + 0.25, 8); R(x - 10, y - 2, 18, 3, MUDC); line(P(ci + rr * 0.9, cj + rr + 0.45, 8), P(ci + rr * 0.8, cj + rr + 0.45, 2), 1, '#3a2a1a'); }
  finish();
  if (live) { const [x, y] = P(ci, cj, 22), gr = g.createRadialGradient(x, y + 3, 0, x, y + 3, 15); gr.addColorStop(0, 'rgba(140,210,230,0.5)'); gr.addColorStop(1, 'rgba(140,210,230,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y + 2, 15, 7, 0, 0, Math.PI * 2); g.fill(); } // 마을 우물: 밑바닥에서 찬 물빛 (반투명이라 테두리 뒤에)
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 15층 들판의 마른 우물: 반쯤 무너진 작은 돌 우물 · 쪼개진 나무 뚜껑이 비스듬히 걸쳤다 · 부러진 기둥 하나 · 곁에 뒹구는 빈 두레박 */
function dryWell(b: Building) {
  const Hw = b.h, top = Hw + 30;
  const cv = canvasFor(b, top, 12);
  const { P, poly, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, ci = i0 + w / 2, cj = j0 + d / 2, rr = Math.min(w, d) / 2 - 0.15, seed = i0 * 13 + j0 * 7;
  wellRing(cv, ci, cj, rr, 16, seed);
  { const [x, y] = P(ci, cj, 16); g.fillStyle = '#070504'; g.beginPath(); g.ellipse(x, y, rr * 0.74 * 58, rr * 0.74 * 28, 0, 0, Math.PI * 2); g.fill(); }
  // 무너진 앞 돌 몇 개 (테두리 한쪽이 낮다)
  for (let k = 0; k < 4; k++) { const a = 0.6 + k * 0.28, [x, y] = P(ci + Math.cos(a) * (rr + 0.25 + k * 0.08), cj + Math.sin(a) * (rr + 0.25), 0); R(x - 4, y - 4, 8, 4, k % 2 ? SAND[1] : SAND[0]); R(x - 4, y, 8, 1, '#3a2a1a'); }
  // 쪼개진 뚜껑 (판자 셋 중 둘만)
  const lid = hash3(seed, 1, 2) < 0.6;
  if (lid) for (let k = 0; k < 2; k++) { const a0 = ci - rr * 0.6 + k * 0.32; poly([P(a0, cj - rr * 0.6, 17 + k), P(a0 + 0.28, cj - rr * 0.6, 17 + k), P(a0 + 0.32, cj + rr * 0.55, 13 + k * 2), P(a0 + 0.04, cj + rr * 0.55, 13 + k * 2)], k ? '#6a5236' : '#7a6040'); }
  // 부러진 기둥
  const pi = ci + rr * 0.9;
  box(cv, pi - 0.1, pi + 0.1, cj - 0.1, cj + 0.1, 16, 16 + Hw * 0.8, '#4a3420', '#6a4a2e', '#3a2818');
  { const [x, y] = P(pi, cj, 16 + Hw * 0.8); line([x - 4, y], [x + 1, y - 6], 2, '#6a4a2e'); line([x + 1, y - 6], [x + 4, y - 1], 2, '#6a4a2e'); }
  // 곁에 뒹구는 빈 두레박
  { const [x, y] = P(ci - rr - 0.2, cj + rr * 0.6, 0); poly([[x - 7, y - 3], [x + 6, y - 8], [x + 9, y - 2], [x - 4, y + 3]], '#5a3e26'); R(x - 6, y - 4, 2, 6, '#3a2a1a'); g.fillStyle = '#1a120a'; g.beginPath(); g.ellipse(x + 8, y - 5, 2, 3.5, 0.5, 0, Math.PI * 2); g.fill(); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 15층 깨진 돌 물탱크: 네모난 사암 수조 — 바닥엔 갈라진 진흙만 · 벽마다 물이 줄며 남긴 흰 줄 · 한 귀퉁이가 무너졌다 · 녹슨 쇠 수도꼭지 */
function cistern(b: Building) {
  const Hw = b.h, top = Hw + 16;
  const cv = canvasFor(b, top, 12);
  const { P, poly, R, line, finish } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, hz = Hw * 0.55;
  const t = 0.22;
  box(cv, i0 + 0.05, i1 - 0.05, j0 + 0.05, j0 + 0.05 + t, 0, hz, SAND[0], SAND[1], SAND[2]); // 뒤 벽
  box(cv, i0 + 0.05, i0 + 0.05 + t, j0 + 0.05, j1 - 0.05, 0, hz, SAND[0], SAND[1], SAND[2]); // 왼 벽
  poly([P(i0 + 0.27, j0 + 0.27, 3), P(i1 - 0.27, j0 + 0.27, 3), P(i1 - 0.27, j1 - 0.27, 3), P(i0 + 0.27, j1 - 0.27, 3)], '#7a6046'); // 바닥 진흙
  for (let k = 0; k < 7; k++) { const a = i0 + 0.4 + hash3(i0, j0, k) * (w - 0.8), c = j0 + 0.4 + hash3(j0, i0, k + 9) * (d - 0.8); line(P(a, c, 3), P(a + 0.25, c + 0.12, 3), 1, MUDC); line(P(a, c, 3), P(a - 0.1, c + 0.3, 3), 1, MUDC); }
  for (const z of [hz * 0.4, hz * 0.7]) { line(P(i0 + 0.27, j0 + 0.27, z), P(i1 - 0.1, j0 + 0.27, z), 1, '#e2d6be'); line(P(i0 + 0.27, j0 + 0.27, z), P(i0 + 0.27, j1 - 0.1, z), 1, '#e2d6be'); } // 물자국
  box(cv, i1 - 0.05 - t, i1 - 0.05, j0 + 0.05, j1 - 0.05, 0, hz, SAND[0], SAND[1], SAND[2]); // 오른 벽
  // 앞 벽: 한 귀퉁이가 무너졌다
  box(cv, i0 + 0.05, i0 + w * 0.55, j1 - 0.05 - t, j1 - 0.05, 0, hz, SAND[0], SAND[1], SAND[2]);
  box(cv, i0 + w * 0.55, i1 - 0.05, j1 - 0.05 - t, j1 - 0.05, 0, hz * 0.35, SAND[0], SAND[1], SAND[2]);
  for (let k = 0; k < 5; k++) { const [x, y] = P(i0 + w * (0.62 + k * 0.08), j1 + 0.15 + (k % 2) * 0.15, 0); R(x - 3, y - 3, 6, 3, k % 2 ? SAND[1] : SAND[0]); }
  for (let z = hz / 3; z < hz; z += hz / 3) line(P(i0 + 0.05, j1 - 0.05, z), P(i0 + w * 0.55, j1 - 0.05, z), 1, '#6e5640');
  { const [x, y] = P(i0 + w * 0.3, j1 - 0.05, hz * 0.3); R(x - 1, y - 2, 6, 2, '#6a4a3a'); R(x + 4, y - 2, 2, 4, '#5a3a2a'); R(x + 4, y + 2, 2, 1, '#3a2a1a'); } // 녹슨 꼭지
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
/** 15층 마을의 재정국 물세 출장소: 낮고 두꺼운 흙벽돌 관청 · 쇠창살 창구(장부와 저울) · 지붕 위 큰 쇠 물통(비었다 — 두드리면 울린다) · 
 *  처마의 재정국 휘장(물방울을 꿴 동전) · 앞에 줄 세우는 밧줄 울타리 · 벽에 붙은 물값 고지들 */
function waterTax(b: Building) {
  const Hw = b.h, top = Hw + 80;
  const cv = canvasFor(b, top, 16);
  const { P, poly, R, line, finish, g } = cv;
  const { i0, j0, w, d } = b, i1 = i0 + w, j1 = j0 + d, hz = Hw * 0.62, jm = (j0 + j1) / 2;
  box(cv, i0 + 0.05, i1 - 0.05, j0 + 0.05, j1 - 0.05, 0, hz, '#8a7256', '#a8906e', '#7a6248');
  for (let z = 9; z < hz; z += 9) { line(P(i0 + 0.05, j1 - 0.05, z), P(i1 - 0.05, j1 - 0.05, z), 1, '#7e6650'); line(P(i1 - 0.05, j1 - 0.05, z), P(i1 - 0.05, j0 + 0.05, z), 1, '#5e4a38'); }
  for (let k = 0; k < 14; k++) { const a = i0 + 0.2 + hash3(i0, k, 4) * (w - 0.4), z = 6 + hash3(j0, k, 5) * (hz - 12); line(P(a, j1 - 0.05, z), P(a + 0.08, j1 - 0.05, z - 6), 1, '#5a4634'); } // 흙벽 금
  box(cv, i0 - 0.1, i1 + 0.1, j0 - 0.1, j1 + 0.1, hz, hz + 6, '#6e5640', '#5a4634', '#4a3828'); // 평지붕 처마
  // 지붕 위 큰 쇠 물통 (네 다리 · 둥근 몸 · 녹 줄)
  { const cx = i0 + w * 0.72, cy = jm, z0 = hz + 6;
    for (const [a, c] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) box(cv, cx + a - 0.05, cx + a + 0.05, cy + c - 0.05, cy + c + 0.05, z0, z0 + 14, '#3a3a3c', '#4a4a4e', '#2a2a2c');
    const [x, y] = P(cx, cy, z0 + 14); for (let z = 0; z < 30; z++) { g.fillStyle = z < 2 ? '#2a2a2c' : z % 8 === 0 ? '#5a3a2a' : z > 26 ? '#6a6e72' : '#4e5256'; g.beginPath(); g.ellipse(x, y - z, 22, 11, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#7a7e82'; g.beginPath(); g.ellipse(x, y - 30, 22, 11, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a3c3e'; g.beginPath(); g.ellipse(x, y - 30, 6, 3, 0, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 4; k++) R(x - 14 + k * 9, y - 20 + (k % 2) * 6, 2, 8, '#7a4a2a'); }
  // 쇠창살 창구 (앞면 가운데) · 장부 · 저울
  { const a0 = i0 + w * 0.28, a1 = i0 + w * 0.62;
    poly([P(a0, j1 - 0.04, hz * 0.3), P(a1, j1 - 0.04, hz * 0.3), P(a1, j1 - 0.04, hz * 0.78), P(a0, j1 - 0.04, hz * 0.78)], '#140e0a');
    g.fillStyle = 'rgba(255,190,110,0.3)'; { const [x, y] = P((a0 + a1) / 2, j1 - 0.04, hz * 0.5); g.fillRect(x - 18, y - 6, 36, 10); }
    for (let k = 0; k <= 8; k++) { const a = a0 + ((a1 - a0) * k) / 8; line(P(a, j1 - 0.02, hz * 0.3), P(a, j1 - 0.02, hz * 0.78), 1, '#6a6a6e'); }
    box(cv, a0 - 0.05, a1 + 0.05, j1 - 0.05, j1 + 0.25, hz * 0.28, hz * 0.32, '#6a5034', '#5a4028', '#4a3220'); // 창턱
    { const [x, y] = P(a0 + 0.3, j1 + 0.1, hz * 0.32); R(x - 6, y - 3, 12, 3, '#e8dcc0'); R(x - 6, y - 3, 12, 1, '#a8281e'); } // 펼친 장부
    { const [x, y] = P(a1 - 0.3, j1 + 0.1, hz * 0.32); line([x, y], [x, y - 10], 1, '#c8a050'); line([x - 6, y - 10], [x + 6, y - 10], 1, '#c8a050'); R(x - 8, y - 9, 4, 2, '#c8a050'); R(x + 4, y - 9, 4, 2, '#c8a050'); } } // 빈 저울
  // 문 (앞면 오른쪽) · 처마의 휘장 (물방울을 꿴 동전)
  poly([P(i0 + w * 0.72, j1 - 0.04, 0), P(i0 + w * 0.9, j1 - 0.04, 0), P(i0 + w * 0.9, j1 - 0.04, hz * 0.62), P(i0 + w * 0.72, j1 - 0.04, hz * 0.62)], '#2a1c12');
  line(P(i0 + w * 0.72, j1 - 0.03, hz * 0.62), P(i0 + w * 0.9, j1 - 0.03, hz * 0.62), 2, '#5a4028');
  { const [x, y] = P(i0 + w * 0.15, j1 + 0.05, hz - 4); g.fillStyle = '#c9a23e'; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7a5a1e'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9ad8e8'; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + 4, y + 1, x, y + 3); g.quadraticCurveTo(x - 4, y + 1, x, y - 4); g.fill(); R(x - 1, y - 1, 1, 2, '#e8f8fc'); }
  // 벽에 붙은 물값 고지 (옆면)
  for (let k = 0; k < 3; k++) { const [x, y] = P(i1 - 0.04, j0 + 0.5 + k * 0.6, hz * (0.45 + (k % 2) * 0.12)); R(x - 4, y - 6, 8, 9, k === 1 ? '#c8bca0' : '#d8ccb0'); R(x - 2, y - 4, 4, 1, '#5a4a3a'); R(x - 2, y - 2, 3, 1, '#5a4a3a'); R(x + 1, y + 1, 2, 2, '#a8281e'); }
  // 줄 세우는 밧줄 울타리 (앞마당)
  for (let k = 0; k < 4; k++) { const a = i0 + 0.3 + k * 0.9, [x, y] = P(a, j1 + 0.55, 0); R(x - 1, y - 14, 2, 14, '#5a4028'); R(x - 2, y - 15, 4, 2, '#c9a23e'); if (k < 3) { const [x2, y2] = P(a + 0.9, j1 + 0.55, 0); g.strokeStyle = '#8a3a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 11); g.quadraticCurveTo((x + x2) / 2, (y + y2) / 2 - 6, x2, y2 - 11); g.stroke(); } }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}

/**
 * 148차 부활 캡슐 — 속죄의 회당 부활 칸과 같은 모습 (92차 원통 복제실): 두 단 쇠 받침 · 진주빛 유리 원통 · 금선 문 테 · 상태 불빛 · 두꺼운 쇠 뚜껑과 위로 오르는 관.
 * 큰 캡슐(2×2 · 7층 층계 대기소)은 안에 빛 덩어리, 작은 캡슐(1×1 · 작은 마을)은 비어 있고 김만 서렸다. 지옥이라 받침 둘레에 그을음과 녹.
 */
function capsulePod(b: Building) {
  const big = b.w >= 2, Hh = b.h;
  const cv = canvasFor(b, Hh + 36, 16);
  const { P, poly, g, finish } = cv;
  type Pt = [number, number];
  const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2, r = Math.min(b.w, b.d) / 2 - (big ? 0.12 : 0.1), top = Hh - 10;
  const C = (t: number, z: number, rr = r): Pt => P(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, z) as Pt;
  const ring = (z: number, rr: number) => Array.from({ length: 33 }, (_, q) => C((q / 32) * Math.PI * 2, z, rr));
  const arc = (z: number, a0: number, a1: number, rr = r) => Array.from({ length: 17 }, (_, q) => C(a0 + ((a1 - a0) * q) / 16, z, rr));
  const fillPath = (pts: Pt[], style: string | CanvasGradient) => { g.fillStyle = style; g.beginPath(); pts.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
  // 그을린 바닥 얼룩 · 받침 (두 단 원판)
  { const [ex, ey] = C(0, 0, 0); g.fillStyle = 'rgba(10,8,8,0.45)'; g.beginPath(); g.ellipse(ex, ey, r * 40, r * 20, 0, 0, Math.PI * 2); g.fill(); }
  poly([...arc(0, -Math.PI / 4, (3 * Math.PI) / 4, r + 0.12), ...arc(6, (3 * Math.PI) / 4, -Math.PI / 4, r + 0.12)], '#3a3c40');
  poly(ring(6, r + 0.12), '#5a5e64'); poly(ring(7, r + 0.02), '#7a8086');
  // 뒤 반쪽 벽 (안쪽 — 어둡고 진주빛)
  const back = [...arc(7, (3 * Math.PI) / 4, (7 * Math.PI) / 4), ...arc(top, (7 * Math.PI) / 4, (3 * Math.PI) / 4)];
  fillPath(back, '#1e2a30');
  { const gl = g.createLinearGradient(0, C(0, top)[1], 0, C(0, 7)[1]); gl.addColorStop(0, 'rgba(180,230,236,0.25)'); gl.addColorStop(1, 'rgba(220,250,250,0.55)'); fillPath(back, gl); }
  for (let a = Math.PI; a < (7 * Math.PI) / 4; a += 0.35) { const [x0, y0] = C(a, 10, r * 0.98), [, y1] = C(a, top - 4, r * 0.98); g.fillStyle = 'rgba(230,255,255,0.18)'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
  // 안: 큰 캡슐은 빛 덩어리 (곧 누군가 깨어난다) · 작은 캡슐은 비어 있다
  if (big) { const [bx, by] = C(0, 8, 0); const og = g.createRadialGradient(bx, by - 30, 1, bx, by - 30, 15); og.addColorStop(0, 'rgba(255,250,230,0.9)'); og.addColorStop(1, 'rgba(200,240,240,0)'); g.fillStyle = og; g.fillRect(bx - 15, by - 45, 30, 30); }
  // 앞 유리 (김 서림 · 반사) · 금선 문 테 · 상태 불빛
  const front = [...arc(7, -Math.PI / 4, (3 * Math.PI) / 4), ...arc(top, (3 * Math.PI) / 4, -Math.PI / 4)];
  fillPath(front, 'rgba(210,236,240,0.34)');
  { const fog = g.createLinearGradient(0, C(0, top)[1], 0, C(0, 7)[1]); fog.addColorStop(0, 'rgba(240,250,250,0.05)'); fog.addColorStop(0.7, 'rgba(240,250,250,0.25)'); fog.addColorStop(1, 'rgba(240,250,250,0.55)'); fillPath(front, fog); }
  for (const a of [0.1, 0.35]) { const [x0, y0] = C(a, 14), [, y1] = C(a, top - 6); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
  for (const a of [0.15, 1.25]) { const [x0, y0] = C(a, 8), [, y1] = C(a, top - 2); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
  { const [lx, ly] = C(Math.PI / 4, top - 6, r + 0.02); g.fillStyle = '#5af0a0'; g.fillRect(Math.round(lx) - 1, Math.round(ly), 3, 2); }
  // 위 뚜껑 (두꺼운 쇠 고리 · 가운데 관 · 위로 오르는 굵은 관)
  poly([...arc(top, -Math.PI / 4, (3 * Math.PI) / 4, r + 0.1), ...arc(top + 8, (3 * Math.PI) / 4, -Math.PI / 4, r + 0.1)], '#4a4e54');
  poly(ring(top + 8, r + 0.1), '#6a6e74'); poly(ring(top + 8, r * 0.5), '#3a3c40');
  { const [tx, ty] = C(0, top + 8, 0), ph = big ? 24 : 16; g.fillStyle = '#5a5e64'; g.fillRect(Math.round(tx) - 4, Math.round(ty) - ph, 8, ph); g.fillStyle = '#7a8086'; g.fillRect(Math.round(tx) - 4, Math.round(ty) - ph, 2, ph); g.fillStyle = '#3a3c40'; g.fillRect(Math.round(tx) - 6, Math.round(ty) - ph - 3, 12, 4); }
  // 받침 앞의 금빛 줄 (켜져 있다) · 지옥의 녹 얼룩
  { const ln = arc(6.5, -Math.PI / 4, (3 * Math.PI) / 4, r + 0.08); g.strokeStyle = 'rgba(240,220,150,0.9)'; g.lineWidth = 1.5; g.beginPath(); ln.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); }
  for (let k = 0; k < (big ? 10 : 6); k++) { const a = -Math.PI / 4 + (k / (big ? 10 : 6)) * Math.PI, [x, y] = C(a, 2 + (k % 3), r + 0.12); g.fillStyle = k % 2 ? '#6a3a1e' : '#4a2a16'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
  finish();
  return { canvas: cv.c, x: cv.minX, y: cv.minY };
}
