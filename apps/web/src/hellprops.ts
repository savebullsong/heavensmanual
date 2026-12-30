// 지옥의 처절한 소품 (2배 밀도로 점을 찍고 반으로 줄여 보인다 · 인물과 같은 밀도)
// 경계: 1층 현무암 기둥과 용암 · 2층 안개 낀 바위산 · 3층 핏물 해자 위 가시 성벽
// 바닥: 흩어진 뼈 · 해골 더미 · 꼬챙이에 꿰인 해골 · 끓는 가마솥 · 해골 든 철창
// 마을: 층마다 다른 울타리(그을린 말뚝 · 갈대 · 돌담)와 불빛(모닥불 · 도깨비불 등 · 붉은 등롱)
import { TENT_CLOTH } from './stay334.ts';
import type { Theme } from './hell.ts';

export interface HPic { canvas: HTMLCanvasElement; ax: number; ay: number; glow?: [number, number]; glowTint?: number; flat?: boolean; /** 104차 살아 움직이는 불꽃 자리 (화면 점 · 발밑 기준) + 불꽃 종류 */ fires?: [number, number, string][]; /** 150차: 그림 배율 (기본 1) · 빛 번짐 크기 */ big?: number; glowScale?: number }
type RGB = [number, number, number];
const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const BONE = '#e4dac2', BONE2 = '#c2b69a', BONE3 = '#8c8068', HOLE = '#140c0a';

/** 2배 캔버스 도구: 좌표는 2배 점 단위. 다 그린 뒤 바깥 테두리를 한 점 두께로 어둡게 두른다 */
/** 60차 후속: 색 밝기 곱하기 (#rrggbb × k) */
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); };
function pen(w1: number, h1: number) {
  const c = document.createElement('canvas');
  c.width = w1 * 2; c.height = h1 * 2;
  const g = c.getContext('2d')!;
  const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const E = (cx: number, cy: number, rx: number, ry: number, col: string) => {
    g.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const t = (y + 0.5 - cy) / ry;
      if (Math.abs(t) > 1) continue;
      const hw = rx * Math.sqrt(1 - t * t);
      g.fillRect(Math.round(cx - hw), y, Math.max(1, Math.round(hw * 2)), 1);
    }
  };
  const L = (x0: number, y0: number, x1: number, y1: number, w: number, col: string, w1e = w) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    g.fillStyle = col;
    for (let k = 0; k <= n; k++) { const t = k / n, ww = w + (w1e - w) * t; g.fillRect(Math.round(x0 + (x1 - x0) * t - ww / 2), Math.round(y0 + (y1 - y0) * t - ww / 2), Math.max(1, Math.round(ww)), Math.max(1, Math.round(ww))); }
  };
  const poly = (pts: [number, number][], col: string) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = col; g.fill(); };
  const finish = (line: RGB = [12, 8, 7], skipBelow = 1e9) => {
    // 반투명 가장자리를 없애 점 그림처럼 (안개·연기 같은 반투명은 따로 나중에)
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width, H = c.height;
    for (let k = 3; k < d.length; k += 4) d[k] = d[k] < 110 ? 0 : 255;
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 0;
    const out: number[] = [];
    for (let y = 0; y < Math.min(H, skipBelow); y++) for (let x = 0; x < W; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out.push(x, y);
    for (let k = 0; k < out.length; k += 2) { const o = (out[k + 1] * W + out[k]) * 4; d[o] = line[0]; d[o + 1] = line[1]; d[o + 2] = line[2]; d[o + 3] = 255; }
    g.putImageData(im, 0, 0);
  };
  return { c, g, R, E, L, poly, finish };
}
type Pen = ReturnType<typeof pen>;

/** 해골 하나 (cx, cy = 머리 가운데, s = 크기, f = 바라보는 쪽 -1/1) — 46차: 세 겹 명암 · 눈두덩 · 광대 · 이 한 대씩 · 금 간 자국 · 가끔 눈 속 불씨 */
function skull(p: Pen, cx: number, cy: number, s: number, f = 1, jawOpen = 0, ember = false) {
  const { E, R, L } = p;
  const q = Math.max(1, s);
  const sd = Math.abs(Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453) % 1; // 자리마다 다른 금
  E(cx + 0.6 * s * f, cy + 0.4 * s, 6.2 * s, 5.4 * s, BONE3); // 그늘 진 뒤통수
  E(cx, cy - 0.2 * s, 6 * s, 5.2 * s, BONE2);
  E(cx - 0.9 * s * f, cy - 1 * s, 5 * s, 3.9 * s, BONE);
  E(cx - 2.2 * s * f, cy - 2.4 * s, 2.2 * s, 1.4 * s, '#f4ecd8'); // 정수리 빛
  // 관자놀이 우묵 · 눈두덩
  E(cx + 4.4 * s * f, cy + 0.6 * s, 1.2 * s, 1.8 * s, BONE3);
  R(cx - 4.2 * s, cy - 1 * s, 8.4 * s, Math.max(1, 0.7 * s), BONE2);
  // 턱 (벌어지면 아래로)
  R(cx - 3.4 * s + 0.4 * s * f, cy + (3 + jawOpen) * s, 6.8 * s, 2.6 * s, BONE3);
  R(cx - 3 * s + 0.4 * s * f, cy + (3 + jawOpen) * s, 6 * s, 1.8 * s, BONE2);
  R(cx - 3.8 * s, cy + 2.4 * s, 7.6 * s, 1.2 * s, BONE2); // 위턱
  for (let k = 0; k < 5; k++) { R(cx - 3.2 * s + k * 1.5 * s, cy + 2.6 * s, Math.max(1, 0.9 * s), Math.max(1, 1.1 * s), k % 2 ? BONE : '#f0e8d4'); R(cx - 2.5 * s + k * 1.5 * s, cy + 2.6 * s, 1, Math.max(1, (1.4 + jawOpen) * s), HOLE); } // 이 한 대씩 · 사이
  if (jawOpen > 0.4) R(cx - 2.6 * s, cy + 3.8 * s, 5.2 * s, jawOpen * s, HOLE);
  // 눈구멍: 깊은 그늘 + 아래 가장자리 빛
  for (const ex of [-2.3, 2.3]) {
    const x = cx + ex * s + f * 0.6 * s, y = cy + 0.5 * s;
    E(x, y, 1.8 * s, 1.9 * s, HOLE);
    R(x - 1.4 * s, y + 1.6 * s, 2.8 * s, Math.max(1, 0.5 * s), BONE);
    if (ember) { R(x - 0.5, y - 0.2, 1.4, 1.4, '#ff5a1a'); R(x - 0.2, y, 0.8, 0.8, '#ffd08a'); }
  }
  E(cx + f * 4.2 * s, cy + 1.8 * s, 1.2 * s, 0.8 * s, BONE); // 광대
  // 코: 거꾸로 선 하트 (구멍 둘)
  R(cx + f * 0.6 * s - 0.9 * s, cy + 1.6 * s, Math.max(1, 0.8 * s), Math.max(1, 1.1 * s), HOLE);
  R(cx + f * 0.6 * s + 0.1 * s, cy + 1.6 * s, Math.max(1, 0.8 * s), Math.max(1, 1.1 * s), HOLE);
  // 금: 정수리에서 비스듬히
  if (sd < 0.55 && s > 0.75) { const x0 = cx - 1 * s + sd * 4 * s, y0 = cy - 4.6 * s; L(x0, y0, x0 + 1.2 * s, y0 + 1.6 * s, 1, BONE3); L(x0 + 1.2 * s, y0 + 1.6 * s, x0 + 0.4 * s, y0 + 3 * s, 1, BONE3); }
  if (sd > 0.8 && s > 0.9) R(cx - 4 * s, cy - 0.5 * s, q, q, '#6a5a44'); // 얼룩
}
/** 긴 뼈 (양 끝이 둥근 마디) — 46차: 위 빛 · 가운데 · 아래 그늘의 세 겹, 마디의 그늘, 잔금 */
function bone(p: Pen, x0: number, y0: number, x1: number, y1: number, w: number) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  const sgn = ny < 0 ? -1 : 1; // 아래쪽 = 그늘
  p.L(x0 + nx * sgn * w * 0.25, y0 + ny * sgn * w * 0.25, x1 + nx * sgn * w * 0.25, y1 + ny * sgn * w * 0.25, w, BONE3);
  p.L(x0, y0, x1, y1, w * 0.9, BONE2);
  p.L(x0 - nx * sgn * w * 0.25, y0 - ny * sgn * w * 0.25, x1 - nx * sgn * w * 0.25, y1 - ny * sgn * w * 0.25, Math.max(1, w * 0.4), BONE);
  for (const [x, y] of [[x0, y0], [x1, y1]]) {
    p.E(x - w * 0.45, y + w * 0.15, w * 0.62, w * 0.62, BONE3); p.E(x + w * 0.45, y + w * 0.15, w * 0.62, w * 0.62, BONE3);
    p.E(x - w * 0.45, y, w * 0.58, w * 0.58, BONE2); p.E(x + w * 0.45, y, w * 0.58, w * 0.58, BONE2);
    p.E(x - w * 0.5, y - w * 0.25, w * 0.32, w * 0.28, BONE); p.R(x - 0.5, y - w * 0.2, 1, Math.max(1, w * 0.5), BONE3); // 마디 사이 홈
  }
  if (len > 14 && w > 2) { const t = 0.35 + ((x0 * 7 + y1 * 3) % 10) / 30; p.R(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1, 1, BONE3); } // 잔금
}
/** 등뼈 마디 (x0,y0 → x1,y1 · 마디마다 가시돌기) */
function spine(p: Pen, x0: number, y0: number, x1: number, y1: number, s: number) {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (3 * s)));
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    p.E(x, y, 1.9 * s, 1.3 * s, BONE3); p.E(x - 0.3 * s, y - 0.3 * s, 1.5 * s, 1 * s, k % 2 ? BONE : BONE2);
    p.R(x + 1.4 * s, y - 0.3 * s, Math.max(1, 1.4 * s), Math.max(1, 0.7 * s), BONE2); // 가시돌기
  }
}
/** 갈비뼈 (가운데 등뼈 + 휘어진 갈비 다섯 · 복장뼈) */
function ribs(p: Pen, cx: number, cy: number, s: number) {
  spine(p, cx, cy - 9 * s, cx, cy + 9 * s, s * 0.85);
  for (let k = 0; k < 5; k++) {
    const y = cy - 7 * s + k * 3.2 * s, wd = (6.4 - Math.abs(k - 1.4) * 0.9) * s;
    for (const sd of [-1, 1]) for (let t = 0; t <= 12; t++) {
      const a = t / 12, x = cx + sd * wd * Math.sin(a * Math.PI * 0.62), yy = y + a * 3.4 * s + Math.sin(a * Math.PI) * 0.8 * s;
      p.R(x, yy + 0.6 * s, Math.max(1, 1.3 * s), Math.max(1, 0.8 * s), BONE3);
      p.R(x, yy, Math.max(1, 1.3 * s), Math.max(1, 1 * s), t < 4 ? BONE : BONE2);
    }
  }
  p.L(cx, cy - 6 * s, cx, cy + 4 * s, Math.max(1, 1.2 * s), BONE2); p.R(cx - 0.5, cy - 6 * s, 1, 8 * s, BONE); // 복장뼈
}
/** 아래턱뼈 하나 (흩어진 뼈 사이) */
function jaw(p: Pen, cx: number, cy: number, s: number) {
  for (let t = 0; t <= 10; t++) { const a = (t / 10) * Math.PI; p.R(cx + Math.cos(a) * 4 * s, cy + Math.sin(a) * 2 * s, Math.max(1, 1.2 * s), Math.max(1, 1.2 * s), t % 3 ? BONE2 : BONE3); }
  for (let k = 0; k < 4; k++) p.R(cx - 2.4 * s + k * 1.6 * s, cy + 0.6 * s, 1, Math.max(1, 0.8 * s), BONE);
}

