/**
 * 319차 휴대전화: 앱 그림 · 바탕 화면 · 집 도면(건물관리) · CENTRAUM 표지 · 카메라 필름.
 * 그림은 모두 SVG · 캔버스로 그린다 (그림 파일 없음). 말과 상태는 main.ts가 넣는다
 */
import { hutFixed, furnByKey, furnRects, HUT_W, HUT_H, SHOP_W, SHOP_H, type HomeLayout, type Place } from './home.ts';

export type PhoneView = 'home' | 'call' | 'text' | 'memo' | 'people' | 'cam' | 'bld' | 'guild' | 'bond';
export type PhoneApp = 'memo' | 'people' | 'cam' | 'bld' | 'guild' | 'bond';
export const PHONE_APPS: PhoneApp[] = ['memo', 'people', 'cam', 'bld', 'guild', 'bond'];

/** 334차 방전된 휴대전화: 까맣게 꺼진 화면에 붉은 빈 배터리 */
export const PHONE_OFF_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6.2" y="2.6" width="11.6" height="18.8" rx="2.6" fill="#080706" stroke="#857a6e" stroke-width="1.7"/><path d="M9.5 4.9l3.4 5.2M8.3 7.4l2.2 3.2" stroke="#fff" stroke-width=".7" opacity=".16"/><rect x="8.7" y="10.4" width="5.6" height="3.7" rx=".8" fill="none" stroke="#ff5a3c" stroke-width="1.15"/><path d="M15.4 11.5v1.5" stroke="#ff5a3c" stroke-width="1.3" stroke-linecap="round"/><path d="M10.1 11.6v1.3" stroke="#ff5a3c" stroke-width="1.1"/><circle cx="12" cy="18.7" r=".9" fill="#4a423a"/></svg>';
/** 334차 충전 중 번개 */
export const BOLT_SVG = '<svg viewBox="0 0 10 14" width="9" height="12" aria-hidden="true"><path d="M6.2.6L.9 8h3.2l-1 5.4L9 5.6H5.6z" fill="#ffd84a" stroke="#2a1a06" stroke-width="1" stroke-linejoin="round"/></svg>';
export const PHONE_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6.2" y="2.6" width="11.6" height="18.8" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.2 5.2h3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9 8h6v8.2H9z" fill="currentColor" opacity=".22"/><circle cx="12" cy="18.7" r="1" fill="currentColor"/></svg>';
export const MAIL_SVG = '<svg viewBox="0 0 14 11" width="14" height="11" aria-hidden="true"><path d="M1.6.5h10.8A1.1 1.1 0 0 1 13.5 1.6v7.8a1.1 1.1 0 0 1-1.1 1.1H1.6A1.1 1.1 0 0 1 .5 9.4V1.6A1.1 1.1 0 0 1 1.6.5z" fill="#f4ead0" stroke="#2a1c10" stroke-width="1"/><path d="M1.3 1.6 7 6.2l5.7-4.6" fill="none" stroke="#c0392b" stroke-width="1.3" stroke-linejoin="round"/></svg>';
export const HOME_ICO = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M11.3 3.3a1 1 0 0 1 1.4 0l8 7.4a1 1 0 0 1-.7 1.8H19v7a1.4 1.4 0 0 1-1.4 1.4h-3.1v-5.4h-5v5.4H6.4A1.4 1.4 0 0 1 5 19.500v-7H4a1 1 0 0 1-.7-1.800z"/></svg>';

/** CENTRAUM 표지 — 가운데 점과 바깥 고리 (사무실 벽의 그것과 같은 모양) */
export const CENTRAUM_MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.1" fill="currentColor"/><path d="M12 2.8v4.4M12 16.8v4.400M2.8 12h4.400M16.8 12h4.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
export function centraumLogo(): HTMLElement {
  const s = document.createElement('span'); s.className = 'ctm-logo'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'CENTRAUM');
  s.innerHTML = `${CENTRAUM_MARK}<em>CENTRAUM</em>`;
  return s;
}

