// 228차 천국 1층 천궁대 — 궁수 천사들의 병영. 구름 언덕 위의 흰 돌 요새:
// 낮은 성벽(총안 · 금 띠 · 남청 깃발에 금 날개) · 정문(금테 아치 · 내린 창살) · 안쪽 본성(아치 창) · 네 모서리의 둥근 탑(남청 원뿔 지붕 · 금 꼭지) ·
// 가운데 높은 탑 위의 금빛 고리. 빛은 왼쪽 위에서 — 밝은 면은 흰 돌, 그늘은 푸르스름하게 (천국의 다른 건물처럼)
import { frame } from './heavenworld.ts';
import type { Building } from './zone.ts';


export function drawSkyFort(b: Building, door: [('L' | 'R'), number] | null) {
  const TOP = 250;
  const f = frame({ ...b, i0: b.i0 - 2, j0: b.j0 - 2, w: b.w + 4, d: b.d + 4 } as Building, TOP + 40);
  const { g, Q, poly, box } = f;
  const x0 = b.i0, y0 = b.j0, x1 = b.i0 + b.w, y1 = b.j0 + b.d;
  const RX = (r: number) => r * 32 * Math.SQRT2, RY = (r: number) => r * 16 * Math.SQRT2;
  const STONE = '#fbf9f4', STONE_S = '#d6dce8', STONE_T = '#eef0f4', GOLD = '#d8b04a', GOLD_D = '#a8822e', BLUE = '#2c4c94', BLUE_D = '#1c3470';
  // ── 구름 받침: 발자국 둘레에 뭉게구름 (그늘 먼저 · 흰 윗면을 얹는다)
  const puff = (x: number, y: number, r: number, sx = 1.6) => { g.save(); g.translate(x, y); g.scale(sx, 1); const gr = g.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.2, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#f2f6fc'); gr.addColorStop(1, 'rgba(214,226,244,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  let sd = 228; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let k = 0; k < 14; k++) { const t = k / 13, [qx, qy] = Q(x0 - 0.6 + (x1 - x0 + 1.2) * t, y1 + 0.5 + rnd() * 0.5, -4); puff(qx, qy + 4, 16 + rnd() * 14); }
  for (let k = 0; k < 9; k++) { const t = k / 8, [qx, qy] = Q(x1 + 0.5 + rnd() * 0.5, y0 - 0.4 + (y1 - y0 + 0.8) * t, -4); puff(qx, qy + 4, 14 + rnd() * 12); }
  // ── 둥근 탑 (원기둥 + 총안 고리 + 원뿔 지붕)
  const tower = (cx: number, cy: number, r: number, z1: number, cone: number, halo = false) => {
    const [X, Yb] = Q(cx, cy, 0), [, Yt] = Q(cx, cy, z1), rx = RX(r), ry = RY(r);
    const gr = g.createLinearGradient(X - rx, 0, X + rx, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, STONE); gr.addColorStop(1, '#c4ccdc');
    g.fillStyle = gr; g.beginPath(); g.moveTo(X - rx, Yt); g.lineTo(X - rx, Yb); g.ellipse(X, Yb, rx, ry, 0, Math.PI, 0, true); g.lineTo(X + rx, Yt); g.closePath(); g.fill();
    // 돌 줄눈 · 금 띠 둘
    g.strokeStyle = 'rgba(150,164,190,0.35)'; g.lineWidth = 1; for (let z = 14; z < z1 - 10; z += 14) { g.beginPath(); g.ellipse(X, Yb - z, rx, ry, 0, 0, Math.PI); g.stroke(); }
    for (const zz of [z1 * 0.42, z1 - 12]) { g.strokeStyle = GOLD; g.lineWidth = 2.4; g.beginPath(); g.ellipse(X, Yb - zz, rx, ry, 0, 0, Math.PI); g.stroke(); }
    // 아치 창 (앞 · 빛 도는 남청)
    for (const zz of [z1 * 0.25, z1 * 0.6]) { const wx = X - rx * 0.12, wy = Yb - zz + ry * 0.9; g.fillStyle = '#26407a'; g.beginPath(); g.moveTo(wx - 3, wy); g.lineTo(wx - 3, wy - 9); g.arc(wx, wy - 9, 3, Math.PI, 0); g.lineTo(wx + 3, wy); g.closePath(); g.fill(); g.fillStyle = 'rgba(160,200,255,0.55)'; g.fillRect(Math.round(wx - 2), Math.round(wy - 10), 1, 6); }
    // 총안 고리
    g.fillStyle = '#f4f2ec'; g.beginPath(); g.ellipse(X, Yt, rx * 1.12, ry * 1.12, 0, 0, Math.PI * 2); g.fill();
    for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI, mx = X + Math.cos(t) * rx * 1.08, my = Yt + Math.sin(t) * ry * 1.08; if (a % 2) continue; g.fillStyle = t < Math.PI / 2 ? '#c8d0e0' : '#ffffff'; g.fillRect(Math.round(mx - 3), Math.round(my - 7), 6, 7); }
    // 원뿔 지붕 (남청 · 왼쪽이 밝다) · 금 꼭지
    const apexY = Yt - cone, br = rx * 1.06;
    const cg = g.createLinearGradient(X - br, 0, X + br, 0); cg.addColorStop(0, '#4a6cc0'); cg.addColorStop(0.5, BLUE); cg.addColorStop(1, BLUE_D);
    g.fillStyle = cg; g.beginPath(); g.moveTo(X - br, Yt - 4); g.lineTo(X, apexY); g.lineTo(X + br, Yt - 4); g.ellipse(X, Yt - 4, br, ry * 1.06, 0, 0, Math.PI); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1; for (let q = -3; q <= 3; q++) { g.beginPath(); g.moveTo(X, apexY); g.lineTo(X + (q / 3.3) * br, Yt - 4 + ry * 0.9 * Math.cos((q / 3.3) * Math.PI / 2)); g.stroke(); }
    g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Yt - 4, br, ry * 1.06, 0, 0, Math.PI); g.stroke();
    g.fillStyle = GOLD; g.fillRect(Math.round(X) - 1, Math.round(apexY) - 12, 2, 12); g.beginPath(); g.arc(X, apexY - 13, 3, 0, Math.PI * 2); g.fill();
    if (halo) { g.strokeStyle = '#ffd65a'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, apexY - 30, 18, 5.5, 0, 0, Math.PI * 2); g.stroke(); const hg = g.createRadialGradient(X, apexY - 30, 2, X, apexY - 30, 34); hg.addColorStop(0, 'rgba(255,226,140,0.45)'); hg.addColorStop(1, 'rgba(255,226,140,0)'); g.fillStyle = hg; g.beginPath(); g.arc(X, apexY - 30, 34, 0, Math.PI * 2); g.fill(); }
  };
  // ── 깃발 (면 위의 세로 깃발 — 남청 · 금 날개 · 아래 제비꼬리)
  const banner = (onFace: (t: number, z: number) => [number, number], t0: number, t1: number, z0: number, z1: number) => {
    const p = (t: number, z: number) => onFace(t, z);
    poly([p(t0, z1), p(t1, z1), p(t1, z0 + 8), p((t0 + t1) / 2, z0), p(t0, z0 + 8)], BLUE);
    poly([p(t0, z1), p(t1, z1), p(t1, z1 - 3), p(t0, z1 - 3)], GOLD);
    const [cx, cy] = p((t0 + t1) / 2, (z0 + z1) / 2 + 6);
    g.fillStyle = '#e8c860'; g.beginPath(); g.moveTo(cx, cy + 3); g.quadraticCurveTo(cx - 8, cy - 1, cx - 10, cy - 8); g.quadraticCurveTo(cx - 4, cy - 4, cx, cy - 1); g.quadraticCurveTo(cx + 4, cy - 4, cx + 10, cy - 8); g.quadraticCurveTo(cx + 8, cy - 1, cx, cy + 3); g.fill();
    g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(cx, cy - 4, 1.8, 0, Math.PI * 2); g.fill();
  };
  const onL = (y: number) => (t: number, z: number) => Q(t, y, z); // 남서 면 (y 고정, x = t)
  const onR = (x: number) => (t: number, z: number) => Q(x, t, z); // 남동 면 (x 고정, y = t)
  // ── 1. 뒤 모서리 탑
  tower(x0 + 1.2, y0 + 1.2, 1.5, 150, 66);
  // ── 2. 성벽 (낮은 상자) · 총안 · 금 띠 · 깃발 · 아치 창
  const WALL = 62;
  box(x0, y0, x1, y1, 0, WALL, STONE_T, STONE, STONE_S);
  for (let z = 10; z < WALL - 8; z += 10) { poly([Q(x0, y1, z), Q(x1, y1, z), Q(x1, y1, z + 0.6), Q(x0, y1, z + 0.6)], 'rgba(170,180,200,0.4)'); poly([Q(x1, y0, z), Q(x1, y1, z), Q(x1, y1, z + 0.6), Q(x1, y0, z + 0.6)], 'rgba(150,160,190,0.4)'); }
  poly([Q(x0, y1, WALL - 8), Q(x1, y1, WALL - 8), Q(x1, y1, WALL - 5), Q(x0, y1, WALL - 5)], GOLD);
  poly([Q(x1, y0, WALL - 8), Q(x1, y1, WALL - 8), Q(x1, y1, WALL - 5), Q(x1, y0, WALL - 5)], GOLD_D);
  for (let t = x0 + 0.1; t < x1 - 0.2; t += 0.55) box(t, y1 - 0.25, t + 0.3, y1, WALL, WALL + 8, '#ffffff', STONE, STONE_S); // 앞 총안
  for (let t = y0 + 0.1; t < y1 - 0.2; t += 0.55) box(x1 - 0.25, t, x1, t + 0.3, WALL, WALL + 8, '#ffffff', STONE, STONE_S); // 옆 총안
  const gateK = door && door[0] === 'L' ? door[1] : Math.floor(b.w / 2);
  for (const t of [x0 + 2.2, x0 + 5.2, x1 - 6.2, x1 - 3.2]) if (Math.abs(t + 0.45 - (x0 + gateK + 0.5)) > 1.6) banner(onL(y1 + 0.01), t, t + 0.9, 14, WALL - 12);
  for (const t of [y0 + 2, y0 + 5.5]) banner(onR(x1 + 0.01), t, t + 0.9, 14, WALL - 12);
  // ── 3. 본성 (안쪽 높은 상자) · 아치 창 줄 · 금 날개 문장
  const kx0 = x0 + 5, kx1 = x1 - 5, ky0 = y0 + 0.8, ky1 = y1 - 3.2, KEEP = 150;
  box(kx0, ky0, kx1, ky1, WALL, KEEP, STONE_T, STONE, STONE_S);
  poly([Q(kx0, ky1, KEEP - 10), Q(kx1, ky1, KEEP - 10), Q(kx1, ky1, KEEP - 7), Q(kx0, ky1, KEEP - 7)], GOLD);
  for (let t = kx0 + 0.1; t < kx1 - 0.2; t += 0.55) box(t, ky1 - 0.25, t + 0.3, ky1, KEEP, KEEP + 8, '#ffffff', STONE, STONE_S);
  for (let t = ky0 + 0.1; t < ky1 - 0.2; t += 0.55) box(kx1 - 0.25, t, kx1, t + 0.3, KEEP, KEEP + 8, '#ffffff', STONE, STONE_S);
  for (let row = 0; row < 2; row++) for (let t = kx0 + 1; t < kx1 - 0.8; t += 1.4) {
    const z0 = WALL + 18 + row * 34, zz = z0 + 18;
    poly([Q(t, ky1 + 0.01, z0), Q(t + 0.45, ky1 + 0.01, z0), Q(t + 0.45, ky1 + 0.01, zz), Q(t, ky1 + 0.01, zz)], '#24407c');
    const [ax, ay] = Q(t + 0.225, ky1 + 0.01, zz); g.fillStyle = '#24407c'; g.beginPath(); g.ellipse(ax, ay, 7.5, 4, 0, Math.PI, 0); g.fill();
    poly([Q(t + 0.05, ky1 + 0.012, z0 + 2), Q(t + 0.12, ky1 + 0.012, z0 + 2), Q(t + 0.12, ky1 + 0.012, zz - 2), Q(t + 0.05, ky1 + 0.012, zz - 2)], 'rgba(170,210,255,0.55)');
  }
  for (let t = ky0 + 1; t < ky1 - 0.6; t += 1.6) { const z0 = WALL + 22, zz = z0 + 18; poly([Q(kx1 + 0.01, t, z0), Q(kx1 + 0.01, t + 0.45, z0), Q(kx1 + 0.01, t + 0.45, zz), Q(kx1 + 0.01, t, zz)], '#1c3266'); }
  { // 본성 앞 금 날개 문장 (큰 것)
    const [cx, cy] = Q((kx0 + kx1) / 2, ky1 + 0.02, KEEP - 34);
    g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx, cy + 8);
    for (const sx of [-1, 1]) { g.moveTo(cx, cy + 6); g.quadraticCurveTo(cx + sx * 18, cy + 4, cx + sx * 30, cy - 14); g.quadraticCurveTo(cx + sx * 22, cy - 4, cx + sx * 12, cy - 2); g.quadraticCurveTo(cx + sx * 18, cy - 12, cx + sx * 24, cy - 22); g.quadraticCurveTo(cx + sx * 10, cy - 10, cx, cy - 2); }
    g.fill();
    g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(cx, cy - 4, 4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = BLUE; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 6, cy - 4); g.lineTo(cx + 6, cy - 4); g.stroke(); // 가로지른 화살
  }
  // ── 4. 가운데 높은 탑 (금빛 고리)
  tower((kx0 + kx1) / 2, (ky0 + ky1) / 2 - 0.3, 1.9, 205, 74, true);
  // ── 5. 옆 · 앞 모서리 탑
  tower(x1 - 1.2, y0 + 1.2, 1.4, 128, 58);
  tower(x0 + 1.2, y1 - 1.2, 1.4, 128, 58);
  // ── 6. 정문 (남서 면 · 문 칸): 금테 아치 · 어두운 안 · 내린 창살 · 디딤돌 · 양옆 작은 탑
  {
    const gx0 = x0 + gateK - 0.15, gx1 = x0 + gateK + 1.15, yy = y1 + 0.02, GH = 44;
    poly([Q(gx0 - 0.35, yy, 0), Q(gx1 + 0.35, yy, 0), Q(gx1 + 0.35, yy, GH + 10), Q(gx0 - 0.35, yy, GH + 10)], '#f4f2ec');
    poly([Q(gx0, yy + 0.005, 0), Q(gx1, yy + 0.005, 0), Q(gx1, yy + 0.005, GH - 8), Q(gx0, yy + 0.005, GH - 8)], '#1a2238');
    const [ax, ay] = Q((gx0 + gx1) / 2, yy + 0.005, GH - 8); g.fillStyle = '#1a2238'; g.beginPath(); g.ellipse(ax, ay, RX(0.65) * 0.7, 12, -0.46, Math.PI, 0); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 2.6; g.beginPath(); g.ellipse(ax, ay, RX(0.65) * 0.78, 14, -0.46, Math.PI, 0); g.stroke();
    for (let q = 1; q < 5; q++) { const t = gx0 + ((gx1 - gx0) * q) / 5; const [a1, b1] = Q(t, yy + 0.008, 4), [a2, b2] = Q(t, yy + 0.008, GH - 6); g.strokeStyle = 'rgba(200,170,90,0.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); }
    for (const z of [14, 28]) { const [a1, b1] = Q(gx0, yy + 0.008, z), [a2, b2] = Q(gx1, yy + 0.008, z); g.strokeStyle = 'rgba(200,170,90,0.65)'; g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); }
    poly([Q(gx0 - 0.4, y1 + 0.05, 0), Q(gx1 + 0.4, y1 + 0.05, 0), Q(gx1 + 0.55, y1 + 0.7, 0), Q(gx0 - 0.55, y1 + 0.7, 0)], '#e6e2d6');
    tower(gx0 - 0.55, y1 - 0.15, 0.55, 82, 30);
    tower(gx1 + 0.55, y1 - 0.15, 0.55, 82, 30);
  }
  // ── 7. 가장 앞 모서리 탑
  tower(x1 - 1.2, y1 - 1.2, 1.55, 140, 64);
  return { canvas: f.c, x: f.x, y: f.y };
}
