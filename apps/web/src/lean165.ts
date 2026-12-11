// 165차 옥상 전망대 '난간 너머로 내려다보기': 망원경 대신 몸을 내밀어 바로 밑을 본다.
//   내 건물 앞면이 발아래로 곧게 떨어지고(창 줄이 아래로 갈수록 좁아진다), 그 밑 길 · 이웃 건물 지붕이 보인다.
//   높은 데서 내려다보면 건물 꼭대기는 내 발밑(바로 아래 점)에서 바깥쪽으로 벌어져 보인다 — 높이 h는 D/(D-h)배로 밀려난다.
//   그 구역(이 건물 둘레 열서너 칸)만 — 끌면 고개를 조금 돌린다
import type { Zone } from './zone.ts';
import { TYPES } from './zone.ts';
import { buildingTop } from './street.ts';

const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<(typeof TYPES)[number], number>;
const TPX = 16; // 높이 몇 px가 한 칸인가 (위층 한 층 ≈ 한 칸)
const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function hex(c: string, k: number) {
  const v = /^#[0-9a-f]{6}$/i.test(c) ? parseInt(c.slice(1), 16) : 0xc8c0b2;
  const f = (x: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))));
  return `rgb(${f((v >> 16) & 255)},${f((v >> 8) & 255)},${f(v & 255)})`;
}

export interface LeanScene {
  /** 바탕(땅) · 건물 · 크기 · 발밑 점(E)이 놓인 자리 */
  ground: HTMLCanvasElement; blds: HTMLCanvasElement; VW: number; VH: number; ex: number; ey: number;
  /** 땅 위 한 점 → 그림 좌표 (높이 h칸) */
  at: (i: number, j: number, h?: number) => [number, number];
  /** 길 방향 (i 축 +1)이 그림에서 향하는 쪽 */
  ux: [number, number];
  s: number;
}

/**
 * own: 내가 선 건물 · at: 내려다보는 앞면 바닥 가운데(길 쪽 가장자리) · front: 앞 줄 난간(+j를 본다) / 오른쪽 줄(+i를 본다)
 * dpr 배로 그린다
 */