const ICONS: Record<PhoneApp, string> = {
  people: '<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#e9dcc0"/><path d="M0 14h60M0 24h60M0 34h60M0 44h60M0 54h60" stroke="#a9c0d4" stroke-width="1"/><path d="M10 0v60" stroke="#d88a86" stroke-width="1.2"/><g transform="rotate(-6 33 30)"><rect x="18" y="10" width="30" height="37" fill="#fffdf6" stroke="#b9a988" stroke-width=".8"/><rect x="21" y="13" width="24" height="24" fill="#5d6b78"/><circle cx="33" cy="22.500" r="5.200" fill="#e8c9a8"/><path d="M23.500 37c.8-6 4.600-8.600 9.500-8.600s8.700 2.600 9.500 8.600z" fill="#2d3a46"/><path d="M24 42.500c3-1.800 5 1.200 8-.2s5-1.400 9 .2" fill="none" stroke="#3a4a8a" stroke-width="1.300" stroke-linecap="round"/></g><rect x="27" y="5" width="14" height="7" transform="rotate(-9 34 8)" fill="#f0dc9a" opacity=".85"/></svg>',
  memo: '<svg viewBox="0 0 60 60"><defs><linearGradient id="pa-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3da"/><stop offset="1" stop-color="#eadfb8"/></linearGradient></defs><rect width="60" height="60" fill="url(#pa-m)"/><rect width="60" height="15" fill="#d59a2c"/><path d="M0 15h60" stroke="#a8741a" stroke-width="1.2"/><g fill="#fbf3da"><circle cx="12" cy="8" r="1.8"/><circle cx="24" cy="8" r="1.8"/><circle cx="36" cy="8" r="1.8"/><circle cx="48" cy="8" r="1.8"/></g><g stroke="#b9ab84" stroke-width="2" stroke-linecap="round"><path d="M12 25h36M12 34h29M12 43h20"/></g><path d="M36 48.5 47 37.500l4 4L40 52.500l-5.2 1.300z" fill="#3a3a44"/><path d="m47 37.5 4 4" stroke="#e8b84a" stroke-width="2.4"/></svg>',
  cam: '<svg viewBox="0 0 60 60"><defs><linearGradient id="pa-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6068"/><stop offset="1" stop-color="#23262b"/></linearGradient><radialGradient id="pa-l" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#9fd0ff"/><stop offset=".4" stop-color="#2e5f98"/><stop offset="1" stop-color="#0a1220"/></radialGradient></defs><rect width="60" height="60" fill="url(#pa-c)"/><path d="M9 21a4 4 0 0 1 4-4h7l3.5-5h13l3.5 5h7a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z" fill="#e9ebee"/><circle cx="30" cy="31.5" r="11.5" fill="#2a2e35"/><circle cx="30" cy="31.5" r="8.6" fill="url(#pa-l)"/><circle cx="27" cy="28.4" r="2" fill="#fff" opacity=".85"/><circle cx="45" cy="22.5" r="1.9" fill="#e0452a"/></svg>',
  bld: '<svg viewBox="0 0 60 60"><defs><linearGradient id="pa-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26335c"/><stop offset="1" stop-color="#101830"/></linearGradient></defs><rect width="60" height="60" fill="url(#pa-b)"/><g fill="none" stroke="#e8d08a" stroke-width="3"><circle cx="30" cy="30" r="17"/><path d="M30 13v8M30 39v8M13 30h8M39 30h8" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="30" cy="30" r="5.6" fill="#e8d08a"/></svg>',
  guild: '<svg viewBox="0 0 60 60"><defs><linearGradient id="pa-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5352a"/><stop offset="1" stop-color="#4a0f10"/></linearGradient></defs><rect width="60" height="60" fill="url(#pa-g)"/><g fill="none" stroke="#f3d9a6" stroke-width="4" stroke-linecap="round"><path d="M25.5 37.5 20 43a7.4 7.4 0 0 1-10.5-10.500l7-7A7.4 7.4 0 0 1 26 25"/><path d="M34.5 22.5 40 17a7.4 7.4 0 0 1 10.5 10.500l-7 7a7.4 7.4 0 0 1-9.5.5"/></g><g stroke="#ffb14a" stroke-width="2.6" stroke-linecap="round"><path d="M29 19.5 27.5 13M37 40l1.5 6.500M22 30.500l-0 0M31.5 30l4 4M28.5 30l-4-4"/></g></svg>',
  bond: '<svg viewBox="0 0 60 60"><defs><linearGradient id="pa-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6e4"/><stop offset="1" stop-color="#2b4f86"/></linearGradient></defs><rect width="60" height="60" fill="url(#pa-o)"/><g fill="none" stroke-width="4.2"><circle cx="22.5" cy="26" r="10.5" stroke="#f6fbff"/><circle cx="37.5" cy="26" r="10.5" stroke="#ffe6ad"/><circle cx="30" cy="38" r="10.5" stroke="#cfe6ff"/><path d="M30.9 19.800a10.5 10.5 0 0 1 2 8" stroke="#f6fbff"/></g></svg>',
};
export function appIcon(k: PhoneApp): HTMLElement { const i = document.createElement('i'); i.className = `pa-ico pa-${k}`; i.innerHTML = ICONS[k]; return i; }

