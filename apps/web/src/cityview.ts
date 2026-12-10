// 158차 옥상 전망대 망원경: 몸을 내밀어 도심을 내려다본다 (쌍안경 모양의 두 원).
//   발아래 거리(지도 자료의 타일 · 건물 · 나무 · 가로등)를 작은 쿼터뷰로, 그 위로 멈춰 둔 거리의 행인 · 차 · 필드 보스,
//   그리고 지금 그 구역에 있는 다른 유저(실시간 방을 듣기만 — 나는 알리지 않는다). 끌어서 둘러본다
import type { Zone, Building } from './zone.ts';
import { TYPES } from './zone.ts';
import { gameClock } from './clock.ts';
import { buildingTop } from './street.ts';
import type { RemoteInfo, NetPos } from './world.ts';

export interface CityViewText { viewTitle: string; viewSome: string; viewNobody: string; viewBoss: string; viewYou: string; viewHint: string; viewLooking: string }
export interface CrowdNow { ppl: { x: number; y: number; c: string; moving: boolean }[]; cars: { x: number; y: number; d: number; i0: number; i1: number; taxi: boolean }[]; boss: { x: number; y: number }[] }
interface Peer { id: string; info: RemoteInfo; pos: NetPos; x: number; y: number }

const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<(typeof TYPES)[number], number>;
const TW = 20, TH = 10, K = TW / 64, HK = 0.2; // 한 칸 · 건물 높이 (위에서 내려다보니 낮게 눌려 보인다)
const R = 44; // 내려다보는 반경 (칸)
const WALKISH = new Set([TI.walk, TI.soi, TI.cross, TI.lot, TI.park]);

function hex(c: string, k: number) { // k>0 밝게 · k<0 어둡게
  const v = /^#[0-9a-f]{6}$/i.test(c) ? parseInt(c.slice(1), 16) : 0xc8c0b2;
  const f = (x: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))));
  return `rgb(${f((v >> 16) & 255)},${f((v >> 8) & 255)},${f(v & 255)})`;
}
const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

interface BSprite { c: HTMLCanvasElement; x: number; y: number; key: number; own: boolean; top: [number, number] }

