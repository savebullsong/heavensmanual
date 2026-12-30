/**
 * 342차 4층 '용암층 채굴장' — 사용자가 준 등각 타일 여섯 장(지층 · 원석 바위 · 착암기 · 파쇄기 · 선별기 · 굳은 용암)을 4×4칸짜리 조각으로 세운다.
 *   자리와 막힌 칸은 hell.ts (서버와 같다) · 여기는 그림만. 자르는 법은 tools/mine342/cut.py · 바닥 돌판은 hellground.ts (땅 종류 10)
 *   같은 그림을 여러 채가 함께 쓴다 — 건물을 버릴 때 그림까지 부수지 않는다 (world.ts dropBuilding)
 */
import { iso } from './gfx.ts';

const NAMES = ['strata', 'ore', 'drill', 'crusher', 'screen', 'crust'] as const;
/** 그림에서 마름모 가운데의 높이 (두 배 그림의 점) */
const CY = [306, 306, 386, 318, 313, 130];
const art2 = new Map<number, HTMLCanvasElement>(), art1 = new Map<number, HTMLCanvasElement>();
let state = 0; const waits: (() => void)[] = [];

export function loadMine(ready?: () => void): boolean {
  if (state === 2) return true;
  if (ready) waits.push(ready);
  if (state === 1) return false;
  state = 1; let left = NAMES.length, bad = false;
  NAMES.forEach((nm, k) => {
    const im = new Image();
    const done = () => { if (--left > 0) return; state = bad ? 0 : 2; for (const f of waits.splice(0)) if (!bad) f(); };
    im.onload = () => {
      for (const flip of [0, 1]) for (const sc of [2, 1]) {
        const c = document.createElement('canvas'); c.width = (im.width / 2) * sc; c.height = Math.ceil(im.height / 2) * sc;
        const g = c.getContext('2d')!; if (flip) { g.translate(c.width, 0); g.scale(-1, 1); }
        g.drawImage(im, 0, 0, (im.width / 2) * sc, (im.height / 2) * sc); (sc === 2 ? art2 : art1).set(k + flip * 10, c);
      }
      done();
    };
    im.onerror = () => { bad = true; done(); };
    im.src = `./scenes/mine/${nm}.webp`;
  });
  return false;
}
/** 두 배 그림 (아직이면 null) · n = 종류 + 10이면 뒤집은 것 */
export const mineArt = (n: number) => art2.get(n) ?? null;
/** 건물 셈에 쓰는 한 배 그림과 자리 */
export function mineDraw(i0: number, j0: number, n: number): { canvas: HTMLCanvasElement; x: number; y: number } {
  const [x, y] = iso(i0 + 2, j0 + 2); let c = art1.get(n);
  if (!c) { c = document.createElement('canvas'); c.width = 260; c.height = 4; }
  return { canvas: c, x: Math.round(x - 130), y: Math.round(y - CY[n % 10] / 2) };
}