const cache = new Map<string, HPic>();
/** kind: tent(46차 서큐버스 천막) · crag(경계) · bones · skulls · stake · cauldron · cage · lantern · bonfire · wallfence(마을 울타리, o = 방향) · htree(지옥 나무, o = 종류) · rock(바위) · crack(땅의 용암 금·진흙 거품·핏물 웅덩이) */
export function hellDecor(kind: string, theme: Theme, v: number, o = 0): HPic {
  const key = `${kind}-${theme}-${v}-${o}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const r = (k: number) => hash(v + 1, k, kind.length * 13 + theme.length);
  let out: HPic;
  if (kind === 'bones') {
    // 바닥에 흩어진 뼈: 긴 뼈 몇 개, 갈비 조각, 가끔 해골
    const p = pen(44, 24);
    const n = 2 + Math.floor(r(1) * 3);
    for (let k = 0; k < n; k++) {
      const cx = 14 + r(k + 2) * 60, cy = 18 + r(k + 7) * 20, a = r(k + 12) * Math.PI, l = 9 + r(k + 17) * 9;
      bone(p, cx - Math.cos(a) * l, cy - Math.sin(a) * l * 0.5, cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.5, 2.6);
    }
    if (r(30) < 0.55) ribs(p, 24 + r(31) * 36, 24, 0.8);
    if (r(40) < 0.6) skull(p, 26 + r(41) * 34, 26 + r(42) * 8, 1.15, r(43) < 0.5 ? -1 : 1);
    if (theme === 'market') for (let k = 0; k < 3; k++) p.E(20 + r(50 + k) * 50, 36 + r(55 + k) * 8, 6 + r(60 + k) * 6, 2 + r(65 + k) * 2, '#5a0a08');
    p.finish([40, 28, 22]);
    out = { canvas: p.c, ax: 0.5, ay: 0.6, flat: true };
  } else if (kind === 'skulls') {
    // 해골 더미 (46차: 넷 · 셋 · 둘 · 하나, 사이로 삐져나온 긴 뼈 · 떨어진 턱뼈 · 이빨 부스러기 · 층마다 이끼/핏물/그을음/가면). 가끔 꼭대기에 녹아내린 초
    const p = pen(44, 44);
    const cx = 44, by = 76;
    p.E(cx, by + 6, 38, 9, '#1a1210');
    bone(p, cx - 34, by - 2, cx - 14, by - 12, 2.4); bone(p, cx + 30, by + 2, cx + 12, by - 16, 2.6); // 뒤로 꽂힌 정강이뼈
    if (r(3) < 0.6) bone(p, cx - 6, by - 40, cx - 20, by - 54, 2.2);
    const rows: [number, number, number][] = [[4, by - 6, 1.15], [3, by - 18, 1.12], [2, by - 30, 1.08], [1, by - 42, 1.1]];
    let n = 0;
    for (const [m, y, sc] of rows) for (let k = 0; k < m; k++) {
      const x = cx + (k - (m - 1) / 2) * 15 + (r(m * 7 + k) - 0.5) * 3;
      skull(p, x, y + (r(m * 9 + k) - 0.5) * 2, sc + r(m + k * 3) * 0.18, r(k + m * 5) < 0.5 ? -1 : 1, r(k + m * 11) < 0.25 ? 1.2 : 0, (theme === 'forge' || theme === 'ash') && r(n++ + 70) < 0.18);
    }
    jaw(p, cx - 22 + r(20) * 8, by + 4, 1.1); jaw(p, cx + 16 + r(21) * 6, by + 6, 0.9);
    for (let k = 0; k < 7; k++) p.R(cx - 30 + r(k + 30) * 60, by + 2 + r(k + 40) * 6, 1.4, 1.4, k % 2 ? BONE : BONE2); // 이빨 · 부스러기
    // 더미 위의 자국은 더미 모양(세모) 안에만
    const onPile = (k: number): [number, number] => { const y = by - 4 - r(k + 60) * 40, hw = Math.max(4, 28 * (1 - (by - 4 - y) / 46)); return [cx - hw + r(k + 50) * hw * 2, y]; };
    if (theme === 'swamp') for (let k = 0; k < 9; k++) { const [x, y] = onPile(k); p.E(x, y, 2.4, 1.4, k % 2 ? '#4a6a2a' : '#6a8a3a'); p.R(x, y + 1, 1, 3, '#3a5420'); }
    if (theme === 'market') for (let k = 0; k < 6; k++) { const [x, y] = onPile(k); p.R(x, y, 1.5, 4 + r(k + 64) * 8, '#8a0e0a'); }
    if (theme === 'forge') for (let k = 0; k < 8; k++) { const [x, y] = onPile(k); p.E(x, y, 2.6, 1.6, '#3a2e28'); }
    if (theme === 'ash') for (let k = 0; k < 10; k++) { const [x, y] = onPile(k); p.R(x, y, 2, 1, '#9a948c'); }
    let glow: [number, number] | undefined;
    if (theme === 'mask' && v % 2 === 0) { const x = cx, y = by - 42; p.E(x, y, 6.4, 5.6, '#f4f0f8'); p.E(x - 2.2, y, 1.4, 1.2, HOLE); p.E(x + 2.2, y, 1.4, 1.2, HOLE); p.R(x - 2, y + 3, 4, 1, '#c84a6a'); p.R(x - 6, y - 1, 2, 1, '#8a6ac8'); } // 꼭대기 해골에 씌운 사기 가면
    else if (v % 3 === 0) {
      const wx = theme === 'market' ? ['#b8261e', '#e04a3a'] : ['#d8ccaa', '#efe6cc'];
      for (const [dx, h] of [[0, 14], [-7, 8]] as [number, number][]) {
        const x = cx + dx, y = by - 50;
        p.R(x - 2, y - h, 5, h, wx[0]); p.R(x - 2, y - h, 2, h, wx[1]); p.R(x - 1, y - h - 6, 3, 6, '#ffc24a'); p.R(x, y - h - 8, 1, 3, '#fff0b0');
        for (let k = 0; k < 4; k++) p.R(x - 3 + k * 2, y - 1 + (k % 2) * 3, 2, 4 + (k % 3) * 3, wx[0]); // 흘러내린 촛농
      }
      glow = [0, -38];
    }
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: (by + 4) / 88, glow, glowTint: 0xffb04a };
  } else if (kind === 'stake') {
    // 꼬챙이에 꿰인 해골: 위가 뾰족한 검은 말뚝, 축 늘어진 몸 (46차: 등뼈 마디 · 골반 · 손가락뼈 · 묶은 밧줄 · 해진 넝마 · 시장은 핏자국)
    const p = pen(44, 100);
    const x = 44, base = 194, top = 22;
    p.E(x, base + 2, 22, 6, '#140c0a');
    p.poly([[x - 6, base], [x + 6, base], [x + 1.5, top], [x - 1.5, top]], '#2a1c16');
    p.poly([[x - 6, base], [x - 2, base], [x - 0.5, top + 6], [x - 1.5, top]], '#4a3628');
    for (let k = 0; k < 6; k++) p.R(x - 4 + k * 0.4, base - 20 - k * 22, 3, 1, '#1a100c'); // 나뭇결
    // 밧줄: 말뚝 밑동을 감은 줄
    for (let k = 0; k < 4; k++) p.L(x - 6, base - 34 + k * 3, x + 6, base - 36 + k * 3, 1.4, k % 2 ? '#7a6242' : '#9a7e56');
    const py = 104 + r(1) * 12, f = r(2) < 0.5 ? -1 : 1;
    // 골반: 날개 둘 · 구멍 둘
    p.E(x, py + 1, 10, 6.5, BONE3); p.E(x, py - 1, 9, 5.5, BONE2); p.E(x - f * 2, py - 3, 6, 2.6, BONE);
    p.E(x - 3.4, py + 1, 2.4, 2.4, HOLE); p.E(x + 3.4, py + 1, 2.4, 2.4, HOLE);
    spine(p, x, py - 4, x + f * 8, py - 30, 1.05); // 등뼈 마디 (앞으로 꺾임)
    ribs(p, x + f * 6, py - 22, 1.05);
    skull(p, x + f * 14, py - 32 + 5, 1.3, f, 1.2, theme === 'forge' && r(5) < 0.5); // 고개가 떨어진 해골
    bone(p, x + f * 2, py - 28, x - f * 10, py - 8, 2.6); // 늘어진 팔
    bone(p, x - f * 10, py - 8, x - f * 12, py + 14, 2.2);
    bone(p, x + f * 10, py - 26, x + f * 18, py - 4, 2.4);
    for (const [hx, hy] of [[x - f * 12, py + 14], [x + f * 18, py - 4]] as [number, number][]) for (let k = 0; k < 4; k++) p.L(hx - 1.5 + k, hy + 1, hx - 2 + k * 1.4, hy + 5 + (k % 2) * 2, 1, k % 2 ? BONE : BONE2); // 손가락뼈
    bone(p, x - 4, py + 4, x - 10, py + 30, 3); bone(p, x - 10, py + 30, x - 8, py + 56, 2.6); // 다리
    bone(p, x + 4, py + 4, x + 12, py + 28, 3); bone(p, x + 12, py + 28, x + 16, py + 52, 2.6);
    p.E(x - 10, py + 30, 2.2, 2, BONE); p.E(x + 12, py + 28, 2.2, 2, BONE); // 무릎뼈
    for (const [fx, fy] of [[x - 8, py + 56], [x + 16, py + 52]] as [number, number][]) { p.R(fx - 2, fy, 5, 2, BONE2); for (let k = 0; k < 3; k++) p.R(fx - 2 + k * 2, fy + 2, 1, 2, BONE); } // 발
    // 해진 넝마 (허리에 걸린 천 조각)
    const rag = theme === 'swamp' ? '#4a5038' : theme === 'market' ? '#5a2420' : theme === 'mask' ? '#6a6280' : '#4a423a';
    for (let k = 0; k < 5; k++) p.poly([[x - 8 + k * 3.4, py + 3], [x - 5 + k * 3.4, py + 3], [x - 6 + k * 3.4 + (k % 2) * 2, py + 12 + (k % 3) * 5]], rag);
    p.R(x + 0.5, top - 4, 1, 8, '#4a3628'); // 몸을 뚫고 나온 끝
    if (theme === 'market') { for (let k = 0; k < 5; k++) p.R(x - 4 + r(k + 30) * 8, py + 6 + k * 14, 1.5, 6 + r(k + 35) * 10, '#7a0a0a'); p.E(x + 3, base, 12, 3, '#5a0606'); }
    if (theme === 'swamp') for (let k = 0; k < 6; k++) p.R(x - 6 + k * 2, py + 2 + (k % 3) * 2, 1, 10 + (k % 2) * 6, '#4a5a2a');
    // 발치에 떨어진 뼈 · 턱
    bone(p, x - 18, base - 2, x - 6, base - 6, 2); jaw(p, x + 14, base - 2, 1);
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: 97 / 100 };
  } else if (kind === 'cauldron' && v % 4 === 2) {
    // 104차 쇠 화로: 세 발 받침 위 쇠창살 바구니 — 벌건 숯 사이로 갈비뼈 · 정강이뼈가 삐져나오고, 위로 불꽃이 핀다
    const p = pen(40, 52);
    const cx = 40, by = 98;
    const coal = theme === 'swamp' ? ['#7a9a2a', '#c8e05a'] : theme === 'market' ? ['#a81a12', '#ff5a3a'] : ['#c8320e', '#ffb24a'];
    p.E(cx, by + 2, 26, 6, '#120a08');
    for (const [a, b2] of [[-22, -9], [22, 9], [0, 0]] as [number, number][]) p.L(cx + a, by - (a === 0 ? 6 : 0), cx + b2, by - 44, 3, '#2a2624'); // 세 발
    p.E(cx, by - 46, 22, 7, '#1a1614'); // 바구니 바닥
    for (let k = 0; k < 9; k++) { const x = cx - 20 + k * 5; p.R(x, by - 66, 2, 22, k % 2 ? '#3a3632' : '#4e4842'); } // 창살
    p.R(cx - 22, by - 68, 44, 3, '#5a544c'); p.R(cx - 22, by - 48, 44, 3, '#3a3632');
    for (let k = 0; k < 22; k++) p.E(cx - 17 + r(k) * 34, by - 62 + r(k + 30) * 12, 2.4 + r(k + 60) * 1.6, 1.8, k % 3 ? coal[0] : coal[1]); // 숯
    bone(p, cx - 6, by - 64, cx - 20, by - 84, 2.4); bone(p, cx + 8, by - 62, cx + 16, by - 80, 2.2);
    if (v % 8 === 2) skull(p, cx + 2, by - 70, 1.0, r(5) < 0.5 ? -1 : 1, 0.8, true);
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: (by + 4) / 104, glow: [0, -34], glowTint: theme === 'swamp' ? 0x9ad24a : 0xff8a2a, fires: [[0, -34, 'brazier']] };
  } else if (kind === 'cauldron' && v % 4 === 3) {
    // 104차 불 그릇 돌기둥: 해골을 새긴 짧은 돌기둥 위 넓은 돌 그릇 — 그릇 가득 불이 탄다 (깊은 층일수록 검붉은 돌)
    const p = pen(36, 56);
    const cx = 36, by = 106;
    const st = theme === 'forge' || theme === 'abyss' ? ['#2a2422', '#3e3632', '#1a1614'] : theme === 'swamp' ? ['#3e4436', '#56604a', '#262a20'] : ['#4a4440', '#625a54', '#2e2a26'];
    p.E(cx, by + 2, 24, 6, '#120a08');
    p.poly([[cx - 18, by], [cx + 18, by], [cx + 14, by - 8], [cx - 14, by - 8]], st[2]); // 받침돌
    p.R(cx - 11, by - 56, 22, 50, st[0]); p.R(cx - 11, by - 56, 7, 50, st[1]); p.R(cx + 7, by - 56, 4, 50, st[2]); // 기둥
    skull(p, cx, by - 32, 0.95, 1, 0.4, false); // 새긴 해골 (돌빛으로 덮는다)
    p.g.globalAlpha = 0.55; p.R(cx - 9, by - 42, 18, 20, st[0]); p.g.globalAlpha = 1;
    for (let k = 0; k < 3; k++) p.R(cx - 11, by - 54 + k * 18, 22, 1, st[2]); // 돌 이음매
    p.E(cx, by - 60, 26, 8, st[2]); p.E(cx, by - 62, 24, 7, st[1]); p.E(cx, by - 64, 20, 5, '#1a0e0a'); // 그릇
    for (let k = 0; k < 10; k++) p.E(cx - 15 + r(k) * 30, by - 64 + r(k + 9) * 3, 2.4, 1.4, k % 2 ? '#ff7a1a' : '#ffc24a'); // 불씨
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: (by + 4) / 112, glow: [0, -34], glowTint: theme === 'swamp' ? 0x9ad24a : theme === 'abyss' ? 0x9a6aff : 0xff8a2a, fires: [[0, -33, 'bowl']] };
  } else if (kind === 'pyre') {
    // 104차 들판의 큰 모닥불: 둘레에 돌과 해골을 두르고, 굵은 통나무를 원뿔로 세워 태운다 · 곁에 꽂힌 창 위의 해골
    const p = pen(44, 52);
    const cx = 44, by = 96;
    p.E(cx, by + 2, 38, 8, '#120a08');
    for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2, x = cx + Math.cos(a) * 30, y = by - 2 + Math.sin(a) * 7; if (k % 4 === 1) skull(p, x, y - 4, 0.8, Math.cos(a) < 0 ? -1 : 1, 0.6, true); else p.E(x, y, 5, 3.4, k % 2 ? '#4a4440' : '#5e5852'); }
    p.E(cx, by - 4, 24, 6, '#2a0e06'); for (let k = 0; k < 14; k++) p.E(cx - 20 + r(k) * 40, by - 4 + (r(k + 20) - 0.5) * 6, 2.2, 1.4, k % 3 ? '#ff6a1a' : '#ffc24a'); // 숯 바닥
    for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; p.L(cx + Math.sin(a) * 26, by - 4, cx + Math.sin(a) * 4, by - 46, 5, k % 2 ? '#2a1a10' : '#3a2416'); } // 세운 통나무
    for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; p.L(cx + Math.sin(a) * 22, by - 10, cx + Math.sin(a) * 12, by - 24, 1, '#ff7a2a'); } // 갈라진 틈의 불빛
    p.L(cx + 30, by + 2, cx + 34, by - 70, 2, '#3a2a1c'); skull(p, cx + 34, by - 74, 0.9, -1, 0.8, false); // 창 위 해골
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: (by + 4) / 104, glow: [0, -22], glowTint: 0xff8a3a, fires: [[0, -14, 'pyre']] };
  } else if (kind === 'burntree') {
    // 104차 불타는 나무: 숯이 된 줄기의 갈라진 틈에서 불빛이 새고, 가지 끝 셋과 줄기 옆구리에서 불이 탄다
    const p = pen(48, 84);
    const cx = 48, by = 160;
    const bark = theme === 'forest' ? '#14100e' : '#1e1612';
    p.E(cx, by + 2, 26, 6, '#120a08');
    p.poly([[cx - 12, by], [cx + 12, by], [cx + 6, by - 70], [cx - 5, by - 70]], bark); // 줄기
    p.poly([[cx - 12, by], [cx - 4, by], [cx - 2, by - 70], [cx - 5, by - 70]], '#2e2420');
    for (const [a, b2, l] of [[-1, 0, 1], [1, 1, 0.9], [0, 2, 1.1]] as [number, number, number][]) { // 가지
      const x0 = cx + a * 3, y0 = by - 66 - b2 * 8, x1 = cx + a * 30 * l + (b2 === 2 ? 4 : 0), y1 = by - 104 - b2 * 12;
      p.L(x0, y0, x1, y1, 5, bark, 2); p.L(x1, y1, x1 + a * 8 - 2, y1 - 12, 2, bark, 1);
    }
    p.L(cx - 4, by - 30, cx - 26, by - 52, 4, bark, 2); // 아래 곁가지
    for (let k = 0; k < 9; k++) { const y = by - 8 - k * 7, x = cx - 4 + r(k) * 8; p.L(x, y, x + (r(k + 9) - 0.5) * 6, y - 5, 1, k % 2 ? '#ff6a1a' : '#ffa02a'); } // 틈의 불빛
    for (let k = 0; k < 4; k++) p.E(cx - 14 + r(k + 30) * 28, by - 1, 3, 1.6, '#3a2a22'); // 떨어진 숯
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: (by + 4) / 168, glow: [0, -46], glowTint: 0xff7a2a, fires: [[-15, -56, 'branch'], [15, -62, 'branch'], [3, -73, 'branch'], [-13, -26, 'branch'], [1, -36, 'trunk']] };
  } else if (kind === 'burncorpse') {
    // 104차 불타는 시체: 땅에 쓰러진 검게 그을린 몸(팔 하나를 뻗은 채) — 몸 위에 낮은 불이 일렁인다
    const p = pen(40, 22);
    const cx = 40, by = 34;
    const f = v % 2 ? -1 : 1;
    p.E(cx, by + 3, 34, 6, '#120a08');
    p.E(cx - f * 2, by - 2, 18, 6, '#1e1410'); p.E(cx - f * 4, by - 4, 14, 4, '#2e1e16'); // 몸통
    p.E(cx + f * 20, by - 4, 6.5, 5.5, '#241812'); p.E(cx + f * 21, by - 6, 4, 3, '#3a2a22'); // 머리
    p.L(cx + f * 8, by - 6, cx + f * 26, by - 14, 3, '#1e1410'); p.L(cx + f * 26, by - 14, cx + f * 32, by - 12, 2, '#2e1e16'); // 뻗은 팔
    p.L(cx - f * 16, by - 2, cx - f * 30, by + 2, 4, '#1e1410'); p.L(cx - f * 14, by + 1, cx - f * 28, by + 6, 4, '#241812'); // 다리
    for (let k = 0; k < 10; k++) p.R(cx - 16 + r(k) * 32, by - 6 + r(k + 10) * 6, 2, 1, k % 2 ? '#ff5a1a' : '#ffa02a'); // 그을음 사이 불씨
    skull(p, cx + f * 20, by - 5, 0.55, f, 0, true); p.g.globalAlpha = 0.6; p.E(cx + f * 20, by - 5, 5, 4.5, '#241812'); p.g.globalAlpha = 1;
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: (by + 4) / 44, glow: [0, -8], glowTint: 0xff7a2a, fires: [[-8, -3, 'corpse'], [2, -4, 'corpse'], [f * 10, -4, 'corpse']] };
  } else if (kind === 'cauldron') {
    // 끓는 가마솥: 장작불 위 쇠솥, 넘칠 듯 끓는 것 (1층 녹은 쇠 · 2층 담즙 · 3층 피), 밖으로 뻗은 뼈 손
    const p = pen(64, 60);
    const cx = 64, cy = 74;
    const fill: Record<Theme, [string, string, string]> = { alley: ['#a8782a', '#f0c86a', '#5a3a14'], ash: ['#ff7a1a', '#ffc24a', '#b8320e'], swamp: ['#6a8a2a', '#a8c24a', '#3a4a16'], market: ['#9a0e0a', '#d8261a', '#5a0606'], forge: ['#ff9a2a', '#fff0a8', '#c8420e'], mask: ['#c8c0e0', '#f4f0ff', '#6a5a8a'], mirror: ['#a8b0bc', '#eef2f8', '#5a606c'], prison: ['#1a2a30', '#3a5a5e', '#0a1014'], forest: ['#2a3a1e', '#4a6a2a', '#10180a'], clock: ['#6a7a8a', '#a8c0d8', '#2a3440'], rot: ['#5a6a2a', '#a8b84a', '#2a3014'], archive: ['#141018', '#3a3448', '#06040a'], palace: ['#6a0e14', '#b8201e', '#3a0608'], abyss: ['#3a1a6a', '#8a5aff', '#14082a'], bakery: ['#ff8a2a', '#ffd27a', '#a8400e'], well: ['#c8b898', '#f2ead8', '#8a7a60'] };
    const [m, mh, md] = fill[theme];
    p.E(cx, 112, 46, 8, '#120a08');
    for (const [a, b] of [[-30, 26], [26, -28]]) p.L(cx + a, 110, cx + b, 100, 5, '#3a2416');
    for (let k = 0; k < 30; k++) { const x = cx - 26 + r(k) * 52, h = 6 + r(k + 40) * 16 * (1 - Math.abs(x - cx) / 30); p.R(x, 106 - h, 3, h, ['#ffe08a', '#ffb02a', '#f06a1a', '#b8321a'][Math.floor(r(k + 80) * 4)]); }
    for (const sx of [-26, 0, 26]) p.L(cx + sx * 0.9, 108, cx + sx, 86, 4, '#1a1412');
    p.E(cx, cy + 8, 38, 26, '#1e1a18');
    p.E(cx - 8, cy + 2, 24, 16, '#2e2a26');
    p.E(cx - 18, cy - 2, 6, 8, '#3e3a34');
    p.E(cx, cy - 14, 40, 10, '#3a3430'); // 테두리
    p.E(cx, cy - 14, 35, 7.5, md);
    p.E(cx, cy - 15, 32, 6, m);
    for (let k = 0; k < 7; k++) { const bx = cx - 26 + r(k + 100) * 52, by = cy - 17 + r(k + 110) * 6; p.E(bx, by, 3 + r(k + 120) * 2, 1.8, mh); }
    if (v % 2 === 0) { bone(p, cx + 16, cy - 16, cx + 30, cy - 40, 3); for (let k = 0; k < 4; k++) p.L(cx + 30, cy - 40, cx + 27 + k * 3, cy - 50, 1.6, BONE); }
    else skull(p, cx - 12, cy - 18, 1.2, 1, 0.6);
    p.finish();
    // 김 (반투명이라 테두리 뒤에)
    p.g.globalAlpha = 0.18;
    for (let k = 0; k < 5; k++) p.E(cx - 14 + k * 7 + r(k + 150) * 6, cy - 34 - k * 9, 10 + k * 2, 6, theme === 'swamp' ? '#c8e0a0' : '#e8d8c8');
    p.g.globalAlpha = 1;
    out = { canvas: p.c, ax: 0.5, ay: 112 / 120, glow: [0, -14], glowTint: theme === 'swamp' ? 0x9ad24a : theme === 'market' ? 0xff3a2a : 0xff8a2a };
  } else if (kind === 'cage') {
    // 교수대 철창: 기둥과 팔, 쇠사슬, 쪼그려 앉은 해골
    const p = pen(48, 112);
    const px = 18, base = 220;
    p.E(px + 6, base + 2, 18, 4, '#140c0a');
    p.R(px - 4, 20, 9, base - 20, '#2a1e18'); p.R(px - 4, 20, 3, base - 20, '#463428');
    p.R(px - 6, 16, 72, 8, '#2a1e18'); p.R(px - 6, 16, 72, 2, '#463428');
    p.L(px + 4, 50, px + 24, 24, 4, '#2a1e18');
    const cx = 70, ct = 70, cb = 150;
    for (let y = 24; y < ct; y += 4) p.E(cx, y, 2, 2, '#5a5652');
    p.E(cx, ct, 20, 6, '#3a3632'); p.E(cx, cb, 20, 6, '#3a3632');
    // 안의 해골 (먼저) → 창살 (나중에)
    skull(p, cx - 2, cb - 32, 1.15, -1, 0.8);
    ribs(p, cx + 2, cb - 14, 0.75);
    bone(p, cx - 12, cb - 6, cx + 4, cb - 2, 2.2); bone(p, cx + 4, cb - 2, cx + 12, cb - 14, 2.2);
    for (let k = 0; k < 7; k++) { const x = cx - 18 + k * 6; p.R(x, ct, 2, cb - ct, k % 3 === 0 ? '#6a6660' : '#4a4642'); }
    p.R(cx - 20, ct + 24, 40, 2, '#4a4642');
    if (theme === 'market') p.R(cx - 6, cb + 4, 2, 14, '#7a0a0a');
    p.finish();
    out = { canvas: p.c, ax: 18.5 / 96, ay: 110 / 112 };
  } else if (kind === 'sunkoven' || kind === 'crustrock' || kind === 'cartwreck' || kind === 'rollpin' || kind === 'sackheap') {
    out = emberWreck(kind, v, o, r); // 150차 14층 재 구덩이 바다의 잔해
  } else if (kind.startsWith('h16')) {
    out = alleyProp(kind, o ?? 0, r); // 331차 16층
  } else if (kind === 'waterjar' || kind === 'drip') {
    out = lairProp(kind, o ?? 0, r); // 206차 15층 우물 밑바닥
  } else if (kind === 'wall') {
    out = wallBlock(theme, v, o, r); // 45차
  } else if (kind === 'crag') {
    out = crag(theme, v, o, r);
  } else if (kind === 'dicetable') {
    // 탈루스의 노름판: 뒤집은 나무 상자 위 뼈주사위 둘·노전 더미·불고기맛 과자 봉지, 곁에 뼈 걸상
    const p = pen(40, 34);
    const cx = 40, by = 60;
    p.E(cx, by + 3, 32, 6, '#140c0a');
    // 상자 (왼쪽 면 · 오른쪽 면 · 윗면)
    p.poly([[cx - 24, by - 12], [cx, by], [cx, by - 20], [cx - 24, by - 32]], '#5a4028');
    p.poly([[cx, by], [cx + 24, by - 12], [cx + 24, by - 32], [cx, by - 20]], '#3e2c1a');
    p.poly([[cx - 24, by - 32], [cx, by - 20], [cx + 24, by - 32], [cx, by - 44]], '#7a5a3a');
    for (const y of [by - 22, by - 12]) { p.L(cx - 23, y - 10 + (y - by + 22) * 0, cx - 1, y + 2, 1, '#2a1c10'); }
    p.L(cx + 1, by - 2, cx + 23, by - 14, 1, '#2a1c10');
    // 뼈주사위 둘 (작은 육면체 + 눈)
    for (const [dx, dy, pips] of [[-8, -34, 3], [4, -30, 4]] as [number, number, number][]) {
      p.poly([[cx + dx - 4, dy + by - 0], [cx + dx, dy + by + 2], [cx + dx + 4, dy + by], [cx + dx, dy + by - 2]], BONE);
      p.poly([[cx + dx - 4, dy + by], [cx + dx, dy + by + 2], [cx + dx, dy + by + 6], [cx + dx - 4, dy + by + 4]], BONE2);
      p.poly([[cx + dx, dy + by + 2], [cx + dx + 4, dy + by], [cx + dx + 4, dy + by + 4], [cx + dx, dy + by + 6]], BONE3);
      for (let k = 0; k < pips; k++) p.R(cx + dx - 2 + (k % 2) * 3, dy + by - 1 + Math.floor(k / 2) * 1.5, 1, 1, HOLE);
    }
    // 노전 더미와 과자 봉지
    for (let k = 0; k < 5; k++) p.E(cx + 12 - k * 1.5, by - 34 - k * 1.6, 3.4, 1.6, k % 2 ? '#e8c86a' : '#c9a23e');
    p.poly([[cx - 18, by - 36], [cx - 10, by - 40], [cx - 8, by - 28], [cx - 16, by - 24]], '#c8281e'); p.R(cx - 15, by - 34, 5, 3, '#f2cf3a'); p.R(cx - 14, by - 30, 3, 1, '#7a3a1a');
    // 뼈 걸상
    bone(p, cx + 30, by - 2, cx + 30, by - 14, 2.4); bone(p, cx + 24, by + 2, cx + 36, by - 6, 2);
    p.E(cx + 30, by - 16, 7, 3, BONE2); p.E(cx + 29, by - 17, 5, 2, BONE);
    p.finish();
    out = { canvas: p.c, ax: 0.5, ay: 62 / 68 };
  } else if (kind === 'campfire') {
    // 작은 모닥불: 돌 둘레, 엇갈린 장작, 낮은 불길 (가로등이 아니라 사람의 불)
    const p = pen(26, 30);
    const cx = 26, by = 50;
    p.E(cx, by + 2, 22, 5, '#120a08');
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; p.E(cx + Math.cos(a) * 15, by + Math.sin(a) * 4, 4, 2.6, k % 2 ? '#4a4440' : '#5e5852'); }
    for (const [a, b2] of [[-14, 12], [12, -13]]) p.L(cx + a, by + 1, cx + b2, by - 8, 4, '#3a2416');
    const fl = ['#fff0b0', '#ffd06a', '#ffa02a', '#f06a1a'];
    for (let k = 0; k < 26; k++) { const x = cx - 10 + r(k) * 20, d2 = Math.abs(x - cx) / 11, h = (6 + r(k + 50) * 20) * (1 - d2 * d2); p.R(x, by - 6 - h, 2, h, fl[Math.min(3, Math.floor((r(k + 90) * 0.5 + d2 * 0.7) * 4))]); }
    p.finish([30, 10, 6]);
    out = { canvas: p.c, ax: 0.5, ay: 52 / 60, glow: [0, -14], glowTint: 0xff9a4a };
  } else if (kind === 'htree') {
    out = hellTree(theme, v, o, r);
  } else if (kind === 'rock') {
    out = rock(theme, r);
  } else if (kind === 'crack') {
    out = groundMark(theme, r);
  } else if (kind === 'anvil') {
    // 30차 대장간: 그루터기 위의 모루 · 달군 쇠 · 숯불 화로 · 기대 놓은 집게
    const p = pen(30, 34);
    const cx = 30, by = 56;
    p.E(cx, by + 3, 26, 6, '#0e0806');
    p.R(cx - 9, by - 14, 18, 14, '#3a2418'); p.R(cx - 9, by - 14, 4, 14, '#4a3020'); p.E(cx, by - 14, 9, 3, '#5a3a24');
    p.poly([[cx - 16, by - 24], [cx + 14, by - 24], [cx + 20, by - 21], [cx + 10, by - 18], [cx - 10, by - 18], [cx - 16, by - 21]], '#2a2a2e');
    p.R(cx - 8, by - 18, 16, 5, '#1e1e22'); p.R(cx - 14, by - 25, 26, 2, '#4a4a52');
    p.R(cx - 4, by - 27, 9, 3, '#ff7a2a'); p.R(cx - 2, by - 27, 4, 1, '#ffd08a');
    const fx = cx + 22, fy = by - 2;
    p.E(fx, fy, 8, 3, '#1a1410'); p.R(fx - 7, fy - 8, 14, 8, '#2a2420'); p.E(fx, fy - 8, 7, 2.5, '#3a1a10');
    for (let k = 0; k < 8; k++) p.R(fx - 5 + r(k) * 10, fy - 10 - r(k + 9) * 3, 2, 2, k % 2 ? '#ff6a1a' : '#ffb24a');
    p.L(cx - 20, by - 2, cx - 14, by - 26, 1, '#5a5a62'); p.L(cx - 18, by - 2, cx - 13, by - 25, 1, '#4a4a52');
    p.finish([22, 12, 8]);
    out = { canvas: p.c, ax: 0.5, ay: 56 / 70, glow: [22, -10], glowTint: 0xff7a2a };
  } else if (kind === 'tailorpost') {
    // 319차 재단사의 등 뒤: 가죽을 펴 말리는 나무 틀 · 망토를 걸친 옷 몸통 · 실패 바구니
    const p = pen(46, 62);
    const cx = 46, by = 108;
    p.E(cx, by + 4, 40, 8, '#0e0806');
    // 가죽 틀 (왼쪽)
    const x0 = cx - 38, x1 = cx - 2, y0 = by - 76, y1 = by - 8;
    p.L(x0 + 2, by + 2, x0 + 2, y0 - 4, 4, '#4a3020'); p.L(x1 - 2, by + 2, x1 - 2, y0 - 4, 4, '#4a3020'); p.L(x0 - 2, y0, x1 + 2, y0, 4, '#5e4028'); p.L(x0, y1, x1, y1, 3, '#3a2618');
    const hx = (x0 + x1) / 2, hy = (y0 + y1) / 2;
    p.poly([[hx - 9, y0 + 9], [hx - 3, y0 + 6], [hx + 4, y0 + 7], [hx + 10, y0 + 10], [hx + 13, hy - 6], [hx + 10, hy + 6], [hx + 14, y1 - 12], [hx + 7, y1 - 9], [hx, y1 - 5], [hx - 7, y1 - 9], [hx - 14, y1 - 11], [hx - 10, hy + 5], [hx - 13, hy - 8]], '#8a6240');
    p.poly([[hx - 6, y0 + 13], [hx + 5, y0 + 12], [hx + 7, hy], [hx + 3, y1 - 14], [hx - 5, y1 - 14], [hx - 8, hy]], '#a67a52');
    for (const [a, b, c, d] of [[hx - 9, y0 + 9, x0 + 4, y0 + 3], [hx + 10, y0 + 10, x1 - 4, y0 + 3], [hx - 13, hy - 8, x0 + 3, hy - 8], [hx + 13, hy - 6, x1 - 3, hy - 6], [hx - 14, y1 - 11, x0 + 4, y1 - 2], [hx + 14, y1 - 12, x1 - 4, y1 - 2]] as const) p.L(a, b, c, d, 1, '#d8c8a0');
    // 옷 몸통 (오른쪽)
    const mx = cx + 22; p.L(mx, by, mx, by - 30, 3, '#3a2618'); p.L(mx - 9, by + 2, mx + 9, by + 2, 3, '#3a2618');
    p.poly([[mx - 9, by - 66], [mx + 9, by - 66], [mx + 13, by - 58], [mx + 15, by - 22], [mx - 15, by - 22], [mx - 13, by - 58]], '#2e2a38'); // 망토
    p.poly([[mx - 5, by - 64], [mx + 5, by - 64], [mx + 6, by - 24], [mx - 6, by - 24]], '#7a6a5a'); p.R(mx - 9, by - 67, 18, 3, '#6a2a24'); p.E(mx, by - 70, 5, 5, '#b8a486'); p.R(mx - 1, by - 65, 3, 2, '#d9b44a');
    p.L(mx - 14, by - 22, mx - 10, by - 56, 1, '#46405a'); p.L(mx + 13, by - 22, mx + 10, by - 56, 1, '#46405a');
    // 실패 바구니
    p.E(cx + 2, by - 1, 9, 4, '#5e4028'); p.R(cx - 7, by - 6, 18, 6, '#6e4c30'); for (let k = 0; k < 4; k++) { p.R(cx - 6 + k * 4.4, by - 11, 4, 6, ['#a8322a', '#c9a23e', '#3a5a7a', '#d8d0bc'][k]); p.R(cx - 6 + k * 4.4, by - 12, 4, 1, '#c8b48a'); }
    p.finish([26, 12, 8]);
    out = { canvas: p.c, ax: 0.5, ay: 109 / 124 };
  } else if (kind === 'forge') {
    // 33차 대장간 (대장장이 등 뒤): 그을린 벽돌 화덕(벌건 숯 · 위로 솟은 굴뚝 갓) · 가죽 풀무 · 연장 걸이(망치·집게·줄) · 담금질 물통
    const p = pen(60, 96);
    const cx = 60, by = 118;
    p.E(cx, by + 4, 54, 12, '#0e0806');
    // 화덕: 벽돌 몸통
    p.R(cx - 30, by - 44, 60, 44, '#4a2a20'); p.R(cx - 30, by - 44, 60, 4, '#5e3628');
    for (let row = 0; row < 7; row++) for (let col = 0; col < 6; col++) { const x = cx - 30 + col * 10 + (row % 2) * 5; if (x < cx + 26) p.R(x, by - 40 + row * 6, 9, 5, (row + col) % 3 ? '#5a3226' : '#4e2c22'); }
    p.R(cx - 30, by - 4, 60, 4, '#2a1812');
    // 불구멍: 벌건 숯
    p.R(cx - 14, by - 30, 28, 16, '#140806');
    for (let k = 0; k < 16; k++) p.R(cx - 12 + r(k) * 24, by - 22 + r(k + 5) * 7, 3, 2, k % 3 ? '#ff5a1a' : '#ffc04a');
    p.R(cx - 14, by - 31, 28, 2, '#2a1a12');
    // 굴뚝 갓과 굴뚝
    p.poly([[cx - 34, by - 44], [cx + 34, by - 44], [cx + 16, by - 66], [cx - 16, by - 66]], '#2e2420');
    p.poly([[cx - 34, by - 44], [cx + 34, by - 44], [cx + 30, by - 48], [cx - 30, by - 48]], '#3e322c');
    p.R(cx - 9, by - 104, 18, 40, '#2a201c'); p.R(cx - 9, by - 104, 4, 40, '#3a2e28'); p.R(cx - 11, by - 108, 22, 5, '#1e1612');
    for (let k = 0; k < 5; k++) p.E(cx - 4 + r(k + 30) * 8, by - 112 - k * 4, 3 + k, 2 + k * 0.6, `rgba(70,60,56,${0.35 - k * 0.05})`); // 연기
    // 풀무 (왼쪽): 가죽 주름 · 나무 손잡이
    p.poly([[cx - 52, by - 12], [cx - 34, by - 20], [cx - 34, by - 8], [cx - 52, by - 2]], '#6a4a30');
    for (let k = 0; k < 3; k++) p.L(cx - 50 + k * 5, by - 12 + k, cx - 50 + k * 5, by - 3, 1, '#3a2818');
    p.L(cx - 52, by - 8, cx - 60, by - 14, 2, '#8a6a42'); p.L(cx - 34, by - 14, cx - 30, by - 16, 2, '#2a2a2e');
    // 연장 걸이 (오른쪽): 나무 틀에 망치 · 집게 · 줄
    p.R(cx + 34, by - 50, 3, 48, '#4a3020'); p.R(cx + 54, by - 50, 3, 48, '#4a3020'); p.R(cx + 32, by - 50, 27, 3, '#5a3a24');
    p.L(cx + 39, by - 47, cx + 39, by - 26, 1, '#6a5a4a'); p.R(cx + 36, by - 28, 7, 5, '#3a3a42');
    p.L(cx + 46, by - 47, cx + 44, by - 22, 1, '#5a5a62'); p.L(cx + 48, by - 47, cx + 49, by - 22, 1, '#5a5a62');
    p.L(cx + 52, by - 47, cx + 52, by - 28, 2, '#4a4a52');
    // 담금질 물통 (앞 오른쪽)
    p.E(cx + 40, by + 2, 12, 4, '#1a1210'); p.R(cx + 29, by - 14, 22, 15, '#4a3020'); p.R(cx + 29, by - 10, 22, 2, '#2a2a2e'); p.R(cx + 29, by - 4, 22, 2, '#2a2a2e'); p.E(cx + 40, by - 14, 11, 3, '#2a3a40'); p.E(cx + 38, by - 15, 4, 1, '#6a8a90');
    p.finish([22, 12, 8]);
    out = { canvas: p.c, ax: 0.5, ay: 122 / 192, glow: [0, -22], glowTint: 0xff6a2a };
  } else if (kind === 'tent') {
    // 46차 서큐버스의 작은 천막 (사람 키를 조금 넘는다): 줄무늬 원뿔 천막 · 묶어 젖힌 문 자락 속 분홍 불빛과 방석 · 술 달린 장식띠 · 뿔 꼭지 · 장대 등롱 · 흩어진 꽃잎
    const K = 1.4;
    const p = pen(68, 84);
    const cx = 68, by = 146, rx = 40 * K, ry = 13 * K, top = by - 84 * K;
    const F = TENT_CLOTH; // 334차: 천막 안(stay334)과 같은 천
    const [f1, f2, f3] = F[theme];
    p.E(cx, by + 5, rx + 10, ry + 5, '#120a0c');
    const N = 10;
    for (let k = 0; k < N; k++) {
      const a0 = Math.PI - (k / N) * Math.PI, a1 = Math.PI - ((k + 1) / N) * Math.PI;
      const x0 = cx + Math.cos(a0) * rx, y0 = by + Math.sin(a0) * ry, x1 = cx + Math.cos(a1) * rx, y1 = by + Math.sin(a1) * ry;
      const shade = k < N / 2 ? (k % 2 ? f1 : f3) : k % 2 ? f2 : f1;
      p.poly([[cx, top], [x0, y0], [(x0 + x1) / 2, Math.max(y0, y1) + 3], [x1, y1]], shade);
    }
    for (let k = 1; k < N; k++) { const a0 = Math.PI - (k / N) * Math.PI; p.L(cx, top + 3, cx + Math.cos(a0) * rx, by + Math.sin(a0) * ry, 1, 'rgba(20,6,10,0.6)'); }
    p.poly([[cx, top], [cx + rx, by], [cx + rx * 0.62, by + ry * 0.8]], 'rgba(10,2,6,0.35)');
    p.poly([[cx, top], [cx - rx, by], [cx - rx * 0.7, by + ry * 0.7]], 'rgba(255,210,220,0.10)'); // 왼쪽 빛
    // 문
    const dy = by + ry - 3, dt = by - 46 * K;
    p.poly([[cx, dt], [cx - 15 * K, dy], [cx + 15 * K, dy]], '#2a0612');
    p.poly([[cx, dt + 8 * K], [cx - 12 * K, dy], [cx + 12 * K, dy]], '#a8264a');
    p.poly([[cx, dt + 16 * K], [cx - 9 * K, dy], [cx + 9 * K, dy]], '#ff6a8e');
    p.E(cx, dy - 8 * K, 7 * K, 6 * K, '#ffc2d2'); p.E(cx, dy - 9 * K, 3 * K, 3 * K, '#fff4f6');
    p.E(cx - 6 * K, dy - 2 * K, 6 * K, 3 * K, '#d83a6a'); p.E(cx + 7 * K, dy - 1 * K, 5 * K, 3 * K, '#8a1a3e'); p.R(cx - 8 * K, dy - 4 * K, 4 * K, 1, '#ffd0de');
    for (const sd of [-1, 1]) {
      p.poly([[cx + sd * 2, dt - 2], [cx + sd * 17 * K, dy - 18 * K], [cx + sd * 18 * K, dy + 1], [cx + sd * 11 * K, dy]], sd < 0 ? f3 : f2);
      p.L(cx + sd * 6 * K, dt + 14 * K, cx + sd * 14 * K, dy - 14 * K, 1, sd < 0 ? f1 : f1); // 자락 주름
      p.L(cx + sd * 13 * K, dy - 20 * K, cx + sd * 18 * K, dy - 17 * K, 2.4, '#e8b84a'); p.E(cx + sd * 18 * K, dy - 15 * K, 2.6, 2.6, '#f8d86a'); p.R(cx + sd * 18 * K - 0.5, dy - 13 * K, 1, 6, '#e8b84a');
    }
    // 장식띠: 아래쪽 물결 술
    for (let k = 0; k <= 20; k++) {
      const a = Math.PI - (k / 20) * Math.PI, x = cx + Math.cos(a) * (rx - 1), y = by + Math.sin(a) * (ry - 1) - 14 * K;
      if (Math.abs(x - cx) < 15 * K && y > dt + 20) continue;
      p.E(x, y, 3.4, 2.8, '#2a0a14'); p.R(x - 0.5, y + 1, 1, 5, '#e8b84a'); p.R(x - 1, y + 6, 2, 2, '#f8d86a');
    }
    for (let k = 0; k <= 40; k++) { const a = Math.PI - (k / 40) * Math.PI, x = cx + Math.cos(a) * (rx - 1), y = by + Math.sin(a) * (ry - 1) - 16 * K; if (Math.abs(x - cx) < 15 * K && y > dt + 20) continue; p.R(x, y, 2, 2, '#c89a3a'); }
    // 천에 수놓은 하트 · 박쥐 날개 무늬
    for (const [hx, hy] of [[cx - 26 * K, by - 20 * K], [cx + 24 * K, by - 18 * K], [cx - 12 * K, by - 50 * K]] as [number, number][]) { p.E(hx - 1.6, hy, 2, 2, '#e8b84a'); p.E(hx + 1.6, hy, 2, 2, '#e8b84a'); p.poly([[hx - 3.4, hy + 0.6], [hx + 3.4, hy + 0.6], [hx, hy + 4.4]], '#e8b84a'); }
    // 꼭지
    p.E(cx, top + 4, 6, 3, '#c89a3a'); p.R(cx - 1, top - 8, 2, 10, '#8a6a2a');
    for (const sd of [-1, 1]) { p.L(cx, top - 5, cx + sd * 6, top - 11, 2.4, '#e8dcc8'); p.L(cx + sd * 6, top - 11, cx + sd * 5, top - 17, 1.8, '#f4ecdc'); }
    p.poly([[cx + 1, top - 8], [cx + 15, top - 4], [cx + 1, top]], f3);
    // 장대 등롱
    const lx = v % 3 === 0 ? cx - rx - 3 : cx + rx + 3, dir = lx < cx ? 1 : -1;
    p.L(lx, by + 8, lx, by - 74, 2.8, '#2a1a1e'); p.L(lx, by - 74, lx + dir * 10, by - 79, 2.2, '#2a1a1e');
    const hx = lx + dir * 10;
    p.L(hx, by - 79, hx, by - 70, 1, '#4a3a3e'); p.R(hx - 5, by - 70, 10, 2, '#3a2a2e'); p.R(hx - 4, by - 68, 8, 12, '#ff4a7a'); p.R(hx - 1, by - 67, 2, 9, '#ffd0de'); p.R(hx - 5, by - 56, 10, 2, '#3a2a2e'); p.R(hx, by - 54, 1, 5, '#c89a3a');
    // 문 앞 깔개 · 꽃잎
    p.poly([[cx - 18 * K, by + ry + 2], [cx + 18 * K, by + ry + 2], [cx + 12 * K, by + ry + 9], [cx - 24 * K, by + ry + 9]], '#5a1028');
    for (let k = 0; k < 9; k++) p.R(cx - 20 * K + k * 4.4 * K, by + ry + 5, 2, 2, k % 2 ? '#e8b84a' : '#a8264a');
    for (let k = 0; k < 12; k++) p.R(cx - 28 * K + r(k + 60) * 56 * K, by + ry + 10 + r(k + 70) * 8, 2, 1, k % 3 ? '#c8143a' : '#ff6a8a');
    p.finish([20, 6, 12]);
    for (let k = 0; k < 4; k++) p.E(cx + 28 * K + r(k + 80) * 6, top + 36 - k * 9, 2.4 + k, 1.6 + k * 0.5, `rgba(220,180,200,${0.3 - k * 0.06})`); // 향 연기
    out = { canvas: p.c, ax: 0.5, ay: (by + 3) / 168, glow: [0, -14], glowTint: 0x8a2a4a };
  } else if (kind === 'mattress') {
    // 22차 지옥호텔: 바깥 공터에 깔아 둔 낡은 매트리스 (얼룩·찢어진 솔기·삐져나온 짚). 층마다 때가 다르다
    // 281차: 두 칸 길이 (사람 하나가 누울 만큼) — o 0 = j 쪽 · 1 = i 쪽으로 길다. 머리맡엔 눌린 베개, 발치엔 가끔 해진 담요
    const p = pen(120, 60);
    const AX = 120, AY = 56;
    const P = (di: number, dj: number, z = 0): [number, number] => [AX + (di - dj) * 64, AY + (di + dj) * 32 - z * 2];
    const L0 = o === 1, len: [number, number] = [-0.42, 1.42], wid: [number, number] = [-0.38, 0.38];
    const [i0, i1] = L0 ? len : wid, [j0, j1] = L0 ? wid : len;
    /** 길이 u(0 머리 → 1 발) · 너비 w(-1 → 1)를 칸 좌표로 */
    const U = (u: number, w: number): [number, number] => { const l = len[0] + (len[1] - len[0]) * u, x = w * wid[1]; return L0 ? [l, x] : [x, l]; };
    const base = theme === 'market' ? '#8a5a50' : theme === 'swamp' ? '#6e7458' : '#8a8274';
    const top2 = theme === 'market' ? '#9a6a5e' : theme === 'swamp' ? '#7e8466' : '#9a9282';
    const side = theme === 'market' ? '#5a3430' : theme === 'swamp' ? '#465038' : '#5e584c';
    const side2 = theme === 'market' ? '#4a2a26' : theme === 'swamp' ? '#3a4230' : '#4e4840';
    const stain = theme === 'market' ? '#5a1a14' : theme === 'swamp' ? '#3e4a2a' : '#4a4036';
    const TH = 5;
    // 그림자 (땅에 번진 때)
    p.poly([P(i0 - 0.06, j0 - 0.02), P(i1 + 0.08, j0 - 0.02), P(i1 + 0.08, j1 + 0.08), P(i0 - 0.06, j1 + 0.08)], '#120c0a');
    // 옆면 둘 (보는 쪽: +i · +j)
    p.poly([P(i1, j0, 0), P(i1, j1, 0), P(i1, j1, TH), P(i1, j0, TH)], side);
    p.poly([P(i0, j1, 0), P(i1, j1, 0), P(i1, j1, TH), P(i0, j1, TH)], side2);
    // 윗면 · 테두리 솔기
    p.poly([P(i0, j0, TH), P(i1, j0, TH), P(i1, j1, TH), P(i0, j1, TH)], base);
    p.poly([P(i0 + 0.05, j0 + 0.05, TH), P(i1 - 0.05, j0 + 0.05, TH), P(i1 - 0.05, j1 - 0.05, TH), P(i0 + 0.05, j1 - 0.05, TH)], top2);
    p.poly([P(i0 + 0.09, j0 + 0.09, TH), P(i1 - 0.09, j0 + 0.09, TH), P(i1 - 0.09, j1 - 0.09, TH), P(i0 + 0.09, j1 - 0.09, TH)], base);
    // 옆면 위아래 솔기 선
    { const [x0, y0] = P(i1, j0, TH - 1), [x1, y1] = P(i1, j1, TH - 1); p.L(x0, y0, x1, y1, 1, side2); const [x2, y2] = P(i0, j1, TH - 1); p.L(x2, y2, x1, y1, 1, side); }
    // 누빈 자국 (격자 단추)
    for (let a = 1; a < 7; a++) for (let b2 = -1; b2 <= 1; b2 += 2) { const [di, dj] = U(a / 7, b2 * 0.45); const [x, y] = P(di, dj, TH); p.R(x - 1.5, y - 0.5, 3, 1.5, side); p.R(x - 0.5, y - 1, 1, 1, side2); }
    // 얼룩 (누운 몸 자리에 번진 땀 · 물 · 오래된 피)
    for (let k = 0; k < 4; k++) { const [di, dj] = U(0.2 + r(k + 1) * 0.65, (r(k + 5) - 0.5) * 1.3); const [x, y] = P(di, dj, TH); p.E(x, y, 7 + r(k + 9) * 10, 3 + r(k + 12) * 4, stain); if (r(k + 40) < 0.5) p.E(x + 2, y - 1, 3 + r(k + 44) * 4, 1.5, base); }
    // 머리맡 베개 (가운데가 눌렸다)
    { const pa = 0.03, pb = 0.2, w0 = -0.72, w1 = 0.72, PZ = TH + 3.2;
      const c0 = U(pa, w0), c1 = U(pa, w1), c2 = U(pb, w1), c3 = U(pb, w0);
      const pill = theme === 'swamp' ? '#a4a48a' : '#b0a28a', pill2 = theme === 'swamp' ? '#86866e' : '#8e826c';
      p.poly([P(c3[0], c3[1], TH), P(c2[0], c2[1], TH), P(c2[0], c2[1], PZ), P(c3[0], c3[1], PZ)], pill2);
      p.poly([P(c1[0], c1[1], TH), P(c2[0], c2[1], TH), P(c2[0], c2[1], PZ), P(c1[0], c1[1], PZ)], pill2);
      p.poly([P(c0[0], c0[1], PZ), P(c1[0], c1[1], PZ), P(c2[0], c2[1], PZ), P(c3[0], c3[1], PZ)], pill);
      const m = U((pa + pb) / 2, 0); const [mx, my] = P(m[0], m[1], PZ); p.E(mx, my, 9, 3, pill2); p.E(mx - 3, my + 2, 4, 1.5, stain); }
    // 발치의 해진 담요 (셋에 둘꼴)
    if (r(20) < 0.66) {
      const blk = [theme === 'market' ? '#5a2026' : '#3a3e52', theme === 'swamp' ? '#4a3a24' : '#6a2a1a', '#3a4a3a'][Math.floor(r(21) * 3)];
      const ua = 0.66 + r(22) * 0.08, ub = 0.97;
      const pts: [number, number][] = [];
      for (let k = 0; k <= 8; k++) { const w = -1.08 + (2.16 * k) / 8; const q = U(ua + Math.sin(k * 1.7 + r(23) * 6) * 0.015, w); pts.push(P(q[0], q[1], TH + 1.2 + (k % 2) * 0.8)); }
      for (let k = 8; k >= 0; k--) { const w = -1.08 + (2.16 * k) / 8; const q = U(ub, w); pts.push(P(q[0], q[1], TH + 0.6)); }
      p.poly(pts, blk);
      // 접힌 주름 · 바깥으로 늘어진 자락
      for (let k = 1; k < 4; k++) { const q = U(ua + 0.02 + k * 0.07, -0.9), q2 = U(ua + 0.02 + k * 0.07, 0.9); const [x0, y0] = P(q[0], q[1], TH + 1.4), [x1, y1] = P(q2[0], q2[1], TH + 1.4); p.L(x0, y0, x1, y1, 1, '#1a1210'); }
      const h0 = U(ua + 0.05, 1.08), h1 = U(ub - 0.02, 1.08); const [hx0, hy0] = P(h0[0], h0[1], TH), [hx1, hy1] = P(h1[0], h1[1], TH);
      p.poly([[hx0, hy0], [hx1, hy1], [hx1 + 1, hy1 + 9], [hx0 + 2, hy0 + 7]], blk);
      for (let k = 0; k < 5; k++) { const x = hx0 + ((hx1 - hx0) * k) / 4, y = hy0 + ((hy1 - hy0) * k) / 4; p.R(x, y + 7, 1, 2 + r(k + 30) * 3, blk); } // 올이 풀린 끝
    }
    // 찢어진 솔기에서 삐져나온 짚
    for (let k = 0; k < 6; k++) { const q = U(0.35 + r(k + 50) * 0.5, 1); const [x, y] = P(q[0] + (L0 ? 0 : 0.0), q[1], 2 + r(k + 55) * 3); p.L(x, y, x + 3 + r(k + 60) * 5, y + 1 - r(k + 65) * 5, 1, k % 2 ? '#c8a85a' : '#a8884a'); }
    // 바닥에 떨어진 지푸라기 · 병뚜껑
    for (let k = 0; k < 4; k++) { const [x, y] = P(i1 + 0.1 + r(k + 70) * 0.12, j0 + r(k + 74) * (j1 - j0), 0); p.R(x, y, 3, 1, '#a8884a'); }
    p.finish([18, 12, 10]);
    out = { canvas: p.c, ax: AX / 240, ay: AY / 120, flat: true };
  } else if (kind === 'stele') {
    // 285차 기록비: o 0 = 환생돌파비 (잿빛 화강암 · 위로 오르는 겹 화살 · 꼭대기에 흰 빛 한 점) · 1 = 지옥정벌비 (검은 현무암 · 아래로 감기는 나선 · 붉은 금)
    const p = pen(30, 56);
    const up = o !== 1;
    const face = up ? '#8e8a84' : '#2e2a2c', side = up ? '#6a665f' : '#1c191b', edge = up ? '#b4afa6' : '#4a4246', cut = up ? '#4a4640' : '#7a2a22';
    const cx = 30, by = 104, w = 15, top = 30;
    p.E(cx, by - 1, 24, 6, '#0e0a09'); // 그림자
    p.poly([[cx - w - 4, by - 4], [cx + w + 4, by - 4], [cx + w + 2, by - 12], [cx - w - 2, by - 12]], side); // 받침돌
    p.R(cx - w - 2, by - 14, (w + 2) * 2, 3, edge);
    p.poly([[cx + w, by - 14], [cx + w + 5, by - 18], [cx + w + 5, top + 6], [cx + w, top + 2]], side); // 옆면
    p.poly([[cx - w, by - 14], [cx + w, by - 14], [cx + w, top + 2], [cx + w - 4, top - 4], [cx - w + 4, top - 4], [cx - w, top + 2]], face); // 앞면 (모서리를 깎은 머리)
    p.L(cx - w, top + 2, cx - w + 4, top - 4, 1, edge); p.L(cx - w + 4, top - 4, cx + w - 4, top - 4, 1, edge); p.L(cx + w - 4, top - 4, cx + w, top + 2, 1, edge);
    for (let k = 0; k < 6; k++) p.R(cx - w + 4 + r(k + 1) * (w * 2 - 8), top + 30 + r(k + 7) * 38, 1 + Math.round(r(k + 13) * 2), 1, side); // 돌결
    // 새긴 줄 (글자 자리)
    for (let k = 0; k < 4; k++) p.R(cx - w + 5, top + 40 + k * 8, (w - 5) * 2 - (k % 2) * 6, 1, cut);
    if (up) {
      for (let k = 0; k < 3; k++) { const y = top + 26 - k * 7; p.L(cx - 7, y, cx, y - 6, 2, cut); p.L(cx, y - 6, cx + 7, y, 2, cut); } // 위로 겹친 화살
      p.E(cx, top + 4, 3, 3, '#f4efe2'); p.E(cx, top + 4, 1.5, 1.5, '#ffffff'); // 꼭대기의 흰 빛
    } else {
      let a = 0, rr = 9; let px0 = cx + rr, py0 = top + 18;
      for (let k = 0; k < 26; k++) { a += 0.55; rr *= 0.93; const x = cx + Math.cos(a) * rr, y = top + 18 + Math.sin(a) * rr * 0.9; p.L(px0, py0, x, y, 1.6, cut); px0 = x; py0 = y; } // 아래로 감기는 나선
      for (let k = 0; k < 3; k++) { const x0 = cx - w + 3 + r(k + 30) * (w * 2 - 6); p.L(x0, by - 16, x0 + (r(k + 33) - 0.5) * 8, by - 30 - r(k + 36) * 16, 1, '#a83a2a'); } // 붉은 금
    }
    p.finish([12, 9, 8]);
    out = { canvas: p.c, ax: 0.5, ay: by / 112, ...(up ? { glow: [0, -36] as [number, number], glowTint: 0xfff4d8, glowScale: 0.35 } : { glow: [0, -20] as [number, number], glowTint: 0xa8302a, glowScale: 0.3 }) };
  } else if (kind === 'junk') {
    // 시장 쓰레기 더미: 부서진 궤짝·자루·깨진 항아리·누더기·뼈다귀, 파리 (깊은 층일수록 더 썩었다)
    const p = pen(40, 34);
    p.E(40, 60, 34, 8, theme === 'market' ? '#2a0806' : theme === 'swamp' ? '#1e2214' : '#1a1614');
    const crate = (x: number, y: number, w: number, h: number) => { p.R(x, y, w, h, '#6a4a2a'); p.R(x, y, w, 2, '#8a6a42'); p.R(x + w - 3, y, 3, h, '#4a321c'); for (let k = 4; k < h; k += 6) p.R(x, y + k, w, 1, '#3a2614'); };
    if (r(1) < 0.7) crate(14 + r(2) * 10, 26, 22, 18);
    if (r(3) < 0.6) crate(40 + r(4) * 8, 34, 16, 14);
    p.E(30 + r(5) * 20, 48, 12, 8, '#7a6a4a'); p.E(28 + r(5) * 20, 44, 6, 3, '#9a8a62'); p.R(26 + r(5) * 20, 38, 6, 3, '#4a3a22'); // 자루
    for (let k = 0; k < 3; k++) { const x = 16 + r(10 + k) * 48, y = 46 + r(13 + k) * 10; p.E(x, y, 4, 3, k % 2 ? '#8a4a2a' : '#6a3a22'); p.R(x - 1, y - 4, 2, 2, '#4a2a18'); }
    for (let k = 0; k < 4; k++) { const x = 10 + r(20 + k) * 58, y = 48 + r(24 + k) * 10; p.R(x, y, 8, 3, ['#4a443c', '#5a1a14', '#3a4a3a', '#5a4a3a'][k]); }
    if (r(30) < 0.6) bone(p, 18 + r(31) * 20, 54, 34 + r(32) * 20, 52, 2.4);
    if (r(33) < 0.4) skull(p, 50 + r(34) * 16, 50, 0.9, 1);
    if (theme === 'swamp') for (let k = 0; k < 6; k++) p.R(12 + r(40 + k) * 56, 50 + r(46 + k) * 10, 4, 2, '#3e5a24');
    p.finish();
    for (let k = 0; k < 6; k++) p.R(14 + r(60 + k) * 52, 10 + r(66 + k) * 30, 1, 1, '#0a0606'); // 파리
    out = { canvas: p.c, ax: 0.5, ay: 60 / 68 };
  } else if (kind === 'reeds') {
    // 늪 갈대 덤불: 물 위로 솟은 누런 줄기와 부들
    const p = pen(26, 44);
    for (let k = 0; k < 11; k++) {
      const x0 = 12 + r(k) * 28, lean = (r(k + 20) - 0.5) * 14, h = 34 + r(k + 40) * 44;
      p.L(x0, 84, x0 + lean, 84 - h, 1.6, k % 3 ? '#8a8a4a' : '#6a6a34');
      if (k % 4 === 0) { p.R(x0 + lean - 1.5, 84 - h - 2, 3, 9, '#5a3a1e'); }
    }
    p.E(26, 85, 18, 3, '#2a3018');
    p.finish([20, 22, 10]);
    out = { canvas: p.c, ax: 0.5, ay: 84 / 88 };
  } else if (kind === 'bonfire') {
    // 1층 마을 한가운데 모닥불: 엇갈린 통나무, 높은 불길, 둘레의 돌
    const p = pen(60, 76);
    const cx = 60, by = 140;
    p.E(cx, by + 4, 50, 10, '#120a08');
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; p.E(cx + Math.cos(a) * 42, by + Math.sin(a) * 9, 7, 4.5, k % 2 ? '#4a4440' : '#5e5852'); }
    for (const [a, b] of [[-34, 30], [30, -32], [-6, 8]]) p.L(cx + a, by + 2, cx + b, by - 16, 7, '#3a2416');
    const fl = ['#fff0b0', '#ffd06a', '#ffa02a', '#f06a1a', '#b8321a'];
    for (let k = 0; k < 90; k++) { const x = cx - 30 + r(k) * 60, d = Math.abs(x - cx) / 32, h = (14 + r(k + 200) * 70) * (1 - d * d); p.R(x, by - 10 - h, 3, h, fl[Math.min(4, Math.floor((r(k + 400) * 0.6 + d * 0.7) * 5))]); }
    p.E(cx, by - 30, 10, 22, '#fff0b0');
    p.finish([30, 10, 6]);
    for (let k = 0; k < 14; k++) p.R(cx - 30 + r(k + 600) * 60, 10 + r(k + 700) * 50, 2, 2, '#ffb04a');
    out = { canvas: p.c, ax: 0.5, ay: 72 / 76, glow: [0, -36], glowTint: 0xff8a3a };
  } else if (kind === 'lantern') {
    if (theme === 'swamp') {
      // 늪: 굽은 장대에 매단 도깨비불 등
      const p = pen(32, 92);
      p.E(20, 180, 12, 3, '#120e0a');
      p.L(18, 180, 20, 30, 4, '#2e2a1c'); p.L(20, 30, 40, 22, 3, '#2e2a1c');
      p.L(40, 22, 40, 40, 1, '#5a5440');
      p.R(33, 40, 15, 3, '#3a3426'); p.R(34, 43, 13, 18, '#22281a'); p.R(36, 45, 9, 14, '#b8e05a'); p.R(38, 47, 5, 8, '#eaffb0'); p.R(33, 61, 15, 3, '#3a3426');
      for (let k = 0; k < 3; k++) skull(p, 12 + k * 0, 70 + k * 20, 0.6 + k * 0.08, 1); // 장대에 묶은 작은 해골들
      p.finish();
      out = { canvas: p.c, ax: 20 / 64, ay: 90 / 92, glow: [10, -64], glowTint: 0xa8f05a };
    } else if (theme === 'market') {
      // 시장: 붉은 종이 등롱 두 개를 단 장대
      const p = pen(36, 96);
      p.E(36, 188, 14, 3, '#120a08');
      p.R(33, 26, 6, 162, '#3a1a12'); p.R(33, 26, 2, 162, '#5a2a1e'); p.R(14, 24, 44, 5, '#3a1a12');
      for (const lx of [18, 54]) { p.L(lx, 29, lx, 40, 1, '#2a1a12'); p.E(lx, 54, 10, 14, '#a8140e'); p.E(lx - 3, 50, 5, 9, '#e0301e'); p.R(lx - 6, 39, 12, 3, '#2a1a12'); p.R(lx - 6, 66, 12, 3, '#2a1a12'); p.R(lx, 69, 1, 8, '#d8a83a'); for (let y = 44; y < 66; y += 5) p.R(lx - 9, y, 18, 1, '#7a0e0a'); }
      p.finish();
      out = { canvas: p.c, ax: 0.5, ay: 94 / 96, glow: [0, -70], glowTint: 0xff3a2a };
    } else if (theme === 'mask') {
      // 43차 5층: 검은 장대에 매단 흰 종이 등 — 등마다 붉게 그린 웃는 얼굴 (빛은 희고 차갑다)
      const p = pen(28, 96);
      p.E(28, 188, 12, 3, '#0e0c10');
      p.R(26, 30, 4, 158, '#141216'); p.R(26, 30, 1, 158, '#2a2630'); p.R(16, 28, 24, 3, '#141216');
      p.L(36, 31, 36, 40, 1, '#2a2630');
      p.E(36, 56, 11, 15, '#e8e4f0'); p.E(33, 52, 6, 10, '#ffffff');
      for (let y = 46; y < 68; y += 5) p.R(26, y, 20, 1, '#c8c0d8');
      p.R(32, 52, 2, 2, '#1a1418'); p.R(39, 52, 2, 2, '#1a1418');
      for (let k = 0; k < 7; k++) p.R(31 + k, 59 + Math.round(Math.abs(k - 3) * -0.6 + 2), 1, 1, '#b8283a');
      p.R(30, 40, 12, 3, '#141216'); p.R(30, 70, 12, 3, '#141216'); p.R(36, 73, 1, 8, '#b8283a');
      p.finish([8, 6, 10]);
      out = { canvas: p.c, ax: 28 / 56, ay: 94 / 96, glow: [8, -70], glowTint: 0xd8d0ff };
    } else {
      out = { canvas: document.createElement('canvas'), ax: 0.5, ay: 1 };
    }
  } else if (kind === 'maskpost') {
    // 43차 5층: 가면을 줄줄이 건 나무 기둥 — 가로대에서 끈으로 늘어진 가면 다섯 (웃는 · 우는 · 금빛 · 붉은 · 표정 없는)
    const p = pen(40, 72);
    p.E(40, 140, 16, 4, '#0e0c10');
    p.R(37, 20, 6, 120, '#4a3a2e'); p.R(37, 20, 2, 120, '#6a5644'); p.R(12, 22, 56, 5, '#3a2e24'); p.R(12, 22, 56, 1, '#5a4a3a');
    const cols = ['#f2eee6', '#e8c860', '#b8283a', '#f2eee6', '#2a2430'];
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 12, y = 40 + ((k + o) % 3) * 9, col = cols[(k + v) % 5];
      p.L(x, 27, x, y - 8, 1, '#8a8070');
      p.E(x, y, 5, 7, col); p.E(x - 1, y - 2, 3, 4, col === '#2a2430' ? '#3a3440' : '#ffffff');
      const eye = col === '#2a2430' ? '#e8e4dc' : '#141014';
      p.R(x - 3, y - 2, 2, 1, eye); p.R(x + 1, y - 2, 2, 1, eye);
      const mood = (k + v + o) % 3;
      if (mood === 0) { p.R(x - 2, y + 3, 5, 1, eye); p.R(x - 3, y + 2, 1, 1, eye); p.R(x + 3, y + 2, 1, 1, eye); }
      else if (mood === 1) { p.R(x - 2, y + 2, 5, 1, eye); p.R(x - 3, y + 3, 1, 1, eye); p.R(x + 3, y + 3, 1, 1, eye); p.R(x - 2, y, 1, 3, '#7ab8e8'); }
      else p.R(x - 1, y + 3, 3, 1, eye);
    }
    p.finish([10, 8, 12]);
    out = { canvas: p.c, ax: 0.5, ay: 140 / 144 };
  } else if (kind === 'mirrorpost' || kind === 'bigmirror') {
    // 59차 6층: 사람 키만 한 거울 (쇠 받침 · 은박 유리 · 가끔 금이 갔다) — bigmirror는 거울 속 인간이 서는 두 배 큰 거울 (금테 장식)
    const big = kind === 'bigmirror';
    const Wd = big ? 70 : 40, Ht = big ? 140 : 80;
    const p = pen(Wd, Ht);
    const cx = Wd, base = Ht * 2 - 6, h = big ? 230 : 120, w = big ? 46 : 24;
    p.E(cx, base, w + 10, 6, '#14161c');
    // 받침: 두 다리
    p.L(cx - w * 0.7, base, cx - w * 0.45, base - 30, 4, '#3a3e46'); p.L(cx + w * 0.7, base, cx + w * 0.45, base - 30, 4, '#2a2e34');
    const top = base - h, mid = base - 30 - (h - 30) / 2, ry = (h - 30) / 2;
    p.E(cx, mid, w + (big ? 8 : 4), ry + (big ? 8 : 4), big ? '#a88a3a' : '#5a5e66'); // 테
    p.E(cx, mid, w + (big ? 4 : 2), ry + (big ? 4 : 2), big ? '#d8b860' : '#8a8e96');
    p.E(cx, mid, w, ry, '#7a8494'); // 유리
    p.E(cx - w * 0.15, mid - ry * 0.1, w * 0.85, ry * 0.9, '#9aa4b4');
    p.E(cx - w * 0.3, mid - ry * 0.3, w * 0.45, ry * 0.5, '#c8d2e0');
    p.L(cx - w * 0.55, mid - ry * 0.2, cx - w * 0.1, mid - ry * 0.75, 3, '#eef4ff'); p.L(cx - w * 0.35, mid + ry * 0.15, cx + w * 0.05, mid - ry * 0.4, 2, '#e0e8f4');
    // 95차: 거울 속 사람 그림자는 지웠다 (그냥 거울) · 금은 테 가장자리에서 안으로 뻗은 가는 금 두세 줄 (한 점에서 사방으로 뻗어 벌레처럼 보이던 것)
    p.E(cx + w * 0.42, mid + ry * 0.4, w * 0.3, ry * 0.32, 'rgba(70,80,98,0.35)'); // 아래쪽이 조금 어둡게 비친 땅
    if (big || (v + o) % 2 === 0) {
      const a0 = (r(3) < 0.5 ? -0.6 : 2.4) + r(4) * 0.5, ox = cx + Math.cos(a0) * w * 0.94, oy = mid + Math.sin(a0) * ry * 0.94;
      for (let q = 0; q < (big ? 3 : 2); q++) {
        let x = ox, y = oy; const dir = a0 + Math.PI + (r(10 + q) - 0.5) * 1.1, n = 4 + Math.floor(r(20 + q) * 3);
        for (let s2 = 0; s2 < n; s2++) { const l = (0.1 + r(30 + q * 7 + s2) * 0.12) * w, dd = dir + (r(50 + q * 7 + s2) - 0.5) * 0.9; const nx = x + Math.cos(dd) * l, ny = y + Math.sin(dd) * l * 1.3; p.L(x + 1, y + 1, nx + 1, ny + 1, 1, '#4a5262'); p.L(x, y, nx, ny, 1, '#f4f8ff'); x = nx; y = ny; }
      }
    }
    if (big) { // 금테 장식: 꼭대기 왕관 꼴 · 양옆 소용돌이
      p.poly([[cx - 22, top + 12], [cx - 12, top - 4], [cx, top + 6], [cx + 12, top - 4], [cx + 22, top + 12]], '#d8b860'); p.E(cx, top + 2, 4, 4, '#ff4a6a');
      for (const sx of [-1, 1]) { p.E(cx + sx * (w + 10), mid, 6, 10, '#a88a3a'); p.E(cx + sx * (w + 10), mid, 3, 6, '#d8b860'); }
    }
    p.finish([16, 18, 24]);
    out = { canvas: p.c, ax: 0.5, ay: base / (Ht * 2), glow: big ? [0, -h / 4] : undefined, glowTint: 0xc8e0ff };
  } else if (kind === 'clocksculpt') {
    // 95차 9층 멈춘 시간의 도시: 시계 조형물 여덟 가지 (v) — 괘종시계 · 멈춘 모래시계 · 해시계 · 녹아내린 시계 · 반쯤 묻힌 회중시계 · 혼천의 · 쌍종 자명종 · 뻐꾸기 시계탑
    const kindN = v % 8, p = pen(72, 120), cx = 72, base = 234, g = p.g;
    const GD = '#a8823a', GDL = '#e8c870', GDD = '#6a4e22', WD = '#3a2416', WDL = '#5a3a22', WDD = '#22140c', FACE = '#ece2c8';
    p.E(cx, base, 44, 10, 'rgba(10,8,6,0.55)');
    const dial = (x: number, y: number, rr: number, hrs = r(1), mins = r(2), ry = rr) => {
      p.E(x, y, rr + 3, ry + 3, GDD); p.E(x, y, rr + 1.5, ry + 1.5, GD); p.E(x, y, rr, ry, FACE); p.E(x - rr * 0.25, y - ry * 0.25, rr * 0.55, ry * 0.55, '#f6f0e0');
      for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI * 2; p.R(x + Math.sin(a) * rr * 0.8, y - Math.cos(a) * ry * 0.8, q % 3 ? 1 : 2, q % 3 ? 1 : 2, '#2a2018'); }
      const ah = hrs * Math.PI * 2, am = mins * Math.PI * 2;
      p.L(x, y, x + Math.sin(ah) * rr * 0.5, y - Math.cos(ah) * ry * 0.5, Math.max(2, rr * 0.12), '#1a1410'); p.L(x, y, x + Math.sin(am) * rr * 0.75, y - Math.cos(am) * ry * 0.75, Math.max(1, rr * 0.07), '#1a1410'); p.E(x, y, 2, 2, '#8a2a24');
    };
    if (kindN === 0) { // 괘종시계: 받침 · 몸통(진자 창) · 머리(시계판 · 둥근 지붕 · 꼭지)
      const w2 = 22, top = base - 190;
      p.R(cx - w2 - 4, base - 16, w2 * 2 + 8, 14, WDD); p.R(cx - w2 - 4, base - 16, w2 * 2 + 8, 3, WDL);
      p.R(cx - w2, base - 130, w2 * 2, 116, WD); p.R(cx - w2, base - 130, 5, 116, WDL); p.R(cx + w2 - 6, base - 130, 6, 116, WDD);
      p.R(cx - 12, base - 116, 24, 84, '#140c08'); p.R(cx - 11, base - 115, 22, 2, '#6a4a2e');
      const sw = (r(3) - 0.5) * 0.4; p.L(cx, base - 112, cx + Math.sin(sw) * 54, base - 112 + Math.cos(sw) * 54, 2, GD); p.E(cx + Math.sin(sw) * 58, base - 112 + Math.cos(sw) * 58, 9, 9, GD); p.E(cx - 2 + Math.sin(sw) * 58, base - 114 + Math.cos(sw) * 58, 4, 4, GDL);
      p.R(cx - 12, base - 116, 24, 84, 'rgba(200,220,240,0.12)'); p.L(cx - 8, base - 110, cx - 2, base - 40, 1, 'rgba(230,240,255,0.45)');
      p.R(cx - w2 - 4, base - 178, w2 * 2 + 8, 50, WD); p.R(cx - w2 - 4, base - 178, w2 * 2 + 8, 3, WDL); p.R(cx + w2 - 2, base - 178, 6, 50, WDD);
      dial(cx, base - 154, 18);
      g.fillStyle = WD; g.beginPath(); g.moveTo(cx - w2 - 6, base - 178); g.quadraticCurveTo(cx, top - 14, cx + w2 + 6, base - 178); g.closePath(); g.fill();
      for (const sx of [-1, 0, 1]) { p.R(cx + sx * (w2 + 2) - 2, base - 186 - (sx ? 0 : 14), 4, 8, GD); p.E(cx + sx * (w2 + 2), base - 188 - (sx ? 0 : 14), 3, 3, GDL); }
    } else if (kindN === 1) { // 멈춘 모래시계: 위아래 나무판 · 기둥 셋 · 유리 · 떨어지다 허공에 멈춘 모래
      const tY = base - 170, bY = base - 10, nY = (tY + bY) / 2;
      p.E(cx, bY, 46, 14, WDD); p.E(cx, bY - 6, 46, 14, WD); p.E(cx, bY - 8, 42, 11, WDL);
      g.fillStyle = 'rgba(190,210,230,0.55)'; g.beginPath(); g.moveTo(cx - 36, tY + 8); g.quadraticCurveTo(cx - 34, nY - 20, cx - 4, nY); g.quadraticCurveTo(cx - 34, nY + 20, cx - 36, bY - 10); g.lineTo(cx + 36, bY - 10); g.quadraticCurveTo(cx + 34, nY + 20, cx + 4, nY); g.quadraticCurveTo(cx + 34, nY - 20, cx + 36, tY + 8); g.closePath(); g.fill();
      g.fillStyle = '#c8a060'; g.beginPath(); g.moveTo(cx - 30, tY + 34); g.quadraticCurveTo(cx - 26, nY - 16, cx - 3, nY - 1); g.lineTo(cx + 3, nY - 1); g.quadraticCurveTo(cx + 26, nY - 16, cx + 30, tY + 34); g.quadraticCurveTo(cx, tY + 40, cx - 30, tY + 34); g.fill();
      g.fillStyle = '#b88a4a'; g.beginPath(); g.moveTo(cx - 34, bY - 12); g.quadraticCurveTo(cx, bY - 44, cx + 34, bY - 12); g.closePath(); g.fill();
      for (let q = 0; q < 9; q++) p.R(cx - 1 + (q % 2), nY + 4 + q * 5, 2, 2, '#d8b070'); // 허공에 멈춘 모래 알갱이
      p.L(cx - 22, tY + 16, cx - 12, nY - 16, 2, 'rgba(255,255,255,0.6)'); p.L(cx - 22, bY - 22, cx - 14, nY + 18, 2, 'rgba(255,255,255,0.45)');
      for (const x of [cx - 40, cx + 40, cx + 2]) { p.R(x - 3, tY, 6, bY - tY - 6, x === cx + 2 ? WDD : WD); p.R(x - 3, tY, 2, bY - tY - 6, WDL); for (let y = tY + 20; y < bY - 10; y += 30) p.E(x, y, 5, 3, GD); }
      p.E(cx, tY, 46, 14, WD); p.E(cx, tY - 4, 46, 14, WDL); p.E(cx, tY - 6, 40, 10, '#6a4a2e'); p.E(cx, tY - 8, 6, 3, GD);
    } else if (kindN === 2) { // 해시계: 돌 기둥 · 둥근 판 · 놋쇠 바늘 (그림자는 엉뚱한 시각을 가리킨다)
      p.R(cx - 26, base - 14, 52, 12, '#4a4640'); p.R(cx - 26, base - 14, 52, 3, '#6a665e');
      p.R(cx - 14, base - 74, 28, 62, '#5a564e'); p.R(cx - 14, base - 74, 6, 62, '#7a766c'); p.R(cx + 8, base - 74, 6, 62, '#3a3832');
      for (let y = base - 66; y < base - 18; y += 12) p.R(cx - 14, y, 28, 1, '#46423c');
      p.E(cx, base - 80, 50, 20, '#3a3832'); p.E(cx, base - 84, 50, 20, '#6a665e'); p.E(cx, base - 86, 44, 17, '#8a857a');
      for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI * 2; p.L(cx + Math.cos(a) * 32, base - 86 + Math.sin(a) * 12, cx + Math.cos(a) * 40, base - 86 + Math.sin(a) * 15, 1.5, '#3a3832'); }
      p.L(cx, base - 86, cx + 34, base - 80, 3, 'rgba(20,16,12,0.55)'); // 그림자
      p.poly([[cx - 2, base - 86], [cx + 2, base - 86], [cx + 2, base - 124], [cx - 18, base - 88]], GD); p.poly([[cx, base - 86], [cx + 2, base - 86], [cx + 2, base - 124]], GDD);
    } else if (kindN === 3) { // 녹아내린 시계: 죽은 나무 그루터기와 가지 · 늘어진 시계판
      p.L(cx + 6, base - 4, cx + 2, base - 90, 18, '#2a2018', 12); p.L(cx + 3, base - 60, cx + 34, base - 110, 6, '#2a2018', 3); p.L(cx + 2, base - 88, cx - 26, base - 120, 5, '#2a2018', 2);
      p.L(cx + 1, base - 4, cx - 2, base - 88, 4, '#4a3a2a');
      g.fillStyle = GDD; g.beginPath(); g.moveTo(cx - 34, base - 104); g.quadraticCurveTo(cx - 2, base - 126, cx + 30, base - 108); g.quadraticCurveTo(cx + 38, base - 92, cx + 22, base - 72); g.quadraticCurveTo(cx + 18, base - 54, cx + 12, base - 46); g.quadraticCurveTo(cx + 4, base - 58, cx + 2, base - 80); g.quadraticCurveTo(cx - 20, base - 84, cx - 34, base - 104); g.fill();
      g.fillStyle = FACE; g.beginPath(); g.moveTo(cx - 30, base - 104); g.quadraticCurveTo(cx - 2, base - 122, cx + 27, base - 106); g.quadraticCurveTo(cx + 33, base - 92, cx + 19, base - 74); g.quadraticCurveTo(cx + 15, base - 58, cx + 12, base - 52); g.quadraticCurveTo(cx + 7, base - 62, cx + 5, base - 82); g.quadraticCurveTo(cx - 18, base - 88, cx - 30, base - 104); g.fill();
      for (let q = 0; q < 8; q++) p.R(cx - 20 + q * 6, base - 110 + Math.sin(q * 0.7) * 5 + q * 1.4, 1, 2, '#2a2018');
      p.L(cx - 2, base - 100, cx - 14, base - 106, 2, '#1a1410'); p.L(cx - 2, base - 100, cx + 16, base - 92, 1, '#1a1410'); p.E(cx - 2, base - 100, 2, 2, '#8a2a24');
      p.E(cx + 12, base - 48, 2, 3, FACE); // 흘러내린 끝
    } else if (kindN === 4) { // 반쯤 묻힌 회중시계: 비스듬히 박힌 거대한 시계 · 꼭지와 고리 · 땅 위로 늘어진 사슬
      p.E(cx, base - 6, 60, 14, '#3a342c');
      const tx = cx - 4, ty = base - 60;
      g.save(); g.beginPath(); g.rect(0, 0, 200, base - 10); g.clip();
      g.fillStyle = GDD; g.beginPath(); g.ellipse(tx + 4, ty + 2, 52, 50, -0.25, 0, Math.PI * 2); g.fill();
      g.fillStyle = GD; g.beginPath(); g.ellipse(tx, ty, 50, 48, -0.25, 0, Math.PI * 2); g.fill();
      g.fillStyle = FACE; g.beginPath(); g.ellipse(tx, ty, 42, 40, -0.25, 0, Math.PI * 2); g.fill();
      for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI * 2 - 0.25; p.R(tx + Math.sin(a) * 34, ty - Math.cos(a) * 32, 2, 2, '#2a2018'); }
      p.L(tx, ty, tx - 14, ty - 20, 3, '#1a1410'); p.L(tx, ty, tx + 26, ty - 8, 2, '#1a1410'); p.E(tx, ty, 3, 3, '#8a2a24');
      p.L(tx - 30, ty - 10, tx - 4, ty - 36, 2, 'rgba(255,255,255,0.55)');
      g.restore();
      p.E(cx, base - 8, 58, 9, '#4a4238'); p.E(cx - 10, base - 10, 30, 4, '#5a5246'); // 덮은 흙
      const kx = tx + 16, ky = ty - 50; p.R(kx - 6, ky - 2, 12, 10, GD); p.R(kx - 4, ky - 6, 8, 5, GDL); g.strokeStyle = GD; g.lineWidth = 4; g.beginPath(); g.ellipse(kx, ky - 14, 10, 9, 0.2, 0, Math.PI * 2); g.stroke();
      let lx = kx + 8, ly = ky - 12; for (let q = 0; q < 12; q++) { const nx = lx + 6, ny = ly + 9 - q * 0.2; p.E(nx, Math.min(ny, base - 4), 3, 2, q % 2 ? GD : GDD); lx = nx; ly = Math.min(ny, base - 4); }
    } else if (kindN === 5) { // 혼천의: 돌 기둥 위 놋쇠 고리 셋 · 가운데 축과 작은 구슬
      p.R(cx - 18, base - 14, 36, 12, '#4a4640'); p.R(cx - 8, base - 92, 16, 80, '#5a564e'); p.R(cx - 8, base - 92, 4, 80, '#7a766c'); p.E(cx, base - 94, 16, 6, '#6a665e');
      const oy = base - 150;
      g.lineWidth = 4; for (const [rx2, ry2, rot, col] of [[48, 48, 0, GDD], [48, 16, -0.4, GD], [16, 48, 0.3, GD], [48, 24, 0.6, GDL]] as const) { g.strokeStyle = col; g.beginPath(); g.ellipse(cx, oy, rx2, ry2, rot, 0, Math.PI * 2); g.stroke(); }
      p.L(cx - 30, oy + 40, cx + 30, oy - 40, 3, GDD); p.E(cx, oy, 9, 9, '#3a5a8a'); p.E(cx - 2, oy - 2, 4, 4, '#8ab0e0');
      p.L(cx, base - 94, cx, oy + 48, 4, GDD);
    } else if (kindN === 6) { // 쌍종 자명종: 기울어진 둥근 몸 · 위 두 종과 망치 · 다리 둘 · 시계판
      const ox = cx, oy = base - 70, tilt = (r(4) - 0.5) * 0.3;
      for (const sx of [-1, 1]) p.L(ox + sx * 22, oy + 34, ox + sx * 30, base - 4, 5, GDD);
      g.save(); g.translate(ox, oy); g.rotate(tilt);
      for (const sx of [-1, 1]) { g.fillStyle = GDD; g.beginPath(); g.ellipse(sx * 26, -50, 18, 16, 0, Math.PI, Math.PI * 2); g.fill(); g.fillStyle = GD; g.beginPath(); g.ellipse(sx * 26, -51, 16, 14, 0, Math.PI, Math.PI * 2); g.fill(); g.fillStyle = GDL; g.fillRect(sx * 26 - 8, -60, 4, 3); }
      g.fillStyle = GDD; g.fillRect(-2, -70, 4, 22); g.fillRect(-8, -72, 16, 4);
      g.fillStyle = '#5a1a14'; g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a2a1e'; g.beginPath(); g.arc(-3, -3, 42, 0, Math.PI * 2); g.fill();
      g.restore();
      dial(ox + Math.sin(tilt) * 2, oy, 34, r(5), r(6));
    } else { // 뻐꾸기 시계탑: 나무 기둥 위 작은 집 · 시계판 · 반쯤 나온 뻐꾸기 · 솔방울 추 둘
      p.R(cx - 5, base - 120, 10, 118, WDD); p.R(cx - 5, base - 120, 3, 118, WD);
      const hy = base - 200;
      p.R(cx - 36, hy, 72, 70, WD); p.R(cx - 36, hy, 72, 3, WDL); p.R(cx + 30, hy, 6, 70, WDD);
      g.fillStyle = '#2a1a10'; g.beginPath(); g.moveTo(cx - 46, hy + 2); g.lineTo(cx, hy - 34); g.lineTo(cx + 46, hy + 2); g.closePath(); g.fill();
      g.fillStyle = '#4a2e1c'; g.beginPath(); g.moveTo(cx - 40, hy); g.lineTo(cx, hy - 30); g.lineTo(cx + 40, hy); g.closePath(); g.fill();
      for (let q = 0; q < 7; q++) p.L(cx - 38 + q * 12, hy - 2 + Math.abs(q - 3) * -0, cx - 38 + q * 12 + 4, hy + 6, 2, '#6a4a2e');
      p.R(cx - 8, hy - 22, 16, 14, '#140c08'); p.E(cx - 2, hy - 15, 7, 5, '#c8b070'); p.poly([[cx + 4, hy - 16], [cx + 12, hy - 14], [cx + 4, hy - 12]], '#d89a3a'); p.R(cx - 4, hy - 17, 2, 2, '#1a1410');
      dial(cx, hy + 34, 20);
      for (const sx of [-1, 1]) { p.L(cx + sx * 18, hy + 70, cx + sx * 18, hy + 70 + 30 + (sx > 0 ? 12 : 0), 1, GDD); p.E(cx + sx * 18, hy + 112 + (sx > 0 ? 12 : 0), 6, 11, '#4a3020'); for (let y = 0; y < 3; y++) p.R(cx + sx * 18 - 4, hy + 105 + y * 6 + (sx > 0 ? 12 : 0), 8, 1, '#2a1a10'); }
    }
    p.finish([12, 10, 8]);
    out = { canvas: p.c, ax: 0.5, ay: base / 240 };
  } else if (kind === 'streetclock') {
    // 60차 9층 가로시계: 쇠기둥 위 둥근 시계 두 면 (o = 시각 · 앞면 · 뒷면이 서로 다르다). 바늘은 움직이지 않는다
    const p = pen(34, 96);
    const cx = 34, base = 186;
    p.E(cx, base, 14, 4, '#18181c');
    p.R(cx - 8, base - 12, 16, 12, '#2a2a2e'); p.R(cx - 8, base - 12, 16, 2, '#4a4a50');
    p.R(cx - 3, base - 140, 6, 130, '#2e2e34'); p.R(cx - 3, base - 140, 2, 130, '#5a5a62');
    for (const y of [base - 40, base - 90]) p.R(cx - 5, y, 10, 4, '#6a5a3a');
    const cy = base - 160;
    p.E(cx, cy, 22, 22, '#6a5a3a'); p.E(cx, cy, 20, 20, '#8a7240'); p.E(cx, cy, 17, 17, '#e8e2d0'); p.E(cx - 3, cy - 3, 11, 11, '#f4f0e6');
    for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI * 2, rr = q % 3 ? 14 : 13; p.R(cx + Math.sin(a) * rr, cy - Math.cos(a) * rr, q % 3 ? 1 : 2, q % 3 ? 1 : 2, '#2a2a2c'); }
    const ah = ((o * 37 + v * 11) % 12) / 12 * Math.PI * 2, am = ((o * 53 + v * 7) % 60) / 60 * Math.PI * 2;
    p.L(cx, cy, cx + Math.sin(ah) * 8, cy - Math.cos(ah) * 8, 2.4, '#1a1a1c'); p.L(cx, cy, cx + Math.sin(am) * 12, cy - Math.cos(am) * 12, 1.2, '#1a1a1c'); p.E(cx, cy, 2, 2, '#8a2a24');
    p.poly([[cx - 6, cy - 22], [cx + 6, cy - 22], [cx, cy - 30]], '#8a7240');
    if (v % 3 === 0) p.L(cx - 10, cy - 12, cx + 6, cy + 10, 1, '#6a6660'); // 금 간 유리
    p.finish([12, 12, 14]);
    out = { canvas: p.c, ax: 0.5, ay: base / 192 };
  } else if (kind === 'pgate') {
    // 59차 7층 감옥문: 다리 한가운데를 가로막는 쇠창살 문 (o = 1: 동서로 놓인 다리 → 남북으로 선 문 · 0: 그 반대). 가운데 큼직한 자물통
    const p = pen(70, 80);
    const cx = 70, cy = 160 - 44;
    const P = (u: number, w: number, z: number): [number, number] => [cx + (u - w) * 64, cy - 32 + (u + w) * 32 - z];
    const a = o === 1 ? P(0.5, 0, 0) : P(0, 0.5, 0), b = o === 1 ? P(0.5, 1, 0) : P(1, 0.5, 0);
    const H = 96;
    p.E(cx, cy + 4, 50, 14, 'rgba(6,8,10,0.5)');
    for (let q = 0; q <= 7; q++) { const t = q / 7, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; p.L(x, y, x, y - H, q === 0 || q === 7 ? 6 : 3, q === 0 || q === 7 ? '#2a2c30' : '#4a4e54'); p.L(x - 1, y - 2, x - 1, y - H + 4, 1, '#6a6e74'); if (q > 0 && q < 7) { p.poly([[x - 3, y - H], [x + 3, y - H], [x, y - H - 8]], '#4a4e54'); } }
    for (const z of [10, H * 0.5, H - 6]) p.L(a[0], a[1] - z, b[0], b[1] - z, 4, '#34373c');
    const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - H * 0.5];
    p.R(mx - 9, my - 6, 18, 16, '#7a6a3a'); p.R(mx - 9, my - 6, 18, 3, '#a8904a'); p.E(mx, my - 9, 7, 7, '#2a2c30'); p.E(mx, my - 9, 4, 4, 'rgba(0,0,0,0)');
    p.g.clearRect(Math.round(mx - 3), Math.round(my - 12), 6, 6);
    p.E(mx, my + 2, 2, 2, '#141210'); p.R(mx - 1, my + 3, 2, 4, '#141210');
    for (let q = 0; q < 3; q++) p.R(a[0] + (b[0] - a[0]) * (0.2 + q * 0.3), a[1] + (b[1] - a[1]) * (0.2 + q * 0.3) - 14 - r(q) * 40, 2, 6 + r(q + 5) * 10, '#6a3a20'); // 녹물
    p.finish([8, 8, 10]);
    out = { canvas: p.c, ax: 0.5, ay: cy / 160 };
  } else if (kind === 'pgateopen') {
    // 342차: 결계가 걷혀 열린 감옥문 — 두 짝이 다리를 따라 젖혀지고, 끊긴 사슬과 자물통이 바닥에 떨어져 있다
    const p = pen(70, 80);
    const cx = 70, cy = 160 - 44, H = 96;
    const P = (u: number, w: number, z: number): [number, number] => [cx + (u - w) * 64, cy - 32 + (u + w) * 32 - z];
    const leaf = (a: [number, number], b: [number, number]) => {
      for (let q = 0; q <= 4; q++) { const t = q / 4, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; p.L(x, y, x, y - H, q === 0 ? 6 : 3, q === 0 ? '#2a2c30' : '#44484e'); p.L(x - 1, y - 2, x - 1, y - H + 4, 1, '#6a6e74'); }
      for (const z of [10, H * 0.5, H - 6]) p.L(a[0], a[1] - z, b[0], b[1] - z, 4, '#34373c');
    };
    if (o === 1) { leaf(P(0.5, 0, 0), P(0.04, 0.02, 0)); leaf(P(0.5, 1, 0), P(0.04, 0.98, 0)); } else { leaf(P(0, 0.5, 0), P(0.02, 0.04, 0)); leaf(P(1, 0.5, 0), P(0.98, 0.04, 0)); }
    const [lx, ly] = P(0.62, 0.6, 0);
    p.R(lx - 7, ly - 4, 14, 10, '#7a6a3a'); p.R(lx - 7, ly - 4, 14, 2, '#a8904a'); p.L(lx + 4, ly - 4, lx + 9, ly - 11, 2, '#3a3c40'); // 벌어진 자물통
    for (let q = 0; q < 6; q++) p.E(lx - 14 - q * 5, ly + 3 - Math.sin(q) * 3, 3, 2, q % 2 ? '#5a5e64' : '#3a3e44');
    p.finish([8, 8, 10]);
    out = { canvas: p.c, ax: 0.5, ay: cy / 160 };
  } else {
    // wallfence: 마을 울타리 한 칸 (o = 0: i 방향, 1: j 방향, 2: 모서리 기둥)
    out = villageFence(theme, v, o, r);
  }
  cache.set(key, out);
  return out;
}

/** 경계 (지나갈 수 없는 곳) */
/**
 * 45차 지옥의 벽: 칸마다 빈틈없이 이어지는 입체 블록 (예전엔 칸 하나 걸러 같은 방향 벽돌 판을 세워 듬성듬성했다).
 * o = 이웃 벽(북 1 · 동 2 · 남 4 · 서 8) + 16 × 높이 단계(0~3). 층마다 다르게:
 *  1층 화산재 언덕(둥근 잿더미 · 용암 금 · 현무암 머리) · 3층 붉은 벽돌 성벽(총안 · 망루 · 해골 창) · 4층 쇠똥 절벽(검은 쇳돌 · 벌건 틈 · 녹 흐름) · 5층 흰 회벽(갓돌 · 걸린 가면 · 먹물 자국)
 */
/**
 * 150차 14층 재 구덩이 바다의 잔해 — 반쯤 가라앉아 발치에 불테가 둘린다 (식은 숯 바다에 박힌 자리만 벌겋다).
 * sunkoven 기울어 가라앉은 벽돌 화덕(아가리의 숯불) · crustrock 바위만 한 탄 빵껍질(칼집마다 불) · cartwreck 옆으로 누운 배급 수레(큰 바퀴 · 쏟아진 반쪽빵)
 * rollpin 반쯤 잠긴 거대한 밀대 · sackheap 반달 도장이 찍힌 구호 포대 더미(타오른다)
 */
function emberWreck(kind: string, v: number, o: number, r: (k: number) => number): HPic {
  const flip = o % 2 ? -1 : 1;
  const sink = (p: Pen, cx: number, by: number, rx: number, ry: number) => {
    p.E(cx, by + 1, rx + 6, ry + 3, '#0c0604'); p.E(cx, by, rx + 3, ry + 1.5, '#3a1406');
    for (let a = 0.1; a < Math.PI - 0.1; a += 0.09) { const x = cx - Math.cos(a) * (rx + 2), y = by + Math.sin(a) * (ry + 1); p.R(x, y, 2, 1, r(Math.floor(a * 50)) < 0.5 ? '#ff7a2a' : '#c84a12'); }
    for (let k = 0; k < 6; k++) p.R(cx - rx + r(300 + k) * rx * 2, by + ry * 0.4 + r(310 + k) * 4, 1, 1, '#ffb04a');
  };
  if (kind === 'sunkoven') {
    const p = pen(52, 46), cx = 52, by = 74, tilt = flip * (3 + r(1) * 5);
    sink(p, cx, by, 38, 11);
    // 돔: 기울어진 반구 (가로 줄 벽돌)
    for (let z = 0; z <= 34; z += 1) { const q = z / 34, rx = 36 * Math.sqrt(Math.max(0, 1 - q * q)), y = by - z, x = cx + tilt * q; p.E(x, y, rx, rx * 0.42, z % 6 === 0 ? '#1e100a' : `rgb(${Math.round(70 - q * 18)},${Math.round(40 - q * 10)},${Math.round(30 - q * 8)})`); }
    p.g.save(); p.g.beginPath(); p.g.rect(cx + 6, 0, 60, by + 20); p.g.clip(); for (let z = 0; z <= 34; z += 2) { const q = z / 34, rx = 36 * Math.sqrt(Math.max(0, 1 - q * q)); p.E(cx + tilt * q, by - z, rx, rx * 0.42, z % 6 === 0 ? '#140a06' : '#2c1810'); } p.g.restore();
    for (let k = 0; k < 16; k++) { const a = r(20 + k) * Math.PI, q = 0.15 + r(40 + k) * 0.7, rx = 36 * Math.sqrt(1 - q * q); p.R(cx + tilt * q - Math.cos(a) * rx * 0.9, by - q * 34 + Math.sin(a) * rx * 0.36 - 4, 1, 4, '#140a06'); }
    // 아가리 (앞 왼쪽) · 숯불 · 테
    const mx = cx - flip * 12, my = by - 4;
    p.E(mx, my - 12, 12, 9, '#6a3c2c'); p.R(mx - 12, my - 12, 24, 12, '#6a3c2c');
    p.E(mx, my - 12, 9, 7, '#0a0403'); p.R(mx - 9, my - 12, 18, 11, '#0a0403');
    for (let k = 0; k < 9; k++) p.R(mx - 8 + r(60 + k) * 16, my - 4 - r(70 + k) * 4, 2, 2, k % 3 ? '#ff6a1a' : '#ffc04a');
    // 부러진 굴뚝 토막 · 갈라진 금
    const tx = cx + tilt + flip * 10, ty = by - 32;
    p.poly([[tx - 5, ty + 2], [tx + 5, ty + 2], [tx + 6, ty - 10], [tx + 1, ty - 7], [tx - 1, ty - 13], [tx - 6, ty - 9]], '#2a1a12'); p.R(tx - 4, ty - 2, 4, 3, '#140a06');
    p.L(cx - 6, by - 30, cx + 2, by - 18, 1, '#ff6a1a'); p.L(cx + 2, by - 18, cx - 2, by - 10, 1, '#c2401a');
    for (let k = 0; k < 6; k++) p.R(cx - 20 + r(80 + k) * 40, by - 34 - r(90 + k) * 6, 2, 1, '#6e675e'); // 재 더께
    p.finish([10, 5, 4]);
    return { canvas: p.c, ax: 0.5, ay: by / 92, glow: [(mx - cx) / 2 * 1.35, -8 * 1.35], glowTint: 0x8a3010, big: 1.35, glowScale: 0.32 };
  }
  if (kind === 'crustrock') {
    const p = pen(54, 44), cx = 54, by = 70, L = 38 + r(1) * 8, Hh = 30 + r(2) * 8;
    sink(p, cx, by, L, 10);
    // 빵 덩어리: 길쭉한 둥근 언덕 (아래 · 위 · 빛 · 그늘)
    for (let z = 0; z <= Hh; z++) { const q = z / Hh, k = Math.sqrt(Math.max(0, 1 - q * q * 0.96)); p.E(cx, by - z, L * k, L * k * 0.36, `rgb(${Math.round(40 + q * 70)},${Math.round(24 + q * 38)},${Math.round(14 + q * 16)})`); }
    p.g.save(); p.g.beginPath(); p.g.rect(cx + L * 0.25, 0, L, by + 20); p.g.clip(); for (let z = 0; z <= Hh; z++) { const q = z / Hh, k = Math.sqrt(Math.max(0, 1 - q * q)); p.E(cx, by - z, L * k, L * k * 0.36, `rgb(${Math.round(30 + q * 14)},${Math.round(18 + q * 8)},${Math.round(12 + q * 4)})`); } p.g.restore();
    p.E(cx - L * 0.18, by - Hh + 3, L * 0.42, 6, '#9a6a3a'); p.E(cx - L * 0.24, by - Hh + 2, L * 0.22, 3, '#b8844a'); // 윗면의 빛 (덜 탄 노릇한 껍질)
    // 칼집 셋: 안쪽이 불씨처럼 벌겋다
    for (let k = 0; k < 3; k++) { const x0 = cx - L * 0.55 + k * L * 0.4, y0 = by - Hh * 0.78 + (k - 1) * 2; p.L(x0, y0 + 5, x0 + L * 0.3, y0 - 5, 6, '#1a0c06'); p.L(x0 + 1, y0 + 4, x0 + L * 0.3 - 1, y0 - 4, 3, k === 1 ? '#ffb04a' : '#ff6a1a'); p.L(x0 - 1, y0 + 2, x0 + L * 0.3 - 3, y0 - 6, 1, '#d8b080'); } // 칼집: 안은 불씨 · 위 가장자리엔 들뜬 껍질
    for (let k = 0; k < 12; k++) p.E(cx - L * 0.7 + r(20 + k) * L * 1.4, by - Hh * (0.2 + r(30 + k) * 0.5), 2 + r(40 + k) * 2, 1.4, '#1c0e08'); // 기포 자국
    for (let k = 0; k < 10; k++) p.R(cx - L * 0.5 + r(50 + k) * L, by - Hh + 1 + r(60 + k) * 6, 1, 1, '#d8d0c2'); // 밀가루
    p.finish([10, 5, 4]);
    return { canvas: p.c, ax: 0.5, ay: by / 88, glow: [0, (-Hh / 2 - 2) * 1.35 / 2], glowTint: 0x7a2a0e, big: 1.35, glowScale: 0.3 };
  }
  if (kind === 'cartwreck') {
    const p = pen(56, 48), cx = 56, by = 80, f = flip;
    sink(p, cx, by, 40, 10);
    // 옆으로 누운 수레 상자 (밑판이 보인다)
    p.poly([[cx - 34 * f, by - 2], [cx + 14 * f, by - 14], [cx + 14 * f, by - 40], [cx - 34 * f, by - 28]], '#4a3020');
    p.poly([[cx + 14 * f, by - 14], [cx + 28 * f, by - 6], [cx + 28 * f, by - 32], [cx + 14 * f, by - 40]], '#2e1c12');
    for (let k = 1; k < 4; k++) p.L(cx - 34 * f, by - 2 - k * 6.5, cx + 14 * f, by - 14 - k * 6.5, 1, '#2a1a10'); // 널빤지
    p.L(cx - 34 * f, by - 15, cx + 14 * f, by - 27, 2, '#2a2a2e'); // 쇠띠
    // 큰 바퀴 하나는 하늘을 보고 선다 (바퀴살 · 부러진 테)
    const wx = cx - 8 * f, wy = by - 46, R2 = 16;
    for (let a = 0; a < Math.PI * 2; a += 0.05) { if (a > 4.3 && a < 4.9) continue; p.R(wx + Math.cos(a) * R2, wy + Math.sin(a) * R2 * 0.9, 3, 3, '#3a2a1c'); p.R(wx + Math.cos(a) * (R2 + 1), wy + Math.sin(a) * (R2 + 1) * 0.9, 1, 1, '#4a4a52'); }
    for (let k = 0; k < 8; k++) { if (k === 6) continue; const a = (k / 8) * Math.PI * 2; p.L(wx, wy, wx + Math.cos(a) * R2, wy + Math.sin(a) * R2 * 0.9, 2, '#4a3424'); }
    p.E(wx, wy, 4, 4, '#2a2a2e'); p.R(wx - 1, wy - 1, 2, 2, '#6a6a72');
    // 쏟아진 반쪽빵 (반달 꼴 · 자른 면이 하얗다)
    for (let k = 0; k < 4; k++) { const x = cx + (14 + k * 8) * f + r(70 + k) * 4, y = by - 2 + r(80 + k) * 5; p.E(x, y, 6, 3.5, '#3a2214'); p.E(x + 1.5 * f, y - 0.5, 2.6, 2.6, '#c8b89a'); p.R(x - 4, y - 3, 3, 1, '#6a4a30'); }
    // 찢긴 덮개 (반달 도장)
    p.poly([[cx - 30 * f, by - 30], [cx - 10 * f, by - 36], [cx - 6 * f, by - 22], [cx - 24 * f, by - 16]], '#8a8070'); p.E(cx - 18 * f, by - 27, 4, 4, '#2a1a12'); p.E(cx - 16.5 * f, by - 28, 3.5, 3.6, '#8a8070');
    p.finish([10, 5, 4]);
    return { canvas: p.c, ax: 0.5, ay: by / 96, big: 1.3 };
  }
  if (kind === 'rollpin') {
    // 반쯤 잠긴 거대한 밀대: 비스듬히 누운 나무 원통 · 양끝 손잡이 · 그을린 얼룩 · 갈라진 틈의 불씨 (사다리 · 시렁처럼 보이지 않게 통째로 굵게)
    const p = pen(56, 34), cx = 56, by = 50, f = flip;
    sink(p, cx, by, 30, 8);
    const ax = cx - 40 * f, ay = by - 2, bx = cx + 34 * f, by2 = by - 24;
    p.L(ax, ay + 4, bx, by2 + 4, 20, '#1e1208'); // 그늘
    p.L(ax, ay, bx, by2, 18, '#5a3a22'); p.L(ax - 1, ay - 4, bx - 1, by2 - 4, 7, '#7a5232'); p.L(ax - 1, ay - 6, bx - 1, by2 - 6, 2, '#9a7048'); // 몸통 · 빛
    for (let k = 0; k < 7; k++) { const t2 = 0.1 + r(10 + k) * 0.8, x = ax + (bx - ax) * t2, y = ay + (by2 - ay) * t2; p.E(x, y + 2, 4 + r(20 + k) * 4, 3, '#24140a'); } // 그을린 얼룩
    { const t2 = 0.55, x = ax + (bx - ax) * t2, y = ay + (by2 - ay) * t2; p.L(x - 3, y - 6, x + 3, y + 6, 2, '#ff6a1a'); p.R(x, y - 1, 1, 2, '#ffc04a'); } // 갈라진 틈
    for (const [ex, ey, d] of [[ax, ay, -1], [bx, by2, 1]] as [number, number, number][]) { p.E(ex, ey, 8, 9, '#4a2e1a'); p.E(ex - 1, ey - 1, 6, 7, '#6a4428'); const hx = ex + d * f * 14, hy = ey - d * 8; p.L(ex, ey, hx, hy, 5, '#3a2414'); p.E(hx, hy, 5, 5, '#4a2e1a'); p.E(hx - 1, hy - 1, 3, 3, '#7a5232'); } // 끝 · 손잡이
    p.finish([10, 5, 4]);
    return { canvas: p.c, ax: 0.5, ay: by / 68, big: 1.3 };
  }
  // sackheap: 찢어진 포대 셋~넷 · 반달 도장 · 타오르는 자리 둘
  const p = pen(42, 36), cx = 42, by = 60;
  sink(p, cx, by, 30, 9);
  const sacks: [number, number, number, number][] = [[cx - 14, by - 6, 16, 12], [cx + 12, by - 4, 15, 11], [cx - 2, by - 16, 16, 12], [cx + 18 * flip, by - 16, 11, 9]];
  sacks.forEach(([x, y, w, h], k) => {
    p.E(x + 2, y + 2, w, h, '#2a2016'); p.E(x, y, w, h, k % 2 ? '#7a6a52' : '#8a7a5e'); p.E(x - w * 0.3, y - h * 0.35, w * 0.45, h * 0.35, '#a8987a');
    p.L(x - w * 0.6, y - h * 0.2, x + w * 0.5, y - h * 0.4, 1, '#5a4a36'); // 주름
    if (k === 0 || k === 2) { p.E(x + 1, y + 1, 4.5, 4.5, '#e8dcc4'); p.E(x + 3, y, 3.6, 4, k % 2 ? '#7a6a52' : '#8a7a5e'); } // 반달 도장
    if (k === 1) { p.poly([[x + w * 0.2, y - h * 0.6], [x + w, y - h * 0.1], [x + w * 0.6, y + h * 0.5]], '#140c08'); for (let q = 0; q < 6; q++) p.R(x + w * 0.4 + r(q + 40) * w * 0.4, y - h * 0.1 + r(q + 50) * h * 0.4, 2, 1, '#e8e0cc'); } // 찢어져 쏟아진 가루
  });
  for (let k = 0; k < 10; k++) p.R(cx - 26 + r(60 + k) * 52, by - 24 + r(70 + k) * 22, 2, 2, k % 3 ? '#1a1008' : '#ff6a1a'); // 그을음 · 불씨
  p.finish([10, 5, 4]);
  return { canvas: p.c, ax: 0.5, ay: by / 72, glow: [0, -16], glowTint: 0x8a3a12, big: 1.3, glowScale: 0.34, fires: [[3 * flip, -20, 'branch']] };
}

function wallBlock(theme: Theme, v: number, o: number, r: (k: number) => number): HPic {
  const mask = o & 15, hc = (o >> 4) & 3;
  const nN = !!(mask & 1), nE = !!(mask & 2), nS = !!(mask & 4), nW = !!(mask & 8);
  const tower = theme === 'market' && hc === 3;
  const H = theme === 'ash' ? [56, 80, 104, 128][hc] : theme === 'swamp' ? [48, 70, 92, 114][hc] : theme === 'forge' ? [70, 96, 122, 148][hc] : theme === 'mask' ? 104 : theme === 'mirror' ? [96, 112, 128, 144][hc] : theme === 'forest' ? [120, 150, 180, 210][hc] : theme === 'clock' ? [92, 108, 124, 150][hc] : theme === 'rot' ? [92, 108, 124, 140][hc] : theme === 'archive' ? [120, 140, 160, 184][hc] : theme === 'palace' ? [110, 128, 148, 172][hc] : theme === 'abyss' ? [80, 112, 144, 176][hc] : theme === 'bakery' ? [84, 104, 126, 150][hc] : theme === 'well' ? [56, 72, 92, 112][hc] : tower ? 150 : 100;
  const W1 = theme === 'ash' || theme === 'forge' || theme === 'swamp' || theme === 'forest' || theme === 'abyss' || theme === 'bakery' || theme === 'well' ? 92 : 68, H1 = Math.round((H + 140) / 2); // 둔덕은 칸보다 넓다
  const p = pen(W1, H1);
  const cx = W1, cy = H1 * 2 - 44;
  const P = (u: number, w: number, z: number): [number, number] => [cx + (u - w) * 64, cy - 32 + (u + w) * 32 - z];
  const face = (a: [number, number], b: [number, number], z0: number, z1: number, col: string) => p.poly([[a[0], a[1] - z0], [b[0], b[1] - z0], [b[0], b[1] - z1], [a[0], a[1] - z1]], col);
  const L0 = P(0, 1, 0), B0 = P(1, 1, 0), R0 = P(1, 0, 0), T0 = P(0, 0, 0);
  // 바닥 그림자
  p.E(cx, cy + 6, 70, 22, 'rgba(10,6,5,0.55)');
  const strip = (a: [number, number], b: [number, number], z: number, col: string, w = 1) => p.L(a[0], a[1] - z, b[0], b[1] - z, w, col);
  if (theme === 'mirror') {
    // 59차 6층 거울 벽: 검은 쇠틀에 끼운 은박 거울판 — 면마다 빛 띠와 흐릿한 그림자가 비치고, 가끔 금이 갔다. 위는 쇠 갓
    const glassL = '#8a94a4', glassR = '#646e7e';
    face(L0, B0, 0, H, glassL); face(B0, R0, 0, H, glassR);
    face(L0, B0, 0, 10, '#1c1e24'); face(B0, R0, 0, 10, '#121418');
    const band = (a: [number, number], b: [number, number], t0: number, t1: number, col: string) => { const A = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0] as [number, number], B = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1] as [number, number]; p.poly([[A[0], A[1] - 12], [B[0], B[1] - 12], [B[0], B[1] - H + 10], [A[0], A[1] - H + 10]], col); };
    band(L0, B0, 0.18 + r(2) * 0.2, 0.3 + r(2) * 0.2, '#b8c2d2'); band(L0, B0, 0.56 + r(3) * 0.2, 0.6 + r(3) * 0.2, '#c8d2e2');
    band(B0, R0, 0.3 + r(4) * 0.3, 0.38 + r(4) * 0.3, '#8a94a4');
    // 95차: 거울 벽 속 흐릿한 사람 그림자는 지웠다
    for (const t of [0, 0.5, 1]) { const x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t; p.L(x, y, x, y - H, 3, '#1c1e24'); }
    { const x = R0[0], y = R0[1]; p.L(x, y, x, y - H, 3, '#121418'); }
    const k = 0.05;
    p.poly([[P(-k, -k, H)[0], P(-k, -k, H)[1]], [P(1 + k, -k, H)[0], P(1 + k, -k, H)[1]], [P(1 + k, 1 + k, H)[0], P(1 + k, 1 + k, H)[1]], [P(-k, 1 + k, H)[0], P(-k, 1 + k, H)[1]]], '#3a3e48');
    face(P(-k, 1 + k, 0), P(1 + k, 1 + k, 0), H - 6, H, '#2a2e36'); face(P(1 + k, 1 + k, 0), P(1 + k, -k, 0), H - 6, H, '#1c1e24');
    if (r(6) < 0.4) { const t = 0.2 + r(7) * 0.6, x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t - H * (0.3 + r(8) * 0.4); for (let q = 0; q < 5; q++) { const a = r(30 + q) * Math.PI * 2, l = 8 + r(40 + q) * 18; p.L(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 1, '#f4f8ff'); } }
    p.finish([14, 16, 22], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'forest') {
    // 60차 8층 검은 사냥숲의 덤불벽: 칸마다 검은 줄기 대여섯이 빽빽이 솟고, 사이를 가시덩굴이 메운다. 꼭대기는 바늘잎 그늘 · 가끔 걸린 짐승 두개골
    p.E(cx, cy + 6, 82, 24, 'rgba(4,6,3,0.7)');
    face(L0, B0, 0, H * 0.55, '#0e120a'); face(B0, R0, 0, H * 0.55, '#080a06'); // 줄기 사이의 어둠
    const trunks = 7;
    for (let q = 0; q < trunks; q++) {
      const u = 0.08 + r(30 + q) * 0.84, w = 0.08 + r(40 + q) * 0.84, [bx, by] = P(u, w, 0), hh = H * (0.7 + r(50 + q) * 0.35), lean = (r(60 + q) - 0.5) * 14;
      p.L(bx, by, bx + lean, by - hh, 7 + r(70 + q) * 5, q % 2 ? '#14120e' : '#1c1812', 2);
      p.L(bx - 2, by - 2, bx + lean - 2, by - hh * 0.9, 1.2, '#3a342a');
      for (let m = 0; m < 3; m++) { const t = 0.4 + m * 0.18, x = bx + lean * t, y = by - hh * t, d = (m + q) % 2 ? 1 : -1; p.L(x, y, x + d * (10 + r(q * 5 + m) * 12), y - 10 - r(q * 7 + m) * 10, 2, '#14120e', 1); }
    }
    for (let q = 0; q < 26; q++) { // 바늘잎 그늘
      const u = r(100 + q), w = r(140 + q), [x, y] = P(u, w, 0), z = H * (0.65 + r(180 + q) * 0.45);
      p.E(x, y - z, 10 + r(220 + q) * 10, 5 + r(260 + q) * 4, q % 3 === 0 ? '#1e2a16' : q % 3 === 1 ? '#141c0e' : '#0e140a');
    }
    for (let q = 0; q < 14; q++) { // 가시덩굴
      const t = r(300 + q), side = q % 2, a = side ? L0 : B0, b = side ? B0 : R0, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - 6 - r(320 + q) * H * 0.45;
      p.L(x - 7, y + 3, x + 7, y - 3, 1.5, '#2a3018'); p.R(x - 3, y - 2, 1, 1, '#c8c0a0'); p.R(x + 3, y + 1, 1, 1, '#c8c0a0');
    }
    if (r(7) < 0.22) { const [sx, sy] = P(0.5, 1, 0), y = sy - H * 0.5; skull(p, sx, y, 1.0, r(8) < 0.5 ? -1 : 1); p.L(sx - 6, y - 6, sx - 14, y - 22, 2, '#c8c0a0'); p.L(sx + 6, y - 6, sx + 14, y - 22, 2, '#c8c0a0'); p.L(sx - 11, y - 16, sx - 18, y - 18, 1.5, '#c8c0a0'); p.L(sx + 11, y - 16, sx + 18, y - 18, 1.5, '#c8c0a0'); } // 뿔 달린 두개골
    if (r(9) < 0.3) for (let q = 0; q < 2; q++) p.R(cx - 30 + r(10 + q) * 60, cy - H * 0.3 - r(12 + q) * 30, 2, 2, '#d8ff6a'); // 어둠 속의 눈
    p.finish([4, 6, 3], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'clock') {
    // 9층 멈춘 도시의 벽 → 95차: 시계태엽 벽 — 아래 돌 띠 · 리벳 박은 검은 쇠판 · 놋쇠 테와 기둥 · 면마다 움푹한 태엽 칸(맞물린 톱니 · 탈진 바퀴 · 진자 · 가끔 시계판) · 놋쇠 갓
    const GD = '#a8823a', GDL = '#e0c070', GDD = '#5e4620';
    face(L0, B0, 0, H, '#3a332a'); face(B0, R0, 0, H, '#26211b');
    face(L0, B0, 0, 16, '#2a2622'); face(B0, R0, 0, 16, '#1a1714');
    const g = p.g;
    const onFace = (o2: [number, number], dir: number, draw: () => void) => { g.save(); g.setTransform(1, dir * 0.5, 0, 1, o2[0], o2[1]); draw(); g.restore(); };
    const gearAt = (cx: number, cz: number, r: number, teeth: number, rot: number, col: string, dark: boolean) => {
      const path = (ox: number, oz: number) => { g.beginPath(); for (let q = 0; q < teeth * 4; q++) { const a = rot + (q / (teeth * 4)) * Math.PI * 2, rr = q % 4 < 2 ? r * 1.15 : r; const x = cx + ox + Math.cos(a) * rr, z = cz + oz + Math.sin(a) * rr; if (q) g.lineTo(x, -z); else g.moveTo(x, -z); } g.closePath(); };
      path(2, -2); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fill();
      path(0, 0); g.fillStyle = dark ? shade(col, 0.66) : col; g.fill();
      g.fillStyle = dark ? '#1a140c' : '#2a2014'; g.beginPath(); g.arc(cx, -cz, r * 0.7, 0, Math.PI * 2); g.fill();
      g.strokeStyle = dark ? shade(col, 0.66) : col; g.lineWidth = Math.max(2, r * 0.2); for (let q = 0; q < 4; q++) { const a = rot + q * Math.PI / 2; g.beginPath(); g.moveTo(cx, -cz); g.lineTo(cx + Math.cos(a) * r * 0.7, -(cz + Math.sin(a) * r * 0.7)); g.stroke(); }
      g.fillStyle = dark ? GD : GDL; g.beginPath(); g.arc(cx, -cz, Math.max(2, r * 0.22), 0, Math.PI * 2); g.fill();
      if (!dark) { g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(Math.round(cx - r * 0.9), Math.round(-cz - r * 0.6), 2, 2); }
    };
    const decorate = (o2: [number, number], dir: number, dark: boolean, seedK: number) => onFace(o2, dir, () => {
      const W2 = 64, kind = Math.floor(r(seedK) * 4);
      // 놋쇠 테: 아래 띠 · 위 띠 · 양끝 기둥 · 리벳
      g.fillStyle = dark ? GDD : GD; g.fillRect(0, -19, W2, 3); g.fillRect(0, -(H - 8), W2, 3); g.fillRect(0, -(H - 8), 3, H - 24); g.fillRect(W2 - 3, -(H - 8), 3, H - 24);
      g.fillStyle = dark ? '#3a2c16' : GDL; for (let x = 6; x < W2 - 3; x += 8) { g.fillRect(x, -18, 1, 1); g.fillRect(x, -(H - 7), 1, 1); }
      // 움푹한 태엽 칸
      const x0 = 8, x1 = W2 - 8, z0 = 26, z1 = H - 16;
      g.fillStyle = dark ? '#0c0906' : '#120d08'; g.fillRect(x0, -z1, x1 - x0, z1 - z0);
      g.fillStyle = dark ? '#2a2016' : '#4a3a22'; g.fillRect(x0, -z1, x1 - x0, 2); g.fillRect(x0, -z1, 2, z1 - z0); // 칸의 안쪽 그늘 턱
      g.save(); g.beginPath(); g.rect(x0, -z1, x1 - x0, z1 - z0); g.clip();
      const mz = (z0 + z1) / 2, hh = z1 - z0;
      if (kind === 0) { gearAt(26, mz + hh * 0.12, Math.min(15, hh * 0.3), 12, r(seedK + 1), GD, dark); gearAt(44, mz - hh * 0.16, Math.min(9, hh * 0.18), 8, r(seedK + 2), '#8a6a2e', dark); gearAt(18, mz - hh * 0.3, 6, 6, 0.3, GDL, dark); }
      else if (kind === 1) { // 시계판 + 아래 톱니
        const cz = z1 - 16; g.fillStyle = dark ? GDD : GD; g.beginPath(); g.arc(32, -cz, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = dark ? '#8a8270' : '#e8e0c8'; g.beginPath(); g.arc(32, -cz, 11, 0, Math.PI * 2); g.fill();
        for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6; g.fillStyle = '#2a2018'; g.fillRect(Math.round(32 + Math.cos(a) * 9), Math.round(-cz + Math.sin(a) * 9), 1, 1); }
        const ah = r(seedK + 3) * Math.PI * 2, am = r(seedK + 4) * Math.PI * 2; g.strokeStyle = '#1a1410'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, -cz); g.lineTo(32 + Math.sin(ah) * 5, -cz - Math.cos(ah) * 5); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(32, -cz); g.lineTo(32 + Math.sin(am) * 8, -cz - Math.cos(am) * 8); g.stroke();
        if (hh > 50) { gearAt(22, z0 + 12, 9, 9, r(seedK + 5), '#8a6a2e', dark); gearAt(40, z0 + 16, 7, 7, r(seedK + 6), GD, dark); }
      } else if (kind === 2) { // 진자와 탈진 바퀴
        const pz = z1 - 6; gearAt(32, pz - 6, 8, 15, r(seedK + 7), GD, dark);
        const sw = (r(seedK + 8) - 0.5) * 0.5, L2 = hh - 26; g.strokeStyle = dark ? GDD : '#c9a24a'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, -(pz - 6)); g.lineTo(32 + Math.sin(sw) * L2, -(pz - 6 - Math.cos(sw) * L2)); g.stroke();
        g.fillStyle = dark ? GDD : GD; g.beginPath(); g.arc(32 + Math.sin(sw) * L2, -(pz - 6 - Math.cos(sw) * L2), 6, 0, Math.PI * 2); g.fill(); g.fillStyle = dark ? '#4a3a1c' : GDL; g.beginPath(); g.arc(30 + Math.sin(sw) * L2, -(pz - 8 - Math.cos(sw) * L2), 2, 0, Math.PI * 2); g.fill();
      } else { // 세로 축에 겹겹이 꽂힌 톱니
        g.fillStyle = dark ? '#3a2c16' : '#6a5226'; g.fillRect(31, -z1, 3, hh);
        for (let q = 0; q < Math.floor(hh / 22); q++) gearAt(32, z0 + 11 + q * 22, 8 + (q % 2) * 4, 8 + (q % 2) * 3, r(seedK + 10 + q), q % 2 ? GD : '#8a6a2e', dark);
        gearAt(14, z0 + 22, 6, 6, 0.2, GD, dark); gearAt(50, z1 - 18, 6, 6, 0.6, GD, dark);
      }
      g.restore();
    });
    if (!nS) decorate(L0, 1, false, 20); else face(L0, B0, 16, 19, GDD);
    if (!nE) decorate(B0, -1, true, 40); else face(B0, R0, 16, 19, '#3a2c16');
    // 놋쇠 갓 (윗면 · 처마)
    const k = 0.05;
    p.poly([[P(-k, -k, H)[0], P(-k, -k, H)[1]], [P(1 + k, -k, H)[0], P(1 + k, -k, H)[1]], [P(1 + k, 1 + k, H)[0], P(1 + k, 1 + k, H)[1]], [P(-k, 1 + k, H)[0], P(-k, 1 + k, H)[1]]], '#5e4c2a');
    face(P(-k, 1 + k, 0), P(1 + k, 1 + k, 0), H - 6, H, '#8a7240'); face(P(1 + k, 1 + k, 0), P(1 + k, -k, 0), H - 6, H, '#5a4a2a');
    if (r(13) < 0.35) { const [tx, ty] = P(0.5, 0.5, H); for (let q = 0; q < 2; q++) { const rr = 5 + q * 3; p.E(tx + (q ? 8 : -6), ty - 3 - q * 2, rr, rr * 0.5, q ? '#8a6a2e' : GD); p.E(tx + (q ? 8 : -6), ty - 3 - q * 2, rr * 0.35, rr * 0.18, '#3a2c16'); } } // 갓 위에 눕혀 둔 톱니
    if (r(11) < 0.3) { const t = 0.2 + r(12) * 0.6, x = B0[0] + (R0[0] - B0[0]) * t, y = B0[1] + (R0[1] - B0[1]) * t; p.R(x, y - H + 8, 2, 20 + r(13) * 30, '#3a5a5a'); } // 푸른 녹물
    p.finish([14, 12, 10], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'rot') {
    // 60차 3단계 10층 썩은 연회장 벽: 곰팡이 번진 누런 회벽 · 썩어 처진 금박 몰딩 · 가끔 걸린 썩은 태피스트리와 흘러내린 진물
    face(L0, B0, 0, H, '#5a5232'); face(B0, R0, 0, H, '#3e3a22');
    face(L0, B0, 0, 12, '#1e1a0c'); face(B0, R0, 0, 12, '#141208');
    for (const [a, b, d] of [[L0, B0, '#4a4428'], [B0, R0, '#2e2a18']] as const) { strip(a, b, H * 0.42, d, 2); strip(a, b, H * 0.42 + 3, '#8a7a3a'); }
    for (let q = 0; q < 9; q++) { // 곰팡이 꽃
      const side = q % 2, a = side ? B0 : L0, b = side ? R0 : B0, t = 0.08 + r(20 + q) * 0.84, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - 14 - r(30 + q) * (H - 30);
      const rr = 3 + r(40 + q) * 6; p.E(x, y, rr, rr * 0.8, side ? '#3a4a1a' : '#4a5a1e'); p.E(x - 1, y - 1, rr * 0.5, rr * 0.4, '#7a8a2a'); p.R(x, y - 1, 1, 1, '#d8d070');
    }
    const k = 0.05;
    p.poly([[P(-k, -k, H)[0], P(-k, -k, H)[1]], [P(1 + k, -k, H)[0], P(1 + k, -k, H)[1]], [P(1 + k, 1 + k, H)[0], P(1 + k, 1 + k, H)[1]], [P(-k, 1 + k, H)[0], P(-k, 1 + k, H)[1]]], '#6a5a2a');
    face(P(-k, 1 + k, 0), P(1 + k, 1 + k, 0), H - 7, H, '#8a7a3a'); face(P(1 + k, 1 + k, 0), P(1 + k, -k, 0), H - 7, H, '#5a4a22');
    for (let q = 0; q < 4; q++) { const t = 0.15 + r(50 + q) * 0.7, x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t - H + 7; p.L(x, y, x + (r(60 + q) - 0.5) * 4, y + 6 + r(70 + q) * 10, 2, '#8a7a3a', 1); } // 처진 금박
    if (!nS && r(3) < 0.35) { // 썩은 태피스트리
      const [mx, my] = P(0.5, 1, 0), top = my - H + 14;
      p.poly([[mx - 16, top], [mx + 16, top], [mx + 14, top + H * 0.5], [mx + 6, top + H * 0.44], [mx - 2, top + H * 0.56], [mx - 14, top + H * 0.48]], '#5a2a1e');
      p.R(mx - 16, top, 32, 3, '#8a7a3a'); p.E(mx, top + H * 0.22, 7, 8, '#3a4a1a'); p.E(mx + 5, top + H * 0.34, 4, 4, '#2a1a10');
    }
    for (let q = 0; q < 2; q++) if (r(10 + q) < 0.5) { const t = 0.15 + r(12 + q) * 0.7, x = B0[0] + (R0[0] - B0[0]) * t, y = B0[1] + (R0[1] - B0[1]) * t; p.R(x, y - H + 8, 2, 18 + r(14 + q) * 40, '#2a2a0e'); }
    p.finish([16, 14, 6], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'archive') {
    // 60차 3단계 11층 서고의 책장벽: 검은 나무 틀 · 칸마다 빽빽이 꽂힌 책등(색도 높이도 제각각) · 삐져나온 종이 · 위는 조각 갓
    face(L0, B0, 0, H, '#2a1e14'); face(B0, R0, 0, H, '#1c140c');
    const COLS = ['#5a2a1a', '#2a3a5a', '#4a4a2a', '#6a1a2a', '#3a2a4a', '#5a4a2a', '#2a4a3a', '#7a6a4a', '#1e1e24'];
    const shelves = (a: [number, number], b: [number, number], dim: number) => {
      const rows = Math.floor((H - 14) / 22);
      for (let row = 0; row < rows; row++) {
        const z0 = 8 + row * 22;
        strip(a, b, z0, '#1a120a', 3);
        let t = 0.04;
        while (t < 0.95) {
          const bw = 0.03 + r(Math.floor(t * 97) + row * 31 + dim * 7) * 0.035, hh = 13 + r(Math.floor(t * 53) + row * 17 + dim) * 6;
          if (r(Math.floor(t * 71) + row * 13 + dim * 3) < 0.1) { t += bw; continue; } // 빈 칸
          const col = COLS[Math.floor(r(Math.floor(t * 89) + row * 23 + dim * 11) * COLS.length)];
          const A = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as [number, number], B = [a[0] + (b[0] - a[0]) * (t + bw), a[1] + (b[1] - a[1]) * (t + bw)] as [number, number];
          p.poly([[A[0], A[1] - z0 - 2], [B[0], B[1] - z0 - 2], [B[0], B[1] - z0 - 2 - hh], [A[0], A[1] - z0 - 2 - hh]], dim ? col : col);
          if (dim) p.poly([[A[0], A[1] - z0 - 2], [B[0], B[1] - z0 - 2], [B[0], B[1] - z0 - 2 - hh], [A[0], A[1] - z0 - 2 - hh]], 'rgba(0,0,0,0.35)');
          p.R(A[0] + 1, A[1] - z0 - 8 - hh * 0.4, 1, 2, '#c8a040');
          t += bw + 0.006;
        }
      }
    };
    shelves(L0, B0, 0); shelves(B0, R0, 1);
    for (const t of [0, 0.5, 1]) { const x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t; p.L(x, y, x, y - H, 4, '#1a120a'); }
    { const x = R0[0], y = R0[1]; p.L(x, y, x, y - H, 4, '#120c06'); }
    const k = 0.05;
    p.poly([[P(-k, -k, H)[0], P(-k, -k, H)[1]], [P(1 + k, -k, H)[0], P(1 + k, -k, H)[1]], [P(1 + k, 1 + k, H)[0], P(1 + k, 1 + k, H)[1]], [P(-k, 1 + k, H)[0], P(-k, 1 + k, H)[1]]], '#3a2a1a');
    face(P(-k, 1 + k, 0), P(1 + k, 1 + k, 0), H - 8, H, '#4a3622'); face(P(1 + k, 1 + k, 0), P(1 + k, -k, 0), H - 8, H, '#2a1e12');
    for (let q = 0; q < 3; q++) if (r(80 + q) < 0.55) { const t = 0.1 + r(90 + q) * 0.8, x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t - 12 - r(100 + q) * (H - 40); p.poly([[x, y], [x + 7, y + 2], [x + 6, y + 9], [x - 1, y + 7]], '#e8e0cc'); p.R(x + 1, y + 4, 4, 1, '#5a5448'); } // 삐져나온 종이
    p.finish([10, 8, 6], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'palace') {
    // 60차 3단계 12층 황궁의 무너진 주랑벽: 흰 대리석 · 금 띠 · 칸마다 붙인 기둥 · 금 간 결 · 가끔 찢긴 망국의 깃발
    face(L0, B0, 0, H, '#c8c2b6'); face(B0, R0, 0, H, '#9a948a');
    face(L0, B0, 0, 14, '#5a544a'); face(B0, R0, 0, 14, '#3e3a32');
    for (const [a, b, gc] of [[L0, B0, '#c8a040'], [B0, R0, '#8a7030']] as const) { strip(a, b, 14, gc, 2); strip(a, b, H - 18, gc, 2); }
    for (const t of [0.04, 0.5, 0.96]) { // 붙인 기둥
      const x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t;
      p.R(x - 4, y - H + 10, 8, H - 22, '#e0dace'); p.R(x + 2, y - H + 10, 2, H - 22, '#a8a296'); p.R(x - 6, y - H + 8, 12, 5, '#c8a040'); p.R(x - 6, y - 16, 12, 4, '#8a8478');
    }
    for (let q = 0; q < 4; q++) { const side = q % 2, a = side ? B0 : L0, b = side ? R0 : B0, t = 0.1 + r(20 + q) * 0.8; let x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - 20 - r(30 + q) * (H - 50); for (let m = 0; m < 6; m++) { const nx = x + (r(40 + q * 6 + m) - 0.5) * 8, ny = y + 3 + r(50 + q * 6 + m) * 5; p.L(x, y, nx, ny, 1, side ? '#5a544a' : '#7a746a'); x = nx; y = ny; } }
    const k = 0.06;
    p.poly([[P(-k, -k, H)[0], P(-k, -k, H)[1]], [P(1 + k, -k, H)[0], P(1 + k, -k, H)[1]], [P(1 + k, 1 + k, H)[0], P(1 + k, 1 + k, H)[1]], [P(-k, 1 + k, H)[0], P(-k, 1 + k, H)[1]]], '#d8d2c6');
    face(P(-k, 1 + k, 0), P(1 + k, 1 + k, 0), H - 8, H, '#b0aa9e'); face(P(1 + k, 1 + k, 0), P(1 + k, -k, 0), H - 8, H, '#86807a');
    if (r(5) < 0.25) { const [x, y] = P(0.7, 0.3, H); p.poly([[x - 12, y], [x + 10, y + 2], [x + 4, y + 8], [x - 8, y + 7]], '#4a4640'); } // 무너진 갓돌
    if (!nS && r(3) < 0.3) { // 찢긴 깃발
      const [mx, my] = P(0.5, 1, 0), top = my - H + 22, col = ['#4a2a6a', '#8a1a1a', '#1e2a5a', '#2a4a2a'][Math.floor(r(4) * 4)];
      p.L(mx - 14, top, mx + 14, top, 2, '#5a4a2a');
      p.poly([[mx - 12, top + 1], [mx + 12, top + 1], [mx + 11, top + H * 0.42], [mx + 4, top + H * 0.34], [mx - 3, top + H * 0.46], [mx - 11, top + H * 0.38]], col);
      p.E(mx, top + H * 0.16, 5, 5, '#c8a040'); p.E(mx, top + H * 0.16, 3, 3, col);
    }
    p.finish([26, 22, 18], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'abyss') {
    // 60차 3단계 13층 심연의 바위: 부서진 대륙 조각 — 검은 현무암 기둥 몇 개가 비스듬히 솟고, 틈마다 보랏빛 결정 · 위로 떨어져 나온 돌조각이 떠 있다
    p.E(cx, cy + 6, 84, 24, 'rgba(4,2,10,0.75)');
    face(L0, B0, 0, H * 0.5, '#14121a'); face(B0, R0, 0, H * 0.5, '#0c0a10');
    for (let q = 0; q < 5; q++) {
      const u = 0.12 + r(30 + q) * 0.76, w = 0.12 + r(40 + q) * 0.76, [bx, by] = P(u, w, 0), hh = H * (0.6 + r(50 + q) * 0.45), wd = 10 + r(60 + q) * 9, lean = (r(70 + q) - 0.5) * 12;
      p.poly([[bx - wd, by], [bx + wd * 0.2, by + 3], [bx + wd, by - 2], [bx + wd * 0.7 + lean, by - hh], [bx + lean * 0.6, by - hh - 9], [bx - wd * 0.8 + lean, by - hh + 4]], q % 2 ? '#1e1c26' : '#26222e');
      p.poly([[bx + wd * 0.2, by + 3], [bx + wd, by - 2], [bx + wd * 0.7 + lean, by - hh], [bx + lean * 0.6 + 2, by - hh - 6]], q % 2 ? '#121018' : '#18141e');
      p.L(bx - wd * 0.6, by - 4, bx - wd * 0.5 + lean, by - hh + 6, 1.2, '#3a344a');
      if (r(80 + q) < 0.6) { const y = by - hh * (0.25 + r(90 + q) * 0.5); p.poly([[bx - 3, y], [bx, y - 9], [bx + 3, y], [bx, y + 4]], '#7a4aff'); p.R(bx - 1, y - 5, 1, 3, '#d8c8ff'); }
    }
    for (let q = 0; q < 4; q++) { // 떠 있는 돌조각
      const x = cx - 40 + r(110 + q) * 80, y = cy - H - 14 - r(120 + q) * 40, ww = 4 + r(130 + q) * 7;
      p.poly([[x - ww, y], [x, y - ww * 0.6], [x + ww, y], [x + ww * 0.2, y + ww * 0.8]], '#2a2634'); p.R(x - ww * 0.5, y - 1, Math.max(1, ww * 0.8), 1, '#4a4060');
    }
    for (let q = 0; q < 6; q++) p.R(cx - 50 + r(150 + q) * 100, cy - H * 0.2 - r(160 + q) * H * 0.9, 1, 1, r(170 + q) < 0.4 ? '#ffffff' : '#a8b0ff');
    p.finish([4, 2, 10], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'well') {
    // 206차 15층 낭떠러지 가장자리: 물에 깎이다 말라붙은 흙 대지(메사) — 아래가 넓고 위가 평평한 덩어리 · 옆면엔 층층의 흙 띠(옛 수면이 남긴 흰 줄 하나) ·
    //   평평한 윗면엔 거북등 금과 소금 가루 · 모서리가 무너져 떨어진 흙덩이 · 가끔 드러난 마른 뿌리. 이웃과 붙어 이어진 벼랑이 되도록 넓게
    const BR = [0x90, 0x6e, 0x4c], col = (k: number) => `rgb(${Math.round(Math.min(255, BR[0] * k))},${Math.round(Math.min(255, BR[1] * k))},${Math.round(Math.min(255, BR[2] * k))})`;
    const Rx = 80 + r(1) * 10, wob = (a: number, z: number) => 1 + 0.07 * Math.sin(a * 3 + r(2) * 6) + 0.05 * Math.sin(a * 5 + z * 0.05 + r(3) * 6);
    p.E(cx, cy + 6, 84, 24, 'rgba(12,8,5,0.55)');
    const ell = (z: number) => { const q = z / H, k = 1 - 0.26 * Math.pow(q, 1.6); return { rx: Rx * k, ry: Rx * k * 0.5 }; };
    const band = (z: number) => { const s2 = Math.sin(z * 0.42 + r(4) * 6) * 0.5 + Math.sin(z * 0.13 + r(5) * 6) * 0.5; return 0.86 + s2 * 0.08; };
    for (let z = 0; z <= H; z += 2) {
      const q = z / H, { rx, ry } = ell(z), y = cy - z, sh = (0.7 + q * 0.18) * band(z);
      p.g.save(); p.g.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.12) { const w = wob(a, z), x = cx + Math.cos(a) * rx * w, yy = y + Math.sin(a) * ry * w; if (a === 0) p.g.moveTo(x, yy); else p.g.lineTo(x, yy); } p.g.closePath();
      p.g.fillStyle = col(sh); p.g.fill(); p.g.clip();
      p.g.fillStyle = col(sh * 0.68); p.g.fillRect(cx + rx * 0.22, y - ry - 2, rx + 4, ry * 2 + 4); // 오른쪽 그늘
      p.g.fillStyle = col(sh * 1.12); p.g.fillRect(cx - rx - 4, y - ry - 2, rx * 0.5, ry * 2 + 4); // 왼쪽 빛
      p.g.restore();
    }
    // 평평한 윗면 (조금 밝게) · 거북등 금 · 소금 가루
    { const { rx, ry } = ell(H), y = cy - H; p.g.save(); p.g.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.12) { const w = wob(a, H), x = cx + Math.cos(a) * rx * w, yy = y + Math.sin(a) * ry * w; if (a === 0) p.g.moveTo(x, yy); else p.g.lineTo(x, yy); } p.g.closePath(); p.g.fillStyle = col(1.08); p.g.fill(); p.g.clip();
      for (let k = 0; k < 7; k++) { let x = cx + (r(10 + k) - 0.5) * rx * 1.6, yy = y + (r(20 + k) - 0.5) * ry * 1.4; for (let q2 = 0; q2 < 4; q2++) { const nx = x + (r(30 + k * 4 + q2) - 0.5) * 16, ny = yy + (r(60 + k * 4 + q2) - 0.5) * 8; p.L(x, yy, nx, ny, 1, '#4e3826'); x = nx; yy = ny; } }
      for (let k = 0; k < 16; k++) p.R(cx + (r(90 + k) - 0.5) * rx * 1.6, y + (r(110 + k) - 0.5) * ry * 1.5, 1, 1, k % 3 ? '#efe8da' : '#c8b898');
      p.g.restore(); }
    // 옛 수면의 흰 줄 하나 (옆면을 따라)
    { const z = H * (0.38 + r(6) * 0.2), { rx, ry } = ell(z), y0 = cy - z; let px = -1, py = 0; for (let a = 0.05; a <= Math.PI - 0.05; a += 0.04) { const w = wob(a, z), x = cx - Math.cos(a) * rx * w * 0.99, yy = y0 + Math.sin(a) * ry * w * 0.99; if (px >= 0) p.L(px, py, x, yy, 1, x > cx + rx * 0.22 ? '#a8987e' : '#e4d8c0'); px = x; py = yy; } }
    // 옆면의 세로 금 · 무너진 모서리 흙덩이 · 드문 마른 뿌리
    for (let k = 0; k < 6; k++) { const a = 0.25 + r(130 + k) * (Math.PI - 0.5), z0 = H * (0.15 + r(140 + k) * 0.6), { rx, ry } = ell(z0), x = cx - Math.cos(a) * rx * 0.97, y = cy - z0 + Math.sin(a) * ry * 0.97; p.L(x, y, x + (r(150 + k) - 0.5) * 4, y + 8 + r(160 + k) * 10, 1, x > cx + rx * 0.22 ? '#2e1e12' : '#5a4230'); }
    for (let k = 0; k < 7; k++) { const x = cx - 74 + r(170 + k) * 148, y = cy + 2 + r(180 + k) * 12; p.E(x, y, 4 + r(190 + k) * 5, 2.6, col(0.92)); p.R(x - 3, y + 1, 6, 1, '#3a2a1a'); }
    if (r(200 + hc) < 0.3) { const a = 0.7 + r(201) * 1.4, z = H * (0.5 + r(202) * 0.3), { rx, ry } = ell(z), x = cx - Math.cos(a) * rx * 0.96, y = cy - z + Math.sin(a) * ry * 0.96; for (let t = 0; t < 3; t++) { let px = x, py = y; for (let q = 0; q < 5; q++) { const nx = px + (r(210 + t * 9 + q) - 0.5) * 6 - Math.cos(a) * 2, ny = py + 3 + r(220 + t * 9 + q) * 3; p.L(px, py, nx, ny, q < 2 ? 2 : 1, '#4a3424'); px = nx; py = ny; } } }
    p.finish([16, 11, 7], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'bakery') {
    // 150차 14층 둔덕: 수천 개의 화덕이 녹아 붙은 그을린 벽돌 언덕 — 둥근 둔덕에 벽돌 줄 · 군데군데 아치형 화덕 아가리(안쪽 숯불) ·
    //   아가리 위로 번진 검댕 · 꼭대기엔 재와 밀가루가 눈처럼 쌓였다 · 가끔 꽂힌 빵삽 · 경첩 하나에 매달린 화덕 쇠문 · 발치의 무너진 벽돌
    const BR = [0x3e, 0x26, 0x1e], col = (k: number, b = BR) => `rgb(${Math.round(b[0] * k)},${Math.round(b[1] * k)},${Math.round(b[2] * k)})`;
    const Rx = 86 + r(1) * 6;
    p.E(cx, cy + 6, 84, 24, 'rgba(8,4,3,0.7)');
    const ell = (z: number) => { const q = z / H, k = Math.sqrt(Math.max(0, 1 - q * q * 0.94)); return { rx: Rx * k, ry: Rx * k * 0.5 }; };
    for (let z = 0; z <= H; z += 2) {
      const q = z / H, { rx, ry } = ell(z), y = cy - z, sh = 0.78 + q * 0.28;
      p.E(cx, y, rx, ry, col(sh));
      p.g.save(); p.g.beginPath(); p.g.rect(cx + rx * 0.2, y - ry - 1, rx + 2, ry * 2 + 2); p.g.clip(); p.E(cx, y, rx, ry, col(sh * 0.72)); p.g.restore();
      if (q > 0.5) { p.g.save(); p.g.beginPath(); p.g.rect(cx - rx - 2, y - ry - 1, rx * 0.9, ry * 1.1); p.g.clip(); p.E(cx, y, rx, ry, col(sh * 1.16)); p.g.restore(); }
    }
    // 벽돌 줄: 앞면을 따라 굽은 줄눈 (아홉 점마다) · 엇갈린 세로 줄눈
    for (let z = 7, row = 0; z < H * 0.86; z += 9, row++) {
      const { rx, ry } = ell(z), y0 = cy - z;
      let px = -1, py = 0;
      for (let a = 0.08; a <= Math.PI - 0.08; a += 0.04) { const x = cx - Math.cos(a) * rx * 0.97, y = y0 + Math.sin(a) * ry * 0.97; if (px >= 0) p.L(px, py, x, y, 1, x > cx + rx * 0.2 ? '#160c08' : '#22130e'); px = x; py = y; }
      for (let a = 0.22 + (row % 2) * 0.13; a < Math.PI - 0.15; a += 0.26) { const x = cx - Math.cos(a) * rx * 0.97, y = y0 + Math.sin(a) * ry * 0.97; p.R(x, y - 8, 1, 8, '#1a0e0a'); if (r(Math.floor(a * 40) + row * 17) < 0.18) p.R(x + 2, y - 7, 6, 2, col(1.45)); }
    }
    // 화덕 아가리 (변형 v · 높이에 따라 0~2개) — 앞쪽 아래에 아치 · 안쪽 숯불 · 테두리 쐐기 벽돌 · 위로 번진 검댕
    const mouths: [number, number][] = [];
    const hc2 = o >> 4, nM = v === 0 && hc2 === 3 ? 2 : r(5 + hc2 * 7) < 0.42 ? 1 : 0; // 벽 그림은 열둘뿐 — 셋에 하나 남짓만 아가리
    for (let m = 0; m < nM; m++) {
      const z = H * (0.1 + r(6 + m) * 0.22), { rx, ry } = ell(z), a = Math.PI * (0.32 + r(8 + m) * 0.3 + m * 0.18);
      const mx = cx - Math.cos(a) * rx * 0.9, my = cy - z + Math.sin(a) * ry * 0.9, mw = 10 + r(10 + m) * 4, mh = 14 + r(12 + m) * 6;
      for (let k = 0; k < 46; k++) { const t2 = Math.pow(r(200 + k + m * 50), 0.8), y2 = my - mh - 2 - t2 * 30, x2 = mx + (r(250 + k + m * 50) - 0.5) * (mw * 1.2 + t2 * 18); p.R(x2, y2, 2, 2, t2 < 0.4 ? '#140a07' : '#21130d'); } // 검댕 (아가리 위로 번져 옅어진다)
      p.E(mx, my - mh + 2, mw + 3, mw * 0.8 + 3, '#5a3428'); p.R(mx - mw - 3, my - mh + 2, (mw + 3) * 2, mh - 2, '#5a3428'); // 쐐기 벽돌 테
      for (let t = 0; t <= 6; t++) { const aa = Math.PI + (t / 6) * Math.PI, bx = mx + Math.cos(aa) * (mw + 2), by = my - mh + 2 + Math.sin(aa) * (mw * 0.8 + 2); p.R(bx - 1, by - 1, 2, 2, '#2a160e'); }
      p.E(mx, my - mh + 2, mw, mw * 0.8, '#0a0504'); p.R(mx - mw, my - mh + 2, mw * 2, mh - 2, '#0a0504'); // 아가리 속 어둠
      for (let k = 0; k < 10; k++) p.R(mx - mw + 2 + r(20 + k + m * 10) * (mw * 2 - 4), my - 4 - r(30 + k) * 4, 2 + r(40 + k) * 2, 2, k % 3 === 0 ? '#ffb04a' : k % 3 === 1 ? '#ff6a1a' : '#a83a10'); // 숯불
      p.R(mx - mw, my - 1, mw * 2, 2, '#2a160e'); // 문턱
      mouths.push([mx, my - 6]);
    }
    // 꼭대기: 재 · 밀가루 더께 (울퉁불퉁) · 흰 알갱이
    for (let k = 0; k < 7; k++) { const x = cx + (r(50 + k) - 0.5) * Rx * 0.7, y = cy - H + 5 + r(60 + k) * 8 - Math.abs(x - cx) * 0.1; p.E(x, y, 8 + r(70 + k) * 9, 3 + r(80 + k) * 2, k % 3 ? '#3e3632' : '#4a423c'); }
    for (let k = 0; k < 12; k++) p.R(cx + (r(90 + k) - 0.5) * Rx * 0.8, cy - H + 3 + r(110 + k) * 12, 1, 1, k % 4 ? '#8a8278' : '#b8b0a2');
    // 드문 것: 꽂힌 빵삽 · 매달린 화덕 쇠문 · 발치의 무너진 벽돌
    if (hc2 >= 2 && r(130 + hc2) < 0.3) { const x = cx + (r(131) - 0.5) * 30, y = cy - H + 6, lx = x + 18 + r(132) * 10, ly = y - 44 - r(133) * 14; p.L(x, y, lx, ly, 3, '#4a3020'); p.L(x + 1, y - 1, lx + 1, ly - 1, 1, '#6a4a30'); p.poly([[lx - 7, ly - 2], [lx + 6, ly - 8], [lx + 10, ly - 26], [lx - 3, ly - 22]], '#3a2618'); p.L(lx - 6, ly - 4, lx - 2, ly - 20, 1, '#5a3c26'); }
    if (mouths.length && r(140 + hc2) < 0.35) { const [mx, my] = mouths[0], dx = r(141) < 0.5 ? -1 : 1; p.poly([[mx + dx * 12, my - 14], [mx + dx * 28, my - 6], [mx + dx * 28, my + 12], [mx + dx * 12, my + 6]], '#241e1a'); p.L(mx + dx * 13, my - 11, mx + dx * 27, my - 4, 1, '#4a403a'); for (let k = 0; k < 4; k++) p.R(mx + dx * (15 + k * 3), my - 2 + k, 2, 2, '#6a3418'); p.R(mx + dx * 12, my - 8, 2, 3, '#3a3430'); } // 경첩 하나에 매달린 녹슨 화덕 쇠문
    for (let k = 0; k < 5; k++) { const x = cx - 70 + r(150 + k) * 140, y = cy + 4 + r(160 + k) * 12; p.R(x, y, 7, 4, col(1.2)); p.R(x, y + 3, 7, 1, '#160c08'); }
    // 군데군데 불티
    for (let k = 0; k < 4; k++) p.R(cx + (r(170 + k) - 0.5) * Rx, cy - H * (0.3 + r(180 + k) * 0.5), 2, 2, r(190 + k) < 0.5 ? '#ff6a1a' : '#c2401a');
    p.finish([10, 6, 5], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) }; // 빛 번짐은 달지 않는다 (해안 전체가 불길처럼 번졌다 — 숯불은 그림 속에만)
  }
  if (theme === 'mask') {
    // 흰 회벽: 아래 검은 돌 띠 · 분칠한 듯 흰 벽 · 위로 튀어나온 갓돌. 앞면엔 가끔 웃는 가면이 걸리고 먹물이 흘러내린다
    face(L0, B0, 0, H, '#d6d0c6'); face(B0, R0, 0, H, '#aca69c');
    face(L0, B0, 0, 14, '#2a2628'); face(B0, R0, 0, 14, '#1c1a1c');
    for (let z = 22; z < H - 10; z += 18) { strip(L0, B0, z, '#c8c2b8'); strip(B0, R0, z, '#9c968c'); }
    // 갓돌 (밖으로 조금 나온다)
    const k = 0.06;
    p.poly([[P(-k, -k, H)[0], P(-k, -k, H)[1]], [P(1 + k, -k, H)[0], P(1 + k, -k, H)[1]], [P(1 + k, 1 + k, H)[0], P(1 + k, 1 + k, H)[1]], [P(-k, 1 + k, H)[0], P(-k, 1 + k, H)[1]]], '#ece8e0');
    face(P(-k, 1 + k, 0), P(1 + k, 1 + k, 0), H - 8, H, '#bcb6ac'); face(P(1 + k, 1 + k, 0), P(1 + k, -k, 0), H - 8, H, '#8e887e');
    if (!nS && r(3) < 0.45) { // 앞 왼쪽 면에 걸린 가면
      const [mx, my] = P(0.5, 1, 0); const yy = my - H * 0.56;
      p.L(mx, yy - 22, mx, yy - 10, 1, '#3a3236');
      p.E(mx, yy, 11, 14, '#f4f0e8'); p.E(mx - 2, yy - 2, 9, 11, '#fffcf6');
      p.R(mx - 6, yy - 4, 4, 2, '#2a2228'); p.R(mx + 3, yy - 4, 4, 2, '#2a2228');
      for (let q = -5; q <= 5; q++) p.R(mx + q, yy + 5 + Math.round((q * q) / 9), 1, 1, '#b8283a');
      if (r(4) < 0.5) p.R(mx - 4, yy - 2, 1, 6, '#6a1a2a'); // 핏물 눈물
    }
    for (let q = 0; q < 2; q++) if (r(10 + q) < 0.4) { const t = 0.15 + r(12 + q) * 0.7; const [x, y] = [L0[0] + (B0[0] - L0[0]) * t, L0[1] + (B0[1] - L0[1]) * t]; p.R(x, y - H + 6, 2, 16 + r(14 + q) * 40, '#2a2430'); }
    p.finish([20, 16, 18], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  if (theme === 'market') {
    // 붉은 벽돌 성벽: 칸마다 이어지는 벽 · 위는 순라길, 바깥쪽(이웃이 없는 쪽) 가장자리에만 총안 · 높은 칸은 망루
    const face2 = (a: [number, number], b: [number, number], col: string, dark: string) => {
      face(a, b, 0, H, col);
      for (let z = 10; z < H; z += 10) strip(a, b, z, dark);
      const n = 6;
      for (let row = 0; row < H / 10; row++) for (let q = 0; q < n; q++) { const t = (q + (row % 2) * 0.5) / n; if (t > 1) continue; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - row * 10; p.R(x, y - 10, 1, 10, dark); }
    };
    face2(L0, B0, '#6a3028', '#3a1612'); face2(B0, R0, '#48201c', '#24100c');
    // 60차 후속: 윗면 입체감 — 높은 칸일수록 밝은 윗면(위에서 내리는 빛) · 돌판 줄눈과 판마다 다른 밝기 · 앞 가장자리는 빛, 뒤 가장자리는 그늘
    //   (전엔 모든 칸의 윗면이 같은 색이라, 높이가 다른 칸이 붙어 있어도 한 판으로 이어져 보였다)
    const topCol = ['#3c2e29', '#4a3a34', '#5a463c', '#6a5244'][hc];
    p.poly([P(0, 0, H), P(1, 0, H), P(1, 1, H), P(0, 1, H)], topCol);
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = 0.9 + r(90 + a * 2 + b) * 0.22; p.poly([P(a / 2 + 0.03, b / 2 + 0.03, H), P((a + 1) / 2 - 0.03, b / 2 + 0.03, H), P((a + 1) / 2 - 0.03, (b + 1) / 2 - 0.03, H), P(a / 2 + 0.03, (b + 1) / 2 - 0.03, H)], shade(topCol, k)); }
    p.L(...P(0.5, 0, H), ...P(0.5, 1, H), 1, '#241a16'); p.L(...P(0, 0.5, H), ...P(1, 0.5, H), 1, '#241a16'); // 돌판 줄눈
    p.L(...P(0, 0, H), ...P(1, 0, H), 1.4, '#1e1512'); p.L(...P(0, 0, H), ...P(0, 1, H), 1.4, '#1e1512'); // 뒤 가장자리 그늘
    p.L(...P(0, 1, H), ...P(1, 1, H), 1.4, shade(topCol, 1.6)); p.L(...P(1, 1, H), ...P(1, 0, H), 1.4, shade(topCol, 1.35)); // 앞 가장자리 빛
    // 총안: 이웃 벽이 없는 가장자리마다 톱니
    const merl = (a: [number, number, number], b: [number, number, number]) => {
      for (let q = 0; q < 4; q++) {
        const t0 = q / 4 + 0.04, t1 = t0 + 0.14;
        const A = P(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, H), B = P(a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, H);
        p.poly([[A[0], A[1]], [B[0], B[1]], [B[0], B[1] - 16], [A[0], A[1] - 16]], '#7a3a30');
        p.poly([[A[0], A[1] - 16], [B[0], B[1] - 16], [B[0] + 3, B[1] - 18], [A[0] + 3, A[1] - 18]], '#9a5a4a');
      }
    };
    if (!nN) merl([0, 0, 0], [1, 0, 0]);
    if (!nW) merl([0, 0, 0], [0, 1, 0]);
    if (!nE) merl([1, 0, 0], [1, 1, 0]);
    if (!nS) merl([0, 1, 0], [1, 1, 0]);
    // 60차 후속: 해골 장대가 너무 많았다 — 장대는 칸마다 따로 정한 v ≥ 3(열에 하나 남짓)에만. 망루는 늘 깃발, 해골은 그중 일부
    const deco = v >= 3;
    if (tower) { const [tx, ty] = P(0.5, 0.5, H); p.L(tx, ty - 4, tx, ty - 40, 2, '#4a4642'); if (deco) skull(p, tx, ty - 46, 1.3, 1); p.poly([[tx + 1, ty - 40], [tx + 22, ty - 34], [tx + 1, ty - 28]], '#8a1a14'); }
    else if (deco) { const [tx, ty] = P(0.5, 0.5, H); p.L(tx, ty - 2, tx, ty - 26, 2, '#5a5652'); if (r(6) < 0.5) skull(p, tx, ty - 31, 1.0, 1); }
    for (let q = 0; q < 2; q++) if (r(20 + q) < 0.45) { const t = 0.1 + r(22 + q) * 0.8; const x = L0[0] + (B0[0] - L0[0]) * t, y = L0[1] + (B0[1] - L0[1]) * t; p.R(x, y - H + 2, 2, 16 + r(24 + q) * 50, '#6a0a08'); }
    p.finish([14, 6, 5], 0);
    return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2) };
  }
  // 언덕 (1층 화산재 · 4층 쇳돌): 칸마다 칸보다 조금 큰 둔덕을 쌓아 이웃과 겹치게 — 높이가 부드럽게 달라져 굽이치는 능선이 된다
  const ash = theme === 'ash', bog = theme === 'swamp'; // 2층: 이끼 낀 진흙 둔덕
  const base = ash ? [0x4a, 0x44, 0x3e] : bog ? [0x36, 0x3c, 0x30] : [0x34, 0x2e, 0x2c], lit = ash ? 1.18 : bog ? 1.2 : 1.14, dark = ash ? 0.7 : 0.66;
  const col = (k: number) => `rgb(${Math.round(base[0] * k)},${Math.round(base[1] * k)},${Math.round(base[2] * k)})`;
  const Rx = 86 + r(1) * 6; // 칸 반폭(64)보다 크게 — 옆 칸 둔덕과 겹친다
  for (let z = 0; z <= H; z += 2) {
    const q = z / H, k = Math.sqrt(Math.max(0, 1 - q * q * 0.94)), rx = Rx * k, ry = rx * 0.5;
    const y = cy - z;
    const shade = 0.8 + q * 0.3;
    p.E(cx, y, rx, ry, col(shade));
    // 오른쪽(그늘)과 왼쪽 위(빛)
    p.g.save(); p.g.beginPath(); p.g.rect(cx + rx * 0.18, y - ry - 1, rx + 2, ry * 2 + 2); p.g.clip(); p.E(cx, y, rx, ry, col(shade * dark / 0.78)); p.g.restore();
    if (q > 0.55) { p.g.save(); p.g.beginPath(); p.g.rect(cx - rx - 2, y - ry - 1, rx * 0.9, ry * 1.1); p.g.clip(); p.E(cx, y, rx, ry, col(shade * lit)); p.g.restore(); }
  }
  // 겉면의 결: 가로로 비스듬한 층 금 · 굴러떨어진 돌
  for (let q = 0; q < 6; q++) { const z = 8 + r(10 + q) * H * 0.8, k = Math.sqrt(1 - (z / H) ** 2) * Rx; const x0 = cx - k * (0.2 + r(16 + q) * 0.6), len = 10 + r(22 + q) * 22; p.L(x0, cy - z + k * 0.2, x0 + len, cy - z + k * 0.2 - len * 0.18, 1, col(0.5)); }
  for (let q = 0; q < 4; q++) { const x = cx - 60 + r(30 + q) * 120, y = cy + 10 + r(34 + q) * 14; p.E(x, y, 5 + r(38 + q) * 5, 3, col(0.6)); p.E(x - 1, y - 1, 3, 2, col(1.1)); }
  // 벌건 금: 둔덕 앞면을 타고 구불구불 내려온다
  const seams = bog ? 0 : ash ? 1 : 2;
  for (let q = 0; q < seams; q++) if (r(40 + q) < (ash ? 0.55 : 0.85)) {
    let x = cx + (r(44 + q) - 0.5) * Rx * 0.9;
    // 45차 후속: 점선처럼 끊겨 비처럼 보이던 것 — 이어진 금 한 줄(검붉은 테 + 가운데 주황), 가끔 곁가지
    const pts: [number, number][] = [];
    for (let z = H * (0.55 + r(46 + q) * 0.35); z > 4; z -= 5) { x += (r(Math.floor(z * 3 + q * 7)) - 0.5) * 7; const k = Math.sqrt(Math.max(0, 1 - (z / H) ** 2)) * Rx; const dx = Math.max(-k * 0.9, Math.min(k * 0.9, x - cx)); pts.push([cx + dx, cy - z + Math.sqrt(Math.max(0, 1 - (dx / Math.max(1, k)) ** 2)) * k * 0.5]); }
    for (let k = 1; k < pts.length; k++) p.L(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 3, '#8a2a12');
    for (let k = 1; k < pts.length; k++) p.L(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 1, k % 3 ? '#ff8a2a' : '#ffb04a');
    if (pts.length > 4 && r(60 + q) < 0.6) { const [bx, by] = pts[Math.floor(pts.length / 2)], sx = r(62 + q) < 0.5 ? -1 : 1; p.L(bx, by, bx + sx * 9, by + 6, 2, '#8a2a12'); p.L(bx, by, bx + sx * 9, by + 6, 1, '#e8601a'); }
  }
  if (ash && r(70) < 0.3) { // 꼭대기의 현무암 기둥
    const x = cx + (r(71) - 0.5) * 30, y = cy - H + 6; const hh = 26 + r(73) * 36, ww = 11 + r(74) * 7;
    p.poly([[x - ww, y], [x, y + 5], [x, y - hh + 5], [x - ww, y - hh]], '#2c2624'); p.poly([[x, y + 5], [x + ww, y], [x + ww, y - hh], [x, y - hh + 5]], '#191514'); p.poly([[x - ww, y - hh], [x, y - hh - 5], [x + ww, y - hh], [x, y - hh + 5]], '#4a423e');
  }
  if (bog) { // 2층: 흘러내린 이끼 · 물 자국 · 꼭대기의 마른 갈대 · 가끔 죽은 나무 그루터기 · 발치의 웅덩이
    for (let q = 0; q < 7; q++) { const z = H * (0.35 + r(100 + q) * 0.55), k = Math.sqrt(Math.max(0, 1 - (z / H) ** 2)) * Rx, x = cx - k * 0.85 + r(108 + q) * k * 1.7, len = 6 + r(116 + q) * 16; p.R(x, cy - z + k * 0.35, 2, len, q % 2 ? 'rgba(30,48,26,0.85)' : 'rgba(64,82,44,0.75)'); }
    for (let q = 0; q < 9; q++) { const x = cx + (r(124 + q) - 0.5) * Rx * 0.9, y = cy - H + 6 + r(134 + q) * 10, h2 = 8 + r(144 + q) * 14; p.L(x, y, x + (r(154 + q) - 0.5) * 6, y - h2, 1, q % 3 ? '#8a7a4a' : '#5e5434'); }
    if (r(164) < 0.3) { const x = cx + (r(165) - 0.5) * 34, y = cy - H + 8; p.L(x, y, x - 2, y - 26, 5, '#2a2420'); p.L(x - 2, y - 20, x - 12, y - 30, 2, '#2a2420'); p.L(x - 1, y - 24, x + 8, y - 36, 2, '#2a2420'); }
    p.E(cx + 34, cy + 14, 22, 6, 'rgba(36,52,44,0.85)'); p.E(cx + 30, cy + 12, 10, 2, 'rgba(120,150,120,0.35)');
  }
  if (!ash && !bog) { // 4층: 꼭대기에 꽂힌 녹슨 쇠말뚝 · 불티
    if (r(75) < 0.35) { const x = cx + (r(76) - 0.5) * 40, y = cy - H + 4; p.L(x, y, x + 3, y - 30, 3, '#4a2a1c'); p.L(x + 3, y - 30, x + 5, y - 34, 2, '#6a3a22'); }
    for (let q = 0; q < 4; q++) { const x = cx + (r(80 + q) - 0.5) * Rx, y = cy - H * (0.4 + r(84 + q) * 0.5); p.R(x, y, 2, 2, r(88 + q) < 0.5 ? '#ff6a1a' : '#c2401a'); }
  }
  p.finish([10, 7, 6], 0);
  return { canvas: p.c, ax: 0.5, ay: cy / (H1 * 2), glow: !ash && !bog && r(90) < 0.25 ? [0, -H / 2] : undefined, glowTint: 0xff5a1a };
}

function crag(theme: Theme, v: number, o: number, r: (k: number) => number): HPic {
  if (theme === 'ash') {
    // 현무암 기둥 무더기: 육각 기둥 3~5개, 틈마다 용암이 흐르는 금
    const h = 86 + Math.floor(r(1) * 60);
    const p = pen(70, h + 14);
    const base = (h + 8) * 2;
    p.E(70, base, 62, 12, '#1a0806');
    const n = 2 + Math.floor(r(2) * 2);
    const cols = Array.from({ length: n }, (_, k) => ({ x: 34 + (k / Math.max(1, n - 1)) * 72 + (r(k + 3) - 0.5) * 14, w: 30 + r(k + 9) * 18, ht: (0.5 + r(k + 15) * 0.5) * h * 2 }));
    cols.sort((a, b) => b.ht - a.ht);
    for (const c of cols) {
      const x0 = c.x - c.w / 2, x1 = c.x + c.w / 2, top = base - c.ht;
      p.poly([[x0, base], [c.x, base + 6], [c.x, top + 6], [x0, top]], '#2c2624');
      p.poly([[c.x, base + 6], [x1, base], [x1, top], [c.x, top + 6]], '#191514');
      p.poly([[x0, top], [c.x, top - 6], [x1, top], [c.x, top + 6]], '#4a423e');
      for (let y = top + 20; y < base - 10; y += 16 + Math.floor(r(Math.floor(y)) * 18)) p.R(x0 + 2, y, c.w / 2 - 3, 1, '#3c3532');
      // 용암 금: 구불구불 아래로
      if (r(Math.floor(c.x)) < 0.75) {
        let cx = c.x + (r(Math.floor(c.x) + 1) - 0.5) * c.w * 0.5;
        for (let y = top + 14 + r(Math.floor(c.x) + 2) * 30; y < base - 2; y += 2) { cx += (r(Math.floor(y + c.x)) - 0.5) * 2.4; cx = Math.max(x0 + 3, Math.min(x1 - 3, cx)); p.R(cx - 1, y, 3, 2, '#c23a10'); p.R(cx, y, 1, 2, '#ffb03a'); }
      }
    }
    // 발치의 굴러떨어진 돌
    for (let k = 0; k < 5; k++) { const x = 16 + r(k + 50) * 108, y = base - 2 + r(k + 55) * 6; p.E(x, y, 6 + r(k + 58) * 6, 4, '#24201e'); p.E(x - 2, y - 2, 4, 2, '#3a3430'); }
    p.finish([8, 4, 4]);
    for (let k = 0; k < 10; k++) { const x = 20 + r(k + 60) * 100; p.R(x, base - 4 - r(k + 70) * 6, 3, 2, '#ff8a2a'); }
    return { canvas: p.c, ax: 0.5, ay: base / (2 * (h + 14)) };
  }
  if (theme === 'swamp') {
    // 이끼 낀 바위산: 들쭉날쭉한 능선, 왼쪽 위에서 오는 흐린 빛, 아래에 깔린 안개
    const h = 110 + Math.floor(r(1) * 70);
    const W1 = 84;
    const p = pen(W1, h + 16);
    const base = (h + 8) * 2, cx = W1, peakX = cx + (r(2) - 0.5) * 40, top = base - h * 2;
    const ridge: [number, number][] = [[6, base]];
    for (let k = 1; k < 8; k++) { const t = k / 8, x = 6 + t * (W1 * 2 - 12); const peak = 1 - Math.abs(x - peakX) / (W1 * 0.95); ridge.push([x, base - Math.max(18, peak * h * 2) + (r(k + 5) - 0.5) * 26]); }
    ridge.push([W1 * 2 - 6, base]);
    p.poly(ridge, '#262a22');
    // 빛 받는 왼쪽 면
    const lit: [number, number][] = ridge.filter(([x]) => x <= peakX + 4).concat([[peakX, base]]);
    p.poly(lit, '#3a4034');
    for (let k = 0; k < 9; k++) { const y = top + 30 + k * ((base - top - 40) / 9), x = 20 + r(k + 30) * (W1 * 2 - 60); p.R(x, y, 18 + r(k + 40) * 30, 2, '#1c1f19'); }
    for (let k = 0; k < 14; k++) { const x = 16 + r(k + 50) * (W1 * 2 - 40), y = top + 40 + r(k + 60) * (base - top - 50); p.E(x, y, 5 + r(k + 70) * 8, 2.4, k % 2 ? '#4a5a2a' : '#3e4e24'); }
    for (let k = 0; k < 3; k++) { const x = 30 + r(k + 90) * (W1 * 2 - 60), y = base - 30 - r(k + 95) * 60; p.L(x, y, x + 10, y - 22, 2, '#1a1a12'); p.L(x + 10, y - 22, x + 18, y - 26, 1, '#1a1a12'); }
    p.finish([10, 12, 8]);
    // 안개: 반투명 띠 (테두리 뒤에 덧칠)
    p.g.globalAlpha = 0.22;
    for (let k = 0; k < 6; k++) p.E(20 + k * 28 + r(k + 120) * 10, base - 6 - r(k + 130) * 16, 30 + r(k + 140) * 16, 8, '#a8b89a');
    p.g.globalAlpha = 1;
    return { canvas: p.c, ax: 0.5, ay: base / (2 * (h + 16)) };
  }
  // 피의 시장: 가시 박힌 붉은 벽돌 성벽 (o = 0: i 방향, 1: j 방향, 2: 망루)
  const tower = o === 2;
  const Hh = tower ? 128 : 96;
  const p = pen(72, Hh + 70);
  const ox = 72, oy = (Hh + 52) * 2; // 칸 가운데 바닥
  const dir = o === 1 ? -1 : 1;
  const brick = (x0: number, y0: number, x1: number, y1: number, ht: number, face: string, dark: string, slope: number) => {
    const n = Math.max(1, Math.round(Math.abs(x1 - x0)));
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      p.R(x, y - ht, 1, ht, face);
      for (let yy = 8; yy < ht; yy += 8) { const off = (Math.floor(yy / 8) % 2) * 6; if (((k + off) % 12) === 0) p.R(x, y - yy, 1, 8, dark); p.R(x, y - yy, 1, 1, dark); }
    }
    void slope;
  };
  if (tower) {
    const s = 30;
    brick(ox - s * 2, oy - s, ox, oy, Hh * 2, '#5a2a24', '#2a1210', 0.5);
    brick(ox, oy, ox + s * 2, oy - s, Hh * 2, '#3e1c18', '#1e0c0a', -0.5);
    p.poly([[ox - s * 2, oy - s - Hh * 2], [ox, oy - Hh * 2 - s * 2], [ox + s * 2, oy - s - Hh * 2], [ox, oy - Hh * 2]], '#6a3a30');
    for (let k = 0; k < 4; k++) { const x = ox - s * 2 + 10 + k * 30; p.R(x, oy - Hh * 2 - s - 14 + (k > 1 ? (k - 1.5) * 10 : (1.5 - k) * -10), 12, 16, '#5a2a24'); }
    skull(p, ox, oy - Hh * 2 - s - 26, 1.3, 1);
    p.L(ox, oy - Hh * 2 - s - 12, ox, oy - Hh * 2 - s - 36, 2, '#4a4642');
  } else {
    const ax = ox - 64 * dir, ay = oy - 32, bx = ox + 64 * dir, by = oy + 32; // 칸을 가로지르는 바닥 선 (2배)
    const th = 10; // 두께 (뒤쪽으로)
    const tx = dir * th, ty = -th / 2;
    brick(Math.min(ax, bx), dir > 0 ? ay : by, Math.max(ax, bx), dir > 0 ? by : ay, Hh * 2, '#5a2a24', '#2a1210', 0.5);
    p.poly([[ax, ay - Hh * 2], [bx, by - Hh * 2], [bx + tx, by - Hh * 2 + ty], [ax + tx, ay - Hh * 2 + ty]], '#6a3a30');
    // 톱니 (총안)
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4 + 0.03, t1 = t0 + 0.14;
      const x0 = ax + (bx - ax) * t0, y0 = ay + (by - ay) * t0, x1 = ax + (bx - ax) * t1, y1 = ay + (by - ay) * t1;
      p.poly([[x0, y0 - Hh * 2], [x1, y1 - Hh * 2], [x1, y1 - Hh * 2 - 16], [x0, y0 - Hh * 2 - 16]], '#5a2a24');
      p.poly([[x0, y0 - Hh * 2 - 16], [x1, y1 - Hh * 2 - 16], [x1 + tx, y1 - Hh * 2 - 16 + ty], [x0 + tx, y0 - Hh * 2 - 16 + ty]], '#7a4a3e');
    }
    // 쇠 가시와 꽂힌 해골
    for (let k = 0; k < 5; k++) {
      const t = (k + 0.5) / 5, x = ax + (bx - ax) * t + tx / 2, y = ay + (by - ay) * t - Hh * 2 + ty / 2;
      if (k % 2 === 1) { p.L(x, y, x, y - 22, 2, '#5a5652'); if ((v + k) % 3 === 0) skull(p, x, y - 26, 1.0, dir); }
    }
    // 위에서 흘러내린 핏자국
    for (let k = 0; k < 4; k++) {
      const t = r(k + 10), x = ax + (bx - ax) * t, y = ay + (by - ay) * t - Hh * 2 + 6;
      p.R(x, y, 2, 20 + r(k + 20) * 70, '#6a0a08');
    }
  }
  p.finish([10, 4, 4]);
  return { canvas: p.c, ax: 0.5, ay: oy / (2 * (Hh + 70)) };
}

/** 마을 울타리 한 칸: 1층 그을린 뾰족 말뚝(가끔 해골), 2층 갈대 울(뼈 부적), 3층 낮은 돌담 */
/** 95차: 둥근 · 팔각 · 마름모 · 톱니 마을 둘레를 따라 놓인 매끈한 담 한 토막 (o = 65536 + 끝점 넷 + 기둥 표시) — 낮은 돌담 · 덮개돌 · 문 쪽 끝 돌기둥 */
function curveFence(theme: Theme, v: number, o: number): HPic {
  let q = o - 65536; const flags = q % 4; q = Math.floor(q / 4);
  const d = (n: number) => (n - 24) * 0.05; const by = d(q % 49); q = Math.floor(q / 49); const bx = d(q % 49); q = Math.floor(q / 49); const ay = d(q % 49); q = Math.floor(q / 49); const ax = d(q % 49);
  const p = pen(150, 130), ox = 150, oy = 160;
  const S = (x: number, y: number): [number, number] => [ox + (x - y) * 64, oy + (x + y) * 32];
  const H = 30;
  const STONE2: Partial<Record<Theme, [string, string, string]>> = { forge: ['#3e3432', '#241c1a', '#5e504a'], mask: ['#8a827a', '#5a524c', '#b0a89e'], mirror: ['#6a707c', '#3a3e48', '#a8b0bc'], forest: ['#3a3a2c', '#1e1e14', '#5a5a44'], clock: ['#5a5244', '#2e2820', '#8a7a5a'] };
  const [base, dark, cap] = STONE2[theme] ?? ['#4a3c36', '#2a201c', '#6e5e56'];
  // 두께 있는 담 (0.09칸 반두께): 카메라 쪽 옆면 → 덮개돌 윗면. 옆면 밝기는 +j(왼쪽 앞)를 볼수록 밝고 +i(오른쪽 앞)를 볼수록 어둡다
  const L2 = Math.hypot(bx - ax, by - ay) || 1, T = 0.09;
  let ni = -(by - ay) / L2, nj = (bx - ax) / L2; if (ni + nj < 0) { ni = -ni; nj = -nj; }
  const kf = 0.64 + 0.36 * (nj * nj);
  const F0 = S(ax + ni * T, ay + nj * T), F1 = S(bx + ni * T, by + nj * T), K0 = S(ax - ni * T, ay - nj * T), K1 = S(bx - ni * T, by - nj * T);
  const up = (q2: [number, number], z: number): [number, number] => [q2[0], q2[1] - z];
  p.poly([F0, F1, up(F1, H), up(F0, H)], shade2(base, kf));
  const steps = Math.max(2, Math.round(L2 / 0.22));
  for (let k = 1; k < steps; k++) { const t = k / steps, x = F0[0] + (F1[0] - F0[0]) * t, y = F0[1] + (F1[1] - F0[1]) * t; p.R(x, y - H, 1, H, shade2(base, kf * 0.72)); } // 돌 이음
  for (const z of [11, 21]) for (let k = 0; k <= 40; k++) { const t = k / 40; p.R(F0[0] + (F1[0] - F0[0]) * t, F0[1] + (F1[1] - F0[1]) * t - z, 1, 1, dark); }
  for (let k = 0; k < 6; k++) { const t = hash(k, v, 3), x = F0[0] + (F1[0] - F0[0]) * t, y = F0[1] + (F1[1] - F0[1]) * t; p.R(x, y - 4 - hash(v, k, 5) * 20, 2, 2, shade2(base, kf * 1.18)); } // 돌결
  p.poly([up(F0, H), up(F1, H), up(K1, H), up(K0, H)], shade2(cap, 0.92));
  p.poly([up(F0, H + 5), up(F1, H + 5), up(K1, H + 5), up(K0, H + 5)], cap);
  p.poly([up(F0, H), up(F1, H), up(F1, H + 5), up(F0, H + 5)], shade2(cap, kf * 0.85));
  const [x0, y0] = S(ax, ay), [x1, y1] = S(bx, by);
  const post = (x: number, y: number) => { p.R(x - 10, y - H - 18, 20, H + 18, shade2(base, 1.08)); p.R(x - 10, y - H - 18, 7, H + 18, shade2(base, 1.25)); p.R(x - 12, y - H - 22, 24, 6, cap); p.R(x + 4, y - H - 18, 6, H + 18, shade2(base, 0.8)); };
  if (flags & 1) post(x0, y0); if (flags & 2) post(x1, y1);
  p.finish();
  return { canvas: p.c, ax: 0.5, ay: oy / 260 };
}
const shade2 = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k))).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`; };

