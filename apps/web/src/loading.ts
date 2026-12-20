// 57차: 구역을 옮길 때의 로딩 화면 — 관리자 페이지에서 올린 그림 중 한 장 + 온도계처럼 차오르는 막대 + 그 끝을 나는 우주새 (58차: 로고 같은 밤하늘 실루엣).
// 그림만 바뀌고 로딩 방식(막대 · 새)은 늘 같다. 가로 화면은 가로 그림(1920×1080), 세로 화면은 세로 그림(1080×1920)을 먼저 고르고,
// 그 방향 그림이 없으면 다른 방향 그림을 화면에 맞춰 채운다. 그림이 하나도 없으면 어두운 하늘빛 바탕만.
import { portraitUrl, LOAD_SLOTS, type PortraitSlot } from './portraits.ts';

// 58차: 막대 끝을 나는 우주새 — 사용자 로고 그림처럼 단순하게: 밤하늘을 담은 새의 실루엣(동그란 흰 눈 · 뾰족한 부리),
//   뒤로 길게 흘러 말려 드는 꼬리, 몸 안의 푸른 성운과 반짝이는 별, 꼬리 끝의 가는 깃 선
const BIRD_SVG = (() => {
  let seed = 58011;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const stars: string[] = [];
  for (let k = 0; k < 70; k++) {
    const x = (16 + r() * 176).toFixed(1), y = (20 + r() * 108).toFixed(1), big = r() < 0.16;
    stars.push(`<circle class="zb-st" cx="${x}" cy="${y}" r="${big ? 1.5 : 0.7}" style="animation-delay:${(r() * 2.4).toFixed(2)}s" fill="${r() < 0.2 ? '#ffe7c2' : '#e8f2ff'}"/>`);
  }
  // 로고처럼: 둥근 가슴의 비둘기 몸 · 등 깃은 왼쪽 위로 흩어지고 · 아래로 휘어 내려가 끝이 말리는 긴 꼬리 · 그 사이 빈 굽이
  const body = 'M186 42 C186 56 178 70 162 80 C146 90 126 94 112 96 C92 99 74 106 58 116 C44 125 28 128 20 120 C13 113 18 104 27 106 C34 108 33 116 26 117 C40 122 60 114 76 104 C92 94 104 86 110 76 C100 68 84 62 66 56 C50 51 36 44 22 32 C44 38 66 42 88 43 C112 44 134 43 152 37 C154 25 163 17 174 18 C185 19 190 30 186 42 Z';
  return `<svg viewBox="0 0 210 135" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<radialGradient id="zbSky" cx="0.66" cy="0.38" r="0.8"><stop offset="0" stop-color="#1b3466"/><stop offset="0.5" stop-color="#0b1738"/><stop offset="1" stop-color="#030610"/></radialGradient>
<filter id="zbBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="zbGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="zbClip"><path d="${body}"/></clipPath>
</defs>
<path d="${body}" fill="#6aa6ff" opacity="0.45" filter="url(#zbBlur)"/>
<path d="${body}" fill="url(#zbSky)"/>
<g clip-path="url(#zbClip)">
<ellipse cx="120" cy="66" rx="46" ry="12" fill="#3f86d8" opacity="0.55" filter="url(#zbBlur)" transform="rotate(-8 120 66)"/>
<ellipse cx="70" cy="108" rx="34" ry="7" fill="#5aa0ec" opacity="0.5" filter="url(#zbBlur)" transform="rotate(-28 70 108)"/>
<ellipse cx="60" cy="46" rx="30" ry="6" fill="#4a8ee0" opacity="0.45" filter="url(#zbBlur)" transform="rotate(16 60 46)"/>
<ellipse cx="168" cy="44" rx="14" ry="10" fill="#2e64b0" opacity="0.5" filter="url(#zbBlur)"/>
<g filter="url(#zbGlow)">${stars.join('')}</g>
</g>
<path d="${body}" fill="none" stroke="#9cc4ff" stroke-width="0.9" opacity="0.55"/>
<path d="M185 34 L201 38 L186 42 Z" fill="#04060c" stroke="#9cc4ff" stroke-width="0.6" stroke-opacity="0.4"/>
<circle cx="176" cy="31" r="3.2" fill="#eef4ff"/><circle cx="176.7" cy="30.3" r="1.1" fill="#ffffff"/>
<g fill="none" stroke="#e9dccb" stroke-linecap="round" opacity="0.6" stroke-width="0.8" class="zb-wisp">
<path d="M26 117 C40 126 62 122 80 110"/><path d="M20 122 C34 132 58 130 74 120"/><path d="M22 32 C16 26 10 28 9 34"/><path d="M30 37 C24 30 18 31 17 37"/>
</g>
</svg>`;
})();

