// 지옥의 바닥과 구조물: 파일 없이 한 칸씩 점을 찍어 그린다 (재 · 용암 · 늪 · 핏물 · 돌 · 판자)
import { drawHellBuild } from './hellbuild.ts';
import { TW, TH, iso } from './gfx.ts';
import { tileAt, beyondSrc, type Zone, type Building, type TileType } from './zone.ts';
import type { Theme } from './hell.ts';

const CHUNK = 24;
type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ───────────────────────── 지옥 바닥 (점 하나하나를 땅의 연속된 무늬로) ─────────────────────────
// 칸마다 같은 마름모 그림을 찍던 방식(격자가 보이고 경계가 네모)을 버리고, 화면의 점마다
// ① 둘레 네 칸의 종류를 겹쳐 섞고 잡음을 더해 경계를 구불구불하게 (용암 강·늪 가장자리가 둥글게)
// ② 칸을 넘어 이어지는 무늬(재 언덕·갈라진 금·자갈·진흙의 젖은 빛·풀·판자·벽돌)와
// ③ 왼쪽 위에서 오는 빛의 높낮이 그림자로 살짝 입체감을 준다. 용암은 식은 껍질 조각 사이로 달아오른 금이 흐른다.
const NS = 256;
let NOISE: Float32Array | null = null;
/** 이어 붙여도 이음매 없는 부드러운 잡음 (256×256, 여러 겹) */
function noiseTex() {
  if (NOISE) return NOISE;
  const out = new Float32Array(NS * NS);
  for (const [per, amp] of [[64, 0.5], [32, 0.25], [16, 0.15], [8, 0.1]] as const) {
    const gN = NS / per;
    const val = (gx: number, gy: number) => hash(((gx % gN) + gN) % gN, ((gy % gN) + gN) % gN, per * 7 + 1);
    for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) {
      const fx = x / per, fy = y / per, x0 = Math.floor(fx), y0 = Math.floor(fy);
      let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const a = val(x0, y0), b = val(x0 + 1, y0), c = val(x0, y0 + 1), d = val(x0 + 1, y0 + 1);
      out[y * NS + x] += amp * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
    }
  }
  NOISE = out;
  return out;
}
const TYPE_IDX: TileType[] = ['void', 'lot', 'park', 'water', 'walk', 'soi', 'road', 'median', 'cross', 'block', 'hill'];
/** 땅의 종류 (칸 종류를 그림 종류로): 0 바닥 · 1 마른 모래/이끼 · 2 물(용암·늪·핏물) · 3 돌길·널빤지 · 4 골목 흙길 · 5 다리 · 6 바위 바닥 */
const CLASS_OF: Record<TileType, number> = { void: 6, lot: 0, park: 1, water: 2, walk: 3, soi: 4, road: 4, median: 4, cross: 5, block: 6, hill: 6 };
/**
 * 80차: 관리자가 그림을 갈아 끼우는 건물(유황새 상점 · 대부업자 집)의 발밑은 바위 바닥(거의 검은 땅) 대신 보통 바닥으로.
 * 땅은 칸 경계를 잡음으로 흔들어 섞기 때문에 바위 바닥이 칸 밖으로 반 칸쯤 삐져나온다. 기본 그림은 그 위를 넉넉히 덮었지만,
 * 칸에 딱 맞춰 그린 새 그림은 둘레로 검은 땅이 드러나 그림에 없는 그림자처럼 보였다
 */