export function makeLean(z: Zone, own: { i0: number; j0: number; w: number; d: number }, look: { at: [number, number]; front: boolean }, night: boolean, dpr: number, city: string): LeanScene {
  const f: [number, number] = look.front ? [0, 1] : [1, 0], r: [number, number] = [-f[1], f[0]];
  const ownB = z.buildings.find((b) => b.i0 === own.i0 && b.j0 === own.j0 && b.w === own.w && b.d === own.d);
  const D = (ownB ? buildingTop(ownB) : 300) / TPX + 1.4; // 내 눈 높이 (칸)
  // 발밑 점: 앞면 바깥으로 몸을 0.6칸 내밀었다
  const faceI = look.front ? look.at[0] : own.i0 + own.w, faceJ = look.front ? own.j0 + own.d : look.at[1];
  const E: [number, number] = [faceI, faceJ], N: [number, number] = [faceI + f[0] * 0.6, faceJ + f[1] * 0.6];
  const s = 22 * dpr, RS = 13, RF = 19; // 옆으로 · 앞으로 보이는 칸
  const VW = Math.round(RS * 2 * s), VH = Math.round((RF + 3) * s), ex = VW / 2, ey = VH - 3 * s;
  const at = (i: number, j: number, h = 0): [number, number] => {
    const m = D / (D - Math.min(h, D * 0.86));
    const gi = N[0] + (i - N[0]) * m - E[0], gj = N[1] + (j - N[1]) * m - E[1];
    return [ex + (gi * r[0] + gj * r[1]) * s, ey - (gi * f[0] + gj * f[1]) * s];
  };
  const inView = (i: number, j: number) => { const di = i - E[0], dj = j - E[1], fw = di * f[0] + dj * f[1], sd = di * r[0] + dj * r[1]; return fw > -4 && fw < RF + 2 && Math.abs(sd) < RS + 2; };
  const poly = (g: CanvasRenderingContext2D, pts: [number, number][], fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };

  // 1) 땅: 칸마다 (찻길 · 보도 · 골목 · 공원 · 물) — 찻길엔 차선, 횡단보도엔 줄무늬
  const ground = document.createElement('canvas'); ground.width = VW; ground.height = VH;
  {
    const g = ground.getContext('2d')!;
    g.fillStyle = night ? '#15171d' : '#8e8a80'; g.fillRect(0, 0, VW, VH);
    const col: Record<number, [string, string]> = {
      [TI.lot]: ['#a39d90', '#2a2c32'], [TI.park]: ['#6a9a52', '#1a2c20'], [TI.water]: ['#4f84b0', '#10203a'], [TI.walk]: ['#c4beb0', '#3c3b42'], [TI.soi]: ['#9a948a', '#302f36'],
      [TI.road]: ['#4e4f56', '#1c1c22'], [TI.median]: ['#709a5e', '#21301f'], [TI.cross]: ['#4e4f56', '#1c1c22'], [TI.block]: ['#8a867c', '#25272e'], [TI.hill]: ['#8a8068', '#2c2b24'],
    };
    for (let j = Math.floor(E[1] - RF - 3); j <= E[1] + RF + 3; j++) for (let i = Math.floor(E[0] - RF - 3); i <= E[0] + RF + 3; i++) {
      if (i < 0 || j < 0 || i >= z.W || j >= z.H || !inView(i + 0.5, j + 0.5)) continue;
      const t = z.tiles[j * z.W + i], c = col[t];
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      poly(g, q, c ? c[night ? 1 : 0] : night ? '#25272e' : '#8a867c');
      if (t === TI.walk && !night && hsh(i, j) < 0.5) { g.strokeStyle = 'rgba(0,0,0,0.06)'; g.lineWidth = 1; g.beginPath(); g.moveTo(q[0][0], q[0][1]); g.lineTo(q[2][0], q[2][1]); g.stroke(); } // 보도블록 결
      if (t === TI.cross) { // 횡단보도: 길 방향으로 흰 줄
        g.fillStyle = night ? 'rgba(255,255,255,0.22)' : 'rgba(240,240,236,0.9)';
        for (let k = 0; k < 4; k++) { const a = 0.08 + k * 0.24; poly(g, [at(i + a, j + 0.1), at(i + a + 0.12, j + 0.1), at(i + a + 0.12, j + 0.9), at(i + a, j + 0.9)], g.fillStyle as string); }
      }
    }
    // 차선: 차로마다 가운데 점선 (차 다니는 쪽)
    for (const l of z.lanes) {
      if (!inView((l.i0 + l.i1) / 2, l.j + 0.5) && !inView(l.i0, l.j) && !inView(l.i1, l.j)) continue;
      for (let i = l.i0; i < l.i1; i += 1) {
        if (!inView(i + 0.5, l.j + 0.5) || z.tiles[l.j * z.W + i] !== TI.road) continue;
        const yy = l.dir > 0 ? l.j + 0.98 : l.j + 0.02;
        if (i % 2 === 0) poly(g, [at(i + 0.1, yy - 0.04), at(i + 0.7, yy - 0.04), at(i + 0.7, yy + 0.04), at(i + 0.1, yy + 0.04)], night ? 'rgba(255,240,200,0.25)' : 'rgba(255,255,255,0.7)');
      }
    }
    // 그림자 (해를 등진 쪽) — 건물 높이만큼 비스듬히
    if (!night) {
      g.fillStyle = 'rgba(16,20,30,0.22)';
      for (const b of z.buildings) {
        if (b === ownB || b.forest || b.ghost || !inView(b.i0 + b.w / 2, b.j0 + b.d / 2)) continue;
        const L = Math.min(4, buildingTop(b) / TPX * 0.25);
        poly(g, [at(b.i0 + b.w, b.j0), at(b.i0 + b.w + L, b.j0 + L * 0.4), at(b.i0 + b.w + L, b.j0 + b.d + L * 0.4), at(b.i0 + L, b.j0 + b.d + L * 0.4), at(b.i0, b.j0 + b.d), at(b.i0 + b.w, b.j0 + b.d)], 'rgba(16,20,30,0.22)');
      }
    }
    // 나무 (위에서 본 둥근 잎) · 밤엔 가로등 빛 웅덩이
    for (const p of z.props) {
      if (!inView(p.i + 0.5, p.j + 0.5)) continue;
      if (p.kind === 'tree' || p.kind === 'ktree') {
        const [x, y] = at(p.i + 0.5, p.j + 0.5, 1.2), rr = s * (0.62 + hsh(p.i, p.j) * 0.22);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + s * 0.2, y + s * 0.12, rr, 0, Math.PI * 2); g.fill();
        g.fillStyle = night ? '#1c3022' : '#4a7a3a'; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
        g.fillStyle = night ? '#24402c' : '#6a9a4e'; g.beginPath(); g.arc(x - rr * 0.25, y - rr * 0.25, rr * 0.55, 0, Math.PI * 2); g.fill();
      } else if ((p.kind === 'lamp' || p.kind === 'klamp') && night) {
        const [x, y] = at(p.i + 0.5, p.j + 0.5), rg = g.createRadialGradient(x, y, 0, x, y, s * 1.6);
        rg.addColorStop(0, 'rgba(255,214,140,0.45)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2);
      }
    }
  }

  // 2) 건물: 낮은 것부터 (높은 꼭대기가 바깥으로 벌어져 낮은 지붕을 덮는다) · 발밑 쪽을 보는 벽만 보인다
  const blds = document.createElement('canvas'); blds.width = VW; blds.height = VH;
  {
    const g = blds.getContext('2d')!;
    const list = z.buildings.filter((b) => b !== ownB && !b.forest && !b.ghost && [[b.i0, b.j0], [b.i0 + b.w, b.j0], [b.i0, b.j0 + b.d], [b.i0 + b.w, b.j0 + b.d]].some(([a, c]) => inView(a, c)))
      .map((b) => ({ b, h: Math.min(D * 0.8, buildingTop(b) / TPX) })).sort((a, c) => a.h - c.h);
    for (const { b, h } of list) {
      const base = night ? '#30343e' : b.color && /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#c8c0b2';
      const glassy = b.cat === 'office' || b.cat === 'hotel' || !!b.citytop;
      const cs: [number, number][] = [[b.i0, b.j0], [b.i0 + b.w, b.j0], [b.i0 + b.w, b.j0 + b.d], [b.i0, b.j0 + b.d]];
      // 벽: 네 변 중 바깥 법선이 발밑(N) 쪽을 보는 것
      for (let k = 0; k < 4; k++) {
        const a = cs[k], c = cs[(k + 1) % 4], mid: [number, number] = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
        const nrm: [number, number] = [c[1] - a[1], -(c[0] - a[0])]; // 시계 방향 둘레의 바깥 법선
        if (nrm[0] * (N[0] - mid[0]) + nrm[1] * (N[1] - mid[1]) <= 0) continue;
        const shade = k % 2 ? -0.28 : -0.14;
        poly(g, [at(a[0], a[1]), at(c[0], c[1]), at(c[0], c[1], h), at(a[0], a[1], h)], night ? hex(base, shade - 0.1) : hex(base, shade));
        // 층마다 창 줄 (밤엔 군데군데 불)
        const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
        for (let zz = 0.6; zz < h - 0.4; zz += 1) {
          for (let q = 0.3; q < len - 0.2; q += glassy ? 0.5 : 0.8) {
            const t0 = q / len, t1 = Math.min(1, (q + (glassy ? 0.36 : 0.42)) / len);
            const p0: [number, number] = [a[0] + (c[0] - a[0]) * t0, a[1] + (c[1] - a[1]) * t0], p1: [number, number] = [a[0] + (c[0] - a[0]) * t1, a[1] + (c[1] - a[1]) * t1];
            const lit = night && hsh(b.i0 * 7 + q * 3 + k, b.j0 + zz * 5) < (glassy ? 0.48 : 0.4);
            poly(g, [at(p0[0], p0[1], zz), at(p1[0], p1[1], zz), at(p1[0], p1[1], zz + 0.5), at(p0[0], p0[1], zz + 0.5)], lit ? (hsh(q, zz) < 0.25 ? '#cfe6ff' : '#ffd890') : night ? 'rgba(8,10,16,0.85)' : glassy ? 'rgba(80,120,150,0.7)' : 'rgba(52,60,74,0.55)');
          }
        }
      }
      // 지붕 · 난간 띠 · 옥상 설비 (실외기 · 물탱크)
      const top = cs.map(([a, c]) => at(a, c, h));
      poly(g, top, night ? hex(base, 0.02) : hex(base, 0.12));
      const ins = 0.16, inner: [number, number][] = [[b.i0 + ins, b.j0 + ins], [b.i0 + b.w - ins, b.j0 + ins], [b.i0 + b.w - ins, b.j0 + b.d - ins], [b.i0 + ins, b.j0 + b.d - ins]];
      poly(g, inner.map(([a, c]) => at(a, c, h)), night ? hex(base, -0.05) : hex(base, 0.02));
      const nAc = Math.min(4, Math.floor((b.w * b.d) / 10));
      for (let n = 0; n < nAc; n++) {
        const ai = b.i0 + 0.5 + hsh(b.i0 + n, b.j0) * (b.w - 1.2), aj = b.j0 + 0.5 + hsh(b.j0 + n, b.i0) * (b.d - 1.2);
        poly(g, [at(ai, aj, h + 0.3), at(ai + 0.45, aj, h + 0.3), at(ai + 0.45, aj + 0.35, h + 0.3), at(ai, aj + 0.35, h + 0.3)], night ? '#4a4e58' : '#e8e8e4');
        const [fx, fy] = at(ai + 0.22, aj + 0.17, h + 0.32); g.fillStyle = night ? '#22252c' : '#5a5e66'; g.beginPath(); g.arc(fx, fy, s * 0.1, 0, Math.PI * 2); g.fill();
      }
      if (city === 'bkk' && b.cat !== 'office' && b.w >= 2 && b.d >= 2 && hsh(b.i0, b.j0 * 3) < 0.7) { // 방콕 옥상의 파란 물탱크 (위에서 본 동그라미)
        const [tx, ty] = at(b.i0 + 0.9 + hsh(b.j0, b.i0) * (b.w - 1.8), b.j0 + 0.9, h + 1);
        g.fillStyle = night ? '#1a3050' : '#2a6aa8'; g.beginPath(); g.arc(tx, ty, s * 0.42, 0, Math.PI * 2); g.fill();
        g.fillStyle = night ? '#24406a' : '#4a8ac8'; g.beginPath(); g.arc(tx - s * 0.08, ty - s * 0.08, s * 0.26, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = night ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.2)'; g.lineWidth = Math.max(1, dpr * 0.8); g.beginPath(); g.moveTo(top[0][0], top[0][1]); for (const p of top.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.stroke();
    }
    // 3) 내 건물 앞면: 발밑에서 곧게 떨어진다 (화면 아래로 갈수록 가까운 위층 — 층 띠가 넓어진다)
    if (ownB) {
      const a: [number, number] = look.front ? [ownB.i0, faceJ] : [faceI, ownB.j0 + ownB.d], c: [number, number] = look.front ? [ownB.i0 + ownB.w, faceJ] : [faceI, ownB.j0];
      const face = city === 'seoul' ? '#6a7e92' : city === 'bkk' ? '#d8ccb4' : '#cfc8b8', fc = night ? hex(face, -0.6) : face;
      const hTop = D - 1.4;
      const gr = g.createLinearGradient(0, ey, 0, VH); gr.addColorStop(0, night ? hex(face, -0.75) : hex(face, -0.35)); gr.addColorStop(1, fc);
      poly(g, [at(a[0], a[1]), at(c[0], c[1]), at(c[0], c[1], hTop), at(a[0], a[1], hTop)], gr);
      g.lineWidth = Math.max(1, dpr); // 층 띠
      for (let zz = 1; zz < hTop; zz += 1) { const p = at(a[0], a[1], zz), q = at(c[0], c[1], zz); g.strokeStyle = night ? `rgba(255,214,140,${0.08 + 0.12 * (zz / hTop)})` : `rgba(30,36,46,${0.12 + 0.2 * (zz / hTop)})`; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]); // 세로 창틀이 발밑 한 점으로 모인다
      for (let q = 0.5; q < len; q += 1) { const t = q / len, p0 = at(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t), p1 = at(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, hTop); g.strokeStyle = night ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); }
    }
  }
  const u0 = at(E[0], E[1]), u1 = at(E[0] + 1, E[1]);
  return { ground, blds, VW, VH, ex, ey, at, ux: [(u1[0] - u0[0]) / s, (u1[1] - u0[1]) / s], s };
}