function villageFence(theme: Theme, v: number, o: number, r: (k: number) => number): HPic {
  if (o >= 65536) return curveFence(theme, v, o);
  // o: 0 = i 방향 곧은 담 · 1 = j 방향 · 2 = 기둥만(예전) · 95차 16+방향표(1 +i · 2 -i · 4 +j · 8 -j) = 이웃 울타리 쪽으로만 반 칸씩 뻗고 가운데 기둥
  const p = pen(68, 72);
  const ox = 68, oy = 108; // 칸 가운데 바닥 (2배)
  const along = (axis: number, t: number): [number, number] => { const dir = axis === 1 ? -1 : 1; return [ox + dir * t * 128 - dir * 64, oy - 32 + t * 64]; };
  const m = o >= 16 ? o - 16 : 0;
  const back: [number, number, number][] = [], front: [number, number, number][] = [];
  if (o === 0) back.push([0, 0, 1]); else if (o === 1) back.push([1, 0, 1]);
  if (m & 2) back.push([0, 0, 0.5]); if (m & 8) back.push([1, 0, 0.5]); if (m & 1) front.push([0, 0.5, 1]); if (m & 4) front.push([1, 0.5, 1]);
  const post = o === 2 || o >= 16;
  const segT = (sg: [number, number, number], n: number, f: (t: number, k: number, axis: number) => void) => { const [axis, t0, t1] = sg, cnt = Math.max(1, Math.round(n * (t1 - t0))); for (let k = 0; k < cnt; k++) f(t0 + (k + 0.5) / cnt * (t1 - t0), k + Math.round(t0 * n), axis); };
  if (theme === 'ash') {
    const stake = (x: number, y: number, h: number, k: number, d2: number) => {
      p.poly([[x - 4, y], [x + 4, y], [x + 4, y - h], [x, y - h - 10], [x - 4, y - h]], '#2a1e18');
      p.R(x - 4, y - h, 2, h, '#4a3a2e');
      p.R(x - 1, y - h - 8, 2, 4, '#c84a1a');
      if ((v + k) % 7 === 0) skull(p, x, y - h - 14, 0.9, d2);
    };
    const run = (sg: [number, number, number]) => { const [axis, t0, t1] = sg; for (const ry of [24, 44]) for (let t = t0; t <= t1; t += 1 / 64) { const [x, y] = along(axis, t); p.R(x - 1, y - ry, 2, 3, '#5a4636'); } segT(sg, 8, (t, k, ax) => { const [x, y] = along(ax, t); stake(x, y + 1, 50 + ((v + k) % 3) * 6 + r(k) * 4, k, ax === 1 ? -1 : 1); }); };
    back.forEach(run); if (post) stake(ox, oy, 70, 0, 1); front.forEach(run);
  } else if (theme === 'swamp') {
    const run = (sg: [number, number, number]) => { const [axis, t0, t1] = sg; segT(sg, 22, (t, k, ax) => { const [x, y] = along(ax, t); const h = 40 + r(k) * 22; p.R(x - 2, y - h, 4, h, k % 3 ? '#6a6238' : '#7e7646'); p.R(x - 2, y - h, 1, h, '#948a56'); p.R(x - 1, y - h - 6, 2, 7, '#8a8a4a'); }); for (const ry of [16, 32]) for (let t = t0; t <= t1; t += 1 / 64) { const [x, y] = along(axis, t); p.R(x - 1, y - ry, 2, 3, '#3a2e18'); } };
    back.forEach(run);
    if (post) { p.L(ox, oy, ox, oy - 74, 6, '#3a3220'); skull(p, ox, oy - 80, 1, 1); }
    front.forEach(run);
    if (o < 2 && v % 2 === 0) { const [x, y] = along(o, 0.5); p.L(x, y - 30, x, y - 22, 1, '#2a2414'); bone(p, x - 5, y - 18, x + 5, y - 20, 2); p.R(x - 1, y - 16, 2, 6, '#6a1a12'); }
  } else {
    // 낮은 돌담: 돌 줄 둘 + 덮개돌 · 꺾이는 곳 · 끝은 돌기둥
    const H = 30;
    const run = (sg: [number, number, number]) => { const [axis, t0, t1] = sg; for (let t = t0; t <= t1; t += 1 / 128) {
      const [x, y] = along(axis, t);
      p.R(x, y - H, 1, H, axis === 1 ? '#40342f' : '#4a3c36');
      const k = Math.floor(t * 128);
      if (k % 14 === 0) p.R(x, y - H, 1, H, '#2a201c');
      p.R(x, y - 15, 1, 1, '#2a201c');
      p.R(x, y - H - 6, 1, 6, '#6e5e56');
    } };
    back.forEach(run);
    if (post) { p.R(ox - 12, oy - H - 18, 24, H + 18, '#5a4a44'); p.R(ox - 12, oy - H - 18, 8, H + 18, '#6e5c54'); p.R(ox - 14, oy - H - 22, 28, 6, '#7a6a60'); }
    front.forEach(run);
  }
  p.finish();
  return { canvas: p.c, ax: 0.5, ay: oy / 144 };
}

