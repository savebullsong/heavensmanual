/**
 * 323차 지옥 바닥을 그리는 일꾼(워커) 하나둘 — 화면을 그리는 줄기는 다 된 그림을 받아 놓기만 한다.
 *  - 일꾼을 못 띄우는 곳(한 파일짜리 판 · 옛 브라우저) · 일꾼이 죽거나 12초 넘게 답이 없으면 groundOn()이 꺼지고, 부르는 쪽은 예전처럼 화면 줄기에서 조금씩 그린다
 *  - 그림은 ImageBitmap (그래픽 칩에 곧장 오른다 — 놓을 때 close로 바로 비운다). 못 받으면 캔버스
 */
import { groundBox, type GroundIn } from './hellground.ts';

export interface GroundPic { pic: ImageBitmap | HTMLCanvasElement; x: number; y: number }
interface Hand { w: Worker; id: number; at: number; q: GroundIn | null; done: ((p: GroundPic | null) => void) | null }
let hands: Hand[] | null = null, dead = false, seq = 0;
export const groundStat = { asked: 0, got: 0, ms: 0, fail: '' };

function kill(why: string) {
  if (dead) return;
  dead = true; groundStat.fail = why;
  for (const h of hands ?? []) { try { h.w.terminate(); } catch { /* 무시 */ } const d = h.done; h.done = null; h.q = null; d?.(null); }
  hands = [];
}
function start() {
  hands = [];
  try {
    const cores = navigator.hardwareConcurrency || 4, n = cores >= 6 ? 2 : 1; // 여덟 갈래 휴대전화는 둘 — 화면에 빈 곳이 절반의 시간에 찬다
    for (let k = 0; k < n; k++) {
      const w = new Worker(new URL('./hellground.worker.ts', import.meta.url), { type: 'module' });
      const h: Hand = { w, id: 0, at: 0, q: null, done: null };
      w.onmessage = (e: MessageEvent<{ id: number; bmp?: ImageBitmap; buf?: ArrayBuffer; err?: number }>) => {
        const m = e.data, q = h.q, done = h.done;
        if (!q || m.id !== h.id) { m.bmp?.close(); return; }
        h.q = null; h.done = null; groundStat.got++; groundStat.ms += performance.now() - h.at;
        if (m.err || (!m.bmp && !m.buf)) { kill('err'); done?.(null); return; }
        const { x, y, W, H } = groundBox(q);
        if (m.bmp) { done?.({ pic: m.bmp, x, y }); return; }
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(m.buf!), W, H), 0, 0);
        done?.({ pic: c, x, y });
      };
      w.onerror = (e) => { e.preventDefault?.(); kill('onerror'); };
      w.onmessageerror = () => kill('messageerror');
      hands.push(h);
    }
  } catch { kill('start'); }
}
/** 일꾼을 쓸 수 있는가 (처음 부를 때 띄운다) */
export function groundOn(): boolean {
  if (dead || typeof Worker === 'undefined') return false;
  if (!hands) start();
  const now = performance.now();
  for (const h of hands!) if (h.q && now - h.at > 12_000 && document.visibilityState === 'visible') { kill('slow'); break; }
  return !dead && !!hands!.length;
}
/** 손이 빈 일꾼이 있으면 맡긴다 */
export function groundAsk(q: GroundIn, done: (p: GroundPic | null) => void): boolean {
  if (!groundOn()) return false;
  const h = hands!.find((x) => !x.q); if (!h) return false;
  h.id = ++seq; h.q = q; h.done = done; h.at = performance.now(); groundStat.asked++;
  h.w.postMessage({ id: h.id, q });
  return true;
}
export function groundBusy(): number { return (hands ?? []).filter((h) => h.q).length; }
/** 창을 내려 둔 동안 흘러간 시간은 '늦다'로 치지 않는다 */
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') for (const h of hands ?? []) if (h.q) h.at = performance.now(); });