/** 바탕 화면 — 세계마다 다르게 (현실: 밤의 도시와 강 · 천국: 구름 위 · 지옥: 불티 날리는 골짜기). 한 번 그린 그림은 남겨 둔다 */
const walls = new Map<string, string>();
export function wallpaper(kind: 'real' | 'heaven' | 'hell'): string {
  const had = walls.get(kind); if (had) return had;
  const W = 330, H = 560, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!; let s = kind.length * 7919; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const sky = g.createLinearGradient(0, 0, 0, H);
  const stops = kind === 'heaven' ? ['#3f6fae', '#8db8de', '#f3dcb6'] : kind === 'hell' ? ['#12060a', '#3c0f12', '#a3381c'] : ['#0a1024', '#25305c', '#b2657a'];
  sky.addColorStop(0, stops[0]); sky.addColorStop(0.55, stops[1]); sky.addColorStop(1, stops[2]); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (kind === 'real') {
    for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.5})`; g.fillRect(rnd() * W, rnd() * H * 0.45, 1, 1); }
    for (const [base, col, lit, n] of [[H * 0.78, '#1a2244', 0.10, 17], [H * 0.84, '#111833', 0.34, 12]] as [number, string, number, number][]) {
      let x = -6; for (let k = 0; k < n && x < W; k++) {
        const w = 16 + rnd() * 26, h = 50 + rnd() * (k % 4 === 1 ? 190 : 90); g.fillStyle = col; g.fillRect(x, base - h, w, h + 40);
        if (k % 5 === 2) { g.fillRect(x + w / 2 - 1, base - h - 18, 2, 18); g.fillStyle = '#e0604a'; g.fillRect(x + w / 2 - 1, base - h - 19, 2, 2); }
        for (let y = base - h + 6; y < base - 4; y += 6) for (let q = x + 3; q < x + w - 3; q += 5) if (rnd() < lit) { g.fillStyle = rnd() < 0.75 ? '#f7d58c' : '#a9d4f2'; g.fillRect(q, y, 2, 2.6); }
        x += w + rnd() * 4;
      }
    }
    const wy = H * 0.84, wt = g.createLinearGradient(0, wy, 0, H); wt.addColorStop(0, '#2b2f58'); wt.addColorStop(1, '#0b0f22'); g.fillStyle = wt; g.fillRect(0, wy, W, H - wy);
    for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(247,213,140,${0.1 + rnd() * 0.3})`; g.fillRect(rnd() * W, wy + rnd() * (H - wy), 4 + rnd() * 16, 1); }
  } else if (kind === 'heaven') {
    const sun = g.createRadialGradient(W * 0.72, H * 0.3, 4, W * 0.72, H * 0.3, 150); sun.addColorStop(0, 'rgba(255,246,214,0.95)'); sun.addColorStop(0.2, 'rgba(255,238,190,0.45)'); sun.addColorStop(1, 'rgba(255,238,190,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
    for (let b = 0; b < 5; b++) { const y = H * (0.5 + b * 0.12); for (let k = 0; k < 15; k++) { const x = rnd() * (W + 80) - 40, r = 20 + rnd() * 34 + b * 5; g.fillStyle = `rgba(255,${250 - b * 5},${246 - b * 12},${0.26 + b * 0.1})`; g.beginPath(); g.ellipse(x, y + rnd() * 22, r * 1.5, r * 0.62, 0, 0, Math.PI * 2); g.fill(); } }
  } else {
    for (const [y0, col, amp] of [[H * 0.6, '#2a0b0d', 60], [H * 0.72, '#190608', 44], [H * 0.86, '#0c0304', 30]] as [number, string, number][]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); let x = 0; g.lineTo(0, y0); while (x < W) { x += 12 + rnd() * 26; g.lineTo(x, y0 - rnd() * amp + (rnd() < 0.4 ? -amp * 0.7 : 0)); } g.lineTo(W, H); g.fill(); }
    for (let k = 0; k < 110; k++) { const y = H * 0.25 + rnd() * H * 0.72, a = 0.25 + rnd() * 0.7; g.fillStyle = `rgba(255,${120 + rnd() * 90 | 0},60,${a})`; const r = rnd() < 0.15 ? 2.4 : 1.3; g.fillRect(rnd() * W, y, r, r); }
  }
  const shade = g.createLinearGradient(0, H * 0.7, 0, H); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = shade; g.fillRect(0, 0, W, H);
  const url = c.toDataURL('image/jpeg', 0.9); walls.set(kind, url); return url;
}

