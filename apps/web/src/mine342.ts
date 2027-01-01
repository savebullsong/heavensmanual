/**
 * 342차 4층 '용암층 채굴장' — 사용자가 준 등각 조각(지층 · 원석 바위 · 천공기 · 파쇄기 · 선별기 · 굳은 용암)으로 세운다.
 * 348차: 기계 아래의 바닥판까지 함께 떨리던 것을 걷었다 — 바닥판을 떼고, 움직이는 데만 따로 구워 겹친다(mine348.ts). 굽는 법은 tools/mine342 (bake348.py → pack348.py)
 *   자리와 막힌 칸은 hell.ts (서버와 같다) · 여기는 서 있는 그림만. 바닥 돌판은 hellground.ts (땅 종류 10)
 *   같은 그림을 여러 채가 함께 쓴다 — 건물을 버릴 때 그림까지 부수지 않는다 (world.ts dropBuilding)
 */
import { iso } from './gfx.ts';
import { MINE348 } from './mine348data.ts';

/** 단(용암 응고지)의 높이 */
export const BENCH_H = 40;
/** 종류마다: 그림 · [기준점이 놓이는 칸(건물의 북쪽 꼭짓점에서)] · 그림 속의 기준점(두 배 그림의 점) */
const P = (n: string, i: number, j: number) => ({ f: n, i, j, ax: MINE348[n].ax, ay: MINE348[n].ay });
const KIND = [{ f: 'strata', i: 2, j: 2, ax: 260, ay: 306 }, { f: 'ore', i: 2, j: 2, ax: 260, ay: 306 }, P('drillb', 2, 2), P('crushb', 2, 2), P('screenb', 2, 2), P('bench', 0, 0), P('belt1', -2.6, 0.5), P('belt2', 0.7, 0.45), P('heap', 1.5, 1.5), P('boulder', 1, 1)];
const art2 = new Map<number, HTMLCanvasElement>(), art1 = new Map<number, HTMLCanvasElement>(), off = new Map<number, [number, number]>();
let bits: HTMLImageElement | null = null;
let state = 0; const waits: (() => void)[] = [];

export function loadMine(ready?: () => void): boolean {
  if (state === 2) return true;
  if (ready) waits.push(ready);
  if (state === 1) return false;
  state = 1; let left = KIND.length + 1, bad = false;
  const done = () => { if (--left > 0) return; state = bad ? 0 : 2; for (const f of waits.splice(0)) if (!bad) f(); };
  const get = (f: string, ok: (im: HTMLImageElement) => void) => { const im = new Image(); im.onload = () => { ok(im); done(); }; im.onerror = () => { bad = true; done(); }; im.src = `./scenes/mine/${f}.webp`; };
  KIND.forEach((K, k) => get(K.f, (im) => {
    // 한 배 그림의 점에 딱 맞게: 기준점이 짝수 점에 오도록 왼쪽 · 위에 한 점을 더한다
    const px = Math.round(K.ax) % 2, py = Math.round(K.ay) % 2, w = Math.ceil((im.width + px) / 2), h = Math.ceil((im.height + py) / 2);
    const ax = (Math.round(K.ax) + px) / 2, ay = (Math.round(K.ay) + py) / 2; off.set(k, [ax, ay]); off.set(k + 10, [w - ax, ay]);
    for (const flip of k < 2 || k === 9 ? [0, 1] : [0]) for (const sc of [2, 1]) {
      const c = document.createElement('canvas'); c.width = w * sc; c.height = h * sc;
      const g = c.getContext('2d')!; if (flip) { g.translate(c.width, 0); g.scale(-1, 1); }
      g.drawImage(im, (px * sc) / 2, (py * sc) / 2, (im.width / 2) * sc, (im.height / 2) * sc); (sc === 2 ? art2 : art1).set(k + flip * 10, c);
    }
  }));
  get('bits', (im) => { bits = im; });
  return false;
}
/** 움직이는 조각들을 모은 한 장 (mine348.ts) */
export const mineBits = () => (state === 2 ? bits : null);
const key = (n: number) => { const k = n % 10; return k < 2 || k === 9 ? k + (Math.floor(n / 10) % 2) * 10 : k; };
/** 두 배 그림 (아직이면 null) · n = 종류 + 10이면 뒤집은 것 + 20이면 단 위 */
export const mineArt = (n: number) => art2.get(key(n)) ?? null;
/** 건물 셈에 쓰는 한 배 그림과 자리 */
export function mineDraw(i0: number, j0: number, n: number): { canvas: HTMLCanvasElement; x: number; y: number } {
  const k = n % 10, K = KIND[k], [x, y] = iso(i0 + K.i, j0 + K.j), z = n >= 20 ? BENCH_H : 0; let c = art1.get(key(n));
  if (!c) { c = document.createElement('canvas'); c.width = 260; c.height = 4; }
  const [ax, ay] = off.get(key(n)) ?? [K.ax / 2, K.ay / 2];
  return { canvas: c, x: Math.round(x - ax), y: Math.round(y - ay - z) };
}
/** 앞뒤 순서: 단은 통째로 맨 뒤 · 벨트는 앞줄(j)만 따른다 (끝이 기계 위로 올라간다) → world.ts strips 의 자리 · 그 밖은 null */
export function mineZ(b: { i0: number; j0: number; n?: number }): { flat?: number; i0: number; j0: number; w: number; d: number; bias: number } | null {
  const k = (b.n ?? 0) % 10;
  if (k === 5) return { flat: b.i0 + b.j0 - 0.5, i0: b.i0, j0: b.j0, w: 12, d: 8, bias: 0 };
  if (k === 6 || k === 7) return { i0: b.i0 - 40, j0: b.j0, w: 120, d: k === 6 ? 2 : 1, bias: 0 };
  return null;
}
