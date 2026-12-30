/**
 * 323차 지옥 바닥의 셈 — 화면 · 구역(Zone) 없이 '칸의 종류 격자'와 층의 빛깔만으로 점을 찍는다.
 * 그래서 다른 줄기(hellground.worker.ts)에서 돌릴 수 있다. 예전엔 화면을 그리는 줄기에서 걷는 동안 프레임마다 5~14ms씩 이 셈을 하느라
 * 지옥을 걸으면 넷 중 셋의 장면이 늦었다. 이 파일은 화면 · 다른 파일을 부르지 않는다 (워커가 가볍게 뜨도록) — 무늬를 고치면 두 길이 함께 바뀐다
 */
import type { Theme } from './hell.ts';

const TW = 64, TH = 32; // gfx.ts와 같다
type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const hash = (a: number, b: number, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const NS = 256;
let NOISE: Float32Array | null = null;
/** 이어 붙여도 이음매 없는 부드러운 잡음 (256×256, 여러 겹) */
export function noiseTex() {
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
/** 색 글자 → 숫자 (점마다 다시 풀지 않게 한 번만) */
const HC = new Map<string, RGB>();
const hexc = (h: string): RGB => { let v = HC.get(h); if (!v) { v = hex(h); HC.set(h, v); } return v; };
/** 한 덩어리를 그리는 데 드는 것 전부: 칸 범위 · 칸의 땅 종류(둘레 두 칸까지, i0-2 · j0-2부터) · 15층 우물 밑바닥 */
export interface GroundIn { theme: Theme; i0: number; j0: number; i1: number; j1: number; cls: Uint8Array; wet?: Uint8Array }
export function groundBox(q: { i0: number; j0: number; i1: number; j1: number }) { return { x: (q.i0 - q.j1) * (TW / 2), y: (q.i0 + q.j0) * (TH / 2), W: (q.i1 - q.i0 + q.j1 - q.j0) * (TW / 2) + 2, H: (q.i1 - q.i0 + q.j1 - q.j0) * (TH / 2) + 2 }; }
/** 한 줄(py)씩 D(RGBA)에 찍는다 */
export function groundRows(q: GroundIn, D: Uint8ClampedArray): (py: number) => void {
  const { theme, i0, j0, i1, j1, wet } = q, G = q.cls, GW = i1 - i0 + 4;
  const { x: minX, y: minY, W } = groundBox(q);
  const NZ = noiseTex();
  const nz = (x: number, y: number) => NZ[((y & 255) << 8) | (x & 255)];
  const cls = (i: number, j: number) => G[(j - j0 + 2) * GW + i - i0 + 2];
  const sc = new Float32Array(11);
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
  let lti = -1e9, ltj = -1e9, k0 = 0, k1 = 0, k2 = 0, k3 = 0;
  const row = (py: number) => {
    const Y = py + minY;
    // 이 줄에서 마름모 안에 드는 x 범위만 (밖의 점은 건너뛴다)
    for (let px = 0; px < W; px++) {
      const X = px + minX;
      const fi = (X / (TW / 2) + Y / (TH / 2)) / 2, fj = (Y / (TH / 2) - X / (TW / 2)) / 2;
      if (fi < i0 || fi >= i1 || fj < j0 || fj >= j1) continue;
      // ① 둘레 네 칸을 섞고 잡음으로 흔든 점수 → 가장 큰 땅 / 두 번째 땅과의 차이(경계까지의 거리)
      const ci = fi - 0.5, cj = fj - 0.5, ti = Math.floor(ci), tj = Math.floor(cj), ax = ci - ti, ay = cj - tj;
      if (ti !== lti || tj !== ltj) { lti = ti; ltj = tj; k0 = cls(ti, tj); k1 = cls(ti + 1, tj); k2 = cls(ti, tj + 1); k3 = cls(ti + 1, tj + 1); }
      const Yp = Y * 2;
      let best = k0, bv = 1, second = 0, sv = -9;
      if (k1 !== k0 || k2 !== k0 || k3 !== k0) { // 323차: 사방이 같은 땅이면 섞을 것이 없다 (들판의 대부분)
        sc.fill(0); best = 0; bv = -9;
        sc[k0] += (1 - ax) * (1 - ay); sc[k1] += ax * (1 - ay); sc[k2] += (1 - ax) * ay; sc[k3] += ax * ay;
        for (let k = 0; k < 11; k++) {
          if (sc[k] <= 0) continue;
          const v = sc[k] + (nz(X + k * 41, Yp + k * 67) - 0.5) * 0.62;
          if (v > bv) { sv = bv; second = best; bv = v; best = k; } else if (v > sv) { sv = v; second = k; }
        }
      }
      const edge = sv < -8 ? 1 : bv - sv; // 0에 가까울수록 경계
      const n1 = nz(X, Yp), n2 = nz(X + 113, Yp + 71), n3 = nz((X >> 1) + 57, (Yp >> 1) + 191);
      const grain = hash(X, Y, 3);
      // ③ 높낮이 그림자: 왼쪽 위가 높으면 어둡고, 낮으면 밝다
      const relief = (nz(X - 2, Yp - 3) - n1) * 2.6;
      if (best === 10) {
        // 342차 용암층 채굴장: 굳은 용암을 깎아 깐 불규칙한 돌판 — 판마다 조금씩 다른 빛 · 돌가루 · 드문 원석 부스러기 · 쇳물 가는 달아오른다
        const px = fi * 1.18 + (n2 - 0.5) * 0.1, py = fj * 1.18 + (n3 - 0.5) * 0.1, gx = Math.floor(px), gy = Math.floor(py);
        let d1 = 9, d2 = 9, id = 0;
        for (let b2 = -1; b2 <= 1; b2++) for (let a2 = -1; a2 <= 1; a2++) {
          const hx = hash(gx + a2, gy + b2, 342), hy = hash(gx + a2, gy + b2, 343), dx = Math.abs(gx + a2 + 0.12 + hx * 0.76 - px), dy = Math.abs(gy + b2 + 0.12 + hy * 0.76 - py);
          const d = Math.max(dx, dy) * 0.55 + Math.sqrt(dx * dx + dy * dy) * 0.45;
          if (d < d1) { d2 = d1; d1 = d; id = hx * 0.6 + hy * 0.4; } else if (d < d2) d2 = d;
        }
        const gp = d2 - d1;
        lerp('#2c2830', '#3b363e', id * 0.75 + n1 * 0.35);
        const g2 = hash(X >> 1, Y >> 1, 17);
        if (gp < 0.045) set('#1b181d'); else if (gp < 0.09) shade(1.14); else if (g2 < 0.03) shade(0.8); else if (g2 > 0.975) shade(1.2);
        if (n2 > 0.66) { const k = Math.min(1, (n2 - 0.66) * 5); r += (70 - r) * k * 0.3; gg += (62 - gg) * k * 0.3; b += (60 - b) * k * 0.3; } // 쌓인 돌가루
        if (n3 > 0.7 && grain < 0.012) set(hash(X, Y, 12) < 0.5 ? '#c88a22' : '#8a5c18');
        if (second === 2 && edge < 0.3) { const k = 1 - edge / 0.3; r = r * (1 - k * 0.3) + 120 * k * k; gg = gg * (1 - k * 0.4) + 34 * k * k; b *= 1 - k * 0.5; if (edge < 0.07 && grain < 0.35) set('#ffb02a'); }
        else if (edge < 0.12) shade(0.82 + edge * 1.5);
      } else if (best === 7) {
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
      } else if (theme === 'alley' && (best === 2 || best === 3 || best === 5 || best === 6)) {
        // 331차 16층 지워진 문패길: 마을 바깥은 불 꺼진 산동네의 밤 (아주 드문 먼 불빛) · 수돗가 마당은 깨진 보도블록 · 층주의 방은 헤링본 마루 · 집 밑은 검다
        if (best === 2) { lerp('#0b090c', '#131017', n1); if (grain < 0.0008) set(grain < 0.0003 ? '#e8b04a' : '#7a5a3a'); if (second !== 2 && edge < 0.3) lerp('#2a2624', '#0b090c', edge / 0.3); }
        else if (best === 6) lerp('#1a1716', '#242020', n1);
        else if (best === 3) {
          const u = fi * 3 + (Math.floor(fj * 4) % 2) * 0.5, v = fj * 4, du = u - Math.floor(u), dv = v - Math.floor(v), id = hash(Math.floor(u), Math.floor(v), 6);
          if (du < 0.07 || dv < 0.1) set(id < 0.2 ? '#3e4a2e' : '#26221f'); // 줄눈 (군데군데 이끼)
          else if (id > 0.94) { lerp('#3a322a', '#2a2420', n1); } // 빠진 블록
          else { if (id < 0.32) lerp('#6e4a40', '#5a3a34', n1); else lerp('#6a6660', '#56524c', id * 0.7 + n1 * 0.4); if (dv < 0.24 || du < 0.16) shade(1.13); else if (dv > 0.86 || du > 0.9) shade(0.8); if (n2 > 0.68) shade(0.82); }
        } else {
          const a = Math.floor(fi * 2), b = Math.floor(fj * 2), odd = (a + b) % 2 === 0, u = odd ? fi * 8 : fj * 8, w2 = odd ? fj * 2 : fi * 2, pu = u - Math.floor(u), pw = w2 - Math.floor(w2), id = hash(Math.floor(u), (odd ? b : a) * 7 + (odd ? 1 : 0), 13);
          if (pu < 0.13 || pw < 0.035) set('#1c100a'); else { lerp('#6a3e24', '#4c2a18', id * 0.9 + n1 * 0.25); if (pu < 0.3) shade(1.16); if (Math.abs(Math.sin(w2 * 26 + id * 9)) < 0.1) shade(0.86); }
          if (n3 > 0.74) shade(1.12); // 기름칠의 번들거림
        }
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
        if (wet && wet[(Math.floor(fj) - j0 + 2) * GW + Math.floor(fi) - i0 + 2]) {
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
      } else if (theme === 'alley') {
        // 331차 16층: 골목은 금 가고 기운 자국이 난 시멘트 · 고인 물(노란 창빛이 비친다) / 큰길은 누더기 아스팔트 · 지워진 차선
        if (best === 4) {
          lerp('#34323a', '#26242a', n1); if (grain < 0.05) set(grain < 0.02 ? '#4a4850' : '#1c1a20'); const pg = hash(Math.floor(fi / 2.5), Math.floor(fj / 3.5), 44); if (pg < 0.3) shade(0.76); else if (pg > 0.86) shade(1.16);
          const gp = mudCrack(X, Yp, 64, 91); if (n2 > 0.56) { if (gp < 0.9) set('#121014'); else if (gp < 1.9) shade(0.85); }
          if (n3 > 0.77) { lerp('#1c2230', '#3a4258', (n3 - 0.77) * 4); if (Math.abs(Math.sin(X * 0.16 + Yp * 0.02)) < 0.05) set('#a88a4a'); } // 웅덩이
        } else {
          lerp('#5e5850', '#4a453f', n1 * 1.1 - 0.05); const sx = fi / 2, sy = fj / 2, dx = sx - Math.floor(sx), dy = sy - Math.floor(sy), id = hash(Math.floor(sx), Math.floor(sy), 33);
          if (id < 0.18) shade(1.12); else if (id > 0.82) shade(0.84); if (dx < 0.02 || dy < 0.02) set('#26221f'); else if (dx < 0.045 || dy < 0.045) shade(1.14); // 부어 만든 판의 이음매
          const gp = mudCrack(X, Yp, 46, 81); if (n2 > 0.6 && n1 > 0.35) { if (gp < 0.8) set('#241f1c'); else if (gp < 1.7) shade(0.87); }
          if (n3 > 0.79) { lerp('#20262e', '#3c4652', (n3 - 0.79) * 4); if (Math.abs(Math.sin(X * 0.2 + Yp * 0.03)) < 0.05) set('#b8924a'); } else if (n2 > 0.72) shade(0.84);
          if (grain < 0.012) set(grain < 0.004 ? '#8a8276' : '#38332f'); if (grain > 0.9985) set('#b83a2a'); // 떨어진 붉은 딱지 조각
        }
        if (second === 6 && edge < 0.2) shade(0.66 + edge * 1.7); // 담 밑의 그늘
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
  return row;
}