export function openCityView(o: {
  L: CityViewText; roofName: string; z: Zone; zoneId: string; own: { i0: number; j0: number; w: number; d: number };
  crowd: CrowdNow; peek: (id: string) => Promise<{ id: string; info: RemoteInfo; pos: NetPos }[]>; onClose?: () => void;
}) {
  document.querySelector('.city-panel')?.remove();
  const { L, z } = o;
  const h0 = gameClock().h, night = h0 >= 19 || h0 < 6, dusk = !night && (h0 >= 17 || h0 < 7);
  const ci = o.own.i0 + o.own.w / 2, cj = o.own.j0 + o.own.d / 2;
  const i0 = Math.max(0, Math.floor(ci - R)), i1 = Math.min(z.W - 1, Math.ceil(ci + R)), j0 = Math.max(0, Math.floor(cj - R)), j1 = Math.min(z.H - 1, Math.ceil(cj + R));
  const TOP = 380; // 위로 솟는 건물 몫
  const ox = (j1 - i0 + 1) * (TW / 2) + 8, oy = TOP - (i0 + j0) * (TH / 2);
  const P = (i: number, j: number, h = 0): [number, number] => [ox + (i - j) * (TW / 2), oy + (i + j) * (TH / 2) - h];
  const WW = Math.ceil((i1 - i0 + j1 - j0 + 2) * (TW / 2) + 16), HH = Math.ceil(TOP + (i1 + j1 - i0 - j0 + 2) * (TH / 2) + 20);

  // 1) 땅 (타일 · 차선 · 횡단보도 · 물결) — 한 번만
  const ground = document.createElement('canvas'); ground.width = WW; ground.height = HH;
  {
    const g = ground.getContext('2d')!;
    g.fillStyle = night ? '#11141c' : '#7a8270'; g.fillRect(0, 0, WW, HH);
    const col: Record<number, string> = night
      ? { [TI.lot]: '#2a2d35', [TI.park]: '#1a2c20', [TI.water]: '#10203a', [TI.walk]: '#3e3d44', [TI.soi]: '#323138', [TI.road]: '#1e1e25', [TI.median]: '#21301f', [TI.cross]: '#4a4a54', [TI.block]: '#26282f', [TI.hill]: '#2c2b24' }
      : { [TI.lot]: '#9e9888', [TI.park]: '#62944e', [TI.water]: '#4f84b0', [TI.walk]: '#bdb6a6', [TI.soi]: '#928b80', [TI.road]: '#4c4d54', [TI.median]: '#6f9460', [TI.cross]: '#e2ded4', [TI.block]: '#86827a', [TI.hill]: '#8a8068' };
    for (let s = i0 + j0; s <= i1 + j1; s++) for (let i = Math.max(i0, s - j1); i <= Math.min(i1, s - j0); i++) {
      const j = s - i, t = z.tiles[j * z.W + i];
      if (!t) continue;
      const [x, y] = P(i, j);
      g.fillStyle = col[t] ?? '#888'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + TW / 2, y + TH / 2); g.lineTo(x, y + TH); g.lineTo(x - TW / 2, y + TH / 2); g.closePath(); g.fill();
      if (night && t === TI.road && hsh(i, j) < 0.22) { const rg = g.createRadialGradient(x, y + TH / 2, 0, x, y + TH / 2, 8); rg.addColorStop(0, hsh(j, i) < 0.5 ? 'rgba(255,200,120,0.4)' : 'rgba(255,80,60,0.3)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - 8, y - 3, 16, 16); } // 밤의 큰길: 지나간 불빛 자국
      if (t === TI.road && (i + j) % 3 === 0) { g.fillStyle = night ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.3)'; g.fillRect(x - 1.5, y + TH / 2 - 0.5, 3, 1); }
      if (t === TI.cross) { g.fillStyle = night ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.75)'; for (let q = -1; q <= 1; q++) g.fillRect(x - 4 + q * 3, y + TH / 2 - 1, 1.6, 2); }
      if (t === TI.water && hsh(i, j) < 0.2) { g.strokeStyle = night ? 'rgba(160,200,255,0.18)' : 'rgba(255,255,255,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, y + TH / 2); g.quadraticCurveTo(x, y + TH / 2 - 1.5, x + 4, y + TH / 2); g.stroke(); }
    }
    if (!night) { // 건물 그림자: 해를 등진 쪽(오른쪽 아래)으로 낮게 눕는다
      g.fillStyle = 'rgba(20,24,36,0.2)';
      for (const b of z.buildings) {
        if (b.i0 + b.w < i0 || b.i0 > i1 || b.j0 + b.d < j0 || b.j0 > j1 || b.forest || b.ghost) continue;
        const L = Math.min(5, buildingTop(b) * K * HK / 14);
        const q = [P(b.i0, b.j0 + b.d), P(b.i0 + b.w, b.j0 + b.d), P(b.i0 + b.w, b.j0), P(b.i0 + b.w + L, b.j0 + L * 0.3), P(b.i0 + b.w + L, b.j0 + b.d + L * 0.3), P(b.i0 + L, b.j0 + b.d + L * 0.3)];
        g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (const v of q.slice(1)) g.lineTo(v[0], v[1]); g.closePath(); g.fill();
      }
    }
    // 나무 · 가로등 (밤엔 불빛 웅덩이)
    for (const p of z.props) {
      if (p.i < i0 || p.i > i1 || p.j < j0 || p.j > j1) continue;
      const [x, y] = P(p.i + 0.5, p.j + 0.5);
      if (p.kind === 'tree' || p.kind === 'ktree' || p.kind === 'htree') {
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x + 2, y + 1, 5, 2.2, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = night ? '#1e3424' : '#4a7a3e'; g.beginPath(); g.arc(x, y - 5, 4.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = night ? '#28442e' : '#6a9a52'; g.beginPath(); g.arc(x - 1.2, y - 6.4, 2.6, 0, Math.PI * 2); g.fill();
      } else if ((p.kind === 'lamp' || p.kind === 'klamp') && night) {
        const rg = g.createRadialGradient(x, y, 0, x, y, 16); rg.addColorStop(0, 'rgba(255,214,140,0.42)'); rg.addColorStop(1, 'rgba(255,214,140,0)');
        g.fillStyle = rg; g.fillRect(x - 16, y - 10, 32, 20);
        g.fillStyle = '#ffe6b0'; g.fillRect(x - 0.5, y - 7, 1.5, 1.5);
      }
    }
  }

  // 2) 건물 하나하나 (낱장으로 — 사람 · 차와 앞뒤를 맞춘다)
  const own = (b: Building) => b.i0 === o.own.i0 && b.j0 === o.own.j0 && b.w === o.own.w && b.d === o.own.d;
  const bsp: BSprite[] = [];
  for (const b of z.buildings) {
    if (b.i0 + b.w < i0 || b.i0 > i1 || b.j0 + b.d < j0 || b.j0 > j1 || b.forest || b.ghost) continue;
    const hh = Math.max(6, Math.round(buildingTop(b) * K * HK));
    const pts = [P(b.i0, b.j0, hh), P(b.i0 + b.w, b.j0, hh), P(b.i0 + b.w, b.j0 + b.d, hh), P(b.i0, b.j0 + b.d, hh), P(b.i0, b.j0 + b.d), P(b.i0 + b.w, b.j0 + b.d), P(b.i0 + b.w, b.j0)];
    const mx = Math.floor(Math.min(...pts.map((q) => q[0]))) - 2, my = Math.floor(Math.min(...pts.map((q) => q[1]))) - 2;
    const cw = Math.ceil(Math.max(...pts.map((q) => q[0]))) - mx + 3, ch = Math.ceil(Math.max(...pts.map((q) => q[1]))) - my + 3;
    const c = document.createElement('canvas'); c.width = Math.max(1, cw); c.height = Math.max(1, ch);
    const g = c.getContext('2d')!;
    const Q = (i: number, j: number, h = 0): [number, number] => { const [x, y] = P(i, j, h); return [x - mx, y - my]; };
    const quad = (a: [number, number], b2: [number, number], c2: [number, number], d: [number, number], f: string) => { g.fillStyle = f; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.lineTo(c2[0], c2[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); };
    const glassy = b.cat === 'office' || b.cat === 'hotel' || !!b.citytop;
    const wall = night ? '#2a2e38' : b.color, L1 = night ? wall : hex(wall, -0.12), R1 = night ? hex('#2a2e38', -0.25) : hex(wall, -0.36), T1 = night ? '#343844' : hex(wall, 0.08);
    const A = Q(b.i0, b.j0 + b.d), B = Q(b.i0 + b.w, b.j0 + b.d), C = Q(b.i0 + b.w, b.j0);
    quad(A, B, Q(b.i0 + b.w, b.j0 + b.d, hh), Q(b.i0, b.j0 + b.d, hh), L1); // 왼쪽 앞면 (+j)
    quad(B, C, Q(b.i0 + b.w, b.j0, hh), Q(b.i0 + b.w, b.j0 + b.d, hh), R1); // 오른쪽 앞면 (+i)
    quad(Q(b.i0, b.j0, hh), Q(b.i0 + b.w, b.j0, hh), Q(b.i0 + b.w, b.j0 + b.d, hh), Q(b.i0, b.j0 + b.d, hh), T1); // 지붕
    // 지붕 난간 테두리 · 옥상 기계실
    g.strokeStyle = night ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.18)'; g.lineWidth = 1;
    { const t0 = Q(b.i0, b.j0, hh), t1 = Q(b.i0 + b.w, b.j0, hh), t2 = Q(b.i0 + b.w, b.j0 + b.d, hh), t3 = Q(b.i0, b.j0 + b.d, hh); g.beginPath(); g.moveTo(t0[0], t0[1]); g.lineTo(t1[0], t1[1]); g.lineTo(t2[0], t2[1]); g.lineTo(t3[0], t3[1]); g.closePath(); g.stroke(); }
    if (b.w * b.d >= 20 && hh > 30) { const u = Q(b.i0 + b.w * 0.35, b.j0 + b.d * 0.35, hh + 4), u2 = Q(b.i0 + b.w * 0.6, b.j0 + b.d * 0.35, hh + 4), u3 = Q(b.i0 + b.w * 0.6, b.j0 + b.d * 0.6, hh + 4), u4 = Q(b.i0 + b.w * 0.35, b.j0 + b.d * 0.6, hh + 4); quad(u, u2, u3, u4, night ? '#3c404c' : hex(wall, 0.05)); }
    // 창 줄 (층마다) — 밤엔 군데군데 불, 유리 건물은 띠 창
    const rows = Math.max(1, Math.floor(hh / 7));
    for (let r = 1; r < rows; r++) {
      const zz = r * 7;
      for (const [fa, fb, n, side] of [[A, B, b.w, 0], [B, C, b.d, 1]] as [[number, number], [number, number], number, number][]) {
        const step = glassy ? 0.5 : 1;
        for (let q = 0.25; q < n; q += step) {
          const k0 = q / n, x = fa[0] + (fb[0] - fa[0]) * k0, y = fa[1] + (fb[1] - fa[1]) * k0 - zz;
          const lit = night && hsh(b.i0 * 3 + q * 7 + side, b.j0 + r * 5) < (glassy ? 0.5 : 0.58);
          g.fillStyle = lit ? (hsh(q, r) < 0.2 ? '#bfe0ff' : '#ffd890') : night ? 'rgba(10,12,18,0.9)' : glassy ? (side ? 'rgba(60,90,120,0.55)' : 'rgba(110,150,180,0.6)') : 'rgba(60,70,84,0.45)';
          g.fillRect(Math.round(x), Math.round(y - 3), glassy || lit ? 2 : 1.6, glassy ? 3.4 : 2.8);
        }
      }
    }
    if (own(b)) { // 내가 선 이 건물: 지붕을 금빛으로
      const t0 = Q(b.i0, b.j0, hh), t1 = Q(b.i0 + b.w, b.j0, hh), t2 = Q(b.i0 + b.w, b.j0 + b.d, hh), t3 = Q(b.i0, b.j0 + b.d, hh);
      g.strokeStyle = '#f2c84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(t0[0], t0[1]); g.lineTo(t1[0], t1[1]); g.lineTo(t2[0], t2[1]); g.lineTo(t3[0], t3[1]); g.closePath(); g.stroke();
    }
    const tc = P(b.i0 + b.w / 2, b.j0 + b.d / 2, hh);
    bsp.push({ c, x: mx, y: my, key: b.i0 + b.w / 2 + b.j0 + b.d / 2, own: own(b), top: tc });
  }
  bsp.sort((a, b) => a.key - b.key);

  // 3) 움직이는 것들
  const walkAt = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); return i >= 0 && j >= 0 && i < z.W && j < z.H && WALKISH.has(z.tiles[j * z.W + i]); };
  const ppl = o.crowd.ppl.filter((p) => p.x >= i0 && p.x <= i1 && p.y >= j0 && p.y <= j1).map((p) => { const a = Math.random() * Math.PI * 2; return { ...p, vx: Math.cos(a), vy: Math.sin(a), t: Math.random() * 4 }; });
  const cars = o.crowd.cars.filter((c) => c.y >= j0 && c.y <= j1).map((c) => ({ ...c, v: 2.6 + Math.random() * 1.8 }));
  const boss = o.crowd.boss.filter((b) => b.x >= i0 && b.x <= i1 && b.y >= j0 && b.y <= j1);
  let peers: Peer[] = [];

  // 4) 창
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu city-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close" type="button">✕</button></div><div class="city-wrap"><canvas class="city-view"></canvas></div><p class="city-say"></p><p class="city-hint"></p>`;
  el.querySelector('.menu-head b')!.textContent = `${L.viewTitle} · ${o.roofName}`;
  el.querySelector('.city-hint')!.textContent = L.viewHint;
  const say = el.querySelector('.city-say') as HTMLElement;
  const cv = el.querySelector('.city-view') as HTMLCanvasElement;
  const cssW = Math.min(600, innerWidth - 36), cssH = Math.round(Math.min(cssW * 0.6, innerHeight * 0.52)), dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr); cv.style.width = `${cssW}px`; cv.style.height = `${cssH}px`;
  let alive = true;
  const close = () => { if (!alive) return; alive = false; el.remove(); o.onClose?.(); };
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = close;
  // 처음 보는 곳: 이 건물 앞 길 (조금 앞쪽 — 아래를 내려다보니)
  const ZOOM = 1.45;
  // 처음 보는 곳: 이 건물과 가장 가까운 움직임(차 · 걷는 사람) 사이 — 없으면 건물 앞
  const near = [...o.crowd.cars.map((c) => [c.x, c.y]), ...o.crowd.ppl.filter((p) => p.moving).map((p) => [p.x, p.y])].filter(([x, y]) => Math.hypot(x - ci, y - cj) < 26).sort((a, b) => Math.hypot(a[0] - ci, a[1] - cj) - Math.hypot(b[0] - ci, b[1] - cj))[0];
  const [fx0, fy0] = near ? P((ci + near[0]) / 2, (cj + near[1]) / 2) : P(ci + 1.5, cj + 1.5);
  let camX = fx0, camY = fy0;
  const clampCam = () => { const hw = cv.width / dpr / ZOOM / 2, hh = cv.height / dpr / ZOOM / 2; camX = Math.max(hw, Math.min(WW - hw, camX)); camY = Math.max(hh, Math.min(HH - hh, camY)); };
  clampCam();
  let drag: { x: number; y: number; cx: number; cy: number } | null = null;
  cv.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, cx: camX, cy: camY }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = (e) => { if (!drag) return; camX = drag.cx - (e.clientX - drag.x) / ZOOM; camY = drag.cy - (e.clientY - drag.y) / ZOOM; clampCam(); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  const refresh = async () => {
    const ps = await o.peek(o.zoneId).catch(() => []);
    if (!alive) return;
    const old = new Map(peers.map((p) => [p.id, p]));
    peers = ps.map((p) => { const q = old.get(p.id); return { ...p, x: q ? q.x : p.pos.x, y: q ? q.y : p.pos.y }; });
    say.textContent = peers.length ? L.viewSome.replace('{n}', String(peers.length)) : L.viewNobody;
  };
  say.textContent = L.viewLooking;
  void refresh();
  const poll = window.setInterval(() => { if (!alive) { window.clearInterval(poll); return; } void refresh(); }, 5000);

  const g = cv.getContext('2d')!;
  // 렌즈 가장자리 어둠: 두 원을 합친 모양의 테두리에서 잰 깊이로 (한 번만 그린다 — 겹친 가운데 위아래로 밝은 쐐기가 지던 것)
  const r = Math.min(cv.height * 0.48, cv.width * 0.29), c1 = [cv.width * 0.5 - r * 0.72, cv.height / 2], c2 = [cv.width * 0.5 + r * 0.72, cv.height / 2];
  const vig = document.createElement('canvas'); { const q = 2, vw = Math.ceil(cv.width / q), vh = Math.ceil(cv.height / q); vig.width = vw; vig.height = vh; const vg = vig.getContext('2d')!, im = vg.createImageData(vw, vh);
    for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) { const px = x * q, py = y * q, dep = Math.max(r - Math.hypot(px - c1[0], py - c1[1]), r - Math.hypot(px - c2[0], py - c2[1])); const k = dep <= 0 ? 1 : Math.max(0, 1 - dep / (r * 0.34)); im.data[(y * vw + x) * 4 + 3] = Math.round(255 * (dep <= 0 ? 1 : 0.72 * k * k)); }
    vg.putImageData(im, 0, 0); }
  let last = performance.now(), T = 0;
  const frame = (now: number) => {
    if (!alive || !el.isConnected) { alive = false; window.clearInterval(poll); return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now; T += dt;
    // 움직임: 행인은 걸을 수 있는 칸 안에서 천천히 · 차는 제 차로를 따라 (끝에 닿으면 처음으로) · 유저는 가는 곳으로
    for (const p of ppl) {
      if (!p.moving) continue;
      p.t -= dt;
      if (p.t <= 0) { const a = Math.random() * Math.PI * 2; p.vx = Math.cos(a); p.vy = Math.sin(a); p.t = 2 + Math.random() * 4; }
      const nx = p.x + p.vx * dt * 0.9, ny = p.y + p.vy * dt * 0.9;
      if (walkAt(nx, ny)) { p.x = nx; p.y = ny; } else p.t = 0;
    }
    for (const c of cars) { c.x += c.d * c.v * dt; if (c.d > 0 && c.x > c.i1) c.x = c.i0; if (c.d < 0 && c.x < c.i0) c.x = c.i1; }
    for (const p of peers) if (p.pos.t) { const [tx, ty] = p.pos.t, d = Math.hypot(tx - p.x, ty - p.y); if (d > 0.05) { const v = Math.min(d, (p.pos.v ?? 2.2) * dt); p.x += ((tx - p.x) / d) * v; p.y += ((ty - p.y) / d) * v; } }

    const S = dpr * ZOOM, W = cv.width, H = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
    // 쌍안경: 두 원 (가운데가 겹친다)
    g.save();
    g.beginPath(); g.arc(c1[0], c1[1], r, 0, Math.PI * 2); g.arc(c2[0], c2[1], r, 0, Math.PI * 2); g.clip('nonzero');
    g.setTransform(S, 0, 0, S, W / 2 - camX * S, H / 2 - camY * S);
    g.drawImage(ground, 0, 0);
    // 깊이 순서: 건물 · 사람 · 차 · 유저 · 보스
    type D = { k: number; f: () => void };
    const ds: D[] = bsp.map((b) => ({ k: b.key, f: () => { if (b.own) g.globalAlpha = 0.42; g.drawImage(b.c, b.x, b.y); g.globalAlpha = 1; } }));
    for (const p of ppl) ds.push({ k: p.x + p.y, f: () => { const [x, y] = P(p.x, p.y), sw = p.moving && Math.sin(T * 9 + p.x * 3) > 0 ? 1 : 0; g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 1.5, y - 0.5, 3, 1); g.fillStyle = night ? '#1a1a20' : '#3a3a44'; g.fillRect(x - 1, y - 1.5, 0.8, 1.5 - sw * 0.5); g.fillRect(x + 0.2, y - 1.5, 0.8, 1 + sw * 0.5); g.fillStyle = night ? hex(p.c, -0.12) : p.c; g.fillRect(x - 1.3, y - 4.6, 2.6, 3.2); g.fillStyle = night ? '#a8907a' : '#d8b08c'; g.fillRect(x - 0.9, y - 6.6, 1.8, 1.8); } });
    for (const c of cars) ds.push({ k: c.x + c.y, f: () => {
      const [x, y] = P(c.x, c.y), sx = c.d > 0 ? 1 : -1;
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x, y + 1, 6, 2.4, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.taxi ? '#f0c020' : ['#e8e8ec', '#2a2c34', '#8a1e22', '#3a5a8a', '#a8acb4'][Math.floor(hsh(c.i0, c.y) * 5)];
      g.beginPath(); g.moveTo(x - 6 * sx, y - 3); g.lineTo(x + 6 * sx, y + 3); g.lineTo(x + 6 * sx, y - 0.6); g.lineTo(x - 6 * sx, y - 6.6); g.closePath(); g.fill();
      g.fillStyle = 'rgba(20,30,44,0.7)'; g.fillRect(x - 1.5, y - 4, 3, 1.6);
      if (night) { const hx = x + 5 * sx, hy = y + 1; const rg = g.createRadialGradient(hx, hy, 0, hx, hy, 9); rg.addColorStop(0, 'rgba(255,240,200,0.55)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = rg; g.fillRect(hx - 9, hy - 6, 18, 12); g.fillStyle = '#ff3a2a'; g.fillRect(x - 5 * sx - 0.5, y - 3, 1.2, 1.2); }
    } });
    for (const p of peers) ds.push({ k: p.x + p.y, f: () => {
      const [x, y] = P(p.x, p.y), cols = p.info.look?.cols ?? {};
      const pulse = 0.5 + 0.5 * Math.sin(T * 3);
      g.strokeStyle = `rgba(255,236,170,${0.45 + pulse * 0.4})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 5 + pulse, 2.2 + pulse * 0.4, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = cols[4] ?? '#3a3a44'; g.fillRect(x - 1.4, y - 3, 1.1, 3); g.fillRect(x + 0.3, y - 3, 1.1, 3);
      g.fillStyle = cols[3] ?? '#c8c0b0'; g.fillRect(x - 1.8, y - 6.5, 3.6, 3.6);
      g.fillStyle = cols[1] ?? '#e0b48c'; g.beginPath(); g.arc(x, y - 8, 1.4, 0, Math.PI * 2); g.fill();
      const nm = p.info.nick || p.info.name || '';
      if (nm) { g.font = '700 7.5px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.2; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(nm, x, y - 11.5); g.fillStyle = '#fff3cc'; g.fillText(nm, x, y - 11.5); }
    } });
    for (const b of boss) ds.push({ k: b.x + b.y, f: () => {
      const [x, y] = P(b.x, b.y), pulse = 0.5 + 0.5 * Math.sin(T * 4);
      g.strokeStyle = `rgba(255,70,50,${0.5 + pulse * 0.5})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, 7 + pulse * 2, 3 + pulse, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#2a0e0c'; g.fillRect(x - 2.4, y - 8, 4.8, 8); g.fillStyle = '#c8281e'; g.fillRect(x - 2.4, y - 8, 4.8, 2);
      g.font = '800 7.5px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = 'rgba(0,0,0,0.8)'; g.strokeText(L.viewBoss, x, y - 11); g.fillStyle = '#ff9a80'; g.fillText(L.viewBoss, x, y - 11);
    } });
    ds.sort((a, b) => a.k - b.k);
    for (const d of ds) d.f();
    const me = bsp.find((b) => b.own);
    if (me) { g.font = '800 8px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(L.viewYou, me.top[0], me.top[1] - 4); g.fillStyle = '#f2c84a'; g.fillText(L.viewYou, me.top[0], me.top[1] - 4); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // 높이의 공기: 아래로 갈수록 옅은 안개 · 해 질 녘 · 밤의 남빛
    const hz = g.createLinearGradient(0, 0, 0, H); hz.addColorStop(0, night ? 'rgba(40,40,90,0.16)' : dusk ? 'rgba(255,170,110,0.14)' : 'rgba(220,232,244,0.03)'); hz.addColorStop(1, night ? 'rgba(255,150,70,0.1)' : 'rgba(220,232,244,0.08)'); g.fillStyle = hz; g.fillRect(0, 0, W, H);
    g.restore();
    g.drawImage(vig, 0, 0, W, H);
    // 고무 눈받이 테두리 (겹친 안쪽 호는 그리지 않는다)
    for (const [a, b] of [[c1, c2], [c2, c1]]) {
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(b[0], b[1], r, 0, Math.PI * 2); g.clip('evenodd');
      g.lineWidth = 7 * dpr; g.strokeStyle = '#141416'; g.beginPath(); g.arc(a[0], a[1], r + 2 * dpr, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 1.2 * dpr; g.strokeStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.arc(a[0], a[1], r - 1 * dpr, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
      g.restore();
    }
    requestAnimationFrame(frame);
  };
  document.body.appendChild(el);
  requestAnimationFrame(frame);
  return { close };
}