const FLAT = new WeakMap<Zone, Uint8Array>();
function flatMask(z: Zone): Uint8Array {
  let m = FLAT.get(z);
  if (m) return m;
  m = new Uint8Array(z.W * z.H);
  for (const b of z.buildings) {
    if (b.cat !== 'ujusae' && b.cat !== 'loan') continue;
    for (let j = Math.max(0, b.j0); j < Math.min(z.H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(z.W, b.i0 + b.w); i++) m[j * z.W + i] = 1;
  }
  FLAT.set(z, m);
  return m;
}

/** 바닥 한 덩어리를 그리는 일: 한 번에 다 그리면 휴대폰에서 0.2초 넘게 멈춘다 → 줄 단위로 나눠 프레임마다 몇 ms씩 */
export interface GroundJob { canvas: HTMLCanvasElement; x: number; y: number; done: boolean; step(ms: number): boolean }
export function drawHellGround(z: Zone, theme: Theme, i0: number, j0: number): { canvas: HTMLCanvasElement; x: number; y: number } | null {
  const job = hellGroundJob(z, theme, i0, j0);
  job.step(Infinity);
  return job;
}
/** 색 글자 → 숫자 (점마다 다시 풀지 않게 한 번만) */
const HC = new Map<string, RGB>();
const hexc = (h: string): RGB => { let v = HC.get(h); if (!v) { v = hex(h); HC.set(h, v); } return v; };
export function hellGroundJob(z: Zone, theme: Theme, i0: number, j0: number): GroundJob {
  const NZ = noiseTex();
  const nz = (x: number, y: number) => NZ[((y & 255) << 8) | (x & 255)];
  const i1 = z.beyond ? i0 + CHUNK : Math.min(z.W, i0 + CHUNK), j1 = z.beyond ? j0 + CHUNK : Math.min(z.H, j0 + CHUNK); // 32차: 지도 밖까지
  const minX = (i0 - j1) * (TW / 2), minY = (i0 + j0) * (TH / 2);
  const W = (i1 - i0 + j1 - j0) * (TW / 2) + 2, H = (i1 - i0 + j1 - j0) * (TH / 2) + 2;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const im = g.createImageData(W, H);
  const D = im.data;
  const tiles = z.tiles, ZW = z.W, ZH = z.H;
  const bm = z.beyond?.m;
  const hz = z.hell?.hazard; // 50차 위험한 길: 7 화염길 · 8 용암길 · 9 가시밭길
  const fm = flatMask(z);
  const cls = (i: number, j: number) => { const [ii, jj] = bm !== undefined ? beyondSrc(z, i, j) : [i < 0 ? 0 : i >= ZW ? ZW - 1 : i, j < 0 ? 0 : j >= ZH ? ZH - 1 : j]; // 212차: 비추지 않은 건물 바닥은 곁의 땅으로
  const q = jj * ZW + ii, hk = hz ? hz[q] : 0; return hk ? 6 + hk : fm[q] ? 0 : CLASS_OF[TYPE_IDX[tiles[q]] ?? 'lot']; }; // 32차: 지도 밖은 거울
  const sc = new Float32Array(10);
  let r = 0, gg = 0, b = 0;
  const set = (h: string) => { const v = hexc(h); r = v[0]; gg = v[1]; b = v[2]; };
  const lerp = (h1: string, h2: string, t: number) => { const a = hexc(h1), bb = hexc(h2); t = t < 0 ? 0 : t > 1 ? 1 : t; r = a[0] + (bb[0] - a[0]) * t; gg = a[1] + (bb[1] - a[1]) * t; b = a[2] + (bb[2] - a[2]) * t; };
  const shade = (k: number) => { r *= k; gg *= k; b *= k; };
  const bloodLava = (_X: number, _Yp: number, a1: number, a2: number, a3: number, gr: number) => {
    const crack = Math.abs(a2 - 0.5);
    if (crack < 0.012) set('#ff8a70');
    else if (crack < 0.03) set('#ff3a2a');
    else if (a3 > 0.6) lerp('#a8100c', '#ff4a2a', (a3 - 0.6) * 4);
    else { lerp('#2a0404', '#5a0808', a1 * 1.4); if (gr < 0.04) set('#7a0e0a'); }
  };
  // 24차 4층 용광로: 쇳물 — 검게 식은 딱지 사이로 하얗게 달아오른 금, 노랗게 끓는 웅덩이
  const molten = (a1: number, a2: number, a3: number, gr: number) => {
    const crack = Math.abs(a2 - 0.5);
    if (crack < 0.014) set('#fff2b8');
    else if (crack < 0.034) set('#ffb02a');
    else if (a3 > 0.55) lerp('#d8520e', '#ffd04a', (a3 - 0.55) * 3.2);
    else { lerp('#1e0e08', '#4a1e0a', a1 * 1.4); if (gr < 0.05) set('#8a3a10'); }
  };
  // 50차 화염길의 불꽃: 화면 점 격자(11×15)마다 하나씩, 밑동에서 위로 가늘어지는 혀 모양 (가운데 노랗게)
  const flame = (X: number, Y: number): string | null => {
    const CW = 17, CH = 19, cx = Math.floor(X / CW), cy = Math.floor(Y / CH);
    for (let oy = 0; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const gx = cx + ox, gy = cy + oy, hh = hash(gx, gy, 41);
      if (hh > 0.32) continue;
      const bx = (gx + 0.25 + hash(gx, gy, 42) * 0.5) * CW, by = (gy + 0.4 + hash(gx, gy, 43) * 0.5) * CH;
      const fh = 10 + hash(gx, gy, 44) * 10, fw = 3 + hash(gx, gy, 45) * 2.4;
      const dy = by - Y; if (dy < 0 || dy > fh) continue;
      const q = dy / fh, lean = (hash(gx, gy, 46) - 0.5) * 3 * q * q;
      const wv = fw * (q < 0.25 ? 0.6 + q * 1.6 : Math.pow(1 - (q - 0.25) / 0.75, 0.8));
      const dx = Math.abs(X - bx - lean); if (dx > wv) continue;
      const rr = dx / Math.max(0.5, wv);
      return rr < 0.45 && q < 0.55 ? '#fff2b0' : rr < 0.75 && q < 0.8 ? '#ffb02a' : '#e0481a';
    }
    return null;
  };
  // 50차 가시덤불: 격자(14×14, Y는 두 배로 눌러 땅에 눕게)마다 휜 줄기 하나 · 가까운 줄기 9개 중 가장 가까운 것 → 1 줄기 · 2 줄기 윗빛 · 3 가시 끝 · 4 그림자
  const bramble = (X: number, Yp: number): number => {
    const CW = 19, cx = Math.floor(X / CW), cy = Math.floor(Yp / CW);
    let bd = 9, side = 0, tip = false;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const gx = cx + ox, gy = cy + oy;
      for (let m = 0; m < 2; m++) {
        if (m ? hash(gx, gy, 37) < 0.62 : hash(gx, gy, 38) < 0.22) continue;
        const px0 = (gx + 0.15 + hash(gx, gy, 31 + m * 7) * 0.7) * CW, py0 = (gy + 0.15 + hash(gx, gy, 32 + m * 7) * 0.7) * CW;
        const ang = hash(gx, gy, 33 + m * 7) * Math.PI, len = 11 + hash(gx, gy, 34 + m * 7) * 11, bend = (hash(gx, gy, 35 + m * 7) - 0.5) * 10;
        const ux = Math.cos(ang), uy = Math.sin(ang), dx = X - px0, dy = Yp - py0;
        const al = dx * ux + dy * uy; if (al < -len || al > len) continue;
        const sp = -dx * uy + dy * ux - bend * (1 - (al / len) ** 2);
        const pd = Math.abs(sp);
        if (pd < bd) { bd = pd; side = sp; const ph = (((al + 64) % 5) + 5) % 5; tip = ph < 1.4 - (pd - 2.2) * 0.45 && pd > 2.2 && pd < 4.8 && (Math.floor((al + 64) / 5) % 2 ? sp > 0 : sp < 0); }
      }
    }
    if (bd < 2.4) return side < -0.8 ? 2 : 1;
    if (tip) return 3;
    if (bd < 4.2 && side > 0) return 4;
    return 0;
  };
  // 206차 15층: 마른 진흙의 거북등 갈라짐 — 화면 점(Y는 두 배로 눌러 땅에 눕게) 격자마다 씨앗 하나, 가장 가까운 두 씨앗까지 거리의 차(작을수록 금 한가운데)
  const mudCrack = (X: number, Yp: number, cw: number, seed: number): number => {
    const cx = Math.floor(X / cw), cy = Math.floor(Yp / cw);
    let d1 = 1e9, d2 = 1e9;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const gx = cx + ox, gy = cy + oy, sx = (gx + 0.12 + hash(gx, gy, seed) * 0.76) * cw, sy = (gy + 0.12 + hash(gx, gy, seed + 1) * 0.76) * cw;
      const d = (X - sx) * (X - sx) + (Yp - sy) * (Yp - sy);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    return Math.sqrt(d2) - Math.sqrt(d1);
  };
  const rgn = theme === 'well' ? z.hell?.region : undefined; // 206차: 15층 우물 밑바닥(2)은 젖은 진흙
  const row = (py: number) => {
    const Y = py + minY;
    // 이 줄에서 마름모 안에 드는 x 범위만 (밖의 점은 건너뛴다)
    for (let px = 0; px < W; px++) {
      const X = px + minX;
      const fi = (X / (TW / 2) + Y / (TH / 2)) / 2, fj = (Y / (TH / 2) - X / (TW / 2)) / 2;
      if (fi < i0 || fi >= i1 || fj < j0 || fj >= j1) continue;
      // ① 둘레 네 칸을 섞고 잡음으로 흔든 점수 → 가장 큰 땅 / 두 번째 땅과의 차이(경계까지의 거리)
      const ci = fi - 0.5, cj = fj - 0.5, ti = Math.floor(ci), tj = Math.floor(cj), ax = ci - ti, ay = cj - tj;
      sc.fill(0);
      sc[cls(ti, tj)] += (1 - ax) * (1 - ay); sc[cls(ti + 1, tj)] += ax * (1 - ay); sc[cls(ti, tj + 1)] += (1 - ax) * ay; sc[cls(ti + 1, tj + 1)] += ax * ay;
      const Yp = Y * 2;
      let best = 0, bv = -9, second = 0, sv = -9;
      for (let k = 0; k < 10; k++) {
        if (sc[k] <= 0) continue;
        const v = sc[k] + (nz(X + k * 41, Yp + k * 67) - 0.5) * 0.62;
        if (v > bv) { sv = bv; second = best; bv = v; best = k; } else if (v > sv) { sv = v; second = k; }
      }
      const edge = sv < -8 ? 1 : bv - sv; // 0에 가까울수록 경계
      const n1 = nz(X, Yp), n2 = nz(X + 113, Yp + 71), n3 = nz((X >> 1) + 57, (Yp >> 1) + 191);
      const grain = hash(X, Y, 3);
      // ③ 높낮이 그림자: 왼쪽 위가 높으면 어둡고, 낮으면 밝다
      const relief = (nz(X - 2, Yp - 3) - n1) * 2.6;
      if (best === 7) {
        // 50차 화염길: 숯처럼 탄 땅 · 달아오른 불씨 더미 · 군데군데 솟은 불꽃 (칸을 넘어 이어지게 화면 점 기준)
        lerp('#1a100c', '#2c1a12', n1);
        if (n3 > 0.62) { const k = (n3 - 0.62) * 6; if (k < 1) lerp('#5a160a', '#ff6a1a', k); else lerp('#ff8a2a', '#ffe08a', Math.min(1, (k - 1) * 1.6)); if (grain < 0.08) shade(0.7); }
        else if (grain < 0.01) set('#8a8078');
        const crack = Math.abs(n2 - 0.5); if (crack < 0.01) set('#ff9a3a');
        const fx = flame(X, Y);
        if (fx) set(fx);
        if (edge < 0.1) { const k = 1 - edge / 0.1; r = r * (1 - k * 0.25) + 50 * k; }
      } else if (best === 8) {
        // 50차 용암길: 검게 식은 껍질 조각 사이로 달아오른 금 (3층은 핏빛 · 4층은 쇳물빛)
        const seamA = theme === 'market' ? '#ff5a4a' : theme === 'forge' ? '#fff2b8' : '#ffd27a', seamB = theme === 'market' ? '#c8140e' : theme === 'forge' ? '#ff9a1a' : '#ff6a1a';
        const cell = Math.abs(Math.sin(fi * 2.3 + n2 * 6) * Math.sin(fj * 2.3 + n3 * 6));
        if (cell < 0.05) set(seamA); else if (cell < 0.12) set(seamB);
        else { lerp(theme === 'market' ? '#2a0a08' : '#1c1614', theme === 'market' ? '#3e100c' : '#2e2420', n1 * 1.3); if (cell > 0.7) shade(1.18); if (grain < 0.03) set('#4a3a32'); }
      } else if (best === 9) {
        // 50차 가시밭길: 마른 가시덤불 줄기가 이리저리 엉키고, 줄기마다 하얀 가시 (2층 썩은 초록 · 3층 녹슨 빛 · 5층 잿빛)
        const base0 = theme === 'swamp' ? '#1e2416' : theme === 'market' ? '#2a1612' : theme === 'mask' ? '#3a3834' : theme === 'mirror' ? '#3a404c' : theme === 'prison' ? '#1e2226' : theme === 'forest' ? '#161c10' : theme === 'clock' ? '#2a2c30' : theme === 'rot' ? '#22200e' : theme === 'archive' ? '#26221c' : theme === 'palace' ? '#2e2a22' : theme === 'abyss' ? '#0e0c14' : '#2a2420';
        lerp(base0, '#120c0a', n1 * 0.7);
        const br = bramble(X, Yp);
        if (br === 1) set(theme === 'swamp' ? '#3e4a26' : theme === 'market' ? '#5e2c1e' : theme === 'mask' ? '#6e6a62' : theme === 'mirror' ? '#8a94a4' : theme === 'prison' ? '#3e4246' : theme === 'forest' ? '#2a3a1a' : theme === 'clock' ? '#5a5650' : theme === 'rot' ? '#4a4a1e' : theme === 'archive' ? '#4a4034' : theme === 'palace' ? '#5a4a2a' : theme === 'abyss' ? '#2a2440' : '#4e3e30');
        else if (br === 2) set(theme === 'swamp' ? '#66763a' : theme === 'market' ? '#8a4630' : theme === 'mask' ? '#a8a49a' : theme === 'mirror' ? '#c8d4e4' : theme === 'prison' ? '#626870' : theme === 'forest' ? '#4a5e2a' : theme === 'clock' ? '#8a8478' : theme === 'rot' ? '#7a7a2e' : theme === 'archive' ? '#7a6e5a' : theme === 'palace' ? '#8a7440' : theme === 'abyss' ? '#4a3a7a' : '#76604a');
        else if (br === 3) set(theme === 'mask' ? '#f4f0e8' : theme === 'mirror' ? '#ffffff' : theme === 'prison' ? '#a8aeb4' : theme === 'forest' ? '#c8c0a0' : theme === 'clock' ? '#d8b048' : theme === 'rot' ? '#d8d070' : theme === 'archive' ? '#e8e0cc' : theme === 'palace' ? '#e0c060' : theme === 'abyss' ? '#b89aff' : '#e8dcc0');
        else if (br === 4) shade(0.62);
        if (theme === 'market' && br === 0 && grain < 0.008) set('#8a1a14');
      } else if (best === 2) {
        // 물: 용암 · 늪물 · 핏물
        if (theme === 'ash') {
          const crack = Math.abs(n2 - 0.5), hot = n3;
          if (edge < 0.05) set(edge < 0.025 ? '#ffd27a' : '#ff8a2a'); // 가장자리의 달아오른 테
          else if (crack < 0.012) set('#ffe08a');
          else if (crack < 0.03) set('#ff8a2a');
          else if (hot > 0.6) lerp('#c8401a', '#ffa83a', (hot - 0.6) * 4);
          else { lerp('#2e0c08', '#6a1a0c', n1 * 1.4); if (grain < 0.04) set('#8a2a10'); }
        } else if (theme === 'swamp') {
          lerp('#16201c', '#24302a', n1);
          if (Math.abs(Math.sin(X * 0.09 + Yp * 0.05 + n2 * 9)) < 0.05) set('#3a4a40');
          if (n3 > 0.66 && grain < 0.3) set('#2e3e26'); // 물이끼
          if (edge < 0.05) set('#3a3424');
        } else if (theme === 'forge') {
          molten(n1, n2, n3, grain);
          if (edge < 0.05) set(edge < 0.025 ? '#fff6d0' : '#ffb02a');
        } else if (theme === 'mirror') {
          // 59차 6층: 수은 — 무겁게 출렁이는 은빛, 하늘 대신 내 얼굴이 비칠 것 같은 밝은 결
          lerp('#6a707c', '#a8b0bc', n1);
          const wv = Math.abs(Math.sin(X * 0.06 + Yp * 0.05 + n2 * 7));
          if (wv < 0.05) set('#eef2f8'); else if (wv < 0.12) shade(1.12); else if (wv > 0.95) shade(0.8);
          if (grain < 0.003) set('#ffffff');
          if (edge < 0.05) set(edge < 0.025 ? '#d8e0ec' : '#4a505c');
        } else if (theme === 'prison') {
          // 59차 7층: 검은 바다 — 빛을 먹는 먹빛, 아주 옅은 청록 물결 · 섬 가장자리의 잿빛 거품
          lerp('#04060a', '#0c1216', n1);
          if (Math.abs(Math.sin(X * 0.05 + Yp * 0.035 + n2 * 9)) < 0.035) set('#1a282e');
          if (grain < 0.002) set('#3a5a5e');
          if (edge < 0.05) set(edge < 0.025 ? '#5a6a70' : '#22303a');
        } else if (theme === 'forest') {
          // 60차 8층: 검은 웅덩이 — 썩은 잎이 가라앉은 먹빛 물, 물풀 · 떠 있는 잎 · 가장자리의 젖은 흙
          lerp('#06080a', '#10140e', n1);
          if (Math.abs(Math.sin(X * 0.05 + Yp * 0.04 + n2 * 8)) < 0.03) set('#1e2a1a');
          if (n3 > 0.7 && grain < 0.2) set(grain < 0.05 ? '#3a2a14' : '#1a2412'); // 떠 있는 잎
          if (grain < 0.0015) set('#8aaa6a');
          if (edge < 0.05) set(edge < 0.025 ? '#2a2414' : '#141a0e');
        } else if (theme === 'clock') {
          // 60차 9층: 멈춘 물 — 거울처럼 판판한 잿빛 물, 던진 돌이 만든 물결이 그대로 굳어 있다
          lerp('#3a4048', '#4a525c', n1);
          const rx = X - Math.floor(X / 96) * 96 - 48, ry = Yp - Math.floor(Yp / 96) * 96 - 48, rr = Math.hypot(rx, ry * 0.9);
          if (hash(Math.floor(X / 96), Math.floor(Yp / 96), 31) < 0.4 && rr < 44 && Math.abs((rr % 9) - 4.5) < 0.6) set('#8a96a4');
          if (grain < 0.002) set('#e8eef4');
          if (edge < 0.05) set(edge < 0.025 ? '#9aa2ac' : '#2a3038');
        } else if (theme === 'rot') {
          // 60차 3단계 10층: 썩은 국물 — 누런 기름이 뜬 탁한 물 · 떠다니는 비계 덩이 · 가장자리의 곰팡이
          lerp('#221e0c', '#3a3214', n1);
          const wv = Math.abs(Math.sin(X * 0.05 + Yp * 0.04 + n2 * 7));
          if (wv < 0.04) set('#6a5a24'); else if (wv > 0.96) shade(0.8);
          if (n3 > 0.72 && grain < 0.25) set(grain < 0.06 ? '#c8b870' : '#8a7a3a'); // 비계
          if (edge < 0.05) set(edge < 0.025 ? '#7a8a2a' : '#3a3a14');
        } else if (theme === 'archive') {
          // 60차 3단계 11층: 먹물 웅덩이 — 남빛이 도는 검은 잉크 · 떠 있는 젖은 종이 · 번진 글자
          lerp('#06060e', '#12122a', n1);
          if (Math.abs(Math.sin(X * 0.06 + Yp * 0.045 + n2 * 8)) < 0.04) set('#26264a');
          if (n3 > 0.74 && grain < 0.22) set(grain < 0.05 ? '#e0d6bc' : '#a89c80'); // 젖은 종이
          if (grain < 0.002) set('#5a5a9a');
          if (edge < 0.05) set(edge < 0.025 ? '#3a3a5a' : '#1a1a2a');
        } else if (theme === 'palace') {
          // 60차 3단계 12층: 궁정 연못 — 고여 썩지도 않는 잿빛 물 · 떠다니는 금박 · 대리석 가장자리
          lerp('#161a20', '#242a32', n1);
          if (Math.abs(Math.sin(X * 0.05 + Yp * 0.035 + n2 * 6)) < 0.03) set('#3a4450');
          if (grain < 0.006) set(grain < 0.003 ? '#f2d27a' : '#c8a040'); // 금박
          if (edge < 0.05) set(edge < 0.025 ? '#c8c0b0' : '#6a645a');
        } else if (theme === 'bakery') {
          // 147차 14층: 화덕 재 구덩이 — 검게 식은 숯 위로 갈라진 틈마다 불씨가 숨 쉰다 (피의 바다처럼 붉게 번지지 않게)
          lerp('#0e0806', '#1c100a', n1);
          const ck = Math.abs(Math.sin(X * 0.07 + Yp * 0.05 + n2 * 7));
          if (ck < 0.035) set(ck < 0.015 ? '#ff8a2a' : '#a8400e'); else if (ck < 0.07) shade(1.4);
          if (grain < 0.004) set('#ff6a1a');
          if (edge < 0.05) set(edge < 0.022 ? '#3a2a22' : '#24180f');
        } else if (theme === 'abyss') {
          // 60차 3단계 13층: 심연 — 바닥이 없는 검은 하늘 · 아주 먼 별 · 느리게 도는 보랏빛 성운 · 가장자리의 빛나는 금
          lerp('#010104', '#06050e', n1);
          if (n2 > 0.66) lerp('#0c0820', '#1e1240', (n2 - 0.66) * 2.6);
          if (grain < 0.003) set(grain < 0.001 ? '#ffffff' : '#b8c0ff');
          if (edge < 0.05) set(edge < 0.022 ? '#9a6aff' : '#2a1a4a');
        } else if (theme === 'mask') {
          // 43차 5층: 먹물처럼 검고 고요한 물 — 아주 옅은 보랏빛 물결 · 가장자리의 흰 거품 (가면 조각이 떠 있다)
          lerp('#0c0a10', '#1a1622', n1);
          if (Math.abs(Math.sin(X * 0.07 + Yp * 0.04 + n2 * 8)) < 0.04) set('#3a3448');
          if (grain < 0.004) set('#d8d2c8');
          if (edge < 0.05) set(edge < 0.025 ? '#8a8496' : '#4a4458');
        } else {
          // 피의 용암: 검붉게 식은 껍질 사이로 핏빛 금이 달아오른다
          bloodLava(X, Yp, n1, n2, n3, grain);
          if (edge < 0.05) set(edge < 0.025 ? '#ff7a6a' : '#e0281e');
        }
      } else if (best === 3 && theme === 'well') {
        // 206차 15층: 모래 먼지가 앉은 넓적한 사암 판석 (줄눈마다 고운 흙 · 판마다 금 하나쯤)
        const u = fi * 2 + (Math.floor(fj * 2) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 2 - Math.floor(fj * 2), id = hash(Math.floor(u), Math.floor(fj * 2), 6);
        if (du < 0.06 || dv < 0.08) set('#5a4634');
        else {
          lerp('#a8906c', '#8c7456', id * 0.8 + n1 * 0.3);
          if (du < 0.16 || dv < 0.2) shade(1.1); else if (du > 0.9 || dv > 0.88) shade(0.82);
          if (Math.abs(du - 0.3 - id * 0.4) < 0.02 && dv > 0.3) shade(0.7);
          if (grain < 0.02) set('#c8b494');
        }
      } else if (best === 3) {
        // 돌길(1·3층) · 널빤지 길(2층): 칸을 셋으로 나눈 돌·판자에 모서리 빛과 그림자
        if (theme === 'swamp') {
          const u = fi * 4 + (Math.floor(fj * 1.5) % 2) * 0.5, pu = u - Math.floor(u), plank = Math.floor(u);
          if (pu < 0.1) set('#1a1208');
          else { lerp('#5e4a32', '#46362a', hash(plank, Math.floor(fj * 1.5), 9) * 0.8 + n2 * 0.4); if (Math.abs(Math.sin(fj * 40 + plank)) < 0.12) shade(0.86); if (pu < 0.2) shade(1.12); if (pu > 0.9) shade(0.8); }
        } else {
          const rowj = Math.floor(fj * 3), u = fi * (theme === 'market' ? 2 : 3) + (rowj % 2) * 0.5, v = fj * 3;
          const cu = Math.floor(u), du = u - cu, dv = v - rowj;
          const id = hash(cu, rowj, 5);
          const e = Math.min(du, 1 - du, dv, 1 - dv);
          if (e < 0.07 + n3 * 0.03) set(theme === 'market' ? '#1e0c0a' : theme === 'forge' ? '#0a0808' : theme === 'mask' ? '#2a2830' : theme === 'mirror' ? '#3a3e48' : theme === 'prison' ? '#0e1012' : theme === 'forest' ? '#0e120a' : theme === 'clock' ? '#1a1a1e' : theme === 'rot' ? '#1e2410' : theme === 'archive' ? '#1a1820' : theme === 'palace' ? '#3a3020' : theme === 'abyss' ? '#08060e' : '#141010');
          else {
            if (theme === 'mirror') { lerp('#a8aeb8', '#8a909a', id * 0.8 + n1 * 0.3); if (grain < 0.01) set('#eef4ff'); } else if (theme === 'prison') { lerp('#3e4244', '#2c3032', id * 0.8 + n1 * 0.3); if (grain < 0.03) set('#1e2a2c'); } else if (theme === 'forest') { lerp('#3a3e30', '#2a2e22', id * 0.8 + n1 * 0.3); if (n2 > 0.6) lerp('#2e4a1e', '#3a5a26', (n2 - 0.6) * 2.5); if (grain < 0.02) set('#5a6a3a'); } else if (theme === 'clock') { lerp('#6a6a6e', '#525256', id * 0.8 + n1 * 0.3); if (grain < 0.008) set('#c9a23e'); } else if (theme === 'rot') { lerp('#5a5640', '#46422e', id * 0.8 + n1 * 0.3); if (n2 > 0.64) lerp('#4a5a1e', '#5a6a24', (n2 - 0.64) * 2.6); if (grain < 0.01) set('#c8a83a'); } else if (theme === 'archive') { lerp('#5a564e', '#46423c', id * 0.8 + n1 * 0.3); if (grain < 0.03) set('#2a2830'); } else if (theme === 'palace') { lerp('#a8a296', '#8a8478', id * 0.8 + n1 * 0.3); if (Math.abs(n2 - 0.5) < 0.01) set('#5a544a'); if (grain < 0.008) set('#c8a040'); } else if (theme === 'abyss') { lerp('#34303e', '#26222e', id * 0.8 + n1 * 0.3); if (grain < 0.006) set('#7a4aff'); } else if (theme === 'mask') lerp('#9a968e', '#7a766e', id * 0.8 + n1 * 0.3); else if (theme === 'market') lerp('#6a2e24', '#4e2018', id * 0.8 + n1 * 0.3); else if (theme === 'forge') { lerp('#3e3836', '#2a2624', id * 0.8 + n1 * 0.3); if (du < 0.12 && dv < 0.18) set('#6a625a'); } else lerp('#4a4440', '#36302c', id * 0.8 + n1 * 0.3);
            if (du < 0.2 || dv < 0.2) shade(1.16); else if (du > 0.82 || dv > 0.8) shade(0.78);
            if (grain < 0.02) shade(0.7);
          }
        }
      } else if (best === 5) {
        // 다리: 물 위의 판자 (틈으로 아래의 빛)
        const u = fj * 5, pu = u - Math.floor(u);
        if (pu < 0.14) set(theme === 'ash' ? '#a8321a' : theme === 'swamp' ? '#101814' : theme === 'mirror' ? '#c8d0dc' : theme === 'prison' ? '#05070a' : theme === 'forest' ? '#06080a' : theme === 'clock' ? '#3a4048' : theme === 'rot' ? '#2a2410' : theme === 'archive' ? '#0a0a18' : theme === 'palace' ? '#1a1e24' : theme === 'abyss' ? '#4a2a9a' : '#3a0404');
        else { lerp('#4a3424', '#34241a', hash(Math.floor(u), 2, 3) + n1 * 0.3); if (pu < 0.26) shade(1.15); if (pu > 0.88) shade(0.75); }
        if ((theme === 'market' || theme === 'forge' || theme === 'prison' || theme === 'clock') && ((fi * 6) % 1 < 0.18)) set(theme === 'prison' ? '#2a2e30' : theme === 'clock' ? '#6a5a3a' : '#3a3a3a'); // 쇠 창살 다리
      } else if (best === 6 && theme === 'well') {
        // 206차 15층: 끝이 보이지 않는 마른 낭떠러지 — 가장자리 흙벽 빛이 곧 칠흑으로 꺼진다 · 아주 드문 먼지 알갱이
        lerp('#070504', '#0d0907', n1);
        if (second !== 6 && edge < 0.45) lerp('#4a3826', '#0a0705', edge / 0.45);
        if (grain < 0.0012) set('#3a2e22');
      } else if (best === 6) {
        lerp(theme === 'swamp' ? '#20221a' : theme === 'market' ? '#2a1816' : theme === 'forge' ? '#161212' : theme === 'mask' ? '#2a2830' : theme === 'mirror' ? '#3a3e48' : theme === 'prison' ? '#16191b' : theme === 'forest' ? '#12160c' : theme === 'clock' ? '#2a2a2e' : theme === 'rot' ? '#1e1c0e' : theme === 'archive' ? '#1e1c1a' : theme === 'palace' ? '#2a2620' : theme === 'abyss' ? '#0c0a12' : '#221e1c', theme === 'swamp' ? '#16180f' : theme === 'market' ? '#1c100e' : theme === 'forge' ? '#0c0a0a' : theme === 'mask' ? '#1a181e' : theme === 'mirror' ? '#2a2e36' : theme === 'prison' ? '#0e1012' : theme === 'forest' ? '#0a0c06' : theme === 'clock' ? '#1c1c20' : theme === 'rot' ? '#141208' : theme === 'archive' ? '#141210' : theme === 'palace' ? '#1c1a16' : theme === 'abyss' ? '#06040a' : '#161312', n1);
      } else if (theme === 'ash') {
        if (best === 1) {
          // 그을린 모래: 바람에 쓸린 물결 무늬 + 검은 재 알갱이
          lerp('#5a4a3c', '#40362e', n1);
          if (Math.sin(X * 0.16 + Yp * 0.36 + n2 * 7) > 0.82) shade(1.12);
          if (grain < 0.05) set('#2a2420');
        } else if (best === 4) { lerp('#322c2a', '#24201e', n1); if (grain < 0.03) set('#4a4440'); }
        else {
          // 재 바닥: 낮은 재 언덕, 갈라진 금(가끔 속이 달아오름), 자갈, 불씨
          lerp('#4c4641', '#332e2b', n1 * 1.2 - 0.1);
          const crack = Math.abs(n2 - 0.5);
          if (crack < 0.008) set(n3 > 0.66 ? '#b8401a' : '#1c1816');
          else if (crack < 0.016) shade(0.82);
          if (grain < 0.004) set('#d9632a');
          else if (hash(X >> 1, Y >> 1, 11) < 0.012) set(hash(X, Y, 12) < 0.5 ? '#6e665e' : '#58504a');
        }
        if (second === 2 && edge < 0.22) { const k = 1 - edge / 0.22; r = r * (1 - k * 0.5) + 40 * k; gg *= 1 - k * 0.6; b *= 1 - k * 0.7; if (edge < 0.08 && grain < 0.25) set('#ff6a2a'); } // 용암 가의 그을린 땅
      } else if (theme === 'swamp') {
        if (best === 1) {
          // 이끼·풀: 자란 풀잎(세로 점) 끝이 밝다
          lerp('#2e3a24', '#222c1a', n1);
          const blade = hash(X, Y >> 2, 21);
          if (blade < 0.09) set(hash(X, Y, 22) < 0.5 ? '#4a6a34' : '#5e7e3a');
          else if (blade < 0.16) shade(0.82);
        } else if (best === 4) { lerp('#3e3424', '#2e2618', n1); if (Math.sin(X * 0.3 + Yp * 0.1) > 0.94) shade(0.8); }
        else {
          // 진흙: 젖어 번들거리는 곳, 고인 물웅덩이, 발자국 같은 패임
          lerp('#3c3626', '#28241a', n1 * 1.2 - 0.1);
          if (n2 > 0.7) { lerp('#4e4832', '#5e5838', (n2 - 0.7) * 3); if (grain < 0.05) set('#8a845a'); }
          if (n3 > 0.72) { set('#1c2420'); if (grain < 0.06) set('#3a4a40'); }
        }
        if (second === 2 && edge < 0.2) shade(0.65 + edge * 1.6); // 물가는 축축하게 어둡다
      } else if (theme === 'forge') {
        if (best === 1) { lerp('#2e2a28', '#1e1b1a', n1); if (hash(X, Y >> 1, 23) < 0.05) set('#6e665e'); } // 쇳가루 깔린 땅
        else if (best === 4) { lerp('#2a2422', '#1c1816', n1); if (Math.sin(X * 0.4 + Yp * 0.12) > 0.95) set('#3e3632'); }
        else {
          // 검은 쇠똥(슬래그) 바닥: 굳은 거품 자국 · 속이 달아오른 금 · 반짝이는 쇳가루 · 가끔 아직 뜨거운 덩어리
          lerp('#2a2624', '#181514', n1 * 1.2 - 0.1);
          if (n2 > 0.7) shade(0.8 + (n2 - 0.7));
          const crack = Math.abs(n3 - 0.5);
          if (crack < 0.006) set('#ff8a1a'); else if (crack < 0.012) set('#5a2a10');
          if (grain < 0.006) set('#c8b8a0'); else if (grain < 0.012) set('#ff6a1a');
        }
        if (second === 2 && edge < 0.24) { const k = 1 - edge / 0.24; r = r * (1 - k * 0.3) + 90 * k; gg = gg * (1 - k * 0.5) + 30 * k; b *= 1 - k * 0.7; if (edge < 0.08 && grain < 0.3) set('#ffb02a'); } // 쇳물가는 달아오른다
      } else if (theme === 'mirror') {
        // 59차 6층 거울 미궁: 은박이 벗겨진 유리 바닥(금 간 결 · 반짝이는 조각) · 서리 낀 유리 조각밭 · 은빛 타일 골목
        if (best === 1) { lerp('#6a7484', '#545e6e', n1); const blade = hash(X, Y >> 1, 21); if (blade < 0.05) set('#c8d4e4'); else if (blade < 0.09) shade(1.18); }
        else if (best === 4) {
          const u = fi * 3 + (Math.floor(fj * 3) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 3 - Math.floor(fj * 3);
          if (du < 0.08 || dv < 0.1) set('#2a2e38'); else { lerp('#9aa2ae', '#828a96', hash(Math.floor(u), Math.floor(fj * 3), 4) + n1 * 0.3); if (du < 0.2 || dv < 0.22) shade(1.14); }
        } else {
          lerp('#565c68', '#424854', n1 * 1.2 - 0.1);
          const crack = Math.abs(n2 - 0.5);
          if (crack < 0.006) set('#d8e2f0'); else if (crack < 0.012) set('#2a2e38');
          if (grain < 0.005) set('#f4f8ff'); else if (hash(X >> 1, Y >> 1, 13) < 0.012) set('#7a8494');
        }
        if (second === 2 && edge < 0.2) shade(0.7 + edge * 1.5);
      } else if (theme === 'prison') {
        // 59차 7층 사슬의 감옥해: 젖은 검은 바위 · 녹물 자국 · 바닷풀 · 닳은 판석 골목
        if (best === 1) { lerp('#243030', '#1a2424', n1); const blade = hash(X, Y >> 2, 21); if (blade < 0.07) set('#3a4c48'); else if (blade < 0.12) shade(0.8); }
        else if (best === 4) {
          const u = fi * 3 + (Math.floor(fj * 3) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 3 - Math.floor(fj * 3);
          if (du < 0.1 || dv < 0.12) set('#141414'); else { lerp('#4a4a48', '#383836', hash(Math.floor(u), Math.floor(fj * 3), 4) + n1 * 0.3); if (du < 0.22 || dv < 0.24) shade(1.1); }
        } else {
          lerp('#2e3236', '#202428', n1 * 1.2 - 0.1);
          if (n2 > 0.8) lerp('#4a3426', '#34261c', (n2 - 0.8) * 4); // 녹물 (드문드문)
          if (n3 > 0.76) { set('#161c20'); if (grain < 0.06) set('#2a363c'); } // 고인 바닷물
          if (grain < 0.004) set('#8a8a86');
        }
        if (second === 2 && edge < 0.24) shade(0.55 + edge * 1.8); // 바다 가는 젖어 검다
      } else if (theme === 'forest') {
        // 60차 8층 검은 사냥숲: 검은 이끼 · 고사리 · 짐승이 다진 길(발굽 자국) · 썩은 잎이 쌓인 검은 흙과 마른 솔잎
        if (best === 1) { lerp('#1e2a16', '#141c0e', n1); const blade = hash(X, Y >> 2, 21); if (blade < 0.08) set(hash(X, Y, 22) < 0.5 ? '#2e4220' : '#3a5226'); else if (blade < 0.14) shade(0.78); if (grain < 0.003) set('#8a2a20'); }
        else if (best === 4) {
          lerp('#2a2218', '#1e1810', n1);
          if (hash(X >> 2, Yp >> 2, 27) < 0.035) set('#120e08'); // 발굽 자국
          if (Math.sin(X * 0.3 + Yp * 0.1 + n2 * 4) > 0.95) shade(0.78);
        } else {
          lerp('#1e1a12', '#14120c', n1 * 1.2 - 0.1);
          if (n2 > 0.66) lerp('#2e2414', '#3a2a16', (n2 - 0.66) * 3); // 쌓인 잎
          if (hash(X, Y >> 1, 25) < 0.03) set(hash(X, Y, 26) < 0.5 ? '#4a3a1e' : '#2a2410'); // 솔잎
          if (grain < 0.003) set('#c8c0a8'); // 작은 뼈
          if (n3 > 0.8) { set('#0c0e0a'); if (grain < 0.06) set('#1e2614'); } // 젖은 진창
        }
        if (second === 2 && edge < 0.24) shade(0.5 + edge * 2);
      } else if (theme === 'clock') {
        // 60차 9층 멈춘 시간의 도시: 잿빛 판석 · 놋쇠 톱니 조각 · 바람이 멈춰 떨어지다 만 먼지 · 바랜 잔디 · 작은 조약돌 골목
        if (best === 1) { lerp('#4a5048', '#3a3e38', n1); const blade = hash(X, Y >> 2, 21); if (blade < 0.06) set('#6a7260'); else if (blade < 0.1) shade(0.86); }
        else if (best === 4) {
          const u = fi * 5 + (Math.floor(fj * 5) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 5 - Math.floor(fj * 5);
          if (du < 0.12 || dv < 0.14) set('#26262a'); else { lerp('#7a7672', '#625e5a', hash(Math.floor(u), Math.floor(fj * 5), 4) + n1 * 0.3); if (du < 0.26 || dv < 0.28) shade(1.12); }
        } else {
          const u = fi * 2 + (Math.floor(fj * 2) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 2 - Math.floor(fj * 2);
          if (du < 0.04 || dv < 0.05) set('#2a2a2e');
          else { lerp('#5a5a5e', '#48484c', hash(Math.floor(u), Math.floor(fj * 2), 6) * 0.7 + n1 * 0.4); if (n2 > 0.76) shade(0.86); }
          if (grain < 0.004) set('#c9a23e'); else if (grain < 0.006) set('#8a6a2a'); // 놋쇠 톱니 부스러기
          if (hash(X >> 1, Y >> 1, 14) < 0.008) set('#9a9a9e');
        }
        if (second === 2 && edge < 0.2) shade(0.7 + edge * 1.5);
      } else if (theme === 'rot') {
        // 60차 3단계 10층 부패의 궁정: 곰팡이 깔개 · 썩어 들뜬 마룻바닥 · 금박 부스러기가 섞인 검은 진창 (가끔 포크와 뼈)
        if (best === 1) { lerp('#34341a', '#262612', n1); const sp = hash(X, Y >> 1, 21); if (sp < 0.06) set(hash(X, Y, 22) < 0.5 ? '#6a7a2a' : '#8a8a34'); else if (sp < 0.1) shade(0.8); if (grain < 0.002) set('#e0d880'); }
        else if (best === 4) {
          const u = fi * 4 + (Math.floor(fj * 1.4) % 2) * 0.5, pu = u - Math.floor(u), plank = Math.floor(u);
          if (pu < 0.09) set('#120e06'); else { lerp('#4a3a22', '#3a2c18', hash(plank, Math.floor(fj * 1.4), 9) * 0.8 + n2 * 0.4); if (n3 > 0.66) lerp('#3a4a1a', '#4a5a20', (n3 - 0.66) * 2.4); if (pu < 0.18) shade(1.12); if (pu > 0.9) shade(0.78); }
        } else {
          lerp('#2e2814', '#1e1a0c', n1 * 1.2 - 0.1);
          if (n2 > 0.68) lerp('#3e4a18', '#56621e', (n2 - 0.68) * 3); // 곰팡이 얼룩
          if (n3 > 0.8) { set('#14120a'); if (grain < 0.05) set('#3a3414'); } // 고인 진물
          if (grain < 0.004) set('#d8b048'); else if (grain < 0.006) set('#c8c0a8'); // 금박 · 뼈 부스러기
        }
        if (second === 2 && edge < 0.22) shade(0.6 + edge * 1.8);
      } else if (theme === 'archive') {
        // 60차 3단계 11층 무명의 서고: 흩어진 종이 · 서고 마룻바닥 · 먹물 얼룩진 먼지 돌바닥 (떨어진 글자 부스러기)
        if (best === 1) {
          lerp('#2e2a24', '#24201a', n1);
          const pu = (X + Math.floor(Yp / 9) * 7) % 13, pv = (Yp + Math.floor(X / 11) * 5) % 9;
          if (hash(Math.floor((X + Math.floor(Yp / 9) * 7) / 13), Math.floor(Yp / 9), 33) < 0.32 && pu > 1 && pv > 1) { lerp('#d8ccb0', '#c0b498', n2); if (pv === 4 && pu > 3 && pu < 11 && grain < 0.6) set('#5a5448'); }
        } else if (best === 4) {
          const u = fi * 5 + (Math.floor(fj * 1.6) % 2) * 0.5, pu = u - Math.floor(u), plank = Math.floor(u);
          if (pu < 0.08) set('#140e08'); else { lerp('#4a3624', '#3a2a1c', hash(plank, Math.floor(fj * 1.6), 9) * 0.8 + n2 * 0.4); if (pu < 0.18) shade(1.12); if (pu > 0.9) shade(0.8); }
        } else {
          lerp('#3e3a32', '#2e2a24', n1 * 1.2 - 0.1);
          if (n2 > 0.74) lerp('#14121c', '#1e1c2a', (n2 - 0.74) * 3); // 먹물 얼룩
          if (grain < 0.006) set('#e8e0cc'); else if (grain < 0.009) set('#141220'); // 종이 조각 · 떨어진 글자
          if (hash(X >> 1, Y >> 1, 13) < 0.01) set('#5a564c');
        }
        if (second === 2 && edge < 0.2) shade(0.6 + edge * 2);
      } else if (theme === 'palace') {
        // 60차 3단계 12층 왕관 없는 황궁: 시든 궁정 정원 · 흑백 대리석 바둑판 · 금 간 대리석 잔해 (금칠 부스러기)
        if (best === 1) { lerp('#4a4430', '#3a3424', n1); const blade = hash(X, Y >> 2, 21); if (blade < 0.07) set('#7a6e44'); else if (blade < 0.12) shade(0.82); }
        else if (best === 4) {
          const cu = Math.floor(fi * 2), cv = Math.floor(fj * 2), du = fi * 2 - cu, dv = fj * 2 - cv;
          const dark = (cu + cv) % 2 === 0;
          if (du < 0.04 || dv < 0.04) set('#8a7440'); else { if (dark) lerp('#2a2826', '#1e1c1a', n1 + hash(cu, cv, 7) * 0.4); else lerp('#c8c2b6', '#aaa498', n1 + hash(cu, cv, 7) * 0.4); if (Math.abs(n2 - 0.5) < 0.008) set(dark ? '#5a5650' : '#6a645a'); if (du < 0.16 || dv < 0.16) shade(1.1); }
        } else {
          lerp('#5e5a52', '#4a4640', n1 * 1.2 - 0.1);
          const crack = Math.abs(n2 - 0.5);
          if (crack < 0.007) set('#2a2620'); else if (crack < 0.014) shade(0.84);
          if (n3 > 0.78) lerp('#8a8478', '#9a948a', (n3 - 0.78) * 3); // 깨진 대리석 덩이
          if (grain < 0.005) set('#c8a040'); else if (grain < 0.007) set('#6a1a22');
        }
        if (second === 2 && edge < 0.2) shade(0.7 + edge * 1.5);
      } else if (theme === 'well') {
        // 206차 15층 갈라진 우물터: 거북등처럼 갈라진 마른 진흙(가장자리가 말려 올라 밝다) · 하얀 소금 얼룩 · 마른 개울 바닥(고운 모래 물결 · 자갈)
        //   우물 밑바닥(층주의 자리)만 젖었다 — 검게 번들거리는 진흙 · 고인 물웅덩이에 비친 희미한 빛
        const ri = Math.max(0, Math.min(ZW - 1, Math.floor(fi))), rj = Math.max(0, Math.min(ZH - 1, Math.floor(fj)));
        if (rgn && rgn[rj * ZW + ri] === 2) {
          lerp('#120e0a', '#221a12', n1);
          if (n3 > 0.66) { lerp('#16222a', '#34505a', (n3 - 0.66) * 3); if (Math.abs(Math.sin(X * 0.2 + Yp * 0.03)) < 0.06) set('#6a96a6'); } // 웅덩이
          else if (n2 > 0.6) shade(1.25); // 번들거림
          if (grain < 0.003) set('#8ab8c8');
        } else if (best === 1) {
          lerp('#d6cebe', '#ebe5d8', n1);
          const gp = mudCrack(X, Yp, 30, 71);
          if (gp < 1.1) set('#a49884'); else if (gp < 2.2) shade(0.92);
          if (grain < 0.025) set(grain < 0.008 ? '#fffdf8' : '#c8c0b0'); // 소금 결정
        } else if (best === 4) {
          lerp('#8a7456', '#9c8666', n1);
          if (Math.sin(X * 0.11 + Yp * 0.045 + n2 * 6) > 0.84) shade(1.1); // 물이 빠지며 남긴 모래 물결
          const pb = hash(X >> 1, Y >> 1, 17);
          if (pb < 0.012) set('#5a4a3a'); else if (pb < 0.022) set('#c8b898'); // 자갈
        } else {
          lerp('#8a6a4c', '#9e7e5c', n1 * 1.1 - 0.05);
          if (n2 > 0.66) shade(0.9);
          const gp = mudCrack(X, Yp, 26, 61);
          if (gp < 1.25) set(gp < 0.6 ? '#1e140c' : '#3a281a'); // 갈라진 틈
          else if (gp < 2.3) shade(0.74);
          else if (gp < 4.4) shade(1.13); // 말려 올라간 가장자리
          else { const g2 = mudCrack(X, Yp, 9, 67); if (g2 < 0.7 && n3 > 0.35) shade(0.86); } // 잔금
          if (grain < 0.008) set('#b89c78');
        }
        if (second === 6 && edge < 0.22) shade(0.5 + edge * 2.2); // 낭떠러지 쪽으로 어두워진다
      } else if (theme === 'bakery') {
        // 147차 14층 반쪽빵 골목: 식은 재 더미(검은 숯 · 드문 불씨) · 그을린 벽돌 골목(줄눈에 밀가루) · 재와 밀가루가 섞인 잿빛 바닥
        if (best === 1) { lerp('#2a2420', '#3a322c', n1); if (n2 > 0.6) shade(0.72); const ch = hash(X, Y >> 1, 23); if (ch < 0.04) set('#141010'); else if (ch < 0.046) set('#ff6a1a'); else if (grain < 0.004) set('#8a7a6a'); }
        else if (best === 4) {
          const u = fi * 3 + (Math.floor(fj * 1.5) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 1.5 - Math.floor(fj * 1.5);
          if (du < 0.06 || dv < 0.09) set(hash(Math.floor(u), Math.floor(fj * 1.5), 9) < 0.35 ? '#9a9080' : '#1a100c'); // 줄눈 (군데군데 밀가루가 끼었다)
          else { lerp('#4e2c20', '#3a2018', hash(Math.floor(u), Math.floor(fj * 1.5), 4) + n1 * 0.3); if (dv < 0.22) shade(1.14); if (n2 > 0.62) shade(0.62); } // 그을음 얼룩
        } else {
          lerp('#2c2824', '#3c3630', n1 * 1.1 - 0.05);
          if (n2 > 0.64) lerp('#1c1816', '#24201c', (n2 - 0.64) * 2); // 그을음
          if (n3 > 0.8) lerp('#5a544a', '#6a6458', (n3 - 0.8) * 3); // 밀가루가 엉긴 자리
          if (grain < 0.006) set(grain < 0.002 ? '#e8e0cc' : '#a89e8c'); // 밀가루 · 재 알갱이
        }
      } else if (theme === 'abyss') {
        // 60차 3단계 13층 심연의 옥좌: 보랏빛이 도는 검은 이끼 · 떠 있는 판석 · 흑요석 같은 땅(보랏빛 금 · 별 부스러기)
        if (best === 1) { lerp('#16141e', '#0e0c14', n1); const blade = hash(X, Y >> 1, 21); if (blade < 0.05) set('#3a2a5a'); else if (blade < 0.08) shade(1.3); if (grain < 0.002) set('#c8b8ff'); }
        else if (best === 4) {
          const u = fi * 2 + (Math.floor(fj * 2) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 2 - Math.floor(fj * 2);
          if (du < 0.07 || dv < 0.08) set('#020204'); else { lerp('#2e2a38', '#221e2a', hash(Math.floor(u), Math.floor(fj * 2), 4) + n1 * 0.3); if (du < 0.2 || dv < 0.22) shade(1.18); if (du > 0.86 || dv > 0.84) shade(0.7); }
        } else {
          lerp('#1c1a24', '#100e16', n1 * 1.2 - 0.1);
          const crack = Math.abs(n2 - 0.5);
          if (crack < 0.005) set(n3 > 0.55 ? '#9a6aff' : '#4a2a9a'); else if (crack < 0.011) shade(0.7);
          if (n3 > 0.82) shade(1.25); // 흑요석 번들거림
          if (grain < 0.003) set('#d8dcff');
        }
        if (second === 2 && edge < 0.26) { const k = 1 - edge / 0.26; r = r * (1 - k * 0.5) + 50 * k; gg *= 1 - k * 0.6; b = b * (1 - k * 0.3) + 90 * k; } // 심연 가는 보랏빛으로 물든다
      } else if (theme === 'mask') {
        // 43차 5층 가면의 도시: 시든 정원(잿빛 풀) · 흰 돌을 깐 골목 · 바랜 흙 바닥에 떨어진 가면 조각과 종이
        if (best === 1) { lerp('#4e5248', '#3c4036', n1); const blade = hash(X, Y >> 2, 21); if (blade < 0.06) set('#6a6e60'); else if (blade < 0.1) shade(0.84); }
        else if (best === 4) {
          const u = fi * 4 + (Math.floor(fj * 4) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 4 - Math.floor(fj * 4);
          if (du < 0.1 || dv < 0.12) set('#2a2830'); else { lerp('#8e8a84', '#74706a', hash(Math.floor(u), Math.floor(fj * 4), 4) + n1 * 0.3); if (du < 0.24 || dv < 0.26) shade(1.1); }
        } else {
          lerp('#5e5a54', '#48443f', n1 * 1.2 - 0.1);
          if (n2 > 0.74) shade(0.86);
          if (grain < 0.006) set('#e8e2d6'); else if (grain < 0.009) set('#b8283a');
          if (hash(X >> 1, Y >> 1, 13) < 0.01) set('#7a766e');
        }
        if (second === 2 && edge < 0.2) shade(0.6 + edge * 2);
      } else {
        if (best === 1) { lerp('#3e2620', '#2e1c18', n1); if (n2 > 0.66) shade(0.75); }
        else if (best === 4) {
          const u = fi * 4 + (Math.floor(fj * 4) % 2) * 0.5, du = u - Math.floor(u), dv = fj * 4 - Math.floor(fj * 4);
          if (du < 0.1 || dv < 0.12) set('#1c0e0c'); else { lerp('#4a3430', '#3a2824', hash(Math.floor(u), Math.floor(fj * 4), 4) + n1 * 0.3); if (du < 0.24 || dv < 0.26) shade(1.12); }
        } else {
          // 붉은 흙: 핏자국 얼룩, 발에 다져진 자국, 작은 돌
          lerp('#4c2c24', '#36201a', n1 * 1.2 - 0.1);
          if (n2 > 0.72) lerp('#5a0e0a', '#3a0806', (n2 - 0.72) * 3);
          if (hash(X >> 1, Y >> 1, 13) < 0.01) set('#6a4a40');
        }
        if (second === 2 && edge < 0.2) shade(0.6 + edge * 2);
      }
      if (best !== 2) { const k = 1 + relief; r *= k; gg *= k; b *= k; } // 높낮이
      const o = (py * W + px) * 4;
      D[o] = r < 0 ? 0 : r > 255 ? 255 : r; D[o + 1] = gg < 0 ? 0 : gg > 255 ? 255 : gg; D[o + 2] = b < 0 ? 0 : b > 255 ? 255 : b; D[o + 3] = 255;
    }
  };
  let py = 0;
  const job: GroundJob = {
    canvas: c, x: minX, y: minY, done: false,
    step(ms: number) {
      if (job.done) return true;
      const t0 = performance.now();
      while (py < H) {
        row(py++);
        if ((py & 7) === 0 && performance.now() - t0 > ms) return false;
      }
      g.putImageData(im, 0, 0);
      job.done = true;
      return true;
    },
  };
  return job;
}

/** 지도 밖까지 이어지는 피의 용암 바다 (3층): 이음매 없이 반복되는 256×128 한 장 */
let SEA: HTMLCanvasElement | null = null;
export function bloodLavaTile(forge = false) {
  if (forge) return moltenSeaTile();
  if (SEA) return SEA;
  const NZ = noiseTex();
  const nz = (x: number, y: number) => NZ[((y & 255) << 8) | (x & 255)];
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d')!;
  const im = g.createImageData(256, 128);
  const col = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) {
    const Yp = y * 2, n1 = nz(x, Yp), n2 = nz(x + 113, Yp + 71), n3 = nz(x + 57, Yp + 191), gr = hash(x, y, 3); // 모두 256 주기라 이음매가 없다
    const crack = Math.abs(n2 - 0.5);
    let c3: number[];
    if (crack < 0.012) c3 = col('#ff8a70');
    else if (crack < 0.03) c3 = col('#ff3a2a');
    else if (n3 > 0.6) { const a = col('#a8100c'), b = col('#ff4a2a'), t = Math.min(1, (n3 - 0.6) * 4); c3 = a.map((v, k) => v + (b[k] - v) * t); }
    else { const a = col('#2a0404'), b = col('#5a0808'), t = Math.min(1, n1 * 1.4); c3 = a.map((v, k) => v + (b[k] - v) * t); if (gr < 0.04) c3 = col('#7a0e0a'); }
    const o = (y * 256 + x) * 4;
    im.data[o] = c3[0]; im.data[o + 1] = c3[1]; im.data[o + 2] = c3[2]; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  SEA = c;
  return c;
}

/** 24차: 4층 바깥의 끝없는 쇳물 바다 (이음매 없는 256×128) */
let IRON: HTMLCanvasElement | null = null;
function moltenSeaTile() {
  if (IRON) return IRON;
  const NZ = noiseTex();
  const nz = (x: number, y: number) => NZ[((y & 255) << 8) | (x & 255)];
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d')!;
  const im = g.createImageData(256, 128);
  const col = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) {
    const Yp = y * 2, n1 = nz(x, Yp), n2 = nz(x + 113, Yp + 71), n3 = nz(x + 57, Yp + 191), gr = hash(x, y, 3);
    const crack = Math.abs(n2 - 0.5);
    let c3: number[];
    if (crack < 0.014) c3 = col('#fff2b8');
    else if (crack < 0.034) c3 = col('#ffb02a');
    else if (n3 > 0.55) { const a = col('#d8520e'), b = col('#ffd04a'), t = Math.min(1, (n3 - 0.55) * 3.2); c3 = a.map((v, k) => v + (b[k] - v) * t); }
    else { const a = col('#1e0e08'), b = col('#4a1e0a'), t = Math.min(1, n1 * 1.4); c3 = a.map((v, k) => v + (b[k] - v) * t); if (gr < 0.05) c3 = col('#8a3a10'); }
    const o = (y * 256 + x) * 4;
    im.data[o] = c3[0]; im.data[o + 1] = c3[1]; im.data[o + 2] = c3[2]; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  IRON = c;
  return c;
}

/** 물(용암·늪·핏물) 칸인가: 흐르는 빛을 덧그릴 자리 (가장자리는 빼고 안쪽만) */
export function liquidInside(z: Zone, i: number, j: number) {
  const w = (a: number, b2: number) => tileAt(z, a, b2) === 'water';
  return w(i, j) && w(i + 1, j) && w(i - 1, j) && w(i, j + 1) && w(i, j - 1);
}

/** 지옥 구조물: 재의 문턱 = 부서진 돌 폐허, 굶주림의 늪 = 판잣집, 피의 시장 = 붉은 천막 가게. 유황새는 검붉은 돌집 */
export function drawHellStructure(b: Building, theme: Theme, night: boolean): { canvas: HTMLCanvasElement; x: number; y: number } {
  if (b.hk) return drawHellBuild(b, b.hk, theme);
  if (b.hut) return drawHellBuild(b, 'thatch', theme);
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d;
  const shop = b.cat === 'ujusae';
  const H = b.h;
  const [ax, ay] = iso(i0, j0), [bx, by] = iso(i1, j0), [cx, cy] = iso(i1, j1), [dx, dy] = iso(i0, j1);
  const MT = 30;
  const minX = dx - 2, maxX = bx + 2, minY = ay - H - MT, maxY = cy + 2;
  const W = Math.ceil(maxX - minX), Ht = Math.ceil(maxY - minY);
  const c = document.createElement('canvas');
  c.width = W; c.height = Ht;
  const g = c.getContext('2d')!;
  const im = g.createImageData(W, Ht);
  const base = hex(b.color);
  const seed = i0 * 131 + j0 * 71;
  // 무너진 윗선: 폐허만 들쭉날쭉
  const broken = theme === 'ash' && !shop;
  const topAt = (t: number, face: number) => {
    if (!broken) return H;
    const k = Math.floor(t * 9);
    return H * (0.55 + 0.45 * hash(k, face, seed)) - (hash(k + 1, face, seed) < 0.25 ? 6 : 0);
  };
  const put = (x: number, y: number, col: RGB) => {
    const px = Math.round(x - minX), py = Math.round(y - minY);
    if (px < 0 || py < 0 || px >= W || py >= Ht) return;
    const o = (py * W + px) * 4;
    im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255;
  };
  const wallColor = (face: number, t: number, z: number, len: number): RGB => {
    const shade = face === 0 ? 1.0 : 0.72;
    const u = t * len, n = hash(Math.floor(u / 2), Math.floor(z / 2), seed + face);
    let col: RGB;
    if (theme === 'swamp' && !shop) {
      // 판자 (세로)
      const plank = Math.floor(u / 7);
      col = (u % 7) < 1 ? hex('#1a140e') : mix(hex('#5a4630'), hex('#3e3022'), hash(plank, 1, seed));
    } else {
      // 돌벽돌
      const row = Math.floor(z / 7), off = (row % 2) * 6;
      const mortar = z % 7 < 1 || (u + off) % 12 < 1;
      col = mortar ? mix(base, [0, 0, 0], 0.55) : mix(base, mix(base, [255, 255, 255], 0.12), n);
      if (theme === 'ash' && hash(Math.floor(u), Math.floor(z), seed) < 0.01) col = hex('#ff7a2a');
    }
    return [col[0] * shade, col[1] * shade, col[2] * shade];
  };
  // 왼쪽 면(+j): D → C, 오른쪽 면(+i): C → B
  for (const [face, p0, p1] of [[0, [dx, dy], [cx, cy]], [1, [cx, cy], [bx, by]]] as const) {
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const steps = Math.ceil(Math.abs(p1[0] - p0[0]));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t;
      const top = topAt(t, face);
      for (let z = 0; z <= top; z++) {
        let col = wallColor(face, t, z, len);
        // 문·창: 가게 = 빛나는 문, 시장 = 붉은 천막 아래 가판, 폐허 = 검은 구멍 (밤에는 불빛)
        const u = t * len;
        if (shop && face === 0 && Math.abs(t - 0.5) < 0.12 && z < 24) col = night ? hex('#ff9a4a') : hex('#c9602a');
        else if (theme === 'market' && !shop && z > 10 && z < 30 && (u % 26) < 16) col = z > 26 ? hex('#9a1a1a') : night ? hex('#e8a03a') : hex('#3a1a12');
        else if (theme === 'ash' && !shop && z > 14 && z < 26 && (u % 22) > 8 && (u % 22) < 16) col = night && hash(Math.floor(u / 22), face, seed) < 0.5 ? hex('#ff6a1a') : hex('#120c0a');
        else if (theme === 'swamp' && !shop && face === 0 && Math.abs(t - 0.5) < 0.1 && z < 20) col = hex('#120e0a');
        put(x, y - z, col);
      }
    }
  }
  // 지붕
  const roofCol = theme === 'swamp' && !shop ? hex('#5a4a2a') : theme === 'market' && !shop ? hex('#7a1a16') : mix(base, [0, 0, 0], 0.25);
  if (!broken) {
    const steps = 140;
    for (let a = 0; a <= steps; a++)
      for (let bb = 0; bb <= steps; bb++) {
        const fi = i0 + (w * a) / steps, fj = j0 + (d * bb) / steps;
        const [x, y] = iso(fi, fj);
        const n = hash(Math.floor(a / 6), Math.floor(bb / 6), seed + 9);
        put(x, y - H, mix(roofCol, [0, 0, 0], n * 0.25));
      }
  } else {
    // 무너진 폐허 위: 잔해 몇 덩이
    for (let k = 0; k < 4; k++) {
      const fi = i0 + w * (0.2 + 0.6 * hash(k, 3, seed)), fj = j0 + d * (0.2 + 0.6 * hash(k, 5, seed));
      const [x, y] = iso(fi, fj);
      for (let yy = -3; yy <= 3; yy++) for (let xx = -6; xx <= 6; xx++) if (Math.abs(xx) / 6 + Math.abs(yy) / 3 <= 1) put(x + xx, y + yy - 3, mix(base, [0, 0, 0], 0.4));
    }
  }
  g.putImageData(im, 0, 0);
  // 가게: 지붕 위 작은 앵무새 깃발 대신 붉은 등 두 개
  if (shop) {
    for (const t of [0.25, 0.75]) {
      const x = dx + (cx - dx) * t - minX, y = dy + (cy - dy) * t - H * 0.55 - minY;
      g.fillStyle = night ? '#ffb05a' : '#c9602a';
      g.fillRect(Math.round(x) - 2, Math.round(y) - 3, 4, 6);
    }
  }
  return { canvas: c, x: minX, y: minY };
}

/** 지옥 화면 위 붉은 어둠의 세기 (깊을수록 짙다) */
export function hellTint(floor: number) {
  if (floor === 15) return { color: 0x2c200c, alpha: 0.36 }; // 206차 15층: 붉은 기운 대신 메마른 흙먼지 빛
  return { color: [0x2a0a06, 0x12200c, 0x2a0408, 0x2e1404][Math.min(3, floor - 1)], alpha: 0.32 + Math.min(3, floor) * 0.04 };
}

// ───────────────────────── 지옥 소품: 마른 나무 · 화로 · 부러진 돌기둥 ─────────────────────────
// 현실 소품(가로수·가로등·BTS 기둥) 자리에 놓인다. 화로는 불빛(가로등 빛 자리)이 바닥 가까이에 있다.
const propCache = new Map<string, { canvas: HTMLCanvasElement; ax: number; ay: number; glow?: [number, number] }>();
export function hellProp(kind: string, theme: Theme, v: number) {
  const key = `${kind}-${theme}-${v}`;
  const hit = propCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  let out: { canvas: HTMLCanvasElement; ax: number; ay: number; glow?: [number, number] };
  if (kind === 'tree') {
    // 잎 하나 없이 갈라진 검은 나무 (늪은 이끼가 늘어진다)
    c.width = 64; c.height = 96;
    const bark = theme === 'swamp' ? '#1e2416' : '#1a1210', hi = theme === 'swamp' ? '#3a4228' : '#3a2a22';
    const seg = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, ww = Math.max(1, Math.round(w * (1 - t * 0.6)));
        R(Math.round(x - ww / 2), Math.round(y), ww, 1, bark);
        R(Math.round(x - ww / 2), Math.round(y), 1, 1, hi);
      }
    };
    const r = (k: number) => hash(v, k, 77);
    seg(32, 94, 31 + (r(1) - 0.5) * 6, 50, 7);
    const tips: [number, number][] = [];
    for (let k = 0; k < 5; k++) {
      const y0 = 52 + k * 7 - 10, dir = k % 2 ? 1 : -1;
      const x1 = 32 + dir * (10 + r(k + 3) * 16), y1 = y0 - 14 - r(k + 9) * 18;
      seg(32, y0, x1, y1, 3);
      seg(x1, y1, x1 + dir * 5, y1 - 7, 1);
      tips.push([x1, y1]);
    }
    seg(31, 52, 30 + (r(2) - 0.5) * 8, 14, 3);
    if (theme === 'swamp') for (const [x, y] of tips) for (let k = 0; k < 9; k++) R(Math.round(x) + (k % 3) - 1, Math.round(y) + k, 1, 1, k % 2 ? '#4a5a2a' : '#5e6e34');
    g.globalAlpha = 0.35; R(18, 93, 28, 2, '#000'); g.globalAlpha = 1;
    out = { canvas: c, ax: 0.5, ay: 94 / 96 };
  } else if (kind === 'lamp') {
    // 화로: 쇠 다리 셋 위 불붙은 그릇
    c.width = 28; c.height = 48;
    for (const [x0, x1] of [[6, 10], [21, 17], [14, 14]]) for (let y = 24; y < 46; y++) R(Math.round(x0 + ((x1 - x0) * (y - 24)) / 22), y, 2, 1, '#241a16');
    R(3, 22, 22, 4, '#3a2a22'); R(4, 26, 20, 2, '#1a1210'); R(3, 22, 22, 1, '#5a4434');
    const fl = ['#ffe08a', '#ffb02a', '#f06a1a', '#b8321a'];
    for (let k = 0; k < 40; k++) {
      const x = 5 + hash(v, k, 3) * 18, h = 4 + hash(v, k, 5) * 14 * (1 - Math.abs(x - 14) / 12);
      R(Math.round(x), Math.round(22 - h), 2, Math.round(h), fl[Math.min(3, Math.floor(hash(k, v, 9) * 4))]);
    }
    R(12, 10, 4, 10, '#ffe08a');
    g.globalAlpha = 0.35; R(4, 45, 20, 2, '#000'); g.globalAlpha = 1;
    out = { canvas: c, ax: 0.5, ay: 46 / 48, glow: [0, -30] };
  } else {
    // 부러진 돌기둥 (피의 시장은 붉은 천이 감겨 있다)
    c.width = 34; c.height = 80;
    const top = 10 + Math.floor(hash(v, 1, 4) * 22);
    for (let y = top; y < 76; y++) { R(6, y, 22, 1, '#4a4440'); R(6, y, 6, 1, '#5e5852'); R(23, y, 5, 1, '#322e2a'); }
    for (let x = 6; x < 28; x++) { const d = Math.floor(hash(x, v, 8) * 7); g.clearRect(x, top, 1, d); }
    for (let k = 0; k < 6; k++) R(8 + Math.floor(hash(v, k, 2) * 16), top + 10 + k * 9, 3, 1, '#2a2622');
    if (theme === 'market') { R(6, top + 18, 22, 5, '#7a1414'); R(6, top + 18, 22, 1, '#a42020'); R(20, top + 23, 3, 10, '#7a1414'); }
    R(3, 74, 28, 4, '#3a3430');
    g.globalAlpha = 0.35; R(2, 78, 30, 2, '#000'); g.globalAlpha = 1;
    out = { canvas: c, ax: 0.5, ay: 78 / 80 };
  }
  propCache.set(key, out);
  return out;
}