let el: HTMLDivElement | null = null;
let fill: HTMLElement | null = null, bird: HTMLElement | null = null;
let shownAt = 0, cur = 0;
/** 185차: 마지막으로 걷은 때 · 그때의 그림 — 곧바로 다시 덮이면(층에 들어선 뒤 렉 덮개 등) 같은 그림을 줌 없이 그대로 (커졌다 작아졌다 하던 것) */
let hiddenAt = -1e9, lastArt: string | null = null;
export const loadingHiddenAt = () => hiddenAt;
let filled: Promise<{ wide: string[]; tall: string[] }> | null = null;
let next: string | null = null;

/** 관리자가 채운 칸들 (한 번만 묻는다) */
function slots() {
  filled ??= Promise.all(LOAD_SLOTS.map(async (s: PortraitSlot) => [s, await portraitUrl(s)] as const)).then((all) => ({
    wide: all.filter(([s, u]) => u && s.startsWith('load-w')).map(([, u]) => u!),
    tall: all.filter(([s, u]) => u && s.startsWith('load-t')).map(([, u]) => u!),
  })).catch(() => ({ wide: [], tall: [] }));
  return filled;
}
/** 다음에 보일 그림을 미리 골라 받아 둔다 (구역 끝에 닿자마자 바로 보이게) */
export async function preloadLoadingArt() {
  const { wide, tall } = await slots();
  const tallScreen = window.innerHeight > window.innerWidth;
  const pool = (tallScreen ? tall : wide).length ? (tallScreen ? tall : wide) : [...wide, ...tall];
  if (!pool.length) { next = null; return; }
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && pick === next) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
  next = pick;
  new Image().src = pick;
}

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
/** 한 장 그리기 (뒤에 숨은 탭은 그리지 않으니 0.1초면 넘어간다) */
const frameOr = () => new Promise<void>((r) => { const t = setTimeout(r, 100); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
/** 185차: 긴 멈칫(0.12초 넘는 한 장) 없이 0.5초가 지나면 가라앉은 것 — 느린 기기의 고른 20장도 통과 · 최대 max 밀리초 */
async function settle(max: number, need = 500, okDt = 120) {
  const t0 = performance.now();
  let last = t0, calm = 0;
  while (performance.now() - t0 < max) {
    await frameOr();
    const now = performance.now(), dt = now - last; last = now;
    calm = dt < okDt ? calm + dt : 0;
    if (calm >= need) return;
    if (el) loadingProgress(Math.min(0.96, cur + 0.01));
  }
}

/** 화면을 덮고 막대를 0에서 시작한다. 덮개가 실제로 그려진 뒤에 돌아온다 (그 다음에 무거운 일을 하면 멈칫이 덮개 아래에 숨는다) */
export async function loadingShow(title: string): Promise<void> {
  loadingDrop();
  const d = document.createElement('div');
  d.className = 'zl';
  const again = performance.now() - hiddenAt < 3000;
  const art = again && lastArt ? lastArt : next;
  lastArt = art;
  if (again) d.classList.add('again');
  d.innerHTML = `<div class="zl-artbg"></div><div class="zl-art"></div><div class="zl-shade"></div>
    <div class="zl-box">
      <div class="zl-name"></div>
      <div class="zl-meter">
        <div class="zl-bulb"><i></i></div>
        <div class="zl-tube"><div class="zl-fill"><i></i></div><div class="zl-ticks"></div><div class="zl-bird">${BIRD_SVG}</div></div>
      </div>
    </div>
    <a class="zl-osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Map data © OpenStreetMap contributors</a>`; // 199차: 지도 출처 — 게임 화면 구석 대신 불러오는 화면(게임 켤 때 · 구역 옮길 때마다)에 (OSMF 출처 표기 지침: 게임은 시작 화면 · 크레딧에 둘 수 있다)
  (d.querySelector('.zl-name') as HTMLElement).textContent = title;
  const artEl = d.querySelector('.zl-art') as HTMLElement;
  // 59차: 그림은 잘리지 않게 통째로(contain) — 남는 자리는 같은 그림을 흐리게 깔아 채운다 (휴대폰에서 가로 그림의 허리만 보이던 것)
  if (art) { artEl.style.backgroundImage = `url("${art}")`; (d.querySelector('.zl-artbg') as HTMLElement).style.backgroundImage = `url("${art}")`; d.classList.add('has-art'); }
  const ticks = d.querySelector('.zl-ticks') as HTMLElement;
  for (let k = 1; k < 10; k++) { const t = document.createElement('b'); t.style.left = `${k * 10}%`; if (k === 5) t.className = 'mid'; ticks.appendChild(t); }
  el = d; fill = d.querySelector('.zl-fill'); bird = d.querySelector('.zl-bird');
  cur = 0; setP(0);
  document.body.appendChild(d);
  shownAt = performance.now();
  await frame();
  d.classList.add('show');
  loadingProgress(0.18);
  await frame(); await frame();
  void preloadLoadingArt(); // 다음 번 그림
}
function setP(p: number) {
  if (!fill || !bird) return;
  fill.style.width = `${(p * 100).toFixed(1)}%`;
  bird.style.left = `${(p * 100).toFixed(1)}%`;
}
/** 0~1. 뒤로는 가지 않는다 */
export function loadingProgress(p: number) {
  if (!el) return;
  cur = Math.max(cur, Math.min(1, p));
  setP(cur);
}
/** 끝까지 채우고 (보인 지 0.7초는 지나게) 걷어 낸다 */
/** 251차: 다음 한 번은 더 오래 · 더 엄격하게 가라앉힌다 (현실 도시: 1.5초 동안 한 장도 50ms를 넘지 않을 때까지, 많아야 12초) */
let strictNext = false, strictFn: (() => boolean) | null = null;
export function loadingStrictOnce() { strictNext = true; }
/** 251차: 덮개를 걷을 때마다 엄격하게 가라앉힐지 (게임이 정한다 — 현실 도시 바깥) */
export function loadingStrictWhen(f: () => boolean) { strictFn = f; }
/** 253차: 걷기 전에 게임이 미리 할 일 (둘레 그리기 · 사람 그림 합치기 · 그래픽 칩에 올리기) — 덮개가 한 번으로 충분하게 */
let warmFn: ((prog: (f: number) => void) => Promise<void> | null) | null = null;
export function loadingWarmWith(f: (prog: (f: number) => void) => Promise<void> | null) { warmFn = f; }
export async function loadingHide(): Promise<void> {
  const d = el;
  if (!d) return;
  { const base = cur; let w: Promise<void> | null = null; try { w = warmFn?.((f) => { if (el === d) loadingProgress(base + (0.96 - base) * Math.max(0, Math.min(1, f))); }) ?? null; } catch { w = null; }
    if (w) { try { await w; } catch { /* 무시 */ } if (el !== d) return; } }
  let strict = strictNext; strictNext = false;
  try { strict ||= !!strictFn?.(); } catch { /* 무시 */ }
  if (strict) await settle(6000, 1500, 50); else await settle(4000); /* 253차: 엄격한 가라앉힘 12초 → 6초 (무거운 일은 걷기 전 미리 하기로 옮겼다) */ // 185차: 화면이 가라앉을 때까지 (그림을 처음 내려받는 멈칫이 덮개 아래에서 지나가게 — 걷자마자 렉 덮개가 다시 뜨던 것)
  if (el !== d) return;
  loadingProgress(1);
  const wait = Math.max(320, 700 - (performance.now() - shownAt));
  await new Promise((r) => setTimeout(r, wait));
  if (el !== d) return;
  d.classList.add('done');
  d.classList.remove('show');
  el = null; fill = null; bird = null;
  hiddenAt = performance.now();
  setTimeout(() => d.remove(), 380);
}
/** 바로 치운다 (실패 · 취소) */
export function loadingDrop() {
  if (el) { el.remove(); el = null; fill = null; bird = null; }
}
export const loadingOpen = () => !!el;