export interface PlanLabels { kitchen: string; bath: string; terrace: string; door: string }
/**
 * 집 도면 (남색 청사진): 바깥벽 · 욕실 칸막이 · 부엌 · 테라스 · 문 · 놓인 가구. px = 그림 너비.
 * mini = 구조를 고르는 작은 그림 (글자와 가구 없이) · shop = 상가의 빈 방
 */
export function drawPlan(cv: HTMLCanvasElement, px: number, o: { lay?: HomeLayout; place?: Place; labels?: PlanLabels; mini?: boolean; shop?: boolean; dim?: boolean }) {
  const W = o.shop ? SHOP_W : HUT_W, H = o.shop ? SHOP_H : HUT_H, pad = o.mini ? 5 : 9, dpr = Math.min(3, devicePixelRatio || 1);
  const C = (px - pad * 2) / (W - 2), hgt = Math.round((H - 2) * C + pad * 2 + (o.mini ? 0 : 7));
  cv.width = Math.round(px * dpr); cv.height = Math.round(hgt * dpr); cv.style.width = `${px}px`; cv.style.height = `${hgt}px`;
  const g = cv.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const X = (i: number) => pad + (i - 1) * C, Y = (j: number) => pad + (j - 1) * C;
  g.fillStyle = '#0f1a36'; g.fillRect(0, 0, px, hgt);
  g.strokeStyle = 'rgba(160,190,240,0.09)'; g.lineWidth = 1;
  g.beginPath(); for (let i = 1; i < W; i++) { g.moveTo(X(i), Y(1)); g.lineTo(X(i), Y(H - 1)); } for (let j = 1; j < H; j++) { g.moveTo(X(1), Y(j)); g.lineTo(X(W - 1), Y(j)); } g.stroke();
  const INK = '#dfe8fb', ink = (w: number, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; };
  const line = (...p: number[]) => { g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); for (let k = 2; k < p.length; k += 2) g.lineTo(X(p[k]), Y(p[k + 1])); g.stroke(); };
  const fx = o.shop ? [] : hutFixed(W, H, o.lay ?? 0), tag = (t: string, x: number, y: number, max: number) => { if (o.mini || !t) return; let f = Math.min(10, C * 0.62); g.font = `600 ${f}px system-ui, sans-serif`; while (f > 6.5 && g.measureText(t).width > max) { f -= 0.5; g.font = `600 ${f}px system-ui, sans-serif`; } g.fillStyle = 'rgba(223,232,251,0.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const lay = o.lay ?? 0, bx = lay === 1 ? 15 : 10, bw = lay === 1 ? 4 : 3, tx = lay === 3 ? 12 : 14;
  if (!o.shop) {
    g.fillStyle = 'rgba(120,190,220,0.17)'; g.fillRect(X(bx), Y(1), bw * C, 4 * C); // 욕실
    g.strokeStyle = 'rgba(150,205,230,0.25)'; g.lineWidth = 0.7; for (let k = 0; k <= bw * 2; k++) { g.beginPath(); g.moveTo(X(bx + k / 2), Y(1)); g.lineTo(X(bx + k / 2), Y(5)); g.stroke(); } for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(X(bx), Y(1 + k / 2)); g.lineTo(X(bx + bw), Y(1 + k / 2)); g.stroke(); }
    if (lay !== 2) { g.fillStyle = 'rgba(214,166,98,0.2)'; g.fillRect(X(tx), Y(8), (19 - tx) * C, 4 * C); g.strokeStyle = 'rgba(232,196,132,0.3)'; for (let k = 0; k <= 12; k++) { g.beginPath(); g.moveTo(X(tx), Y(8 + k / 3)); g.lineTo(X(19), Y(8 + k / 3)); g.stroke(); } }
    g.fillStyle = 'rgba(232,208,138,0.32)'; g.fillRect(X(1), Y(1), 3 * C, C); // 부엌
  }
  // 가구
  if (o.place && !o.mini) {
    const list = Object.entries(o.place).map(([k, a]) => ({ k, a, f: furnByKey(k) })).filter((x) => x.f && x.a).map((x) => furnRects(x.f!, x.a[0], x.a[1], W, H)).flat().sort((a, b) => (a.h <= 2 ? 0 : 1) - (b.h <= 2 ? 0 : 1));
    for (const r of list) {
      if (r.i < 1 || r.j < 1 || r.i + r.w > W - 1 || r.j + r.d > H - 1) continue;
      const x = X(r.i) + 1.2, y = Y(r.j) + 1.2, w = r.w * C - 2.4, h = r.d * C - 2.4, flat = r.h <= 2;
      g.fillStyle = flat ? 'rgba(232,208,138,0.12)' : 'rgba(232,208,138,0.55)'; g.strokeStyle = flat ? 'rgba(232,208,138,0.4)' : '#f0dca0'; g.lineWidth = flat ? 0.8 : 1;
      g.beginPath(); g.roundRect(x, y, w, h, Math.min(2.5, w / 3, h / 3)); g.fill(); if (flat) g.setLineDash([2.5, 2]); g.stroke(); g.setLineDash([]);
    }
  }
  // 벽
  const door = Math.floor(W / 2), T = o.mini ? 2 : 3;
  ink(T); g.lineCap = 'square'; line(door, H - 1, 1, H - 1, 1, 1, W - 1, 1, W - 1, lay !== 2 && !o.shop ? 8 : H - 1); if (o.shop || lay === 2) line(door + 1, H - 1, W - 1, H - 1); else line(door + 1, H - 1, tx, H - 1);
  if (!o.shop) {
    ink(o.mini ? 1.4 : 2);
    if (lay === 1) { line(15, 1, 15, 5, 16, 5); line(17, 5, 19, 5); } else { line(10, 1, 10, 5, 11, 5); line(12, 5, 13, 5, 13, 1); }
    if (lay !== 2) { ink(o.mini ? 1 : 1.4, '#9cc6ea'); const g1 = lay === 3 ? 14 : 16; line(tx, 8, g1, 8); line(17, 8, 19, 8); g.setLineDash([3, 2]); ink(1, 'rgba(232,196,132,0.8)'); line(tx, H - 1, 19, H - 1, 19, 8); g.setLineDash([]); }
  }
  // 문 (열린 문짝과 호)
  ink(o.mini ? 1 : 1.3, '#e8d08a'); g.beginPath(); g.moveTo(X(door), Y(H - 1)); g.lineTo(X(door), Y(H - 2)); g.arc(X(door), Y(H - 1), C, -Math.PI / 2, 0); g.stroke();
  if (o.labels && !o.shop) {
    tag(o.labels.kitchen, X(2.5), Y(1.5) + 1.5, 3 * C - 5); tag(o.labels.bath, X(bx + bw / 2), Y(3), bw * C - 3);
    if (lay !== 2) tag(o.labels.terrace, X((tx + 19) / 2), Y(10), (19 - tx) * C - 4);
  }
  void fx;
  if (o.dim) { g.fillStyle = 'rgba(8,12,26,0.55)'; g.fillRect(0, 0, px, hgt); }
}

/** 카메라 필름 — 이번 접속에서 찍은 것 여덟 장까지 (새로고침하면 비운다 · 파일은 찍을 때 이미 내려받았다) */
export interface Shot { kind: 'photo' | 'video' | 'gif'; url: string; name: string; at: number }
export const camRoll: Shot[] = [];
export function camPush(kind: Shot['kind'], blob: Blob, name: string) { camRoll.unshift({ kind, url: URL.createObjectURL(blob), name, at: Date.now() }); while (camRoll.length > 8) URL.revokeObjectURL(camRoll.pop()!.url); }
