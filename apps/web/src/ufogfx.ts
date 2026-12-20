// 247차: 추진 장치 없는 우주선 — 환생의 우주선(낮고 넓적한 팔각 돌판, 옆구리 문이 열리고 닫힌다) · 천국 우주센터 곁의 검은 정육면체.
// 불꽃 · 노즐 · 날개 없이 떠오른다. 2배 크기 캔버스로 그리고 게임에서는 반으로 줄여 쓴다 (도트처럼 또렷하게).
// 빛은 왼쪽 위에서 — 왼쪽 앞면이 밝고 오른쪽 앞면이 어둡다.

export interface PodPic { shadow: HTMLCanvasElement; closed: HTMLCanvasElement; open: HTMLCanvasElement; ax: number; ay: number }
export interface CubePic { body: HTMLCanvasElement; ground: HTMLCanvasElement; ax: number; ay: number; groundAy: number }

const S = 2;
const mk = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w * S; cv.height = h * S; const g = cv.getContext('2d')!; g.scale(S, S); return [cv, g] as const; };
const hexA = (h: string, a: number) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
// 248차: 섞은 색을 다시 섞으면 'rgb(…)'를 16진으로 읽어 검게 되던 것 — 늘 #rrggbb로 돌려준다
const mix = (a: string, b: string, t: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); return '#' + [c(16), c(8), c(0)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
// 작은 결정적 난수 (같은 그림이 늘 같게)
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const podCache = new Map<string, PodPic>();
/**
 * 환생의 우주선 — 248차 다시: 다리 없이 땅에서 한 뼘 떠 있는 낮은 팔각 콘크리트 덩어리 (브루탈리즘 기념비처럼).
 * 옆벽은 거푸집 줄 · 폼타이 구멍 · 빗물 얼룩 · 고운 모래알 결, 지붕은 매끈한 콘크리트에 둥근 홈 하나와 작은 원형 해치 (격자 판 없음).
 * 배 밑은 안쪽으로 좁아지고 가장자리에 가는 빛 띠 — 그 빛이 땅에 고인다. 문은 왼쪽 앞면의 둥근 모서리 직사각형:
 * 닫히면 콘크리트 문짝 · 위에 가는 빛 틈, 열리면 깊은 빛의 통로와 땅까지 내려오는 탑승 빛기둥 (발판 · 의자 같은 군더더기 없음).
 * 지옥 판은 그을린 검은 콘크리트에 달아오른 금이 간다.
 */
export function podCanvas(hell: boolean): PodPic {
  const key = hell ? 'h' : 'v';
  const hit = podCache.get(key);
  if (hit) return hit;
  const W = 380, H = 240, cx = 190, base = 176;
  const P = (i: number, j: number, z: number): [number, number] => [cx + (i - j) * 32, base + (i + j) * 16 - z];
  const pal = hell
    ? { lit: '#4a4442', mid: '#3a3432', dark: '#211c1b', top: '#565050', grit: '#7a706a', stain: '#120e0d', edge: '#8a7e76', glow: '#ff7a3a', inside: '#ffb27a', insideDeep: '#7a2a14', crack: '#ff6a2a' }
    : { lit: '#c9c6bf', mid: '#aeaba4', dark: '#7e7b75', top: '#d4d1ca', grit: '#f2f0ea', stain: '#5e5b56', edge: '#eceae4', glow: '#bfe6ff', inside: '#fff4dc', insideDeep: '#e8c88a', crack: '' };
  const R = 2.4, RB = R * 0.8, RT = R * 0.9;
  const ZU = 24, Z0 = 31, Z1 = 58, Z2 = 65; // 배 밑 (떠 있는 높이) · 옆벽 아래 · 옆벽 위 · 깎은 지붕
  const V = (r: number, k: number): [number, number] => { const a = Math.PI / 8 + (k * Math.PI) / 4; return [r * Math.cos(a), r * Math.sin(a)]; };
  const faces = [...Array(8).keys()].map((k) => { const a = Math.PI / 8 + ((k + 0.5) * Math.PI) / 4; return { k, nx: Math.cos(a), ny: Math.sin(a) }; });
  const vis = faces.filter((f) => f.nx + f.ny > -0.05).sort((a, b) => (a.nx + a.ny) - (b.nx + b.ny));
  const shade = (nx: number, ny: number) => 0.42 + 0.42 * (0.5 + 0.5 * (ny * 0.85 - nx * 0.35)); // 왼쪽 앞(+j)이 밝다 — 콘크리트라 밝기 차이를 줄인다
  const poly = (g: CanvasRenderingContext2D, pts: [number, number][], fill: string | CanvasGradient, a = 1) => { g.globalAlpha = a; g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.globalAlpha = 1; };
  const line = (g: CanvasRenderingContext2D, a: [number, number], b: [number, number], col: string, w = 0.7) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const clipTo = (g: CanvasRenderingContext2D, pts: [number, number][]) => { g.save(); g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); };
  /** 콘크리트 결: 고운 모래알 (밝은 점 · 어두운 점) */
  const grit = (g: CanvasRenderingContext2D, pts: [number, number][], n: number, seed: number) => {
    const r = rng(seed); clipTo(g, pts);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let q = 0; q < n; q++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); g.fillStyle = r() < 0.6 ? hexA(pal.grit, 0.14 + r() * 0.1) : hexA(pal.stain, 0.07 + r() * 0.07); g.fillRect(x, y, r() < 0.8 ? 0.6 : 1.1, 0.6); }
    g.restore();
  };
  const DOOR = faces.reduce((b, f) => (f.nx + f.ny > b.nx + b.ny ? f : b)).k; // 248차: 정면(화면 쪽)의 넓은 면에 문
  const dF = faces[DOOR], [di0, dj0] = V(R, dF.k), [di1, dj1] = V(R, dF.k + 1);
  const dAt = (t: number, z: number) => P(di0 + (di1 - di0) * t, dj0 + (dj1 - dj0) * t, z);
  const T0 = 0.3, T1 = 0.7, ZB = Z0 + 2, ZT = Z1 - 5;

  // ── 땅: 그림자 · 배 밑 빛이 고인 자리 (남는다) ──
  const [shadow, gs] = mk(W, H);
  // 248차: 떠 있으니 그림자는 몸보다 작고 부드럽다 (몸 아래로 한참 비켜 보이는 땅 · 배 밑 빛이 고인 둥근 자리)
  { const gr = gs.createRadialGradient(cx, base, 6, cx, base, 108); gr.addColorStop(0, 'rgba(0,0,0,0.34)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gs.fillStyle = gr; gs.beginPath(); gs.ellipse(cx, base, 108, 52, 0, 0, Math.PI * 2); gs.fill(); }
  { const gr = gs.createRadialGradient(cx, base, 4, cx, base, 70); gr.addColorStop(0, hexA(pal.glow, hell ? 0.4 : 0.34)); gr.addColorStop(1, hexA(pal.glow, 0)); gs.fillStyle = gr; gs.beginPath(); gs.ellipse(cx, base, 70, 32, 0, 0, Math.PI * 2); gs.fill(); }

  const hull = (open: boolean) => {
    const [cv, g] = mk(W, H);
    // 배 밑: 가장자리에서 안쪽으로 좁아지는 짙은 면 (떠 있으니 보인다)
    for (const f of vis) {
      const [a0, b0] = V(RB, f.k), [a1, b1] = V(RB, f.k + 1), [o0, p0] = V(R, f.k), [o1, p1] = V(R, f.k + 1);
      const l = shade(f.nx, f.ny);
      poly(g, [P(a0, b0, ZU), P(a1, b1, ZU), P(o1, p1, Z0), P(o0, p0, Z0)], mix(pal.dark, pal.mid, l * 0.4));
    }
    // 배 밑 가장자리 가는 빛 띠 (뜨게 하는 빛)
    { const ks = vis.map((f) => f.k); for (const k of ks) { const [a0, b0] = V(RB, k), [a1, b1] = V(RB, k + 1); line(g, P(a0, b0, ZU + 0.5), P(a1, b1, ZU + 0.5), hexA(pal.glow, 0.9), 1.2); } }
    // 옆벽: 콘크리트 · 거푸집 줄 · 폼타이 구멍 · 빗물 얼룩 · 모래알
    for (const f of vis) {
      const [i0, j0] = V(R, f.k), [i1, j1] = V(R, f.k + 1), [ti0, tj0] = V(RT, f.k), [ti1, tj1] = V(RT, f.k + 1);
      const l = shade(f.nx, f.ny), wall = mix(pal.dark, pal.lit, l), cham = mix(pal.mid, pal.top, Math.min(1, l + 0.2));
      const a = P(i0, j0, Z0), b = P(i1, j1, Z0), c = P(i1, j1, Z1), d = P(i0, j0, Z1);
      const gr = g.createLinearGradient(0, a[1], 0, d[1]); gr.addColorStop(0, mix(wall, pal.dark, 0.14)); gr.addColorStop(0.35, wall); gr.addColorStop(1, mix(wall, pal.lit, 0.08));
      poly(g, [a, b, c, d], gr);
      const rr = rng(f.k * 97 + (hell ? 7 : 3));
      clipTo(g, [a, b, c, d]);
      for (let q = 0; q < 4; q++) { const t = 0.08 + rr() * 0.84, x = i0 + (i1 - i0) * t, y = j0 + (j1 - j0) * t, len = 8 + rr() * 16; const top = P(x, y, Z1), bot = P(x, y, Z1 - len); const sg = g.createLinearGradient(0, top[1], 0, bot[1]); sg.addColorStop(0, hexA(pal.stain, 0.22)); sg.addColorStop(1, hexA(pal.stain, 0)); g.fillStyle = sg; g.fillRect(top[0] - 1.5 - rr() * 2, top[1], 2.5 + rr() * 3, bot[1] - top[1]); }
      g.restore();
      for (const z of [Z0 + (Z1 - Z0) * 0.36, Z0 + (Z1 - Z0) * 0.7]) line(g, P(i0, j0, z), P(i1, j1, z), hexA(pal.stain, 0.28), 0.5); // 거푸집 줄
      for (const z of [Z0 + (Z1 - Z0) * 0.18, Z0 + (Z1 - Z0) * 0.53, Z0 + (Z1 - Z0) * 0.86]) for (const t of [0.17, 0.5, 0.83]) { // 폼타이 구멍
        if (f.k === DOOR && t === 0.5) continue;
        const [hx, hy] = P(i0 + (i1 - i0) * t, j0 + (j1 - j0) * t, z); g.fillStyle = hexA(pal.stain, 0.55); g.beginPath(); g.arc(hx, hy, 0.9, 0, Math.PI * 2); g.fill(); g.fillStyle = hexA(pal.grit, 0.25); g.fillRect(hx - 0.9, hy - 1.3, 1.6, 0.5);
      }
      grit(g, [a, b, c, d], 160, f.k * 31 + 5);
      if (hell) { // 달아오른 금
        const rc = rng(f.k * 13 + 1); let [x, y] = P(i0 + (i1 - i0) * (0.2 + rc() * 0.6), j0 + (j1 - j0) * (0.2 + rc() * 0.6), Z0 + 2);
        g.strokeStyle = hexA(pal.crack, 0.85); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y);
        for (let q = 0; q < 6; q++) { x += (rc() - 0.5) * 7; y -= 3 + rc() * 3; g.lineTo(x, y); }
        g.stroke(); g.strokeStyle = hexA(pal.crack, 0.25); g.lineWidth = 2.6; g.stroke();
      }
      // 깎은 지붕 모서리 (부드러운 경사)
      const cg = g.createLinearGradient(0, d[1], 0, P(ti0, tj0, Z2)[1]); cg.addColorStop(0, cham); cg.addColorStop(1, mix(cham, pal.top, 0.5));
      poly(g, [d, c, P(ti1, tj1, Z2), P(ti0, tj0, Z2)], cg);
      grit(g, [d, c, P(ti1, tj1, Z2), P(ti0, tj0, Z2)], 40, f.k * 17 + 9);
    }
    // 지붕: 매끈한 콘크리트 · 가운데 넓은 둥근 홈 · 작은 원형 해치 · 모래알 (격자 판 없음)
    const topPts = [...Array(8).keys()].map((k) => { const [i, j] = V(RT, k); return P(i, j, Z2); });
    { const gr = g.createLinearGradient(P(-RT, RT, Z2)[0], 0, P(RT, -RT, Z2)[0], 0); gr.addColorStop(0, pal.top); gr.addColorStop(1, mix(pal.top, pal.mid, 0.5)); poly(g, topPts, gr); }
    grit(g, topPts, 420, hell ? 211 : 101);
    { const [ox, oy] = P(0, 0, Z2); g.strokeStyle = hexA(pal.stain, 0.3); g.lineWidth = 1.1; g.beginPath(); g.ellipse(ox, oy, 52, 26, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = hexA(pal.grit, 0.35); g.lineWidth = 0.6; g.beginPath(); g.ellipse(ox, oy + 1, 52, 26, 0, 0.1, Math.PI - 0.1); g.stroke(); // 둥근 홈 (아래쪽 밝은 테)
      g.fillStyle = mix(pal.top, pal.dark, 0.25); g.beginPath(); g.ellipse(ox + 18, oy - 4, 9, 4.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = hexA(pal.edge, 0.6); g.lineWidth = 0.6; g.beginPath(); g.ellipse(ox + 18, oy - 4, 9, 4.5, 0, 0.2, Math.PI - 0.2); g.stroke(); }
    { const ks = vis.filter((f) => f.ny > 0.2).map((f) => f.k); for (const k of ks) { const [a0, b0] = V(RT, k), [a1, b1] = V(RT, k + 1); line(g, P(a0, b0, Z2), P(a1, b1, Z2), hexA(pal.edge, 0.75), 0.8); } } // 왼쪽 위 빛이 닿는 지붕 끝
    // 문: 둥근 모서리 직사각형 · 가는 쇠 틀
    const rr = 0.04, rz = 4;
    const frame: [number, number][] = [];
    for (const [t, z] of [[T0 + rr, ZB], [T1 - rr, ZB]] as [number, number][]) frame.push(dAt(t, z));
    for (let q = 0; q <= 4; q++) { const a = -Math.PI / 2 + (q / 4) * (Math.PI / 2); frame.push(dAt(T1 - rr + Math.cos(a) * rr, ZB + rz + Math.sin(a) * rz)); }
    for (let q = 0; q <= 4; q++) { const a = (q / 4) * (Math.PI / 2); frame.push(dAt(T1 - rr + Math.cos(a) * rr, ZT - rz + Math.sin(a) * rz)); }
    for (let q = 0; q <= 4; q++) { const a = Math.PI / 2 + (q / 4) * (Math.PI / 2); frame.push(dAt(T0 + rr + Math.cos(a) * rr, ZT - rz + Math.sin(a) * rz)); }
    for (let q = 0; q <= 4; q++) { const a = Math.PI + (q / 4) * (Math.PI / 2); frame.push(dAt(T0 + rr + Math.cos(a) * rr, ZB + rz + Math.sin(a) * rz)); }
    if (open) {
      // 깊은 통로: 안쪽 벽 둘이 가운데로 모이고 끝이 하얗게 빛난다
      const ig = g.createLinearGradient(dAt(0.5, ZT)[0], dAt(0.5, ZT)[1], dAt(0.5, ZB)[0], dAt(0.5, ZB)[1]); ig.addColorStop(0, pal.insideDeep); ig.addColorStop(0.5, pal.inside); ig.addColorStop(1, pal.insideDeep);
      poly(g, frame, ig);
      clipTo(g, frame);
      const zc = (ZB + ZT) / 2, ci = di0 + (di1 - di0) * 0.5, cj = dj0 + (dj1 - dj0) * 0.5, c0 = P(ci, cj, zc), inn = P(ci - dF.nx * 0.45, cj - dF.ny * 0.45, zc), off: [number, number] = [inn[0] - c0[0], inn[1] - c0[1]]; // 통로 끝 (배 안쪽으로)
      const end: [number, number][] = [[c0[0] + off[0] - 6, c0[1] + off[1] - 9], [c0[0] + off[0] + 6, c0[1] + off[1] - 3], [c0[0] + off[0] + 6, c0[1] + off[1] + 9], [c0[0] + off[0] - 6, c0[1] + off[1] + 3]];
      poly(g, [frame[0], frame[frame.length - 1], end[0], end[3]], hexA(pal.insideDeep, 0.55)); // 왼쪽 안벽
      poly(g, [frame[1], frame[2], end[2], end[1]], hexA(pal.insideDeep, 0.35));
      poly(g, end, '#ffffff', 0.9);
      const eg = g.createRadialGradient(end[2][0] - 2, end[2][1] - 5, 1, end[2][0] - 2, end[2][1] - 5, 20); eg.addColorStop(0, 'rgba(255,255,255,0.8)'); eg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = eg; g.fillRect(c0[0] - 30, c0[1] - 30, 60, 60);
      g.restore();
      // 탑승 빛기둥: 문 아래에서 땅까지 (반투명) — 이 빛을 따라 오른다
      const b0 = dAt(T0 + 0.05, ZB), b1 = dAt(T1 - 0.05, ZB), g0 = dAt(T0 + 0.05, 0), g1 = dAt(T1 - 0.05, 0);
      const bg = g.createLinearGradient(0, b0[1], 0, g0[1] + 6); bg.addColorStop(0, hexA(pal.inside, 0.55)); bg.addColorStop(1, hexA(pal.inside, 0.12));
      poly(g, [b0, b1, [g1[0], g1[1]], [g0[0], g0[1]]], bg);
      const fg = g.createRadialGradient((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 1, (g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 22); fg.addColorStop(0, hexA(pal.inside, 0.5)); fg.addColorStop(1, hexA(pal.inside, 0));
      g.fillStyle = fg; g.beginPath(); g.ellipse((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 22, 10, 0, 0, Math.PI * 2); g.fill();
    } else {
      // 닫힌 문: 콘크리트 문짝 (조금 들어감) · 가운데 세로 틈 · 위에 가는 빛 틈
      const dl = shade(dF.nx, dF.ny), dw = mix(mix(pal.dark, pal.lit, dl), pal.dark, 0.22);
      poly(g, frame, dw);
      grit(g, frame, 60, 77);
      line(g, dAt(0.5, ZB + 1), dAt(0.5, ZT - 1), hexA(pal.stain, 0.7), 0.7);
      line(g, dAt(T0 + 0.06, ZT + 2.5), dAt(T1 - 0.06, ZT + 2.5), hexA(pal.inside, 0.95), 1);
    }
    g.strokeStyle = hexA(hell ? '#8a7e76' : '#9aa2ac', 0.95); g.lineWidth = 1.3; g.beginPath(); frame.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); // 쇠 문틀
    g.strokeStyle = hexA(pal.edge, 0.5); g.lineWidth = 0.5; g.beginPath(); frame.slice(0, frame.length / 2).forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    return cv;
  };
  const pic: PodPic = { shadow, closed: hull(false), open: hull(true), ax: cx / W, ay: base / H };
  podCache.set(key, pic);
  return pic;
}

let cubeCache: CubePic | null = null;
/** 천국 우주센터 곁의 검은 정육면체 — 금 · 흰 빛 회로 줄이 흐르는 돌. 땅 위에 떠 있다 (그림자와 금빛 빛무리는 땅 장) */
export function cubeCanvas(): CubePic {
  if (cubeCache) return cubeCache;
  const W = 280, H = 320, cx = 140, base = 270, Zb = 92, E = 1.25, HZ = 92; // 248차: 더 높이 띄운다 (66 → 92)
  const P = (i: number, j: number, z: number): [number, number] => [cx + (i - j) * 32, base + (i + j) * 16 - z];
  const [body, g] = mk(W, H);
  const r = rng(247);
  const poly = (pts: [number, number][], fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const line = (a: [number, number], b: [number, number], col: string, w: number) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const Zt = Zb + HZ;
  // 세 면: 왼쪽 앞(+j) · 오른쪽 앞(+i) · 위
  const L = { o: (u: number, v: number) => P(-E + 2 * E * u, E, Zb + HZ * v) }, Rf = { o: (u: number, v: number) => P(E, E - 2 * E * u, Zb + HZ * v) }, T = { o: (u: number, v: number) => P(-E + 2 * E * u, -E + 2 * E * v, Zt) };
  const face = (F: { o: (u: number, v: number) => [number, number] }, c0: string, c1: string, vertical: boolean) => {
    const pts = [F.o(0, 0), F.o(1, 0), F.o(1, 1), F.o(0, 1)];
    const a = F.o(0, vertical ? 0 : 0), b = F.o(vertical ? 0 : 1, vertical ? 1 : 1);
    const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    poly(pts, gr);
    // 결: 크고 작은 네모 판 (살짝 다른 검정)
    g.save(); g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    for (let n = 0; n < 26; n++) {
      const u0 = r(), v0 = r(), du = 0.06 + r() * 0.22, dv = 0.05 + r() * 0.2;
      const q = [F.o(u0, v0), F.o(Math.min(1, u0 + du), v0), F.o(Math.min(1, u0 + du), Math.min(1, v0 + dv)), F.o(u0, Math.min(1, v0 + dv))];
      poly(q, `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`);
    }
    // 회로: 큰 X 대각선 둘 · 가장자리를 따라 도는 금줄 · 꺾인 짧은 길 · 빛점
    const gold = (a: [number, number], b: [number, number], w = 0.8, al = 0.85) => { line(a, b, `rgba(226,186,92,${al})`, w); };
    gold(F.o(0.04, 0.04), F.o(0.96, 0.96), 0.9, 0.75); gold(F.o(0.96, 0.04), F.o(0.04, 0.96), 0.9, 0.75);
    for (const m of [0.06, 0.94]) { gold(F.o(m, 0.06), F.o(m, 0.94), 0.6, 0.55); gold(F.o(0.06, m), F.o(0.94, m), 0.6, 0.55); }
    for (let n = 0; n < 22; n++) {
      let u = 0.08 + r() * 0.84, v = 0.08 + r() * 0.84;
      const steps = 2 + Math.floor(r() * 4);
      for (let s2 = 0; s2 < steps; s2++) {
        const horiz = r() < 0.5, d = (r() - 0.5) * 0.36;
        const nu = horiz ? Math.max(0.05, Math.min(0.95, u + d)) : u, nv = horiz ? v : Math.max(0.05, Math.min(0.95, v + d));
        gold(F.o(u, v), F.o(nu, nv), 0.55, 0.35 + r() * 0.5); u = nu; v = nv;
      }
      if (r() < 0.6) { const [x, y] = F.o(u, v); g.fillStyle = r() < 0.75 ? 'rgba(255,214,120,0.95)' : 'rgba(200,230,255,0.95)'; g.fillRect(x - 0.7, y - 0.7, 1.5, 1.5); }
    }
    // 대각선이 만나는 곳: 흰 빛점
    { const [x, y] = F.o(0.5, 0.5); const gl = g.createRadialGradient(x, y, 0, x, y, 10); gl.addColorStop(0, 'rgba(255,240,200,0.9)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gl; g.fillRect(x - 10, y - 10, 20, 20); }
    g.restore();
  };
  face(L, '#1c1d24', '#0d0e12', true);
  face(Rf, '#121318', '#08090c', true);
  face(T, '#2a2b33', '#17181e', false);
  // 모서리: 위 가장자리에 엷은 빛 · 세로 모서리 금선
  line(P(-E, E, Zt), P(E, E, Zt), 'rgba(255,236,190,0.55)', 1);
  line(P(E, E, Zt), P(E, -E, Zt), 'rgba(255,236,190,0.35)', 1);
  line(P(E, E, Zb), P(E, E, Zt), 'rgba(226,186,92,0.6)', 0.9);
  // 248차: 밑 가장자리를 따라 도는 금빛 띠 (떠 있게 하는 빛) — 바닥에 금빛이 고인다
  for (const [a, b] of [[P(-E, E, Zb), P(E, E, Zb)], [P(E, E, Zb), P(E, -E, Zb)]] as [number, number][][]) { line(a, b, 'rgba(255,214,130,0.35)', 3); line(a, b, 'rgba(255,236,190,0.95)', 1); }
  // ── 땅 장: 그림자 · 빛기둥 · 밑을 비추는 금빛 ──
  const GH = 220, gb = 170;
  const [ground, gg] = mk(W, GH);
  { // 248차 빛기둥: 땅에서 정육면체 밑까지 아주 엷은 금빛 (위로 갈수록 사라진다) · 떠도는 금빛 티끌
    const Q = (i: number, j: number, z: number): [number, number] => [cx + (i - j) * 32, gb + (i + j) * 16 - z];
    const col = gg.createLinearGradient(0, gb, 0, gb - Zb); col.addColorStop(0, 'rgba(255,214,130,0.16)'); col.addColorStop(1, 'rgba(255,214,130,0)');
    gg.fillStyle = col; gg.beginPath(); for (const [n, q] of [Q(-E, E, 0), Q(E, E, 0), Q(E, -E, 0), Q(E, -E, Zb - 6), Q(E, E, Zb - 6), Q(-E, E, Zb - 6)].entries()) (n ? gg.lineTo(q[0], q[1]) : gg.moveTo(q[0], q[1])); gg.closePath(); gg.fill();
    const rm = rng(248);
    for (let n = 0; n < 14; n++) { const u = rm() * 2 - 1, v = rm() * 2 - 1, z = 6 + rm() * (Zb - 18); const [x, y] = Q(u * E * 0.9, v * E * 0.9, z); gg.fillStyle = `rgba(255,226,150,${0.35 + rm() * 0.45})`; gg.fillRect(x, y, 1.2, 1.2); }
  }
  { const gr = gg.createRadialGradient(cx, gb, 6, cx, gb, 120); gr.addColorStop(0, 'rgba(0,0,0,0.36)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = gr; gg.beginPath(); gg.ellipse(cx, gb, 118, 52, 0, 0, Math.PI * 2); gg.fill(); }
  { const gr = gg.createRadialGradient(cx, gb, 2, cx, gb, 70); gr.addColorStop(0, 'rgba(255,214,130,0.35)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); gg.fillStyle = gr; gg.beginPath(); gg.ellipse(cx, gb, 70, 30, 0, 0, Math.PI * 2); gg.fill(); }
  { // 248차: 발 밑 정육면체 모양의 진한 그림자 (떠 있는 거리를 느끼게)
    const Q = (i: number, j: number): [number, number] => [cx + (i - j) * 32, gb + (i + j) * 16];
    gg.fillStyle = 'rgba(20,16,8,0.22)'; gg.beginPath(); for (const [n, q] of [Q(-E, -E), Q(E, -E), Q(E, E), Q(-E, E)].entries()) (n ? gg.lineTo(q[0], q[1]) : gg.moveTo(q[0], q[1])); gg.closePath(); gg.fill();
  }
  cubeCache = { body, ground, ax: cx / W, ay: base / H, groundAy: gb / GH };
  return cubeCache;
}
