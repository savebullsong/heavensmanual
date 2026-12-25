/** 308차 지옥 군주의 신전 벽: 제멋대로 쌓은 검은 돌 · 그을음 · 틈으로 새는 불빛 · 이가 빠진 윗단 */
const mixHex = (a: string, b: string, t: number) => { const f = (h: string) => { if (h[0] !== '#') return h.match(/\d+/g)!.map(Number); const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }, p = f(a), q = f(b); return `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(',')})`; };
type Pt = [number, number];
export function drawTempleWalls(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (p: Pt[], c: string, a?: number) => void, W: number, H: number, WALL: number) {
  let sd = 1208; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const stone = ['#2c2328', '#261e23', '#30262b', '#221a1f', '#352a2e'];
  const run = (len: number, at: (u: number, z: number) => Pt, dim: number) => {
    for (let z = 0, r = 0; z < WALL; r++) {
      const hh = 9 + Math.floor(rnd() * 5), z1 = Math.min(WALL, z + hh); let u = 1 - rnd() * 0.5;
      while (u < len) {
        const l = 0.42 + rnd() * 0.62, a = Math.max(1, u), b = Math.min(len, u + l); u += l; if (b - a < 0.05) continue;
        const col = mixHex(stone[Math.floor(rnd() * stone.length)], '#000000', dim + (1 - z / WALL) * 0.12);
        poly([at(a, z), at(b, z), at(b, z1), at(a, z1)], '#0d090b'); poly([at(a + 0.02, z + 0.8), at(b - 0.02, z + 0.8), at(b - 0.02, z1 - 0.5), at(a + 0.02, z1 - 0.5)], col);
        poly([at(a + 0.02, z1 - 1.6), at(b - 0.02, z1 - 1.6), at(b - 0.02, z1 - 0.5), at(a + 0.02, z1 - 0.5)], mixHex(col, '#c8b0a0', 0.16));
        if (rnd() < 0.2) { const [x, y] = at(a + (b - a) * rnd(), z + hh * rnd()); g.fillStyle = '#120c0f'; g.fillRect(Math.round(x), Math.round(y), 2 + Math.floor(rnd() * 3), 1); }
      }
      z = z1;
    }
    // 갈라져 불빛이 새는 틈
    for (let k = 0; k < len / 2.6; k++) { let u = 1.4 + rnd() * (len - 2.4), z = WALL * (0.25 + rnd() * 0.6); for (let q = 0; q < 7; q++) { const u2 = u + (rnd() - 0.5) * 0.34, z2 = z - 4 - rnd() * 6; if (z2 < 0) break; for (const [lw, c, al] of [[5, '#ff4a10', 0.16], [2, '#ff6a1a', 0.7], [1, '#ffc060', 0.9]] as const) { g.strokeStyle = c; g.globalAlpha = al; g.lineWidth = lw; g.beginPath(); g.moveTo(...at(u, z)); g.lineTo(...at(u2, z2)); g.stroke(); } u = u2; z = z2; } g.globalAlpha = 1; }
    // 아래에서 올라오는 붉은 기운 · 위로 갈수록 그을음
    for (let q = 0; q < 6; q++) poly([at(1, q * 5), at(len, q * 5), at(len, q * 5 + 5), at(1, q * 5 + 5)], '#ff4a14', 0.075 - q * 0.012);
    for (let q = 0; q < 5; q++) poly([at(1, WALL - 6 - q * 6), at(len, WALL - 6 - q * 6), at(len, WALL - q * 6), at(1, WALL - q * 6)], '#000000', 0.32 - q * 0.06);
  };
  run(H - 1, (u, z) => P(1, u, z), 0.16); run(W - 1, (u, z) => P(u, 1, z), 0);
}