/** 움직이는 것 (사람 · 차 · 유저 · 필드 보스) — 땅 높이 */
export function leanPerson(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string, night: boolean, walk: number) {
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + s * 0.06, y + s * 0.05, s * 0.2, s * 0.13, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = night ? hex(c, -0.55) : c; g.beginPath(); g.ellipse(x, y + walk * s * 0.03, s * 0.17, s * 0.12, 0, 0, Math.PI * 2); g.fill(); // 어깨
  g.fillStyle = night ? '#2a221c' : '#3a2c22'; g.beginPath(); g.arc(x, y - s * 0.02, s * 0.08, 0, Math.PI * 2); g.fill(); // 머리 (위에서 보면 머리카락)
}
export function leanCar(g: CanvasRenderingContext2D, x: number, y: number, s: number, ux: [number, number], dir: number, col: string, night: boolean) {
  const a = Math.atan2(ux[1] * dir, ux[0] * dir);
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-s * 0.78 + s * 0.06, -s * 0.34 + s * 0.06, s * 1.56, s * 0.68);
  g.fillStyle = night ? hex(col, -0.5) : col; g.beginPath(); g.roundRect(-s * 0.78, -s * 0.34, s * 1.56, s * 0.68, s * 0.16); g.fill();
  g.fillStyle = night ? 'rgba(10,14,20,0.9)' : 'rgba(30,40,52,0.85)'; g.fillRect(s * 0.14, -s * 0.27, s * 0.22, s * 0.54); g.fillRect(-s * 0.56, -s * 0.25, s * 0.16, s * 0.5); // 앞 · 뒤 유리
  g.fillStyle = night ? hex(col, -0.4) : hex(col, 0.14); g.fillRect(-s * 0.38, -s * 0.25, s * 0.5, s * 0.5); // 지붕
  if (night) { const rg = g.createRadialGradient(s * 1.3, 0, 0, s * 1.3, 0, s * 1.2); rg.addColorStop(0, 'rgba(255,240,200,0.5)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = rg; g.fillRect(s * 0.6, -s * 1.1, s * 2, s * 2.2); g.fillStyle = 'rgba(255,60,50,0.9)'; g.fillRect(-s * 0.8, -s * 0.28, s * 0.06, s * 0.14); g.fillRect(-s * 0.8, s * 0.14, s * 0.06, s * 0.14); }
  g.restore();
}
