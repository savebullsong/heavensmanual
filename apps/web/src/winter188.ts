/**
 * 188차 겨울 나목: 사계절 도시(서울 · 뉴욕 · 파리)는 겨울(11월 하순 ~ 3월 중순)에 거리 나무의 잎이 진다.
 * 그림 칸의 크기 · 닻(발밑)은 여름 나무와 같게 — 가려짐(뒤에 선 사람 비치기) 계산이 그대로 맞는다.
 *  · 서울 · 뉴욕: 짙은 갈색 가지 · 눈 오는 철이면 위로 향한 가지에 쌓인 눈
 *  · 파리 샹젤리제 플라타너스: 얼룩덜룩한 밝은 껍질(위장 무늬) · 가지치기한 혹 · 12월 ~ 1월 초엔 가지마다 붉은빛 · 흰빛 작은 전구
 */
import { seasonDate } from './clock.ts';

export interface BareOpts { snow: boolean; lights: boolean; plane: boolean }

export function bareTreeCanvas(w: number, h: number, ax: number, ay: number, seed: number, o: BareOpts): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(8, Math.round(w)); c.height = Math.max(8, Math.round(h));
  const g = c.getContext('2d')!;
  let s = (seed * 2654435761 + 1013904223) >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const bx = ax * c.width, by = ay * c.height;
  // 발밑 그늘 (겨울 볕은 낮고 옅다)
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.ellipse(bx, by - 1, c.width * 0.16, c.width * 0.06, 0, 0, Math.PI * 2); g.fill();
  const dark = o.plane ? '#6e6352' : '#463a30', mid = o.plane ? '#9a8e76' : '#5e5044', tip = o.plane ? '#8a7f6a' : '#6e6050';
  const segs: { x0: number; y0: number; x1: number; y1: number; wd: number; dep: number; whip?: boolean }[] = [];
  // 가지는 둥근 수관(타원) 안에서만 자란다 — 칸 가장자리에서 잘려 네모난 윤곽이 생기지 않게 (닿으면 거기서 짧게 멈춘다)
  const ccx = bx, ccy = by - c.height * (o.plane ? 0.6 : 0.58), crx = c.width * 0.47, cry = c.height * (o.plane ? 0.38 : 0.4);
  const inside = (x: number, y: number) => ((x - ccx) / crx) ** 2 + ((y - ccy) / cry) ** 2 <= 1 || (y > ccy && Math.abs(x - ccx) < crx * 0.8);
  const fit = (x: number, y: number, ang: number, len: number) => { let L = len; while (L > 1.5 && !inside(x + Math.cos(ang) * L, y + Math.sin(ang) * L)) L *= 0.8; return L; };
  const maxDep = o.plane ? 3 : 6;
  const grow = (x: number, y: number, ang: number, len: number, wd: number, dep: number) => {
    const L = fit(x, y, ang, len), x1 = x + Math.cos(ang) * L, y1 = y + Math.sin(ang) * L;
    segs.push({ x0: x, y0: y, x1, y1, wd, dep });
    const cut = L < len * 0.75; // 수관 끝에 닿았다
    if (o.plane && (dep >= maxDep || cut)) { // 플라타너스 가지치기: 혹에서 가는 햇가지가 위로 몇 가닥
      const n = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) { const a2 = -Math.PI / 2 + (k - (n - 1) / 2) * 0.28 + (rnd() - 0.5) * 0.2, l2 = fit(x1, y1, a2, c.height * (0.06 + rnd() * 0.06)); segs.push({ x0: x1, y0: y1, x1: x1 + Math.cos(a2) * l2, y1: y1 + Math.sin(a2) * l2, wd: 0.8, dep: dep + 1, whip: true }); }
      return;
    }
    if (dep >= maxDep || L < 2.5 || cut) { // 잔가지 두셋
      for (let k = 0; k < 2 + (rnd() < 0.5 ? 1 : 0); k++) { const a2 = ang + (rnd() - 0.5) * 1.3, l2 = fit(x1, y1, a2, 2 + rnd() * 4); segs.push({ x0: x1, y0: y1, x1: x1 + Math.cos(a2) * l2, y1: y1 + Math.sin(a2) * l2, wd: 0.6, dep: dep + 1 }); }
      return;
    }
    const kids = dep === 0 ? (o.plane ? 4 : 3) : rnd() < 0.35 ? 3 : 2;
    for (let k = 0; k < kids; k++) {
      const spread = (o.plane ? 0.62 : 0.46) + rnd() * 0.32;
      const a = ang + (k - (kids - 1) / 2) * spread + (rnd() - 0.5) * 0.35;
      const lim = o.plane ? 0.55 : 0.2; // 플라타너스 굵은 가지는 비스듬히 위로
      grow(x1, y1, Math.max(-Math.PI + lim, Math.min(-lim, a)), len * (0.62 + rnd() * 0.18), Math.max(0.6, wd * (0.6 + rnd() * 0.1)), dep + 1);
    }
  };
  const trunkH = c.height * (o.plane ? 0.42 : 0.3);
  grow(bx, by - 2, -Math.PI / 2 + (rnd() - 0.5) * 0.1, trunkH, Math.max(3, c.width * (o.plane ? 0.075 : 0.065)), 0);
  g.lineCap = 'round';
  for (const q of segs) {
    g.strokeStyle = q.whip ? (o.plane ? '#8a7a62' : tip) : q.dep === 0 ? dark : q.dep <= 2 ? mid : tip;
    g.globalAlpha = q.whip || q.dep >= 5 ? 0.8 : 1;
    g.lineWidth = q.wd; g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x1, q.y1); g.stroke();
  }
  g.globalAlpha = 1;
  // 줄기의 빛 받는 쪽 · 파리 플라타너스의 얼룩 껍질
  const t0 = segs[0];
  if (t0) {
    g.strokeStyle = o.plane ? 'rgba(214,204,178,0.85)' : 'rgba(120,104,88,0.7)'; g.lineWidth = Math.max(1, t0.wd * 0.3);
    g.beginPath(); g.moveTo(t0.x0 - t0.wd * 0.25, t0.y0); g.lineTo(t0.x1 - t0.wd * 0.2, t0.y1); g.stroke();
    if (o.plane) for (let k = 0; k < 9; k++) { const u = rnd(), px = t0.x0 + (t0.x1 - t0.x0) * u + (rnd() - 0.5) * t0.wd * 0.6, py = t0.y0 + (t0.y1 - t0.y0) * u; g.fillStyle = k % 2 ? 'rgba(196,186,150,0.9)' : 'rgba(120,110,84,0.8)'; g.beginPath(); g.ellipse(px, py, 1.6 + rnd() * 1.4, 1 + rnd(), 0, 0, Math.PI * 2); g.fill(); }
    if (o.plane) for (const q of segs) if (q.dep === 3 && rnd() < 0.6) { g.fillStyle = '#7e7360'; g.beginPath(); g.arc(q.x1, q.y1, Math.max(1.2, q.wd * 0.9), 0, Math.PI * 2); g.fill(); } // 가지치기 혹
  }
  // 쌓인 눈: 비스듬히 누운 굵은 가지 위
  if (o.snow) {
    g.strokeStyle = 'rgba(246,248,252,0.95)';
    for (const q of segs) {
      if (q.dep > 4 || q.dep === 0) continue;
      const slope = Math.abs(q.y1 - q.y0) / Math.max(1, Math.abs(q.x1 - q.x0));
      if (slope > 1.6) continue;
      g.lineWidth = Math.max(1, q.wd * 0.55); g.beginPath(); g.moveTo(q.x0, q.y0 - q.wd * 0.45); g.lineTo(q.x1, q.y1 - q.wd * 0.45); g.stroke();
    }
    g.fillStyle = 'rgba(244,246,250,0.9)'; g.beginPath(); g.ellipse(bx, by - 1, c.width * 0.12, c.width * 0.04, 0, 0, Math.PI * 2); g.fill(); // 밑동의 눈
  }
  // 12월 샹젤리제: 가지를 따라 감은 작은 전구
  if (o.lights) {
    for (const q of segs) {
      if (q.dep < 1) continue;
      const len = Math.hypot(q.x1 - q.x0, q.y1 - q.y0), n = Math.max(1, Math.round(len / (q.whip ? 5 : 3.5)));
      for (let k = 0; k < n; k++) {
        const u = (k + 0.3 + rnd() * 0.4) / n, px = q.x0 + (q.x1 - q.x0) * u + (rnd() - 0.5) * 1.4, py = q.y0 + (q.y1 - q.y0) * u + (rnd() - 0.5) * 1.4;
        g.fillStyle = 'rgba(255,196,120,0.22)'; g.beginPath(); g.arc(px, py, 2.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = rnd() < 0.3 ? '#ff6a5a' : '#fff2cc'; g.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
    }
  }
  return c;
}

/** 지금 그 도시가 잎 진 철인가 (기기 날짜 · 개발 중엔 ?month=) */
export function bareSeason(city: string | undefined, devMonth = 0): { bare: boolean; lights: boolean } {
  if (city !== 'seoul' && city !== 'nyc' && city !== 'paris') return { bare: false, lights: false };
  const sd = seasonDate(), m = devMonth || sd.m, d = devMonth ? 15 : sd.d; // 198차: 게임 달력
  const bare = m === 12 || m <= 2 || (m === 11 && d >= 20) || (m === 3 && d <= 15);
  return { bare, lights: bare && city === 'paris' && (m === 12 || (m === 11 && d >= 20) || (m === 1 && d <= 8)) };
}

/**
 * 189차 가을 단풍 (10월 10일 ~ 11월 19일): 여름 나무 그림의 잎(초록 픽셀)만 그 도시의 단풍 색으로 바꾼다 — 줄기 · 그늘은 그대로.
 *  · 서울: 은행나무 노랑 · 느티나무 주황갈색 · 단풍나무 빨강
 *  · 뉴욕: 주엽나무 노랑 · 참나무 갈색 (190차: 빨강 · 주황을 빼고 차분하게)
 *  · 파리 플라타너스: 누런 갈색 (그루마다 조금씩 다르게)
 * 11월이면 잎이 성글어지고(군데군데 빈다) 발밑에 떨어진 잎이 쌓인다
 */
const AUTUMN: Record<string, [string, string, string][]> = {
  seoul: [['#8a6a10', '#e0b020', '#ffe070'], ['#7a3a14', '#c8702a', '#f0a050'], ['#6a1414', '#c0302a', '#f06048']],
  nyc: [['#7a6418', '#c4a038', '#e8cc72'], ['#6e5a1a', '#b09434', '#d8c070'], ['#5a3c18', '#94682e', '#c49a5a'], ['#4e3416', '#86602c', '#b48c52']], // 190차: 차분하게 — 주엽나무 노랑 둘 · 참나무 갈색 둘 (빨강 뺌)
  paris: [['#6a5018', '#b88a30', '#e0c070'], ['#5e4416', '#a87a2a', '#d8b060'], ['#6e5a20', '#c09a3a', '#e8cc78']],
};
const hexRgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

export function autumnTreeCanvas(src: CanvasImageSource, fx: number, fy: number, fw: number, fh: number, ax: number, ay: number, city: string, v: number, thin: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(fw)); c.height = Math.max(1, Math.round(fh));
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(src, fx, fy, fw, fh, 0, 0, fw, fh);
  const set = AUTUMN[city] ?? AUTUMN.nyc, pal = set[v % set.length].map(hexRgb); // 190차: 도시마다 색 수가 다르다
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  let s = (v * 2654435761 + 7) >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let k = 0; k < d.length; k += 4) {
    if (d[k + 3] < 8) continue;
    const r = d[k], gg = d[k + 1], b = d[k + 2];
    if (!(gg > r * 1.04 && gg >= b)) continue; // 잎 (초록빛) 만
    if (thin > 0 && rnd() < thin) { d[k + 3] = 0; continue; } // 성근 잎
    const L = Math.min(1, (0.3 * r + 0.59 * gg + 0.11 * b) / 200);
    const [a0, a1] = L < 0.5 ? [pal[0], pal[1]] : [pal[1], pal[2]], t = L < 0.5 ? L / 0.5 : (L - 0.5) / 0.5;
    d[k] = a0[0] + (a1[0] - a0[0]) * t; d[k + 1] = a0[1] + (a1[1] - a0[1]) * t; d[k + 2] = a0[2] + (a1[2] - a0[2]) * t;
  }
  g.putImageData(im, 0, 0);
  // 발밑의 떨어진 잎
  const bx = ax * c.width, by = ay * c.height, n = Math.round(10 + thin * 60);
  for (let q = 0; q < n; q++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()), px = bx + Math.cos(a) * rr * c.width * 0.3, py = by - 2 + Math.sin(a) * rr * c.width * 0.1;
    const col = pal[1 + (rnd() < 0.4 ? 1 : 0)];
    g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.9)`; g.fillRect(Math.round(px), Math.round(py), 2, 1);
  }
  return c;
}

/** 그 도시 나무의 철: 잎 진 철 · 단풍 철 · 그 밖 (사계절 도시만) — thin: 11월 단풍은 잎이 성글다 */
export function leafSeason(city: string | undefined, devMonth = 0): { kind: 'bare' | 'autumn' | ''; thin: number; lights: boolean } {
  const b = bareSeason(city, devMonth);
  if (b.bare) return { kind: 'bare', thin: 0, lights: b.lights };
  if (city !== 'seoul' && city !== 'nyc' && city !== 'paris') return { kind: '', thin: 0, lights: false };
  const sd = seasonDate(), m = devMonth || sd.m, d = devMonth ? 15 : sd.d;
  if ((m === 10 && d >= 10) || m === 11) return { kind: 'autumn', thin: m === 11 ? 0.28 : 0, lights: false };
  return { kind: '', thin: 0, lights: false };
}