/**
 * 지옥의 나무 (o = 종류)
 * 1층 재: 0 숯 나무(갈라진 틈마다 불씨가 흐르고 가지 끝은 재로 하얗다) · 1 뼈나무(등뼈 줄기, 긴 뼈 가지, 힘줄에 매달린 해골 열매)
 * 2층 늪: 0 부푼 썩은 나무(물 위로 휜 뿌리, 입처럼 벌어진 구멍, 늘어진 이끼, 병든 버섯 빛) · 1 손 덤불(진흙에서 뻗어 나온 마른 팔들)
 * 3층 시장: 0 가시 나무(비틀린 붉은 줄기, 가시, 핏빛 잎, 사슬에 매단 동전 추와 값표) · 1 피 묻은 뼈나무
 */
function hellTree(theme: Theme, v: number, o: number, r: (k: number) => number): HPic {
  if (theme === 'swamp' && o === 1) return handBush(r);
  if (o === 1) return boneTree(theme, r);
  if (theme === 'swamp') return rotTree(r);
  if (theme === 'market') return thornTree(r);
  if (theme === 'mirror') return glassTree(r);
  if (theme === 'prison') return chainTree(r);
  if (theme === 'forest') return huntTree(r, v);
  if (theme === 'clock') return frozenTree(r);
  if (theme === 'rot') return moldTree(r);
  if (theme === 'archive') return pageTree(r);
  if (theme === 'palace') return gildTree(r);
  if (theme === 'abyss') return starTree(r);
  if (theme === 'well') return dryTree(r, v);
  return emberTree(r);
}
/** 206차 15층: 뿌리째 말라 죽은 나무 — 껍질이 벗겨져 뼈처럼 하얀 줄기 · 비틀린 가지 · 갈라진 흙 위로 드러난 뿌리 · 가끔 가지에 걸린 빈 두레박과 끊긴 줄 */
function dryTree(r: (k: number) => number, v: number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#9a8a74', hi = '#d8ccb6', lo = '#5a4c3c';
  p.E(bx, by + 2, 34, 7, '#3a2a1c'); // 그림자
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.05 + k * 0.15), L2 = 16 + r(k + 30) * 14; p.L(bx, by - 2, bx - Math.cos(a) * L2 * 1.6, by + Math.sin(a) * L2 * 0.45 - 2, 4.5 - (k % 2), k % 3 ? bark : lo, 1.2); } // 드러난 뿌리
  const tx = bx + (r(1) - 0.5) * 22, ty = 104;
  const mx = (bx + tx) / 2 + (r(4) - 0.5) * 18, my = (by + ty) / 2;
  p.L(bx, by - 4, mx, my, 15, bark, 11); p.L(mx, my, tx, ty, 11, bark, 7); // 비틀린 줄기
  p.L(bx - 5, by - 6, mx - 4, my, 3, hi, 2); p.L(mx - 3, my, tx - 3, ty, 2, hi, 1.5);
  p.L(bx + 5, by - 8, mx + 5, my + 2, 2, lo, 1.5);
  for (let k = 0; k < 4; k++) { const y = by - 20 - k * 18, x = bx + (mx - bx) * ((by - y) / (by - my)); p.L(x - 2, y, x + 3, y - 9, 1, lo); } // 갈라진 껍질 결
  const tips: [number, number][] = [];
  for (let k = 0; k < 5; k++) {
    const y0 = ty + 6 + k * 9, d = k % 2 ? 1 : -1, x0 = tx + (mx - tx) * (k * 0.16);
    const x1 = x0 + d * (16 + r(k + 3) * 24), y1 = y0 - 22 - r(k + 9) * 30;
    p.L(x0, y0, x1, y1, 6, bark, 2);
    if (r(k + 14) < 0.5) p.L(x1, y1, x1 + d * 8, y1 - 10, 2, bark, 1); else p.R(x1 - 2, y1 - 2, 4, 3, hi); // 부러진 끝
    tips.push([x1, y1]);
  }
  p.L(tx, ty, tx + (r(2) - 0.5) * 12, ty - 30, 6, bark, 2);
  if (v % 3 === 0 && tips.length) { // 빈 두레박 · 끊긴 줄
    const [x, y] = tips[1] ?? tips[0];
    p.L(x, y, x + 2, y + 28, 1, '#6a5238');
    const bx2 = x + 2, by2 = y + 30;
    p.poly([[bx2 - 7, by2], [bx2 + 7, by2], [bx2 + 5, by2 + 11], [bx2 - 5, by2 + 11]], '#5a3e26'); p.R(bx2 - 7, by2, 14, 2, '#3a2a1a'); p.R(bx2 - 5, by2 + 5, 10, 1, '#2a1c10'); p.E(bx2, by2 + 1, 6, 1.5, '#1a120a');
    p.L(tips[3]?.[0] ?? x, tips[3]?.[1] ?? y, (tips[3]?.[0] ?? x) - 3, (tips[3]?.[1] ?? y) + 16, 1, '#6a5238'); // 끊겨 늘어진 줄
  }
  p.finish([20, 14, 9]);
  for (let k = 0; k < 6; k++) p.R(bx - 30 + r(k + 90) * 60, by - 6 + r(k + 95) * 10, 2, 1, '#e8e0d2'); // 소금 가루
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 206차 15층 갈쇠의 우물 밑바닥: 가둔 물 항아리(o 0 큰 독 · 1 작은 단지 둘 · 2 뚜껑 덮어 사슬로 묶은 독) · 종유석에서 떨어지는 물방울(아래 작은 웅덩이) */
function lairProp(kind: 'waterjar' | 'drip', o: number, r: (k: number) => number): HPic {
  if (kind === 'drip') {
    const p = pen(30, 70), cx = 30, by = 132;
    p.E(cx, by, 18, 5, '#16242a'); p.E(cx - 3, by - 1, 12, 3, '#2a4a54'); p.E(cx + 4, by, 3, 1, '#8ab8c8'); // 바닥 웅덩이 · 비친 빛
    for (let k = 0; k < 3; k++) p.E(cx, by, 6 + k * 5, 1.4 + k * 1.2, k === 1 ? 'rgba(120,170,190,0.0)' : '#1c3038');
    const st = (x: number, y: number, h: number, w: number) => { for (let k = 0; k <= h; k += 1) { const q = k / h; p.R(x - w * (1 - q) / 2, y + k, Math.max(1, w * (1 - q)), 1, q < 0.4 ? '#4a4238' : '#3a342c'); } p.R(x - w / 2, y, w * 0.3, h * 0.5, '#6a5e50'); };
    st(cx - 6, 6, 40 + r(1) * 16, 9); st(cx + 7, 4, 26 + r(2) * 10, 6); st(cx + 1, 2, 54 + r(3) * 10, 7);
    p.finish([8, 8, 9]);
    p.R(cx + 1, 66 + r(4) * 20, 1, 3, '#9ad8e8'); p.R(cx + 1, 100 + r(5) * 16, 1, 2, '#c8f0f8'); // 떨어지는 물방울
    return { canvas: p.c, ax: 0.5, ay: by / 140, glow: [0, -2], glowTint: 0x3a7a8a, glowScale: 0.22 };
  }
  const p = pen(36, 40), cx = 36, by = 70;
  p.E(cx, by + 2, 26, 7, '#0a0806'); p.E(cx + 2, by + 3, 30, 5, '#16222a'); // 젖은 바닥 · 새어 나온 물
  const jar = (x: number, y: number, s: number, lid: boolean) => {
    for (let z = 0; z <= 30 * s; z++) { const q = z / (30 * s), w = s * (13 + Math.sin(q * Math.PI * 0.95) * 7 - (q > 0.85 ? (q - 0.85) * 40 : 0)); p.E(x, y - z, w, w * 0.32, q < 0.5 ? '#3a2a1e' : '#4a3626'); }
    p.g.save(); p.g.beginPath(); p.g.rect(x + 3 * s, y - 34 * s, 30 * s, 40 * s); p.g.clip(); for (let z = 0; z <= 30 * s; z += 2) { const q = z / (30 * s), w = s * (13 + Math.sin(q * Math.PI * 0.95) * 7); p.E(x, y - z, w, w * 0.32, '#2a1e14'); } p.g.restore();
    p.E(x, y - 30 * s, 9 * s, 3 * s, '#2a1e14'); p.E(x, y - 30 * s, 7 * s, 2.2 * s, lid ? '#5a4a3a' : '#0e1a1e');
    if (!lid) { p.E(x - 1, y - 30 * s, 5 * s, 1.4 * s, '#2a4a56'); p.R(x - 3 * s, y - 30 * s, 2, 1, '#9ad8e8'); } // 가득 찬 검은 물
    p.L(x - 12 * s, y - 14 * s, x + 12 * s, y - 14 * s, 1, '#6a5440'); p.R(x - 10 * s, y - 22 * s, 4 * s, 6 * s, '#5a4632'); // 띠 · 빛
    for (let k = 0; k < 4; k++) p.R(x - 8 * s + r(k + 10) * 16 * s, y - 8 * s + r(k + 20) * 6, 1, 3, '#6a96a6'); // 겉에 맺힌 물방울
    if (lid) { p.L(x - 14 * s, y - 26 * s, x + 14 * s, y - 20 * s, 2, '#5a5e60'); p.L(x - 12 * s, y - 18 * s, x + 13 * s, y - 28 * s, 2, '#4a4e50'); p.R(x - 3, y - 24 * s, 6, 5, '#7a7e80'); } // 사슬 · 자물쇠
  };
  if (o === 1) { jar(cx - 12, by - 2, 0.75, false); jar(cx + 12, by + 2, 0.85, false); } else jar(cx, by, 1.15, o === 2);
  p.finish([8, 6, 5]);
  return { canvas: p.c, ax: 0.5, ay: by / 80 };
}
/** 59차 6층: 은빛으로 굳은 죽은 나무 — 가지 끝마다 잎 대신 날카로운 거울 조각이 매달려 빛난다 */
function glassTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#5a6270', hi = '#9aa4b4';
  p.E(bx, by + 2, 30, 6, '#2a2e38');
  const tx = bx + (r(1) - 0.5) * 16, ty = 100;
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * (16 + r(sd + 5) * 10), by + 1, 6, bark, 3);
  p.L(bx, by - 2, tx, ty, 15, bark, 8); p.L(bx - 5, by - 4, tx - 4, ty, 3, hi, 1.5);
  for (let k = 0; k < 6; k++) {
    const y0 = ty + 4 + k * 7, d = k % 2 ? 1 : -1, x1 = tx + d * (16 + r(k + 3) * 26), y1 = y0 - 26 - r(k + 9) * 34;
    p.L(tx, y0, x1, y1, 6, bark, 2);
    const sx = x1 + d * 4, sy = y1 + 2;
    p.poly([[sx, sy], [sx + d * 7, sy + 4], [sx + d * 2, sy + 16]], '#c8d4e4'); p.poly([[sx, sy], [sx + d * 2, sy + 16], [sx - d * 3, sy + 8]], '#8a94a4'); p.R(sx + d * 2, sy + 4, 2, 2, '#ffffff');
  }
  p.L(tx, ty, tx + (r(2) - 0.5) * 14, 20, 7, bark, 2);
  p.finish([14, 16, 22]);
  for (let k = 0; k < 5; k++) p.R(bx - 40 + r(k + 90) * 80, 30 + r(k + 95) * 110, 2, 2, '#eef4ff');
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 59차 7층: 소금에 절어 하얗게 바랜 죽은 나무 — 가지마다 녹슨 사슬과 빈 족쇄가 늘어져 흔들린다 */
function chainTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#8a8478', hi = '#b8b0a2';
  p.E(bx, by + 2, 32, 7, '#14181a');
  const tx = bx + (r(1) - 0.5) * 18, ty = 98;
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * (18 + r(sd + 5) * 10), by + 1, 7, bark, 3);
  p.L(bx, by - 2, tx, ty, 16, bark, 8); p.L(bx - 6, by - 4, tx - 4, ty, 3, hi, 1.5);
  for (let k = 0; k < 5; k++) {
    const y0 = ty + 6 + k * 8, d = k % 2 ? 1 : -1, x1 = tx + d * (18 + r(k + 3) * 26), y1 = y0 - 22 - r(k + 9) * 30;
    p.L(tx, y0, x1, y1, 6, bark, 2.5);
    if (r(k + 20) < 0.75) { const len = 18 + r(k + 30) * 30; for (let q = 0; q < len; q += 5) { p.E(x1, y1 + q, 2.2, 3, q % 10 ? '#5a3a24' : '#7a5a3a'); } p.E(x1, y1 + len + 4, 5, 3, '#3a3e42'); p.E(x1, y1 + len + 4, 3, 1.5, 'rgba(0,0,0,0)'); }
  }
  p.L(tx, ty, tx + (r(2) - 0.5) * 14, 22, 7, bark, 2);
  p.finish([10, 10, 10]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 60차 8층: 검은 바늘잎나무 — 줄기는 숯처럼 검고 층층이 처진 바늘잎. 가끔 가지에 사냥한 짐승의 가죽 · 뿔 · 밧줄이 걸려 있다 */
function huntTree(r: (k: number) => number, v: number): HPic {
  const p = pen(64, 120);
  const bx = 64, by = 232, bark = '#16130e', hi = '#3a3226';
  p.E(bx, by + 2, 36, 8, '#060804');
  const ht = 150 + r(1) * 60, top = by - ht;
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * (14 + r(sd + 5) * 10), by + 2, 6, bark, 2);
  p.L(bx, by, bx, top, 12, bark, 4); p.L(bx - 4, by - 4, bx - 2, top + 20, 2, hi, 1);
  const tiers = 6;
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), y = by - 46 - t * (ht - 50), w = 50 - t * 38 + r(k + 10) * 8;
    p.poly([[bx - w, y + 12], [bx + w, y + 12], [bx + w * 0.3, y - 18], [bx - w * 0.3, y - 18]], '#0e140a');
    p.poly([[bx - w * 0.9, y + 10], [bx + w * 0.2, y + 10], [bx - w * 0.1, y - 14]], '#1a2412');
    for (let q = 0; q < 6; q++) p.R(bx - w + r(k * 9 + q) * w * 2, y + 10 + r(k * 13 + q) * 4, 1, 4, '#0a0e06'); // 처진 바늘잎 끝
  }
  p.poly([[bx - 6, top + 16], [bx + 6, top + 16], [bx, top - 10]], '#0e140a');
  if ((v + 1) % 3 === 0) { // 가지에 걸린 사냥감
    const x = bx + (r(30) < 0.5 ? -1 : 1) * (18 + r(31) * 10), y = by - 80 - r(32) * 30;
    p.L(x, y - 14, x, y, 1, '#8a7a5a');
    if (r(33) < 0.5) { p.E(x, y + 12, 7, 12, '#4a3020'); p.E(x - 2, y + 9, 4, 8, '#6a4a30'); p.R(x - 1, y + 22, 2, 6, '#7a1a14'); } // 매달린 가죽
    else { skull(p, x, y + 6, 0.9, 1); p.L(x - 4, y + 2, x - 12, y - 10, 2, '#c8c0a0'); p.L(x + 4, y + 2, x + 12, y - 10, 2, '#c8c0a0'); } // 뿔 두개골
  }
  p.finish([4, 6, 3]);
  return { canvas: p.c, ax: 0.5, ay: by / 240 };
}
/** 60차 9층: 시간이 멈춘 나무 — 잎이 지다 만 채로 가지 곁 허공에 그대로 떠 있다 (가을빛이 바랜 잿빛 잎) */
function frozenTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#4a4440', hi = '#7a726a';
  p.E(bx, by + 2, 30, 6, '#26262a');
  const tx = bx + (r(1) - 0.5) * 14, ty = 104;
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * (16 + r(sd + 5) * 8), by + 1, 6, bark, 3);
  p.L(bx, by - 2, tx, ty, 14, bark, 7); p.L(bx - 5, by - 4, tx - 4, ty, 3, hi, 1.5);
  const tips: [number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const y0 = ty + 4 + k * 7, d = k % 2 ? 1 : -1, x1 = tx + d * (16 + r(k + 3) * 24), y1 = y0 - 24 - r(k + 9) * 30;
    p.L(tx, y0, x1, y1, 5, bark, 2); tips.push([x1, y1]);
  }
  p.L(tx, ty, tx + (r(2) - 0.5) * 12, 26, 6, bark, 2); tips.push([tx, 26]);
  const LEAF = ['#a8865a', '#8a6a44', '#c8a874', '#9a9a8a'];
  for (let k = 0; k < 34; k++) { // 떨어지다 멈춘 잎: 가지 끝에서 아래로 흩어져 공중에 걸려 있다
    const [x0, y0] = tips[k % tips.length], x = x0 + (r(k + 40) - 0.5) * 30, y = y0 + r(k + 80) * (by - y0 - 20);
    const c = LEAF[k % LEAF.length]; p.E(x, y, 2.6, 1.4, c); p.R(x - 1, y - 1, 1, 1, '#e8dcc0');
  }
  p.finish([14, 14, 16]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 60차 3단계 10층: 곰팡이에 먹힌 나무 — 물러진 줄기에 선반버섯이 층층이 · 가지 끝엔 포자 덩이가 부풀었다 */
function moldTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#3a3420', hi = '#5a5232';
  p.E(bx, by + 2, 32, 7, '#1e1a0c'); p.E(bx - 6, by, 16, 3, '#3a4a1a');
  const tx = bx + (r(1) - 0.5) * 16, ty = 104;
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * (16 + r(sd + 5) * 10), by + 1, 7, bark, 3);
  p.L(bx, by - 2, tx, ty, 16, bark, 9); p.L(bx - 5, by - 4, tx - 4, ty, 3, hi, 1.5);
  const tips: [number, number][] = [];
  for (let k = 0; k < 5; k++) { const y0 = ty + 6 + k * 8, d = k % 2 ? 1 : -1, x1 = tx + d * (14 + r(k + 3) * 22), y1 = y0 - 18 - r(k + 9) * 26; p.L(tx, y0, x1, y1 + 8, 5, bark, 3); p.L(x1, y1 + 8, x1 + d * 4, y1 + 16, 3, bark, 2); tips.push([x1, y1]); }
  for (let k = 0; k < 6; k++) { const y = by - 20 - k * 13, d = k % 2 ? 1 : -1, x = bx + (tx - bx) * ((by - y) / (by - ty)) + d * 6; p.E(x + d * 6, y, 9, 3.2, '#8a7a4a'); p.E(x + d * 6, y - 1, 7, 2, '#b8a870'); p.R(x + d * 6 - 3, y + 2, 6, 1, '#4a3e22'); } // 선반버섯
  for (const [x, y] of tips) { p.E(x, y, 9, 8, '#4a5a1e'); p.E(x - 2, y - 2, 6, 5, '#6a7a2a'); p.R(x - 3, y - 4, 2, 2, '#c8d070'); p.R(x + 3, y, 1, 1, '#d8d070'); }
  p.finish([14, 12, 6]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 60차 3단계 11층: 종이 나무 — 마른 검은 줄기에 잎 대신 쪽지가 매달렸다 (이름 칸은 모두 비었다) */
function pageTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#2a2420', hi = '#4a423a';
  p.E(bx, by + 2, 30, 6, '#1a1814');
  const tx = bx + (r(1) - 0.5) * 14, ty = 100;
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * (16 + r(sd + 5) * 8), by + 1, 6, bark, 3);
  p.L(bx, by - 2, tx, ty, 13, bark, 6); p.L(bx - 4, by - 4, tx - 3, ty, 2.4, hi, 1.2);
  const tips: [number, number][] = [];
  for (let k = 0; k < 7; k++) { const y0 = ty + 4 + k * 7, d = k % 2 ? 1 : -1, x1 = tx + d * (14 + r(k + 3) * 26), y1 = y0 - 22 - r(k + 9) * 30; p.L(tx, y0, x1, y1, 4, bark, 1.5); tips.push([x1, y1]); }
  p.L(tx, ty, tx + (r(2) - 0.5) * 10, 30, 5, bark, 1.5); tips.push([tx, 30]);
  for (let k = 0; k < 30; k++) {
    const [x0, y0] = tips[k % tips.length], x = x0 + (r(k + 40) - 0.5) * 26, y = y0 + 4 + r(k + 80) * 26;
    p.L(x0 + (x - x0) * 0.3, y0 + (y - y0) * 0.3, x, y - 3, 1, '#3a342c');
    const tw = 5 + r(k + 120) * 3, th = 7 + r(k + 160) * 3, sk = (r(k + 200) - 0.5) * 3;
    p.poly([[x - tw / 2, y - 3], [x + tw / 2, y - 3 + sk], [x + tw / 2, y + th + sk], [x - tw / 2, y + th]], k % 4 === 0 ? '#c0b498' : '#e8e0cc');
    p.R(x - tw / 2 + 1, y + 1, tw - 2, 1, '#6a6458'); p.R(x - tw / 2 + 1, y + 4, tw - 3, 1, '#9a9484');
  }
  p.finish([12, 10, 8]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 60차 3단계 12층: 금칠이 벗겨진 정원수 — 둥글게 다듬던 가지가 말라 버렸고 금박만 남아 번들거린다 · 화분은 대리석 */
function gildTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200;
  p.E(bx, by + 2, 26, 6, '#3a3630');
  p.poly([[bx - 20, by - 2], [bx + 20, by - 2], [bx + 16, by - 26], [bx - 16, by - 26]], '#c8c2b6'); p.poly([[bx + 4, by - 2], [bx + 20, by - 2], [bx + 16, by - 26], [bx + 2, by - 26]], '#9a948a');
  p.R(bx - 18, by - 30, 36, 5, '#c8a040'); p.R(bx - 18, by - 10, 36, 2, '#8a7030');
  const tx = bx + (r(1) - 0.5) * 8, ty = 90, bark = '#4a3a22';
  p.L(bx, by - 28, tx, ty + 20, 8, bark, 5); p.L(bx - 3, by - 30, tx - 3, ty + 20, 2, '#6a5432', 1);
  const cxr = tx, cyr = ty - 4;
  for (let k = 0; k < 18; k++) { const a = r(k + 10) * Math.PI * 2, d = 14 + r(k + 30) * 22, x = cxr + Math.cos(a) * d, y = cyr + Math.sin(a) * d * 0.85; p.L(cxr, cyr + 12, x, y, 2, bark, 1); p.R(x - 1, y - 1, 3, 2, k % 3 ? '#c8a040' : '#f2d27a'); }
  for (let k = 0; k < 8; k++) { const a = r(k + 60) * Math.PI * 2, d = 10 + r(k + 70) * 18; p.E(cxr + Math.cos(a) * d, cyr + Math.sin(a) * d * 0.85, 3, 2, '#5a5a2a'); } // 남은 마른 잎
  p.finish([20, 16, 10]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
/** 60차 3단계 13층: 별을 매단 검은 결정 나무 — 줄기는 흑요석 · 가지 끝마다 떨어지다 걸린 작은 별 */
function starTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#16141c', hi = '#3a3448';
  p.E(bx, by + 2, 30, 6, '#06040c');
  const tx = bx + (r(1) - 0.5) * 14, ty = 100;
  p.poly([[bx - 8, by], [bx + 8, by], [tx + 4, ty], [tx - 4, ty]], bark); p.L(bx - 5, by - 4, tx - 2, ty, 2, hi, 1);
  const tips: [number, number][] = [];
  for (let k = 0; k < 6; k++) { const y0 = ty + 6 + k * 9, d = k % 2 ? 1 : -1, x1 = tx + d * (16 + r(k + 3) * 22), y1 = y0 - 20 - r(k + 9) * 26; p.poly([[tx, y0 - 2], [tx, y0 + 3], [x1, y1 + 1], [x1 + d * 2, y1 - 1]], bark); tips.push([x1, y1]); }
  p.poly([[tx - 3, ty], [tx + 3, ty], [tx + 1, 28], [tx - 1, 28]], bark); tips.push([tx, 28]);
  for (const [x, y] of tips) { p.E(x, y, 4, 4, '#2a1a5a'); p.R(x - 3, y, 7, 1, '#c8c0ff'); p.R(x, y - 3, 1, 7, '#c8c0ff'); p.R(x, y, 1, 1, '#ffffff'); }
  for (let k = 0; k < 10; k++) { const [x0, y0] = tips[k % tips.length]; p.R(x0 + (r(k + 40) - 0.5) * 24, y0 + 6 + r(k + 60) * 40, 1, 1, '#9a8aff'); } // 떨어지는 별빛
  p.finish([4, 2, 10]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
function emberTree(r: (k: number) => number): HPic {
  const p = pen(60, 104);
  const bx = 60, by = 200, bark = '#1a1412', hi = '#3a2e28';
  p.E(bx, by + 2, 34, 7, '#2a2420'); p.E(bx - 4, by, 24, 4.5, '#4a443e'); p.E(bx - 8, by - 1, 10, 2, '#6a645c');
  const tx = bx + (r(1) - 0.5) * 18, ty = 96;
  for (const sd of [-1, 1]) { p.L(bx, by - 6, bx + sd * (18 + r(sd + 5) * 10), by + 1, 7, bark, 3); }
  p.L(bx, by - 2, tx, ty, 17, bark, 9);
  p.L(bx - 6, by - 4, tx - 4, ty, 4, hi, 2);
  const tips: [number, number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const y0 = ty + 4 + k * 7, d = k % 2 ? 1 : -1;
    const x1 = tx + d * (18 + r(k + 3) * 28), y1 = y0 - 28 - r(k + 9) * 38;
    p.L(tx, y0, x1, y1, 7, bark, 2.5);
    p.L(x1, y1, x1 + d * 9, y1 - 14, 2.5, bark, 1);
    if (r(k + 20) < 0.6) p.L((tx + x1) / 2, (y0 + y1) / 2, (tx + x1) / 2 - d * 8, (y0 + y1) / 2 - 16, 2, bark, 1);
    tips.push([x1 + d * 9, y1 - 14, d]);
  }
  p.L(tx, ty, tx + (r(2) - 0.5) * 16, 18, 8, bark, 2);
  // 불씨가 흐르는 틈 (줄기를 따라 지그재그)
  for (const [ox, seed] of [[-3, 40], [4, 60]] as [number, number][]) {
    let cx = bx + ox, cy = by - 12;
    while (cy > ty + 10) {
      const t = (by - cy) / (by - ty), nx = bx + (tx - bx) * t + ox * (1 - t * 0.5) + (r(seed + cy) - 0.5) * 5, ny = cy - 7 - r(seed + cy + 1) * 5;
      p.L(cx, cy, nx, ny, 2.2, '#c23a18'); p.L(cx, cy, nx, ny, 1, '#ffb04a');
      cx = nx; cy = ny;
    }
  }
  for (const [x, y, d] of tips) { p.R(x - 1, y - 1, 4, 3, '#b8b0a4'); p.R(x - d * 3, y + 3, 3, 2, '#8a847a'); }
  p.finish([10, 6, 5]);
  for (let k = 0; k < 7; k++) p.R(bx - 40 + r(k + 90) * 80, 30 + r(k + 95) * 120, 2, 2, k % 2 ? '#ffb04a' : '#ff7a2a');
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
function boneTree(theme: Theme, r: (k: number) => number): HPic {
  // 마른 나무 꼴: 등뼈 줄기가 둘로 갈라지고, 가지는 가는 긴 뼈, 끝마다 힘줄에 매달린 작은 해골
  const p = pen(56, 104);
  const bx = 56, by = 198;
  p.E(bx, by + 4, 26, 5, '#140c0a');
  for (let k = 0; k < 3; k++) { const a = Math.PI * (0.15 + k * 0.35), ex = bx + Math.cos(a) * 24 * (k === 1 ? 0.4 : 1), ey = by + 3; bone(p, bx, by - 4, ex, ey, 2.2); }
  const spine = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7.5));
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = w0 + (w1 - w0) * t;
      p.E(x, y, w, 3, BONE3); p.E(x - 0.6, y - 0.7, w - 1, 2.1, BONE2); p.E(x - 1.4, y - 1.2, w * 0.4, 1, BONE);
    }
  };
  const fx = bx + (r(1) - 0.5) * 10, fy = 112; // 갈라지는 곳
  spine(bx, by - 6, fx, fy, 6.5, 4.5);
  const tips: [number, number][] = [];
  for (const d of [-1, 1]) {
    const ex = fx + d * (16 + r(d + 3) * 10), ey = 52 + r(d + 5) * 16;
    spine(fx, fy, ex, ey, 4.2, 2.6);
    // 가는 뼈 가지 둘씩
    for (let m = 0; m < 2; m++) {
      const t = 0.45 + m * 0.4, sx = fx + (ex - fx) * t, sy = fy + (ey - fy) * t;
      const x1 = sx + d * (14 + r(m + d * 7 + 10) * 14), y1 = sy - 10 - r(m + d * 7 + 14) * 16;
      bone(p, sx, sy, x1, y1, 1.8);
      tips.push([x1, y1]);
    }
    tips.push([ex, ey]);
  }
  for (const [k, [x, y]] of tips.entries()) {
    if (r(k + 40) < 0.55) { p.L(x, y + 2, x + 0.5, y + 10, 1, '#6a2a20'); skull(p, x + 0.5, y + 15, 0.62, x < bx ? -1 : 1, 0.4); }
  }
  if (theme === 'market') for (let k = 0; k < 6; k++) { const t = r(k + 60), x = bx + (fx - bx) * t, y = by - 6 + (fy - by + 6) * t; p.R(x - 2 + r(k + 70) * 4, y, 2, 5 + r(k + 80) * 10, '#7a0a0a'); }
  p.finish([30, 22, 18]);
  return { canvas: p.c, ax: 0.5, ay: 200 / 208 };
}
function rotTree(r: (k: number) => number): HPic {
  const p = pen(64, 100);
  const bx = 64, by = 192, bark = '#2a2818', hi = '#424028', moss = ['#4a5a2a', '#5e6e34', '#3a4820'];
  p.E(bx, by + 2, 46, 8, '#1a1810'); p.E(bx, by, 38, 5, '#2a2618');
  for (let k = 0; k < 5; k++) p.E(bx - 30 + k * 15, by + 1, 5, 1.2, '#4a4630');
  // 물 위로 휜 뿌리
  for (let k = 0; k < 6; k++) {
    const d = k < 3 ? -1 : 1, reach = 16 + (k % 3) * 12 + r(k + 3) * 6, top = 150 - (k % 3) * 6;
    let px = bx + d * 6, py = top;
    for (let t = 1; t <= 10; t++) { const a = t / 10, nx = bx + d * (6 + reach * a), ny = top + (by - top) * a * a - Math.sin(a * Math.PI) * 8; p.L(px, py, nx, ny, 6 - a * 2.5, bark); px = nx; py = ny; }
  }
  // 부푼 줄기와 목
  p.E(bx, 136, 24, 34, bark); p.E(bx - 8, 130, 11, 26, hi); p.E(bx + 12, 142, 8, 22, '#1e1c10');
  p.L(bx + 2, 108, bx - 4 + (r(1) - 0.5) * 10, 46, 16, bark, 6); p.L(bx - 3, 108, bx - 8, 50, 4, hi, 2);
  // 입처럼 벌어진 구멍 (가시 같은 이빨)
  p.E(bx + 4, 132, 8, 12, '#0a0806'); p.E(bx + 4, 136, 5, 6, '#140e08');
  for (let k = 0; k < 4; k++) { p.R(bx - 2 + k * 3.5, 120, 1.5, 4 + (k % 2) * 2, '#8a8a6a'); p.R(bx - 1 + k * 3.5, 142 - (k % 2) * 2, 1.5, 4, '#7a7a5a'); }
  // 늘어진 가지 (버드나무처럼) + 이끼 줄
  const tx = bx - 4 + (r(1) - 0.5) * 10;
  for (let k = 0; k < 6; k++) {
    const d = k % 2 ? 1 : -1, y0 = 50 + k * 9, x1 = tx + d * (22 + r(k + 10) * 24), y1 = y0 - 16 - r(k + 15) * 14, x2 = x1 + d * 10, y2 = y1 + 10;
    p.L(tx, y0, x1, y1, 5, bark, 2.5); p.L(x1, y1, x2, y2, 2.5, bark, 1.5);
    for (let m = 0; m < 5; m++) { const mx = tx + (x2 - tx) * (0.35 + m * 0.15), my = y0 + (y1 - y0) * (0.35 + m * 0.15); p.R(mx, my, 1.5, 10 + r(k * 7 + m) * 18, moss[(k + m) % 3]); }
  }
  // 병든 버섯 빛
  for (let k = 0; k < 6; k++) { const x = bx - 18 + r(k + 50) * 34, y = 116 + r(k + 55) * 44; p.E(x, y, 2.6, 1.5, '#c8f08a'); p.R(x - 1, y + 1, 2, 2, '#6a8a3a'); }
  p.finish([8, 10, 6]);
  return { canvas: p.c, ax: 0.5, ay: 194 / 200 };
}
function handBush(r: (k: number) => number): HPic {
  const p = pen(44, 66);
  const cx = 44, by = 120;
  p.E(cx, by, 38, 9, '#1e1a10'); p.E(cx, by - 1, 32, 6.5, '#2a2618'); p.E(cx + 4, by - 2, 20, 3, '#3a3624');
  const n = 4 + Math.floor(r(1) * 3);
  for (let k = 0; k < n; k++) {
    const x0 = cx - 24 + (k / (n - 1)) * 48 + (r(k + 3) - 0.5) * 6, y0 = by - 2;
    const lean = (x0 - cx) / 24, len = 46 + r(k + 8) * 46;
    const ex = x0 + lean * 10 + (r(k + 12) - 0.5) * 10, ey = y0 - len * 0.55;   // 팔꿈치
    const hx = ex + lean * 14 + (r(k + 16) - 0.5) * 12, hy = y0 - len;          // 손목
    const skin = r(k + 20) < 0.3 ? BONE2 : '#8a927a', dk = '#5a6250';
    p.L(x0, y0, ex, ey, 6, skin, 4.5); p.L(x0 + 1.5, y0, ex + 1.5, ey, 1.5, dk);
    p.L(ex, ey, hx, hy, 4.5, skin, 3.5); p.E(ex, ey, 3.2, 3, skin);
    // 손: 손바닥 + 마른 손가락 넷 + 엄지 (하늘을 움켜쥐려 한다)
    p.E(hx, hy - 3, 4.5, 4, skin);
    for (let f = 0; f < 4; f++) { const a = -Math.PI / 2 + (f - 1.5) * 0.32 + lean * 0.3, l = 9 + (f === 1 || f === 2 ? 3 : 0); p.L(hx + (f - 1.5) * 2.2, hy - 6, hx + (f - 1.5) * 2.2 + Math.cos(a) * l, hy - 6 + Math.sin(a) * l, 1.6, skin, 1.1); }
    p.L(hx - 4, hy - 2, hx - 10, hy - 7, 1.6, skin, 1.1);
    // 팔에 묻은 진흙
    p.R(x0 - 3, y0 - 10, 6, 8, '#3a3624');
  }
  p.finish([12, 12, 8]);
  return { canvas: p.c, ax: 0.5, ay: 122 / 132 };
}
function thornTree(r: (k: number) => number): HPic {
  const p = pen(58, 104);
  const bx = 58, by = 200, bark = '#3a0e0c', hi = '#5a1a14', thorn = '#1e0605';
  p.E(bx, by + 3, 32, 7, '#2a0604'); p.E(bx + 6, by + 2, 18, 4, '#5a0806');
  // 비틀린 줄기: 좌우로 꼬이며 오른다
  let px = bx, py = by;
  const spine: [number, number][] = [[px, py]];
  for (let k = 1; k <= 9; k++) { const nx = bx + Math.sin(k * 1.3 + r(1) * 3) * 9, ny = by - k * 13; p.L(px, py, nx, ny, 15 - k * 0.9, bark); p.L(px - 4, py, nx - 4, ny, 3, hi); spine.push([nx, ny]); px = nx; py = ny; }
  for (const sd of [-1, 1]) p.L(bx, by - 6, bx + sd * 24, by + 2, 6, bark, 2.5);
  const hang: [number, number][] = [];
  for (let k = 0; k < 6; k++) {
    const [x0, y0] = spine[3 + k] ?? spine[spine.length - 1], d = k % 2 ? 1 : -1;
    const x1 = x0 + d * (22 + r(k + 3) * 24), y1 = y0 - 10 - r(k + 8) * 24;
    p.L(x0, y0, x1, y1, 5.5, bark, 2);
    for (let m = 1; m < 5; m++) { const t = m / 5, sx = x0 + (x1 - x0) * t, sy = y0 + (y1 - y0) * t; p.L(sx, sy, sx + (m % 2 ? 3 : -3), sy - 5, 1.4, thorn, 0.8); }
    for (let m = 0; m < 3; m++) p.E(x1 + (r(k * 5 + m) - 0.5) * 12, y1 - 4 + (r(k * 5 + m + 2) - 0.5) * 8, 3.5, 2.4, m % 2 ? '#8a1a14' : '#b8281e');
    if (r(k + 30) < 0.65) hang.push([x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7]);
  }
  // 홍등가의 나무: 가지에 붉은 종이 등롱 (첫 가지에는 반드시 하나, 나머지는 동전 추 · 값표와 섞어서)
  const lanterns: [number, number][] = [];
  const lantern = (x: number, y: number, big: number) => {
    const ly = y + 9 + big * 2;
    p.L(x, y, x, ly - 7, 1, '#2a1a12');
    p.E(x, ly, 6 + big, 8 + big, '#a8140e'); p.E(x - 2, ly - 2, 3 + big * 0.5, 5 + big * 0.5, '#e0301e'); p.E(x - 2.5, ly - 3, 1.2, 2.5, '#ff8a6a');
    for (let yy = ly - 6; yy <= ly + 6; yy += 3) p.R(x - 6 - big, yy, 12 + big * 2, 1, '#7a0e0a');
    p.R(x - 4, ly - 9 - big, 8, 2, '#2a1a12'); p.R(x - 4, ly + 8 + big, 8, 2, '#2a1a12'); p.R(x - 0.5, ly + 10 + big, 1.5, 6, '#d8a83a');
    lanterns.push([x, ly]);
  };
  const first = spine[3 + (r(70) < 0.5 ? 0 : 1)];
  lantern(first[0] + (r(71) - 0.5) * 20, first[1] - 6, 1);
  if (hang.length) { const [x, y] = hang.shift()!; lantern(x, y, 0); }
  // 사슬에 매단 동전 추 · 값표
  hang.forEach(([x, y], k) => {
    const l = 16 + r(k + 40) * 22;
    for (let yy = y + 2; yy < y + l; yy += 3) p.R(x, yy, 1.5, 2, k % 2 ? '#7a7670' : '#5a5650');
    if (k % 2) { p.E(x + 1, y + l + 4, 4.2, 4.2, '#a8862a'); p.E(x, y + l + 3, 3, 3, '#e8c86a'); p.R(x, y + l + 2, 1, 3, '#8a6a1a'); }
    else { p.R(x - 4, y + l, 9, 11, '#e8dcc0'); p.R(x - 4, y + l, 9, 2, '#c8b898'); p.R(x - 2, y + l + 4, 5, 1, '#8a1a14'); p.R(x - 2, y + l + 7, 3, 1, '#8a1a14'); }
  });
  p.finish([16, 4, 4]);
  const [lx, ly] = lanterns[0];
  return { canvas: p.c, ax: 0.5, ay: 202 / 208, glow: [(lx - 58) / 2, (ly - 202) / 2], glowTint: 0xff2a1a };
}
/** 바위 무더기: 1층 현무암(틈의 용암 빛) · 2층 이끼 낀 바위 · 3층 붉은 사암과 핏자국 */
function rock(theme: Theme, r: (k: number) => number): HPic {
  const p = pen(52, 40);
  const pal: Record<Theme, [string, string, string]> = { alley: ['#5a5450', '#7a726a', '#2e2a28'], ash: ['#2e2a28', '#4a4440', '#161210'], swamp: ['#3a3e30', '#565c46', '#1e2018'], market: ['#5a2a22', '#7e4234', '#2e1410'], forge: ['#262222', '#3e3836', '#0e0c0c'], mask: ['#8a8680', '#b8b2a8', '#3a3634'], mirror: ['#6a7484', '#a8b4c4', '#2a2e38'], prison: ['#2e3234', '#4a5052', '#101214'], forest: ['#3a3a30', '#5a5a48', '#16160e'], clock: ['#6a6660', '#9a948a', '#2a2824'], rot: ['#5a5446', '#7a7460', '#2a2820'], archive: ['#4a4038', '#6a5e50', '#1e1a16'], palace: ['#6a6460', '#948c86', '#2a2624'], abyss: ['#1a1622', '#2e2838', '#06040a'], bakery: ['#3a2e28', '#5a4a40', '#1a1412'], well: ['#6e5a46', '#9a8266', '#3a2e24'] };
  const [base, lit, dark] = pal[theme];
  p.E(52, 70, 46, 9, '#0e0a08');
  const n = 2 + Math.floor(r(1) * 2);
  for (let k = 0; k < n; k++) {
    const cx = 52 + (k - (n - 1) / 2) * 30 + (r(k + 2) - 0.5) * 8, cy = 60 - (k === Math.floor(n / 2) ? 10 : 0), rw = 20 + r(k + 5) * 12, rh = 18 + r(k + 8) * 18 + (k === Math.floor(n / 2) ? 10 : 0);
    const pts: [number, number][] = [];
    for (let m = 0; m < 9; m++) { const a = Math.PI + (m / 8) * Math.PI, j = 0.75 + r(k * 9 + m + 11) * 0.3; pts.push([cx + Math.cos(a) * rw * j, cy + Math.sin(a) * rh * j]); }
    pts.push([cx + rw * 0.95, cy + 6], [cx - rw * 0.95, cy + 6]);
    p.poly(pts, base);
    p.poly([pts[1], pts[2], pts[3], pts[4], [cx - rw * 0.1, cy - rh * 0.25], [cx - rw * 0.6, cy - rh * 0.05]], lit);
    p.poly([pts[6], pts[7], pts[8], [cx + rw * 0.95, cy + 6], [cx + rw * 0.3, cy + 4], [cx + rw * 0.35, cy - rh * 0.3]], dark);
    if (theme === 'ash' && r(k + 30) < 0.7) { const x = cx + (r(k + 31) - 0.5) * rw; p.L(x, cy - rh * 0.5, x + 3, cy, 1.6, '#c23a18'); p.L(x, cy - rh * 0.5, x + 3, cy, 0.8, '#ffb04a'); }
    if (theme === 'swamp') for (let m = 0; m < 7; m++) p.E(cx - rw * 0.6 + m * rw * 0.18, cy - rh * 0.8 + Math.abs(m - 3) * rh * 0.12, 4, 2.5, m % 2 ? '#4a5a2a' : '#5e6e34');
    if (theme === 'market' && r(k + 40) < 0.6) { const x = cx - rw * 0.3; p.L(x, cy - rh * 0.7, x - 1, cy + 2, 2, '#6a0a08'); }
  }
  p.finish([10, 8, 7]);
  return { canvas: p.c, ax: 0.5, ay: 68 / 80 };
}
/** 땅의 자국 (밟고 지나간다): 1층 용암이 흐르는 금 · 2층 거품 이는 진흙 웅덩이 · 3층 끌린 핏자국과 웅덩이 */
function groundMark(theme: Theme, r: (k: number) => number): HPic {
  const p = pen(50, 26);
  if (theme === 'ash') {
    let x = 12 + r(1) * 10, y = 22 + r(2) * 10;
    const seg: [number, number, number, number][] = [];
    while (x < 88) { const nx = x + 6 + r(x) * 8, ny = Math.max(8, Math.min(44, y + (r(x + 1) - 0.5) * 14)); seg.push([x, y, nx, ny]); if (r(x + 2) < 0.25) seg.push([nx, ny, nx + 6, ny + (r(x + 3) < 0.5 ? -8 : 8)]); x = nx; y = ny; }
    for (const [a, b, c, d] of seg) p.L(a, b, c, d, 5, '#1a0e0a');
    for (const [a, b, c, d] of seg) p.L(a, b, c, d, 2.6, '#c23a18');
    for (const [a, b, c, d] of seg) p.L(a, b, c, d, 1, '#ffd08a');
  } else if (theme === 'well') {
    // 206차 15층: 깊게 벌어진 마른 땅의 틈 (가장자리에 흰 소금 · 갈래진 잔금) — 넷에 하나는 물이 빠진 자리에 남은 물고기 뼈
    if (r(0) < 0.25) {
      const cx = 48 + r(1) * 8, cy = 26, f = r(2) < 0.5 ? 1 : -1, L2 = 22 + r(3) * 8;
      p.E(cx, cy + 3, L2 + 4, 6, '#5a4632');
      p.L(cx - L2 * f, cy, cx + L2 * f * 0.8, cy - 2, 2, '#d8ccb0');
      for (let k = 0; k < 7; k++) { const x = cx - L2 * f * 0.6 + k * f * L2 * 0.22; p.L(x, cy - 1, x - f * 3, cy - 7, 1, '#cfc2a2'); p.L(x, cy, x - f * 3, cy + 5, 1, '#b8ac90'); }
      p.poly([[cx + L2 * f * 0.8, cy - 2], [cx + L2 * f * 1.15, cy - 7], [cx + L2 * f * 1.05, cy + 1]], '#d8ccb0'); p.R(cx + L2 * f * 0.95, cy - 3, 2, 2, '#3a2a1a'); // 머리
      p.poly([[cx - L2 * f, cy], [cx - L2 * f * 1.25, cy - 6], [cx - L2 * f * 1.25, cy + 5]], '#cfc2a2'); // 꼬리
    } else {
      let x = 14 + r(1) * 8, y = 20 + r(2) * 12;
      const seg: [number, number, number, number][] = [];
      while (x < 86) { const nx = x + 5 + r(x) * 9, ny = Math.max(10, Math.min(42, y + (r(x + 1) - 0.5) * 12)); seg.push([x, y, nx, ny]); if (r(x + 2) < 0.3) seg.push([nx, ny, nx + 5, ny + (r(x + 3) < 0.5 ? -7 : 7)]); x = nx; y = ny; }
      for (const [a, b, c, d] of seg) p.L(a, b, c, d, 6, '#c8bca6');
      for (const [a, b, c, d] of seg) p.L(a, b, c, d, 3.4, '#2a1c10');
      for (const [a, b, c, d] of seg) p.L(a, b + 1, c, d + 1, 1.2, '#120a06');
      for (let k = 0; k < 9; k++) p.R(10 + r(k + 20) * 80, 10 + r(k + 30) * 32, 1, 1, '#efe8da');
    }
  } else if (theme === 'swamp') {
    p.E(50, 28, 34, 11, '#1e1a10'); p.E(50, 27, 28, 8, '#3a3420'); p.E(46, 25, 14, 3.5, '#4e4628');
    for (let k = 0; k < 5; k++) { const x = 30 + r(k + 5) * 40, y = 24 + r(k + 9) * 8, s = 2 + r(k + 13) * 3; p.E(x, y, s, s * 0.7, '#5a5232'); p.E(x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.3, '#8a8458'); }
  } else {
    p.E(56, 30, 30, 10, '#3a0604'); p.E(56, 29, 24, 7, '#6a0a08'); p.E(52, 27, 10, 2.5, '#9a1a12');
    for (let k = 0; k < 4; k++) p.L(30 - k * 5, 26 + k * 3, 8 - k * 2, 22 + k * 5, 3 - k * 0.5, '#5a0806');
    for (let k = 0; k < 5; k++) p.E(70 + r(k + 3) * 20, 16 + r(k + 7) * 24, 1.6, 1.2, '#6a0a08');
  }
  p.finish(theme === 'ash' ? [16, 8, 6] : theme === 'swamp' ? [12, 10, 6] : theme === 'well' ? [40, 30, 20] : [24, 4, 4]);
  return { canvas: p.c, ax: 0.5, ay: 0.55, flat: true };
}

