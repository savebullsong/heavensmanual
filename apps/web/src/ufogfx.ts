// 247차: 추진 장치 없는 우주선 — 환생의 우주선(낮고 넓적한 팔각 돌판, 옆구리 문이 열리고 닫힌다) · 천국 우주센터 곁의 검은 정육면체.
// 불꽃 · 노즐 · 날개 없이 떠오른다. 2배 크기 캔버스로 그리고 게임에서는 반으로 줄여 쓴다 (도트처럼 또렷하게).
// 빛은 왼쪽 위에서 — 왼쪽 앞면이 밝고 오른쪽 앞면이 어둡다.

export interface PodPic { shadow: HTMLCanvasElement; closed: HTMLCanvasElement; open: HTMLCanvasElement; ax: number; ay: number }
export interface CubePic { body: HTMLCanvasElement; ground: HTMLCanvasElement; ax: number; ay: number; groundAy: number }

const S = 2;
const mk = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w * S; cv.height = h * S; const g = cv.getContext('2d')!; g.scale(S, S); return [cv, g] as const; };
const hexA = (h: string, a: number) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
const mix = (a: string, b: string, t: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); return `rgb(${c(16)},${c(8)},${c(0)})`; };
// 작은 결정적 난수 (같은 그림이 늘 같게)
const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const podCache = new Map<string, PodPic>();
/** 환생의 우주선: 높이가 낮은 팔각 돌판 — 천국은 상아빛 콘크리트 판, 지옥은 그을린 쇳판과 달아오른 이음매 */
export function podCanvas(hell: boolean): PodPic {
  const key = hell ? 'h' : 'v';
  const hit = podCache.get(key);
  if (hit) return hit;
  const W = 380, H = 230, cx = 190, base = 168;
  const P = (i: number, j: number, z: number): [number, number] => [cx + (i - j) * 32, base + (i + j) * 16 - z];
  const pal = hell
    ? { lit: '#5a4e48', mid: '#433934', dark: '#2a2220', top: '#6a5c54', seam: '#ff6a2a', seamA: 0.85, edge: '#8a7a70', glow: '#ff8a3a', inside: '#ffb070', bolt: '#a09088', feet: '#1a1412' }
    : { lit: '#dcd9d2', mid: '#bdb9b1', dark: '#8f8b84', top: '#e8e5de', seam: '#6a6660', seamA: 0.55, edge: '#f6f4ee', glow: '#ffd9a0', inside: '#f6c27a', bolt: '#7a766e', feet: '#3a3834' };
  const R = 2.35, RT = R * 0.8, Z0 = 12, Z1 = 50, Z2 = 66; // 바닥에서 뜬 높이 · 옆벽 위 · 모서리를 깎은 지붕
  const V = (r: number, k: number): [number, number] => { const a = Math.PI / 8 + (k * Math.PI) / 4; return [r * Math.cos(a), r * Math.sin(a)]; };
  // 옆면 k: 꼭짓점 k → k+1, 바깥쪽 = 각 (k+0.5)·45°+22.5° … 화면 앞(+i · +j 쪽)만 보인다
  const faces = [...Array(8).keys()].map((k) => { const a = Math.PI / 8 + ((k + 0.5) * Math.PI) / 4; return { k, nx: Math.cos(a), ny: Math.sin(a) }; });
  const vis = faces.filter((f) => f.nx + f.ny > -0.05).sort((a, b) => (a.nx + a.ny) - (b.nx + b.ny));
  const shade = (nx: number, ny: number) => { const l = 0.5 + 0.5 * (ny * 0.85 - nx * 0.35); return l; }; // +j(왼쪽 앞)이 밝다
  const poly = (g: CanvasRenderingContext2D, pts: [number, number][], fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const line = (g: CanvasRenderingContext2D, a: [number, number], b: [number, number], col: string, w = 0.7) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  // 문은 +j 쪽 면(바깥 각 90°에 가장 가까운 면 = k 1)과 +i 쪽 사이 — 왼쪽 앞면 가운데
  const DOOR = faces.reduce((b, f) => (f.ny > b.ny ? f : b)).k;

  // ── 그림자 · 다리 (남는다) ──
  const [shadow, gs] = mk(W, H);
  { const gr = gs.createRadialGradient(cx, base, 10, cx, base, 170); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gs.fillStyle = gr; gs.beginPath(); gs.ellipse(cx, base, 170, 82, 0, 0, Math.PI * 2); gs.fill(); }

  const hull = (open: boolean) => {
    const [cv, g] = mk(W, H);
    // 다리 넷 (짧은 착륙 받침 — 노즐이 아니다)
    for (const [fi, fj] of [[1.3, 1.3], [-1.3, 1.3], [1.3, -1.3], [-1.3, -1.3]] as [number, number][]) {
      const a = P(fi, fj, Z0 + 2), b = P(fi, fj, 0);
      g.fillStyle = pal.feet; g.fillRect(a[0] - 3, a[1], 6, b[1] - a[1]);
      g.fillStyle = hexA(pal.edge, 0.35); g.fillRect(a[0] - 3, a[1], 1.5, b[1] - a[1]);
      g.fillStyle = pal.feet; g.beginPath(); g.ellipse(b[0], b[1], 7, 3, 0, 0, Math.PI * 2); g.fill();
    }
    // 배 밑 (살짝 보이는 어둠)
    poly(g, [...Array(8).keys()].map((k) => { const [i, j] = V(R * 0.96, k); return P(i, j, Z0); }), pal.feet);
    // 옆벽 · 깎은 모서리
    for (const f of vis) {
      const [i0, j0] = V(R, f.k), [i1, j1] = V(R, f.k + 1), [ti0, tj0] = V(RT, f.k), [ti1, tj1] = V(RT, f.k + 1);
      const l = shade(f.nx, f.ny), wall = mix(pal.dark, pal.lit, l), cham = mix(pal.mid, pal.top, Math.min(1, l + 0.15));
      const a = P(i0, j0, Z0), b = P(i1, j1, Z0), c = P(i1, j1, Z1), d = P(i0, j0, Z1);
      const gr = g.createLinearGradient(0, a[1], 0, d[1]); gr.addColorStop(0, mix(wall, pal.dark, 0.35)); gr.addColorStop(1, wall);
      poly(g, [a, b, c, d], gr);
      poly(g, [d, c, P(ti1, tj1, Z2), P(ti0, tj0, Z2)], cham);
      // 판 이음매: 세로 둘 · 가로 하나 · 깎은 면에 한 줄 · 볼트
      for (const t of [1 / 3, 2 / 3]) { const x = i0 + (i1 - i0) * t, y = j0 + (j1 - j0) * t; line(g, P(x, y, Z0 + 1), P(x, y, Z1 - 1), hexA(pal.seam, pal.seamA), 0.6); }
      line(g, P(i0, j0, (Z0 + Z1) / 2 + 4), P(i1, j1, (Z0 + Z1) / 2 + 4), hexA(pal.seam, pal.seamA * 0.8), 0.5);
      line(g, d, c, hexA(pal.edge, 0.7), 0.8);
      for (const t of [0.08, 0.92]) { const x = i0 + (i1 - i0) * t, y = j0 + (j1 - j0) * t; const [bx, by] = P(x, y, Z1 - 5); g.fillStyle = pal.bolt; g.fillRect(bx - 0.6, by - 0.6, 1.3, 1.3); }
      // 지옥: 이음매가 달아오른다
      if (hell) { const x = (i0 + i1) / 2, y = (j0 + j1) / 2; const [gx, gy] = P(x, y, Z0 + 3); const hg = g.createRadialGradient(gx, gy, 0, gx, gy, 16); hg.addColorStop(0, 'rgba(255,110,40,0.35)'); hg.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = hg; g.fillRect(gx - 16, gy - 16, 32, 32); }
    }
    // 지붕: 판 격자 · 점검 해치 · 가는 홈
    const topPts = [...Array(8).keys()].map((k) => { const [i, j] = V(RT, k); return P(i, j, Z2); });
    { const gr = g.createLinearGradient(P(-RT, RT, Z2)[0], 0, P(RT, -RT, Z2)[0], 0); gr.addColorStop(0, pal.top); gr.addColorStop(1, mix(pal.top, pal.mid, 0.55)); poly(g, topPts, gr); }
    g.save(); g.beginPath(); topPts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    for (let u = -RT; u <= RT + 0.01; u += RT / 3) { line(g, P(u, -RT, Z2), P(u, RT, Z2), hexA(pal.seam, pal.seamA * 0.6), 0.5); line(g, P(-RT, u, Z2), P(RT, u, Z2), hexA(pal.seam, pal.seamA * 0.6), 0.5); }
    g.restore();
    { const h0 = P(-0.45, -0.45, Z2), h1 = P(0.45, -0.45, Z2), h2 = P(0.45, 0.45, Z2), h3 = P(-0.45, 0.45, Z2); poly(g, [h0, h1, h2, h3], mix(pal.top, pal.dark, 0.18)); line(g, h3, h2, hexA(pal.edge, 0.8), 0.7); line(g, h2, h1, hexA(pal.seam, 0.6), 0.7); }
    for (const [i, j] of [[0.9, -1.2], [1.25, -0.7], [-1.2, 0.95]] as [number, number][]) { const [x, y] = P(i, j, Z2); g.fillStyle = hexA(pal.seam, 0.7); g.fillRect(x - 5, y - 0.6, 10, 1.2); g.fillRect(x - 5, y + 1.6, 10, 1.2); } // 숨구멍
    // 문 (왼쪽 앞면 가운데): 모서리를 깎은 육각 문틀
    {
      const f = faces[DOOR], [i0, j0] = V(R, f.k), [i1, j1] = V(R, f.k + 1);
      const at = (t: number, z: number) => P(i0 + (i1 - i0) * t, j0 + (j1 - j0) * t, z);
      const t0 = 0.3, t1 = 0.7, zb = Z0 + 2, zt = Z1 - 4, ch = 0.05, cz = 5;
      const frame: [number, number][] = [at(t0 + ch, zb), at(t1 - ch, zb), at(t1, zb + cz), at(t1, zt - cz), at(t1 - ch, zt), at(t0 + ch, zt), at(t0, zt - cz), at(t0, zb + cz)];
      // 문틀 테두리 (조금 두껍게)
      g.strokeStyle = hexA(pal.dark, 0.9); g.lineWidth = 2.4; g.beginPath(); frame.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
      if (open) {
        // 안쪽: 따뜻한 불빛 · 천장 등 줄 · 의자 둘 · 바닥에 쏟아지는 빛
        const [mx, my] = at(0.5, (zb + zt) / 2);
        const ig = g.createLinearGradient(0, at(0.5, zt)[1], 0, at(0.5, zb)[1]); ig.addColorStop(0, mix(pal.inside, '#3a2a1a', 0.35)); ig.addColorStop(0.5, pal.inside); ig.addColorStop(1, mix(pal.inside, '#2a1a10', 0.5));
        poly(g, frame, ig);
        line(g, at(0.36, zt - 3), at(0.64, zt - 3), '#fff4d8', 1.2);
        for (const t of [0.4, 0.58]) { const [sx, sy] = at(t, zb + 6); g.fillStyle = 'rgba(30,22,18,0.85)'; g.fillRect(sx - 4, sy - 13, 8, 13); g.fillRect(sx - 5, sy - 4, 10, 4); }
        const lg = g.createRadialGradient(mx, at(0.5, 0)[1] + 8, 2, mx, at(0.5, 0)[1] + 8, 46); lg.addColorStop(0, hexA(pal.glow, 0.45)); lg.addColorStop(1, hexA(pal.glow, 0));
        g.fillStyle = lg; g.beginPath(); g.ellipse(mx - 12, at(0.5, 0)[1] + 14, 46, 16, 0, 0, Math.PI * 2); g.fill();
        // 내려온 발판
        const r0 = at(t0 + 0.04, zb), r1 = at(t1 - 0.04, zb), r2 = [r1[0] - 16, r1[1] + 11] as [number, number], r3 = [r0[0] - 16, r0[1] + 11] as [number, number];
        poly(g, [r0, r1, r2, r3], mix(pal.mid, pal.dark, 0.3)); line(g, r3, r2, hexA(pal.edge, 0.7), 0.8);
        for (let q = 1; q <= 3; q++) line(g, [r0[0] - 4 * q, r0[1] + 2.75 * q], [r1[0] - 4 * q, r1[1] + 2.75 * q], hexA(pal.seam, 0.5), 0.5);
      } else {
        // 닫힌 문: 판이 살짝 들어가 있고 가운데 세로 틈 · 문 위 작은 불빛 줄
        poly(g, frame, mix(mix(pal.dark, pal.lit, shade(f.nx, f.ny)), pal.dark, 0.18));
        line(g, at(0.5, zb + 1), at(0.5, zt - 1), hexA(pal.dark, 0.9), 0.8);
        line(g, at(0.38, zt + 2), at(0.62, zt + 2), hexA(pal.glow, 0.95), 1.1);
      }
      // 문 옆 작은 상태등 둘
      for (const t of [0.24, 0.76]) { const [x, y] = at(t, (zb + zt) / 2); g.fillStyle = open ? '#9cf09c' : hexA(pal.glow, 0.95); g.beginPath(); g.arc(x, y, 1.4, 0, Math.PI * 2); g.fill(); }
    }
    // 위쪽 가장자리 빛 한 줄 (왼쪽 위 빛)
    { const ks = vis.filter((f) => f.ny > 0.2).map((f) => f.k); for (const k of ks) { const [a0, b0] = V(RT, k), [a1, b1] = V(RT, k + 1); line(g, P(a0, b0, Z2), P(a1, b1, Z2), hexA(pal.edge, 0.85), 0.9); } }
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
  const W = 280, H = 300, cx = 140, base = 250, Zb = 66, E = 1.25, HZ = 92;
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
  // ── 땅 장: 그림자 · 밑을 비추는 금빛 ──
  const [ground, gg] = mk(W, 120);
  const gb = 60;
  { const gr = gg.createRadialGradient(cx, gb, 6, cx, gb, 120); gr.addColorStop(0, 'rgba(0,0,0,0.36)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = gr; gg.beginPath(); gg.ellipse(cx, gb, 118, 52, 0, 0, Math.PI * 2); gg.fill(); }
  { const gr = gg.createRadialGradient(cx, gb, 2, cx, gb, 70); gr.addColorStop(0, 'rgba(255,214,130,0.35)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); gg.fillStyle = gr; gg.beginPath(); gg.ellipse(cx, gb, 70, 30, 0, 0, Math.PI * 2); gg.fill(); }
  cubeCache = { body, ground, ax: cx / W, ay: base / H, groundAy: gb / 120 };
  return cubeCache;
}
