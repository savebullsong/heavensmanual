// 57차: 구역을 옮길 때의 로딩 화면 — 관리자 페이지에서 올린 그림 중 한 장 + 온도계처럼 차오르는 막대 + 그 끝을 나는 우주새.
// 그림만 바뀌고 로딩 방식(막대 · 새)은 늘 같다. 가로 화면은 가로 그림(1920×1080), 세로 화면은 세로 그림(1080×1920)을 먼저 고르고,
// 그 방향 그림이 없으면 다른 방향 그림을 화면에 맞춰 채운다. 그림이 하나도 없으면 어두운 하늘빛 바탕만.
import { portraitUrl, LOAD_SLOTS, type PortraitSlot } from './portraits.ts';
import { artUrl } from './art.ts';

let birdUrl = './ui/cockatoo-fly.png';
void artUrl('ui/cockatoo-fly.png').then((u) => { birdUrl = u; new Image().src = u; });

let el: HTMLDivElement | null = null;
let fill: HTMLElement | null = null, bird: HTMLElement | null = null;
let shownAt = 0, cur = 0;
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

/** 화면을 덮고 막대를 0에서 시작한다. 덮개가 실제로 그려진 뒤에 돌아온다 (그 다음에 무거운 일을 하면 멈칫이 덮개 아래에 숨는다) */
export async function loadingShow(title: string): Promise<void> {
  loadingDrop();
  const d = document.createElement('div');
  d.className = 'zl';
  const art = next;
  d.innerHTML = `<div class="zl-art"></div><div class="zl-shade"></div>
    <div class="zl-box">
      <div class="zl-name"></div>
      <div class="zl-meter">
        <div class="zl-bulb"><i></i></div>
        <div class="zl-tube"><div class="zl-fill"><i></i></div><div class="zl-ticks"></div><div class="zl-bird" style="background-image:url(${birdUrl})"></div></div>
      </div>
    </div>`;
  (d.querySelector('.zl-name') as HTMLElement).textContent = title;
  const artEl = d.querySelector('.zl-art') as HTMLElement;
  if (art) { artEl.style.backgroundImage = `url("${art}")`; d.classList.add('has-art'); }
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
export async function loadingHide(): Promise<void> {
  const d = el;
  if (!d) return;
  loadingProgress(1);
  const wait = Math.max(320, 700 - (performance.now() - shownAt));
  await new Promise((r) => setTimeout(r, wait));
  if (el !== d) return;
  d.classList.add('done');
  d.classList.remove('show');
  el = null; fill = null; bird = null;
  setTimeout(() => d.remove(), 380);
}
/** 바로 치운다 (실패 · 취소) */
export function loadingDrop() {
  if (el) { el.remove(); el = null; fill = null; bird = null; }
}
export const loadingOpen = () => !!el;