/** 331차 16층 빈터 · 문간의 잡동사니: 장독 · 빨랫줄 · 두고 간 이삿짐 · 연탄 · 외등 · 떼어 온 문패 더미 · 집문서 더미 */
function alleyProp(kind: string, o: number, r: (k: number) => number): HPic {
  const p = pen(kind === 'h16line' ? 56 : 40, kind === 'h16line' || kind === 'h16lamp' ? 52 : 34), W = kind === 'h16line' ? 112 : 80, cx = W / 2, by = kind === 'h16line' || kind === 'h16lamp' ? 92 : 58, H = kind === 'h16line' || kind === 'h16lamp' ? 104 : 68;
  let glow: [number, number] | undefined, tint: number | undefined;
  if (kind !== 'h16lamp') p.E(cx, by + 2, kind === 'h16line' ? 40 : 28, 6, '#120e0e');
  if (kind === 'h16jars') for (const [x, y, s] of [[-16, -5, 1.05], [2, -9, 1.25], [17, -3, 0.9], [-5, 2, 0.72]] as const) { const X = cx + x, Y = by + y; p.E(X, Y - 9 * s, 10 * s, 10 * s, '#4a2c20'); p.E(X - 3 * s, Y - 11 * s, 4 * s, 6 * s, '#7a4c34'); p.R(X - 8 * s, Y - 9 * s, 16 * s, 1, '#33201a'); p.E(X, Y - 19 * s, 8 * s, 3 * s, '#2a1812'); p.E(X, Y - 20 * s, 8.6 * s, 3 * s, '#6a4430'); p.E(X, Y - 21.5 * s, 2 * s, 1.4, '#8a5c42'); }
  else if (kind === 'h16line') { p.R(cx - 44, by - 62, 3, 64, '#5a4a3a'); p.R(cx + 42, by - 58, 3, 60, '#5a4a3a'); p.L(cx - 43, by - 60, cx, by - 52, 1, '#c8bca8'); p.L(cx, by - 52, cx + 43, by - 56, 1, '#c8bca8'); const C = ['#c8c0b0', '#7a3a34', '#4a5a72', '#d8c890', '#8a8a82', '#5a3a4a']; for (let k = 0; k < 5; k++) { const x = cx - 34 + k * 16, y = by - 57 + (k === 2 ? 4 : 2), h = 22 + r(k) * 10, c = C[(k + o) % 6]; p.R(x, y, 12, h, c); p.R(x, y, 3, h, 'rgba(255,255,255,0.18)'); if (k % 2) { p.R(x - 4, y, 4, 9, c); p.R(x + 12, y, 4, 9, c); } p.R(x + 8 - r(k + 7) * 4, y + h - 6, 4, 6, '#1a1414'); p.R(x + 2, y - 2, 2, 3, '#b88a4a'); } }
  else if (kind === 'h16move') { p.R(cx - 24, by - 26, 26, 26, '#8a6a42'); p.R(cx - 24, by - 26, 26, 3, '#a8845a'); p.R(cx - 12, by - 26, 3, 26, '#c8b088'); p.R(cx - 21, by - 14, 8, 6, '#d8ccb0'); p.R(cx + 3, by - 38, 20, 38, '#5a3a26'); p.R(cx + 3, by - 38, 5, 38, '#744e34'); for (let k = 0; k < 3; k++) { p.R(cx + 6, by - 34 + k * 12, 14, 9, '#4a2e1e'); p.R(cx + 12, by - 30 + k * 12, 3, 2, '#c8a04a'); } p.E(cx - 10, by - 32, 13, 7, '#7a2a44'); p.E(cx - 13, by - 34, 6, 4, '#a84a62'); p.R(cx - 11, by - 40, 4, 4, '#a84a62'); p.R(cx + 6, by - 45, 13, 7, '#c83a2a'); p.R(cx + 8, by - 43, 9, 1, '#f0d8b8'); }
  else if (kind === 'h16briq') { const n = 3; for (let q = 0; q < n; q++) for (let k = 0; k < 4 - q; k++) { const x = cx - 20 + k * 13 + q * 6, y = by - q * 11, c = (k + q + o) % 4 === 0 ? ['#b8a890', '#9a8a74'] : ['#26221f', '#3a3430']; p.R(x - 6, y - 10, 12, 10, c[0]); p.E(x, y - 10, 6, 3, c[1]); for (const [a, b2] of [[-3, 0], [0, -1], [3, 0], [0, 1]] as const) p.R(x + a, y - 10 + b2, 1, 1, '#0e0a0a'); } }
  else if (kind === 'h16lamp') { p.E(cx, by + 1, 7, 3, '#120e0e'); p.R(cx - 1.5, by - 62, 3, 62, '#4a4440'); p.R(cx - 1.5, by - 62, 1, 62, '#6e665e'); p.L(cx, by - 62, cx - 10, by - 68, 2, '#4a4440'); p.R(cx - 17, by - 70, 13, 4, '#2a2624'); p.R(cx - 15, by - 66, 9, 3, '#fff0c0'); glow = [-11, -62]; tint = 0xffd890; for (let k = 0; k < 3; k++) p.R(cx - 3, by - 20 - k * 9, 5, 6, ['#d8ccb0', '#c83a2a', '#c8b878'][(k + o) % 3]); }
  else { const deed = kind === 'h16deeds'; for (let k = 0; k < 30; k++) { const t = k / 30, x = cx + (r(k) - 0.5) * 48 * (1 - t * 0.55), y = by - t * 22 - r(k + 40) * 3, w = deed ? 14 : 5 + r(k + 80) * 11; if (deed) { p.R(x - w / 2, y - 4, w, 5, k % 2 ? '#d8cca8' : '#e8dcbc'); p.R(x - w / 2, y + 1, w, 1, '#8a7c5c'); p.R(x - w / 2 + 2, y - 2, w - 6, 1, '#8a7a5c'); if (k % 4 === 0) p.E(x + 4, y - 2, 2, 1.4, '#b8281e'); } else { p.R(x - w / 2, y - 4, w, 5, '#2a1c14'); p.R(x - w / 2, y - 5, w, 5, ['#b8a884', '#c8c0b0', '#8a6a44', '#d8d0c0', '#6a5a4a'][Math.floor(r(k + 120) * 5)]); p.R(x - w / 2 + 1, y - 3, Math.max(2, w - 4), 1, '#3a2a22'); } } }
  p.finish([10, 8, 8]);
  return { canvas: p.c, ax: 0.5, ay: by / H, ...(glow ? { glow, glowTint: tint, glowScale: 0.6 } : {}) };
}
